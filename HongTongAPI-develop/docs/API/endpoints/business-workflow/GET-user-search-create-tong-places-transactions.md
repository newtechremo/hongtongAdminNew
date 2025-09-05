# GET /v1/create-tong-places-transaction/user/search

## 1. Endpoint Overview

**Personal Construction Site Creation Transaction History**

This endpoint provides individual users with access to their personal construction site creation transaction history. Users can view all construction site creation requests they have submitted, regardless of the contractor organization they were associated with at the time of submission. This provides essential transaction visibility for users to track their construction site creation requests across different organizational contexts.

The endpoint automatically enriches transaction data with contractor organization information and owner profiles, providing comprehensive context for each submitted request while maintaining strict user-scoped access control.

## 2. HTTP Method & URL

**GET** `/v1/create-tong-places-transaction/user/search`

**Base URL**: `https://api.hyeonjang-tong.com`  
**Full URL**: `https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/user/search`

## 3. Authentication & Authorization

### Required Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Guards
- **Health Check Guard**: `HealthStatusCheckGuard` - System operational status validation
- **Primary Guard**: `JWTUserGuard` - Standard user authentication

### Authorization Requirements
- **Authentication Type**: Standard JWT user authentication
- **Scope**: User can only access their own submitted transactions
- **Access Level**: Personal transaction history only
- **Data Isolation**: Automatic user-scoped data filtering

### Security Features
- **User Scope Enforcement**: Automatic filtering by authenticated user's UUID
- **Cross-User Protection**: Prevents access to other users' transaction data
- **Token Validation**: Standard JWT token validation and claims verification
- **Session Management**: Standard user session handling

## 4. Request Parameters

### Query Parameters
This endpoint does not accept query parameters. It automatically returns all construction site creation transactions submitted by the authenticated user.

### Automatic User Filtering
```typescript
// User UUID automatically extracted from JWT token
const userUUID = req.decodedToken.user.user.uuid;

// Search scoped to user's transactions only
const result = await this.createTongPlacesTransactionService
  .findCreateTongPlaceTransaction(
    new FindCreateTongPlaceTransactionDto({
      requesterUUID: userUUID
    }),
    queryRunner
  );
```

### Data Scope
- **Requester Filtering**: Returns only transactions where the authenticated user is the requester
- **Complete History**: Returns all transactions regardless of approval state or contractor
- **No Pagination**: Returns complete user transaction history
- **Temporal Range**: Returns all historical transactions without date filtering

## 5. Request/Response Examples

