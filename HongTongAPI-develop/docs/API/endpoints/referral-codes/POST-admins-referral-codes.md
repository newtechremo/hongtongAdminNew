# POST /v1/admins/referral-codes/

## Overview
Issue new referral codes for business growth and marketing campaigns. This admin-only endpoint allows platform administrators to create referral codes that can be assigned to sales managers for partner acquisition and user growth initiatives.

## Authentication
- **Required**: Yes
- **Type**: JWT Bearer Token  
- **Guard**: `JWTBackOfficeAdminGuard`
- **Scope**: Admin users only

## Request

### HTTP Method
```
POST /v1/admins/referral-codes/
```

### Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Body
```json
{
  "code": "SALES2024Q1",
  "ownerUUID": "550e8400-e29b-41d4-a716-446655440000",
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
  "contractorUUID": "550e8400-e29b-41d4-a716-446655440002",
  "expiredParams": {
    "expiredValue": 30,
    "offset": "day"
  }
}
```

### Request Body Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `code` | string | Yes | Referral code string (2-768 characters, unique, no emojis, NFC normalized) |
| `ownerUUID` | string (UUID) | No | Sales manager UUID who will own this referral code |
| `tongPlaceUUID` | string (UUID) | No | Target workplace UUID for code usage |
| `contractorUUID` | string (UUID) | No | Target contractor UUID for code usage |
| `expiredParams` | object | No | Expiration configuration (defaults to 1 day if not provided) |

#### Expiration Parameters Object
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `expiredValue` | number | Yes | Expiration value (integer > 1) |
| `offset` | string | Yes | Time unit: `"day"`, `"week"`, `"month"`, `"year"` |

### Validation Rules
- **code**: 
  - Minimum length: 2 characters
  - Maximum length: 768 characters
  - Must be unique across all referral codes
  - No emoji characters allowed
  - Automatically normalized using NFC
- **ownerUUID**: Valid UUID v4 format
- **tongPlaceUUID**: Valid UUID v4 format
- **contractorUUID**: Valid UUID v4 format
- **expiredValue**: Integer greater than 1
- **offset**: Must be one of: `day`, `week`, `month`, `year`

## Response

### Success Response (201 Created)
```json
{
  "referralCode": {
    "uuid": "550e8400-e29b-41d4-a716-446655440003",
    "code": "SALES2024Q1",
    "isDiscarded": false,
    "isRegister": false,
    "expiredAt": "2024-08-21T10:30:00.000Z",
    "createdAt": "2024-07-22T10:30:00.000Z",
    "updatedAt": "2024-07-22T10:30:00.000Z",
    "deletedAt": null,
    "issuerUUID": "550e8400-e29b-41d4-a716-446655440004",
    "ownerUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440002"
  }
}
```

### Response Schema
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Unique identifier for the referral code |
| `code` | string | The referral code string |
| `isDiscarded` | boolean | Whether the code is discarded (unusable) |
| `isRegister` | boolean | Whether the code has been used for registration |
| `expiredAt` | string (ISO 8601) | Code expiration timestamp |
| `createdAt` | string (ISO 8601) | Code creation timestamp |
| `updatedAt` | string (ISO 8601) | Last modification timestamp |
| `deletedAt` | string/null | Deletion timestamp (null if not deleted) |
| `issuerUUID` | string | UUID of the admin who issued the code |
| `ownerUUID` | string/null | UUID of the sales manager who owns the code |
| `tongPlaceUUID` | string/null | Associated workplace UUID |
| `contractorUUID` | string/null | Associated contractor UUID |

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions",
  "error": "Forbidden"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Referral code already exists",
  "error": "Conflict"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Rate limit exceeded",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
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

### Code Generation
- Referral codes are created by admin users for business growth initiatives
- Each code is unique across the entire platform
- Codes can be assigned to specific sales managers via `ownerUUID`
- Default expiration is 1 day if not specified

### Email Notification
When a referral code is issued with an `ownerUUID`:
1. System retrieves sales manager profile information
2. Sends automated email notification with:
   - Access site URL
   - Contact information
   - Referral code details
   - Sales partner company information

### Expiration Calculation
Expiration timestamp is calculated based on:
- Current timestamp + `expiredValue` * `offset`
- Supported offsets: day, week, month, year

### State Management
- **isDiscarded**: Initially `false`, can be set to `true` to disable code
- **isRegister**: Set to `true` when code is used for registration
- **deletedAt**: Set when code is permanently deleted

## Usage Examples

### Basic Code Issue
```bash
curl -X POST "https://api.example.com/v1/admins/referral-codes/" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "NEWPARTNER2024"
  }'
```

### Code with Sales Manager Assignment
```bash
curl -X POST "https://api.example.com/v1/admins/referral-codes/" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "SALES_Q1_2024",
    "ownerUUID": "550e8400-e29b-41d4-a716-446655440000",
    "expiredParams": {
      "expiredValue": 90,
      "offset": "day"
    }
  }'
```

### Code with Specific Target
```bash
curl -X POST "https://api.example.com/v1/admins/referral-codes/" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "CONTRACTOR_PROMO",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440002",
    "expiredParams": {
      "expiredValue": 6,
      "offset": "month"
    }
  }'
```

## Implementation Notes

### Transaction Management
- Uses database transactions to ensure data consistency
- Automatic rollback on any failure during code creation

### Validation
- Code uniqueness is enforced at database level
- NFC normalization prevents Unicode-related conflicts
- Comprehensive input validation using class-validator decorators

### Audit Trail
- All operations are logged with issuer information
- Creation timestamp provides audit capabilities
- Modification history tracked through updatedAt field

## Related Endpoints
- `GET /v1/admins/referral-codes/list` - List all referral codes
- `PATCH /v1/admins/referral-codes/` - Update referral codes
- `PATCH /v1/admins/referral-codes/discard/:referralCodeUUID` - Discard codes
- `DELETE /v1/admins/referral-codes/discard/:referralCodeUUID` - Delete codes

## Security Considerations
- Admin-only access ensures proper authorization
- JWT token validation prevents unauthorized access
- Input sanitization prevents injection attacks
- Rate limiting protects against abuse

## Business Impact
This endpoint is crucial for:
- Partner acquisition campaigns
- Sales manager code distribution
- Business growth tracking
- Marketing campaign management
- User acquisition initiatives