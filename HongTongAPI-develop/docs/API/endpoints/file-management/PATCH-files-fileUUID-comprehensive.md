# PATCH /v1/files/{fileUUID} - File Operations with Multi-Entity Sharing

## 1. Endpoint Overview

This endpoint provides file update functionality with advanced multi-entity sharing capabilities across contractors, partner companies, and construction sites (TongPlaces). The API serves as the core file management operation that enables construction document collaboration in a multi-tenant environment.

**Primary Functions:**
- Update file metadata (name, type)
- Synchronize file changes across multiple sharing entities
- Handle complex file permission propagation
- Support conditional response formatting based on profile requirements
- Manage file sharing permissions across organizational boundaries

**Business Context:**
This API is essential for construction site document management where files need to be shared and updated across different organizational entities while maintaining proper access control and synchronization.

---

## 2. HTTP Method & URL

**Method:** `PATCH`  
**URL:** `/v1/files/{fileUUID}`  
**Version:** v1  
**Content-Type:** `application/json`

**Path Parameters:**
- `fileUUID` (string, required): UUID of the file to update

---

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Guards Applied:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication and authorization

**Authorization Flow:**
1. **Health Check:** Verifies system operational status
2. **JWT Validation:** Validates user access token with the following checks:
   - Token signature verification using JWT_SECRET
   - Token expiration validation
   - User existence in database
   - Subject verification (ACCESS_TOKEN)
   - Issuer verification (HOST environment variable)

**Required Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Access Control:**
- Any authenticated user can update files they have access to
- File sharing permissions are automatically updated across related entities
- No specific role restrictions beyond basic authentication

---

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| fileUUID | string (UUID v4) | Yes | Unique identifier of the file to update |

### Request Body Schema
```typescript
{
  name?: string;                              // File display name
  profileUUID?: string;                       // Basic profile UUID for response
  tongPlacePermissionProfileUUID?: string;    // TongPlace profile UUID for response
}
```

### Request Body Validation
| Field | Type | Validation | Description |
|-------|------|------------|-------------|
| name | string | `@IsOptional()` `@IsString()` | File display name (e.g., "기초안전보건교육증") |
| profileUUID | string | `@IsOptional()` `@IsString()` `@IsUUID(4)` | Basic profile UUID for response formatting |
| tongPlacePermissionProfileUUID | string | `@IsOptional()` `@IsString()` `@IsUUID(4)` | TongPlace permission profile UUID for response formatting |

### Request Example
```json
{
  "name": "Updated Safety Training Certificate",
  "profileUUID": "123e4567-e89b-12d3-a456-426614174000"
}
```

---

## 5. Request/Response Examples

### Successful Update Request
```bash
curl -X PATCH \
  'https://api.example.com/v1/files/987fcdeb-51a2-4b3c-9d8e-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Updated Construction Safety Document",
    "profileUUID": "123e4567-e89b-12d3-a456-426614174000"
  }'
```

### Response - Basic Profile Return (when profileUUID provided)
```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "fileList": [
    {
      "uuid": "987fcdeb-51a2-4b3c-9d8e-123456789abc",
      "name": "Updated Construction Safety Document",
      "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
      "url": "https://s3.amazonaws.com/bucket/files/safety-cert.pdf",
      "thumbnail_url": "https://s3.amazonaws.com/bucket/thumbnails/safety-cert-thumb.jpg",
      "createdAt": "2024-01-15T09:30:00Z",
      "updatedAt": "2024-01-15T14:45:00Z"
    }
  ],
  "createdAt": "2024-01-10T08:00:00Z",
  "updatedAt": "2024-01-15T14:45:00Z"
}
```

### Response - TongPlace Profile Return (when tongPlacePermissionProfileUUID provided)
```json
{
  "tongPlacePermissionProfile": {
    "uuid": "456e7890-e89b-12d3-a456-426614174111",
    "userUUID": "user-uuid-123",
    "tongPlaceUUID": "tongplace-uuid-456",
    "fileShareTongPlacePermissionProfileList": [
      {
        "uuid": "share-profile-uuid-789",
        "name": "Updated Construction Safety Document",
        "file": {
          "uuid": "987fcdeb-51a2-4b3c-9d8e-123456789abc",
          "name": "Updated Construction Safety Document",
          "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
          "url": "https://s3.amazonaws.com/bucket/files/safety-cert.pdf"
        }
      }
    ]
  },
  "tongPlaceAttendanceInfo": {
    "uuid": "attendance-info-uuid-321",
    "userUUID": "user-uuid-123",
    "tongPlaceUUID": "tongplace-uuid-456",
    "isActive": true
  }
}
```

### Response - Direct File Return (no profile UUID provided)
```json
{
  "uuid": "987fcdeb-51a2-4b3c-9d8e-123456789abc",
  "name": "Updated Construction Safety Document",
  "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
  "url": "https://s3.amazonaws.com/bucket/files/safety-cert.pdf",
  "thumbnail_url": "https://s3.amazonaws.com/bucket/thumbnails/safety-cert-thumb.jpg",
  "createdAt": "2024-01-15T09:30:00Z",
  "updatedAt": "2024-01-15T14:45:00Z"
}
```