### Request Example
```http
GET /v1/create-tong-places-transaction/user/search HTTP/1.1
Host: api.hyeonjang-tong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response Example (200 OK)
```json
[
  {
    "uuid": "987e6543-e21b-12d3-a456-426614174000",
    "allowState": "ALLOWED",
    "allowStateSorting": 1,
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
    "allowedAt": "2024-01-20T14:30:45.000Z",
    "deniedAt": null,
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174111",
    "requesterUUID": "456e7890-e12b-34d5-a678-426614174222",
    "reviewerUUID": "admin-789e0123-e45b-67d8-a901-426614174333",
    "createdAt": "2024-01-15T09:30:00.000Z",
    "updatedAt": "2024-01-20T14:30:45.000Z",
    "contractor": {
      "uuid": "123e4567-e89b-12d3-a456-426614174111",
      "name": "Seoul Construction Alpha Co., Ltd.",
      "businessRegisterNumber": "123-45-67890",
      "logoImg": "https://s3.amazonaws.com/private-bucket/contractors/123e4567/logo.jpg",
      "allowState": "ALLOWED",
      "createdAt": "2024-01-10T08:15:00.000Z",
      "updatedAt": "2024-01-18T16:22:30.000Z",
      "ownerProfile": {
        "uuid": "789e0123-e45b-67d8-a901-426614174444",
        "name": "Lee Sung-min",
        "email": "lee.sungmin@contractor-alpha.co.kr",
        "phoneNumber": "+82-10-9876-5432",
        "profileImg": "https://s3.amazonaws.com/private-bucket/profiles/789e0123.jpg",
        "position": "CEO",
        "department": "Executive Management"
      }
    }
  },
  {
    "uuid": "876e5432-e10b-11d2-a345-426614173999",
    "allowState": "REQUESTED",
    "allowStateSorting": 0,
    "createParams": {
      "name": "Busan Industrial Complex Beta",
      "address": "456 Industrial Blvd, Busan, South Korea",
      "description": "Manufacturing facility construction",
      "constructionStartDate": "2024-03-01T00:00:00.000Z",
      "constructionEndDate": "2024-11-30T00:00:00.000Z",
      "businessRegisterNumber": "234-56-78901"
    },
    "allowedAt": null,
    "deniedAt": null,
    "contractorUUID": "234e5678-e90b-23d4-a567-426614174555",
    "requesterUUID": "456e7890-e12b-34d5-a678-426614174222",
    "reviewerUUID": null,
    "createdAt": "2024-01-25T11:45:00.000Z",
    "updatedAt": "2024-01-25T11:45:00.000Z",
    "contractor": {
      "uuid": "234e5678-e90b-23d4-a567-426614174555",
      "name": "Busan Industrial Construction Corp.",
      "businessRegisterNumber": "234-56-78901",
      "logoImg": "https://s3.amazonaws.com/private-bucket/contractors/234e5678/logo.jpg",
      "allowState": "ALLOWED",
      "createdAt": "2024-01-20T10:30:00.000Z",
      "updatedAt": "2024-01-22T09:15:20.000Z",
      "ownerProfile": {
        "uuid": "345e6789-e01b-34d5-a678-426614174666",
        "name": "Choi Young-ho",
        "email": "choi.youngho@busan-industrial.co.kr",
        "phoneNumber": "+82-51-1234-5678",
        "profileImg": "https://s3.amazonaws.com/private-bucket/profiles/345e6789.jpg",
        "position": "President",
        "department": "Executive Management"
      }
    }
  },
  {
    "uuid": "765e4321-e09b-10d1-a234-426614173888",
    "allowState": "DISALLOWED",
    "allowStateSorting": 2,
    "createParams": {
      "name": "Rejected Project Site",
      "address": "789 Rejected Ave, Seoul, South Korea",
      "description": "Project that was denied approval",
      "constructionStartDate": "2024-01-01T00:00:00.000Z",
      "constructionEndDate": "2024-12-31T00:00:00.000Z",
      "businessRegisterNumber": "345-67-89012"
    },
    "allowedAt": null,
    "deniedAt": "2024-01-12T16:45:30.000Z",
    "contractorUUID": "345e6789-e01b-34d5-a678-426614174777",
    "requesterUUID": "456e7890-e12b-34d5-a678-426614174222",
    "reviewerUUID": "admin-456e7890-e12b-34d5-a678-426614174888",
    "createdAt": "2024-01-08T14:20:00.000Z",
    "updatedAt": "2024-01-12T16:45:30.000Z",
    "contractor": {
      "uuid": "345e6789-e01b-34d5-a678-426614174777",
      "name": "Seoul Development Limited",
      "businessRegisterNumber": "345-67-89012",
      "logoImg": "https://s3.amazonaws.com/private-bucket/contractors/345e6789/logo.jpg",
      "allowState": "ALLOWED",
      "createdAt": "2024-01-05T12:00:00.000Z",
      "updatedAt": "2024-01-10T14:30:15.000Z",
      "ownerProfile": {
        "uuid": "456e7890-e12b-34d5-a678-426614174999",
        "name": "Park Hyeon-soo",
        "email": "park.hyeonsoo@seoul-dev.co.kr",
        "phoneNumber": "+82-2-3456-7890",
        "profileImg": "https://s3.amazonaws.com/private-bucket/profiles/456e7890.jpg",
        "position": "Managing Director",
        "department": "Development Operations"
      }
    }
  }
]
```

### Empty Response Example (200 OK)
```json
[]
```

### Error Response Examples

#### 401 Unauthorized - Invalid Token
```json
{
  "statusCode": 401,
  "message": "Invalid or expired authentication token",
  "error": "Unauthorized",
  "timestamp": "2024-01-25T14:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/user/search"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while retrieving transaction history",
  "error": "Internal Server Error",
  "timestamp": "2024-01-25T14:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/user/search"
}
```

## 6. Business Logic

### Core User Search Workflow

#### Phase 1: User Authentication and Scope Definition
```typescript
// Extract user UUID from authenticated JWT token
const userUUID = req.decodedToken.user.user.uuid;

// Create user-scoped search parameters
const searchParams = new FindCreateTongPlaceTransactionDto({
  requesterUUID: userUUID
});
```

#### Phase 2: Transaction Retrieval
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // Retrieve all transactions submitted by the user
    return await this.createTongPlacesTransactionService
      .findCreateTongPlaceTransaction(searchParams, queryRunner);
  },
  getSerializedErrorHandler(this.logger)
);
```

#### Phase 3: Contractor Information Enrichment
```typescript
if (result.length) {
  // Load contractor information with owner profiles
  const contractorList = await Promise.all(
    Array.from({ length: result.length }, (k, v) => {
      const findContractorParams = new FindContractorDto();
      findContractorParams.contractorUUID = result[v].contractorUUID;
      
      return this.contractorsService.findContractorWithOwnerProfile(
        findContractorParams
      );
    })
  );
  
  // Attach contractor information to each transaction
  result.forEach((item, idx) => {
    Object.assign(item, { contractor: contractorList[idx] });
  });
}
```

