# HyeonJangTong - Batch 21 Integration Services APIs Documentation

## Overview

This documentation covers the remaining undocumented integration services APIs for Batch 21 completion of the HyeonJangTong construction safety platform. These endpoints facilitate external system communication, data exchange, and service integration, particularly focusing on webhook capabilities, third-party service connections, and specialized workflow integrations.

**Total Undocumented Integration Endpoints**: 21 endpoints
**Documentation Batch**: 21 (Integration Services Completion)
**Priority Focus**: External service communication, webhooks, and third-party integrations

---

## 1. Payment System Integration APIs (Toss Payments)

The following endpoints provide comprehensive integration with Toss Payments service for testing, documentation, and production payment processing.

### 1.1 Test Order ID Generation

**Endpoint**: `POST /v1/payments/test/orderId`
**Purpose**: Generate test order IDs for payment system testing
**Authentication**: None required
**Type**: Integration Testing Endpoint

**Description**: 
Creates a random UUID for testing payment workflows without actual transaction processing. Used in development and QA environments to simulate order creation.

**Request**:
```http
POST /v1/payments/test/orderId
Content-Type: application/json
```

**Response**:
```json
{
  "orderId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Integration Features**:
- UUID generation for order tracking
- No database persistence required
- Supports testing workflows
- Compatible with all Toss Payment testing scenarios

### 1.2 Toss Card Documentation Endpoint

**Endpoint**: `POST /v1/payments/test/card-docs`
**Purpose**: Test endpoint for Toss card payment documentation and validation
**Authentication**: None required
**Type**: Documentation Testing Endpoint

**Request Body**: TossCardDto
```typescript
interface TossCardDto {
  // Card payment specific fields for documentation testing
  cardNumber?: string;
  expiryMonth?: string;
  expiryYear?: string;
  customerKey?: string;
  // Additional Toss card integration fields
}
```

**Response**:
```json
{
  "orderId": "generated-test-uuid"
}
```

**Integration Purpose**:
- Validates Toss card payment schema
- Tests card data structure compatibility
- Supports API documentation generation
- Enables integration testing without actual charges

### 1.3 Toss Payment Documentation Endpoint

**Endpoint**: `POST /v1/payments/test/payment-docs`
**Purpose**: Test endpoint for Toss general payment documentation
**Authentication**: None required
**Type**: Documentation Testing Endpoint

**Request Body**: TossPaymentDto
```typescript
interface TossPaymentDto {
  amount?: number;
  currency?: string;
  customerKey?: string;
  orderId?: string;
  orderName?: string;
  // Additional Toss payment integration fields
}
```

**Integration Features**:
- General payment flow validation
- Schema testing for payment requests
- Documentation generation support
- Integration compatibility testing

### 1.4 Toss Card Promotion Documentation Endpoint

**Endpoint**: `POST /v1/payments/test/promotion-card-docs`
**Purpose**: Test endpoint for Toss promotional card payment features
**Authentication**: None required
**Type**: Promotional Integration Testing

**Request Body**: TossCardPromotionDto
```typescript
interface TossCardPromotionDto {
  promotionId?: string;
  discountAmount?: number;
  cardNumber?: string;
  promotionType?: string;
  // Promotional card integration fields
}
```

**Integration Purpose**:
- Tests promotional payment flows
- Validates discount calculation logic
- Supports marketing campaign integrations
- Enables promotion code testing

### 1.5 Toss Billing Documentation Endpoint

**Endpoint**: `POST /v1/payments/test/billing-docs`
**Purpose**: Test endpoint for Toss automatic billing integration
**Authentication**: None required
**Type**: Billing Integration Testing

**Request Body**: TossBillingDto
```typescript
interface TossBillingDto {
  billingKey?: string;
  customerKey?: string;
  amount?: number;
  recurringInterval?: string;
  // Automatic billing integration fields
}
```

**Integration Features**:
- Subscription billing validation
- Recurring payment testing
- Billing key management testing
- Auto-charge workflow validation

### 1.6 Toss Cash Receipt Documentation Endpoint

**Endpoint**: `POST /v1/payments/test/cash-receipt-docs`
**Purpose**: Test endpoint for Toss cash receipt integration
**Authentication**: None required
**Type**: Receipt Integration Testing

**Request Body**: TossCashReceiptDto
```typescript
interface TossCashReceiptDto {
  receiptType?: string;
  customerIdentityNumber?: string;
  amount?: number;
  taxAmount?: number;
  // Cash receipt integration fields
}
```

**Integration Purpose**:
- Tax receipt generation testing
- Korean tax compliance validation
- Receipt data structure testing
- Accounting system integration

### 1.7 Toss Settlement Documentation Endpoint

**Endpoint**: `POST /v1/payments/test/settlement-docs`
**Purpose**: Test endpoint for Toss settlement process integration
**Authentication**: None required
**Type**: Settlement Integration Testing

**Request Body**: TossSettlementDto
```typescript
interface TossSettlementDto {
  settlementId?: string;
  settlementDate?: string;
  amount?: number;
  settlementStatus?: string;
  // Settlement integration fields
}
```

**Integration Features**:
- Payment settlement testing
- Financial reconciliation validation
- Settlement timing verification
- Accounting integration testing

### 1.8 Toss Transaction Documentation Endpoint

**Endpoint**: `POST /v1/payments/test/transaction-docs`
**Purpose**: Test endpoint for Toss transaction documentation
**Authentication**: None required
**Type**: Transaction Integration Testing

**Request Body**: TossTransactionDto
```typescript
interface TossTransactionDto {
  transactionId?: string;
  transactionType?: string;
  amount?: number;
  status?: string;
  // Transaction integration fields
}
```

**Integration Purpose**:
- Transaction flow validation
- Payment status testing
- Transaction history integration
- Audit trail verification

### 1.9 Payment Record Management

**Endpoint**: `GET /v1/payments/:id`
**Purpose**: Retrieve payment record by ID
**Authentication**: Required (based on context)
**Type**: Payment Data Retrieval

**Path Parameters**:
- `id` (string): Payment record identifier

**Response**: Payment record details

### 1.10 Payment Record Update

**Endpoint**: `PATCH /v1/payments/:id`
**Purpose**: Update payment record
**Authentication**: Required (based on context)
**Type**: Payment Data Management

**Path Parameters**:
- `id` (string): Payment record identifier

**Request Body**: UpdatePaymentDto

### 1.11 Payment Record Deletion

**Endpoint**: `DELETE /v1/payments/:id`
**Purpose**: Delete payment record
**Authentication**: Required (based on context)
**Type**: Payment Data Management

**Path Parameters**:
- `id` (string): Payment record identifier

---

## 2. User Management Integration APIs

These endpoints handle advanced user creation workflows including short URL generation for streamlined user onboarding.

### 2.1 Short URL Creation for User Invitation

**Endpoint**: `POST /v1/users/create-short-url`
**Purpose**: Generate short URLs for user invitation and onboarding
**Authentication**: JWT User Guard, Emergency Siren Guard
**Type**: User Onboarding Integration

**Description**:
Creates encrypted short URLs for inviting new users to TongPlace workspaces. Integrates with external URL shortening services and SMS delivery systems for seamless user onboarding.

**Request Body**: CreateUserWithShortURL
```typescript
interface CreateUserWithShortURL {
  phone: string;
  locale: string;
  tongPlaceUUID: string;
  name: string;
  birthDay: Date;
  gender: string;
  nationality: string;
  role?: USER_TYPE;
  affiliatedCompany?: string;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  teamUUID: string;
  jobTitleUUID: string;
  providerUUID: string;
  attendanceApproved?: boolean;
}
```

**Integration Flow**:
1. **User Validation**: Checks for existing users and conflicts
2. **URL Encryption**: Encrypts user data for secure transmission
3. **Short URL Generation**: Calls external URL shortening service
4. **SMS Integration**: Sends invitation via SMS service
5. **Token Generation**: Creates temporary access tokens

**Response**:
```json
{
  "shortUrl": "https://short.domain/abc123",
  "temporaryToken": "temp_token_string",
  "expiresAt": "2025-08-25T10:00:00Z"
}
```

**Error Handling**:
- `409 CONFLICT`: User already exists or participates in other TongPlace
- `400 BAD_REQUEST`: Invalid phone number or missing TongPlace
- `429 TOO_MANY_REQUESTS`: Rate limiting for bulk operations

**Security Features**:
- Phone number validation with locale support
- Data encryption for URL parameters
- Temporary token expiration
- Magic password generation for special business register numbers

### 2.2 Bulk Short URL Creation

**Endpoint**: `POST /v1/users/create-short-url-group`
**Purpose**: Generate short URLs for bulk user invitations
**Authentication**: JWT User Guard, Emergency Siren Guard
**Type**: Bulk User Onboarding Integration

**Description**:
Handles bulk user invitation workflows, supporting up to 1000 users per request. Includes comprehensive validation and error reporting for enterprise-scale user onboarding.

**Request Body**: CreateUserWithShortURL[] (Array)
- **Maximum**: 1000 users per request
- **Validation**: Each user validated individually
- **Error Aggregation**: Detailed error reporting per user

**Integration Features**:
- Batch phone number validation
- Concurrent user existence checking
- Bulk SMS dispatch integration
- Comprehensive error aggregation
- Transaction-safe bulk processing

**Response**:
```json
{
  "processedCount": 995,
  "successCount": 990,
  "errorCount": 5,
  "errors": [
    {
      "phone": "+82-10-1234-5678",
      "error": "User already exists"
    }
  ],
  "shortUrls": [
    {
      "phone": "+82-10-1234-5679",
      "shortUrl": "https://short.domain/xyz789"
    }
  ]
}
```

### 2.3 Short URL User Account Creation

**Endpoint**: `POST /v1/users/create-user-with-short-url`
**Purpose**: Process user account creation via short URL
**Authentication**: Health Status Check Guard
**Type**: User Registration Integration

**Description**:
Handles the complete user registration flow when users access their invitation short URLs. Includes data decryption, account creation, profile setup, and permission assignment.

**Query Parameters**: CreateUserWithShortURLQuery
```typescript
interface CreateUserWithShortURLQuery {
  data: string; // Encrypted user data
}
```

**Integration Process**:
1. **Data Decryption**: Decrypts URL parameter data
2. **Account Creation**: Creates user account with provided credentials
3. **Password Setup**: Sets initial password (static or random)
4. **Profile Initialization**: Sets up user profile information
5. **Permission Assignment**: Assigns TongPlace, team, contractor, and partner company permissions
6. **Attendance Setup**: Configures attendance approval status

**Database Operations**:
- User account creation in transaction
- Profile data initialization
- Multiple permission entity creation
- Team membership assignment
- Job title association

**Response**:
```json
{
  "user": {
    "uuid": "user-uuid",
    "phone": "+82-10-1234-5678",
    "profile": {
      "name": "User Name",
      "role": "COMMON_MEMBER"
    }
  },
  "permissions": {
    "tongPlace": "permission-uuid",
    "team": "team-permission-uuid",
    "contractor": "contractor-permission-uuid",
    "partnerCompany": "partner-permission-uuid"
  }
}
```

### 2.4 Device Token Update Integration

**Endpoint**: `PATCH /v1/users/update-device-token`
**Purpose**: Update user device tokens for push notifications
**Authentication**: JWT User Guard
**Type**: Push Notification Integration

**Description**:
Updates device tokens for Firebase Cloud Messaging (FCM) integration, supporting multiple platforms and device types for push notification delivery.

**Request Body**: UpdateDeviceTokenDto
```typescript
interface UpdateDeviceTokenDto {
  phone?: string;
  userUUID?: string;
  deviceToken: string;
  platform: 'android' | 'ios' | 'web';
  deviceId: string;
}
```

**Integration Features**:
- Multi-platform device token management
- FCM token validation
- Device registration tracking
- Platform-specific token handling
- User identification flexibility (phone or UUID)

### 2.5 User Sign Out Integration

**Endpoint**: `POST /v1/users/sign-out/:connectPlatform`
**Purpose**: Handle user logout with platform-specific cleanup
**Authentication**: Health Status Check Guard (JWT validation with expiry tolerance)
**Type**: Session Management Integration

**Path Parameters**:
- `connectPlatform`: Platform identifier ('android', 'ios', 'web')

**Integration Features**:
- Platform-specific device token removal
- WebSocket connection cleanup
- Session invalidation
- FCM device group management
- Real-time connection management

**Description**:
Handles comprehensive user logout including device token cleanup, WebSocket disconnection, and platform-specific session management. Supports expired token processing for graceful logout.

---

## 3. File Processing and Upload Integration APIs

### 3.1 File Metadata Update Integration

**Endpoint**: `PATCH /v1/files/:fileUUID`
**Purpose**: Update file metadata for integration systems
**Authentication**: Required (context-dependent)
**Type**: File Management Integration

**Path Parameters**:
- `fileUUID` (string): File identifier

**Integration Purpose**:
- S3 metadata synchronization
- File processing status updates
- Integration system compatibility
- Document workflow management

### 3.2 Comprehensive File Update Integration

**Endpoint**: `PATCH /v1/files/:fileUUID/comprehensive`
**Purpose**: Comprehensive file update with full metadata
**Authentication**: Required (context-dependent)
**Type**: Advanced File Management Integration

**Integration Features**:
- Complete file metadata update
- S3 object metadata synchronization
- File permission updates
- Integration system notifications
- Audit trail maintenance

---

## 4. Administrative and Operational Integration APIs

### 4.1 System Health Check Integration

**Endpoint**: `GET /`
**Purpose**: Basic application health verification
**Authentication**: None required
**Type**: Health Monitoring Integration

**Description**:
Primary health check endpoint for load balancers, monitoring systems, and integration health verification. Exempted from rate limiting for continuous monitoring.

**Response**:
```json
{
  "status": "ok",
  "timestamp": "2025-08-24T12:00:00Z"
}
```

### 4.2 Versioned Health Check Integration

**Endpoint**: `GET /v1/`
**Purpose**: Advanced health check with Redis connectivity
**Authentication**: None required
**Type**: Advanced Health Monitoring Integration

**Description**:
Comprehensive health check including Redis connectivity verification for queue systems, caching, and session management.

**Integration Features**:
- Redis connection testing
- Queue system health verification
- Cache system availability
- Session storage connectivity
- WebSocket system health

---

## 5. Integration Architecture and Security

### 5.1 Authentication Integration Patterns

**Multi-Tier Authentication**:
- JWT User Guard for general user operations
- Emergency Siren Guard for safety-critical operations
- Health Status Check Guard for operational endpoints
- Platform-specific authentication for device management

**Token Management Integration**:
- Access token refresh mechanism
- Temporary token generation for short URLs
- Device token management for push notifications
- Platform-specific token cleanup

### 5.2 External Service Integration Points

**Payment Integration** (Toss Payments):
- Card payment processing
- Automatic billing management
- Settlement and reconciliation
- Tax receipt generation
- Transaction tracking

**Communication Integration**:
- Short URL generation service
- SMS delivery for user invitations
- Push notification via FCM
- Email delivery via AWS SES

**File Storage Integration** (AWS S3):
- File upload and metadata management
- Public and private bucket handling
- File permission synchronization
- CDN integration support

### 5.3 Data Flow Integration

**User Onboarding Flow**:
```
Short URL Creation → Encryption → External URL Service → SMS Delivery
↓
User Access → Decryption → Account Creation → Permission Setup
```

**Payment Processing Flow**:
```
Payment Request → Toss Integration → Transaction Processing → Settlement
↓
Receipt Generation → Accounting Integration → Audit Trail
```

**File Processing Flow**:
```
File Upload → S3 Integration → Metadata Update → Permission Sync
↓
Integration Notification → Audit Logging → Workflow Trigger
```

---

## 6. Error Handling and Recovery

### 6.1 Integration Error Patterns

**Payment Errors**:
- Gateway timeout handling
- Transaction reversal procedures
- Settlement dispute resolution
- Billing key expiration management

**User Onboarding Errors**:
- Phone number validation failures
- URL generation service failures
- SMS delivery failures
- Account creation conflicts

**File Processing Errors**:
- S3 upload failures
- Metadata synchronization errors
- Permission update failures
- Integration notification failures

### 6.2 Recovery Mechanisms

**Retry Strategies**:
- Exponential backoff for external service calls
- Queue-based retry for failed operations
- Manual intervention triggers for critical failures
- Automated recovery procedures

**Fallback Procedures**:
- Alternative service routing
- Graceful degradation modes
- Manual processing workflows
- Emergency operation procedures

---

## 7. Performance and Monitoring

### 7.1 Integration Metrics

**Endpoint Performance**:
- Average response times for integration calls
- External service latency tracking
- Error rates and success rates
- Throughput monitoring

**System Integration Health**:
- Service availability monitoring
- Connection pool status
- Queue depth monitoring
- Cache hit rates

### 7.2 Monitoring Integration

**Health Check Endpoints**:
- `/` - Basic health verification
- `/v1/` - Advanced health with dependencies
- Queue dashboard access with admin authentication
- Real-time system status monitoring

**Alerting Integration**:
- Failed payment processing alerts
- User onboarding failure notifications
- File processing error alerts
- System health degradation warnings

---

## 8. Compliance and Security

### 8.1 Data Protection Integration

**Encryption Standards**:
- Short URL data encryption for PII protection
- Payment data encryption in transit and at rest
- Device token secure storage
- File metadata encryption

**Privacy Compliance**:
- Phone number validation and formatting
- PII handling in user onboarding
- Data retention policies for integration logs
- GDPR compliance for EU users

### 8.2 Security Integration

**API Security**:
- Rate limiting for integration endpoints
- Authentication token validation
- Request signing for external services
- IP whitelist management

**Integration Security**:
- Webhook signature verification
- External service authentication
- Secure key management
- Audit logging for all integrations

---

## 9. Deployment and Configuration

### 9.1 Environment Configuration

**Development Environment**:
- Test payment endpoint activation
- Mock external service integration
- Detailed logging and debugging
- Integration testing workflows

**Production Environment**:
- Live payment processing integration
- Production external service endpoints
- Performance optimization
- Monitoring and alerting active

### 9.2 Integration Dependencies

**External Services**:
- Toss Payments API
- URL shortening service
- SMS delivery provider
- Firebase Cloud Messaging
- AWS services (S3, SES, Cognito)

**Internal Dependencies**:
- Redis for caching and queues
- MySQL for relational data
- MongoDB for document storage
- WebSocket infrastructure

---

This documentation completes Batch 21 coverage of integration services APIs, providing comprehensive specifications for external service communication, data exchange, and third-party system integration within the HyeonJangTong construction safety platform.