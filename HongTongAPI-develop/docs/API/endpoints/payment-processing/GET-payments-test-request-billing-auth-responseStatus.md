# GET /payments/test/request-billing-auth/{responseStatus} - Test Billing Key Request API

## Overview
Tests billing key request functionality with configurable response scenarios. This testing endpoint simulates Toss Payments billing key authentication flows, enabling developers to test both successful and failed billing key generation scenarios without actual payment processing.

## Business Context
- **Purpose**: Enables comprehensive testing of billing key authentication flows for recurring payment development
- **Primary Users**: Payment integration developers, QA engineers, billing system testers
- **Business Impact**: Ensures reliable automated billing functionality before production deployment, reducing payment processing failures

## Technical Specifications

### HTTP Method & Endpoint
```
GET /payments/test/request-billing-auth/{responseStatus}
```

### Authentication Requirements
- **Authentication**: Not required (test endpoint)
- **Guard**: None (open endpoint for testing)
- **Authorization Level**: Public access for development/testing environments

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `responseStatus` | enum | Yes | Response scenario: 'success' or 'fail' |

### Query Parameters

| Parameter | Type | Required | Max Length | Description |
|-----------|------|----------|------------|-------------|
| `customerKey` | UUID v4 | Yes | - | Customer identifier in UUID format |
| `authKey` | string | Yes | 300 | Authentication key for billing setup |
| `message` | string | No | - | Optional message parameter |
| `code` | string | No | - | Optional code parameter |

### Request Examples

#### Successful Billing Key Test
```bash
curl -X GET "https://api.example.com/payments/test/request-billing-auth/success?customerKey=123e4567-e89b-12d3-a456-426614174000&authKey=test_auth_key_12345" \
  -H "Content-Type: application/json"
```

#### Failed Billing Key Test
```bash
curl -X GET "https://api.example.com/payments/test/request-billing-auth/fail?customerKey=123e4567-e89b-12d3-a456-426614174000&authKey=invalid_auth_key" \
  -H "Content-Type: application/json"
```

#### Test with Additional Parameters
```bash
curl -X GET "https://api.example.com/payments/test/request-billing-auth/success?customerKey=123e4567-e89b-12d3-a456-426614174000&authKey=test_auth_key_12345&message=test_message&code=TEST_001" \
  -H "Content-Type: application/json"
```

### Response Schema

#### Success Response (200)
```typescript
interface TestBillingKeyResponse {
  orderId: string;        // Generated UUID for test order tracking
  data: {
    // Toss Payments billing key response data
    billingKey?: string;
    customerKey: string;
    authenticatedAt?: string;
    card?: {
      issuerCode: string;
      acquirerCode: string;
      number: string;
      cardType: string;
      ownerType: string;
    };
    // Additional Toss API response fields based on responseStatus
  };
}
```

#### Response Examples

**Success Scenario Response**
```json
{
  "orderId": "123e4567-e89b-12d3-a456-426614174000",
  "data": {
    "billingKey": "test_billing_key_success_12345",
    "customerKey": "123e4567-e89b-12d3-a456-426614174000",
    "authenticatedAt": "2025-08-27T10:30:00Z",
    "card": {
      "issuerCode": "11",
      "acquirerCode": "31",
      "number": "433012******1234",
      "cardType": "신용",
      "ownerType": "개인"
    }
  }
}
```

**Fail Scenario Response**
```json
{
  "orderId": "987fcdeb-51a2-43d1-b567-123456789abc",
  "data": {
    "error": "BILLING_KEY_REQUEST_FAILED",
    "message": "Invalid authentication key provided",
    "customerKey": "123e4567-e89b-12d3-a456-426614174000"
  }
}
```

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": [
    "customerKey must be a UUID",
    "authKey should not exceed 300 characters"
  ],
  "error": "Bad Request"
}
```

**400 Bad Request - Invalid Response Status**
```json
{
  "statusCode": 400,
  "message": "responseStatus must be one of: success, fail",
  "error": "Bad Request"
}
```

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Test billing key request processing failed",
  "error": "Internal Server Error"
}
```

## Implementation Details

### Service Method
```typescript
async requestTestBillingKey(
  query: RequestBillingKeyQueryDto,
  params: RequestBillingKeyParamsDto
): Promise<TestBillingKeyResponse>
```

### Internal Processing
1. **Parameter Validation**: Validates customerKey (UUID format) and authKey (max 300 chars)
2. **DTO Construction**: Creates `GetTossBillingKeyWithAuthKeyBodyDto` with provided parameters
3. **Service Call**: Invokes `paymentsService.requestBillingKey()` with test parameters
4. **Response Generation**: 
   - Generates new UUID for order tracking
   - Returns structured response based on `responseStatus` parameter
5. **Console Logging**: Logs parameters and response data for debugging

### Toss Integration Simulation
- **Success Path**: Returns mock billing key with card information
- **Failure Path**: Returns error response simulating Toss API failures
- **Data Structure**: Follows Toss Payments billing key API response format

