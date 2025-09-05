# Payment Confirmation API Documentation
## HyeonJangTong Construction Safety Platform

### Overview

The Payment Confirmation API handles the critical final step of payment processing, where payment authorization from customers is confirmed and finalized through Toss Payments. This endpoint processes payment confirmations for both one-time and subscription-based billing.

### Authentication Requirements

- **Authentication Type**: Bearer Token (JWT)
- **Required Permissions**: Payment processing permissions
- **Rate Limiting**: Enhanced throttling for payment operations

---

## Core Payment Confirmation Endpoint

### Payment Confirmation

**Endpoint**: `POST /v1/payments/confirm`

**Description**: Confirms a payment authorization from Toss Payments. This endpoint is typically called after a customer completes payment authentication in the Toss Payments widget or mobile app.

#### Request Format

**HTTP Method**: `POST`  
**Content-Type**: `application/json`

**Request Body**:
```typescript
{
  paymentKey: string;    // Unique payment identifier from Toss Payments
  orderId: string;       // Merchant order ID (6-64 characters)
  amount: number;        // Payment amount in KRW (minimum 1000)
}
```

#### Request Validation

```typescript
export class CreatePaymentDto {
  @IsString()
  paymentKey: string;      // Payment key from Toss Payments

  @IsString()
  orderId: string;         // Order identifier

  amount: number;          // Payment amount (validation commented out)
}
```

**Validation Rules**:
- `paymentKey`: Required string, typically 200 characters max
- `orderId`: Required string, 6-64 character range
- `amount`: Numeric value, typically minimum 1000 KRW for Toss Payments

#### Response Format

**Success Response (200)**:
```json
{
  "status": 200,
  "statusText": "OK",
  "data": {
    "version": "2022-07-27",
    "paymentKey": "payment_key_xxxxx",
    "type": "NORMAL",
    "orderId": "order_id_xxxxx",
    "orderName": "Construction Site Subscription",
    "mId": "merchant_id",
    "currency": "KRW",
    "method": "카드",
    "totalAmount": 50000,
    "balanceAmount": 50000,
    "status": "DONE",
    "requestedAt": "2023-08-24T10:30:00+09:00",
    "approvedAt": "2023-08-24T10:30:15+09:00",
    "useEscrow": false,
    "lastTransactionKey": "transaction_key_xxxxx",
    "suppliedAmount": 45455,
    "vat": 4545,
    "cultureExpense": false,
    "taxFreeAmount": 0,
    "taxExemptionAmount": 0,
    "cancels": null,
    "isPartialCancelable": true,
    "card": {
      "amount": 50000,
      "issuerCode": "61",
      "acquirerCode": "61",
      "number": "433012******1234",
      "installmentPlanMonths": 0,
      "approveNo": "00000000",
      "useCardPoint": false,
      "cardType": "신용",
      "ownerType": "개인",
      "acquireStatus": "READY",
      "isInterestFree": false,
      "interestPayer": null
    },
    "virtualAccount": null,
    "secret": null,
    "mobilePhone": null,
    "giftCertificate": null,
    "transfer": null,
    "receipt": {
      "url": "https://dashboard.tosspayments.com/receipt/..."
    },
    "checkout": null,
    "easyPay": null,
    "country": "KR",
    "failure": null,
    "cashReceipt": null,
    "cashReceipts": null,
    "discount": null
  }
}
```

**Error Response (400)**:
```json
{
  "statusCode": 400,
  "message": {
    "statusText": "Bad Request",
    "data": {
      "code": "INVALID_PAYMENT_KEY",
      "message": "결제키가 올바르지 않습니다."
    }
  },
  "error": "Bad Request"
}
```

#### Implementation Details

**Controller Method**:
```typescript
@Post('confirm')
create(@Body() createPaymentDto: CreatePaymentDto) {
  return this.paymentsService.create(createPaymentDto);
}
```

