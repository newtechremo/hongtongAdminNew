# Webhook Integration Guide
## HyeonJangTong Construction Safety Platform - Toss Payments Integration

### Overview

This guide covers webhook integration for receiving real-time payment status updates from Toss Payments. The webhook system ensures reliable payment state synchronization and enables automated subscription management based on payment events.

### Webhook Architecture

The system is designed to handle five primary webhook event types from Toss Payments:

1. **PAYMENT_STATUS_CHANGED**: General payment state transitions
2. **DEPOSIT_CALLBACK**: Virtual account deposit notifications  
3. **PAYOUT_STATUS_CHANGED**: Payout completion events (legacy)
4. **METHOD_UPDATED**: Payment method changes (billing keys)
5. **CUSTOMER_STATUS_CHANGED**: Customer account changes

---

## Webhook Event Types

### 1. Payment Status Changed

**Event Type**: `PAYMENT_STATUS_CHANGED`

**Description**: Triggered when payment status changes occur for any payment method.

#### Event Status Codes

```typescript
type TossPaymentPaymentStatusChangedEventType =
  | 'READY'              // Payment created, initial state
  | 'IN_PROGRESS'        // Authentication completed, awaiting confirmation
  | 'EXPIRED'            // Payment expired (30-minute timeout)
  | 'DONE'               // Payment successfully completed
  | 'ABORTED'            // Payment approval failed
  | 'CANCELED'           // Payment cancelled (full refund)
  | 'PARTIAL_CANCELED';  // Payment partially cancelled
```

#### Webhook Payload Structure

```json
{
  "eventType": "PAYMENT_STATUS_CHANGED",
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
  },
  "createdAt": "2023-08-24T10:30:16+09:00"
}
```

---

### 2. Virtual Account Deposit Callback

**Event Type**: `DEPOSIT_CALLBACK`

**Description**: Triggered for virtual account payment status changes, including deposits and deposit failures.

#### Event Status Codes

```typescript
type TossPaymentDepositCallbackEventType =
  | 'READY'                 // Payment created
  | 'IN_PROGRESS'          // Processing deposit
  | 'EXPIRED'              // Virtual account expired
  | 'DONE'                 // Deposit completed successfully
  | 'ABORTED'              // Deposit processing failed
  | 'CANCELED'             // Virtual account cancelled
  | 'PARTIAL_CANCELED';    // Partial refund processed
```

#### Webhook Payload Structure

```json
{
  "eventType": "DEPOSIT_CALLBACK",
  "data": {
    "version": "2022-07-27",
    "paymentKey": "payment_key_xxxxx",
    "type": "NORMAL",
    "orderId": "order_id_xxxxx",
    "orderName": "Construction Site Subscription",
    "status": "DONE",
    "virtualAccount": {
      "accountType": "일반",
      "accountNumber": "12345678901234",
      "bankCode": "20",
      "customerName": "홍길동",
      "dueDate": "2023-08-25T23:59:59+09:00",
      "refundStatus": "NONE",
      "expired": false,
      "settlementStatus": "INCOMPLETED"
    },
    "secret": "webhook_validation_secret"
  },
  "createdAt": "2023-08-24T10:30:16+09:00"
}
```

**Secret Validation**: The `secret` field must be validated against the payment's stored secret to ensure webhook authenticity.

---

### 3. Payment Method Updates

**Event Type**: `METHOD_UPDATED`

**Description**: Triggered when billing keys (stored payment methods) are modified.

#### Event Status Codes

```typescript
type TossPaymentMethodUpdatedEventType =
  | 'ENABLED'        // Payment method activated/registered
  | 'DISABLED'       // Payment method deactivated/removed
  | 'ALIAS_UPDATED'; // Payment method alias changed
```

#### Webhook Payload Structure

```json
{
  "eventType": "METHOD_UPDATED",
  "data": {
    "customerKey": "customer_uuid_v4",
    "billingKey": "billing_key_xxxxx",
    "status": "ENABLED",
    "method": "카드",
    "authenticatedAt": "2023-08-24T10:30:00+09:00",
    "card": {
      "issuerCode": "61",
      "acquirerCode": "61", 
      "number": "433012******1234",
      "cardType": "신용",
      "ownerType": "개인"
    }
  },
  "createdAt": "2023-08-24T10:30:16+09:00"
}
```

---

### 4. Customer Status Changes

