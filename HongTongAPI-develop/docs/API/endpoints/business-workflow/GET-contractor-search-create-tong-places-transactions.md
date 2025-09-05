# GET /v1/create-tong-places-transaction/contractor/search

## 1. Endpoint Overview

**Contractor Organization Transaction Search and Management**

This endpoint provides contractors with comprehensive search capabilities for their organization's construction site creation transactions. It enables contractor owners, co-owners, and managers to monitor and track all construction site creation requests submitted by their organization, providing essential visibility into the business workflow and approval processes.

The endpoint implements role-based access control to ensure contractors can only access transactions related to their own organization, while supporting advanced filtering by approval states and pagination for efficient data management.

## 2. HTTP Method & URL

**GET** `/v1/create-tong-places-transaction/contractor/search`

**Base URL**: `https://api.hyeonjang-tong.com`  
**Full URL**: `https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/contractor/search`

## 3. Authentication & Authorization

### Required Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Guards
- **Primary Guard**: `JWTUserGuard` - Standard user authentication
- **Health Check Guard**: `HealthStatusCheckGuard` - System health validation
- **Role Guard**: `RoleGuard` - Contractor role validation

### Authorization Requirements
```typescript
@Roles([
  RoleGuardDTOFactory.build('query', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
```

#### Role-Based Access Control
| Role | Access Level | Description |
|------|--------------|-------------|
| OWNER | Full Access | Complete visibility to all organization transactions |
| CO_OWNER | Full Access | Complete visibility to all organization transactions |
| MANAGER | Full Access | Complete visibility to all organization transactions |

#### Security Validation
- **Contractor UUID Validation**: Users can only access transactions from their authorized contractor organizations
- **Role Hierarchy**: All specified roles have equal access (hierarchyStrength: 0)
- **Cross-Organization Protection**: Prevents access to other contractor's transactions

## 4. Request Parameters

### Query Parameters

| Parameter | Type | Required | Default | Validation | Description |
|-----------|------|----------|---------|------------|-------------|
| `contractorUUID` | string | **Yes** | - | UUID v4 | Contractor organization identifier |
| `page` | number | No | 0 | ≥ 0 | Page number for pagination (0-based indexing) |
| `count` | number | No | 50 | 1-100 | Number of items per page |
| `state` | array[enum] | No | All states | PERMISSION_STATE | Filter by approval states |

### Parameter Details

#### contractorUUID (Required)
- **Format**: UUID v4
- **Purpose**: Identifies the contractor organization whose transactions to retrieve
- **Security**: Must match user's authorized contractor organizations
- **Validation**: Enforced by RoleGuard to prevent unauthorized access

#### Pagination Parameters
- **page**: Zero-based page index for result pagination
- **count**: Configurable page size (1-100 items, default 50)
- **Behavior**: Standard offset-based pagination

#### state Parameter (Optional)
Filter transactions by approval states:
| State | Value | Description |
|-------|-------|-------------|
| REQUESTED | `REQUESTED` | Pending approval requests |
| ALLOWED | `ALLOWED` | Approved transactions |
| DISALLOWED | `DISALLOWED` | Denied transactions |