### Key Business Rules

#### User-Centric Data Access
- **Personal Scope**: Users can only access transactions they personally submitted
- **Complete History**: No filtering by approval state or time period
- **Cross-Contractor Visibility**: Users can see their transactions across different contractor organizations
- **No Pagination**: Returns complete personal transaction history

#### Data Enrichment Strategy
- **Contractor Context**: Each transaction includes complete contractor organization details
- **Owner Profile Integration**: Contractor owner profile information for context
- **Timeline Preservation**: Complete transaction lifecycle information
- **State Transparency**: Full visibility into approval/denial decisions and timestamps

#### Privacy and Security
- **User Isolation**: Strict enforcement of user-scoped data access
- **Sensitive Data Filtering**: Appropriate filtering of sensitive contractor information
- **Token-Based Access**: Authentication token determines data scope

### Transaction State Visibility
Users can view transactions in all states:
- **REQUESTED**: Pending approval from contractor or back-office
- **ALLOWED**: Approved transactions that created construction sites
- **DISALLOWED**: Denied transactions with denial timestamps

## 7. Error Handling

### HTTP Status Codes

| Status Code | Scenario | Description | Action Required |
|-------------|----------|-------------|-----------------|
| 200 | Success | User transaction history retrieved | Continue with data processing |
| 401 | Unauthorized | Invalid or expired JWT token | Refresh authentication token |
| 403 | Forbidden | User authentication failed | Re-authenticate user |
| 500 | Internal Server Error | Database or system error | Contact technical support |
| 503 | Service Unavailable | Temporary service disruption | Retry after specified interval |

### Specific Error Scenarios

#### Authentication Errors
```typescript
// Invalid or missing JWT token
if (!req.decodedToken || !req.decodedToken.user) {
  throw new UnauthorizedException({
    message: "Invalid or expired authentication token"
  });
}

// Missing user UUID in token
if (!req.decodedToken.user.user.uuid) {
  throw new UnauthorizedException({
    message: "Invalid token format. User UUID not found."
  });
}
```

#### Data Access Errors
- **Database Connection**: Connection timeout or unavailability
- **Transaction Conflicts**: Database transaction isolation issues
- **Contractor Service Errors**: Failures in contractor information retrieval

### Error Recovery Strategies
- **Graceful Degradation**: Return transaction list without contractor details if enrichment fails
- **Partial Results**: Return available transactions even if some contractor lookups fail
- **Retry Logic**: Automatic retry for transient database issues

## 8. Database Operations

### Primary Query Structure
```sql
-- User-scoped transaction search
SELECT ctt.uuid, ctt.allowState, ctt.allowStateSorting,
       ctt.createParams, ctt.allowedAt, ctt.deniedAt,
       ctt.contractorUUID, ctt.requesterUUID, ctt.reviewerUUID,
       ctt.createdAt, ctt.updatedAt
FROM create_tong_places_transaction_entity ctt
WHERE ctt.deletedAt IS NULL
  AND ctt.requesterUUID = :userUUID
ORDER BY ctt.createdAt DESC;
```

### Contractor Information Queries
```sql
-- Contractor details with owner profile
SELECT c.uuid, c.name, c.businessRegisterNumber, c.logoImg,
       c.allowState, c.createdAt, c.updatedAt,
       c.ownerUUID,
       p.uuid as owner_uuid, p.name as owner_name, 
       p.email as owner_email, p.phoneNumber as owner_phone,
       p.profileImg as owner_profile_img, 
       p.position as owner_position, p.department as owner_department
FROM contractors c
LEFT JOIN profiles p ON c.ownerUUID = p.uuid
WHERE c.uuid = :contractorUUID
  AND c.deletedAt IS NULL
  AND (p.deletedAt IS NULL OR p.uuid IS NULL);
```

### Database Performance Optimizations

#### Recommended Indexes
```sql
-- Primary user transaction index
CREATE INDEX idx_ctt_requester_created
ON create_tong_places_transaction_entity (requesterUUID, createdAt DESC)
WHERE deletedAt IS NULL;

-- Contractor lookup optimization
CREATE INDEX idx_contractors_uuid_active
ON contractors (uuid) WHERE deletedAt IS NULL;

-- Profile lookup optimization
CREATE INDEX idx_profiles_uuid_active
ON profiles (uuid) WHERE deletedAt IS NULL;
```

### Query Execution Strategy
1. **Primary Search**: User-scoped transaction retrieval with requesterUUID index
2. **Contractor Batch Lookup**: Parallel contractor information retrieval
3. **Profile Integration**: Owner profile information joining
4. **Result Assembly**: Transaction and contractor data combination

## 9. Integration Points

### Service Dependencies

