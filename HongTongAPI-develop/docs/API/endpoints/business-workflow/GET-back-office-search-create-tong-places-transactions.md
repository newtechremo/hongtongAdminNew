# GET /v1/create-tong-places-transaction/back-office/search

## 1. Endpoint Overview

**Business Transaction Search and Management for Back-Office Administrators**

This endpoint provides comprehensive search and management capabilities for construction site creation transactions specifically designed for back-office administrators. It enables administrators to monitor, review, and manage all construction site creation requests submitted across the platform, providing essential oversight for business workflow operations.

The endpoint supports advanced filtering by contractor organization, approval states, and administrative permissions, making it a critical component of the approval workflow management system.

## 2. HTTP Method & URL

**GET** `/v1/create-tong-places-transaction/back-office/search`

**Base URL**: `https://api.hyeonjang-tong.com`  
**Full URL**: `https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/back-office/search`

## 3. Authentication & Authorization

### Required Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Guards
- **Primary Guard**: `JWTBackOfficeAdminGuard`
  - Validates JWT token for back-office administrator authentication
  - Ensures user has administrative privileges
  - Token must contain valid back-office admin credentials

### Authorization Requirements
- **Role**: Back-Office Administrator only
- **Permission Level**: Administrative access to all construction site transactions
- **Special Validation**: `isAdmin` query parameter must be `true`
- **Access Control**: Cross-organizational visibility for administrative oversight

### Security Features
- JWT token validation with back-office specific claims
- Admin-only access restriction
- Request throttling protection
- Audit trail logging for administrative actions

## 4. Request Parameters

### Query Parameters

| Parameter | Type | Required | Default | Validation | Description |
|-----------|------|----------|---------|------------|-------------|
| `page` | number | No | 0 | ≥ 0 | Page number for pagination (0-based indexing) |
| `count` | number | No | 50 | 1-100 | Number of items per page |
| `contractorUUID` | string | No | - | UUID v4 | Filter by specific contractor organization |
| `isAdmin` | boolean | **Yes** | - | Must be `true` | Administrative access flag (required for back-office) |
| `state` | array[enum] | No | All states | PERMISSION_STATE | Filter by approval states |

### Permission States (state parameter)
| State | Value | Description | Sorting Priority |
|-------|-------|-------------|------------------|
| REQUESTED | `REQUESTED` | Pending admin review | 0 (highest priority) |
| ALLOWED | `ALLOWED` | Approved by admin | 1 |
| DISALLOWED | `DISALLOWED` | Rejected by admin | 2 |

