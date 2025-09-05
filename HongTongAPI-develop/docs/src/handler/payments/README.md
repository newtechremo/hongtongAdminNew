# Payments Module Documentation

## 📋 Module Overview

The `payments` module is a comprehensive payment processing system that manages subscription plan payments, billing, and Toss Payments integration for the HongTong construction site management system. This P1 (core business functionality) module provides subscription payment lifecycle management, automated billing, and multi-payment method support through Toss Payments gateway.

## 🏗️ Technical Architecture

### Module Structure
```
payments/
├── payments.module.ts                       # NestJS module definition
├── payments.controller.ts                   # REST API endpoints
├── payments.service.ts                      # Core business logic (630 lines)
├── payments.provider.ts                     # Database repository providers
├── entities/                                # TypeORM entities
│   └── payment.entity.ts                   # Payment transaction records
├── dto/                                     # Data transfer objects (18 files)
│   ├── create-payment.dto.ts               # Payment creation DTOs
│   ├── find-payment.dto.ts                 # Query/search DTOs
│   ├── request-billing-key.dto.ts          # Billing key request DTOs
│   ├── toss-*.dto.ts                       # Toss Payments API DTOs (15 files)
│   └── update-payment.dto.ts               # Payment update DTOs
├── constants/                               # Configuration constants (18 files)
│   ├── remo-payment-type-constants.ts      # Internal payment status types
│   ├── toss-*-constants.ts                 # Toss Payments API constants (17 files)
│   ├── payments.default-select.ts          # Database selection configs
│   └── payments.relation-select.ts         # Relation loading configs
├── enum/                                    # Enumerations (4 files)
│   ├── order-subscribe-plan-handler.enum.ts # Subscription plan handler states
│   ├── toss-card-*.enum.ts                 # Toss card-related enums (3 files)
├── infterface/                              # Type definitions
│   └── order-subscribe-plan-handler.interface.ts
├── responses/                               # API response types
│   └── payment.success.response.ts
├── payments.controller.spec.ts              # Controller unit tests
└── payments.service.spec.ts                # Service unit tests
```

### Dependencies
- **Internal Dependencies**:
  - `tossClientProvider` - Toss Payments API client
  - `paymentsProviders` - Database repository providers
  - `TongPlacesService` - Site configuration management
  - `SubscribePlansService` - Subscription plan management
  - `PaymentMethodService` - Payment method storage

- **External Dependencies**:
  - Toss Payments API - Payment gateway integration
  - TypeORM - MySQL relational data
  - class-validator - DTO validation
  - axios - HTTP client for Toss API calls
  - NestJS ConfigService - Environment configuration

## 📊 Data Model

### MySQL Entity

**Payment Entity**
```typescript
@Entity()
export class Payment extends RemoBaseWithOutPKAndUUIDParanoidVersioningEntity {
  // Payment Status
  remoPaymentProgressStatus: RemoPaymentProgressStatusType;
  remoPaymentPlanChangeStatus: RemoPaymentPlanChangeStatusType;
  
  // Identifiers
  uuid: string;                         // Primary key (UUID)
  
  // Relations
  subscriber: TongPlace;                // Construction site (composite key)
  subscribePlan: SubscribePlan;         // Subscription plan (composite key)
  prevPayment: Payment;                 // Previous payment in chain
  nextPayment: Payment;                 // Next payment in chain
}
```

### Payment Status Types

#### Progress Status (remoPaymentProgressStatus)
```typescript
export enum RemoPaymentProgressStatusEnum {
  'READY' = 'READY',                    // Payment prepared, not processed
  'CANCELED' = 'CANCELED',              // Cancelled before processing
  'IN-PROGRESS' = 'IN-PROGRESS',        // Currently processing payment
  'EXPIRED' = 'EXPIRED',                // Payment window expired
  'FAILED' = 'FAILED',                  // Payment failed
  'IN-PROGRESS-REFUND' = 'IN-PROGRESS-REFUND', // Refund in progress
  'REFUND' = 'REFUND',                  // Successfully refunded
  'DONE' = 'DONE',                      // Payment completed successfully
}
```

