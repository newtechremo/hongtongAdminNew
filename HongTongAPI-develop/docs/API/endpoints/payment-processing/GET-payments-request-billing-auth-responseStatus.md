# GET /v1/payments/request-billing-auth/:responseStatus

**Verification Status**: ✅ Verified

## Overview

This API endpoint handles billing authorization callbacks from Toss Payments after card registration widget completion. It processes the authorization response and requests billing key generation for automatic payment setup. The endpoint supports both production and test environments with identical functionality but separate URL paths.

## Technical Specification

- **Controller**: `PaymentsController`
- **Service Method**: `paymentsService.requestBillingKey()`
- **Routes**: 
  - `GET /v1/payments/request-billing-auth/:responseStatus` (Production)
  - `GET /v1/payments/test/request-billing-auth/:responseStatus` (Test)
- **API Version**: v1
- **Module**: `PaymentsModule`

## Request

### Headers
```
Content-Type: application/json
```

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `responseStatus` | string | Yes | Response status from Toss | Enum: 'success' \| 'fail' |

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `customerKey` | string | Yes | Customer unique identifier | Valid UUID v4 format |
| `authKey` | string | Yes | Authorization key from Toss | String, max length 300 |
| `message` | string | No | Optional message from Toss | String |
| `code` | string | No | Optional error code from Toss | String |

### Path Parameter DTO
```typescript
export enum RequestBillingAuthResponseEnum {
  'success' = 'success',
  'fail' = 'fail',
}

export class RequestBillingKeyParamsDto {
  @IsString()
  @IsEnum(RequestBillingAuthResponseEnum)
  responseStatus: keyof typeof RequestBillingAuthResponseEnum;
}
```

### Query Parameter DTO
```typescript
export class RequestBillingKeyQueryDto {
  @IsString()
  @IsUUID(4)
  customerKey: string;
  
  @IsString()
  @MaxLength(300)
  authKey: string;
  
  @IsOptional()
  @IsString()
  message?: string;
  
  @IsOptional()
  code?: string;
}
```

### Request Validation
- `responseStatus` must be either 'success' or 'fail'
- `customerKey` must be a valid UUID v4 format
- `authKey` is required and limited to 300 characters
- `message` and `code` are optional parameters for error handling
- Parameters are validated using ValidationPipe with custom decorators

## Response

### Success Response (200 OK)
```json
{
  "orderId": "550e8400-e29b-41d4-a716-446655440000",
  "data": {
    "mId": "tosspayments",
    "customerKey": "550e8400-e29b-41d4-a716-446655440001",
    "authenticatedAt": "2024-01-15T10:15:00+09:00",
    "method": "카드",
    "billingKey": "BK_202401151015000001",
    "card": {
      "issuerCode": "361", 
      "acquirerCode": "361",
      "number": "433012******1234",
      "cardType": "신용",
      "ownerType": "개인"
    }
  }
}
```

### Response Schema
```typescript
interface BillingAuthResponse {
  orderId: string;  // Generated UUID for tracking
  data: GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse;
}

// Toss Billing Key Response structure
interface GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse {
  mId: string;  // Merchant ID
  customerKey: string;  // Customer identifier
  authenticatedAt: string;  // ISO 8601 datetime
  method: string;  // Payment method (카드)
  billingKey: string;  // Generated billing key for auto payments
  card?: {
    issuerCode: string;  // Card issuer code
    acquirerCode: string;  // Card acquirer code  
    number: string;  // Masked card number
    cardType: '신용' | '체크' | '기프트';  // Card type
    ownerType: '개인' | '법인';  // Owner type
  };
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Bad Request Response Message", 
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden Exception Message",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Not Found Exception Message",
  "error": "Not Found"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Request Exception Message", 
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error Exception Message",
  "error": "Internal Server Error"
}
```

## Business Logic