**Event Type**: `CUSTOMER_STATUS_CHANGED`

**Description**: Triggered when customer account status changes in brand pay or easy pay systems.

#### Event Status Codes

```typescript
type TossPaymentCustomerStatusChangedEventType =
  | 'CREATED'                // Customer account created
  | 'REMOVED'                // Customer account deleted
  | 'PASSWORD_CHANGED'       // Password updated
  | 'ONE_TOUCH_ACTIVATED'    // One-touch payment enabled
  | 'ONE_TOUCH_DEACTIVATED'; // One-touch payment disabled
```

---

## Webhook Implementation Requirements

### Endpoint Configuration

**Recommended Webhook Endpoint**: `POST /v1/payments/webhooks/toss`

**Security Requirements**:
- HTTPS only (TLS 1.2+)
- Webhook signature validation
- Request timeout: 10 seconds
- Retry policy: 3 attempts with exponential backoff

### Request Headers

```
Content-Type: application/json
User-Agent: TossPayments-Webhook/1.0
X-Toss-Signature: signature_hash
```

### Response Requirements

**Success Response (200)**:
```json
{
  "status": "success",
  "message": "Webhook processed successfully"
}
```

**Error Response (400/500)**:
```json
{
  "status": "error", 
  "message": "Invalid webhook payload"
}
```

---

## Security Implementation

### Webhook Signature Validation

```typescript
import crypto from 'crypto';

class WebhookValidator {
  private readonly webhookSecret: string;
  
  constructor(webhookSecret: string) {
    this.webhookSecret = webhookSecret;
  }
  
  validateSignature(payload: string, signature: string): boolean {
    const expectedSignature = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(payload, 'utf8')
      .digest('base64');
      
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }
  
  validateTimestamp(timestamp: string, toleranceSeconds: number = 300): boolean {
    const webhookTime = new Date(timestamp).getTime();
    const currentTime = Date.now();
    const timeDifference = Math.abs(currentTime - webhookTime) / 1000;
    
    return timeDifference <= toleranceSeconds;
  }
}
```

### Idempotency Protection

```typescript
@Controller('payments/webhooks')
export class PaymentWebhookController {
  private processedWebhooks = new Set<string>();
  
  @Post('toss')
  async handleTossWebhook(
    @Body() payload: TossWebhookPayload,
    @Headers('x-toss-signature') signature: string,
  ) {
    // 1. Validate signature
    const isValidSignature = this.webhookValidator.validateSignature(
      JSON.stringify(payload),
      signature
    );
    
    if (!isValidSignature) {
      throw new UnauthorizedException('Invalid webhook signature');
    }
    
    // 2. Check for duplicate processing
    const webhookId = this.generateWebhookId(payload);
    if (this.processedWebhooks.has(webhookId)) {
      return { status: 'success', message: 'Already processed' };
    }
    
    // 3. Process webhook
    try {
      await this.processWebhook(payload);
      this.processedWebhooks.add(webhookId);
      
      return { status: 'success', message: 'Webhook processed' };
    } catch (error) {
      this.logger.error('Webhook processing failed', error);
      throw new InternalServerErrorException('Webhook processing failed');
    }
  }
  
  private generateWebhookId(payload: TossWebhookPayload): string {
    return crypto
      .createHash('sha256')
      .update(`${payload.eventType}-${payload.data.paymentKey}-${payload.createdAt}`)
      .digest('hex');
  }
}
```

---

## Webhook Processing Logic

### Event Router Implementation

