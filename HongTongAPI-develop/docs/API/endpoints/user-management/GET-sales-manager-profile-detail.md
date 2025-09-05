# GET /v1/users/back-office/admins/sales-managers/{salesManagerUUID}/profiles/detail

Get detailed profile information for a specific sales manager from the back-office admin interface.

## 1. Endpoint Overview

This API allows back-office administrators to retrieve comprehensive profile details for sales managers, including their basic profile information, referral code statistics, and registration counts. The endpoint supports multi-tenant access control and provides essential data for sales performance tracking and administrative oversight.

**Primary Use Cases:**
- Back-office admin profile management
- Sales manager performance monitoring  
- Referral code usage analytics
- Administrative user oversight

## 2. HTTP Method & URL

```
GET /v1/users/back-office/admins/sales-managers/{salesManagerUUID}/profiles/detail
```

**Base URL:** `https://api.hongtong.com`  
**Full URL:** `https://api.hongtong.com/v1/users/back-office/admins/sales-managers/{salesManagerUUID}/profiles/detail`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Authorization Guard:** `JWTBackOfficeAdminGuard`  
**Bearer Token:** Required in Authorization header

**Required Permissions:**
- Back-office admin access (`isAdmin: true` in user entity)
- Valid JWT access token with admin subject
- Admin profile verification

**Token Requirements:**
- **Subject:** `ACCESS_TOKEN`
- **Issuer:** Application host URL
- **Algorithm:** RS256/HS256 (configurable)
- **Expiration:** Must be valid and not expired

**Access Control:**
- Only users with `isAdmin: true` can access this endpoint
- Token must be issued for back-office administrative access
- User must exist in the system and not be deleted

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `salesManagerUUID` | UUID v4 | Yes | The unique identifier of the sales manager to retrieve profile details for |

**Validation Rules:**
- Must be a valid UUID v4 format
- Must correspond to an existing sales manager profile
- Cannot be null or empty

### Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | String | Yes | Bearer token for authentication |
| `Content-Type` | String | No | `application/json` (default) |

### Query Parameters

None required for this endpoint.

### Request Body

No request body required for this GET endpoint.

## 5. Request/Response Examples

### Request Example

