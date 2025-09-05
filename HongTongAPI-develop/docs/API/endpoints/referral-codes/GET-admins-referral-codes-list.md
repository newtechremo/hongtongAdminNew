# GET /v1/admins/referral-codes/list

## Overview
Retrieve a comprehensive list of all referral codes in the system. This admin-only endpoint provides complete visibility into referral code management, including usage statistics, expiration status, and associated relationships. Essential for monitoring business growth campaigns and partner acquisition initiatives.

## Authentication
- **Required**: Yes
- **Type**: JWT Bearer Token  
- **Guard**: `JWTBackOfficeAdminGuard`
- **Scope**: Admin users only (super admin access for all codes)

## Request

### HTTP Method
```
GET /v1/admins/referral-codes/list
```

### Headers
```
Authorization: Bearer <jwt_token>
```

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number for pagination |
| `limit` | number | No | 10 | Number of items per page |
| `isUse` | boolean | No | - | Filter by usage status (true = used, false = unused) |
| `keyword` | string | No | - | Search by referral code string |

#### Query Parameter Details

**Pagination Parameters:**
- `page`: Page number starting from 1
- `limit`: Items per page (standard pagination)

**Filter Parameters:**
- `isUse`: 
  - `true`: Show only codes that have been used for registration
  - `false`: Show only unused codes
  - Omitted: Show all codes regardless of usage status
- `keyword`: 
  - Search term for referral code matching
  - Empty string or omitted: Return all codes (subject to other filters)

### URL Examples
```
GET /v1/admins/referral-codes/list
GET /v1/admins/referral-codes/list?page=2&limit=20
GET /v1/admins/referral-codes/list?isUse=true
GET /v1/admins/referral-codes/list?keyword=SALES
GET /v1/admins/referral-codes/list?isUse=false&keyword=PROMO&page=1&limit=5
```

## Response

### Success Response (200 OK)
```json
{
  "list": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440003",
      "code": "SALES2024Q1",
      "isDiscarded": false,
      "isRegister": true,
      "expiredAt": "2024-12-31T23:59:59.000Z",
      "createdAt": "2024-07-22T10:30:00.000Z",
      "updatedAt": "2024-08-15T14:20:00.000Z",
      "deletedAt": null,
      "issuerUUID": "550e8400-e29b-41d4-a716-446655440004",
      "ownerUUID": "550e8400-e29b-41d4-a716-446655440000",
      "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
      "contractorUUID": null,
      "issuer": {
        "uuid": "550e8400-e29b-41d4-a716-446655440004",
        "email": "admin@company.com",
        "firstName": "John",
        "lastName": "Admin",
        "phone": "+82-10-1234-5678",
        "isEmailVerified": true,
        "isPhoneVerified": true,
        "role": "ADMIN",
        "createdAt": "2024-01-15T09:00:00.000Z",
        "updatedAt": "2024-07-20T16:30:00.000Z"
      },
      "owner": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "email": "sales@partner.com",
        "firstName": "Jane",
        "lastName": "Sales",
        "phone": "+82-10-9876-5432",
        "isEmailVerified": true,
        "isPhoneVerified": true,
        "role": "SALES_MANAGER",
        "createdAt": "2024-02-01T11:00:00.000Z",
        "updatedAt": "2024-08-10T13:45:00.000Z"
      },
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "name": "Seoul Construction Site A",
        "address": "123 Gangnam-gu, Seoul",
        "description": "High-rise residential building project",
        "status": "ACTIVE",
        "createdAt": "2024-03-01T08:00:00.000Z",
        "updatedAt": "2024-08-15T10:30:00.000Z"
      },
      "contractor": null
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440005",
      "code": "CONTRACTOR_PROMO",
      "isDiscarded": false,
      "isRegister": false,
      "expiredAt": "2024-09-30T23:59:59.000Z",
      "createdAt": "2024-08-01T15:00:00.000Z",
      "updatedAt": "2024-08-01T15:00:00.000Z",
      "deletedAt": null,
      "issuerUUID": "550e8400-e29b-41d4-a716-446655440004",
      "ownerUUID": null,
      "tongPlaceUUID": null,
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440006",
      "issuer": {
        "uuid": "550e8400-e29b-41d4-a716-446655440004",
        "email": "admin@company.com",
        "firstName": "John",
        "lastName": "Admin",
        "phone": "+82-10-1234-5678",
        "isEmailVerified": true,
        "isPhoneVerified": true,
        "role": "ADMIN",
        "createdAt": "2024-01-15T09:00:00.000Z",
        "updatedAt": "2024-07-20T16:30:00.000Z"
      },
      "owner": null,
      "tongPlace": null,
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440006",
        "companyName": "ABC Construction Co.",
        "businessNumber": "123-45-67890",
        "representativeName": "Kim Manager",
        "phone": "+82-2-1234-5678",
        "email": "contact@abc-construction.com",
        "status": "ACTIVE",
        "createdAt": "2024-06-15T09:30:00.000Z",
        "updatedAt": "2024-08-10T11:20:00.000Z"
      }
    }
  ],
  "totalCount": 25
}
```

### Response Schema

#### Root Object
| Field | Type | Description |
|-------|------|-------------|
| `list` | array | Array of referral code objects with full relationship data |
| `totalCount` | number | Total number of referral codes matching the filter criteria |