```typescript
@Injectable()
export class WebhookProcessorService {
  private readonly eventHandlers: Map<string, WebhookEventHandler> = new Map([
    ['PAYMENT_STATUS_CHANGED', this.handlePaymentStatusChanged.bind(this)],
    ['DEPOSIT_CALLBACK', this.handleDepositCallback.bind(this)],
    ['METHOD_UPDATED', this.handleMethodUpdated.bind(this)],
    ['CUSTOMER_STATUS_CHANGED', this.handleCustomerStatusChanged.bind(this)],
  ]);
  
  async processWebhook(payload: TossWebhookPayload): Promise<void> {
    const handler = this.eventHandlers.get(payload.eventType);
    
    if (!handler) {
      throw new BadRequestException(`Unsupported event type: ${payload.eventType}`);
    }
    
    await handler(payload.data);
  }
  
  private async handlePaymentStatusChanged(data: PaymentData): Promise<void> {
    const payment = await this.paymentRepository.findOne({
      where: { orderId: data.orderId }
    });
    
    if (!payment) {
      this.logger.warn(`Payment not found for orderId: ${data.orderId}`);
      return;
    }
    
    // Update payment status based on webhook data
    await this.updatePaymentStatus(payment, data);
    
    // Trigger business logic based on new status
    await this.processPaymentStatusChange(payment, data.status);
  }
  
  private async handleDepositCallback(data: VirtualAccountData): Promise<void> {
    // Validate secret for virtual account webhooks
    const payment = await this.paymentRepository.findOne({
      where: { orderId: data.orderId }
    });
    
    if (!payment || payment.secret !== data.secret) {
      throw new UnauthorizedException('Invalid virtual account webhook');
    }
    
    await this.processVirtualAccountDeposit(payment, data);
  }
  
  private async handleMethodUpdated(data: BillingKeyData): Promise<void> {
    const paymentMethod = await this.paymentMethodRepository.findOne({
      where: { billingKey: data.billingKey }
    });
    
    if (!paymentMethod) {
      this.logger.warn(`Payment method not found: ${data.billingKey}`);
      return;
    }
    
    await this.updatePaymentMethodStatus(paymentMethod, data.status);
  }
  
  private async handleCustomerStatusChanged(data: CustomerData): Promise<void> {
    // Handle customer account changes
    await this.processCustomerStatusUpdate(data);
  }
}
```

---

## Business Logic Integration

### Payment Status Synchronization

```typescript
private async updatePaymentStatus(
  payment: Payment, 
  webhookData: PaymentData
): Promise<void> {
  const statusMapping = {
    'READY': RemoPaymentProgressStatusEnum.READY,
    'IN_PROGRESS': RemoPaymentProgressStatusEnum['IN-PROGRESS'],
    'DONE': RemoPaymentProgressStatusEnum.DONE,
    'ABORTED': RemoPaymentProgressStatusEnum.FAILED,
    'EXPIRED': RemoPaymentProgressStatusEnum.EXPIRED,
    'CANCELED': RemoPaymentProgressStatusEnum.CANCELED,
    'PARTIAL_CANCELED': RemoPaymentProgressStatusEnum.CANCELED
  };
  
  const newStatus = statusMapping[webhookData.status];
  if (newStatus && payment.remoPaymentProgressStatus !== newStatus) {
    payment.remoPaymentProgressStatus = newStatus;
    payment.tossPaymentKey = webhookData.paymentKey;
    payment.tossPaymentStatus = webhookData.status;
    payment.approvedAt = webhookData.approvedAt ? new Date(webhookData.approvedAt) : null;
    
    await this.paymentRepository.save(payment);
    
    // Trigger downstream business processes
    await this.processPaymentStatusChange(payment, newStatus);
  }
}
```

### Subscription Management Integration

```typescript
private async processPaymentStatusChange(
  payment: Payment,
  newStatus: RemoPaymentProgressStatusEnum
): Promise<void> {
  switch (newStatus) {
    case RemoPaymentProgressStatusEnum.DONE:
      await this.activateSubscription(payment);
      await this.sendPaymentConfirmation(payment);
      break;
      
    case RemoPaymentProgressStatusEnum.FAILED:
      await this.scheduleRetryPayment(payment);
      await this.notifyPaymentFailure(payment);
      break;
      
    case RemoPaymentProgressStatusEnum.EXPIRED:
      await this.handlePaymentExpiration(payment);
      break;
      
    case RemoPaymentProgressStatusEnum.CANCELED:
      await this.suspendSubscription(payment);
      await this.processRefund(payment);
      break;
  }
}
```

---

## Error Handling & Retry Logic

### Webhook Processing Errors

```typescript
@Injectable()
export class WebhookErrorHandler {
  async handleProcessingError(
    payload: TossWebhookPayload,
    error: Error
  ): Promise<void> {
    this.logger.error('Webhook processing error', {
      eventType: payload.eventType,
      paymentKey: payload.data.paymentKey,
      error: error.message,
      stack: error.stack
    });
    
    // Store failed webhook for manual review
    await this.webhookErrorRepository.save({
      eventType: payload.eventType,
      payload: JSON.stringify(payload),
      errorMessage: error.message,
      retryCount: 0,
      createdAt: new Date()
    });
    
    // Schedule retry if appropriate
    if (this.isRetryableError(error)) {
      await this.scheduleWebhookRetry(payload);
    }
  }
  
  private isRetryableError(error: Error): boolean {
    return error instanceof QueryTimeoutError ||
           error instanceof ConnectionError ||
           error.message.includes('ECONNRESET');
  }
}
```

