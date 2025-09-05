# Payment Confirmation Processing API

**API Endpoint**: `POST /v1/payments/confirm`  
**API Name**: Payment confirmation processing  
**Category**: Payment Processing  
**Priority**: High  
**Last Updated**: 2025-08-22

## Overview

Processes payment confirmations through the Toss Payments integration, handling transaction validation, payment status updates, and order fulfillment workflows. This API serves as the critical confirmation endpoint for construction industry subscription payments, service fees, and transaction processing.

## Authentication & Authorization

- **Authentication Required**: Yes (implied by controller context)
- **Authentication Method**: Varies based on payment context
- **Guards Applied**: Standard payment processing security measures

## Request Specification

### HTTP Method
```
POST
```

### Route Pattern
```
/v1/payments/confirm
```

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Content-Type` | string | Yes | Must be `application/json` |
| `Authorization` | string | Conditional | Bearer token when authentication required |

### Request Body

```typescript
{
  paymentKey: string;                      // Toss Payments payment key
  orderId: string;                         // Merchant order identifier
  amount: number;                          // Payment amount in currency units
  currency?: string;                       // Payment currency (default: KRW)
  customerKey?: string;                    // Customer identifier for billing
  metadata?: {
    subscriptionPlan?: string;             // Subscription plan identifier
    tongPlaceUUID?: string;                // Construction site UUID
    contractorUUID?: string;               // Contractor UUID
    partnerCompanyUUID?: string;           // Partner company UUID
    serviceType?: string;                  // Type of service being paid for
    billingPeriod?: string;                // Billing period (monthly/yearly)
    additionalServices?: Array<string>;    // Additional services included
  };
  customerInfo?: {
    name?: string;                         // Customer name
    email?: string;                        // Customer email
    phone?: string;                        // Customer phone number
    organizationName?: string;             // Organization name
  };
  webhookData?: {
    eventType: string;                     // Webhook event type
    data: object;                          // Webhook payload data
  };
}
```

#### Field Descriptions

**Required Payment Fields:**
- **paymentKey**: Unique Toss Payments transaction identifier
- **orderId**: Merchant-generated order identifier for transaction tracking
- **amount**: Payment amount in the smallest currency unit (e.g., Korean won)

**Optional Fields:**
- **currency**: Payment currency code (defaults to KRW for Korean market)
- **customerKey**: Customer identifier for recurring billing and customer management
- **metadata**: Construction industry specific metadata including site and organization information
- **customerInfo**: Customer contact and organization information
- **webhookData**: Webhook event data from Toss Payments notifications

### Validation Rules

1. **Payment Key**: Must be valid Toss Payments payment key format
2. **Order ID**: Must be valid merchant order identifier
3. **Amount**: Must be positive integer representing payment amount
4. **Currency**: Must be supported currency code (KRW, USD, etc.)
5. **UUID Fields**: All UUID fields in metadata must be valid UUID v4 format

## Response Specification

### Success Response (200 OK)

```typescript
{
  paymentResult: {
    paymentKey: string;                    // Toss Payments payment key
    orderId: string;                       // Order identifier
    status: string;                        // Payment status (DONE, FAILED, CANCELED)
    amount: number;                        // Confirmed payment amount
    currency: string;                      // Payment currency
    approvedAt: string;                    // Payment approval timestamp
    transactionId: string;                 // Internal transaction ID
  };
  tossPaymentDetails: {
    method: string;                        // Payment method used
    card?: {
      company: string;                     // Card company
      number: string;                      // Masked card number
      installmentPlanMonths: number;       // Installment plan
      approveNo: string;                   // Card approval number
      useCardPoint: boolean;               // Whether card points used
      cardType: string;                    // Card type (credit/debit)
      ownerType: string;                   // Card owner type
      acquireStatus: string;               // Acquisition status
    };
    transfer?: {
      bankCode: string;                    // Bank code for transfer
      settlementStatus: string;            // Settlement status
    };
    virtualAccount?: {
      bankCode: string;                    // Virtual account bank
      accountNumber: string;               // Virtual account number
      accountType: string;                 // Account type
      expired: boolean;                    // Whether expired
      settlementStatus: string;            // Settlement status
    };
    receipt: {
      url: string;                         // Receipt URL
    };
  };
  orderProcessing: {
    orderStatus: string;                   // Order fulfillment status
    serviceActivation: {
      subscriptionActivated: boolean;      // Whether subscription activated
      servicesEnabled: Array<string>;      // Services enabled
      subscriptionPeriod?: {
        startDate: string;                 // Subscription start date
        endDate: string;                   // Subscription end date
        renewalDate: string;               // Next renewal date
      };
    };
    organizationUpdates: {
      tongPlaceUpdated: boolean;           // TongPlace service status updated
      contractorUpdated: boolean;          // Contractor service status updated
      partnerCompanyUpdated: boolean;      // Partner company service status updated
      quotasUpdated: Array<string>;        // Quota types updated
    };
  };
  billingInformation: {
    invoiceGenerated: boolean;             // Whether invoice generated
    invoiceNumber?: string;                // Invoice number if generated
    billingAddress?: {
      companyName: string;                 // Billing company name
      address: string;                     // Billing address
      businessNumber?: string;             // Business registration number
      contactPerson: string;               // Contact person
      phone: string;                       // Contact phone
      email: string;                       // Contact email
    };
    taxInformation?: {
      vatIncluded: boolean;                // Whether VAT included
      vatAmount: number;                   // VAT amount
      taxExempt: boolean;                  // Whether tax exempt
    };
  };
  processingMetadata: {
    processedAt: string;                   // Processing timestamp
    processingDuration: number;            // Processing time in milliseconds
    tossResponseTime: number;              // Toss API response time
    internalProcessingTime: number;        // Internal processing time
    webhookProcessed: boolean;             // Whether webhook was processed
  };
}
```

#### Response Field Details

- **paymentResult**: Core payment confirmation details from Toss Payments
- **tossPaymentDetails**: Detailed payment method information from Toss
- **orderProcessing**: Service activation and order fulfillment results
- **billingInformation**: Invoice and billing address information
- **processingMetadata**: Processing performance and timing information

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
  details?: {
    field: string;                         // Field causing validation error
    value: any;                           // Invalid value
    expected: string;                     // Expected value format
  };
}
```

