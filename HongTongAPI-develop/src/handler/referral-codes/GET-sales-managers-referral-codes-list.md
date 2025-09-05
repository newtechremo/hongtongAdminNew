# GET /v1/sales-managers/referral-codes/list

## Overview
Retrieves referral code usage list for sales managers in the HyeonJangTong construction safety platform. This endpoint enables sales managers to monitor and track their distributed referral codes for construction company acquisition and performance measurement.

## Endpoint Details
- **Method:** `GET`
- **Path:** `/v1/sales-managers/referral-codes/list`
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
- Sales managers can only view their own referral code usage records
- Access is automatically scoped to `ownerUUID` matching the authenticated sales manager
- No cross-manager data access permitted

## Request Parameters

### Query Parameters
All parameters are optional and support flexible filtering:

| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| `count` | number | No | Number of items per page | 10 | Inherited from pagination |
| `page` | number | No | Page number (0-indexed) | 0 | Inherited from pagination |
| `isUse` | boolean | No | Filter by usage status:<br/>- `true`: Only used codes<br/>- `false`: Only unused codes<br/>- undefined: All codes | undefined | Boolean string validation |
| `keyword` | string | No | Search term for code values (partial match) | undefined | String validation |
| `category` | string | No | Filter by registration type:<br/>- `"TongPlace"`: Construction site registrations<br/>- `"Contractor"`: Individual contractor registrations | `"TongPlace"` | Must be in `['TongPlace', 'Contractor']` |

### Request Headers
```
Authorization: Bearer <jwt_access_token>
Content-Type: application/json
```

## Response Format

### Success Response (200 OK)
Returns paginated list of referral code usage records with full relationship data:

```typescript
{
  list: Array<{
    // Core registration record
    uuid: string;              // Registration record UUID
    referralCodeUUID: string;  // Associated referral code UUID
    tongPlaceUUID?: string;    // Construction site UUID (TongPlace category)
    contractorUUID?: string;   // Contractor UUID (Contractor category)
    createdAt: string;         // Registration timestamp
    updatedAt: string;         // Last modification timestamp
    deletedAt: string | null;  // Soft delete timestamp
    
    // Related referral code details
    referralCode: {
      uuid: string;            // Referral code UUID
      code: string;            // Actual referral code value
      expiredAt: string;       // Code expiration timestamp
      isDiscarded: boolean;    // Whether code is discarded
      isRegister: boolean;     // Whether code has been used
      issuerUUID: string;      // Code issuer UUID
      ownerUUID: string;       // Code owner UUID (sales manager)
      createdAt: string;       // Code creation timestamp
      updatedAt: string;       // Code modification timestamp
    };
    
    // Related entity details (conditional)
    tongPlace?: {              // Only for TongPlace category
      uuid: string;
      name: string;
      address: string;
      ownerUUID: string;
      // Additional TongPlace fields...
      owner: {
        uuid: string;
        username: string;
        // User fields...
      };
    };
    
    contractor?: {             // Only for Contractor category
      uuid: string;
      name: string;
      phone: string;
      ownerUUID: string;
      // Additional Contractor fields...
      owner: {
        uuid: string;
        username: string;
        // User fields...
      };
    };
  }>;
  totalCount: number;          // Total records matching criteria
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다",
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

### Data Access Pattern
1. **Authentication Verification**: Validates JWT token and confirms sales manager role
2. **Ownership Filtering**: Automatically scopes queries to `ownerUUID` matching authenticated user
3. **Category-Based Querying**:
   - `TongPlace`: Queries `ReferralCodeRegisterTongPlace` entities
   - `Contractor`: Queries `ReferralCodeRegisterContractor` entities
4. **Relationship Loading**: Includes full entity relationships for comprehensive data

### Query Optimization
- **Single Code Lookup**: First finds the referral code owned by the sales manager
- **Registration Filtering**: Then queries registration records for that specific code
- **Relationship Eager Loading**: Includes issuer, owner, and registered entity details
- **Pagination Support**: Implements offset-based pagination for large datasets

### Usage Status Logic
- `isUse: true`: Filters to codes that have `isRegister: true`
- `isUse: false`: Filters to codes that have `isRegister: false`
- `isUse: undefined`: Returns all codes regardless of usage status

### Search Functionality
- **Keyword Matching**: Performs partial string match on referral code values
- **Case Sensitivity**: Search is case-sensitive
- **Normalization**: Codes are normalized using NFC Unicode normalization

## Performance Considerations

### Database Optimization
- **Indexed Queries**: Leverages indexes on UUID and code fields
- **Selective Loading**: Uses specific field selection to minimize data transfer
- **Relationship Optimization**: Efficiently loads related entities in single queries

### Scalability Features
- **Pagination**: Prevents large result sets from impacting performance
- **Scoped Access**: Owner-based filtering reduces query scope
- **Connection Pooling**: Utilizes TypeORM connection pooling for concurrent requests

## Integration Patterns

### Construction Company Onboarding
This endpoint supports the complete referral-driven onboarding process:

1. **Code Distribution**: Sales managers share referral codes with prospects
2. **Usage Tracking**: Monitor which codes are being used for registrations
3. **Performance Measurement**: Analyze successful conversions by code
4. **Follow-up Management**: Identify unused codes for remarketing

### Sales Analytics Pipeline
- **Conversion Tracking**: Measure code-to-registration conversion rates
- **Performance Reporting**: Generate sales manager performance reports
- **Commission Calculation**: Support for referral-based compensation
- **Territory Management**: Track geographic distribution of successful referrals

### Audit and Compliance
- **Activity Logging**: All access is logged for audit trails
- **Data Integrity**: Maintains referential integrity across code usage
- **Compliance Reporting**: Supports regulatory reporting requirements
- **Access Control**: Ensures data privacy between sales managers

## Usage Examples

### Basic List Request
```bash
GET /v1/sales-managers/referral-codes/list
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Filtered by Usage Status
```bash
GET /v1/sales-managers/referral-codes/list?isUse=true&category=TongPlace
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Search with Pagination
```bash
GET /v1/sales-managers/referral-codes/list?keyword=SALES2024&page=1&count=20
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Contractor Category Focus
```bash
GET /v1/sales-managers/referral-codes/list?category=Contractor&isUse=false
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Security Considerations

### Data Protection
- **Access Scoping**: Automatic filtering ensures sales managers only see their own data
- **Token Validation**: Multi-layer JWT validation including signature, expiration, and database checks
- **Role Enforcement**: Strict sales manager role validation prevents privilege escalation

### Privacy Compliance
- **Data Minimization**: Only returns necessary fields for business operations
- **Audit Logging**: All access attempts are logged for security monitoring
- **Secure Transmission**: All data transmitted over HTTPS with proper headers

### Rate Limiting
- **Throttling Protection**: Guards against abuse through rate limiting
- **Resource Protection**: Prevents system overload from excessive queries
- **Fair Usage**: Ensures equitable system access across all sales managers

## Technical Notes

### Database Schema
- **Primary Entities**: `ReferralCodeEntity`, `ReferralCodeRegisterTongPlace`, `ReferralCodeRegisterContractor`
- **Relationship Mapping**: Complex many-to-many relationships through junction tables
- **Soft Deletion**: Supports paranoid deletion pattern for data recovery

### Code Architecture
- **Service Layer**: Business logic isolated in dedicated service classes
- **DTO Validation**: Strong typing and validation through class-validator
- **Error Handling**: Comprehensive error handling with standardized responses
- **Transaction Support**: Supports database transactions for consistency

### Monitoring and Observability
- **Structured Logging**: Comprehensive logging through RemoLogger
- **Performance Metrics**: Built-in performance monitoring capabilities
- **Error Tracking**: Detailed error tracking and reporting
- **Usage Analytics**: Built-in usage analytics for system optimization