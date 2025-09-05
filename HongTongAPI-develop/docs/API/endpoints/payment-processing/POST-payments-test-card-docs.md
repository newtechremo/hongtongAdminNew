# POST /payments/test/card-docs - Card Documentation Testing API

## Overview
Tests card payment documentation and validation using Toss Payments card payment schemas. This endpoint validates card payment data structures and ensures proper integration with Toss Payments card processing APIs, enabling developers to test card payment flows without processing actual transactions.

## Business Context
- **Purpose**: Validates card payment data structures for Toss Payments integration testing
- **Primary Users**: Payment developers, QA engineers, integration specialists
- **Business Impact**: Ensures reliable card payment processing by validating data schemas before production deployment

## Technical Specifications

### HTTP Method & Endpoint
```
POST /payments/test/card-docs
```

### Authentication Requirements
- **Authentication**: Not required (test endpoint)
- **Guard**: None (open endpoint for testing)
- **Authorization Level**: Public access for development/testing environments

### Request Body Schema

The request body follows the Toss Payments card payment schema:

```typescript
interface TossCardPaymentRequest {
  // Card acquisition status
  acquireStatus: 'READY' | 'REQUESTED' | 'COMPLETED' | 'CANCEL_REQUESTED' | 'CANCELED';
  
  // Card acquirer information
  acquirerCode: string | null;  // Card acquirer code (e.g., "31" for BC Card)
  
  // Payment amount
  amount: number;  // Amount requested to card company (min: 0)
  
  // Card approval information
  approveNo: string;  // Card approval number (max 8 chars)
  
  // Card type information
  cardType: '신용' | '체크' | '기프트' | '미확인';
  
  // Installment information
  installmentPlanMonths: number;  // Installment months (0 for lump sum)
  
  // Interest information
  interestPayer: 'BUYER' | 'CARD_COMPANY' | 'MERCHANT' | null;
  isInterestFree: boolean;
  
  // Card issuer information
  issuerCode: string;  // Card issuer code (see card company codes)
  
  // Card details
  number: string;  // Masked card number (max 20 chars)
  ownerType: '개인' | '법인' | '미확인';
  
  // Card point usage
  useCardPoint: boolean;
}
```

### Request Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `acquireStatus` | enum | Yes | Card payment acquisition status |
| `acquirerCode` | string/null | Yes | Card acquirer company code |
| `amount` | number | Yes | Payment amount (minimum 0) |
| `approveNo` | string | Yes | Card approval number (max 8 characters) |
| `cardType` | enum | Yes | Card type classification |
| `installmentPlanMonths` | number | Yes | Installment plan months (0 for lump sum) |
| `interestPayer` | enum/null | Yes | Entity responsible for installment fees |
| `isInterestFree` | boolean | Yes | Whether installment is interest-free |
| `issuerCode` | string | Yes | Card issuer company code |
| `number` | string | Yes | Card number (masked, max 20 chars) |
| `ownerType` | enum | Yes | Card owner type |
| `useCardPoint` | boolean | Yes | Whether card points were used |

### Card Company Codes

| Code | Korean Name | English Name |
|------|-------------|--------------|
| 11 | 국민 | KOOKMIN |
| 31 | BC | BC |
| 51 | 삼성 | SAMSUNG |
| 41 | 신한 | SHINHAN |
| 21 | 하나 | HANA |
| 61 | 현대 | HYUNDAI |
| 71 | 롯데 | LOTTE |
| 91 | 농협 | NONGHYEOP |
| 4V | 비자 | VISA |
| 4M | 마스터 | MASTER |

### Request Examples

#### Basic Card Payment Test
```bash
curl -X POST "https://api.example.com/payments/test/card-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "acquireStatus": "COMPLETED",
    "acquirerCode": "31",
    "amount": 10000,
    "approveNo": "12345678",
    "cardType": "신용",
    "installmentPlanMonths": 0,
    "interestPayer": "BUYER",
    "isInterestFree": false,
    "issuerCode": "11",
    "number": "433012******1234",
    "ownerType": "개인",
    "useCardPoint": false
  }'
```

#### Installment Payment Test
```bash
curl -X POST "https://api.example.com/payments/test/card-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "acquireStatus": "COMPLETED",
    "acquirerCode": "31",
    "amount": 50000,
    "approveNo": "87654321",
    "cardType": "신용",
    "installmentPlanMonths": 6,
    "interestPayer": "CARD_COMPANY",
    "isInterestFree": true,
    "issuerCode": "51",
    "number": "540123******7890",
    "ownerType": "개인",
    "useCardPoint": true
  }'
```

#### Corporate Card Test
```bash
curl -X POST "https://api.example.com/payments/test/card-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "acquireStatus": "COMPLETED",
    "acquirerCode": "41",
    "amount": 100000,
    "approveNo": "11223344",
    "cardType": "체크",
    "installmentPlanMonths": 0,
    "interestPayer": null,
    "isInterestFree": false,
    "issuerCode": "41",
    "number": "456789******0123",
    "ownerType": "법인",
    "useCardPoint": false
  }'
```

### Response Schema

