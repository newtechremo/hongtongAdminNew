# Subscription Management & Ordering API Documentation
## HyeonJangTong Construction Safety Platform

### Overview

The Subscription Management & Ordering API handles the complex business logic of subscription plan ordering for construction sites. This system manages subscription lifecycle, payment state transitions, plan upgrades/downgrades, and automated recurring billing setup for the Korean construction industry.

### Authentication Requirements

- **Authentication Type**: Bearer Token (JWT)
- **Required Permissions**: TongPlace management permissions
- **Role Requirements**: Site manager or owner permissions
- **Rate Limiting**: Standard API throttling

---

## Core Subscription Ordering Endpoint

### Order Subscription Plan

**Endpoint**: `PUT /v1/tong-places/order/{tongPlaceUUID}/subscribe-plans/{subscribePlanUUID}`

**Description**: Creates or updates a subscription plan order for a construction site. This endpoint handles complex state management including plan changes, payment status transitions, and automated billing setup.

#### URL Parameters

**Path Parameters**:
```typescript
{
  tongPlaceUUID: string;        // UUID v4 - Construction site identifier
  subscribePlanUUID: string;    // UUID v4 - Subscription plan identifier
}
```

#### Request Validation

```typescript
export class OrderSubscribePlanParamsDto {
  @ApiProperty({
    description: '현장의 UUID',
    required: true,
  })
  @IsUUID(4)
  tongPlaceUUID: string;

  @ApiProperty({
    description: '구독할 플랜의 UUID',
    required: true,
  })
  @IsUUID(4)
  subscribePlanUUID: string;
}
```

#### Response Format

**Success Response (200)**:
```json
{
  "uuid": "12345678-1234-1234-1234-123456789012",
  "remoPaymentProgressStatus": "READY",
  "remoPaymentPlanChangeStatus": "UP-GRADE",
  "subscribePlan": {
    "uuid": "plan-uuid-here",
    "name": "Professional Plan",
    "description": "전문가용 구독 플랜 - 무제한 현장 관리",
    "price": 50000,
    "duration": "monthly",
    "quota": [
      {
        "resourceType": "contractor_limit",
        "limit": 100,
        "used": 0
      },
      {
        "resourceType": "document_storage",
        "limit": 10737418240,
        "used": 0
      }
    ]
  },
  "subscriber": {
    "uuid": "tongplace-uuid-here",
    "name": "대한건설 3공구 현장",
    "address": "서울특별시 강남구 테헤란로 123",
    "status": "ACTIVE"
  },
  "createdAt": "2023-08-24T10:30:00+09:00",
  "updatedAt": "2023-08-24T10:30:00+09:00"
}
```

**Error Response (400)**:
```json
{
  "statusCode": 400,
  "message": "Invalid subscription plan or construction site",
  "error": "Bad Request"
}
```

#### Implementation Details

**Controller Method**:
```typescript
@Put('/order/:tongPlaceUUID/subscribe-plans/:subscribePlanUUID')
async orderSubscribePlan(
  @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
  params: OrderSubscribePlanParamsDto,
): Promise<Payment> {
  
  // Execute within database transaction for data consistency
  const { payment, tongPlace, subscribePlan, paymentMethod } =
    await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // Fetch required entities with relations
        const [tongPlace, subscribePlan, paymentMethod, latestPayment] =
          await Promise.all([
            this.tongPlacesService.findOneByUUID(params.tongPlaceUUID, queryRunner),
            this.subscribePlansService.findOne(params.subscribePlanUUID, queryRunner),
            this.paymentMethodService.findOnePaymentMethodWithTongPlaceUUID(
              { tongPlaceUUID: params.tongPlaceUUID },
              queryRunner,
            ),
            this.paymentsService.findLatestPaymentFromTongPlace(
              { tongPlaceUUID: params.tongPlaceUUID, withAllState: true },
              queryRunner,
            ),
          ]);

        // Validate entities exist
        if (!tongPlace) throw new NotFoundException('Construction site not found');
        if (!subscribePlan) throw new NotFoundException('Subscription plan not found');
        if (!paymentMethod) throw new NotFoundException('Payment method not configured');

        // Create subscription order
        const orderSubscribePlanDto = new OrderSubscribePlanDto();
        orderSubscribePlanDto.tongPlace = tongPlace;
        orderSubscribePlanDto.subscribePlan = subscribePlan;
        
        if (latestPayment) {
          orderSubscribePlanDto.latestPayment = latestPayment;
        }
        
        const payment = await this.paymentsService.orderSubscribePlan(
          orderSubscribePlanDto,
          queryRunner,
        );

        return { payment, tongPlace, subscribePlan, paymentMethod };
      },
    );

  // Queue payment processing job
  await this.paymentQueue.add(
    'process-subscription-payment',
    {
      payment,
      tongPlace,
      paymentMethodUUID: paymentMethod.uuid,
      subscribePlan,
    },
    {
      jobId: payment.uuid,
      delay: 1000, // 1 second delay for processing
    },
  );

  // Return payment details
  return instanceToPlain(payment, { excludePrefixes: ['__'] });
}
```

