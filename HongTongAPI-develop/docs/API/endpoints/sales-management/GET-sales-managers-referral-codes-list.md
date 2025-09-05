# GET /v1/sales-managers/referral-codes/list

## Overview
Retrieve referral code usage tracking list for sales manager oversight and business development monitoring. This critical sales management endpoint provides comprehensive visibility into referral code utilization across contractor and construction site registrations. Essential for commission tracking, partnership performance analysis, and sales territory management across the 625,000+ worker construction industry platform.

## Authentication
- **Required**: Yes
- **Type**: JWT Bearer Token  
- **Guard**: `JWTSalesManagerGuard` + `HealthStatusCheckGuard`
- **Scope**: Sales Manager users only (role-based access control)
- **Access Level**: Sales manager owns only their issued referral codes

## Request

### HTTP Method
```
GET /v1/sales-managers/referral-codes/list
```

### Headers
```
Authorization: Bearer <sales_manager_jwt_token>
```

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number for pagination |
| `count` | number | No | 20 | Number of items per page |
| `isUse` | boolean | No | - | Filter by usage status (true = used codes, false = unused codes) |
| `keyword` | string | No | - | Search by referral code string (partial matching) |
| `category` | string | No | 'TongPlace' | Registration type filter ('TongPlace' or 'Contractor') |

#### Query Parameter Details

**Pagination Parameters:**
- `page`: Page number starting from 1 (standard pagination)
- `count`: Items per page (default 20, consistent with platform standards)

**Filter Parameters:**
- `isUse`: 
  - `true`: Show only codes that have been used for registrations
  - `false`: Show only unused/available codes
  - Omitted: Show all codes regardless of usage status
- `keyword`: 
  - Search term for referral code matching (case-sensitive)
  - Empty string or omitted: Return all codes (subject to other filters)
  - Supports partial matching for flexible code discovery
- `category`:
  - `'TongPlace'`: Focus on construction site registrations (default)
  - `'Contractor'`: Focus on contractor company registrations
  - Determines the type of business registration tracking

### URL Examples
```
GET /v1/sales-managers/referral-codes/list
GET /v1/sales-managers/referral-codes/list?page=2&count=30
GET /v1/sales-managers/referral-codes/list?isUse=true&category=TongPlace
GET /v1/sales-managers/referral-codes/list?keyword=SEOUL&category=Contractor
GET /v1/sales-managers/referral-codes/list?isUse=false&keyword=Q4&page=1&count=25
```

## Response

### Success Response (200 OK)

#### TongPlace Category Response
```json
{
  "list": [
    {
      "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440010",
      "createdAt": "2024-07-15T14:30:00.000Z",
      "updatedAt": "2024-07-15T14:30:00.000Z",
      "deletedAt": null,
      "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440011",
      "referralCode": {
        "uuid": "550e8400-e29b-41d4-a716-446655440010",
        "code": "SEOUL_CONSTRUCTION_Q3",
        "isDiscarded": false,
        "isRegister": true,
        "expiredAt": "2024-12-31T23:59:59.000Z",
        "createdAt": "2024-06-01T09:00:00.000Z",
        "updatedAt": "2024-07-15T14:30:00.000Z",
        "deletedAt": null,
        "issuerUUID": "550e8400-e29b-41d4-a716-446655440012",
        "ownerUUID": "550e8400-e29b-41d4-a716-446655440013",
        "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440011",
        "contractorUUID": null
      },
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440011",
        "name": "Seoul Metropolitan Tower Project",
        "address": "456 Gangnam-gu, Seoul, South Korea",
        "description": "42-story mixed-use high-rise development",
        "status": "ACTIVE",
        "businessNumber": "110-81-12345",
        "representativeName": "Park Construction CEO",
        "phone": "+82-2-3456-7890",
        "email": "project@seoul-metro.com",
        "createdAt": "2024-07-15T14:30:00.000Z",
        "updatedAt": "2024-08-20T11:15:00.000Z"
      }
    },
    {
      "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440014",
      "createdAt": "2024-08-01T10:15:00.000Z",
      "updatedAt": "2024-08-01T10:15:00.000Z",
      "deletedAt": null,
      "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440015",
      "referralCode": {
        "uuid": "550e8400-e29b-41d4-a716-446655440014",
        "code": "BUSAN_INFRASTRUCTURE_2024",
        "isDiscarded": false,
        "isRegister": true,
        "expiredAt": "2025-01-31T23:59:59.000Z",
        "createdAt": "2024-07-20T13:45:00.000Z",
        "updatedAt": "2024-08-01T10:15:00.000Z",
        "deletedAt": null,
        "issuerUUID": "550e8400-e29b-41d4-a716-446655440012",
        "ownerUUID": "550e8400-e29b-41d4-a716-446655440013",
        "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440015",
        "contractorUUID": null
      },
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440015",
        "name": "Busan Port Infrastructure Expansion",
        "address": "789 Jung-gu, Busan, South Korea",
        "description": "Major port infrastructure modernization project",
        "status": "ACTIVE",
        "businessNumber": "605-81-67890",
        "representativeName": "Kim Infrastructure Manager",
        "phone": "+82-51-2345-6789",
        "email": "ops@busan-port.co.kr",
        "createdAt": "2024-08-01T10:15:00.000Z",
        "updatedAt": "2024-08-25T16:20:00.000Z"
      }
    }
  ],
  "totalCount": 47
}
```

