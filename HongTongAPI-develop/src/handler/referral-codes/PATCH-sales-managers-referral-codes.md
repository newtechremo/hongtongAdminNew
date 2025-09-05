# PATCH /v1/sales-managers/referral-codes

## Overview
Updates referral code settings and status for sales managers in the HyeonJangTong construction safety platform. This endpoint enables sales managers to modify their owned referral codes, including code values, expiration settings, and discard status for effective referral campaign management.

## Endpoint Details
- **Method:** `PATCH`
- **Path:** `/v1/sales-managers/referral-codes`
- **Version:** v1
- **Controller:** `SalesManagesReferralCodesController`

## Authentication & Authorization

### Required Guards
- **HealthStatusCheckGuard**: System health validation
- **JWTSalesManagerGuard**: Sales manager-specific JWT authentication

### Authentication Requirements
- **Bearer Token**: Required in Authorization header
- **User Type**: Sales Manager only (`adminRole: SALES_MANAGER`)
- **Token Validation**: Must be valid, non-expired access token with proper issuer and subject
- **Database Validation**: User must exist and maintain sales manager role

### Access Control
- Sales managers can only update referral codes they own (`ownerUUID` must match authenticated user)
- No cross-manager code modification permitted
- Automatic ownership validation before any updates

## Request Format

### Request Headers
```
Authorization: Bearer <jwt_access_token>
Content-Type: application/json
```

### Request Body
The request body supports partial updates - only include fields that need to be modified:

```typescript
{
  referralCodeUUID: string;           // Required - UUID of referral code to update
  code?: string;                      // Optional - New code value
  expiredParams?: {                   // Optional - New expiration settings
    expiredValue: number;             // Expiration time value (integer >= 1)
    offset: "day" | "week" | "month" | "year";  // Time unit
  };
  isDiscarded?: boolean;              // Optional - Whether to discard the code
}
```

### Field Validation

#### referralCodeUUID (Required)
- **Type**: UUID v4 string
- **Validation**: Must be valid UUID format
- **Purpose**: Identifies the specific referral code to update

#### code (Optional)
- **Type**: String
- **Length**: 2-768 characters (REFERRAL_CODE_MIN_LENGTH to REFERRAL_CODE_MAX_LENGTH)
- **Normalization**: Automatically normalized using NFC Unicode normalization
- **Uniqueness**: Must be unique across all referral codes
- **Restrictions**: Emoji usage discouraged for compatibility

#### expiredParams (Optional)
Nested object for updating expiration settings:

- **expiredValue**
  - **Type**: Integer
  - **Validation**: Must be >= 1
  - **Purpose**: Numeric value for expiration period
  
- **offset**
  - **Type**: Enum string
  - **Values**: `"day"`, `"week"`, `"month"`, `"year"`
  - **Purpose**: Time unit for expiration calculation

#### isDiscarded (Optional)
- **Type**: Boolean
- **Purpose**: Marks code as discarded (unusable) without deletion
- **Business Logic**: Discarded codes cannot be used for new registrations

## Response Format

### Success Response (201 Created)
Returns the updated referral code with all current properties:

```typescript
{
  referralCode: {
    uuid: string;              // Referral code UUID
    code: string;              // Updated code value
    expiredAt: string;         // Updated expiration timestamp (ISO 8601)
    isDiscarded: boolean;      // Updated discard status
    isRegister: boolean;       // Whether code has been used for registration
    issuerUUID: string;        // Code issuer UUID
    ownerUUID: string;         // Code owner UUID (sales manager)
    createdAt: string;         // Original creation timestamp
    updatedAt: string;         // Last modification timestamp (updated)
    deletedAt: string | null;  // Soft deletion timestamp
  }
}
```

### Error Responses

#### 400 Bad Request
**Code not found or validation errors:**
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다 not found srcReferralCode.",
  "error": "Bad Request"
}
```

**Invalid UUID format:**
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다",
  "error": "Bad Request"
}
```