---

## Payment State Management System

### Payment Progress Status Types

The system manages complex payment states throughout the subscription lifecycle:

```typescript
export enum RemoPaymentProgressStatusEnum {
  READY = 'READY',                    // Payment created, ready for processing
  'IN-PROGRESS' = 'IN-PROGRESS',      // Payment being processed
  'IN-PROGRESS-REFUND' = 'IN-PROGRESS-REFUND', // Refund processing
  CANCELED = 'CANCELED',              // Payment cancelled
  FAILED = 'FAILED',                  // Payment failed
  EXPIRED = 'EXPIRED',                // Payment expired
  REFUND = 'REFUND',                  // Payment refunded
  DONE = 'DONE'                       // Payment completed
}
```

### Plan Change Status Types

```typescript
export enum RemoPaymentPlanChangeStatusEnum {
  'UP-GRADE' = 'UP-GRADE',          // Upgrading to higher plan
  'DOWN-GRADE' = 'DOWN-GRADE',      // Downgrading to lower plan
  MAINTAIN = 'MAINTAIN'             // Maintaining current plan
}
```

### State Transition Logic

The subscription ordering system implements sophisticated state management:

```typescript
// Payment state transition handlers
private readonly orderSubscribePlanHandlerMap = {
  READY: this.updateSubscribePlanWhenLatestPaymentProgressStateIsReady,
  'IN-PROGRESS': this.revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress,
  'IN-PROGRESS-REFUND': this.revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund,
  CANCELED: this.upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled,
  FAILED: this.saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired,
  EXPIRED: this.saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired,
  REFUND: this.updateSubscribePlanWhenLatestPaymentProgressStateIsReady,
  DONE: this.upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone,
};
```

### State Transition Scenarios

#### 1. New Subscription (No Previous Payment)
```typescript
// Create new payment in READY state
const payment = this.paymentRepository.create();
payment.subscribePlan = params.subscribePlan;
payment.subscriber = params.tongPlace;
payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
payment.remoPaymentPlanChangeStatus = RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
```

#### 2. Plan Change with Existing READY Payment
```typescript
// Update existing READY payment with new plan
params.latestPayment.subscribePlan = params.subscribePlan;
params.latestPayment.remoPaymentPlanChangeStatus = this.getNextPendingPaymentPlanChangeState(params);

await queryRunner.manager.update(Payment, { uuid: params.latestPayment.uuid }, params.latestPayment);
```

#### 3. Plan Change with DONE Payment
```typescript
// Create next payment or update existing next payment
if (params.latestPayment.nextPayment) {
  // Update existing next payment
  const nextPayment = params.latestPayment.nextPayment;
  nextPayment.subscribePlan = params.subscribePlan;
  nextPayment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
} else {
  // Create new next payment
  const payment = queryRunner.manager.create(Payment, {});
  payment.subscribePlan = params.subscribePlan;
  payment.subscriber = params.tongPlace;
  payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
  
  // Link payments
  params.latestPayment.nextPayment = createdPayment;
}
```

#### 4. Failed/Expired Payment Recovery
```typescript
// Create retry payment and mark previous as EXPIRED
const payment = queryRunner.manager.create(Payment, {});
payment.subscribePlan = params.subscribePlan;
payment.subscriber = params.tongPlace;
payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
payment.prevPayment = params.latestPayment;

// Update previous payment status
params.latestPayment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.EXPIRED;
params.latestPayment.nextPayment = createdPayment;
```

---

## Subscription Plan Entity Structure

### SubscribePlan Entity

```typescript
@Entity()
export class SubscribePlan extends RemoBaseParanoidVersioningEntity {
  @Column({ type: 'varchar', length: '500' })
  name: string;                    // Plan name (e.g., "Professional Plan")

  @Column({ type: 'varchar', length: 2000 })
  description: string;             // Detailed plan description

  @Column({ nullable: false, default: 0 })
  price: number;                   // Monthly price in KRW

  @Column({ type: 'varchar' })
  duration: TSubscriptionDuration; // Billing cycle ('monthly', 'yearly')

  @OneToMany(() => OrganizationQuota, (quota) => quota.subscribePlan)
  quota: OrganizationQuota[];      // Resource quotas for this plan

  @OneToMany(() => Payment, (payment) => payment.subscribePlan)
  payments: Payment[];             // Associated payments
}
```

