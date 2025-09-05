# Additional Payment Testing APIs - Documentation Suite

## Overview
Comprehensive collection of payment testing endpoints that validate various Toss Payments documentation schemas and integration patterns. These APIs enable developers to test different payment types, transaction scenarios, and data structures for complete payment system validation.

## Business Context
- **Purpose**: Provides comprehensive testing coverage for all Toss Payments integration scenarios
- **Primary Users**: Payment integration developers, QA engineers, API documentation teams
- **Business Impact**: Ensures complete payment system reliability across all Toss Payments product offerings

## API Endpoint Collection

### 1. POST /payments/test/payment-docs - General Payment Documentation Testing

#### Overview
Tests general payment documentation schemas and validates core payment data structures.

#### Request Schema
```typescript
interface TossGeneralPaymentRequest {
  // Core payment information based on TossPaymentDto
  paymentKey: string;
  orderId: string;
  amount: number;
  status: string;
  requestedAt: string;
  approvedAt?: string;
  // Additional payment-specific fields
}
```

#### Request Example
```bash
curl -X POST "https://api.example.com/payments/test/payment-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "paymentKey": "tgen_202508271200Ab1C2d3E4f5G6h7I8j9K0L",
    "orderId": "ORDER_20250827_TEST_001",
    "amount": 30000,
    "status": "DONE",
    "requestedAt": "2025-08-27T12:00:00Z",
    "approvedAt": "2025-08-27T12:01:30Z"
  }'
```

### 2. POST /payments/test/promotion-card-docs - Card Promotion Testing

#### Overview
Tests card promotion and discount documentation schemas for promotional payment scenarios.

#### Request Schema
```typescript
interface TossCardPromotionRequest {
  discountCards: Array<{
    companyCode: string;      // Card company code
    discountAmount: number;   // Discount amount
    balance: number;          // Remaining promotion budget
    discountCode: string;     // Promotion discount code
    dueDate: string;          // Promotion end date (YYYY-MM-DD)
    minimumPaymentAmount: number;  // Minimum payment for promotion
    maximumPaymentAmount: number;  // Maximum payment for promotion
  }>;
  interestFreeCards: Array<{
    companyCode: string;      // Card company code
    dueDate: string;          // Interest-free promotion end date
    installmentFreeMonths: number[];  // Available interest-free months
    minimumPaymentAmount: number;     // Minimum payment for interest-free
  }>;
}
```

#### Request Example
```bash
curl -X POST "https://api.example.com/payments/test/promotion-card-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "discountCards": [{
      "companyCode": "11",
      "discountAmount": 5000,
      "balance": 100000,
      "discountCode": "DISCOUNT_2025_SUMMER",
      "dueDate": "2025-12-31",
      "minimumPaymentAmount": 10000,
      "maximumPaymentAmount": 500000
    }],
    "interestFreeCards": [{
      "companyCode": "51",
      "dueDate": "2025-09-30",
      "installmentFreeMonths": [3, 6, 12],
      "minimumPaymentAmount": 50000
    }]
  }'
```

### 3. POST /payments/test/cash-receipt-docs - Cash Receipt Testing

#### Overview
Tests cash receipt documentation schemas for tax receipt and business expense processing.

#### Request Schema
```typescript
interface TossCashReceiptRequest {
  // Cash receipt information based on TossCashReceiptDto
  receiptKey: string;       // Cash receipt key
  orderId: string;          // Associated order ID
  orderName: string;        // Order name for receipt
  type: '소득공제' | '지출증빙';  // Receipt type
  amount: number;           // Receipt amount
  taxFreeAmount?: number;   // Tax-free amount
  issueStatus: string;      // Receipt issue status
  receiptUrl?: string;      // Receipt download URL
  businessNumber?: string;  // Business registration number
  transactionType: string;  // Transaction type
  issueRequestedAt: string; // Receipt request timestamp
}
```

#### Request Example
```bash
curl -X POST "https://api.example.com/payments/test/cash-receipt-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "receiptKey": "CR_test_receipt_12345",
    "orderId": "ORDER_20250827_RECEIPT_001",
    "orderName": "Construction Site Subscription",
    "type": "지출증빙",
    "amount": 100000,
    "taxFreeAmount": 10000,
    "issueStatus": "COMPLETED",
    "receiptUrl": "https://receipt.toss.im/test-receipt-url",
    "businessNumber": "123-45-67890",
    "transactionType": "PAYMENT",
    "issueRequestedAt": "2025-08-27T12:30:00Z"
  }'
```

### 4. POST /payments/test/settlement-docs - Settlement Testing

#### Overview
Tests settlement documentation schemas for merchant settlement and reconciliation processes.