#### Contractor Category Response
```json
{
  "list": [
    {
      "referralCodeUUID": "550e8400-e29b-41d4-a716-446655440020",
      "createdAt": "2024-07-10T11:20:00.000Z",
      "updatedAt": "2024-07-10T11:20:00.000Z",
      "deletedAt": null,
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440021",
      "referralCode": {
        "uuid": "550e8400-e29b-41d4-a716-446655440020",
        "code": "PARTNER_CONTRACTOR_SUMMER",
        "isDiscarded": false,
        "isRegister": true,
        "expiredAt": "2024-09-30T23:59:59.000Z",
        "createdAt": "2024-06-15T08:30:00.000Z",
        "updatedAt": "2024-07-10T11:20:00.000Z",
        "deletedAt": null,
        "issuerUUID": "550e8400-e29b-41d4-a716-446655440012",
        "ownerUUID": "550e8400-e29b-41d4-a716-446655440013",
        "tongPlaceUUID": null,
        "contractorUUID": "550e8400-e29b-41d4-a716-446655440021"
      },
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440021",
        "companyName": "Elite Construction Partners Ltd.",
        "businessNumber": "123-45-67890",
        "representativeName": "Lee Business Development",
        "phone": "+82-2-4567-8901",
        "email": "partnerships@elite-construction.com",
        "address": "123 Seocho-gu, Seoul, South Korea",
        "description": "Specialized commercial construction services",
        "status": "ACTIVE",
        "createdAt": "2024-07-10T11:20:00.000Z",
        "updatedAt": "2024-08-18T09:45:00.000Z"
      }
    }
  ],
  "totalCount": 23
}
```

### Response Schema

#### Root Object
| Field | Type | Description |
|-------|------|-------------|
| `list` | array | Array of referral code usage records with relationship data |
| `totalCount` | number | Total number of referral code usage records matching the filter criteria |

#### TongPlace Registration Record Object
| Field | Type | Description |
|-------|------|-------------|
| `referralCodeUUID` | string | UUID of the referral code used |
| `createdAt` | string (ISO 8601) | Registration timestamp |
| `updatedAt` | string (ISO 8601) | Last modification timestamp |
| `deletedAt` | string/null | Deletion timestamp (null if not deleted) |
| `tongPlaceUUID` | string | UUID of the registered construction site |
| `referralCode` | object | Complete referral code information |
| `tongPlace` | object | Complete construction site details |

#### Contractor Registration Record Object
| Field | Type | Description |
|-------|------|-------------|
| `referralCodeUUID` | string | UUID of the referral code used |
| `createdAt` | string (ISO 8601) | Registration timestamp |
| `updatedAt` | string (ISO 8601) | Last modification timestamp |
| `deletedAt` | string/null | Deletion timestamp (null if not deleted) |
| `contractorUUID` | string | UUID of the registered contractor |
| `referralCode` | object | Complete referral code information |
| `contractor` | object | Complete contractor company details |

