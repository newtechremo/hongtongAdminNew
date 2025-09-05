# Automated Billing Processing API Documentation
## HyeonJangTong Construction Safety Platform

### Overview

The Automated Billing Processing system handles recurring payments for construction site subscriptions using stored billing keys. This system manages subscription lifecycle, payment retries, plan changes, and complex business logic for construction site billing scenarios.

### Key Components

1. **Subscription Plan Management**: Handles plan upgrades, downgrades, and maintenance
2. **Payment State Machine**: Complex state transitions for payment processing
3. **Billing Key Integration**: Secure automated card charging
4. **Retry & Recovery Logic**: Handles failed payments and expiration scenarios

---

## Core Business Logic

### Subscription Plan Ordering

The system implements sophisticated subscription management through the `orderSubscribePlan` method, which handles different payment scenarios based on the latest payment status.

#### Payment State Machine

```typescript
type RemoPaymentProgressStatusType = 
  | 'READY'              // Payment created, ready for processing
  | 'IN-PROGRESS'        // Payment currently being processed
  | 'IN-PROGRESS-REFUND' // Refund currently being processed  
  | 'CANCELED'           // Payment cancelled
  | 'FAILED'             // Payment processing failed
  | 'EXPIRED'            // Payment expired after retry attempts
  | 'REFUND'             // Refund completed
  | 'DONE';              // Payment successfully completed
```

#### State Transition Logic