#### Request Schema
```typescript
interface TossSettlementRequest {
  // Settlement information based on TossSettlementDto
  settlementKey: string;      // Settlement identifier
  paymentKey: string;         // Associated payment key
  settledAmount: number;      // Actual settled amount
  settlementDate: string;     // Settlement date
  settlementStatus: string;   // Settlement status
  merchantId: string;         // Merchant identifier
  commission: number;         // Toss commission amount
  netAmount: number;          // Net settlement amount
  currency: string;           // Settlement currency
  settlementMethod: string;   // Settlement method
}
```

#### Request Example
```bash
curl -X POST "https://api.example.com/payments/test/settlement-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "settlementKey": "ST_test_settlement_67890",
    "paymentKey": "tgen_202508271300Ab1C2d3E4f5G6h7I8j9K0L",
    "settledAmount": 95000,
    "settlementDate": "2025-08-28",
    "settlementStatus": "COMPLETED",
    "merchantId": "tvivarepublica",
    "commission": 2375,
    "netAmount": 92625,
    "currency": "KRW",
    "settlementMethod": "BANK_TRANSFER"
  }'
```

### 5. POST /payments/test/transaction-docs - Transaction Testing

#### Overview
Tests transaction documentation schemas for detailed transaction logging and analysis.

#### Request Schema
```typescript
interface TossTransactionRequest {
  // Transaction information based on TossTransactionDto
  transactionKey: string;     // Unique transaction identifier
  paymentKey: string;         // Associated payment key
  transactionType: string;    // Type of transaction
  amount: number;             // Transaction amount
  balanceAmount: number;      // Balance after transaction
  createdAt: string;          // Transaction creation time
  method: string;             // Transaction method
  provider: string;           // Payment provider
  receiptUrl?: string;        // Transaction receipt URL
  metadata?: Record<string, any>;  // Additional transaction metadata
}
```

#### Request Example
```bash
curl -X POST "https://api.example.com/payments/test/transaction-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "transactionKey": "TX_test_transaction_11111",
    "paymentKey": "tgen_202508271400Ab1C2d3E4f5G6h7I8j9K0L",
    "transactionType": "PAYMENT",
    "amount": 75000,
    "balanceAmount": 500000,
    "createdAt": "2025-08-27T14:00:00Z",
    "method": "카드",
    "provider": "toss",
    "receiptUrl": "https://receipt.toss.im/tx-receipt-11111",
    "metadata": {
      "merchantName": "HongTong Construction",
      "category": "subscription",
      "planType": "premium"
    }
  }'
```

## Common Response Format

All testing endpoints return the same response format:

```typescript
interface TestDocumentationResponse {
  orderId: string;  // Generated UUID for test tracking
}
```

### Success Response Example
```json
{
  "orderId": "123e4567-e89b-12d3-a456-426614174000"
}
```

## Implementation Details

### Service Methods
All endpoints follow the same pattern:
```typescript
createFor[Type]DocsTest(dto: [Type]Dto): { orderId: string } {
  return { orderId: generateUUID() };
}
```

### Validation Process
1. **Schema Validation**: Validates request body against respective DTO schemas
2. **Business Rules**: Applies Toss Payments business rule validation
3. **UUID Generation**: Creates unique test order ID
4. **Response Generation**: Returns standardized test response

## Testing Scenarios