**Code length validation:**
```json
{
  "statusCode": 400,
  "message": "code must be longer than or equal to 2 characters",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 요청입니다",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
**Ownership validation failure:**
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다",
  "error": "Forbidden"
}
```

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "요청 시간이 초과되었습니다",
  "error": "Request Timeout"
}
```

#### 409 Conflict
**Code uniqueness violation:**
```json
{
  "statusCode": 409,
  "message": "이미 존재하는 데이터입니다",
  "error": "Conflict"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "너무 많은 요청입니다",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "서버 오류가 발생했습니다",
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

## Business Logic

### Update Processing Flow
1. **Authentication & Authorization**: Validates JWT token and sales manager role
2. **Ownership Validation**: Ensures referral code belongs to authenticated sales manager
3. **Code Existence Check**: Verifies target referral code exists in database
4. **Field Validation**: Validates all provided update fields
5. **Uniqueness Check**: Ensures new code value is unique (if code is being updated)
6. **Expiration Calculation**: Calculates new expiration date (if expiredParams provided)
7. **Transactional Update**: Updates code within database transaction
8. **Response Generation**: Returns updated referral code data

### Expiration Date Calculation
When `expiredParams` is provided, the new expiration date is calculated from the current timestamp:

- **day**: Current time + expiredValue days
- **week**: Current time + expiredValue weeks  
- **month**: Current time + expiredValue months
- **year**: Current time + expiredValue years

Uses moment-timezone library for accurate date calculations.

### Code Normalization
All code values are automatically normalized using NFC (Normalized Form Canonical Composition) to ensure:
- Consistent Unicode representation
- Proper character encoding
- Database compatibility
- Search functionality reliability

### Partial Update Support
The endpoint supports partial updates, allowing sales managers to:
- Update only the code value
- Update only expiration settings
- Update only discard status
- Update any combination of fields
- Leave unchanged fields unmodified

## Advanced Business Workflows

### Referral Code Lifecycle Management
1. **Code Modification**: Update code values for rebranding or clarity
2. **Expiration Management**: Extend or modify expiration dates for campaign extensions
3. **Code Retirement**: Use discard flag for graceful code retirement
4. **Campaign Pivoting**: Modify multiple properties for campaign strategy changes

### Sales Campaign Operations
- **A/B Testing**: Modify codes to test different values or expiration periods
- **Seasonal Adjustments**: Update expiration dates for seasonal campaigns
- **Territory Rebranding**: Change code values to reflect territory or product changes
- **Performance Optimization**: Modify underperforming codes based on analytics

### Compliance and Audit
- **Change Tracking**: All modifications are logged with timestamps
- **Ownership Verification**: Strict ownership validation prevents unauthorized changes
- **Data Integrity**: Transaction-based updates ensure data consistency
- **Audit Trail**: Complete modification history maintained for compliance

## Integration Patterns

### Construction Company Acquisition
This endpoint supports dynamic referral campaign management:

1. **Campaign Adaptation**: Modify codes based on market response
2. **Seasonal Campaigns**: Adjust expiration dates for seasonal promotions
3. **Regional Customization**: Update code values for regional campaigns
4. **Performance Optimization**: Modify underperforming referral codes

### Sales Performance Management
- **Code Optimization**: Update codes based on performance analytics
- **Campaign Extension**: Extend successful campaigns by updating expiration
- **Strategy Pivoting**: Modify code strategies based on market feedback
- **Territory Management**: Customize codes for different territories or segments

### System Integration
- **CRM Integration**: Synchronize code updates with external CRM systems
- **Analytics Pipeline**: Feed update events to analytics and reporting systems
- **Notification Systems**: Trigger notifications for significant code changes
- **Audit Systems**: Log all modifications for compliance and tracking

## Usage Examples

### Basic Code Value Update
```bash
PATCH /v1/sales-managers/referral-codes
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "referralCodeUUID": "123e4567-e89b-12d3-a456-426614174000",
  "code": "NEWCODE2024"
}
```

### Expiration Date Extension
```bash
PATCH /v1/sales-managers/referral-codes
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "referralCodeUUID": "123e4567-e89b-12d3-a456-426614174000",
  "expiredParams": {
    "expiredValue": 6,
    "offset": "month"
  }
}
```

### Code Discard (Retirement)
```bash
PATCH /v1/sales-managers/referral-codes
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "referralCodeUUID": "123e4567-e89b-12d3-a456-426614174000",
  "isDiscarded": true
}
```

### Complete Code Update
```bash
PATCH /v1/sales-managers/referral-codes
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "referralCodeUUID": "123e4567-e89b-12d3-a456-426614174000",
  "code": "PREMIUM2024Q4",
  "expiredParams": {
    "expiredValue": 3,
    "offset": "month"
  },
  "isDiscarded": false
}
```

## Security Considerations

### Access Control
- **Ownership Validation**: Strict validation ensures only code owners can update
- **Role-Based Access**: Limited to sales manager role only
- **Token Validation**: Multi-layer JWT validation including database verification

### Data Integrity
- **Transaction Safety**: All updates performed within database transactions
- **Uniqueness Enforcement**: Code uniqueness validated before updates
- **Referential Integrity**: Maintains proper relationships across related entities

### Audit and Compliance
- **Change Logging**: All modifications logged for audit purposes
- **Access Tracking**: User access and modifications tracked for compliance
- **Data Protection**: Secure handling of sensitive referral code data

### Input Validation
- **SQL Injection Prevention**: Parameterized queries prevent injection attacks
- **XSS Protection**: Input sanitization prevents cross-site scripting
- **Length Validation**: Proper field length validation prevents buffer overflows

## Performance Considerations

### Database Optimization
- **Indexed Lookups**: Efficient UUID-based lookups using database indexes
- **Selective Updates**: Only modified fields are updated in database
- **Connection Pooling**: Utilizes TypeORM connection pooling for performance

### Transaction Management
- **Minimal Transaction Scope**: Transactions kept minimal for performance
- **Rollback Safety**: Automatic rollback on update failures
- **Deadlock Prevention**: Proper lock ordering prevents deadlocks

### Caching Strategy
- **Cache Invalidation**: Updated codes invalidate relevant cache entries
- **Read-After-Write**: Ensures consistency for immediate reads after updates
- **Distributed Cache**: Supports distributed caching for scalability

## Technical Notes

### Database Schema
- **Primary Entity**: `ReferralCodeEntity` with UUID primary key
- **Indexes**: Optimized indexes on UUID and code fields for performance
- **Constraints**: Unique constraint on code field ensures no duplicates

### Code Architecture
- **Service Layer**: Business logic encapsulated in `ReferralCodesService`
- **DTO Pattern**: Strong typing through `UpdateReferralCodeBodyDto`
- **Error Handling**: Comprehensive error handling with specific error types
- **Transaction Support**: Database transaction support for data consistency

### Validation Framework
- **Class Validator**: Comprehensive validation using class-validator decorators
- **Custom Validation**: Business rule validation in service layer
- **Error Messaging**: Clear, actionable error messages for developers

### Monitoring and Observability
- **Structured Logging**: Detailed logging through RemoLogger
- **Error Tracking**: Comprehensive error tracking and reporting
- **Performance Metrics**: Built-in performance monitoring
- **Usage Analytics**: Track update patterns for system optimization