#### Referral Code Object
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
| `issuer` | object | Full issuer (admin) profile information |
| `owner` | object/null | Full owner (sales manager) profile information |
| `tongPlace` | object/null | Full workplace information |
| `contractor` | object/null | Full contractor information |

#### User Profile Object (Issuer/Owner)
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | User unique identifier |
| `email` | string | User email address |
| `firstName` | string | User first name |
| `lastName` | string | User last name |
| `phone` | string | User phone number |
| `isEmailVerified` | boolean | Email verification status |
| `isPhoneVerified` | boolean | Phone verification status |
| `role` | string | User role (ADMIN, SALES_MANAGER, etc.) |
| `createdAt` | string (ISO 8601) | User registration timestamp |
| `updatedAt` | string (ISO 8601) | Last profile update timestamp |

#### TongPlace Object
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Workplace unique identifier |
| `name` | string | Workplace name |
| `address` | string | Workplace address |
| `description` | string | Workplace description |
| `status` | string | Workplace status |
| `createdAt` | string (ISO 8601) | Creation timestamp |
| `updatedAt` | string (ISO 8601) | Last update timestamp |

#### Contractor Object
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Contractor unique identifier |
| `companyName` | string | Company name |
| `businessNumber` | string | Business registration number |
| `representativeName` | string | Representative name |
| `phone` | string | Company phone number |
| `email` | string | Company email address |
| `status` | string | Contractor status |
| `createdAt` | string (ISO 8601) | Registration timestamp |
| `updatedAt` | string (ISO 8601) | Last update timestamp |

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid query parameters",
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

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request timeout",
  "error": "Request Timeout"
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

### Access Control
- **Super Admin**: Can view all referral codes in the system
- Returns complete relationship data for comprehensive analysis
- Includes full user profiles for issuer and owner relationships

### Filtering Logic
- **Usage Filter (`isUse`)**:
  - `true`: Codes where `isRegister = true`
  - `false`: Codes where `isRegister = false`
  - Omitted: All codes regardless of registration status

- **Keyword Search**:
  - Performs partial matching on referral code strings
  - Case-sensitive search
  - Empty or omitted keyword returns all codes

### Pagination
- Standard pagination with page and limit parameters
- Default page size is typically 10 items
- `totalCount` provides total number of matching records
- Page numbers start from 1

### Data Enrichment
Each referral code includes complete relationship data:
- **Issuer**: Full admin profile who created the code
- **Owner**: Full sales manager profile (if assigned)
- **TongPlace**: Complete workplace details (if associated)
- **Contractor**: Full contractor information (if associated)

### Status Indicators
- **isDiscarded**: Code availability status
- **isRegister**: Usage tracking
- **expiredAt**: Expiration management
- **deletedAt**: Soft deletion tracking

## Usage Examples

### Get All Referral Codes
```bash
curl -X GET "https://api.example.com/v1/admins/referral-codes/list" \
  -H "Authorization: Bearer your-jwt-token"
```

### Get Used Codes Only
```bash
curl -X GET "https://api.example.com/v1/admins/referral-codes/list?isUse=true" \
  -H "Authorization: Bearer your-jwt-token"
```

### Search by Keyword
```bash
curl -X GET "https://api.example.com/v1/admins/referral-codes/list?keyword=SALES" \
  -H "Authorization: Bearer your-jwt-token"
```

### Paginated Request
```bash
curl -X GET "https://api.example.com/v1/admins/referral-codes/list?page=2&limit=15" \
  -H "Authorization: Bearer your-jwt-token"
```

### Complex Filter
```bash
curl -X GET "https://api.example.com/v1/admins/referral-codes/list?isUse=false&keyword=PROMO&page=1&limit=20" \
  -H "Authorization: Bearer your-jwt-token"
```

## Implementation Notes

### Performance Considerations
- Uses optimized database queries with proper indexing
- Includes pagination to handle large datasets efficiently
- Full relationship loading via joins for complete data

### Relationship Loading
- Eager loading of related entities (issuer, owner, tongPlace, contractor)
- Null handling for optional relationships
- Complete profile information for analysis

### Query Optimization
- Indexed searches on code field for keyword filtering
- Boolean indexing on isRegister for usage filtering
- Efficient join operations for relationship data

## Data Analysis Use Cases

### Business Intelligence
- Track referral code effectiveness
- Monitor sales manager performance
- Analyze partner acquisition patterns
- Campaign success metrics

### Administrative Functions
- Code lifecycle management
- Expiration monitoring
- Usage tracking
- Partner relationship oversight

### Marketing Insights
- Code utilization rates
- Campaign performance analysis
- Partner engagement metrics
- Growth tracking initiatives

## Related Endpoints
- `POST /v1/admins/referral-codes/` - Issue new referral codes
- `PATCH /v1/admins/referral-codes/` - Update referral codes
- `PATCH /v1/admins/referral-codes/discard/:referralCodeUUID` - Discard codes
- `PATCH /v1/admins/referral-codes/activate/:referralCodeUUID` - Activate codes
- `DELETE /v1/admins/referral-codes/discard/:referralCodeUUID` - Delete codes

## Security Considerations
- Admin-only access with proper JWT validation
- Complete audit trail through relationship data
- Secure handling of sensitive partner information
- Rate limiting prevents data scraping

## Business Impact
This endpoint enables:
- Comprehensive referral code management
- Partner performance monitoring
- Campaign effectiveness analysis
- Business growth tracking
- Administrative oversight
- Marketing campaign optimization