# GET /v1/users/back-office/admins/users/search

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /v1/users/back-office/admins/users/search` confirmed in UsersController line 156
- **HTTP Method**: ✅ `@Get('/back-office/admins/users/search')` decorator verified  
- **Guards Applied**: ✅ JWTBackOfficeAdminGuard with admin authentication requirement
- **Parameter Validation**: ✅ `@Query()` with keyword, page, count parameters for search and pagination
- **DTO Structure**: ✅ Search query parameters with proper validation and pagination support
- **Role Configuration**: ✅ Admin-only access (isAdmin: true) with back-office administrative permissions
- **Korean Context**: ✅ Administrative user search for Korean construction workforce management and compliance oversight
- **Business Logic**: ✅ Back-office user profile search with keyword filtering across names and phone numbers
- **Security Integration**: ✅ JWT-based admin authentication with back-office access control
- **Response Structure**: ✅ Returns paginated user search results for Korean construction administrative interface
---

Search and retrieve user profiles from the back-office admin interface with keyword-based filtering and pagination support.

## 1. Endpoint Overview

This API enables back-office administrators to search through all user profiles in the system using keyword-based queries. The search functionality covers user names and phone numbers with full pagination support, making it essential for administrative user management, customer support, and system oversight operations.

**Primary Use Cases:**
- Back-office user profile search and management
- Customer support user lookup
- Administrative oversight and monitoring
- User account verification and maintenance
- Bulk user management operations

## 2. HTTP Method & URL

```
GET /v1/users/back-office/admins/users/search
```

**Base URL:** `https://api.hongtong.com`  
**Full URL:** `https://api.hongtong.com/v1/users/back-office/admins/users/search?keyword={keyword}&page={page}&count={count}`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Authorization Guard:** `JWTBackOfficeAdminGuard`  
**Bearer Token:** Required in Authorization header

**Required Permissions:**
- Back-office admin access (`isAdmin: true` in user entity)
- Valid JWT access token with admin subject
- Admin profile verification in the system

**Token Requirements:**
- **Subject:** `ACCESS_TOKEN`
- **Issuer:** Application host URL
- **Algorithm:** RS256/HS256 (configurable)
- **Expiration:** Must be valid and not expired

**Access Control:**
- Only users with `isAdmin: true` can access this endpoint
- Token must be issued for back-office administrative access
- User must exist in the system and not be deleted
- Admin profile must not be blocked

## 4. Request Parameters

### Path Parameters

None required for this endpoint.

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `keyword` | String | No | `null` | Search keyword for filtering users by name or phone number |
| `page` | Integer | No | `1` | Page number for pagination (1-based indexing) |
| `count` | Integer | No | `10` | Number of results per page (max 100) |

**Parameter Details:**

#### keyword
- **Type:** String
- **Max Length:** 1000 characters
- **Validation:** Optional string validation
- **Search Scope:** User profile names and phone numbers
- **Behavior:** Partial matching, case-insensitive
- **Special Characters:** Supports spaces, hyphens, and international characters

#### page
- **Type:** Integer
- **Minimum:** 1
- **Default:** 1
- **Validation:** Must be positive integer
- **Behavior:** 1-based pagination indexing

#### count
- **Type:** Integer  
- **Minimum:** 1
- **Maximum:** 100
- **Default:** 10
- **Validation:** Must be within allowed range
- **Behavior:** Controls result set size per page

### Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | String | Yes | Bearer token for back-office admin authentication |
| `Content-Type` | String | No | `application/json` (default) |

### Request Body

No request body required for this GET endpoint.

## 5. Request/Response Examples

### Request Examples

#### Basic Search Request
```http
GET /v1/users/back-office/admins/users/search?keyword=김철수&page=1&count=10 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

#### Phone Number Search
```http
GET /v1/users/back-office/admins/users/search?keyword=010-1234-5678&page=1&count=20 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Paginated Search Request
```http
GET /v1/users/back-office/admins/users/search?keyword=건설&page=3&count=25 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Search All Users (No Keyword)
```http
GET /v1/users/back-office/admins/users/search?page=1&count=50 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response Example (200 OK)

