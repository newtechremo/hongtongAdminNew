# Advanced Payment & Subscription Management APIs
## HyeonJangTong Construction Safety Platform

### Executive Summary

This document provides comprehensive documentation for the advanced payment and subscription management endpoints of the HyeonJangTong construction safety platform. These APIs handle complex subscription lifecycle management, payment processing, financial reporting, and integration with background job processing systems.

The system supports sophisticated subscription scenarios including plan upgrades/downgrades, failed payment recovery, refund processing, and automated billing through queue-based background processing.

### Key Business Domains

#### 1. Subscription Lifecycle Management
- Subscription plan creation and management
- Plan availability queries for ordering
- Subscription upgrades and downgrades
- Payment status transitions and state management

#### 2. Advanced Payment Processing
- Automated billing through background queues
- Payment retry mechanisms for failed transactions
- Refund processing and tracking
- Payment method management

#### 3. Financial Operations
- Payment history tracking
- Subscription analytics
- Revenue reporting capabilities
- Transaction audit trails

---

## Payment Processing APIs

### 1. Payment Confirmation API

**Endpoint**: `POST /v1/payments/confirm`

**Description**: Confirms payment transactions with Toss Payments gateway. This endpoint handles the final payment confirmation step in the payment flow.

#### Authentication
- **Required**: JWT User Authentication
- **Rate Limiting**: Applied via Redis throttling

#### Request Body
```typescript
{
  paymentKey: string;      // Toss Payments payment key
  orderId: string;         // Order identifier (UUID format)
  amount: number;          // Payment amount in KRW
}
```

#### Request Validation
- `paymentKey`: Required, provided by Toss Payments
- `orderId`: Must be valid UUID format
- `amount`: Must be positive integer

#### Response Examples

**Success (200)**:
```json
{
  "status": 200,
  "statusText": "OK",
  "data": {
    "paymentKey": "tgen_20241201123456_Aa1B2C",
    "orderId": "01234567-89ab-cdef-0123-456789abcdef",
    "amount": 15000,
    "status": "DONE",
    "requestedAt": "2024-12-01T12:34:56+09:00",
    "approvedAt": "2024-12-01T12:35:01+09:00"
  }
}
```

**Error (400 - Bad Request)**:
```json
{
  "statusText": "Bad Request",
  "data": {
    "code": "INVALID_PARAMETER",
    "message": "결제 금액이 올바르지 않습니다."
  }
}
```

#### Business Logic
1. Validates payment parameters against Toss Payments API
2. Confirms payment with Toss Payments gateway
3. Updates internal payment records
4. Returns payment confirmation details

---

### 2. Test Order ID Generation

**Endpoint**: `POST /v1/payments/test/orderId`

**Description**: Generates test order IDs for development and testing purposes.

#### Authentication
- **Required**: None (Test endpoint)

#### Response
```json
{
  "orderId": "01234567-89ab-cdef-0123-456789abcdef"
}
```

#### Usage Notes
- Only for testing and development environments
- Generates UUID v4 format order identifiers
- Should not be used in production payment flows

---

### 3. Payment Webhook Validation Endpoints

The system includes comprehensive webhook validation for Toss Payments integration:

#### Supported Webhook Events
- `PAYMENT_STATUS_CHANGED`: Payment status updates
- `DEPOSIT_CALLBACK`: Virtual account deposit notifications
- `METHOD_UPDATED`: Payment method updates
- `CUSTOMER_STATUS_CHANGED`: Customer status changes

#### Webhook Processing
1. **Signature Validation**: Verifies webhook authenticity
2. **Event Processing**: Handles different event types appropriately
3. **State Management**: Updates payment and subscription states
4. **Error Handling**: Implements retry mechanisms for failed processing

---

## Subscription Management APIs

### 1. Available Subscription Plans Query

**Endpoint**: `GET /v1/subscribe-plans/available/list`

**Description**: Retrieves available subscription plans for ordering. Supports pagination and filtering.

#### Authentication
- **Required**: None (Public endpoint for plan browsing)
- **Optional**: JWT User Authentication for personalized plans

#### Query Parameters
```typescript
{
  page?: number;           // Page number (default: 1)
  count?: number;          // Items per page (default: 20)
  duration?: string;       // Filter by subscription duration
  minPrice?: number;       // Minimum price filter
  maxPrice?: number;       // Maximum price filter
}
```