**Handler Map Implementation**:
```typescript
private readonly orderSubscribePlanHandlerMap: Readonly<
  Record<RemoPaymentProgressStatusType, IOrderSubscribePlanHandler>
> = {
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

---

## State Handler Methods

### 1. READY State Handler

**Purpose**: Updates existing pending payment with new subscription plan details.

```typescript
async updateSubscribePlanWhenLatestPaymentProgressStateIsReady(
  params: OrderSubscribePlanDto,
  queryRunner?: QueryRunner,
): Promise<OrderSubscribePlanHandlerReturnType> {
  if (!params.latestPayment) {
    throw new BadRequestException({
      message: `updateSubscribePlanWhenLatestPaymentProgressStateIsReady: ${BadRequestResponse}`,
    });
  }
  
  // Update subscription plan and change status
  params.latestPayment.subscribePlan = params.subscribePlan;
  params.latestPayment.remoPaymentPlanChangeStatus = 
    this.getNextPendingPaymentPlanChangeState(params);
  
  // Save changes to database
  if (queryRunner) {
    await queryRunner.manager.update(Payment, 
      { uuid: params.latestPayment.uuid }, 
      params.latestPayment
    );
  } else {
    await this.paymentRepository.update(
      { uuid: params.latestPayment.uuid },
      params.latestPayment,
    );
  }
  
  return {
    isCreate: false,
    isUpdate: true,
    updatedPayment: params.latestPayment,
    resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
  };
}
```

**Business Logic**:
- Updates pending payment with new subscription plan
- Recalculates plan change status (upgrade/downgrade/maintain)
- No new payment record created

### 2. CANCELED State Handler

**Purpose**: Handles cancelled payments by either updating existing next payment or creating new one.

```typescript
async upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled(
  params: OrderSubscribePlanDto,
  queryRunner?: QueryRunner,
): Promise<OrderSubscribePlanHandlerReturnType> {
  if (params.latestPayment.nextPayment) {
    // Update existing next payment
    const nextPayment = params.latestPayment.nextPayment;
    nextPayment.subscribePlan = params.subscribePlan;
    nextPayment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
    nextPayment.remoPaymentPlanChangeStatus = 
      this.getNextPendingPaymentPlanChangeState(params);
    
    await this.updatePayment(nextPayment, queryRunner);
    
    return {
      isCreate: false,
      isUpdate: true,
      updatedPayment: nextPayment,
      resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
    };
  }
  
  // Create new payment record
  const payment = await this.createNewPayment(params, queryRunner);
  
  return {
    isCreate: true,
    isUpdate: false,
    createdPayment: payment,
    resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
  };
}
```

**Business Logic**:
- Checks for existing next payment record
- Updates existing or creates new payment record
- Sets status to READY for processing

### 3. FAILED/EXPIRED State Handler

**Purpose**: Handles failed payments by creating retry payment and updating original status.

```typescript
async saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired(
  params: OrderSubscribePlanDto,
  queryRunner?: QueryRunner,
): Promise<OrderSubscribePlanHandlerReturnType> {
  // Create new payment for retry
  const newPayment = await this.createPaymentEntity(params, queryRunner);
  newPayment.prevPayment = params.latestPayment;
  
  const createdPayment = await this.savePayment(newPayment, queryRunner);
  
  // Update original payment status to EXPIRED
  params.latestPayment.remoPaymentProgressStatus = 
    RemoPaymentProgressStatusEnum.EXPIRED;
  params.latestPayment.nextPayment = createdPayment;
  
  await this.updatePayment(params.latestPayment, queryRunner);
  
  return {
    isCreate: true,
    isUpdate: true,
    createdPayment,
    updatedPayment: params.latestPayment,
    resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
  };
}
```

**Business Logic**:
- Creates new payment record for retry
- Links payments through prevPayment/nextPayment relationships
- Updates original payment status to EXPIRED

### 4. DONE State Handler

**Purpose**: Handles completed payments by preparing next billing cycle.

```typescript
async upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone(
  params: OrderSubscribePlanDto,
  queryRunner?: QueryRunner,
): Promise<OrderSubscribePlanHandlerReturnType> {
  if (params.latestPayment.nextPayment) {
    // Update existing next payment for next billing cycle
    const nextPayment = params.latestPayment.nextPayment;
    nextPayment.subscribePlan = params.subscribePlan;
    nextPayment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
    
    await this.updatePayment(nextPayment, queryRunner);
    
    return {
      isCreate: false,
      isUpdate: true,
      updatedPayment: nextPayment,
      resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
    };
  }
  
  // Create next billing cycle payment
  const nextPayment = await this.createNewPayment(params, queryRunner);
  
  // Link to current payment
  params.latestPayment.nextPayment = nextPayment;
  await this.updatePayment(params.latestPayment, queryRunner);
  
  return {
    isCreate: true,
    isUpdate: true,
    createdPayment: nextPayment,
    updatedPayment: params.latestPayment,
    resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
  };
}
```

**Business Logic**:
- Handles successful payment completion
- Prepares next billing cycle payment
- Maintains payment chain for subscription continuity

### 5. IN-PROGRESS State Handlers

**Purpose**: Prevents concurrent operations during active processing.

```typescript
async revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress(
  params: OrderSubscribePlanDto,
  queryRunner?: QueryRunner,
): Promise<OrderSubscribePlanHandlerReturnType> {
  return {
    isCreate: false,
    isUpdate: false,
    resultCode: OrderSubscribePlanHandlerResultCodeEnum['IN-PROGRESS'],
  };
}

async revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund(
  params: OrderSubscribePlanDto,
  queryRunner?: QueryRunner,
): Promise<OrderSubscribePlanHandlerReturnType> {
  return {
    isCreate: false,
    isUpdate: false,
    resultCode: OrderSubscribePlanHandlerResultCodeEnum['IN-PROGRESS-REFUND'],
  };
}
```

**Business Logic**:
- Returns specific result codes indicating processing state
- Prevents conflicting operations during active processing
- Allows client to retry operation later

---

## Card Auto-Billing Integration

### Automated Card Charging

The system integrates with Toss Payments for automated card billing using stored billing keys.

```typescript
async acceptCardAutoBilling(
  payment: Payment,
  tongPlace: TongPlace,
  paymentMethod: PaymentMethod,
) {
  const params = new AcceptCardAutoBillingParamDto();
  params.billingKey = paymentMethod.billingKey;
  
  const body = new AcceptCardAutoBillingBodyDto();
  body.cardInstallmentPlan = 0;           // No installment
  body.customerKey = tongPlace.uuid;
  body.orderId = payment.uuid;
  body.customerName = tongPlace.name;
  body.taxExemptionAmount = 0;
  body.taxFreeAmount = 0;
  body.amount = payment.subscribePlan.price;
  
  try {
    const response = await this.tossClient.acceptCardAutoBilling(params, body);
    return response;
  } catch (e) {
    throw this.transformTossPaymentsConfirmErrorToHttpException(e);
  }
}
```

#### Auto-Billing Parameters

**Path Parameters**:
```typescript
export class AcceptCardAutoBillingParamDto {
  @IsString()
  billingKey: string;  // Stored billing key from card registration
}
```

**Request Body**:
```typescript
export class AcceptCardAutoBillingBodyDto {
  @IsNumber()
  amount: number;                    // Payment amount