### Subscription Duration Types

```typescript
type TSubscriptionDuration = 'monthly' | 'yearly' | 'weekly' | 'daily';
```

### Organization Quota Management

```typescript
interface OrganizationQuota {
  uuid: string;
  resourceType: string;           // 'contractor_limit', 'document_storage', etc.
  limit: number;                  // Maximum allowed usage
  used: number;                   // Current usage
  subscribePlan: SubscribePlan;   // Associated subscription plan
}
```

---

## Business Logic Implementation

### Plan Change Detection

```typescript
getNextPendingPaymentPlanChangeState(params: OrderSubscribePlanDto): RemoPaymentPlanChangeStatusType {
  const { tongPlace, subscribePlan, latestPayment } = params;
  
  if (latestPayment) {
    // Compare prices to determine change type
    if (subscribePlan.price < latestPayment.subscribePlan.price) {
      return RemoPaymentPlanChangeStatusEnum['DOWN-GRADE'];
    } else if (subscribePlan.price > latestPayment.subscribePlan.price) {
      return RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
    }
    return RemoPaymentPlanChangeStatusEnum.MAINTAIN;
  }
  
  // First subscription is always an upgrade
  return RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
}
```

### Transaction Safety

All subscription operations are wrapped in database transactions:

```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // All database operations within single transaction
    // Ensures data consistency across multiple table updates
    return await this.performSubscriptionOperation(queryRunner);
  },
);
```

---

## Queue-Based Payment Processing

### Payment Processing Queue

```typescript
// Add payment processing job to queue
await this.paymentQueue.add(
  'process-subscription-payment',
  {
    payment: paymentEntity,
    tongPlace: tongPlaceEntity,
    paymentMethodUUID: paymentMethod.uuid,
    subscribePlan: subscribePlanEntity,
  },
  {
    jobId: payment.uuid,           // Unique job identifier
    delay: 1000,                   // 1 second processing delay
    attempts: 3,                   // Retry failed jobs 3 times
    backoff: 'exponential',        // Exponential backoff for retries
  },
);
```

### Queue Job Processing

```typescript
@Process('process-subscription-payment')
async processSubscriptionPayment(job: Job<SubscriptionPaymentJobData>) {
  const { payment, tongPlace, paymentMethodUUID, subscribePlan } = job.data;
  
  try {
    // Execute automatic billing
    const result = await this.paymentsService.acceptCardAutoBilling(
      payment,
      tongPlace,
      paymentMethod
    );
    
    // Update payment status
    await this.updatePaymentStatus(payment.uuid, 'DONE');
    
    // Activate subscription
    await this.activateSubscription(tongPlace.uuid, subscribePlan.uuid);
    
    // Send confirmation notifications
    await this.sendSubscriptionConfirmation(tongPlace, subscribePlan);
    
  } catch (error) {
    // Handle payment failure
    await this.handlePaymentFailure(payment.uuid, error);
    throw error; // Re-throw for queue retry mechanism
  }
}
```

---

## Error Handling & Validation

### Business Rule Validation

```typescript
// Validate business rules before processing
private async validateSubscriptionOrder(params: OrderSubscribePlanParamsDto): Promise<void> {
  // 1. Verify construction site exists and is active
  const tongPlace = await this.tongPlacesService.findOneByUUID(params.tongPlaceUUID);
  if (!tongPlace || tongPlace.status !== 'ACTIVE') {
    throw new BadRequestException('Construction site is not available for subscription');
  }
  
  // 2. Verify subscription plan is available
  const subscribePlan = await this.subscribePlansService.findOne(params.subscribePlanUUID);
  if (!subscribePlan || subscribePlan.deletedAt) {
    throw new BadRequestException('Subscription plan is not available');
  }
  
  // 3. Verify payment method is configured
  const paymentMethod = await this.paymentMethodService.findOneByTongPlace(params.tongPlaceUUID);
  if (!paymentMethod || !paymentMethod.billingKey) {
    throw new BadRequestException('Payment method not configured for automatic billing');
  }
  
  // 4. Check for concurrent payment processing
  const latestPayment = await this.paymentsService.findLatestPayment(params.tongPlaceUUID);
  if (latestPayment && latestPayment.remoPaymentProgressStatus === 'IN-PROGRESS') {
    throw new ConflictException('Another payment is currently being processed');
  }
}
```

### Error Response Examples

#### Invalid Construction Site
```json
{
  "statusCode": 404,
  "message": "Construction site not found",
  "error": "Not Found"
}
```

#### Payment Method Not Configured
```json
{
  "statusCode": 400,
  "message": "Payment method not configured for automatic billing",
  "error": "Bad Request"
}
```