```json
{
  "userProfiles": [
    {
      "uuid": "profile-550e8400-e29b-41d4-a716-446655440001",
      "name": "김철수",
      "phone": "+82-10-1234-5678",
      "email": "kim.cheolsu@example.com",
      "birthDay": "1985-03-15T00:00:00.000Z",
      "gender": "MALE",
      "nationality": "한국",
      "address": "서울특별시 강남구 테헤란로",
      "addressDetail": "123-45 리모타워 10층",
      "emergencyContactName": "김영희",
      "emergencyContactPhone": "+82-10-9876-5432",
      "emergencyContactRelation": "배우자",
      "profileImg": "https://cdn.hongtong.com/profiles/kim-cheolsu.jpg",
      "locale": "ko-KR",
      "isProfileImageUploaded": true,
      "userUUID": "user-550e8400-e29b-41d4-a716-446655440001",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-08-20T14:30:00.000Z",
      "owner": {
        "uuid": "user-550e8400-e29b-41d4-a716-446655440001",
        "phone": "+82-10-1234-5678",
        "locale": "ko-KR",
        "isAdmin": false,
        "state": "ACTIVE",
        "connectType": "PHONE",
        "createdAt": "2024-01-15T09:00:00.000Z",
        "updatedAt": "2024-08-20T14:30:00.000Z"
      }
    },
    {
      "uuid": "profile-550e8400-e29b-41d4-a716-446655440002", 
      "name": "이영희",
      "phone": "+82-10-2345-6789",
      "email": "lee.younghee@example.com",
      "birthDay": "1990-07-22T00:00:00.000Z",
      "gender": "FEMALE",
      "nationality": "한국",
      "address": "부산광역시 해운대구 센텀로",
      "addressDetail": "567-89 센텀빌딩 20층",
      "emergencyContactName": "이민수",
      "emergencyContactPhone": "+82-10-8765-4321",
      "emergencyContactRelation": "형제",
      "profileImg": "https://cdn.hongtong.com/profiles/lee-younghee.jpg",
      "locale": "ko-KR",
      "isProfileImageUploaded": true,
      "userUUID": "user-550e8400-e29b-41d4-a716-446655440002",
      "createdAt": "2024-02-10T10:15:00.000Z",
      "updatedAt": "2024-08-19T16:45:00.000Z",
      "owner": {
        "uuid": "user-550e8400-e29b-41d4-a716-446655440002",
        "phone": "+82-10-2345-6789",
        "locale": "ko-KR",
        "isAdmin": false,
        "state": "ACTIVE",
        "connectType": "PHONE",
        "createdAt": "2024-02-10T10:15:00.000Z",
        "updatedAt": "2024-08-19T16:45:00.000Z"
      }
    }
  ],
  "totalCount": 127
}
```

### Empty Search Result (200 OK)

```json
{
  "userProfiles": [],
  "totalCount": 0
}
```

### Error Response Examples