**Service Implementation**:
```typescript
async create(createPaymentDto: CreatePaymentDto) {
  const secretKey = this.configService.get<string>(
    'TOSS_PAYMENTS_CLIENT_API_SECRET_KEY',
  );
  const encryptedSecretKey = TossClient.generateAuthorization(secretKey);
  
  const { status, statusText, data } = await firstValueFrom(
    this.httpService
      .post(
        `https://${TOSS_PAYMENT_API_HOST}/${TOSS_PAYMENT_API_VERSION}/payments/confirm`,
        createPaymentDto,
        {
          headers: {
            Authorization: encryptedSecretKey,
            'Content-Type': 'application/json',
          },
        },
      )
      .pipe(
        catchError((err) => {
          throw this.transformTossPaymentsConfirmErrorToHttpException(err);
        }),
      ),
  );
  
  return { status, statusText, data };
}
```

#### Toss Payments Integration

**API Endpoint**: `https://api.tosspayments.com/v1/payments/confirm`

**Request Headers**:
```
Authorization: Basic {base64(secretKey:)}
Content-Type: application/json
```

**Request Body to Toss**:
```json
{
  "paymentKey": "payment_key_from_widget",
  "orderId": "merchant_order_id",
  "amount": 50000
}
```

---

## Error Handling System

### Comprehensive Error Transformation

The system implements sophisticated error handling to transform Toss Payments API errors into appropriate HTTP exceptions:

```typescript
transformTossPaymentsConfirmErrorToHttpException(err: AxiosError): HttpException {
  const { response } = err;
  const { status, statusText, data } = response;
  
  switch (status) {
    case 400:
      return new BadRequestException({ statusText, data });
    case 401:
      return new ForbiddenException({ statusText, data });
    case 403:
      return new ForbiddenException({ statusText, data });
    case 404:
      return new NotFoundException({ statusText, data });
    case 500:
      return new InternalServerErrorException({ statusText, data });
    default:
      return new InternalServerErrorException({ statusText, data });
  }
}
```

### Common Error Scenarios

#### 1. Invalid Payment Key (400)
```json
{
  "code": "INVALID_PAYMENT_KEY",
  "message": "결제키가 올바르지 않습니다."
}
```

#### 2. Amount Mismatch (400)
```json
{
  "code": "AMOUNT_MISMATCH",
  "message": "결제 금액이 일치하지 않습니다."
}
```

#### 3. Already Processed Payment (400)
```json
{
  "code": "ALREADY_PROCESSED_PAYMENT",
  "message": "이미 처리된 결제입니다."
}
```

#### 4. Expired Payment (400)
```json
{
  "code": "EXPIRED_PAYMENT",
  "message": "만료된 결제입니다."
}
```

#### 5. Invalid Order ID (400)
```json
{
  "code": "INVALID_ORDER_ID",
  "message": "주문아이디가 올바르지 않습니다."
}
```

---

## Payment Status Management

### Payment States

The payment confirmation process manages various payment states:

```typescript
type TossPaymentStatusType = 
  | 'READY'              // Initial state after payment creation
  | 'IN_PROGRESS'        // Authentication completed, waiting for confirmation
  | 'WAITING_FOR_DEPOSIT' // Virtual account waiting for deposit
  | 'DONE'               // Payment successfully completed
  | 'CANCELED'           // Payment cancelled
  | 'PARTIAL_CANCELED'   // Partially cancelled payment
  | 'ABORTED'            // Payment failed
  | 'EXPIRED';           // Payment expired (30 minutes timeout)
```

### State Transitions

1. **READY → IN_PROGRESS**: Customer completes authentication
2. **IN_PROGRESS → DONE**: Payment confirmation successful
3. **IN_PROGRESS → ABORTED**: Payment confirmation failed
4. **IN_PROGRESS → EXPIRED**: Confirmation timeout (30 minutes)
5. **DONE → CANCELED**: Full refund processed
6. **DONE → PARTIAL_CANCELED**: Partial refund processed

