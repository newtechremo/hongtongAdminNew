# PATCH /v1/sales-managers/referral-codes

## Overview
Update and manage sales manager referral codes for business development and partnership optimization. This critical sales management endpoint enables sales managers to modify their assigned referral codes, including code strings, expiration dates, and discard status. Essential for campaign management, partnership optimization, and maintaining active referral code portfolios across the 625,000+ worker construction industry platform.

## Authentication
- **Required**: Yes
- **Type**: JWT Bearer Token  
- **Guard**: `JWTSalesManagerGuard` + `HealthStatusCheckGuard`
- **Scope**: Sales Manager users only (role-based access control)
- **Access Level**: Sales managers can only update referral codes they own

## Request

### HTTP Method
```
PATCH /v1/sales-managers/referral-codes
```

### Headers
```
Authorization: Bearer <sales_manager_jwt_token>
Content-Type: application/json
```

### Request Body

#### Schema
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `referralCodeUUID` | string (UUID) | Yes | UUID of the referral code to update |
| `code` | string | No | New referral code string (2-768 characters, NFC normalized) |
| `expiredParams` | object | No | New expiration date configuration |
| `isDiscarded` | boolean | No | Whether to discard the referral code |

#### Detailed Field Specifications

**referralCodeUUID (Required)**
- Format: UUID v4 string
- Validation: Must be a valid UUID format
- Business Rule: Must belong to the authenticated sales manager
- Security: Ownership validation prevents unauthorized access

**code (Optional)**
- Min Length: 2 characters
- Max Length: 768 characters  
- Validation: String format, no emoji characters
- Normalization: NFC (Normalized Form Canonical) applied
- Uniqueness: Must be unique across the system
- Business Rule: Cannot be empty string when provided

**expiredParams (Optional)**
- Type: Nested object containing expiration configuration
- Purpose: Updates code expiration date and time
- Validation: Must be a valid date in the future
- Business Impact: Affects code availability for new registrations

**isDiscarded (Optional)**
- Type: Boolean
- Values: `true` (discard code), `false` (activate code)
- Business Rule: Discarded codes cannot be used for new registrations
- Reversible: Can be toggled between active and discarded states

### Request Body Examples

#### Update Code String Only
```json
{
  "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
  "code": "SEOUL_PREMIUM_Q4_2024"
}
```

#### Update Expiration Date
```json
{
  "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
  "expiredParams": {
    "expiredAt": "2025-03-31T23:59:59.000Z"
  }
}
```

#### Discard Referral Code
```json
{
  "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
  "isDiscarded": true
}
```

#### Comprehensive Update
```json
{
  "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
  "code": "BUSAN_INFRASTRUCTURE_SPECIAL",
  "expiredParams": {
    "expiredAt": "2025-06-30T23:59:59.000Z"
  },
  "isDiscarded": false
}
```

#### Reactivate Discarded Code
```json
{
  "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
  "code": "REACTIVATED_SUMMER_CAMPAIGN",
  "isDiscarded": false
}
```

## Response

### Success Response (200 OK)
```json
{
  "referralCode": {
    "uuid": "550e8400-e29b-41d4-a716-446655440001",
    "code": "SEOUL_PREMIUM_Q4_2024",
    "isDiscarded": false,
    "isRegister": true,
    "expiredAt": "2025-03-31T23:59:59.000Z",
    "createdAt": "2024-06-01T09:00:00.000Z",
    "updatedAt": "2024-08-25T14:30:00.000Z",
    "deletedAt": null,
    "issuerUUID": "550e8400-e29b-41d4-a716-446655440002",
    "ownerUUID": "550e8400-e29b-41d4-a716-446655440003",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440004",
    "contractorUUID": null
  }
}
```

### Response Schema

#### Root Object
| Field | Type | Description |
|-------|------|-------------|
| `referralCode` | object | Complete updated referral code information |

#### Referral Code Object
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Unique identifier for the referral code |
| `code` | string | The updated referral code string |
| `isDiscarded` | boolean | Current discard status |
| `isRegister` | boolean | Whether the code has been used for registration |
| `expiredAt` | string (ISO 8601) | Updated expiration timestamp |
| `createdAt` | string (ISO 8601) | Original code creation timestamp |
| `updatedAt` | string (ISO 8601) | Timestamp of this update |
| `deletedAt` | string/null | Deletion timestamp (null if not deleted) |
| `issuerUUID` | string | UUID of the admin who issued the code |
| `ownerUUID` | string | UUID of the sales manager who owns the code |
| `tongPlaceUUID` | string/null | Associated workplace UUID (if applicable) |
| `contractorUUID` | string/null | Associated contractor UUID (if applicable) |

## Error Responses

### 400 Bad Request - Invalid UUID Format
```json
{
  "statusCode": 400,
  "message": "Invalid referralCodeUUID format",
  "error": "Bad Request"
}
```