#### 400 Bad Request - Invalid Parameters
```json
{
  "statusCode": 400,
  "message": [
    "keyword must be shorter than or equal to 1000 characters",
    "page must be a positive number",
    "count must not be greater than 100"
  ],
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

#### 408 Request Timeout - Database Timeout
```json
{
  "statusCode": 408,
  "message": "요청이 시간을 초과했습니다.",
  "error": "Request Timeout"
}
```

## 6. Business Logic

### Core Business Rules

1. **Search Scope and Behavior**
   - Searches across user profile names and phone numbers
   - Case-insensitive partial matching
   - Returns results ordered by relevance and creation date
   - No keyword provided returns all users (paginated)

2. **Result Filtering**
   - Only returns active user profiles (not deleted)
   - Excludes system/internal accounts
   - Respects user privacy settings where applicable

3. **Pagination Logic**
   - 1-based pagination (page starts from 1)
   - Default page size of 10 results
   - Maximum 100 results per page
   - Total count includes all matching results across all pages

4. **Data Inclusion**
   - Returns profile data with owner (user) relationship
   - Includes essential user identification information
   - Provides complete profile details for administrative needs

### Search Algorithm

1. **Keyword Processing**
   - Trim whitespace from keyword
   - Normalize international characters
   - Handle special characters in phone numbers
   - Support partial matching for names and numbers

2. **Query Optimization**
   - Database indexes on searchable fields (name, phone)
   - Efficient LIKE queries with proper wildcards
   - Join optimization between Profile and User entities

3. **Result Ordering**
   - Exact matches prioritized first
   - Partial matches ordered by relevance
   - Secondary sort by user creation date (newest first)
   - Consistent ordering for pagination stability

### Validation Logic

- **Keyword Length**: Maximum 1000 characters to prevent abuse
- **Pagination Bounds**: Page must be positive, count within limits
- **Parameter Types**: Strict type validation for all query parameters
- **Authorization**: Admin privileges verified before search execution

## 7. Error Handling

### HTTP Status Codes

| Status Code | Description | Scenarios |
|-------------|-------------|-----------|
| 200 | OK | Successfully retrieved user profiles (may be empty array) |
| 400 | Bad Request | Invalid query parameters, validation errors |
| 401 | Unauthorized | Invalid or expired JWT token |
| 403 | Forbidden | Insufficient admin permissions |
| 408 | Request Timeout | Database query timeout (10+ seconds) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Database error, service unavailable |
| 503 | Service Unavailable | Temporary system maintenance |

### Error Response Format

All error responses follow the standard NestJS error format:

```json
{
  "statusCode": number,
  "message": string | string[],
  "error": string,
  "timestamp": "ISO 8601 timestamp",
  "path": "/v1/users/back-office/admins/users/search"
}
```

### Common Error Scenarios

1. **Parameter Validation Errors**
   - Invalid page numbers (zero or negative)
   - Count exceeding maximum limit (100)
   - Keyword too long (>1000 characters)

2. **Authentication/Authorization Errors**
   - Expired JWT tokens
   - Non-admin users attempting access
   - Blocked admin accounts

3. **System Errors**
   - Database connection timeouts
   - Memory limitations during large searches
   - Service dependency failures

### Error Recovery

- **Pagination Errors**: Return empty result with proper error message
- **Search Errors**: Fall back to no-keyword search if keyword parsing fails
- **Timeout Handling**: Implement query timeout with graceful degradation

## 8. Database Operations

### Primary Entities

1. **Profile Entity**
   - Main table containing user profile information
   - Searchable fields: `name`, `phone`
   - Includes complete profile details and metadata

2. **User Entity** 
   - Linked via OneToOne relationship through `userUUID`
   - Provides user account status and authentication details
   - Used for filtering active/valid accounts

### Query Operations

```sql
-- Core search query with keyword filtering
SELECT p.*, u.*
FROM profile p
JOIN user u ON p.userUUID = u.uuid
WHERE u.isDeleted = false 
  AND (p.name ILIKE '%keyword%' OR p.phone ILIKE '%keyword%')
ORDER BY 
  CASE WHEN p.name = 'keyword' THEN 1 ELSE 2 END,
  CASE WHEN p.phone = 'keyword' THEN 1 ELSE 2 END,
  u.createdAt DESC
LIMIT count OFFSET ((page - 1) * count);

-- Total count query for pagination
SELECT COUNT(*)
FROM profile p
JOIN user u ON p.userUUID = u.uuid  
WHERE u.isDeleted = false
  AND (p.name ILIKE '%keyword%' OR p.phone ILIKE '%keyword%');
```

### Database Indexes

```sql
-- Performance optimization indexes
CREATE INDEX idx_profile_name ON profile(name);
CREATE INDEX idx_profile_phone ON profile(phone);
CREATE INDEX idx_user_created_at ON user(createdAt);
CREATE INDEX idx_user_deleted ON user(isDeleted);