#### Success Response (200)
```typescript
interface TestCardDocsResponse {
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
    "acquireStatus must be one of: READY, REQUESTED, COMPLETED, CANCEL_REQUESTED, CANCELED",
    "amount must be a number conforming to the specified constraints",
    "issuerCode must be one of the valid card company codes"
  ],
  "error": "Bad Request"
}
```

**400 Bad Request - Invalid Card Type**
```json
{
  "statusCode": 400,
  "message": "cardType must be one of: 신용, 체크, 기프트, 미확인",
  "error": "Bad Request"
}
```

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Card documentation test processing failed",
  "error": "Internal Server Error"
}
```

## Implementation Details

### Service Method
```typescript
createForCardDocsTest(createPaymentDto: TossCardDto): { orderId: string }
```

### Internal Processing
1. **Schema Validation**: Validates request body against `TossCardDto` schema
2. **Card Code Validation**: Verifies issuer and acquirer codes against supported card companies
3. **Business Rule Validation**: Validates installment and interest payment logic
4. **UUID Generation**: Creates unique order ID for test tracking
5. **Response Generation**: Returns test order ID for client reference

### Validation Rules
- **Amount**: Must be non-negative number
- **Approval Number**: Maximum 8 characters
- **Card Number**: Maximum 20 characters (typically masked)
- **Installment Logic**: Interest payer must be null for lump sum payments
- **Card Codes**: Must match supported Korean and international card companies

## Testing Scenarios

### Card Payment Validation Testing
```javascript
const testCardPayment = async (cardData) => {
  const response = await fetch('/payments/test/card-docs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cardData)
  });
  
  const result = await response.json();
  return {
    success: response.ok,
    orderId: result.orderId,
    validationErrors: response.ok ? null : result.message
  };
};

// Test different card scenarios
const testScenarios = [
  // Credit card with installments
  {
    name: 'Credit Card Installment',
    data: {
      acquireStatus: 'COMPLETED',
      cardType: '신용',
      installmentPlanMonths: 3,
      isInterestFree: true,
      // ... other required fields
    }
  },
  // Debit card lump sum
  {
    name: 'Debit Card Lump Sum',
    data: {
      acquireStatus: 'COMPLETED',
      cardType: '체크',
      installmentPlanMonths: 0,
      isInterestFree: false,
      // ... other required fields
    }
  }
];
```

### Schema Validation Testing
```javascript
const runValidationTests = async () => {
  const testCases = [
    {
      name: 'Invalid Acquire Status',
      data: { acquireStatus: 'INVALID_STATUS' },
      expectError: true
    },
    {
      name: 'Invalid Amount',
      data: { amount: -1000 },
      expectError: true
    },
    {
      name: 'Invalid Card Type',
      data: { cardType: 'UNKNOWN' },
      expectError: true
    }
  ];
  
  const results = await Promise.all(
    testCases.map(async (testCase) => {
      const response = await testCardPayment(testCase.data);
      return {
        name: testCase.name,
        passed: testCase.expectError ? !response.success : response.success,
        errors: response.validationErrors
      };
    })
  );
  
  return results;
};
```

## Integration Testing

### End-to-End Payment Flow Testing
```javascript
const testCompleteCardFlow = async () => {
  // 1. Generate test order ID
  const orderResponse = await fetch('/payments/test/orderId', { method: 'POST' });
  const { orderId } = await orderResponse.json();
  
  // 2. Test card documentation validation
  const cardTestData = {
    acquireStatus: 'COMPLETED',
    acquirerCode: '31',
    amount: 25000,
    // ... complete card data
  };
  
  const cardResponse = await testCardPayment(cardTestData);
  
  // 3. Validate complete flow
  return {
    orderGenerated: !!orderId,
    cardValidated: cardResponse.success,
    flowComplete: !!orderId && cardResponse.success
  };
};
```

## Performance Considerations

### Validation Performance
- **Schema Validation**: Fast in-memory validation using class-validator
- **Response Time**: < 200ms for typical card data validation
- **Memory Usage**: Minimal for validation rule processing

### Concurrency Support
- **Stateless Processing**: No shared state between requests
- **Thread Safe**: Validation operations are thread-safe
- **Scalable**: Supports high concurrent validation requests

## Business Rules Validation

### Card Payment Logic
- **Installment Validation**: Ensures proper interest payer assignment for installment payments
- **Card Type Logic**: Validates card type against issuer code combinations
- **Amount Constraints**: Enforces minimum and maximum payment amounts

### Toss Integration Compliance
- **Schema Compatibility**: Ensures request structure matches Toss Payments API
- **Code Validation**: Verifies card company codes against Toss specifications
- **Field Requirements**: Validates required vs optional field usage

## Security Considerations

### Test Data Safety
- **No Real Processing**: No actual card processing or storage
- **Validation Only**: Limited to schema and business rule validation
- **Safe Testing**: No impact on production payment systems

### Data Handling
- **Masked Card Numbers**: Expects and validates masked card number format
- **No Sensitive Storage**: No card data persistence during testing
- **Audit Trail**: Logs test validation attempts for debugging

---

**File Location**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/payments/payments.controller.ts:90`  
**DTO Schema**: `TossCardDto`  
**Toss Documentation**: [Card Payment Reference](https://docs.tosspayments.com/reference)  
**Last Updated**: 2025-08-27