### Query Parameter Examples
```http
# Basic administrative search
GET /v1/create-tong-places-transaction/back-office/search?isAdmin=true

# Filter by specific contractor
GET /v1/create-tong-places-transaction/back-office/search?isAdmin=true&contractorUUID=123e4567-e89b-12d3-a456-426614174000

# Filter by approval states (multiple states)
GET /v1/create-tong-places-transaction/back-office/search?isAdmin=true&state=REQUESTED&state=ALLOWED

# Pagination with filtering
GET /v1/create-tong-places-transaction/back-office/search?isAdmin=true&page=1&count=25&state=REQUESTED
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/create-tong-places-transaction/back-office/search?isAdmin=true&contractorUUID=123e4567-e89b-12d3-a456-426614174000&state=REQUESTED&page=0&count=20 HTTP/1.1
Host: api.hyeonjang-tong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response Example (200 OK)
```json
{
  "createTongPlaceTransactions": [
    {
      "uuid": "987e6543-e21b-12d3-a456-426614174000",
      "allowState": "REQUESTED",
      "allowStateSorting": 0,
      "createParams": {
        "name": "Seoul Construction Site Alpha",
        "address": "123 Construction Ave, Seoul, South Korea",
        "description": "High-rise residential development project",
        "constructionStartDate": "2024-01-15T00:00:00.000Z",
        "constructionEndDate": "2025-06-30T00:00:00.000Z",
        "businessRegisterNumber": "123-45-67890",
        "referralCode": "PARTNER2024"
      },
      "allowedAt": null,
      "deniedAt": null,
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "requesterUUID": "456e7890-e12b-34d5-a678-426614174111",
      "reviewerUUID": null,
      "createdAt": "2024-01-08T10:30:00.000Z",
      "updatedAt": "2024-01-08T10:30:00.000Z",
      "requesterProfile": {
        "uuid": "456e7890-e12b-34d5-a678-426614174111",
        "name": "Kim Ji-hoon",
        "email": "kim.jihoon@contractor-alpha.co.kr",
        "phoneNumber": "+82-10-1234-5678",
        "profileImg": "https://s3.amazonaws.com/private-bucket/profiles/456e7890.jpg",
        "position": "Project Manager",
        "department": "Construction Operations"
      }
    },
    {
      "uuid": "876e5432-e10b-11d2-a345-426614173999",
      "allowState": "ALLOWED",
      "allowStateSorting": 1,
      "createParams": {
        "name": "Busan Industrial Complex Beta",
        "address": "456 Industrial Blvd, Busan, South Korea",
        "description": "Manufacturing facility construction",
        "constructionStartDate": "2024-02-01T00:00:00.000Z",
        "constructionEndDate": "2024-12-15T00:00:00.000Z",
        "businessRegisterNumber": "234-56-78901"
      },
      "allowedAt": "2024-01-10T14:22:30.000Z",
      "deniedAt": null,
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "requesterUUID": "567e8901-e23b-45d6-a789-426614174222",
      "reviewerUUID": "admin-uuid-789e0123-e45b-67d8-a901-426614174333",
      "createdAt": "2024-01-05T08:15:00.000Z",
      "updatedAt": "2024-01-10T14:22:30.000Z",
      "requesterProfile": {
        "uuid": "567e8901-e23b-45d6-a789-426614174222",
        "name": "Park Min-jung",
        "email": "park.minjung@contractor-alpha.co.kr",
        "phoneNumber": "+82-10-2345-6789",
        "profileImg": "https://s3.amazonaws.com/private-bucket/profiles/567e8901.jpg",
        "position": "Senior Engineer",
        "department": "Industrial Projects"
      }
    }
  ],
  "count": 47
}
```

### Error Response Examples

#### 403 Forbidden - Missing Admin Permission
```json
{
  "statusCode": 403,
  "message": "Forbidden resource access. Administrative privileges required.",
  "error": "Forbidden",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/back-office/search"
}
```

#### 401 Unauthorized - Invalid Token
```json
{
  "statusCode": 401,
  "message": "Invalid or expired authentication token",
  "error": "Unauthorized",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/back-office/search"
}
```

## 6. Business Logic

### Core Workflow Process
1. **Administrative Authentication**: Validates back-office admin credentials and permissions
2. **Multi-Contractor Search**: Executes search across all contractor organizations
3. **State-Based Filtering**: Applies approval state filters with priority sorting
4. **Profile Enrichment**: Loads requester profile information for each transaction
5. **Pagination Processing**: Implements efficient pagination with configurable page sizes
6. **Response Assembly**: Constructs comprehensive response with transaction and profile data

### Key Business Rules

#### Administrative Oversight
- **Cross-Organizational Access**: Administrators can view transactions from all contractors
- **Complete Transaction History**: Access to all approval states and timeline information
- **Audit Trail Visibility**: Full visibility into reviewer actions and timestamps

#### Data Enrichment Process
- **Profile Loading**: Automatically loads requester profile information
- **Sensitive Data Removal**: Removes `owner` field from profiles for security
- **Batch Processing**: Optimizes profile loading through parallel requests

#### Sorting and Filtering Logic
- **Default Sorting**: `updatedAt DESC, allowStateSorting ASC`
- **State Priority**: REQUESTED (0) > ALLOWED (1) > DISALLOWED (2)
- **Multi-State Filtering**: Supports array-based state filtering
- **Contractor Scoping**: Optional contractor-specific filtering

### Transaction State Management
- **REQUESTED**: New submissions requiring administrative review
- **ALLOWED**: Approved transactions that will trigger construction site creation
- **DISALLOWED**: Rejected transactions with documented reasoning

## 7. Error Handling

### HTTP Status Codes

| Status Code | Scenario | Description | Action Required |
|-------------|----------|-------------|-----------------|
| 200 | Success | Transaction list retrieved successfully | Continue with data processing |
| 400 | Bad Request | Invalid query parameters or missing required fields | Validate request parameters |
| 401 | Unauthorized | Invalid or expired JWT token | Refresh authentication token |
| 403 | Forbidden | Missing administrative privileges or isAdmin != true | Ensure proper admin permissions |
| 408 | Request Timeout | Query execution timeout | Retry with reduced page size |
| 429 | Too Many Requests | Rate limiting exceeded | Implement request throttling |
| 500 | Internal Server Error | Database connection or server issues | Contact technical support |
| 503 | Service Unavailable | Temporary service disruption | Retry after specified interval |

### Specific Error Scenarios

#### Validation Errors
```typescript
// Missing isAdmin parameter
throw new ForbiddenException({
  message: "Forbidden resource access. Administrative privileges required."
});

// Invalid UUID format
throw new BadRequestException({
  message: "Invalid contractor UUID format. Must be valid UUID v4."
});

// Invalid permission state
throw new BadRequestException({
  message: "Invalid permission state. Must be one of: REQUESTED, ALLOWED, DISALLOWED"
});
```

#### Database Errors
- **Connection Timeout**: Automatic retry with exponential backoff
- **Transaction Conflicts**: Query isolation level management
- **Memory Limits**: Pagination enforcement for large result sets

## 8. Database Operations

### Primary Entities Involved

#### CreateTongPlacesTransactionEntity
```sql
-- Main transaction search query
SELECT ctt.uuid, ctt.allowState, ctt.allowStateSorting, 
       ctt.createParams, ctt.allowedAt, ctt.deniedAt,
       ctt.contractorUUID, ctt.requesterUUID, ctt.reviewerUUID,
       ctt.createdAt, ctt.updatedAt
FROM create_tong_places_transaction_entity ctt
WHERE ctt.deletedAt IS NULL
  AND (ctt.contractorUUID = :contractorUUID OR :contractorUUID IS NULL)
  AND (ctt.allowState IN (:states) OR :states IS NULL)
