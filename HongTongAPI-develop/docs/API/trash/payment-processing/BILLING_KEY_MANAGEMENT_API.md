# Billing Key Management API Documentation
## HyeonJangTong Construction Safety Platform

### Overview

The Billing Key Management API handles secure card registration and billing key lifecycle management for automated subscription payments. This system integrates with Toss Payments to provide PCI DSS compliant card storage and recurring billing capabilities.

### Authentication Requirements

All billing key management endpoints require JWT authentication:
- **Authentication Type**: Bearer Token (JWT)
- **Required Scopes**: User authentication for customer operations
- **Rate Limiting**: Applied via Redis-based throttling

---

## Endpoint Documentation

### 1. Request Billing Authentication (Production)

**Endpoint**: `GET /v1/payments/request-billing-auth/:responseStatus`

**Description**: Handles billing key request after successful card registration via Toss Payments widget. This endpoint processes the callback from Toss Payments card registration flow.

#### Request Parameters

**Path Parameters**:
```typescript
{
  responseStatus: "success" | "fail"  // Response status from Toss Payments
}
```

**Query Parameters**:
```typescript
{
  customerKey: string;     // UUID v4 format - Customer identifier
  authKey: string;         // Max 300 chars - Authentication key from Toss
  message?: string;        // Optional error message
  code?: string;          // Optional error code
}
```

#### Request Validation
- `customerKey`: Must be valid UUID v4 format
- `authKey`: Maximum 300 characters, required for billing key generation
- URL parameters validated using custom decorators

#### Response Format

**Success Response (200)**:
```json
{
  "orderId": "generated-uuid-v4",
  "data": {
    "billingKey": "billing_key_from_toss",
    "customerKey": "customer-uuid",
    "mId": "merchant_id",
    "authenticatedAt": "2023-08-24T10:30:00+09:00",
    "method": "카드",
    "billingKeyStatus": "ACTIVE"
  }
}
```

**Error Response (400)**:
```json
{
  "statusCode": 400,
  "message": "Invalid authentication key",
  "error": "Bad Request"
}
```

#### Implementation Details

**Controller Method**:
```typescript
@Get('request-billing-auth/:responseStatus')
async requestBillingKey(
  @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
  query: RequestBillingKeyQueryDto,
  @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
  params: RequestBillingKeyParamsDto,
) {
  const { customerKey, authKey } = query;
  const { responseStatus } = params;
  
  const dto = new GetTossBillingKeyWithAuthKeyBodyDto();
  dto.authKey = authKey;
  dto.customerKey = customerKey;
  
  const data = await this.paymentsService.requestBillingKey(dto);
  return { orderId: generateUUID(), data };
}
```

**Service Integration**:
```typescript
async requestBillingKey(dto: GetTossBillingKeyWithAuthKeyBodyDto) {
  return this.tossClient.getBillingKeyWithAuthKey(dto);
}
```

#### Toss Payments Integration

**API Call**:
- **Method**: POST
- **URL**: `https://api.tosspayments.com/v1/billing/authorizations/issue`
- **Headers**: 
  ```
  Authorization: Basic {base64(secretKey:)}
  Content-Type: application/json
  ```
- **Body**:
  ```json
  {
    "authKey": "auth_key_from_widget",
    "customerKey": "customer_uuid"
  }
  ```

#### Error Handling

**Toss Payments Error Mapping**:
```typescript
const errorMapping = {
  400: "INVALID_REQUEST - Invalid authentication key or customer key",
  401: "UNAUTHORIZED - Invalid secret key",
  403: "FORBIDDEN - Access denied",
  404: "NOT_FOUND - Auth key expired or invalid",
  500: "INTERNAL_SERVER_ERROR - Toss Payments service error"
};
```

**Business Logic Errors**:
- Invalid UUID format for customerKey
- Expired or used authKey
- Missing required parameters
- Rate limiting violations

#### Security Considerations

1. **Input Validation**:
   - UUID v4 validation for customerKey
   - Length limits on authKey (300 chars max)
   - XSS protection through validation pipes

2. **Secure Communication**:
   - HTTPS only for all communications
   - Base64 encoded authentication with Toss Payments
   - No sensitive data in query logs

3. **Rate Limiting**:
   - Redis-based throttling per customer
   - Prevents abuse of billing key generation

---

### 2. Test Billing Authentication

**Endpoint**: `GET /v1/payments/test/request-billing-auth/:responseStatus`

**Description**: Test environment version of billing key request endpoint. Identical functionality to production endpoint but uses test credentials and sandbox environment.

#### Implementation Notes
- Uses same validation and logic as production endpoint
- Connects to Toss Payments sandbox environment
- Returns test billing keys that cannot process real payments
- Useful for development and integration testing

---

## Data Transfer Objects (DTOs)

### RequestBillingKeyQueryDto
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

### RequestBillingKeyParamsDto
```typescript
export class RequestBillingKeyParamsDto {
  @IsString()
  @IsEnum(RequestBillingAuthResponseEnum)
  responseStatus: keyof typeof RequestBillingAuthResponseEnum;
}
```

### GetTossBillingKeyWithAuthKeyBodyDto
```typescript
export class GetTossBillingKeyWithAuthKeyBodyDto extends TossBillingCustomerKeyDto {
  @IsString()
  @MaxLength(300)
  authKey: string;
}
```

---

## Integration Flow

### Card Registration & Billing Key Generation

1. **Frontend Integration**:
   ```javascript
   // Toss Payments Widget Integration
   const widget = TossPayments(clientKey);
   const billing = widget.requestBilling({
     customerKey: 'customer-uuid-v4',
     successUrl: 'https://api.domain.com/v1/payments/request-billing-auth/success',
     failUrl: 'https://api.domain.com/v1/payments/request-billing-auth/fail'
   });
   ```

2. **Success Callback Processing**:
   - User redirected to success URL with authKey and customerKey
   - Backend validates parameters and calls Toss Payments API
   - Billing key stored and associated with customer

3. **Error Handling**:
   - Failed registrations redirect to fail URL
   - Error codes and messages processed and logged
   - User presented with appropriate error messages

---

## Testing Guidelines

### Unit Testing
```typescript
describe('Billing Key Management', () => {
  it('should validate UUID format for customerKey', async () => {
    const invalidKey = 'invalid-uuid';
    expect(() => validateCustomerKey(invalidKey)).toThrow();
  });

  it('should handle Toss Payments API errors', async () => {
    // Mock Toss API error response
    const errorResponse = { status: 400, code: 'INVALID_AUTH_KEY' };
    expect(await paymentsService.requestBillingKey(invalidDto))
      .rejects.toThrow(BadRequestException);
  });
});
```

### Integration Testing
- Test complete card registration flow
- Validate webhook processing
- Test error scenarios and fallback mechanisms
- Verify security controls and rate limiting

---

## Monitoring & Observability

### Key Metrics
- Billing key registration success/failure rates
- API response times
- Error rate by error type
- Customer conversion rates

### Logging
- All billing key operations logged with correlation IDs
- Sensitive data excluded from logs
- Error details captured for troubleshooting

### Alerting
- Failed billing key registrations
- High error rates from Toss Payments API
- Rate limiting threshold breaches
- Unexpected system errors

---

**Related Documentation:**
- [Payment Confirmation API](./PAYMENT_CONFIRMATION_API.md)
- [Automated Billing Processing](./AUTOMATED_BILLING_PROCESSING.md)
- [Webhook Integration Guide](./WEBHOOK_INTEGRATION_GUIDE.md)