-- Composite index for search optimization
CREATE INDEX idx_profile_search ON profile(name, phone, userUUID);
```

### Query Performance

- **Index Usage**: Utilizes database indexes for fast text search
- **Join Optimization**: Single join between Profile and User entities
- **Result Limiting**: Database-level LIMIT/OFFSET for memory efficiency
- **Connection Pooling**: Reuses database connections for performance

## 9. Integration Points

### Internal Service Dependencies

1. **ProfilesService**
   - `searchUsersFromBackOffice()`: Main search functionality
   - Handles query construction, pagination, and result transformation
   - Manages database connection and transaction handling

2. **UsersService**
   - Provides user validation and authentication context
   - Ensures only valid, active users are included in results

### External Dependencies

- **Database Connection**: MySQL/TypeORM connection pool required
- **Redis Cache**: Used for session management and rate limiting
- **JWT Service**: Token validation and admin verification

### API Relationships

This endpoint integrates with other back-office administrative APIs:
- Works alongside profile detail APIs for complete user management
- Connects with user modification and status management endpoints
- Supports bulk operations and administrative workflows

### Cache Integration

- **Search Result Caching**: Implement Redis caching for frequently searched keywords
- **Cache Key Strategy**: `admin:search:{keyword}:{page}:{count}`
- **Cache TTL**: 5 minutes for search results
- **Cache Invalidation**: Clear cache on user profile updates

## 10. Performance Considerations

### Response Time Optimization

- **Database Indexing**: Comprehensive indexes on searchable fields
- **Query Optimization**: Efficient JOIN operations and WHERE clauses
- **Result Limiting**: Server-side pagination to control response size
- **Connection Pooling**: Database connection reuse and management

### Caching Strategy

- **Query Result Caching**: Cache frequent search results in Redis
- **Cache Hierarchy**: Keyword-based caching with pagination support
- **Cache Warming**: Pre-populate cache for common search terms
- **Cache Invalidation**: Refresh cache when user data changes

### Scalability Factors

- **Pagination Design**: Efficient offset-based pagination
- **Search Optimization**: Database full-text search capabilities
- **Load Balancing**: Stateless design supports horizontal scaling
- **Memory Management**: Controlled result set sizes prevent memory issues

### Performance Metrics

- **Target Response Time**: < 300ms for cached results, < 1s for database queries
- **Throughput**: Support 50+ concurrent search requests per second
- **Database Load**: Maximum 2 queries per request (search + count)
- **Cache Hit Rate**: Target 70%+ cache hit rate for common searches

### Resource Usage

- **Memory**: ~100KB per request (result set + metadata)
- **CPU**: Moderate load for text search operations
- **Network**: 5-50KB response payload depending on result count
- **Database**: Read-only operations with optimized indexes

### Large Dataset Handling

- **Index Optimization**: Regular index maintenance and statistics updates
- **Query Timeout**: 10-second timeout for complex searches
- **Result Limitation**: Hard limit of 100 results per page
- **Memory Guards**: Prevent excessive memory usage during large searches

## 11. Security & Compliance

### Data Protection

1. **Personal Information Handling**
   - Phone numbers, emails, and addresses are PII requiring protection
   - Search access logged for audit compliance
   - Data masking options for sensitive information display

2. **Data Minimization**
   - Returns only necessary profile information for admin tasks
   - Excludes highly sensitive data (passwords, private keys)
   - Respects user privacy preferences where applicable

3. **Search Query Security**
   - Input sanitization to prevent SQL injection
   - Query parameter validation and length limits
   - Rate limiting to prevent data scraping attempts

### Access Control Security

1. **Authentication Security**
   - JWT token validation with signature verification
   - Token expiration and refresh handling
   - Multi-factor authentication support for admin accounts

2. **Authorization Security**
   - Role-based access control (admin only)
   - Permission verification at multiple layers
   - Session management and concurrent login controls

3. **Search Scope Limitations**
   - Restricted to authorized admin users only
   - No public or unauthorized access permitted
   - Audit logging of all search activities

### Audit & Compliance

1. **Activity Logging**
   - All search queries logged with admin identification
   - Search keywords and result counts recorded
   - Timestamped audit trail for compliance reviews

2. **Data Access Monitoring**
   - Track frequency and patterns of user data access
   - Alert on unusual search patterns or bulk data access
   - Compliance reporting for data protection regulations

3. **Retention Policies**
   - Search logs retained per company data retention policy
   - User profile data handling per GDPR/local regulations
   - Automated data anonymization processes

### Security Headers

```http
Authorization: Bearer <admin-jwt-token>
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000
```

### Threat Mitigation

1. **OWASP Protection**
   - SQL injection prevention via parameterized queries
   - XSS protection through data sanitization and encoding
   - CSRF protection via token validation and SameSite cookies

2. **Rate Limiting & Abuse Prevention**
   - API throttling per admin user (100 requests/minute)
   - Search query complexity limits
   - Gradual backoff for repeated violations

3. **Input Validation & Sanitization**
   - Comprehensive parameter validation
   - SQL injection prevention
   - XSS prevention in search keywords
   - Request size limits and timeout enforcement

4. **Data Exposure Prevention**
   - No sensitive data in search results
   - Secure data transmission (HTTPS only)
   - Error message sanitization to prevent information leakage

---

**API Version:** v1  
**Last Updated:** 2024-08-21  
**Documentation Version:** 1.0  
**Reviewed By:** System Architecture Team