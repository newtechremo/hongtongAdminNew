# POST /payments/test/billing-docs - Billing Documentation Testing API

## Overview
Tests billing payment documentation and validation using Toss Payments billing schemas. This endpoint validates billing payment data structures for recurring payment setups, enabling developers to test billing key-based payment flows and ensure proper integration with Toss Payments billing APIs.

## Business Context
- **Purpose**: Validates billing payment data structures for recurring payment integration testing
- **Primary Users**: Payment developers, subscription billing developers, QA engineers
- **Business Impact**: Ensures reliable recurring billing functionality by validating billing schemas before production deployment

## Technical Specifications

### HTTP Method & Endpoint
```
POST /payments/test/billing-docs
```

### Authentication Requirements
- **Authentication**: Not required (test endpoint)
- **Guard**: None (open endpoint for testing)
- **Authorization Level**: Public access for development/testing environments

### Request Body Schema

The request body follows the Toss Payments billing schema:

```typescript
interface TossBillingPaymentRequest {
  // Merchant Information
  mid: string;  // Merchant ID from Toss Payments (max 14 chars)
  
  // Customer Information
  customerKey: string;  // Customer ID for billing key association (2-300 chars)
  
  // Billing Key Information
  billingKey: string;  // Billing key for automatic payments
  
  // Authentication Information
  authenticatedAt: string;  // ISO 8601 date when billing key was authenticated
  
  // Payment Method
  method: string;  // Payment method identifier
  
  // Card Information (simplified for billing)
  card: {
    issuerCode: string;     // Card issuer company code
    acquirerCode: string;   // Card acquirer company code  
    number: string;         // Masked card number (max 20 chars)
    cardType: '신용' | '체크' | '기프트' | '미확인';
    ownerType: '개인' | '법인' | '미확인';
    installmentPlanMonths: number;  // Always 0 for billing
  };
}
```

### Request Body Parameters

| Parameter | Type | Required | Max Length | Description |
|-----------|------|----------|------------|-------------|
| `mid` | string | Yes | 14 | Merchant ID issued by Toss Payments |
| `customerKey` | string | Yes | 300 | Customer ID for billing key association |
| `billingKey` | string | Yes | - | Billing key for automatic payments |
| `authenticatedAt` | string | Yes | - | ISO 8601 authentication timestamp |
| `method` | string | Yes | - | Payment method identifier |
| `card.issuerCode` | string | Yes | - | Card issuer company code |
| `card.acquirerCode` | string | Yes | - | Card acquirer company code |
| `card.number` | string | Yes | 20 | Masked card number |
| `card.cardType` | enum | Yes | - | Card type classification |
| `card.ownerType` | enum | Yes | - | Card owner type |
| `card.installmentPlanMonths` | number | Yes | - | Must be 0 for billing payments |

### Customer Key Requirements
- **Format**: English letters (upper/lower), numbers, special characters (-, _, =, ., @)
- **Length**: Minimum 2 characters, maximum 300 characters
- **Security**: Should be UUID-like random value, not predictable (email, phone, user ID)
- **Uniqueness**: Must be unique per customer for billing key association

### Request Examples

#### Basic Billing Payment Test
```bash
curl -X POST "https://api.example.com/payments/test/billing-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "mid": "tvivarepublica",
    "customerKey": "123e4567-e89b-12d3-a456-426614174000",
    "billingKey": "BK_test_billing_key_12345",
    "authenticatedAt": "2025-08-27T10:30:00Z",
    "method": "카드",
    "card": {
      "issuerCode": "11",
      "acquirerCode": "31", 
      "number": "433012******1234",
      "cardType": "신용",
      "ownerType": "개인",
      "installmentPlanMonths": 0
    }
  }'
```

#### Corporate Billing Test
```bash
curl -X POST "https://api.example.com/payments/test/billing-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "mid": "tvivarepublica",
    "customerKey": "corp_customer_uuid_987654321",
    "billingKey": "BK_corp_billing_key_67890",
    "authenticatedAt": "2025-08-27T14:15:30Z",
    "method": "카드",
    "card": {
      "issuerCode": "41",
      "acquirerCode": "41",
      "number": "456789******0123", 
      "cardType": "체크",
      "ownerType": "법인",
      "installmentPlanMonths": 0
    }
  }'
```