```http
GET /v1/users/back-office/admins/sales-managers/550e8400-e29b-41d4-a716-446655440000/profiles/detail HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response Example (200 OK)

```json
{
  "userProfile": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "isAdmin": false,
    "isSalesManger": true,
    "phone": "+82-10-1234-5678",
    "locale": "ko-KR",
    "email": "sales.manager@example.com",
    "address": "서울특별시 강남구 테헤란로",
    "addressDetail": "123-45 스마트타워 15층",
    "salesPartnerCompanyName": "리모 파트너스",
    "name": "김영업",
    "nationality": "한국",
    "representativeIndustry": "건설업",
    "isBlock": false,
    "userUUID": "550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-08-20T14:30:00.000Z",
    "owner": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "phone": "+82-10-1234-5678",
      "locale": "ko-KR",
      "isAdmin": true,
      "state": "ACTIVE",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-08-20T14:30:00.000Z"
    }
  },
  "referralCode": {
    "uuid": "ref-550e8400-e29b-41d4-a716-446655440000",
    "code": "SALES2024KIM",
    "ownerUUID": "550e8400-e29b-41d4-a716-446655440000",
    "isActive": true,
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-08-20T14:30:00.000Z"
  },
  "registerContractorTotalCount": 25,
  "registerTongPlaceTotalCount": 12
}
```

### Error Response Examples

#### 400 Bad Request - Invalid Sales Manager UUID
```json
{
  "statusCode": 400,
  "message": "Bad Request not found sales manager profile",
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid Token
```json
{
  "statusCode": 401,
  "message": "인증 정보가 올바르지 않습니다.",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "접근 권한이 없습니다.",
  "error": "Forbidden"
}
```

#### 404 Not Found - Sales Manager Profile Not Found
```json
{
  "statusCode": 404,
  "message": "요청하신 리소스를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

## 6. Business Logic

### Core Business Rules

1. **Sales Manager Verification**
   - Profile must exist with `isSalesManger: true`
   - Profile must not be blocked (`isBlock: false`)
   - Associated user account must be active

2. **Referral Code Integration**
   - Retrieves associated referral code if exists
   - Calculates total registration counts from referral usage
   - Returns zero counts if no referral code exists

3. **Registration Count Calculation**
   - `registerContractorTotalCount`: Total contractors registered using the referral code
   - `registerTongPlaceTotalCount`: Total construction sites registered using the referral code
   - Counts are calculated from `referral-codes-register-contractor` and `referral-codes-register-tong-place` services

4. **Data Consistency**
   - Uses database transactions to ensure data consistency
   - Validates all foreign key relationships
   - Ensures referral code ownership integrity

### Validation Logic

- **UUID Format Validation**: Sales manager UUID must be valid UUID v4
- **Profile Existence Check**: Sales manager profile must exist in admin_profile_entity table
- **Ownership Verification**: Referral code must belong to the specified sales manager
- **Permission Verification**: Requesting admin must have back-office access rights

## 7. Error Handling

### HTTP Status Codes

| Status Code | Description | Scenarios |
|-------------|-------------|-----------|
| 200 | OK | Successfully retrieved sales manager profile |
| 400 | Bad Request | Invalid UUID format, profile not found |
| 401 | Unauthorized | Invalid or expired JWT token |
| 403 | Forbidden | Insufficient admin permissions |
| 404 | Not Found | Sales manager profile does not exist |
| 408 | Request Timeout | Database query timeout |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Database error, service unavailable |
| 503 | Service Unavailable | Temporary system maintenance |

### Error Response Format

All error responses follow the standard NestJS error format:

```json
{
  "statusCode": number,
  "message": string,
  "error": string,
  "timestamp": "ISO 8601 timestamp",
  "path": "/v1/users/back-office/admins/sales-managers/{salesManagerUUID}/profiles/detail"
}
```

### Common Error Scenarios

1. **Invalid Authentication**: Expired or malformed JWT tokens
2. **Permission Denied**: Non-admin users attempting access  
3. **Profile Not Found**: UUID doesn't correspond to existing sales manager
4. **Database Connectivity**: Connection timeouts or database unavailability
5. **Service Dependencies**: Referral code service unavailable

## 8. Database Operations

### Primary Entities

1. **AdminProfileEntity**
   - Primary table for sales manager profiles
   - Joined with User entity via `userUUID` foreign key
   - Filtered by `isSalesManger: true`

2. **User Entity**
   - Provides authentication and basic user information
   - Linked via OneToOne relationship with AdminProfile
   - Validates admin permissions (`isAdmin: true`)

3. **ReferralCode Entity**
   - Optional relationship via `ownerUUID`
   - Provides referral code details and statistics

### Query Operations

```sql
-- Main profile query with user join
SELECT ap.*, u.* 
FROM admin_profile_entity ap
JOIN user u ON ap.userUUID = u.uuid
WHERE ap.userUUID = ? AND ap.isSalesManger = true;

-- Referral code lookup
SELECT * FROM referral_code 
WHERE ownerUUID = ?;

-- Registration count aggregation
SELECT COUNT(*) FROM referral_codes_register_contractor 
WHERE referralCodeUUID = ?;

SELECT COUNT(*) FROM referral_codes_register_tong_place 
WHERE referralCodeUUID = ?;
```

### Transaction Management

- **Transaction Scope**: `executeQueryWithTransaction` wrapper
- **Isolation Level**: READ_COMMITTED (default)
- **Rollback Conditions**: Any service error or validation failure
- **Timeout**: 30 seconds (configurable)

## 9. Integration Points

### Internal Service Dependencies

1. **AdminProfilesService**
   - `findOneSalesManagerProfileByUUID()`: Retrieves profile with user relation
   - Handles profile validation and data transformation

2. **ReferralCodesService**
   - `findOneByOwnerUUID()`: Locates referral code by owner
   - `getRegisterCodeCountByReferralCodeUUID()`: Calculates usage statistics

3. **ReferralCodesRegisterContractorService**
   - Provides contractor registration count via referral codes

4. **ReferralCodesRegisterTongPlaceService**
   - Provides construction site registration count via referral codes

### External Dependencies

- **Database Connection**: MySQL/TypeORM connection required
- **Redis Cache**: Session management and rate limiting
- **JWT Service**: Token validation and user authentication

### API Relationship

This endpoint is part of the back-office administrative suite:
- Related to user management APIs
- Connects with referral code management system
- Integrates with sales performance tracking

## 10. Performance Considerations

### Response Time Optimization

- **Database Indexing**: UUID fields indexed for fast lookups
- **Query Optimization**: Single transaction with joined queries
- **Connection Pooling**: Database connection reuse

### Caching Strategy

- **Profile Data**: Consider Redis caching for frequently accessed profiles
- **Registration Counts**: Cache referral code statistics with TTL
- **Cache Invalidation**: Update cache when profile or referral data changes

### Scalability Factors

- **Database Load**: Single query with joins minimizes database calls
- **Memory Usage**: Efficient data transformation without large object creation
- **Concurrent Access**: Thread-safe transaction handling

### Performance Metrics

- **Target Response Time**: < 200ms for cached data, < 500ms for database queries
- **Throughput**: Support 100+ concurrent requests per second
- **Database Queries**: Maximum 3 queries per request (profile, referral, counts)

### Resource Usage

- **Memory**: ~50KB per request (profile + referral data)
- **CPU**: Low computational overhead (mostly I/O bound)
- **Network**: ~2-5KB response payload

## 11. Security & Compliance

### Data Protection

1. **Personal Information Handling**
   - Phone numbers and email addresses are PII
   - Address information requires careful handling
   - Access logging for audit compliance

2. **Data Minimization**
   - Only returns necessary profile information
   - Excludes sensitive internal fields
   - Respects data visibility permissions

### Access Control Security

1. **Authentication Security**
   - JWT token validation with signature verification
   - Token expiration enforcement
   - Subject and issuer validation

2. **Authorization Security**
   - Role-based access control (admin only)
   - Profile ownership verification
   - Multi-layered permission checking

### Audit & Compliance

1. **Activity Logging**
   - All profile access logged with user identification
   - Timestamped audit trail for compliance
   - Failed access attempts monitored

2. **Data Retention**
   - Profile data retained per company policy
   - Automated data anonymization for deleted users
   - Compliance with local data protection regulations

### Security Headers

```http
Authorization: Bearer <jwt-token>
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
```

### Threat Mitigation

1. **OWASP Protection**
   - SQL injection prevention via parameterized queries
   - XSS protection through data sanitization
   - CSRF protection via token validation

2. **Rate Limiting**
   - API throttling to prevent abuse
   - User-specific rate limits
   - Gradual backoff for repeated violations

3. **Input Validation**
   - UUID format validation
   - Authorization header verification
   - Request size limits

---

**API Version:** v1  
**Last Updated:** 2024-08-21  
**Documentation Version:** 1.0  
**Reviewed By:** System Architecture Team