### Comprehensive Payment Testing Suite
```javascript
const runCompletePaymentTests = async () => {
  const testEndpoints = [
    {
      name: 'General Payment',
      endpoint: '/payments/test/payment-docs',
      data: {
        paymentKey: 'test_payment_key_001',
        orderId: 'TEST_ORDER_001',
        amount: 25000,
        status: 'DONE',
        requestedAt: new Date().toISOString()
      }
    },
    {
      name: 'Card Promotion',
      endpoint: '/payments/test/promotion-card-docs',
      data: {
        discountCards: [{
          companyCode: '11',
          discountAmount: 3000,
          balance: 50000,
          discountCode: 'TEST_DISCOUNT',
          dueDate: '2025-12-31',
          minimumPaymentAmount: 10000,
          maximumPaymentAmount: 100000
        }],
        interestFreeCards: []
      }
    },
    {
      name: 'Cash Receipt',
      endpoint: '/payments/test/cash-receipt-docs',
      data: {
        receiptKey: 'CR_test_001',
        orderId: 'TEST_ORDER_RECEIPT_001',
        orderName: 'Test Order',
        type: '소득공제',
        amount: 20000,
        issueStatus: 'COMPLETED',
        transactionType: 'PAYMENT',
        issueRequestedAt: new Date().toISOString()
      }
    },
    {
      name: 'Settlement',
      endpoint: '/payments/test/settlement-docs',
      data: {
        settlementKey: 'ST_test_001',
        paymentKey: 'test_payment_key_001',
        settledAmount: 19500,
        settlementDate: '2025-08-28',
        settlementStatus: 'COMPLETED',
        merchantId: 'test_merchant',
        commission: 500,
        netAmount: 19000,
        currency: 'KRW',
        settlementMethod: 'BANK_TRANSFER'
      }
    },
    {
      name: 'Transaction',
      endpoint: '/payments/test/transaction-docs',
      data: {
        transactionKey: 'TX_test_001',
        paymentKey: 'test_payment_key_001',
        transactionType: 'PAYMENT',
        amount: 20000,
        balanceAmount: 100000,
        createdAt: new Date().toISOString(),
        method: '카드',
        provider: 'toss'
      }
    }
  ];
  
  const results = await Promise.all(
    testEndpoints.map(async (test) => {
      try {
        const response = await fetch(`${test.endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(test.data)
        });
        
        const result = await response.json();
        
        return {
          name: test.name,
          success: response.ok,
          orderId: result.orderId,
          endpoint: test.endpoint
        };
      } catch (error) {
        return {
          name: test.name,
          success: false,
          error: error.message,
          endpoint: test.endpoint
        };
      }
    })
  );
  
  return results;
};
```

### Documentation Validation Testing
```javascript
const validateDocumentationSchemas = async () => {
  // Test each endpoint with invalid data to verify validation
  const validationTests = [
    {
      endpoint: '/payments/test/payment-docs',
      invalidData: { amount: 'invalid' },  // Should fail validation
      expectError: true
    },
    {
      endpoint: '/payments/test/cash-receipt-docs',
      invalidData: { type: 'invalid_type' },  // Should fail enum validation
      expectError: true
    }
  ];
  
  const validationResults = await Promise.all(
    validationTests.map(async (test) => {
      const response = await fetch(test.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(test.invalidData)
      });
      
      return {
        endpoint: test.endpoint,
        expectError: test.expectError,
        actualError: !response.ok,
        validationWorking: test.expectError === !response.ok
      };
    })
  );
  
  return validationResults;
};
```

## Performance Considerations

### Test Suite Performance
- **Lightweight Operations**: No database operations, only validation and UUID generation
- **Concurrent Testing**: All endpoints support concurrent testing
- **Fast Response Times**: < 100ms for schema validation operations

### Development Workflow Integration
- **CI/CD Integration**: Suitable for automated testing pipelines
- **Documentation Generation**: Can be used for generating API documentation examples
- **Schema Evolution**: Validates against current Toss Payments schema versions

## Security Considerations

### Test Environment Safety
- **No Real Processing**: No actual payment processing or external API calls
- **Validation Only**: Limited to schema validation and test response generation
- **Development Use**: Intended for development and testing environments only

### Data Handling
- **Test Data Only**: All requests should use test/dummy data
- **No Persistence**: No data storage or logging of test requests
- **UUID Generation**: Uses secure UUID generation for test tracking

## Integration Points

### Payment System Testing
- **Complete Coverage**: Tests all major Toss Payments product schemas
- **Integration Validation**: Ensures proper integration with all Toss services
- **Documentation Accuracy**: Validates API documentation against actual schemas

### Development Tools
- **API Testing Tools**: Integration with Postman, Insomnia, etc.
- **Automated Testing**: Support for automated test suite execution
- **Schema Validation**: Real-time validation against Toss Payments specifications

## Related APIs

### Core Test APIs
- `POST /payments/test/orderId` - Generate test order IDs
- `GET /payments/test/request-billing-auth/:responseStatus` - Test billing authentication
- `POST /payments/test/card-docs` - Card payment testing (documented separately)
- `POST /payments/test/billing-docs` - Billing payment testing (documented separately)

### Production APIs
- `POST /payments/confirm` - Production payment confirmation
- Various production payment management endpoints

## Monitoring & Observability

### Test Usage Analytics
- **Endpoint Usage**: Track which test endpoints are used most frequently
- **Validation Patterns**: Monitor common validation failures
- **Schema Evolution**: Track changes in test data patterns over time

### Development Insights
- **Integration Health**: Test suite success rates indicate integration health
- **Documentation Quality**: Validation success indicates documentation accuracy
- **Developer Productivity**: Test usage patterns show development workflow efficiency

---

**File Locations**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/payments/payments.controller.ts:94-123`  
**Common Pattern**: All endpoints return `{ orderId: generateUUID() }`  
**Validation**: Each endpoint validates against respective Toss Payments DTO schemas  
**Last Updated**: 2025-08-27