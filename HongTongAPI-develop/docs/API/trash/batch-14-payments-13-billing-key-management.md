# Billing Key Management API

**API Endpoint**: `GET /v1/payments/request-billing-auth/{responseStatus}`  
**API Name**: Billing key management  
**Category**: Payment Processing  
**Priority**: High  
**Last Updated**: 2025-08-22

## Overview

Manages billing key authentication and setup for recurring payment processing through Toss Payments integration. This API handles billing key authorization responses, enabling automated subscription billing and recurring payment processing for construction industry services.

## Authentication & Authorization

- **Authentication Required**: Yes (implied by controller context)
- **Authentication Method**: Varies based on billing context
- **Guards Applied**: Standard payment processing security measures

## Request Specification

### HTTP Method
```
GET
```

### Route Pattern
```
/v1/payments/request-billing-auth/{responseStatus}
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `responseStatus` | string | Yes | Billing authorization response status |

#### Path Parameter Details

- **responseStatus**: Expected values include "success", "fail", "cancel", or other Toss Payments defined status codes
- Purpose: Indicates the outcome of the billing key authorization process
- Usage: Determines how the billing key setup should be processed

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Conditional | Bearer token when authentication required |

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerKey` | string | Yes | Customer identifier for billing key |
| `authKey` | string | Yes | Authorization key from Toss Payments |

#### Query Parameter Details

- **customerKey**: 
  - Format: String identifier for the customer
  - Purpose: Links billing key to specific customer account
  - Usage: Used to identify customer in recurring billing system

- **authKey**: 
  - Format: Toss Payments authorization key
  - Purpose: Authorization token from Toss Payments billing key setup
  - Usage: Used to complete billing key setup with Toss Payments

### Validation Rules

1. **Response Status**: Must be valid response status from Toss Payments
2. **Customer Key**: Must be valid customer identifier format
3. **Auth Key**: Must be valid Toss Payments authorization key format
4. **Query Parameters**: Both customerKey and authKey are required

## Response Specification

### Success Response (200 OK)

```typescript
{
  billingKeyResult: {
    customerKey: string;                   // Customer identifier
    billingKey?: string;                   // Generated billing key (if successful)
    authKey: string;                       // Authorization key used
    status: string;                        // Billing key setup status
    createdAt?: string;                    // Billing key creation timestamp
    expiresAt?: string;                    // Billing key expiration timestamp
  };
  tossPaymentResponse: {
    billingKey?: string;                   // Toss billing key
    customerKey: string;                   // Customer key
    authenticatedAt?: string;              // Authentication timestamp
    card?: {
      company: string;                     // Card company
      number: string;                      // Masked card number
      cardType: string;                    // Card type (credit/debit)
      ownerType: string;                   // Owner type (personal/corporate)
    };
    paymentMethod: {
      type: string;                        // Payment method type
      provider: string;                    // Payment provider
      easyPayProvider?: string;            // Easy pay provider if applicable
    };
  };
  customerInformation: {
    customerKey: string;                   // Customer key
    customerId?: string;                   // Internal customer ID
    organizationInfo?: {
      type: string;                        // Organization type
      uuid: string;                        // Organization UUID
      name: string;                        // Organization name
    };
    billingProfile: {
      isActive: boolean;                   // Whether billing profile is active
      subscriptions: Array<{
        subscriptionId: string;            // Subscription identifier
        planName: string;                  // Subscription plan name
        status: string;                    // Subscription status
        nextBillingDate?: string;          // Next billing date
      }>;
      billingHistory: Array<{
        paymentKey: string;                // Payment key
        amount: number;                    // Payment amount
        billedAt: string;                  // Billing timestamp
        status: string;                    // Payment status
      }>;
    };
  };
  setupResults: {
    billingKeySetupComplete: boolean;      // Whether setup completed successfully
    recurringPaymentEnabled: boolean;     // Whether recurring payments enabled
    subscriptionSetup: {
      subscriptionsActivated: Array<string>; // Activated subscriptions
      nextBillingScheduled: boolean;       // Whether next billing scheduled
      billingCycle: string;                // Billing cycle (monthly/yearly)
    };
    organizationUpdates: {
      quotasEnabled: Array<string>;        // Enabled quota types
      servicesActivated: Array<string>;    // Activated services
      billingAddressUpdated: boolean;      // Whether billing address updated
    };
  };
  processingMetadata: {
    processedAt: string;                   // Processing timestamp
    responseStatus: string;                // Original response status
    processingDuration: number;            // Processing time in milliseconds
    tossApiCalls: {
      billingKeyRequest: {
        duration: number;                  // API call duration
        status: string;                    // API call status
      };
    };
    validationResults: {
      customerKeyValid: boolean;           // Customer key validation result
      authKeyValid: boolean;               // Auth key validation result
      organizationLinked: boolean;         // Organization linkage result
    };
  };
}
```