### Query Parameter Examples
```http
# Basic contractor transaction search
GET /v1/create-tong-places-transaction/contractor/search?contractorUUID=123e4567-e89b-12d3-a456-426614174000

# Filter by pending requests only
GET /v1/create-tong-places-transaction/contractor/search?contractorUUID=123e4567-e89b-12d3-a456-426614174000&state=REQUESTED

# Multiple state filtering with pagination
GET /v1/create-tong-places-transaction/contractor/search?contractorUUID=123e4567-e89b-12d3-a456-426614174000&state=REQUESTED&state=ALLOWED&page=1&count=20
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/create-tong-places-transaction/contractor/search?contractorUUID=123e4567-e89b-12d3-a456-426614174000&state=REQUESTED&page=0&count=10 HTTP/1.1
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
        "constructionStartDate": "2024-02-01T00:00:00.000Z",
        "constructionEndDate": "2025-08-31T00:00:00.000Z",
        "businessRegisterNumber": "123-45-67890",
        "businessRegisterNumberImg": "https://s3.amazonaws.com/private-bucket/transactions/987e6543/business-cert.jpg",
        "placeImg": "https://s3.amazonaws.com/private-bucket/transactions/987e6543/site-image.jpg",
        "referralCode": "PARTNER2024"
      },
      "allowedAt": null,
      "deniedAt": null,
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "requesterUUID": "456e7890-e12b-34d5-a678-426614174222",
      "reviewerUUID": null,
      "createdAt": "2024-01-15T09:30:00.000Z",
      "updatedAt": "2024-01-15T09:30:00.000Z",
      "requesterProfile": {
        "uuid": "456e7890-e12b-34d5-a678-426614174222",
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
        "constructionStartDate": "2024-03-01T00:00:00.000Z",
        "constructionEndDate": "2024-11-30T00:00:00.000Z",
        "businessRegisterNumber": "234-56-78901"
      },
      "allowedAt": "2024-01-12T14:22:30.000Z",
      "deniedAt": null,
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "requesterUUID": "567e8901-e23b-45d6-a789-426614174333",
      "reviewerUUID": "admin-uuid-789e0123-e45b-67d8-a901-426614174444",
      "createdAt": "2024-01-10T08:15:00.000Z",
      "updatedAt": "2024-01-12T14:22:30.000Z",
      "requesterProfile": {
        "uuid": "567e8901-e23b-45d6-a789-426614174333",
        "name": "Park Min-jung",
        "email": "park.minjung@contractor-alpha.co.kr",
        "phoneNumber": "+82-10-2345-6789",
        "profileImg": "https://s3.amazonaws.com/private-bucket/profiles/567e8901.jpg",
        "position": "Senior Engineer",
        "department": "Industrial Projects"
      }
    }
  ],
  "count": 15
}
```

### Error Response Examples

#### 400 Bad Request - Missing contractorUUID
```json
{
  "statusCode": 400,
  "message": "Bad Request. contractorUUID is required.",
  "error": "Bad Request",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/contractor/search"
}
```

#### 403 Forbidden - Unauthorized Contractor Access
```json
{
  "statusCode": 403,
  "message": "Forbidden resource access. User does not have permission to access contractor transactions.",
  "error": "Forbidden",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/contractor/search"
}
```

## 6. Business Logic

### Core Search Workflow Process

#### 1. Authorization Validation
```typescript
// Role-based authorization check
if (!query.contractorUUID) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID is required.`
  });
}

// RoleGuard validates contractor access permissions
@Roles([
  RoleGuardDTOFactory.build('query', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
```

#### 2. Transaction Search Execution
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    return await this.createTongPlacesTransactionService
      .searchCreateTongPlaceTransactions(query, queryRunner);
  }
);
```

#### 3. Profile Data Enrichment
```typescript
if (result.createTongPlaceTransactions.length) {
  const requesterUUIDList = result.createTongPlaceTransactions.map(
    (item) => item.requesterUUID
  );
  
  // Parallel profile loading for performance
  const requesterProfiles = await Promise.all(
    Array.from({ length: requesterUUIDList.length }, (k, v) => {
      return this.profilesService.findProfile(requesterUUIDList[v]);
    })
  );
  
  // Attach profiles to transactions
  result.createTongPlaceTransactions.forEach((item, idx) => {
    Object.assign(item, { requesterProfile: requesterProfiles[idx] });
  });
}
```

### Key Business Rules

#### Contractor Scope Restriction
- **Organization Boundary**: Users can only access transactions from their authorized contractor organizations
- **Cross-Contractor Protection**: Prevents data leakage between different contractor organizations
- **Role Validation**: Only OWNER, CO_OWNER, and MANAGER roles have transaction visibility

#### Data Processing Logic
- **Profile Integration**: Automatically loads and attaches requester profile information
- **State-Based Filtering**: Supports multi-state filtering for workflow management
- **Pagination Support**: Configurable pagination for efficient data handling

#### Search Optimization
- **Default Sorting**: `updatedAt DESC, allowStateSorting ASC`
- **State Priority**: REQUESTED (0) > ALLOWED (1) > DISALLOWED (2)
- **Contractor Filtering**: Enforced contractor UUID filtering for security

### Transaction State Management
- **REQUESTED**: Pending transactions requiring approval
- **ALLOWED**: Approved transactions that have created construction sites
- **DISALLOWED**: Denied transactions with documented reasons

## 7. Error Handling

### HTTP Status Codes

| Status Code | Scenario | Description | Action Required |
|-------------|----------|-------------|-----------------|
| 200 | Success | Transaction list retrieved successfully | Continue with data processing |
| 400 | Bad Request | Missing contractorUUID parameter | Provide required contractorUUID |
| 401 | Unauthorized | Invalid or expired JWT token | Refresh authentication token |
| 403 | Forbidden | No permission to access contractor transactions | Verify user role and contractor membership |
| 408 | Request Timeout | Query execution timeout | Retry with reduced page size |
| 429 | Too Many Requests | Rate limiting exceeded | Implement request throttling |
| 500 | Internal Server Error | Database or system issues | Contact technical support |
| 503 | Service Unavailable | Temporary service disruption | Retry after specified interval |

### Specific Error Scenarios

#### Parameter Validation Errors
```typescript
// Missing required contractorUUID
if (!query.contractorUUID) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID is required.`
  });
}