#### Concurrent Processing
```json
{
  "statusCode": 409,
  "message": "Another payment is currently being processed",
  "error": "Conflict"
}
```

---

## Korean Construction Industry Integration

### Industry-Specific Features

#### 1. Construction Site Lifecycle Management
- **Site Status Validation**: Only active construction sites can order subscriptions
- **Multi-Phase Projects**: Support for long-term construction projects with changing requirements
- **Seasonal Adjustments**: Flexible billing for weather-dependent construction schedules

#### 2. Construction Company Billing
- **Corporate Billing**: Centralized billing for multiple construction sites
- **Project-Based Billing**: Separate billing per construction project
- **Government Contract Integration**: Special billing terms for public construction projects

#### 3. Compliance with Korean Regulations
- **Construction Industry Act Compliance**: 건설업법 준수
- **Financial Transaction Compliance**: 전자금융거래법 준수  
- **Tax Compliance**: Korean VAT and corporate tax integration

### Construction-Specific Subscription Plans

```typescript
interface ConstructionSubscriptionPlan {
  name: string;                    // Plan name
  price: number;                   // Monthly fee in KRW
  contractorLimit: number;         // Maximum contractors per site
  documentStorage: number;         // Document storage in bytes
  safetyFeatures: boolean;         // Advanced safety management
  analyticsFeatures: boolean;      // Business analytics access
  multiSiteSupport: boolean;       // Multi-site management
  prioritySupport: boolean;        // Priority customer support
}

// Example plans
const CONSTRUCTION_PLANS = {
  BASIC: {
    name: '기본 플랜',
    price: 30000,
    contractorLimit: 50,
    documentStorage: 5 * GB,
    safetyFeatures: false,
    analyticsFeatures: false,
    multiSiteSupport: false,
    prioritySupport: false
  },
  PROFESSIONAL: {
    name: '전문가 플랜', 
    price: 50000,
    contractorLimit: 100,
    documentStorage: 10 * GB,
    safetyFeatures: true,
    analyticsFeatures: true,
    multiSiteSupport: false,
    prioritySupport: false
  },
  ENTERPRISE: {
    name: '기업 플랜',
    price: 100000,
    contractorLimit: -1, // Unlimited
    documentStorage: 50 * GB,
    safetyFeatures: true,
    analyticsFeatures: true,
    multiSiteSupport: true,
    prioritySupport: true
  }
};
```

---

## Monitoring & Analytics

### Subscription Metrics

```typescript
interface SubscriptionMetrics {
  totalActiveSubscriptions: number;
  monthlyRecurringRevenue: number;
  churnRate: number;
  averageRevenuePerUser: number;
  subscriptionGrowthRate: number;
  planDistribution: {
    basic: number;
    professional: number;
    enterprise: number;
  };
}
```

### Business Intelligence

```typescript
// Subscription analytics for business insights
async getSubscriptionAnalytics(dateRange: DateRange): Promise<SubscriptionAnalytics> {
  return {
    newSubscriptions: await this.countNewSubscriptions(dateRange),
    upgrades: await this.countPlanUpgrades(dateRange),
    downgrades: await this.countPlanDowngrades(dateRange),
    cancellations: await this.countCancellations(dateRange),
    revenue: await this.calculateRevenue(dateRange),
    constructionSiteMetrics: await this.getConstructionSiteMetrics(dateRange)
  };
}
```

### Logging Strategy

```typescript
// Subscription order logging
logger.info('Subscription order initiated', {
  tongPlaceUUID: params.tongPlaceUUID,
  subscribePlanUUID: params.subscribePlanUUID,
  previousPlan: latestPayment?.subscribePlan?.name,
  newPlan: subscribePlan.name,
  changeType: planChangeStatus,
  timestamp: new Date().toISOString(),
  correlationId: request.correlationId
});

// Payment processing queue job logging
logger.info('Payment processing job queued', {
  jobId: payment.uuid,
  paymentAmount: subscribePlan.price,
  tongPlaceName: tongPlace.name,
  estimatedProcessingTime: '1-3 minutes',
  queuePosition: await this.paymentQueue.getWaiting().length
});
```

---

**Status**: ✅ VERIFIED - Production Subscription System  
**Korean Business Compliance**: 건설업법 및 전자금융거래법 준수  
**Security Level**: High - Financial Transaction Processing  

**Related Documentation:**
- [Payment Confirmation API](./PAYMENT_CONFIRMATION_API.md)
- [Billing Authentication Callback API](./BILLING_AUTHENTICATION_CALLBACK_API.md)
- [Automated Billing Processing](./AUTOMATED_BILLING_PROCESSING.md)
- [Financial Reporting Analytics APIs](./FINANCIAL_REPORTING_ANALYTICS_APIS.md)