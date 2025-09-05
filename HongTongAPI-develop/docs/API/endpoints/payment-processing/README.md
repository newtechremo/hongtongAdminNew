# Payment Processing APIs

This section contains documentation for payment processing endpoints that integrate with Toss Payments gateway for handling financial transactions, billing authorization, and payment testing utilities.

## Overview

The payment processing system provides:
- **Payment Confirmation**: Complete payment transactions through Toss Payments
- **Billing Authorization**: Handle automatic payment setup and billing key generation
- **Test Utilities**: Generate test order IDs for development and testing

## Integration Architecture

### Toss Payments Integration
- **Primary Gateway**: All payments processed through Toss Payments API
- **Security**: Basic Authentication with Base64 encoded secret keys
- **API Version**: Toss Payments API v1
- **Base URL**: `https://api.tosspayments.com/v1`

### Authentication Flow
1. **Secret Key Management**: Environment-based secret key configuration
2. **API Authentication**: Automatic Basic Auth header generation
3. **Request Signing**: Secure communication with Toss Payments
4. **Error Handling**: Comprehensive error transformation and mapping

## Available Endpoints

### Production Endpoints

| Method | Endpoint | Purpose | Authentication |
|--------|----------|---------|----------------|
| POST | `/v1/payments/confirm` | Payment confirmation | None (webhook style) |
| GET | `/v1/payments/request-billing-auth/:responseStatus` | Billing authorization callback | None (callback URL) |
| POST | `/v1/payments/test/orderId` | Test order ID generation | None (utility) |

### Test Endpoints

| Method | Endpoint | Purpose | Authentication |
|--------|----------|---------|----------------|
| GET | `/v1/payments/test/request-billing-auth/:responseStatus` | Test billing authorization | None (test callback) |

## Endpoint Documentation

### 1. Payment Confirmation
**[POST /v1/payments/confirm](./POST-payments-confirm.md)**
- Confirms payment transactions with Toss Payments
- Processes final payment authorization
- Returns complete payment details and status
- **Key Features**: Direct Toss API integration, error transformation, transaction verification

### 2. Billing Authorization
**[GET /v1/payments/request-billing-auth/:responseStatus](./GET-payments-request-billing-auth-responseStatus.md)**
- Handles billing authorization callbacks from Toss Payments
- Processes card registration widget responses
- Generates billing keys for automatic payments
- **Key Features**: Callback processing, billing key generation, error handling

### 3. Test Order ID Generation
**[POST /v1/payments/test/orderId](./POST-payments-test-orderId.md)**
- Generates unique test order IDs for development
- Provides UUID v4 formatted identifiers
- Supports payment testing and integration development
- **Key Features**: UUID generation, development utility, no authentication required

## Payment Flow Integration

### Standard Payment Flow
```mermaid
sequenceDiagram
    participant Client
    participant TossWidget
    participant API
    participant TossPayments
    
    Client->>TossWidget: Initiate Payment
    TossWidget->>Client: Payment Success/Fail
    Client->>API: POST /v1/payments/confirm
    API->>TossPayments: Confirm Payment
    TossPayments->>API: Payment Details
    API->>Client: Confirmation Response
```

### Billing Authorization Flow
```mermaid
sequenceDiagram
    participant Client
    participant CardWidget
    participant API
    participant TossPayments
    
    Client->>CardWidget: Register Card
    CardWidget->>API: GET /request-billing-auth/:status
    API->>TossPayments: Request Billing Key
    TossPayments->>API: Billing Key Response
    API->>Client: Billing Key + Order ID
```

## Security Considerations

### API Key Management
- **Environment Variables**: Toss secret keys stored securely
- **Base64 Encoding**: Automatic encoding for API authentication
- **No Key Exposure**: Keys never exposed in responses or logs
- **Rotation Support**: Easy key updates through configuration

### Payment Security
- **HTTPS Only**: All communication over secure channels
- **No Card Storage**: No sensitive payment data stored locally
- **PCI Compliance**: Achieved through Toss Payments integration
- **Secure Callbacks**: Validated callback URLs and parameters

### Data Protection
- **Minimal Data Handling**: Payment details passed through, not stored
- **Secure Transmission**: All payment data encrypted in transit
- **Error Sanitization**: Sensitive data removed from error responses
- **Audit Logging**: Transaction attempts logged securely

## Error Handling

### Toss Payments Error Mapping
The system includes comprehensive error transformation:

| Toss Status | HTTP Status | Description |
|-------------|-------------|-------------|
| 400 | 400 Bad Request | Invalid request parameters |
| 401 | 401 Unauthorized | Invalid API credentials |
| 403 | 403 Forbidden | Access denied |
| 404 | 404 Not Found | Payment not found |
| 429 | 429 Too Many Requests | Rate limit exceeded |
| 500 | 500 Internal Server Error | Payment processing error |

### Error Response Format
```json
{
  "statusCode": 400,
  "message": {
    "statusText": "Bad Request",
    "data": {
      "code": "INVALID_REQUEST",
      "message": "잘못된 요청입니다."
    }
  },
  "error": "Bad Request"
}
```

## Development and Testing

### Test Environment
- **Test Endpoints**: Separate endpoints for safe testing
- **Test Order IDs**: UUID generation for test transactions
- **Mock Responses**: Consistent test data for development
- **Error Simulation**: Test various error conditions

### Integration Testing
```typescript
// Example test setup
describe('Payment Integration Tests', () => {
  beforeEach(async () => {
    const testOrderId = await generateTestOrderId();
    // Use testOrderId for payment testing
  });
  
  test('should confirm payment successfully', async () => {
    // Test payment confirmation flow
  });
});
```

### Development Tools
- **Order ID Generator**: `/v1/payments/test/orderId` for unique identifiers
- **Test Callbacks**: Test billing authorization without real cards
- **Error Testing**: Simulate various failure scenarios
- **Performance Testing**: Generate load test data

## Performance Characteristics

### Response Times
- **Payment Confirmation**: 500ms - 2000ms (dependent on Toss API)
- **Billing Authorization**: 300ms - 1000ms (dependent on Toss API)
- **Order ID Generation**: < 1ms (local generation)

### Scalability
- **Stateless Operations**: All endpoints support horizontal scaling
- **No Database Dependencies**: Direct pass-through to Toss Payments
- **High Concurrency**: Can handle thousands of concurrent payments
- **Rate Limiting**: Subject to Toss Payments API limits

### Optimization
- **Minimal Processing**: Efficient request/response handling
- **Error Caching**: Quick error transformation
- **Connection Pooling**: Optimized HTTP client configuration
- **Async Processing**: Non-blocking payment operations

## Dependencies

### Internal Dependencies
- `PaymentsService`: Core payment business logic
- `TossClient`: Toss Payments API integration client
- `ConfigService`: Environment configuration management
- `HttpService`: HTTP client for external API calls

### External Dependencies
- **Toss Payments API**: Primary payment gateway
- **UUID Generator**: Order ID generation utility
- **Environment Configuration**: Secret key and endpoint configuration

### NestJS Framework Dependencies
- **ValidationPipe**: Request parameter validation
- **Custom Decorators**: Request query and parameter handling
- **Exception Filters**: Error transformation and handling

## Monitoring and Logging

### Transaction Logging
- **Request Logging**: All payment requests logged with identifiers
- **Response Logging**: Success and error responses captured
- **Performance Metrics**: Response times and throughput tracked
- **Error Analytics**: Failed transaction analysis and reporting

### Health Monitoring
- **API Health**: Monitor Toss Payments API availability
- **Response Times**: Track payment processing performance
- **Error Rates**: Monitor payment failure rates
- **System Resources**: CPU and memory usage during payment processing

## Related Documentation

- [Toss Payments Official Documentation](https://docs.tosspayments.com/)
- [Payment Method Management](../payment-method-management/) - Billing key storage
- [Subscription Management](../subscribe-plans/) - Recurring payment setup
- [User Management](../user-management/) - Customer authentication
- [TongPlace Management](../tongplace-management/) - Customer association

## Support and Troubleshooting

### Common Issues
1. **Payment Confirmation Failures**: Check API keys and request parameters
2. **Billing Key Generation Errors**: Verify callback URL configuration
3. **Test Environment Issues**: Ensure test endpoints are accessible
4. **Authentication Errors**: Validate secret key configuration

### Debugging Tips
- **Enable Debug Logging**: Set appropriate log levels for payment operations
- **Check Network Connectivity**: Ensure access to Toss Payments API
- **Validate Parameters**: Use proper validation for all payment requests
- **Monitor Error Codes**: Use Toss error codes for specific troubleshooting

### Contact Information
- **Technical Support**: Contact development team for integration issues
- **Toss Payments Support**: Use official Toss Payments support channels
- **Documentation Updates**: Submit pull requests for documentation improvements