// Invalid UUID format
if (!isUUID(query.contractorUUID, 4)) {
  throw new BadRequestException({
    message: "Invalid contractor UUID format. Must be valid UUID v4."
  });
}
```

#### Authorization Errors
- **Role Mismatch**: User lacks required contractor roles (OWNER, CO_OWNER, MANAGER)
- **Contractor Access**: User not associated with specified contractor organization
- **Token Expiry**: JWT token expired or invalid

### Error Recovery Strategies
- **Automatic Retry**: Database timeout and connection recovery
- **Graceful Degradation**: Return partial results if profile loading fails
- **Request Throttling**: Implement rate limiting for performance protection

## 8. Database Operations

### Primary Query Structure
```sql
-- Main transaction search query with contractor filtering
SELECT ctt.uuid, ctt.allowState, ctt.allowStateSorting,
       ctt.createParams, ctt.allowedAt, ctt.deniedAt,
       ctt.contractorUUID, ctt.requesterUUID, ctt.reviewerUUID,
       ctt.createdAt, ctt.updatedAt
FROM create_tong_places_transaction_entity ctt
WHERE ctt.deletedAt IS NULL
  AND ctt.contractorUUID = :contractorUUID
  AND (ctt.allowState IN (:states) OR :states IS NULL)
ORDER BY ctt.updatedAt DESC, ctt.allowStateSorting ASC
LIMIT :count OFFSET :offset;
```

### Supporting Queries

#### Profile Data Retrieval
```sql
-- Batch profile loading for requester information
SELECT p.uuid, p.name, p.email, p.phoneNumber,
       p.profileImg, p.position, p.department
FROM profiles p
WHERE p.uuid IN (:requesterUUIDs)
  AND p.deletedAt IS NULL;
```

#### Total Count Query
```sql
-- Count query for pagination metadata
SELECT COUNT(*) as totalCount
FROM create_tong_places_transaction_entity ctt
WHERE ctt.deletedAt IS NULL
  AND ctt.contractorUUID = :contractorUUID
  AND (ctt.allowState IN (:states) OR :states IS NULL);
```

### Database Performance Optimizations

#### Recommended Indexes
```sql
-- Primary contractor-based search index
CREATE INDEX idx_ctt_contractor_state_updated 
ON create_tong_places_transaction_entity (contractorUUID, allowState, updatedAt DESC);

-- Sorting optimization index
CREATE INDEX idx_ctt_contractor_allow_sorting
ON create_tong_places_transaction_entity (contractorUUID, allowStateSorting, updatedAt DESC);

-- Profile lookup optimization
CREATE INDEX idx_profiles_uuid_active
ON profiles (uuid) WHERE deletedAt IS NULL;
```

### Query Execution Plan
1. **Index Scan**: `idx_ctt_contractor_state_updated` for contractor filtering
2. **Sort Operation**: Combined sorting on `updatedAt DESC, allowStateSorting ASC`
3. **Limit/Offset**: Pagination handling
4. **Profile Lookup**: Batch SELECT using IN clause with profile UUIDs

## 9. Integration Points

### Service Dependencies

#### Profile Service Integration
```typescript
// Parallel profile loading for performance
const requesterProfiles = await Promise.all(
  Array.from({ length: requesterUUIDList.length }, (k, v) => {
    return this.profilesService.findProfile(requesterUUIDList[v]);
  })
);
```

#### Transaction Service Integration
```typescript
const result = await this.createTongPlacesTransactionService
  .searchCreateTongPlaceTransactions(query, queryRunner);