### Retry Strategy

```typescript
@Injectable()
export class WebhookRetryService {
  private readonly retryDelays = [30, 300, 1800]; // 30s, 5m, 30m
  
  async scheduleWebhookRetry(
    payload: TossWebhookPayload,
    attemptNumber: number = 0
  ): Promise<void> {
    if (attemptNumber >= this.retryDelays.length) {
      await this.handleMaxRetriesExceeded(payload);
      return;
    }
    
    const delay = this.retryDelays[attemptNumber] * 1000;
    
    setTimeout(async () => {
      try {
        await this.webhookProcessor.processWebhook(payload);
      } catch (error) {
        await this.scheduleWebhookRetry(payload, attemptNumber + 1);
      }
    }, delay);
  }
}
```

---

## Testing Webhook Integration

### Local Development Setup

```typescript
// Webhook testing endpoint for development
@Controller('dev/webhooks')
export class DevWebhookController {
  @Post('simulate/:eventType')
  async simulateWebhook(
    @Param('eventType') eventType: string,
    @Body() testData: any
  ) {
    const payload = this.createTestWebhookPayload(eventType, testData);
    await this.webhookProcessor.processWebhook(payload);
    return { status: 'success', message: 'Test webhook processed' };
  }
  
  private createTestWebhookPayload(
    eventType: string,
    testData: any
  ): TossWebhookPayload {
    return {
      eventType: eventType as TossPaymentWebHookEventType,
      data: testData,
      createdAt: new Date().toISOString()
    };
  }
}
```

### Integration Test Examples

```typescript
describe('Webhook Integration', () => {
  describe('Payment Status Changed', () => {
    it('should update payment status on DONE webhook', async () => {
      const webhookPayload = createPaymentStatusWebhook({
        orderId: 'test-order-123',
        status: 'DONE',
        paymentKey: 'payment-key-123'
      });
      
      await request(app.getHttpServer())
        .post('/v1/payments/webhooks/toss')
        .send(webhookPayload)
        .expect(200);
      
      const payment = await paymentRepository.findOne({
        where: { orderId: 'test-order-123' }
      });
      
      expect(payment.remoPaymentProgressStatus).toBe('DONE');
      expect(payment.tossPaymentKey).toBe('payment-key-123');
    });
  });
  
  describe('Virtual Account Deposit', () => {
    it('should validate secret for virtual account webhooks', async () => {
      const webhookPayload = createDepositCallbackWebhook({
        orderId: 'test-order-123',
        secret: 'invalid-secret'
      });
      
      await request(app.getHttpServer())
        .post('/v1/payments/webhooks/toss')
        .send(webhookPayload)
        .expect(401);
    });
  });
});
```

---

## Monitoring & Observability

### Webhook Metrics

1. **Processing Success Rate**: Percentage of successfully processed webhooks
2. **Processing Latency**: Time from webhook receipt to completion
3. **Retry Rate**: Percentage of webhooks requiring retry
4. **Error Distribution**: Types and frequency of processing errors

### Logging Strategy

```typescript
@Injectable()
export class WebhookLogger {
  logWebhookReceived(payload: TossWebhookPayload): void {
    this.logger.info('Webhook received', {
      eventType: payload.eventType,
      paymentKey: payload.data.paymentKey,
      timestamp: payload.createdAt
    });
  }
  
  logWebhookProcessed(payload: TossWebhookPayload, processingTime: number): void {
    this.logger.info('Webhook processed successfully', {
      eventType: payload.eventType,
      paymentKey: payload.data.paymentKey,
      processingTimeMs: processingTime
    });
  }
}
```

---

**Related Documentation:**
- [Payment Confirmation API](./PAYMENT_CONFIRMATION_API.md)
- [Automated Billing Processing](./AUTOMATED_BILLING_PROCESSING.md)
- [Security Implementation](./SECURITY_IMPLEMENTATION.md)
- [Error Handling Reference](./ERROR_HANDLING_REFERENCE.md)