**Common Causes:**
- Invalid payment key format
- Missing required fields (paymentKey, orderId, amount)
- Invalid amount value (must be positive integer)
- Invalid currency code

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 402 Payment Required
```typescript
{
  statusCode: 402;
  message: string;
  error: "Payment Required";
  paymentDetails: {
    paymentStatus: string;                 // Current payment status
    failureReason?: string;                // Reason for payment failure
    retryAllowed: boolean;                 // Whether retry is allowed
  };
}
```

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

**Common Causes:**
- Payment key not found in Toss Payments
- Order ID not found in system
- Customer key not found

#### 409 Conflict
```typescript
{
  statusCode: 409;
  message: string;
  error: "Conflict";
  conflictDetails: {
    paymentStatus: string;                 // Current payment status
    previouslyProcessed: boolean;          // Whether already processed
    conflictingOrderId?: string;           // Conflicting order ID
  };
}
```

#### 422 Unprocessable Entity
```typescript
{
  statusCode: 422;
  message: string;
  error: "Unprocessable Entity";
  tossError?: {
    code: string;                          // Toss error code
    message: string;                       // Toss error message
  };
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 502 Bad Gateway
```typescript
{
  statusCode: 502;
  message: string;
  error: "Bad Gateway";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **Payment Validation**: Validates payment confirmation request against Toss Payments
2. **Transaction Processing**: Confirms payment with Toss Payments API
3. **Order Fulfillment**: Activates subscriptions and services based on payment
4. **Organization Updates**: Updates construction organization service statuses
5. **Billing Processing**: Generates invoices and billing records
6. **Audit Logging**: Records complete payment transaction audit trail

### Toss Payments Integration

- **API Version**: Latest Toss Payments API
- **Authentication**: Secure API key authentication with Toss
- **Webhook Handling**: Processing of Toss Payments webhook notifications
- **Error Handling**: Comprehensive handling of Toss Payments error responses

### Service Activation Logic

- **Subscription Management**: Automatic subscription activation upon payment
- **Quota Management**: Service quota allocation based on subscription plan
- **Organization Services**: Activation of construction industry specific services
- **Billing Cycle Management**: Setup of recurring billing cycles

## Usage Examples

### Basic Payment Confirmation

```bash
curl -X POST "https://api.example.com/v1/payments/confirm" \
  -H "Content-Type: application/json" \
  -d '{
    "paymentKey": "payment_key_from_toss_12345",
    "orderId": "ORDER-20250822-001",
    "amount": 50000,
    "currency": "KRW",
    "customerKey": "customer_123456",
    "metadata": {
      "subscriptionPlan": "premium",
      "tongPlaceUUID": "456e7890-e89b-12d3-a456-426614174001",
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "serviceType": "construction_management",
      "billingPeriod": "monthly"
    },
    "customerInfo": {
      "name": "김철수",
      "email": "chulsu.kim@construction.co.kr",
      "phone": "010-1234-5678",
      "organizationName": "ABC Construction Co., Ltd."
    }
  }'
```

### Webhook Payment Confirmation

```bash
curl -X POST "https://api.example.com/v1/payments/confirm" \
  -H "Content-Type: application/json" \
  -d '{
    "paymentKey": "payment_key_from_webhook_67890",
    "orderId": "ORDER-20250822-002",
    "amount": 100000,
    "webhookData": {
      "eventType": "Payment.Approved",
      "data": {
        "paymentKey": "payment_key_from_webhook_67890",
        "status": "DONE",
        "totalAmount": 100000
      }
    }
  }'
```

### Response Example

```json
{
  "paymentResult": {
    "paymentKey": "payment_key_from_toss_12345",
    "orderId": "ORDER-20250822-001",
    "status": "DONE",
    "amount": 50000,
    "currency": "KRW",
    "approvedAt": "2025-08-22T14:30:00.000Z",
    "transactionId": "TXN-789e0123-e89b-12d3-a456-426614174002"
  },
  "tossPaymentDetails": {
    "method": "CARD",
    "card": {
      "company": "현대카드",
      "number": "433012******1234",
      "installmentPlanMonths": 0,
      "approveNo": "00000000",
      "useCardPoint": false,
      "cardType": "CREDIT",
      "ownerType": "PERSONAL",
      "acquireStatus": "READY"
    },
    "receipt": {
      "url": "https://dashboard.tosspayments.com/receipt/payment_key_from_toss_12345"
    }
  },
  "orderProcessing": {
    "orderStatus": "FULFILLED",
    "serviceActivation": {
      "subscriptionActivated": true,
      "servicesEnabled": ["construction_management", "safety_monitoring", "attendance_tracking"],
      "subscriptionPeriod": {
        "startDate": "2025-08-22T14:30:00.000Z",
        "endDate": "2025-09-22T14:30:00.000Z",
        "renewalDate": "2025-09-20T00:00:00.000Z"
      }
    },
    "organizationUpdates": {
      "tongPlaceUpdated": true,
      "contractorUpdated": true,
      "partnerCompanyUpdated": false,
      "quotasUpdated": ["user_quota", "storage_quota", "sms_quota"]
    }
  },
  "billingInformation": {
    "invoiceGenerated": true,
    "invoiceNumber": "INV-20250822-001",
    "billingAddress": {
      "companyName": "ABC Construction Co., Ltd.",
      "address": "서울시 강남구 테헤란로 123",
      "businessNumber": "123-45-67890",
      "contactPerson": "김철수",
      "phone": "010-1234-5678",
      "email": "chulsu.kim@construction.co.kr"
    },
    "taxInformation": {
      "vatIncluded": true,
      "vatAmount": 5000,
      "taxExempt": false
    }
  },
  "processingMetadata": {
    "processedAt": "2025-08-22T14:30:15.000Z",
    "processingDuration": 1250,
    "tossResponseTime": 345,
    "internalProcessingTime": 905,
    "webhookProcessed": false
  }
}
```

## Business Rules & Constraints

### Payment Processing Rules

1. **Payment Verification**: All payments verified with Toss Payments before processing
2. **Amount Validation**: Payment amounts validated against order totals
3. **Duplicate Prevention**: Duplicate payment processing prevention mechanisms
4. **Currency Handling**: Consistent currency handling throughout payment flow

### Service Activation Rules

1. **Immediate Activation**: Services activated immediately upon payment confirmation
2. **Quota Allocation**: Service quotas allocated based on subscription plan
3. **Organization Linking**: Services linked to appropriate construction organizations
4. **Billing Cycle Setup**: Recurring billing cycles established for subscriptions

### Construction Industry Rules

1. **Business Compliance**: Billing and invoicing compliant with Korean business regulations
2. **Construction Services**: Service activation aligned with construction industry requirements
3. **Multi-Organization Support**: Payment processing supports complex organizational structures
4. **Safety Service Priority**: Critical safety services prioritized in activation

## Error Handling & Edge Cases

### Payment Processing Issues

1. **Toss Payments Failures**: Comprehensive handling of Toss Payments API failures
2. **Network Timeouts**: Graceful handling of network connectivity issues
3. **Duplicate Payments**: Detection and handling of duplicate payment attempts
4. **Partial Failures**: Handling of partial service activation failures

### Service Activation Issues

1. **Quota Limitations**: Handling of quota allocation failures
2. **Organization Conflicts**: Resolution of organizational service conflicts
3. **Billing Setup Failures**: Fallback mechanisms for billing setup issues
4. **Service Dependencies**: Management of service dependency requirements

## Security Considerations

### Payment Security

1. **PCI Compliance**: Payment processing follows PCI DSS requirements
2. **Data Encryption**: Sensitive payment data encrypted in transit and storage
3. **API Security**: Secure communication with Toss Payments API
4. **Audit Logging**: Comprehensive audit trail for payment transactions

### Financial Data Protection

1. **Access Control**: Strict access controls for payment and financial data
2. **Data Minimization**: Only necessary financial data stored and processed
3. **Retention Policies**: Appropriate retention policies for financial records
4. **Fraud Prevention**: Fraud detection and prevention mechanisms

## Performance Characteristics

### Expected Performance

- **Response Time**: < 2 seconds for payment confirmation
- **Throughput**: 100+ concurrent payment confirmations
- **Toss API Integration**: < 1 second response time from Toss Payments
- **Service Activation**: < 5 seconds for complete service activation

### Scalability Considerations

1. **Payment Volume**: Support for high payment volumes during peak periods
2. **Service Activation**: Efficient batch processing for service activations
3. **Database Performance**: Optimized database operations for payment processing
4. **External API Management**: Efficient management of Toss Payments API calls

## Monitoring & Observability

### Payment Metrics

1. **Success Rate**: Payment confirmation success rate monitoring
2. **Processing Time**: Payment processing duration tracking
3. **Error Distribution**: Payment error type and frequency analysis
4. **Revenue Tracking**: Payment amount and revenue tracking

### Business Metrics

1. **Subscription Activation**: Subscription activation success rate
2. **Service Adoption**: Service activation and usage patterns
3. **Customer Satisfaction**: Payment experience and satisfaction metrics
4. **Financial Performance**: Revenue and payment performance analysis

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

Payment processing for construction industry services requires handling complex organizational structures, compliance with Korean business regulations, and integration with construction-specific service offerings.

### Toss Payments Integration

This API leverages Toss Payments, a leading Korean payment processor, providing comprehensive payment method support including cards, bank transfers, and virtual accounts popular in the Korean construction industry.

### Future Enhancements

1. **Recurring Payment Management**: Enhanced recurring payment and subscription management
2. **Multi-Currency Support**: Expanded currency support for international operations
3. **Advanced Analytics**: Enhanced payment and revenue analytics
4. **Fraud Prevention**: Advanced fraud detection and prevention mechanisms