```

### Role Guard Integration
```typescript
// Role-based access control validation
@Roles([
  RoleGuardDTOFactory.build('query', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
```

### External System Integration Points
- **AWS S3**: Profile image and document URL generation
- **Redis Cache**: Profile information caching for performance
- **Audit System**: Search activity logging for compliance
- **Monitoring**: Performance metrics and error tracking

### Related API Endpoints
- **PATCH** `/contractor/tong-places/allow-states` - Contractor approval actions
- **GET** `/back-office/search` - Administrative transaction search
- **GET** `/user/search` - User-specific transaction search

## 10. Performance Considerations

### Query Optimization Strategies
```sql
-- Optimized query with proper indexing
EXPLAIN ANALYZE
SELECT ctt.uuid, ctt.allowState, ctt.createParams, 
       ctt.updatedAt, ctt.requesterUUID
FROM create_tong_places_transaction_entity ctt
WHERE ctt.contractorUUID = '123e4567-e89b-12d3-a456-426614174000'
  AND ctt.allowState IN ('REQUESTED', 'ALLOWED')
ORDER BY ctt.updatedAt DESC, ctt.allowStateSorting ASC
LIMIT 50;
```

### Caching Strategy
- **Profile Caching**: Redis-based caching for frequently accessed profiles
- **Query Result Caching**: Short-term result caching for repeated searches
- **Connection Pooling**: Database connection optimization

### Pagination Performance
```typescript
// Efficient pagination implementation
const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
const findManyOptions: FindManyOptions<CreateTongPlacesTransactionEntity> = {
  select: CreateTongPlacesTransactionDefaultSelect,
  where: whereConditions,
  skip: GetPageNo(query.page) * pageItemCount,
  take: pageItemCount,
  order: { updatedAt: 'DESC', allowStateSorting: 'ASC' }
};
```

### Memory Management
- **Batch Processing**: Profile loading in manageable batches
- **Lazy Loading**: Deferred loading of non-critical data
- **Resource Cleanup**: Automatic cleanup of temporary resources

### Response Time Targets
- **Target Response Time**: < 300ms for typical queries
- **Large Result Sets**: < 1s for 100+ items with profiles
- **Cache Hit Response**: < 100ms for cached profile data

## 11. Security & Compliance

### Multi-Layer Authorization
```typescript
// 1. JWT Authentication
@UseGuards(JWTUserGuard)

// 2. Role-based authorization
@Roles([
  RoleGuardDTOFactory.build('query', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])

// 3. Guard stack execution
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
```

### Data Access Control
```typescript
// Contractor-scoped data access
whereBuilder.setContractorFilterCondition(query.contractorUUID);

// State-based filtering
if (query.state) {
  whereBuilder.setStateFilterCondition(query.state);
}
```

### Privacy Protection
```typescript
// Profile data sanitization (handled by ProfilesService)
const requesterProfiles = await Promise.all(
  requesterUUIDs.map(uuid => this.profilesService.findProfile(uuid))
);
// Note: ProfilesService handles sensitive data filtering
```

### Audit Trail Implementation
```typescript
// Search activity logging
this.logger.info('Contractor transaction search executed', {
  contractorUUID: query.contractorUUID,
  userUUID: req.decodedToken.user.user.uuid,
  searchFilters: {
    state: query.state,
    pagination: { page: query.page, count: query.count }
  },
  resultCount: result.count,
  timestamp: new Date().toISOString()
});
```

### Compliance Features
- **Data Minimization**: Only necessary transaction data returned
- **Access Logging**: Complete audit trail of contractor access
- **Role Enforcement**: Strict role-based access control
- **Data Retention**: Configurable data retention policies
- **Cross-Border Data**: Proper handling of international data transfers

### Security Best Practices
- **Input Validation**: Comprehensive parameter validation
- **SQL Injection Protection**: Parameterized queries and ORM usage
- **Rate Limiting**: Request throttling to prevent abuse
- **Error Sanitization**: Sanitized error messages to prevent information leakage
- **Token Validation**: Comprehensive JWT token validation and expiry handling

---

**Last Updated**: January 2024  
**API Version**: v1  
**Documentation Version**: 1.0.0