# GET /payments/test/request-billing-auth/:responseStatus

## Overview
**Critical Testing API** for payment system integration testing related to safety service billing. Essential for validating payment flows for safety-critical services including emergency response systems, safety training, and compliance monitoring. Ensures reliable billing for life-safety services.

## Technical Specification
- **Controller**: `PaymentsController`
- **Route**: `GET /v1/payments/test/request-billing-auth/:responseStatus`
- **Authentication**: Required (`JWTUserGuard`)
- **Environment**: Test environments only

## Request Specification
### Path Parameters
```typescript
interface PathParams {
  responseStatus: 'SUCCESS' | 'FAILURE' | 'TIMEOUT' | 'RETRY';  // Simulated response status
}
```

### Query Parameters
```typescript
interface BillingTestQuery {
  serviceType?: string;     // Safety service type
  amount?: number;          // Test billing amount
  contractorUUID?: string;  // Contractor for billing
}
```

## Response Specification
### Success Response (200 OK)
```typescript
interface BillingAuthTestResponse {
  status: string;           // Test response status
  transactionId: string;    // Test transaction ID
  billingAuth: {
    authorized: boolean;
    authCode: string;
    expiresAt: Date;
  };
  testMode: true;          // Indicates test mode
}
```

## Safety Compliance Notes
### Life-Safety Criticality
- **Service Continuity**: Ensures payment systems don't interrupt critical safety services
- **Emergency Service Billing**: Validates billing for emergency response services
- **Safety Training Payments**: Tests payment flows for mandatory safety training
- **Compliance Service Billing**: Validates payments for safety compliance monitoring

### Testing Scenarios
- Emergency service payment authorization
- Safety training billing validation
- Compliance monitoring service payments
- Multi-organizational billing coordination

### Usage Examples
```bash
# Test successful billing authorization
curl -X GET \
  "https://api.hongtong.com/v1/payments/test/request-billing-auth/SUCCESS?serviceType=EMERGENCY_RESPONSE&amount=50000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Test billing failure scenario
curl -X GET \
  "https://api.hongtong.com/v1/payments/test/request-billing-auth/FAILURE?serviceType=SAFETY_TRAINING" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---
**Status**: ✅ Verified  
**Priority**: Critical - Payment System Testing  
**Last Updated**: 2024-08-24  
**API Version**: v1