---

## 6. Business Logic

### Core Update Process
1. **File Validation:** Locate and validate the target file using `fileUUID`
2. **File Update:** Apply changes to the file entity
3. **Multi-Entity Sharing Update:** Synchronize updates across all sharing entities:
   - Contractor Permission Profiles
   - Partner Company Permission Profiles  
   - TongPlace Permission Profiles
4. **Response Formatting:** Return appropriate response based on provided profile UUIDs

### Multi-Entity Sharing Logic
```typescript
// Parallel retrieval of all file sharing relationships
const [fileShareContractor, fileSharePartnerCompany, fileShareTongPlace] = 
  await Promise.all([
    // Find all contractor entities sharing this file
    contractorService.findAllFileShareContractorPermissionProfile({fileUUID}),
    // Find all partner company entities sharing this file
    partnerCompanyService.findAllFileSharePartnerCompanyPermissionProfile({fileUUID}),
    // Find all TongPlace entities sharing this file
    tongPlaceService.findAllFileShareTongPlacePermissionProfile({fileUUID})
  ]);

// Parallel update of all sharing entities
await Promise.all([
  ...fileShareContractor.map(entity => contractorService.updateFileShare(entity, updateData)),
  ...fileSharePartnerCompany.map(entity => partnerCompanyService.updateFileShare(entity, updateData)),
  ...fileShareTongPlace.map(entity => tongPlaceService.updateFileShare(entity, updateData))
]);
```

### Response Determination Logic
1. **Profile UUID Priority:** If `profileUUID` is provided, return basic profile with file list
2. **TongPlace Profile Priority:** If `tongPlacePermissionProfileUUID` is provided, return TongPlace profile with attendance info
3. **Default Response:** Return updated file entity directly

### File Type Categories
Based on the file enum system, files are categorized as:
- **Safety Documents:** Basic safety and health training certificates
- **Registration Documents:** Personal information consent, training completion forms
- **Organization-Specific:** Contractor, Partner Company, or TongPlace specific files
- **General Documents:** Other miscellaneous files with 10-file limits per category

---

## 7. Error Handling

### Standard Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request: Invalid file UUID format",
  "error": "Bad Request"
}
```

#### 401 Unauthorized  
```json
{
  "statusCode": 401,
  "message": "Unauthorized: Invalid or expired token",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden: Insufficient permissions to update this file",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Not Found: file.",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict: File update conflicts with existing data",
  "error": "Conflict"
}
```

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout: Operation exceeded time limit",
  "error": "Request Timeout"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests: Rate limit exceeded",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error: Database transaction failed",
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service Unavailable: Temporary system unavailability",
  "error": "Service Unavailable"
}
```

### Error Scenarios
- **Invalid File UUID:** File not found or UUID format invalid
- **Permission Denied:** User lacks access to update the specific file
- **Transaction Failure:** Database transaction rollback due to constraint violations
- **Concurrent Update:** File modified by another process during update
- **Profile Not Found:** Requested profile UUID doesn't exist
- **Sharing Entity Failure:** One or more sharing entity updates fail

---

## 8. Database Operations

### Primary Entity Operations
1. **File Entity Update:**
   ```sql
   UPDATE File SET name = ?, updatedAt = NOW() WHERE uuid = ?
   ```

2. **File Sharing Entity Updates:**
   ```sql
   -- Contractor file sharing updates
   UPDATE FileShareContractorPermissionProfile 
   SET name = ?, updatedAt = NOW() 
   WHERE fileUUID = ?
   
   -- Partner Company file sharing updates  
   UPDATE FileSharePartnerCompanyPermissionProfile 
   SET name = ?, updatedAt = NOW() 
   WHERE fileUUID = ?
   
   -- TongPlace file sharing updates
   UPDATE FileShareTongPlacePermissionProfile 
   SET name = ?, updatedAt = NOW() 
   WHERE fileUUID = ?
   ```

### Transaction Management
- **Isolation Level:** READ_COMMITTED
- **Transaction Scope:** Complete file update and all sharing entity updates
- **Rollback Triggers:** Any individual update failure triggers complete rollback
- **Concurrency Control:** Optimistic locking with version checking

### Entity Relationships
```
File (1) -> (N) FileShareContractorPermissionProfile
File (1) -> (N) FileSharePartnerCompanyPermissionProfile  
File (1) -> (N) FileShareTongPlacePermissionProfile
File (N) -> (1) Profile
File (N) -> (1) User
```

### Query Performance Considerations
- **Parallel Execution:** All sharing entity queries execute in parallel
- **Index Usage:** Leverages indexes on fileUUID for efficient lookups
- **Batch Updates:** Multiple sharing entities updated in batched operations
- **Connection Pooling:** Utilizes connection pool for concurrent operations

---

## 9. Integration Points

### AWS S3 Storage Integration
- **File Storage:** Files stored in private S3 buckets
- **URL Generation:** Presigned URLs for secure file access
- **Thumbnail Management:** Automatic thumbnail generation and storage
- **Content Security:** Bucket policies enforce access control