#### Plan Change Status (remoPaymentPlanChangeStatus)
```typescript
export enum RemoPaymentPlanChangeStatusEnum {
  'MAINTAIN' = 'MAINTAIN',              // Same plan as previous
  'UP-GRADE' = 'UP-GRADE',              // Upgrading to higher tier
  'DOWN-GRADE' = 'DOWN-GRADE',          // Downgrading to lower tier
}
```

### Payment Chain Architecture
```mermaid
graph TD
    A[Payment 1: DONE] --> B[Payment 2: READY]
    B --> C[Payment 3: READY]
    A -.prevPayment.-> B
    B -.nextPayment.-> A
    B -.prevPayment.-> C
    C -.nextPayment.-> B
    
    D[TongPlace] -.subscriber.-> A
    D -.subscriber.-> B
    D -.subscriber.-> C
    
    E[SubscribePlan A] -.subscribePlan.-> A
    F[SubscribePlan B] -.subscribePlan.-> B
    F -.subscribePlan.-> C
```

## 🚀 Core Business Logic

### 1. Order Subscribe Plan State Machine

The payment system uses a complex state machine pattern to handle subscription plan changes based on the current payment status:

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

#### State Handler Logic

**READY State Handler**
- Updates existing payment without creating new payment
- Modifies subscription plan and change status
- Used when payment is prepared but not yet processed

**CANCELED State Handler**
- Checks for existing next payment
- If next payment exists: Updates it to READY status
- If no next payment: Creates new payment
- Handles cancellation recovery scenarios

**FAILED/EXPIRED State Handler**
- Creates new payment for retry
- Links failed payment as previous payment
- Updates failed payment status to EXPIRED
- Maintains payment chain integrity

**DONE State Handler**
- Creates or updates next payment
- Maintains subscription continuity
- Links completed payment as previous payment

**IN-PROGRESS/IN-PROGRESS-REFUND State Handlers**
- Blocks new payment creation
- Returns status codes indicating processing state
- Prevents concurrent payment modifications

### 2. Plan Change Status Calculation

```typescript
getNextPendingPaymentPlanChangeState(params: OrderSubscribePlanDto) {
  const { tongPlace, subscribePlan, latestPayment } = params;
  if (latestPayment) {
    if (subscribePlan.price < latestPayment.subscribePlan.price) {
      return RemoPaymentPlanChangeStatusEnum['DOWN-GRADE'];
    } else if (subscribePlan.price > latestPayment.subscribePlan.price)
      return RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
    return RemoPaymentPlanChangeStatusEnum.MAINTAIN;
  }
  return RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
}
```

### 3. Toss Payments Integration