#### Referral Code Object
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Unique identifier for the referral code |
| `code` | string | The referral code string (2-768 characters) |
| `isDiscarded` | boolean | Whether the code is discarded (unusable) |
| `isRegister` | boolean | Whether the code has been used for registration |
| `expiredAt` | string (ISO 8601) | Code expiration timestamp |
| `createdAt` | string (ISO 8601) | Code creation timestamp |
| `updatedAt` | string (ISO 8601) | Last modification timestamp |
| `deletedAt` | string/null | Deletion timestamp (null if not deleted) |
| `issuerUUID` | string | UUID of the admin who issued the code |
| `ownerUUID` | string | UUID of the sales manager who owns the code |
| `tongPlaceUUID` | string/null | Associated workplace UUID (if category is TongPlace) |
| `contractorUUID` | string/null | Associated contractor UUID (if category is Contractor) |

#### TongPlace Object
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Construction site unique identifier |
| `name` | string | Construction site name |
| `address` | string | Construction site address |
| `description` | string | Project description |
| `status` | string | Project status (ACTIVE, INACTIVE, etc.) |
| `businessNumber` | string | Business registration number |
| `representativeName` | string | Project representative name |
| `phone` | string | Contact phone number |
| `email` | string | Contact email address |
| `createdAt` | string (ISO 8601) | Registration timestamp |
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
| `address` | string | Company address |
| `description` | string | Company description |
| `status` | string | Contractor status (ACTIVE, INACTIVE, etc.) |
| `createdAt` | string (ISO 8601) | Registration timestamp |
| `updatedAt` | string (ISO 8601) | Last update timestamp |

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid query parameters or request format",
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

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions - sales manager access required",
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
  "message": "Rate limit exceeded - too many requests",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred",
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

### Access Control & Ownership Validation
- **Sales Manager Authentication**: JWT token validation with `USER_TYPE.SALES_MANAGER` role verification
- **Ownership Boundary**: Sales managers can only view referral codes where `ownerUUID` matches their user UUID
- **Health Status Check**: System availability verification before processing requests
- **Request Validation**: Input sanitization and parameter validation

### Multi-Category Business Registration Tracking
- **TongPlace Category**: Tracks construction site registrations using referral codes
  - Focus on large-scale construction projects
  - Multi-organizational workplace creation
  - Infrastructure development partnerships
- **Contractor Category**: Tracks contractor company registrations
  - Individual contractor business partnerships
  - Service provider onboarding
  - Supplier network expansion

### Advanced Filtering Logic
- **Usage Filter (`isUse`)**:
  - `true`: Codes where `isRegister = true` (successful registrations only)
  - `false`: Codes where `isRegister = false` (unused codes available for promotion)
  - Omitted: All codes regardless of registration status
- **Keyword Search**:
  - Partial matching on referral code strings
  - Case-sensitive search for precise code identification
  - Empty or omitted keyword returns all codes
- **Category Filtering**:
  - Determines the business registration type focus
  - Affects the returned data structure and relationships

### Performance & Pagination
- **Standard Pagination**: Page-based navigation with configurable count
- **Default Page Size**: 20 items (optimized for mobile and desktop interfaces)
- **Total Count**: Accurate count for pagination UI implementation
- **Query Optimization**: Database queries optimized for referral code relationships

### Service Integration
- **ReferralCodesRegisterContractorService**: Handles contractor registration data
- **ReferralCodesRegisterTongPlaceService**: Manages construction site registration data
- **Multi-Database Operations**: Coordinates between MySQL (primary) and MongoDB (documents)

## Usage Examples

### Get All TongPlace Registrations
```bash
curl -X GET "https://api.example.com/v1/sales-managers/referral-codes/list?category=TongPlace" \
  -H "Authorization: Bearer your-sales-manager-jwt-token"
```

### Get All Contractor Registrations
```bash
curl -X GET "https://api.example.com/v1/sales-managers/referral-codes/list?category=Contractor" \
  -H "Authorization: Bearer your-sales-manager-jwt-token"
```

### Get Used Codes Only for Commission Tracking
```bash
curl -X GET "https://api.example.com/v1/sales-managers/referral-codes/list?isUse=true&category=TongPlace" \
  -H "Authorization: Bearer your-sales-manager-jwt-token"
```

### Search by Code Keyword for Campaign Analysis
```bash
curl -X GET "https://api.example.com/v1/sales-managers/referral-codes/list?keyword=SEOUL&category=TongPlace" \
  -H "Authorization: Bearer your-sales-manager-jwt-token"
```