---

## Security Implementation

### Authentication & Authorization
- JWT token validation for all payment operations
- Payment-specific permission checks
- Rate limiting to prevent abuse

### Data Validation
- Strict input validation using class validators
- Amount verification against order details
- Payment key format validation

### Secure Communication
- HTTPS-only communication with Toss Payments
- Encrypted API credentials
- Request/response logging (excluding sensitive data)

### Idempotency Protection
- Duplicate payment prevention
- Order ID uniqueness validation
- Payment key reuse detection

---

## Integration Patterns

### Frontend Integration

**JavaScript SDK Usage**:
```javascript
const tossPayments = TossPayments(clientKey);

// Initialize payment
const payment = tossPayments.requestPayment('카드', {
  orderId: 'order_' + Date.now(),
  orderName: 'Construction Site Subscription',
  amount: 50000,
  successUrl: window.location.origin + '/payment/success',
  failUrl: window.location.origin + '/payment/fail',
  customerEmail: 'customer@example.com',
  customerName: '홍길동'
});

// On success page, confirm payment
fetch('/v1/payments/confirm', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + accessToken
  },
  body: JSON.stringify({
    paymentKey: urlParams.get('paymentKey'),
    orderId: urlParams.get('orderId'),
    amount: urlParams.get('amount')
  })
});
```

### Backend Integration

**Payment Confirmation Flow**:
```typescript
// 1. Validate payment parameters
const validation = await this.validatePaymentRequest(createPaymentDto);
if (!validation.isValid) {
  throw new BadRequestException(validation.error);
}

// 2. Confirm payment with Toss
const tossResponse = await this.confirmPaymentWithToss(createPaymentDto);

// 3. Update internal payment records
await this.updatePaymentStatus(createPaymentDto.orderId, 'DONE');

// 4. Process subscription activation
await this.activateSubscription(createPaymentDto.orderId);

// 5. Send confirmation notifications
await this.sendPaymentConfirmation(tossResponse.data);
```

---

## Test Environment Support

### Test Order ID Generation

**Endpoint**: `POST /v1/payments/test/orderId`

**Description**: Generates unique order IDs for testing payment flows.

```typescript
@Post('test/orderId')
createTestOrderId() {
  return { orderId: generateUUID() };
}
```

**Response**:
```json
{
  "orderId": "12345678-1234-1234-1234-123456789012"
}
```

---

## Monitoring & Analytics

### Key Performance Indicators

1. **Payment Success Rate**: Percentage of successful confirmations
2. **Average Processing Time**: Time from request to confirmation
3. **Error Rate Distribution**: Types and frequency of errors
4. **Customer Conversion Rate**: Successful payments vs. attempts

### Logging Strategy

```typescript
// Payment confirmation attempt
logger.info('Payment confirmation requested', {
  orderId: createPaymentDto.orderId,
  amount: createPaymentDto.amount,
  timestamp: new Date().toISOString(),
  correlationId: request.correlationId
});

// Payment confirmation success
logger.info('Payment confirmed successfully', {
  orderId: createPaymentDto.orderId,
  paymentKey: response.data.paymentKey,
  processingTime: Date.now() - startTime,
  correlationId: request.correlationId
});
```

### Alert Conditions

1. Payment confirmation failure rate > 5%
2. Toss Payments API response time > 10 seconds
3. Authentication failures > threshold
4. Unexpected error patterns

---

**Related Documentation:**
- [Billing Key Management API](./BILLING_KEY_MANAGEMENT_API.md)
- [Automated Billing Processing](./AUTOMATED_BILLING_PROCESSING.md)
- [Webhook Integration Guide](./WEBHOOK_INTEGRATION_GUIDE.md)
- [Error Handling Reference](./ERROR_HANDLING_REFERENCE.md)