ORDER BY ctt.updatedAt DESC, ctt.allowStateSorting ASC
LIMIT :count OFFSET :offset;
```

### Related Entity Queries

#### Profile Information Loading
```sql
-- Requester profile enrichment (parallel execution)
SELECT p.uuid, p.name, p.email, p.phoneNumber, 
       p.profileImg, p.position, p.department
FROM profiles p
WHERE p.uuid IN (:requesterUUIDs);
```

### Query Performance Optimizations
- **Composite Indexes**: `(contractorUUID, allowState, updatedAt)`
- **Partial Indexes**: Non-deleted records optimization
- **Connection Pooling**: Efficient database connection management
- **Batch Profile Loading**: Minimizes N+1 query problems

### Transaction Management
```typescript
await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // Main transaction search
    const result = await this.createTongPlacesTransactionService
      .searchCreateTongPlaceTransactions(query, queryRunner);
    
    // Profile enrichment (parallel)
    const profiles = await Promise.all(
      requesterUUIDs.map(uuid => 
        this.profilesService.findProfile(uuid))
    );
    
    return { result, profiles };
  }
);
```

## 9. Integration Points

### External Service Dependencies

#### AWS S3 Integration
- **Profile Images**: Secure URL generation for profile images
- **Document Storage**: Access to business registration documents
- **File Permissions**: Role-based file access control

#### Profile Service Integration
```typescript
// Profile service dependency
const profiles = await Promise.all(
  requesterUUIDs.map(uuid => this.profilesService.findProfile(uuid))
);
```

#### Logger Integration
```typescript
// Audit trail logging
this.logger.info('Back-office admin search executed', {
  adminUUID: req.decodedToken.user.user.uuid,
  searchParams: query,
  resultCount: result.count
});
```

### Downstream System Impacts
- **Approval Workflow**: Search results feed into approval decision processes
- **Reporting Dashboard**: Administrative reporting and analytics
- **Audit System**: Compliance and regulatory reporting

### Related API Endpoints
- **PATCH** `/back-office/tong-places/allow-states` - Transaction approval actions
- **GET** `/back-office/access-tokens/cognito` - File access token generation
- **POST** `/tong-places` - Construction site creation (post-approval)

## 10. Performance Considerations

### Caching Strategy
- **Profile Caching**: Redis-based profile information caching
- **Query Result Caching**: Short-term result caching for repeated requests
- **Connection Pooling**: Database connection optimization

### Pagination Best Practices
- **Default Page Size**: 50 items (configurable 1-100)
- **Maximum Results**: Enforced pagination to prevent memory issues
- **Cursor-Based Alternative**: Consider for large datasets

### Database Optimization
```sql
-- Recommended indexes for optimal performance
CREATE INDEX idx_ctt_contractor_state_updated 
ON create_tong_places_transaction_entity (contractorUUID, allowState, updatedAt DESC);

CREATE INDEX idx_ctt_allow_state_sorting 
ON create_tong_places_transaction_entity (allowStateSorting, updatedAt DESC);
```

### Memory Management
- **Batch Processing**: Profile loading in configurable batch sizes
- **Lazy Loading**: Deferred loading of non-critical data
- **Memory Monitoring**: Automatic garbage collection optimization

### Response Time Targets
- **Target Response Time**: < 500ms for typical queries
- **Large Result Sets**: < 2s for 100+ items with full profiles
- **Timeout Configuration**: 120s maximum request timeout

## 11. Security & Compliance

### Data Protection Measures

#### Sensitive Data Handling
```typescript
// Profile data sanitization
requesterProfiles.forEach((profile, idx) => {
  delete profile.owner; // Remove sensitive ownership data
  Object.assign(item, { requesterProfile: profile });
});
```

#### Access Control Matrix
| Role | Capability | Scope |
|------|------------|-------|
| Back-Office Admin | Full read access | All organizations |
| System Admin | Full read/write access | All organizations |
| Regular User | No access | None |

### Audit Trail Requirements

#### Logging Standards
```typescript
// Administrative action logging
this.logger.info('Back-office transaction search', {
  adminUUID: req.decodedToken.user.user.uuid,
  timestamp: new Date().toISOString(),
  filters: {
    contractorUUID: query.contractorUUID,
    states: query.state,
    pagination: { page: query.page, count: query.count }
  },
  resultCount: result.count,
  queryExecutionTime: executionTime
});
```

#### Compliance Features
- **GDPR Compliance**: Profile data anonymization options
- **Data Retention**: Configurable data retention policies
- **Access Logging**: Complete audit trail of administrative access
- **Consent Management**: Integration with consent tracking systems

### Security Best Practices
- **Token Validation**: Comprehensive JWT token validation
- **Role Verification**: Multi-layer administrative privilege verification  
- **Rate Limiting**: Distributed rate limiting with Redis backend
- **Input Sanitization**: SQL injection and XSS protection
- **Error Sanitization**: Sanitized error messages to prevent information leakage

---

**Last Updated**: January 2024  
**API Version**: v1  
**Documentation Version**: 1.0.0