## Testing Scenarios

### Billing Key Authentication Testing
```javascript
const testBillingKeyAuth = async (scenario) => {
  const params = {
    customerKey: '123e4567-e89b-12d3-a456-426614174000',
    authKey: scenario === 'success' ? 'valid_test_key' : 'invalid_key'
  };
  
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(
    `/payments/test/request-billing-auth/${scenario}?${queryString}`
  );
  
  const data = await response.json();
  return data;
};

// Test successful billing key authentication
const successResult = await testBillingKeyAuth('success');
console.log('Success test:', successResult);

// Test failed billing key authentication
const failResult = await testBillingKeyAuth('fail');
console.log('Fail test:', failResult);
```

### Integration Testing Suite
```javascript
const runBillingKeyTests = async () => {
  const testCases = [
    { scenario: 'success', expectedStatus: 200 },
    { scenario: 'fail', expectedStatus: 200 }, // Still returns 200 with error data
  ];
  
  const results = await Promise.all(
    testCases.map(async (testCase) => {
      const response = await testBillingKeyAuth(testCase.scenario);
      return {
        scenario: testCase.scenario,
        passed: response.orderId && response.data,
        response
      };
    })
  );
  
  return results;
};
```

### Load Testing
```javascript
const loadTestBillingKeys = async (concurrent = 10) => {
  const promises = Array.from({ length: concurrent }, (_, i) => 
    testBillingKeyAuth(i % 2 === 0 ? 'success' : 'fail')
  );
  
  const startTime = Date.now();
  const results = await Promise.all(promises);
  const endTime = Date.now();
  
  return {
    totalRequests: concurrent,
    duration: endTime - startTime,
    averageResponseTime: (endTime - startTime) / concurrent,
    results
  };
};
```

## Validation Rules

### Query Parameter Validation
- **customerKey**: Must be valid UUID v4 format
- **authKey**: Required string with maximum 300 characters
- **message**: Optional string parameter
- **code**: Optional string parameter

### Path Parameter Validation
- **responseStatus**: Must be either 'success' or 'fail'

## Performance Considerations

### Response Time
- **Expected**: 200-500ms (simulates Toss API response time)
- **Test Optimization**: No actual external API calls made
- **Concurrent Support**: Handles multiple simultaneous test requests

### Resource Usage
- **Memory**: Minimal footprint for test data generation
- **CPU**: Low usage for UUID generation and response formatting
- **Network**: No external API dependencies

## Security Considerations

### Test Data Safety
- **No Real Processing**: No actual billing keys generated or stored
- **Sandbox Environment**: Isolated from production payment flows
- **Data Isolation**: Test parameters don't affect real customer data

### Access Control
- **Development Only**: Should be restricted to non-production environments
- **Network Security**: Consider VPN/internal network access for staging
- **Audit Trail**: Log test usage for security monitoring

## Integration Points

### Payment Testing Framework
- **Automated Tests**: Integration with payment system test suites
- **Mock Services**: Compatible with Toss Payments mock implementations
- **CI/CD Pipeline**: Automated billing key flow validation

### Development Workflows
- **Local Testing**: Quick billing key scenario validation
- **Integration Testing**: End-to-end payment flow testing
- **Documentation**: Live examples for API documentation

## Related APIs

### Production Billing APIs
- `GET /payments/request-billing-auth/:responseStatus` - Production billing key request
- `POST /payments/confirm` - Payment confirmation with billing keys

### Other Test APIs
- `POST /payments/test/orderId` - Generate test order IDs
- `POST /payments/test/card-docs` - Card payment testing
- `POST /payments/test/billing-docs` - Billing documentation testing

## Monitoring & Alerting

### Test Metrics
- **Request Volume**: Track test billing key request frequency
- **Response Time Distribution**: Monitor test response performance
- **Success/Fail Ratio**: Validate test scenario distribution

### Development Insights
- **Usage Patterns**: Identify most tested scenarios
- **Integration Health**: Monitor test success rates
- **Performance Baselines**: Establish response time benchmarks

## Best Practices

### Test Data Management
- **Unique Customer Keys**: Use different UUIDs for each test
- **Auth Key Variation**: Test with various auth key formats
- **Scenario Coverage**: Test both success and failure paths

### Integration Testing
- **Complete Flows**: Test from auth key to billing key usage
- **Error Handling**: Validate error response processing
- **State Management**: Ensure proper test cleanup

### Development Guidelines
- **Environment Separation**: Never use in production environments
- **Rate Limiting**: Implement reasonable request limits for test endpoints
- **Documentation**: Keep test scenarios documented and updated

---

**File Location**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/payments/payments.controller.ts:44`  
**Service Method**: `paymentsService.requestBillingKey()`  
**Toss Integration**: Mock Toss Payments billing key API  
**Last Updated**: 2025-08-27