#### Response Example
```json
{
  "data": [
    {
      "uuid": "plan-uuid-1",
      "name": "현장통 베이직 플랜",
      "description": "기본적인 현장 관리 기능을 제공합니다.",
      "price": 29000,
      "duration": "MONTHLY",
      "quota": [
        {
          "resourceType": "USER_LIMIT",
          "maxValue": 50,
          "description": "최대 사용자 수"
        },
        {
          "resourceType": "STORAGE_LIMIT",
          "maxValue": 5000,
          "description": "저장 공간 (MB)"
        }
      ]
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 12,
    "itemsPerPage": 20
  }
}
```

#### Business Logic
1. Queries active subscription plans from database
2. Applies filtering based on query parameters
3. Returns paginated results with quota information
4. Includes pricing in Korean Won (KRW)

---

### 2. Subscription Plan Creation (Deprecated)

**Endpoint**: `POST /v1/subscribe-plans`

**Description**: Creates new subscription plans. This endpoint is marked as deprecated and should only be used by administrators.

#### Authentication
- **Required**: JWT Admin Authentication
- **Deprecated**: Use admin panel instead

#### Request Body
```typescript
{
  name: string;            // Plan name (max 500 chars)
  description: string;     // Plan description (max 2000 chars)
  price: number;          // Price in KRW
  duration: "MONTHLY" | "YEARLY" | "WEEKLY";
  quota: {
    resourceType: string;
    maxValue: number;
    description: string;
  }[];
}
```

---

## Payment Method Management APIs

### 1. Payment Method Registration

**Description**: Payment method registration is handled through the PaymentMethodService but does not have direct HTTP endpoints. It's integrated into the subscription ordering process.

#### Key Features
- **Billing Key Storage**: Securely stores Toss Payments billing keys
- **TongPlace Association**: Associates payment methods with construction sites
- **Privacy Controls**: Provides public/private views of payment method data

#### Data Model
```typescript
{
  uuid: string;                    // Payment method identifier
  billingKey: string;             // Toss Payments billing key (private)
  cardType: string;               // Card type (CREDIT/DEBIT/etc.)
  cardNumber: string;             // Masked card number (****-****-****-1234)
  tongPlace: TongPlace;           // Associated construction site
  createdAt: Date;
  updatedAt: Date;
}
```

### 2. Payment Method Querying

#### Find Payment Methods by TongPlace
```typescript
// Service Method Signature
findPaymentMethodWithTongPlaceUUID(
  params: { uuid: string },
  isPrivate: boolean = true,
  queryRunner?: QueryRunner
): Promise<PaymentMethod[]>
```

#### Find Single Payment Method
```typescript
// Service Method Signature
findOnePaymentMethodWithTongPlaceUUID(
  params: { paymentMethodUUID: string, tongPlaceUUID: string },
  isPrivate: boolean = true,
  queryRunner?: QueryRunner
): Promise<PaymentMethod>
```

---

## Background Payment Processing

### 1. Payment Queue System

The system uses BullMQ for background payment processing with the following architecture:

#### Queue Configuration
- **Queue Name**: `PAYMENT_QUEUE`
- **Concurrency**: 1000 concurrent workers
- **Prefix**: `PAYMENT_QUEUE_PREFIX`

#### Job Data Structure
```typescript
{
  payment: Payment;              // Payment entity
  tongPlace: TongPlace;          // Construction site
  paymentMethodUUID: string;     // Payment method identifier
  isOnce: boolean;              // One-time vs recurring payment
}
```

### 2. Payment Processing Workflow

#### Step 1: Job Initialization (Progress: 0%)
- Receives payment job from queue
- Logs processing start

#### Step 2: Data Validation (Progress: 20%)
- Validates payment exists and is in IN-PROGRESS status
- Verifies payment method availability
- Checks TongPlace association

#### Step 3: Payment Execution (Progress: 40-60%)
- Calls Toss Payments API for billing
- Handles payment response
- Updates payment status

#### Step 4: State Management (Progress: 80%)
- Updates payment entity status
- Manages subscription state transitions
- Handles next payment scheduling

#### Step 5: Completion (Progress: 100%)
- Logs successful completion
- Notifies relevant systems
- Cleans up temporary data

### 3. Payment Status Management

#### Payment Progress States
- `READY`: Payment prepared but not processed
- `IN-PROGRESS`: Payment currently being processed
- `IN-PROGRESS-REFUND`: Refund processing in progress
- `DONE`: Payment completed successfully
- `FAILED`: Payment failed
- `EXPIRED`: Payment expired due to retry failures
- `CANCELED`: Payment canceled
- `REFUND`: Refund completed