#### Response Field Details

- **billingKeyResult**: Core billing key setup results and status
- **tossPaymentResponse**: Detailed response from Toss Payments API
- **customerInformation**: Customer profile and billing information
- **setupResults**: Service activation and subscription setup results
- **processingMetadata**: Processing details and validation results

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
  details?: {
    invalidField: string;                  // Field causing validation error
    expectedFormat: string;                // Expected field format
    receivedValue: string;                 // Received invalid value
  };
}
```

**Common Causes:**
- Missing required query parameters (customerKey, authKey)
- Invalid response status in path parameter
- Invalid customerKey or authKey format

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
  billingDetails: {
    billingSetupRequired: boolean;         // Whether billing setup required
    failureReason?: string;                // Setup failure reason
    retryOptions: Array<string>;           // Available retry options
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
- Customer key not found in system
- Auth key not found or expired
- Billing key setup session not found

#### 409 Conflict
```typescript
{
  statusCode: 409;
  message: string;
  error: "Conflict";
  conflictDetails: {
    existingBillingKey: boolean;           // Whether billing key already exists
    conflictingCustomerKey?: string;       // Conflicting customer key
    resolution: string;                    // Suggested resolution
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
    details?: object;                      // Additional error details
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
  details?: {
    upstreamService: string;               // Failing upstream service
    lastSuccessfulCall?: string;           // Last successful API call time
  };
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

1. **Parameter Validation**: Validates response status and query parameters
2. **Toss Payments Integration**: Processes billing key setup with Toss Payments API
3. **Customer Validation**: Verifies customer exists and is eligible for billing key setup
4. **Billing Key Processing**: Creates or updates billing key information
5. **Subscription Activation**: Activates recurring billing for eligible subscriptions
6. **Organization Updates**: Updates organization billing and service status

### Toss Payments Integration

- **Billing Key API**: Integration with Toss Payments billing key management
- **Authentication Flow**: Secure handling of authorization keys and customer validation
- **Error Handling**: Comprehensive handling of Toss Payments API responses
- **Status Processing**: Processing of various billing setup response statuses

### Recurring Payment Setup

- **Billing Cycle Management**: Setup of monthly/yearly billing cycles
- **Subscription Linking**: Linking billing keys to active subscriptions
- **Payment Scheduling**: Scheduling of future recurring payments
- **Quota Management**: Service quota allocation based on billing setup

## Usage Examples

### Successful Billing Key Setup

```bash
curl -X GET "https://api.example.com/v1/payments/request-billing-auth/success?customerKey=customer_123456&authKey=auth_key_from_toss_abcdef" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Failed Billing Key Setup

```bash
curl -X GET "https://api.example.com/v1/payments/request-billing-auth/fail?customerKey=customer_123456&authKey=auth_key_from_toss_failed_xyz" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Cancelled Billing Setup

```bash
curl -X GET "https://api.example.com/v1/payments/request-billing-auth/cancel?customerKey=customer_123456&authKey=auth_key_cancelled_123"
```

### Response Example (Success)

```json
{
  "billingKeyResult": {
    "customerKey": "customer_123456",
    "billingKey": "billing_key_toss_789abc",
    "authKey": "auth_key_from_toss_abcdef",
    "status": "ACTIVE",
    "createdAt": "2025-08-22T14:30:00.000Z",
    "expiresAt": "2027-08-22T14:30:00.000Z"
  },
  "tossPaymentResponse": {
    "billingKey": "billing_key_toss_789abc",
    "customerKey": "customer_123456",
    "authenticatedAt": "2025-08-22T14:30:00.000Z",
    "card": {
      "company": "현대카드",
      "number": "433012******1234",
      "cardType": "CREDIT",
      "ownerType": "PERSONAL"
    },
    "paymentMethod": {
      "type": "CARD",
      "provider": "TOSS_PAYMENTS"
    }
  },
  "customerInformation": {
    "customerKey": "customer_123456",
    "customerId": "internal_customer_789",
    "organizationInfo": {
      "type": "contractor",
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "ABC Construction Co., Ltd."
    },
    "billingProfile": {
      "isActive": true,
      "subscriptions": [
        {
          "subscriptionId": "sub_premium_monthly_001",
          "planName": "Premium Construction Management",
          "status": "ACTIVE",
          "nextBillingDate": "2025-09-22T00:00:00.000Z"
        }
      ],
      "billingHistory": []
    }
  },
  "setupResults": {
    "billingKeySetupComplete": true,
    "recurringPaymentEnabled": true,
    "subscriptionSetup": {
      "subscriptionsActivated": ["premium_construction_management"],
      "nextBillingScheduled": true,
      "billingCycle": "monthly"
    },
    "organizationUpdates": {
      "quotasEnabled": ["user_quota", "storage_quota", "sms_quota"],
      "servicesActivated": ["construction_management", "safety_monitoring"],
      "billingAddressUpdated": true
    }
  },
  "processingMetadata": {
    "processedAt": "2025-08-22T14:30:15.000Z",
    "responseStatus": "success",
    "processingDuration": 1850,
    "tossApiCalls": {
      "billingKeyRequest": {
        "duration": 680,
        "status": "success"
      }
    },
    "validationResults": {
      "customerKeyValid": true,
      "authKeyValid": true,
      "organizationLinked": true
    }
  }
}
```

## Business Rules & Constraints

### Billing Key Management Rules

1. **Single Billing Key**: Each customer can have only one active billing key
2. **Expiration Management**: Billing keys have defined expiration periods
3. **Security Requirements**: Billing keys secured with encryption and access controls
4. **Status Tracking**: Comprehensive tracking of billing key status changes

### Subscription Integration Rules

1. **Automatic Activation**: Successful billing key setup activates eligible subscriptions
2. **Billing Cycle Alignment**: Billing cycles aligned with subscription periods
3. **Service Provisioning**: Services automatically provisioned upon billing key activation
4. **Quota Allocation**: Service quotas allocated based on subscription plans

### Construction Industry Rules

1. **Organization Linking**: Billing keys linked to construction organizations
2. **Multi-Site Support**: Support for multi-site construction company billing
3. **Compliance**: Billing setup compliant with Korean business regulations
4. **Service Continuity**: Ensures continuity of critical construction services

## Error Handling & Edge Cases

### Billing Key Setup Issues

1. **Toss Payments Failures**: Comprehensive handling of Toss Payments API errors
2. **Card Authorization Issues**: Handling of card authorization and validation failures
3. **Expired Auth Keys**: Management of expired authorization keys
4. **Duplicate Setup Attempts**: Prevention of duplicate billing key setups

### Customer Management Issues

1. **Customer Validation**: Validation of customer existence and eligibility
2. **Organization Conflicts**: Resolution of organizational billing conflicts
3. **Subscription Conflicts**: Handling of conflicting subscription states
4. **Payment Method Issues**: Management of payment method validation problems

## Security Considerations

### Billing Security

1. **PCI Compliance**: Billing key handling follows PCI DSS requirements
2. **Data Encryption**: Billing keys and customer data encrypted
3. **Access Control**: Strict access controls for billing key management
4. **Audit Logging**: Comprehensive audit trail for billing key operations

### Customer Data Protection

1. **Data Minimization**: Only necessary customer data stored and processed
2. **Privacy Compliance**: GDPR and Korean privacy law compliance
3. **Secure Transmission**: Secure communication with Toss Payments
4. **Retention Policies**: Appropriate data retention for billing information

## Performance Characteristics

### Expected Performance

- **Response Time**: < 2 seconds for billing key processing
- **Throughput**: 50+ concurrent billing key setups
- **Toss Integration**: < 1 second response from Toss Payments API
- **Database Operations**: Optimized billing key storage and retrieval

### Scalability Considerations

1. **High Volume Support**: Support for high volume billing key setups
2. **API Rate Limiting**: Efficient management of Toss Payments API limits
3. **Database Performance**: Optimized billing key and customer data queries
4. **Concurrent Processing**: Support for concurrent billing key operations

## Monitoring & Observability

### Billing Metrics

1. **Setup Success Rate**: Billing key setup success rate monitoring
2. **Processing Time**: Billing key processing duration tracking
3. **Error Analysis**: Billing key error type and frequency analysis
4. **Customer Satisfaction**: Billing setup experience metrics

### Business Metrics

1. **Subscription Activation**: Subscription activation following billing setup
2. **Revenue Impact**: Revenue impact of billing key activations
3. **Customer Retention**: Customer retention rates with active billing keys
4. **Service Utilization**: Service utilization after billing key setup

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

Billing key management for construction industry services requires handling complex organizational structures, multi-site operations, and integration with construction-specific service provisioning.

### Toss Payments Integration

This API leverages Toss Payments billing key management, providing secure recurring payment processing popular in the Korean construction industry market.

### Future Enhancements

1. **Multi-Card Support**: Support for multiple payment methods per customer
2. **Advanced Billing**: Enhanced billing cycle and payment scheduling options
3. **International Support**: Extended support for international payment methods
4. **Analytics Integration**: Enhanced billing and revenue analytics capabilities