### Paginated Request for Large Datasets
```bash
curl -X GET "https://api.example.com/v1/sales-managers/referral-codes/list?page=3&count=25&category=Contractor" \
  -H "Authorization: Bearer your-sales-manager-jwt-token"
```

### Complex Filter for Performance Analysis
```bash
curl -X GET "https://api.example.com/v1/sales-managers/referral-codes/list?isUse=true&keyword=Q4&category=TongPlace&page=1&count=30" \
  -H "Authorization: Bearer your-sales-manager-jwt-token"
```

## Implementation Notes

### Database Architecture
- **Primary Database**: MySQL for core referral code and registration data
- **Document Database**: MongoDB for extended metadata and analytics
- **Transaction Management**: ACID compliance for registration tracking
- **Relationship Loading**: Optimized joins for comprehensive data retrieval

### Security Implementation
- **JWT Token Verification**: Sales manager role validation
- **Ownership Validation**: Ensures sales managers only access their codes
- **Health Status Monitoring**: System availability checks
- **Rate Limiting**: Prevents abuse and ensures system stability

### Performance Optimization
- **Indexed Queries**: Optimized database queries with proper indexing
- **Lazy Loading**: Efficient relationship loading strategies
- **Connection Pooling**: Database connection optimization
- **Caching Strategy**: Redis-based caching for frequently accessed data

### Multi-Service Coordination
- **Service Orchestration**: Coordinates multiple service layers
- **Error Handling**: Comprehensive error handling and logging
- **Monitoring Integration**: Performance and business metrics tracking

## Business Use Cases

### Sales Performance Management
- **Commission Tracking**: Monitor referral code usage for commission calculations
- **Territory Management**: Track regional performance by code usage patterns
- **Partnership Development**: Identify successful referral code campaigns
- **Goal Achievement**: Monitor progress against sales targets

### Business Development Analytics
- **Registration Conversion**: Track referral code to registration conversion rates
- **Market Penetration**: Analyze geographic distribution of successful referrals
- **Partner Engagement**: Monitor contractor vs. construction site registration patterns
- **Campaign Effectiveness**: Evaluate marketing campaign success through code usage

### Construction Industry Insights
- **Project Pipeline**: Track upcoming construction projects through site registrations
- **Contractor Network**: Monitor contractor partnership development
- **Market Expansion**: Identify growth opportunities through referral patterns
- **Industry Trends**: Analyze construction industry partnership trends

### Administrative Functions
- **Code Lifecycle Management**: Track active vs. expired referral codes
- **Usage Monitoring**: Monitor referral code utilization rates
- **Partnership Oversight**: Supervise business partnership development
- **Audit Trail**: Maintain comprehensive records for compliance

## Related Endpoints
- `PATCH /v1/sales-managers/referral-codes` - Update sales manager referral codes
- `GET /v1/admins/referral-codes/list` - Admin view of all referral codes
- `POST /v1/admins/referral-codes` - Issue new referral codes
- `POST /v1/tong-places/register-initialization-tong-places` - TongPlace registration with referral codes
- `POST /v1/contractors/register-initialization-contractors` - Contractor registration with referral codes

## Security Considerations
- **Role-Based Access Control**: Sales manager specific authentication
- **Ownership Validation**: Strict boundary enforcement for data access
- **JWT Token Security**: Secure token validation and expiration handling
- **Data Privacy**: Sensitive business information protection
- **Audit Logging**: Comprehensive access and modification logging
- **Rate Limiting**: Protection against data scraping and abuse

## Business Impact
This endpoint enables critical sales management capabilities:
- **Revenue Tracking**: Direct correlation between referral codes and business revenue
- **Partnership Management**: Comprehensive oversight of business partnerships
- **Performance Analytics**: Data-driven sales performance evaluation
- **Market Expansion**: Strategic expansion through referral partnerships
- **Compliance Management**: Regulatory compliance through detailed audit trails
- **Business Intelligence**: Strategic decision-making through referral analytics

## Construction Industry Context
Supporting the 625,000+ construction worker ecosystem:
- **Project Scaling**: Facilitates large-scale construction project onboarding
- **Contractor Networks**: Enables contractor partnership expansion
- **Regional Growth**: Supports geographic market expansion
- **Industry Standards**: Maintains construction industry compliance requirements
- **Safety Integration**: Connects with safety management and compliance systems