#### Plan Change States
- `MAINTAIN`: No plan change
- `UPGRADE`: Plan upgrade requested
- `DOWNGRADE`: Plan downgrade requested

---

## Subscription Lifecycle Management

### 1. Order Subscription Plan Process

The `orderSubscribePlan` service method handles complex subscription lifecycle scenarios:

#### Scenario: READY Status
- **Action**: Update existing pending payment with new plan
- **Use Case**: Customer changes plan before payment processing

#### Scenario: CANCELED Status
- **Action**: Create new payment or update existing next payment
- **Use Case**: Customer reactivates after cancellation

#### Scenario: FAILED/EXPIRED Status
- **Action**: Create new payment with same duration + schedule next payment
- **Use Case**: Retry failed payments with new payment period

#### Scenario: DONE Status
- **Action**: Update or create next payment
- **Use Case**: Plan change for active subscription

#### Scenario: IN-PROGRESS/IN-PROGRESS-REFUND Status
- **Action**: No changes, return processing status
- **Use Case**: Prevent concurrent plan modifications

#### Scenario: REFUND Status
- **Action**: Create new payment for new subscription
- **Use Case**: Start new subscription after refund

### 2. Payment Chain Management

The system maintains a linked chain of payments for subscription continuity:

```
Previous Payment ← Current Payment → Next Payment
      ↓                  ↓              ↓
   REFUND/DONE      IN-PROGRESS      READY
```

This chain ensures:
- **Audit Trail**: Complete payment history
- **State Consistency**: Prevents duplicate payments
- **Recovery Capability**: Failed payment retry mechanisms

---

## Error Handling & Security

### 1. Toss Payments Error Transformation

The system includes comprehensive error mapping from Toss Payments API:

#### HTTP Status Code Mapping
- `400`: Bad Request → `BadRequestException`
- `401`/`403`: Unauthorized/Forbidden → `ForbiddenException`
- `404`: Not Found → `NotFoundException`
- `500`: Server Error → `InternalServerErrorException`

### 2. Security Implementations

#### API Security
- **JWT Authentication**: Required for user-specific operations
- **Rate Limiting**: Redis-based request throttling
- **Input Validation**: Comprehensive DTO validation
- **SQL Injection Prevention**: TypeORM parameterized queries

#### Payment Security
- **PCI DSS Compliance**: Through Toss Payments integration
- **Billing Key Protection**: Encrypted storage and transmission
- **Webhook Validation**: Signature verification for authentic requests
- **Audit Logging**: Complete transaction logging for compliance

### 3. Business Logic Validation

#### Payment Validation
- Order ID format validation (UUID v4)
- Amount validation (positive integers)
- Payment method existence verification
- Subscription plan availability checks

#### Subscription Validation
- Plan compatibility checks
- Quota limit validations
- Billing cycle alignment
- Customer eligibility verification

---

## Korean Construction Industry Context

### 1. Regulatory Compliance
- **Construction Industry Payment Standards**: Aligned with Korean construction payment practices
- **VAT Handling**: Proper VAT calculation and reporting for B2B transactions
- **Financial Regulations**: Compliance with Korean financial service regulations

### 2. Business Model Considerations
- **Construction Site Lifecycle**: Subscription periods aligned with typical project durations
- **Seasonal Billing**: Support for project-based irregular billing cycles
- **Multi-Company Billing**: Support for construction consortium payments

### 3. Localization Features
- **Korean Won (KRW)**: All pricing in local currency
- **Business Hours**: Payment processing aligned with Korean business hours
- **Holiday Handling**: Integration with Korean national holiday calendar for billing schedule adjustments

---

## Integration Points & Dependencies

### 1. External Services
- **Toss Payments**: Primary payment gateway
- **Redis**: Caching and queue management
- **MySQL**: Primary payment data storage
- **MongoDB**: Document-based auxiliary data

### 2. Internal Services
- **TongPlace Management**: Construction site data
- **Organization Quotas**: Resource usage tracking
- **FCM Notifications**: Payment status notifications
- **Audit Logging**: Financial transaction logging

### 3. Background Processes
- **Payment Processing Queue**: Automated billing execution
- **Retry Mechanisms**: Failed payment recovery
- **Notification Systems**: Payment status updates
- **Reporting Aggregation**: Financial analytics and reporting

---

This documentation provides comprehensive coverage of the advanced payment and subscription management capabilities in the HyeonJangTong platform, ensuring complete understanding of financial operations, security implementations, and Korean construction industry-specific features.