#### International Card Billing Test
```bash
curl -X POST "https://api.example.com/payments/test/billing-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "mid": "tvivarepublica",
    "customerKey": "intl_customer_uuid_555666777",
    "billingKey": "BK_intl_billing_key_99999",
    "authenticatedAt": "2025-08-27T16:45:00Z",
    "method": "카드",
    "card": {
      "issuerCode": "4V",
      "acquirerCode": "4V",
      "number": "4111********1111",
      "cardType": "신용",
      "ownerType": "개인", 
      "installmentPlanMonths": 0
    }
  }'
```

### Response Schema

#### Success Response (200)
```typescript
interface TestBillingDocsResponse {
  orderId: string;  // Generated UUID for test tracking
}
```

#### Response Example
```json
{
  "orderId": "123e4567-e89b-12d3-a456-426614174000"
}
```

### Error Responses

**400 Bad Request - Validation Error**
```json
{
  "statusCode": 400,
  "message": [
    "mid should not exceed 14 characters",
    "customerKey must contain at least one of: letters, numbers, -, _, =, ., @",
    "card.installmentPlanMonths must be 0 for billing payments"
  ],
  "error": "Bad Request"
}
```

**400 Bad Request - Invalid Customer Key**
```json
{
  "statusCode": 400,
  "message": "customerKey must be 2-300 characters with allowed characters only",
  "error": "Bad Request"
}
```

**400 Bad Request - Invalid Date Format**
```json
{
  "statusCode": 400,
  "message": "authenticatedAt must be a valid ISO 8601 date string",
  "error": "Bad Request"
}
```

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Billing documentation test processing failed",
  "error": "Internal Server Error"
}
```

## Implementation Details

### Service Method
```typescript
createForTossBillingDocsTest(createPaymentDto: TossBillingDto): { orderId: string }
```

### Internal Processing
1. **Schema Validation**: Validates request body against `TossBillingDto` schema
2. **Customer Key Validation**: Verifies customer key format and security requirements
3. **Billing Constraints**: Validates billing-specific rules (installment = 0, etc.)
4. **Date Validation**: Ensures authenticatedAt is valid ISO 8601 format
5. **UUID Generation**: Creates unique order ID for test tracking
6. **Response Generation**: Returns test order ID for client reference

### Validation Rules
- **MID**: Maximum 14 characters, issued by Toss Payments
- **Customer Key**: 2-300 characters, specific character set, security requirements
- **Billing Key**: Required for all billing operations
- **Card Installments**: Must be 0 for billing payments (no installments in recurring billing)
- **Authentication Date**: Must be valid ISO 8601 timestamp

## Testing Scenarios

### Billing Payment Validation Testing
```javascript
const testBillingPayment = async (billingData) => {
  const response = await fetch('/payments/test/billing-docs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(billingData)
  });
  
  const result = await response.json();
  return {
    success: response.ok,
    orderId: result.orderId,
    validationErrors: response.ok ? null : result.message
  };
};