### Billing Authorization Flow
1. **Parameter Extraction**: Extract customerKey, authKey, and responseStatus from request
2. **DTO Creation**: Create GetTossBillingKeyWithAuthKeyBodyDto with extracted parameters
3. **Validation**: Validate request parameters using ValidationPipe
4. **Debug Logging**: Log parameters for debugging purposes (console.log statements)
5. **Billing Key Request**: Call Toss Client to request billing key using authKey
6. **Response Generation**: Generate new orderId and return with billing key data

### Toss Client Integration
1. **DTO Preparation**: Create GetTossBillingKeyWithAuthKeyBodyDto with authKey and customerKey
2. **API Call**: Use TossClient.getBillingKeyWithAuthKey() method
3. **Authentication**: TossClient handles API authentication with secret key
4. **Response Processing**: Return successful billing key response or handle errors
5. **Error Transformation**: Convert Toss API errors to HTTP exceptions

### Response Status Handling
- **Success**: Process authKey to generate billing key for automatic payments
- **Fail**: Handle failed authorization attempts (same processing but may contain error details)
- Both success and fail responses follow the same processing flow
- Error details available in optional `message` and `code` parameters

## Integration Details

### Toss Billing Key API Integration
- **Base URL**: `https://api.tosspayments.com/v1`
- **Endpoint**: `/billing/authorizations/issue`
- **Authentication**: Basic Authentication with Base64 encoded secret key
- **Content Type**: `application/json`

### Authorization Flow Integration
1. **Card Registration Widget**: Customer registers card through Toss widget
2. **Success Callback**: Toss redirects to this endpoint with authorization results
3. **Billing Key Generation**: This endpoint processes the callback and requests billing key
4. **Auto Payment Setup**: Generated billing key enables automatic recurring payments
5. **Customer Association**: Billing key linked to customerKey for future payments

### Widget Integration Pattern
```typescript
// Toss Card Registration Widget Configuration
const widget = TossPayments(clientKey).widgets({ customerKey });
const cardRegistration = widget.renderCardRegistration({
  successUrl: `${baseUrl}/v1/payments/request-billing-auth/success`,
  failUrl: `${baseUrl}/v1/payments/request-billing-auth/fail`
});
```

## Dependencies

### Internal Services
- `PaymentsService`: Main business logic for payment operations
- `TossClient`: Toss Payments API client for billing key operations
- `ValidationPipe`: Request parameter validation
- `RequestQuery` and `RequestParam`: Custom parameter decorators

### External Services
- **Toss Payments API**: Billing key generation service
- **UUID Generator**: Order ID generation utility

### DTOs and Validation
- `RequestBillingKeyQueryDto`: Query parameter validation
- `RequestBillingKeyParamsDto`: Path parameter validation  
- `GetTossBillingKeyWithAuthKeyBodyDto`: Toss API request structure
- Custom validation decorators for parameter processing

## Security Considerations

### Authentication Security
- No direct authentication required (callback URL nature)
- Relies on Toss Payments secure callback mechanism
- AuthKey serves as temporary authentication token from Toss
- CustomerKey validation ensures proper customer association

### Data Security
- Sensitive billing information handled securely through Toss integration
- No card details stored in application
- Billing keys enable secure automatic payments without storing card data
- All communication with Toss API over HTTPS

### Parameter Validation
- Strict validation of customerKey as UUID v4
- AuthKey length validation (max 300 characters)
- Enum validation for responseStatus parameter
- Optional parameter handling for error scenarios

### Billing Key Security
- Billing keys provide secure tokenized access to customer payment methods
- Keys can be revoked or updated through Toss Payments dashboard
- No direct access to underlying card information
- Secure storage and transmission of billing keys

## Performance Considerations

### API Response Time
- Dependent on Toss Payments API response time
- Typical response time: 300ms - 1000ms
- Network latency affects overall performance
- Efficient parameter processing minimizes overhead

### Callback Processing
- Stateless operation suitable for high concurrency
- No database operations required during callback processing
- UUID generation adds minimal processing overhead
- Logging operations may impact performance in high-volume scenarios

### Error Handling Performance
- Quick validation of parameters before external API call
- Efficient error transformation from Toss API responses
- Minimal processing overhead for failed authorization attempts
- Structured error responses for faster client handling