#### Payment Confirmation Flow
```typescript
async create(createPaymentDto: CreatePaymentDto) {
  const secretKey = this.configService.get<string>(
    'TOSS_PAYMENTS_CLIENT_API_SECRET_KEY'
  );
  const encryptedSecretKey = TossClient.generateAuthorization(secretKey);
  
  const { status, statusText, data } = await firstValueFrom(
    this.httpService.post(
      `https://${TOSS_PAYMENT_API_HOST}/${TOSS_PAYMENT_API_VERSION}/payments/confirm`,
      createPaymentDto,
      {
        headers: {
          Authorization: encryptedSecretKey,
          'Content-Type': 'application/json',
        },
      }
    ).pipe(
      catchError((err) => {
        throw this.transformTossPaymentsConfirmErrorToHttpException(err);
      })
    )
  );
  return { status, statusText, data };
}
```

#### Automated Billing with Billing Keys
```typescript
async acceptCardAutoBilling(
  payment: Payment,
  tongPlace: TongPlace,
  paymentMethod: PaymentMethod,
) {
  const params = new AcceptCardAutoBillingParamDto();
  params.billingKey = paymentMethod.billingKey;
  
  const body = new AcceptCardAutoBillingBodyDto();
  body.cardInstallmentPlan = 0;
  body.customerKey = tongPlace.uuid;
  body.orderId = payment.uuid;
  body.customerName = tongPlace.name;
  body.taxExemptionAmount = 0;
  body.taxFreeAmount = 0;
  body.amount = payment.subscribePlan.price;
  
  const response = await this.tossClient.acceptCardAutoBilling(params, body);
  return response;
}
```

### 4. Error Handling and Transformation

#### HTTP Status Code Mapping
```typescript
transformTossPaymentsConfirmErrorToHttpException(err: AxiosError): HttpException {
  const { response } = err;
  const { status, statusText, data } = response;
  switch (status) {
    case 400: return new BadRequestException({ statusText, data });
    case 401: return new ForbiddenException({ statusText, data });
    case 403: return new ForbiddenException({ statusText, data });
    case 404: return new NotFoundException({ statusText, data });
    case 500: return new InternalServerErrorException({ statusText, data });
    default: return new InternalServerErrorException({ statusText, data });
  }
}
```

## 🚀 API Endpoints

### Payment Processing
```http
POST /api/v1/payments/confirm
```
- **Purpose**: Confirm payment with Toss Payments gateway
- **Body**: `CreatePaymentDto` (paymentKey, orderId, amount)
- **Integration**: Direct Toss Payments API integration
- **Error Handling**: Comprehensive HTTP status mapping

### Testing Endpoints
```http
POST /api/v1/payments/test/orderId
```
- **Purpose**: Generate test order ID for development
- **Response**: `{ orderId: string }` (UUID format)

```http
GET /api/v1/payments/test/request-billing-auth/:responseStatus
```
- **Purpose**: Test billing key authorization flow
- **Parameters**: `responseStatus` (success/failure simulation)
- **Query**: `customerKey`, `authKey`
- **Development**: Console logging for debugging

```http
GET /api/v1/payments/request-billing-auth/:responseStatus
```
- **Purpose**: Production billing key authorization
- **Parameters**: `responseStatus`, `customerKey`, `authKey`
- **Integration**: Calls `tossClient.getBillingKeyWithAuthKey()`

### Documentation Test Endpoints
Multiple test endpoints for different Toss Payments DTO validation:
- `POST /test/card-docs` - Card payment DTOs
- `POST /test/payment-docs` - General payment DTOs
- `POST /test/promotion-card-docs` - Card promotion DTOs
- `POST /test/billing-docs` - Billing DTOs
- `POST /test/cash-receipt-docs` - Cash receipt DTOs
- `POST /test/settlement-docs` - Settlement DTOs
- `POST /test/transaction-docs` - Transaction DTOs

### Standard CRUD Operations
```http
GET /api/v1/payments/:id
PATCH /api/v1/payments/:id
DELETE /api/v1/payments/:id
```
- **Purpose**: Standard entity operations
- **Status**: Currently returns placeholder responses

## 🔐 Security & Authorization

### API Key Management
- Toss Payments secret key stored in environment variables
- Base64 encoding with Basic authentication scheme
- Automatic authorization header generation

### Input Validation
- Comprehensive DTO validation using class-validator
- Toss Payments API specification compliance
- Custom validation decorators for payment amounts

### Error Security
- Sanitized error responses to prevent information leakage
- Consistent error format across all payment operations
- Detailed logging for debugging while hiding sensitive data

## 📈 Advanced Features

### Subscription Plan Management
#### State-Based Payment Handling
The system uses a sophisticated state machine to handle subscription plan changes based on current payment status, ensuring data consistency and preventing race conditions.

#### Payment Chain Management
- **Previous/Next Payment Linking**: Maintains complete payment history
- **Automated Retry Logic**: Failed payments automatically create retry chains
- **Plan Change Tracking**: Tracks upgrades, downgrades, and maintenance

### Toss Payments Integration
#### Multi-Payment Method Support
- **Card Payments**: Credit/debit card processing
- **Virtual Accounts**: Bank transfer payments
- **Mobile Payments**: Mobile phone billing
- **Gift Certificates**: Various gift certificate types
- **Easy Pay**: Simplified payment methods

#### Advanced Payment Features
- **Partial Cancellation**: Supports partial refunds
- **Escrow Services**: Buyer protection services
- **Culture Expense**: Cultural expense tax benefits
- **Cash Receipts**: Automatic receipt generation
- **Billing Keys**: Automated recurring payments

### Error Handling System
#### Comprehensive Error Mapping
```typescript
// Toss API error codes mapped to appropriate HTTP exceptions
TossCoreAPIHttpExceptionRecord[400][data?.code ? data.code : statusText]
```

#### Retry Logic
- Exponential backoff for failed payments
- Automatic payment chain creation for retries
- State preservation during failures

## 🔄 Integration Points

### TongPlace Integration
- **Subscriber Relationship**: Each payment linked to construction site
- **Customer Information**: Site details used for payment processing
- **Timezone Handling**: Payment processing respects site timezone

### SubscribePlan Integration
- **Plan Pricing**: Automated price calculation from subscription plans
- **Plan Changes**: Seamless plan upgrade/downgrade handling
- **Plan History**: Complete subscription change tracking

### PaymentMethod Integration
- **Billing Key Storage**: Secure storage of Toss billing keys
- **Automated Billing**: Recurring payment processing
- **Multiple Payment Methods**: Support for various payment types

### External Service Integration
- **Toss Payments API**: Complete payment gateway integration
- **Webhook Support**: Real-time payment status updates
- **Receipt Services**: Automated receipt generation and delivery

## 🚨 Business Rules & Constraints

### Payment Processing Rules
1. **Single Active Payment**: Only one IN-PROGRESS payment per subscriber
2. **Chain Integrity**: Payment chains must maintain referential integrity
3. **Status Transitions**: Payments follow strict state transition rules
4. **Amount Validation**: Minimum payment amount enforcement (1000 units)

### Subscription Plan Rules
1. **Plan Change Validation**: Changes tracked and validated
2. **Pricing Consistency**: Plan prices must match subscription plan pricing
3. **Upgrade/Downgrade Logic**: Automatic classification of plan changes
4. **Billing Cycle Management**: Consistent billing period handling

### Toss Payments Compliance
1. **API Specification Adherence**: Full compliance with Toss Payments API
2. **Security Requirements**: Proper authentication and data encryption
3. **Error Handling Standards**: Consistent error response formatting
4. **Webhook Validation**: Secure webhook event processing

## 🔮 Reconstruction Guidelines

### Database Schema Recreation
1. **Payment Entity**: 
   - Create with composite primary key (subscriberUUID, subscribePlanUUID)
   - Set up self-referencing foreign keys for payment chains
   - Configure proper indexes for status queries

2. **Status Management**:
   - Implement enum constraints for payment statuses
   - Create database triggers for status validation
   - Set up audit logging for status changes

### Service Implementation Priority
1. **Core Payment Logic**: State machine implementation
2. **Toss Client Integration**: API communication layer
3. **Subscription Management**: Plan change handling
4. **Error Handling**: Comprehensive exception management
5. **Testing Infrastructure**: Unit and integration tests

### API Development Sequence
1. **Payment Confirmation**: Basic payment processing
2. **Billing Key Management**: Automated billing setup
3. **Subscription Lifecycle**: Plan change handling
4. **Error Recovery**: Failed payment retry logic
5. **Testing Endpoints**: Development and debugging tools

### Integration Requirements
1. **Toss Payments Account**: Valid merchant account and API credentials
2. **Database Setup**: Proper entity relationships and constraints
3. **Environment Configuration**: Secure API key management
4. **Monitoring Setup**: Payment processing observability
5. **Webhook Infrastructure**: Real-time event processing

### Testing Strategy
1. **Unit Tests**: Individual service method testing
2. **Integration Tests**: Toss Payments API integration
3. **End-to-End Tests**: Complete payment flow validation
4. **Load Testing**: High-volume payment processing
5. **Security Testing**: API key and data protection validation

---

*This documentation provides complete coverage of the payments module, enabling full understanding and reconstruction of this critical payment processing component in the HongTong construction site management system.*