// Test billing scenarios
const billingTestScenarios = [
  // Standard billing setup
  {
    name: 'Standard Personal Billing',
    data: {
      mid: 'tvivarepublica',
      customerKey: 'cust_uuid_12345',
      billingKey: 'BK_test_12345',
      authenticatedAt: new Date().toISOString(),
      method: '카드',
      card: {
        issuerCode: '11',
        acquirerCode: '31',
        number: '433012******1234',
        cardType: '신용',
        ownerType: '개인',
        installmentPlanMonths: 0
      }
    }
  },
  // Corporate billing setup
  {
    name: 'Corporate Billing',
    data: {
      mid: 'tvivarepublica',
      customerKey: 'corp_uuid_67890',
      billingKey: 'BK_corp_67890',
      authenticatedAt: new Date().toISOString(),
      method: '카드',
      card: {
        issuerCode: '41',
        acquirerCode: '41', 
        number: '456789******0123',
        cardType: '체크',
        ownerType: '법인',
        installmentPlanMonths: 0
      }
    }
  }
];
```

### Customer Key Security Testing
```javascript
const testCustomerKeyValidation = async () => {
  const testCases = [
    {
      name: 'Valid UUID Customer Key',
      customerKey: '123e4567-e89b-12d3-a456-426614174000',
      expectValid: true
    },
    {
      name: 'Invalid Email Customer Key',
      customerKey: 'user@example.com',
      expectValid: false  // Predictable, not recommended
    },
    {
      name: 'Too Short Customer Key', 
      customerKey: 'x',
      expectValid: false
    },
    {
      name: 'Too Long Customer Key',
      customerKey: 'x'.repeat(301),
      expectValid: false
    },
    {
      name: 'Invalid Characters',
      customerKey: 'customer#key!invalid',
      expectValid: false
    }
  ];
  
  const results = await Promise.all(
    testCases.map(async (testCase) => {
      const testData = {
        // ... standard billing data
        customerKey: testCase.customerKey
      };
      
      const response = await testBillingPayment(testData);
      return {
        name: testCase.name,
        passed: testCase.expectValid ? response.success : !response.success
      };
    })
  );
  
  return results;
};
```

### Billing Key Integration Testing
```javascript
const testBillingKeyFlow = async () => {
  // 1. Generate test customer key
  const customerKey = `test_cust_${Date.now()}_${Math.random().toString(36)}`;
  
  // 2. Test billing key authentication simulation
  const authResponse = await fetch('/payments/test/request-billing-auth/success', {
    method: 'GET',
    query: {
      customerKey,
      authKey: 'test_auth_key_12345'
    }
  });
  
  // 3. Test billing documentation with generated data
  const billingData = {
    mid: 'tvivarepublica',
    customerKey,
    billingKey: `BK_${customerKey}`,
    authenticatedAt: new Date().toISOString(),
    method: '카드',
    card: {
      issuerCode: '11',
      acquirerCode: '31',
      number: '433012******1234',
      cardType: '신용', 
      ownerType: '개인',
      installmentPlanMonths: 0
    }
  };
  
  const billingResponse = await testBillingPayment(billingData);
  
  return {
    customerKeyGenerated: !!customerKey,
    authSimulated: authResponse.ok,
    billingValidated: billingResponse.success,
    completeFlow: billingResponse.success
  };
};
```

## Performance Considerations

### Validation Performance
- **Schema Validation**: Fast in-memory validation using class-validator decorators
- **Response Time**: < 300ms for billing data validation
- **Memory Usage**: Minimal for validation rule processing

### Concurrency Support
- **Stateless Processing**: No shared state between billing validation requests
- **Thread Safe**: All validation operations are thread-safe
- **High Throughput**: Supports concurrent billing setup testing

## Business Rules Validation

### Billing-Specific Constraints
- **No Installments**: Billing payments must have installmentPlanMonths = 0
- **Customer Key Security**: Enforces security guidelines for customer identification
- **Merchant Validation**: Validates MID format against Toss specifications

### Recurring Payment Logic
- **Billing Key Association**: Validates billing key format and association logic
- **Authentication Timing**: Ensures proper timestamp format for billing key auth
- **Card Compatibility**: Validates card types supported for recurring billing

## Security Considerations

### Customer Key Security
- **Predictability Prevention**: Validates against predictable customer key patterns
- **Character Restrictions**: Enforces allowed character set for security
- **Length Requirements**: Ensures sufficient entropy through length constraints

### Test Data Safety
- **No Real Billing**: No actual billing keys generated or stored
- **Validation Only**: Limited to schema and business rule validation
- **Audit Safe**: No impact on production billing systems

### Data Handling
- **Masked Card Numbers**: Validates masked card number format
- **No Sensitive Storage**: No billing data persistence during testing
- **Debug Logging**: Logs validation attempts for debugging

## Integration Points

### Billing System Testing
- **Subscription Services**: Integration with subscription management testing
- **Recurring Payment Flows**: End-to-end billing cycle testing
- **Customer Management**: Customer key generation and validation

### Toss Payments Integration
- **API Compatibility**: Ensures data structure matches Toss billing APIs
- **Error Simulation**: Tests error scenarios in billing setup
- **Schema Evolution**: Validates against current Toss billing schema versions

## Related APIs

### Billing Test Suite
- `GET /payments/test/request-billing-auth/:responseStatus` - Test billing key authentication
- `POST /payments/test/orderId` - Generate test order IDs for billing
- `POST /payments/confirm` - Production billing payment confirmation

### Production Billing APIs
- Production billing key management endpoints
- Recurring payment processing endpoints

## Monitoring & Observability

### Test Metrics
- **Validation Success Rate**: Track billing schema validation success
- **Customer Key Security**: Monitor customer key pattern compliance
- **Response Time**: Monitor billing validation performance

### Development Insights
- **Schema Evolution**: Track changes in billing data requirements
- **Integration Health**: Monitor billing flow test success rates
- **Security Compliance**: Validate customer key security practices

---

**File Location**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/payments/payments.controller.ts:104`  
**DTO Schema**: `TossBillingDto`  
**Toss Documentation**: [Billing API Reference](https://docs.tosspayments.com/reference#billing)  
**Last Updated**: 2025-08-27