## Usage Examples

### Success Callback URL
```
GET /v1/payments/request-billing-auth/success?customerKey=550e8400-e29b-41d4-a716-446655440001&authKey=auth_key_from_toss_12345
```

### Failure Callback URL
```
GET /v1/payments/request-billing-auth/fail?customerKey=550e8400-e29b-41d4-a716-446655440001&authKey=auth_key_from_toss_12345&code=INVALID_CARD&message=카드%20정보가%20올바르지%20않습니다
```

### cURL Example
```bash
curl -X GET \
  'https://api.example.com/v1/payments/request-billing-auth/success?customerKey=550e8400-e29b-41d4-a716-446655440001&authKey=auth_key_from_toss_12345' \
  -H 'Content-Type: application/json'
```

### TypeScript Client Example
```typescript
interface BillingAuthCallback {
  responseStatus: 'success' | 'fail';
  customerKey: string;
  authKey: string;
  message?: string;
  code?: string;
}

interface BillingAuthResponse {
  orderId: string;
  data: {
    mId: string;
    customerKey: string;
    authenticatedAt: string;
    method: string;
    billingKey: string;
    card?: {
      issuerCode: string;
      acquirerCode: string;
      number: string;
      cardType: string;
      ownerType: string;
    };
  };
}

async function handleBillingAuthCallback(
  callback: BillingAuthCallback
): Promise<BillingAuthResponse> {
  const queryParams = new URLSearchParams({
    customerKey: callback.customerKey,
    authKey: callback.authKey,
    ...(callback.message && { message: callback.message }),
    ...(callback.code && { code: callback.code })
  });

  const response = await fetch(
    `https://api.example.com/v1/payments/request-billing-auth/${callback.responseStatus}?${queryParams}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Billing auth callback failed: ${response.status}`);
  }

  return await response.json();
}

// Usage example
try {
  const result = await handleBillingAuthCallback({
    responseStatus: 'success',
    customerKey: '550e8400-e29b-41d4-a716-446655440001',
    authKey: 'auth_key_from_toss_12345'
  });
  
  console.log('Billing key generated:', result.data.billingKey);
  console.log('Card information:', result.data.card);
} catch (error) {
  console.error('Billing auth callback failed:', error.message);
}
```

### Frontend Integration Example
```typescript
// Configure Toss Payment Widget with callback URLs
const tossPayments = TossPayments('test_ck_D5GePWvyJnrK0W0k6q8gLzN97Eoqo9nO');

async function registerCard(customerKey: string) {
  const widgets = tossPayments.widgets({ customerKey });
  
  const cardRegistrationWidget = widgets.renderCardRegistration({
    successUrl: `${process.env.API_BASE_URL}/v1/payments/request-billing-auth/success`,
    failUrl: `${process.env.API_BASE_URL}/v1/payments/request-billing-auth/fail`,
  });

  // The widget will redirect to the callback URLs after card registration
  await cardRegistrationWidget.mount('#card-registration-widget');
}
```

## Test Environment

### Test Endpoint
- **URL**: `GET /v1/payments/test/request-billing-auth/:responseStatus`
- **Functionality**: Identical to production endpoint
- **Purpose**: Safe testing of billing authorization flow
- **Usage**: Same parameters and response format as production

### Test Integration
```typescript
// Test environment callback
const testResult = await fetch(
  'https://api.example.com/v1/payments/test/request-billing-auth/success?customerKey=test-customer&authKey=test-auth-key'
);
```

## Related Documentation

- [POST /v1/payments/confirm](./POST-payments-confirm.md) - Payment confirmation after billing setup
- [POST /v1/payments/test/orderId](./POST-payments-test-orderId.md) - Test order ID generation
- [Toss Billing Key Documentation](https://docs.tosspayments.com/reference#authkey로-카드-자동결제-빌링키-발급-요청) - External integration reference
- [Payment Method Management](../payment-method-management/) - Billing key storage and management
- [Subscription Management](../subscribe-plans/) - Automatic payment integration