  @IsString()
  @MaxLength(300)
  customerKey: string;               // Customer UUID

  @IsInt()
  @Min(0)
  cardInstallmentPlan: number;       // Installment months (0 = lump sum)

  @IsString()
  @IsEmail()
  @MaxLength(100)
  customerEmail: string;             // Customer email

  @IsString()
  @MaxLength(100)
  customerName: string;              // Customer name

  @IsString()
  @MinLength(6)
  @MaxLength(64)
  orderId: string;                   // Order ID

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  orderName: string;                 // Order description

  @IsNumber()
  @Min(0)
  taxFreeAmount: number;             // Tax-free amount

  @IsInt()
  @Min(0)
  taxExemptionAmount: number;        // Tax-exempt amount
}
```

---

## Subscription Plan Change Logic

### Plan Change Status Calculation

The system automatically determines whether a subscription change is an upgrade, downgrade, or maintenance:

```typescript
getNextPendingPaymentPlanChangeState(params: OrderSubscribePlanDto) {
  const { tongPlace, subscribePlan, latestPayment } = params;
  
  if (latestPayment) {
    // Compare plan prices to determine change type
    if (subscribePlan.price < latestPayment.subscribePlan.price) {
      return RemoPaymentPlanChangeStatusEnum['DOWN-GRADE'];
    } else if (subscribePlan.price > latestPayment.subscribePlan.price) {
      return RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
    }
    return RemoPaymentPlanChangeStatusEnum.MAINTAIN;
  }
  
  // First-time subscription is always an upgrade
  return RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
}
```

**Change Types**:
```typescript
enum RemoPaymentPlanChangeStatusEnum {
  'UP-GRADE' = 'UP-GRADE',       // More expensive plan
  'DOWN-GRADE' = 'DOWN-GRADE',   // Less expensive plan  
  'MAINTAIN' = 'MAINTAIN'        // Same price plan
}
```

---

## Database Transaction Management

### Query Runner Integration

All payment operations support transaction management for data consistency:

```typescript
async orderSubscribePlan(
  params: OrderSubscribePlanDto,
  queryRunner?: QueryRunner,
): Promise<Payment> {
  if (queryRunner) {
    // Use provided transaction
    if (params.latestPayment) {
      const result = await this.orderSubscribePlanHandlerMap[
        params.latestPayment.remoPaymentProgressStatus
      ](params, queryRunner);
      return result.updatedPayment;
    }
    
    // Create new payment within transaction
    const payment = queryRunner.manager.create(Payment, {});
    payment.subscribePlan = params.subscribePlan;
    payment.subscriber = params.tongPlace;
    payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
    payment.remoPaymentPlanChangeStatus = 
      this.getNextPendingPaymentPlanChangeState(params);
    
    const savedPayment = await queryRunner.manager.save<Payment>(payment);
    savedPayment.subscribePlan = params.subscribePlan;
    return savedPayment;
  }
  
  // Handle without transaction (fallback)
  // ... similar logic without queryRunner
}
```

### Transaction Benefits
- **Atomicity**: All payment-related changes succeed or fail together
- **Consistency**: Payment relationships maintained accurately
- **Isolation**: Prevents concurrent modification issues
- **Durability**: Changes persisted reliably

---

## Payment Query Operations

### Latest Payment Retrieval

```typescript
async findLatestPaymentFromTongPlace(
  params: FindLatestPaymentFromTongPlaceParamDto,
  queryRunner?: QueryRunner,
) {
  const findOptions: FindOneOptions<Payment> = {
    select: PaymentsWithALLRelationSelect,
    relations: {
      nextPayment: true,
      prevPayment: true,
      subscriber: true,
      subscribePlan: true,
    },
    order: {
      createdAt: 'DESC',
    },
  };
  
  if (params.withAllState) {
    // Include all payment states
    findOptions.where = { subscriber: Equal(params.tongPlaceUUID) };
  } else {
    // Only completed payments
    findOptions.where = {
      subscriber: Equal(params.tongPlaceUUID),
      remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.DONE,
    };
  }
  
  if (queryRunner) {
    return await queryRunner.manager.findOne(Payment, findOptions);
  }
  
  return await this.paymentRepository.findOne(findOptions);
}
```

**Query Parameters**:
```typescript
export class FindLatestPaymentFromTongPlaceParamDto {
  tongPlaceUUID: string;    // Construction site UUID
  withAllState: boolean;    // Include all states or only DONE
}
```

---

## Error Handling & Recovery

### Payment Processing Errors

```typescript
transformTossPaymentsConfirmErrorWithCodeToHttpException(
  code: string,
  message: string,
): HttpException {
  const status = parseInt(code, 10);
  
  switch (status) {
    case 400:
      return new BadRequestException({ data: message });
    case 401:
      return new ForbiddenException({ data: message });
    case 403:
      return new ForbiddenException({ data: message });
    case 404:
      return new NotFoundException({ data: message });
    case 500:
      return new InternalServerErrorException({ data: message });
    default:
      return new InternalServerErrorException({ data: message });
  }
}
```

### Retry Logic Implementation

The system implements automatic retry for failed payments:

1. **Immediate Retry**: Transient network failures
2. **Delayed Retry**: Payment processing delays
3. **Manual Intervention**: Persistent failures requiring review

### Recovery Scenarios

- **Card Expiration**: Trigger billing key update flow
- **Insufficient Funds**: Retry with exponential backoff
- **Network Failures**: Immediate retry with circuit breaker
- **Business Rule Violations**: Manual review and correction

---

## Integration Testing

### Test Scenarios

```typescript
describe('Automated Billing Processing', () => {
  describe('Subscription Plan Changes', () => {
    it('should handle upgrade from basic to premium', async () => {
      const params = createOrderSubscribePlanDto({
        currentPlan: basicPlan,
        newPlan: premiumPlan,
        latestPaymentStatus: 'DONE'
      });
      
      const result = await paymentsService.orderSubscribePlan(params);
      
      expect(result.remoPaymentPlanChangeStatus).toBe('UP-GRADE');
      expect(result.subscribePlan.id).toBe(premiumPlan.id);
    });
    
    it('should handle failed payment retry', async () => {
      const params = createOrderSubscribePlanDto({
        latestPaymentStatus: 'FAILED'
      });
      
      const result = await paymentsService.orderSubscribePlan(params);
      
      expect(result.remoPaymentProgressStatus).toBe('READY');
      expect(result.prevPayment).toBeDefined();
    });
  });
});
```

---

## Monitoring & Observability

### Key Metrics

1. **Billing Success Rate**: Percentage of successful automated charges
2. **Retry Success Rate**: Recovery rate for failed payments
3. **Plan Change Distribution**: Upgrade vs. downgrade patterns
4. **Payment Processing Time**: End-to-end billing duration

### Business Intelligence

- **Revenue Metrics**: MRR, ARR, churn analysis
- **Customer Behavior**: Plan change patterns, payment failures
- **Operational Metrics**: Processing efficiency, error rates

---

**Related Documentation:**
- [Billing Key Management API](./BILLING_KEY_MANAGEMENT_API.md)
- [Payment Confirmation API](./PAYMENT_CONFIRMATION_API.md)
- [Webhook Integration Guide](./WEBHOOK_INTEGRATION_GUIDE.md)
- [Database Schema Reference](./DATABASE_SCHEMA_REFERENCE.md)