#### CreateTongPlacesTransactionService
```typescript
// Core transaction search functionality
const result = await this.createTongPlacesTransactionService
  .findCreateTongPlaceTransaction(
    new FindCreateTongPlaceTransactionDto({
      requesterUUID: userUUID
    }),
    queryRunner
  );
```

#### ContractorsService  
```typescript
// Contractor information with owner profile enrichment
const contractorWithProfile = 
  await this.contractorsService.findContractorWithOwnerProfile(
    findContractorParams
  );
```

### External System Integration

#### AWS S3 File URLs
- **Profile Images**: Secure URL generation for contractor and owner profile images
- **Document Files**: Access URLs for business registration documents and site images
- **File Permissions**: Proper S3 file access control and URL generation

#### Logger Integration
```typescript
// User transaction access logging
this.logger.info('User transaction history accessed', {
  userUUID: userUUID,
  transactionCount: result.length,
  timestamp: new Date().toISOString()
});
```

### Related API Endpoints
- **GET** `/contractor/search` - Contractor-scoped transaction search
- **GET** `/back-office/search` - Administrative transaction search
- **PATCH** `/contractor/tong-places/allow-states` - Transaction approval actions

## 10. Performance Considerations

### Query Performance Optimization
```sql
-- Optimized user transaction query with proper indexing
EXPLAIN ANALYZE
SELECT ctt.uuid, ctt.allowState, ctt.createParams, 
       ctt.contractorUUID, ctt.createdAt
FROM create_tong_places_transaction_entity ctt
WHERE ctt.requesterUUID = '456e7890-e12b-34d5-a678-426614174222'
  AND ctt.deletedAt IS NULL
ORDER BY ctt.createdAt DESC;
```

### Contractor Information Loading
```typescript
// Parallel contractor information retrieval for performance
const contractorList = await Promise.all(
  Array.from({ length: result.length }, (k, v) => {
    const findContractorParams = new FindContractorDto();
    findContractorParams.contractorUUID = result[v].contractorUUID;
    
    return this.contractorsService.findContractorWithOwnerProfile(
      findContractorParams
    );
  })
);
```

### Caching Strategies
- **Contractor Information Caching**: Redis-based caching for frequently accessed contractor data
- **Profile Caching**: Owner profile information caching
- **Connection Pooling**: Efficient database connection management

### Response Time Optimization
- **Target Response Time**: < 200ms for typical user histories (5-10 transactions)
- **Large Histories**: < 500ms for users with extensive transaction history (20+ transactions)
- **Contractor Enrichment**: < 100ms additional time per unique contractor

### Memory Management
- **Batch Size Limits**: Practical limits on transaction history size
- **Lazy Loading**: Deferred loading of non-critical contractor information
- **Resource Cleanup**: Automatic cleanup of temporary resources

## 11. Security & Compliance

### User-Scoped Access Control
```typescript
// Automatic user scope enforcement
const userUUID = req.decodedToken.user.user.uuid;

// Search parameters automatically scoped to authenticated user
const searchParams = new FindCreateTongPlaceTransactionDto({
  requesterUUID: userUUID // Only user's own transactions
});
```

### Data Privacy Protection
```typescript
// Appropriate contractor information exposure
const contractorWithProfile = 
  await this.contractorsService.findContractorWithOwnerProfile(
    findContractorParams
  );
// Service handles appropriate filtering of sensitive contractor data
```

### Audit Trail Implementation
```typescript
// User transaction access logging
this.logger.info('Personal transaction history accessed', {
  userUUID: userUUID,
  accessTimestamp: new Date().toISOString(),
  transactionCount: result.length,
  contractorUUIDs: result.map(t => t.contractorUUID),
  requestMetadata: {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip
  }
});
```

### Compliance Features
- **Data Minimization**: Returns only necessary user transaction data
- **Personal Data Access**: GDPR-compliant personal data access
- **Access Logging**: Complete audit trail of user data access
- **Data Retention**: Configurable retention policies for personal transaction data

### Security Best Practices
- **Token Validation**: Comprehensive JWT token validation
- **User Isolation**: Strict user-scoped data access enforcement
- **Input Validation**: Parameter validation and sanitization
- **Error Handling**: Sanitized error messages
- **Rate Limiting**: User-specific rate limiting to prevent abuse
- **Session Security**: Proper session management and token handling

### Privacy Considerations
- **Personal Transaction History**: Users have right to access their own data
- **Cross-Contractor Visibility**: Users can see their historical interactions with different contractors
- **Contractor Information Exposure**: Appropriate level of contractor information for context
- **Sensitive Data Filtering**: Automatic filtering of inappropriate contractor sensitive information

---

**Last Updated**: January 2024  
**API Version**: v1  
**Documentation Version**: 1.0.0