### User Management System
- **Profile Service:** Integration with ProfilesService for user profile data
- **Permission Validation:** Cross-reference with user permission systems
- **Attendance Tracking:** Integration with TongPlaceAttendanceInfosService

### Permission Management
- **Role-Based Access:** Integration with permission profile services
- **Multi-Tenant Security:** Contractor, Partner Company, and TongPlace isolation
- **Access Control Lists:** Dynamic permission checking across entities

### File Sharing Services
- **Contractor Sharing:** FileShareContractorPermissionProfilesService
- **Partner Company Sharing:** FileSharePartnerCompanyPermissionProfilesService  
- **TongPlace Sharing:** FileShareTongPlacePermissionProfilesService

### Related API Dependencies
- **File Creation:** POST /v1/files endpoint for initial file upload
- **File Deletion:** DELETE /v1/files/{fileUUID} for file removal
- **Profile Management:** Profile-related endpoints for user data
- **Permission Management:** Permission profile endpoints for access control

---

## 10. Performance Considerations

### Optimization Strategies
1. **Parallel Processing:** All file sharing entity updates execute concurrently
2. **Selective Updates:** Only modified fields are updated in database
3. **Efficient Queries:** Uses optimized select queries with specific field selection
4. **Transaction Batching:** Groups related operations in single transactions

### Caching Strategy
- **File Metadata Caching:** Recent file information cached in Redis
- **Permission Caching:** User permission data cached for quick access validation
- **Profile Data Caching:** Frequently accessed profile information cached

### Scalability Considerations
- **Connection Pooling:** Database connections managed through pool
- **Query Optimization:** Indexed queries for file and permission lookups
- **Horizontal Scaling:** Stateless design supports load balancing
- **Resource Allocation:** Configurable timeout settings for long-running operations

### Performance Metrics
- **Average Response Time:** < 200ms for standard file updates
- **Concurrent Request Handling:** Supports 100+ concurrent file updates
- **Transaction Throughput:** 500+ file updates per minute under normal load
- **Error Rate:** < 0.1% under normal operating conditions

### Bottleneck Identification
- **Database Lock Contention:** Multiple updates to same file sharing entities
- **S3 API Limits:** Potential throttling on high-volume file operations
- **Transaction Deadlocks:** Complex multi-entity updates may cause deadlocks
- **Memory Usage:** Large file sharing networks consume significant memory

---

## 11. Security & Compliance

### Data Protection Measures
1. **JWT Token Validation:** Comprehensive token verification with multiple checks
2. **UUID Validation:** Strict UUID v4 format validation for all identifiers
3. **Input Sanitization:** All input parameters validated and sanitized
4. **SQL Injection Prevention:** Parameterized queries prevent injection attacks

### Access Control Implementation
- **Authentication Required:** All requests must include valid JWT token
- **User Verification:** Token-based user identity verification against database
- **Permission Boundaries:** Users can only update files within their access scope
- **Multi-Tenant Isolation:** Strict separation between organizational entities

### File Security
- **Private S3 Storage:** Files stored in private buckets with access controls
- **Presigned URLs:** Time-limited access URLs for secure file retrieval
- **File Type Validation:** Strict file type checking based on business requirements
- **Virus Scanning:** Integration with file scanning services for malware detection

### Audit and Compliance
- **Activity Logging:** All file update operations logged with user context
- **Change Tracking:** File modification history maintained for audit trails
- **Compliance Standards:** Adheres to construction industry data protection standards
- **Data Retention:** File versioning and retention policies implemented

### GDPR and Privacy Compliance
- **Personal Data Protection:** Proper handling of personal information in files
- **Right to Deletion:** Support for file deletion requests from data subjects
- **Data Minimization:** Only necessary file metadata stored and processed
- **Consent Management:** File sharing permissions respect user consent preferences

### Security Monitoring
- **Failed Authentication Tracking:** Monitor and alert on authentication failures
- **Suspicious Activity Detection:** Unusual file access patterns trigger alerts
- **Rate Limiting:** Protection against abuse and denial-of-service attacks
- **Error Rate Monitoring:** High error rates trigger security investigation protocols

---

## API Integration Notes

**Related Endpoints:**
- `POST /v1/files` - Create new files
- `GET /v1/files/{fileUUID}` - Retrieve file information
- `DELETE /v1/files/{fileUUID}` - Remove files
- `GET /v1/profiles` - User profile management
- `GET /v1/tong-place-permissions` - TongPlace permission management

**Client Implementation Guidelines:**
- Implement proper error handling for all documented error responses
- Use appropriate retry logic with exponential backoff for transient failures
- Cache JWT tokens appropriately and handle token refresh
- Validate file UUIDs on client side before API calls
- Handle conditional response formats based on profile UUID parameters

**Testing Recommendations:**
- Test file update operations across all sharing entity types
- Verify proper error handling for invalid file UUIDs
- Test concurrent file update scenarios for race condition handling
- Validate response format variations based on profile UUID parameters
- Performance test with large numbers of file sharing relationships