### 400 Bad Request - Code Length Violation
```json
{
  "statusCode": 400,
  "message": "Code must be between 2 and 768 characters",
  "error": "Bad Request"
}
```

### 400 Bad Request - Code Already Exists
```json
{
  "statusCode": 400,
  "message": "Referral code already exists in the system",
  "error": "Bad Request"
}
```

### 400 Bad Request - Referral Code Not Found
```json
{
  "statusCode": 400,
  "message": "not found srcReferralCode.",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired JWT token",
  "error": "Unauthorized"
}
```

### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions - sales manager access required",
  "error": "Forbidden"
}
```

### 403 Forbidden - Ownership Violation
```json
{
  "statusCode": 403,
  "message": "Cannot update referral code - not owned by current sales manager",
  "error": "Forbidden"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request processing timeout",
  "error": "Request Timeout"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Rate limit exceeded - too many update requests",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error during referral code update",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic

### Authentication & Authorization
- **Sales Manager Authentication**: JWT token validation with `USER_TYPE.SALES_MANAGER` role verification
- **Ownership Validation**: Strict verification that `ownerUUID` matches authenticated sales manager UUID
- **Health Status Check**: System availability verification before processing requests
- **Access Control**: Prevents cross-boundary access to other sales managers' codes

### Transaction Management
- **ACID Compliance**: Uses `executeQueryWithTransaction` for data consistency
- **Rollback Capability**: Automatic rollback on any validation or processing failure
- **Error Handling**: Comprehensive error handling with `getSerializedErrorHandler`
- **Audit Trail**: Complete modification tracking through `updatedAt` timestamps

### Code Validation & Normalization
- **Length Validation**: Enforces 2-768 character range for business code requirements
- **NFC Normalization**: Applies Unicode NFC normalization for consistent storage
- **Emoji Prevention**: Prevents emoji usage to maintain system compatibility
- **Uniqueness Validation**: Ensures referral code uniqueness across the entire system
- **Business Rule Enforcement**: Validates all business constraints before database updates

### Flexible Update Operations
- **Partial Updates**: Supports updating individual fields without affecting others
- **Code String Updates**: Modify referral code string for campaign rebranding
- **Expiration Management**: Update expiration dates for campaign extensions
- **Status Management**: Toggle discard status for code lifecycle management
- **Combined Updates**: Support multiple field updates in a single transaction

### Integration with Registration Systems
- **Registration Impact**: Updates affect future contractor and construction site registrations
- **Usage Preservation**: Existing registrations remain unaffected by code changes
- **Status Consistency**: Maintains data consistency across registration tracking systems
- **Campaign Continuity**: Enables campaign optimization without disrupting existing partnerships

## Usage Examples

### Update Code String for Campaign Rebranding
```bash
curl -X PATCH "https://api.example.com/v1/sales-managers/referral-codes" \
  -H "Authorization: Bearer your-sales-manager-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
    "code": "WINTER_CONSTRUCTION_SPECIAL_2024"
  }'
```

### Extend Code Expiration Date
```bash
curl -X PATCH "https://api.example.com/v1/sales-managers/referral-codes" \
  -H "Authorization: Bearer your-sales-manager-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
    "expiredParams": {
      "expiredAt": "2025-12-31T23:59:59.000Z"
    }
  }'
```

### Temporarily Discard Underperforming Code
```bash
curl -X PATCH "https://api.example.com/v1/sales-managers/referral-codes" \
  -H "Authorization: Bearer your-sales-manager-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
    "isDiscarded": true
  }'
```

### Comprehensive Campaign Update
```bash
curl -X PATCH "https://api.example.com/v1/sales-managers/referral-codes" \
  -H "Authorization: Bearer your-sales-manager-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
    "code": "PREMIUM_ENTERPRISE_Q1_2025",
    "expiredParams": {
      "expiredAt": "2025-04-30T23:59:59.000Z"
    },
    "isDiscarded": false
  }'
```

### Reactivate Previously Discarded Code
```bash
curl -X PATCH "https://api.example.com/v1/sales-managers/referral-codes" \
  -H "Authorization: Bearer your-sales-manager-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440001",
    "code": "REACTIVATED_SUMMER_CAMPAIGN_2024",
    "isDiscarded": false
  }'
```

## Implementation Notes

### Database Transaction Management
- **Transaction Isolation**: Uses proper transaction isolation levels for data consistency
- **QueryRunner Integration**: Leverages TypeORM QueryRunner for transaction management
- **Error Recovery**: Comprehensive error handling with automatic transaction rollback
- **Performance Optimization**: Efficient database operations with minimal lock duration

### Security Implementation
- **Input Validation**: Comprehensive validation using class-validator decorators
- **SQL Injection Prevention**: Parameterized queries prevent SQL injection attacks
- **Authorization Checks**: Multi-layer authorization validation
- **Audit Logging**: Complete activity logging for security monitoring

### Code Normalization Process
- **Unicode Normalization**: NFC normalization ensures consistent character representation
- **Character Validation**: Prevents problematic characters that could cause system issues
- **Length Enforcement**: Strict character length limits for database compatibility
- **Business Rule Validation**: Enforces business-specific code formatting requirements

### Service Architecture Integration
- **Service Layer Coordination**: Integrates with ReferralCodesService for business logic
- **Error Handling Standardization**: Uses centralized error handling patterns
- **Logging Integration**: Comprehensive logging through RemoLogger
- **Performance Monitoring**: Built-in performance tracking and monitoring

### Data Consistency Management
- **Referential Integrity**: Maintains foreign key relationships during updates
- **Cascade Effects**: Handles cascade updates to related registration records
- **Version Control**: Tracks modification history through timestamp updates
- **Conflict Resolution**: Handles concurrent update conflicts appropriately

## Business Use Cases

### Campaign Management
- **Seasonal Campaigns**: Update codes for seasonal construction campaigns
- **Geographic Targeting**: Modify codes for regional market expansion
- **Performance Optimization**: Adjust codes based on conversion analytics
- **Brand Alignment**: Update codes to match corporate branding changes

### Partnership Development
- **Strategic Partnerships**: Customize codes for major partnership agreements
- **Performance Incentives**: Create premium codes for high-value partnerships
- **Market Penetration**: Adapt codes for different market segments
- **Competitive Response**: Quickly adjust codes in response to market conditions

### Business Development Operations
- **Code Lifecycle Management**: Manage codes through their entire lifecycle
- **Campaign Extensions**: Extend successful campaigns by updating expiration dates
- **Market Adaptation**: Modify codes to adapt to changing market conditions
- **Partnership Optimization**: Optimize codes based on partnership performance data

### Sales Performance Management
- **Territory Management**: Customize codes for different sales territories
- **Commission Tracking**: Maintain code traceability for commission calculations
- **Goal Achievement**: Adjust codes to support sales goal achievement
- **Performance Analytics**: Update codes to improve tracking and analytics

### Administrative Functions
- **Code Maintenance**: Regular maintenance and optimization of referral codes
- **Compliance Management**: Ensure codes meet regulatory and business requirements
- **System Optimization**: Optimize codes for better system performance
- **Audit Compliance**: Maintain detailed records for audit requirements

## Related Endpoints
- `GET /v1/sales-managers/referral-codes/list` - View sales manager referral code usage list
- `POST /v1/admins/referral-codes` - Admin referral code issuance
- `PATCH /v1/admins/referral-codes` - Admin referral code management
- `POST /v1/tong-places/register-initialization-tong-places` - TongPlace registration using referral codes
- `POST /v1/contractors/register-initialization-contractors` - Contractor registration using referral codes

## Security Considerations
- **Role-Based Access Control**: Sales manager specific authentication and authorization
- **Ownership Validation**: Strict enforcement of referral code ownership boundaries
- **Transaction Security**: Secure transaction processing with comprehensive error handling
- **Input Sanitization**: Complete input validation and sanitization
- **Audit Trail**: Comprehensive logging of all modification activities
- **Rate Limiting**: Protection against abuse and excessive update requests
- **Data Privacy**: Protection of sensitive business and partnership information

## Performance Considerations
- **Database Optimization**: Optimized queries with proper indexing strategies
- **Transaction Efficiency**: Minimal transaction duration for high performance
- **Connection Pooling**: Efficient database connection management
- **Caching Strategy**: Strategic caching of frequently accessed referral code data
- **Error Handling Performance**: Efficient error processing without performance impact
- **Resource Management**: Optimal resource utilization during update operations

## Business Impact
This endpoint enables critical sales management capabilities:
- **Campaign Agility**: Rapid campaign adjustment and optimization
- **Partnership Flexibility**: Flexible partnership terms and code management
- **Market Responsiveness**: Quick response to market changes and opportunities
- **Revenue Optimization**: Direct impact on revenue through improved code effectiveness
- **Competitive Advantage**: Ability to quickly adapt to competitive pressures
- **Operational Efficiency**: Streamlined code management processes

## Construction Industry Context
Supporting the 625,000+ construction worker ecosystem:
- **Project Adaptability**: Enables adaptation to changing construction project requirements
- **Regional Flexibility**: Supports regional market differences and requirements
- **Contractor Relations**: Maintains flexible contractor partnership terms
- **Industry Standards**: Adapts to evolving construction industry standards and regulations
- **Safety Integration**: Connects with safety management and compliance requirements
- **Business Growth**: Facilitates business growth through optimized partnership management