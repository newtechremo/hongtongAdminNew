# PATCH /v1/profiles/file-share-other-file-into-tong-place

## 📋 Overview
**Cross-Site File Sharing for Construction Teams**

This endpoint enables authenticated users to share their personal profile files (OTHER_FILE type) across multiple construction sites (TongPlaces). It's designed for construction teams who need to distribute safety documents, certifications, or other relevant files to multiple job sites efficiently while maintaining proper access control and file quotas.

- **Method**: `PATCH`
- **Path**: `/v1/profiles/file-share-other-file-into-tong-place`
- **Content Type**: `application/json`
- **Controller**: `ProfilesController.fileShareOtherFileIntoTongPlace`

## 🔒 Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification  
- `JWTUserGuard` - JWT token validation

### Authentication Requirements
- **Bearer Token**: Required in `Authorization` header
- **Token Type**: Access token with subject `ACCESS_TOKEN`
- **User Status**: Active user account required
- **Permission Requirements**: User must have TongPlace permission profiles for target sites

## 📥 Request Specification

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Body (JSON)
```json
{
  "userUUID": "550e8400-e29b-41d4-a716-446655440000",
  "fileUUID": "123e4567-e89b-12d3-a456-426614174000", 
  "tongPlaceUUIDList": [
    "789e4567-e89b-12d3-a456-426614174001",
    "789e4567-e89b-12d3-a456-426614174002",
    "789e4567-e89b-12d3-a456-426614174003"
  ]
}
```

### Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userUUID` | `string` | ✅ | UUID v4 of the file owner |
| `fileUUID` | `string` | ✅ | UUID v4 of the file to be shared |
| `tongPlaceUUIDList` | `string[]` | ✅ | Array of TongPlace UUIDs to share the file to |

### Business Rules
- **File Type Restriction**: Only `OTHER_FILE` type files can be shared via this endpoint
- **File Quota Enforcement**: Maximum 10 `TONG_PLACE_OTHER_FILE` files per TongPlace per user
- **Permission Validation**: User must have active TongPlace permission profiles for all target sites

## 📤 Response Specification

### Success Response (200 OK)
```json
true
```

### Response Details
- **Type**: `boolean`
- **Success Value**: `true` - Indicates successful file sharing across all specified TongPlaces
- **Note**: Simple boolean response confirms completion of all sharing operations

## 🚨 Error Responses

### 400 Bad Request - File Quota Exceeded
```json
{
  "message": "Bad request. 789e4567-e89b-12d3-a456-426614174001 other file max length is 10.",
  "statusCode": 400,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

### 404 Not Found - Missing Permission Profile
```json
{
  "message": "Not found. tong place permission profile.",
  "statusCode": 404,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized request.",
  "statusCode": 401,
  "type": "COMMON_MEMBER"
}
```

### Common Error Causes
- **File Quota Exceeded**: TongPlace already has 10 `TONG_PLACE_OTHER_FILE` files for this user
- **Missing Permission Profile**: User doesn't have access to specified TongPlace
- **File Already Shared**: File share already exists (operation succeeds silently)
- **Invalid File Type**: File is not of type `OTHER_FILE`
- **Invalid UUIDs**: Malformed UUID format in request

## 🏗️ Business Logic & Workflow

### 1. File Sharing Process Flow
```mermaid
graph TD
    A[Share Request] --> B[Validate Request Parameters]
    B --> C[Iterate Through TongPlace List]
    C --> D[Find TongPlace Permission Profile]
    D --> E{Profile Exists?}
    E -->|No| F[Throw Not Found Error]
    E -->|Yes| G[Check Existing File Share]
    G --> H{Already Shared?}
    H -->|Yes| I[Skip Creation - Continue]
    H -->|No| J[Count Existing TongPlace Other Files]
    J --> K{Quota Exceeded?}
    K -->|Yes| L[Throw Bad Request Error]
    K -->|No| M[Create File Share Record]
    M --> N[Continue to Next TongPlace]
    I --> N
    N --> O{More TongPlaces?}
    O -->|Yes| C
    O -->|No| P[Return Success]
    F --> Q[Return Error]
    L --> Q
```

### 2. Permission Profile Validation
For each target TongPlace, the system:
1. **Retrieves TongPlace Permission Profile**: Validates user has access to the construction site
2. **Checks Profile Status**: Ensures the permission profile is active and valid
3. **Validates File Access**: Confirms user owns the file being shared

### 3. File Quota Management
```typescript
// Quota check per TongPlace
const existingFiles = await findAllFileShareTongPlacePermissionProfile({
  userUUID: userUUID,
  type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
  tongPlacePermissionProfileUUID: profileUUID
});

if (existingFiles.length >= 10) {
  throw new BadRequestException({
    message: `${tongPlaceUUID} other file max length is 10.`
  });
}
```

### 4. File Share Creation Logic
```typescript
// Create new file share if it doesn't exist
const createFileShareParams = new CreateFileShareDto({
  ...file,
  fileUUID: file.uuid,
  userUUID: userUUID,
  tongPlacePermissionProfileUUID: tongPlaceProfile.uuid,
  type: FILE_ENUM.TONG_PLACE_OTHER_FILE
});

await createFileShareTongPlacePermissionProfile(createFileShareParams);
```

## 🔄 Integration Points

### Database Transaction
- **Scope**: Full file sharing operation across all TongPlaces
- **Atomicity**: Either all shares succeed or entire operation rolls back
- **Error Handling**: Comprehensive error serialization with detailed logging

### Service Dependencies
- **TongPlacePermissionProfilesService**: Validates user access to construction sites
- **FileShareTongPlacePermissionProfilesService**: Manages file sharing relationships
- **FilesService**: Retrieves original file metadata for sharing

### File System Integration
- **File Type Conversion**: Original `OTHER_FILE` becomes `TONG_PLACE_OTHER_FILE` when shared
- **Metadata Preservation**: All original file properties (name, URL, thumbnail) are maintained
- **Access Control**: Shared files inherit TongPlace-specific access permissions

## 🛡️ Security Considerations

### Access Control Validation
- **Permission Profile Check**: Ensures user has legitimate access to target TongPlaces
- **File Ownership Verification**: Confirms user owns the file being shared
- **Site-Specific Access**: Each TongPlace maintains separate access controls

### Multi-Tenant Security
- **User Isolation**: File shares are scoped to specific user and TongPlace combinations
- **Profile Validation**: Active permission profiles required for all sharing operations
- **Audit Trail**: Complete transaction logging for security compliance

### Data Integrity
- **Referential Integrity**: File shares maintain proper foreign key relationships
- **Quota Enforcement**: Prevents resource abuse through file count limits
- **Duplication Prevention**: Silently handles attempts to share already-shared files

## 📊 Construction Safety Integration

### Document Distribution Workflow
- **Safety Document Sharing**: Enables distribution of safety certificates, permits, and compliance documents
- **Multi-Site Compliance**: Workers can share required documents across multiple construction sites
- **Centralized Management**: Users maintain single source of truth for their safety documents

### Regulatory Compliance
- **Document Availability**: Ensures safety documents are accessible at all relevant job sites
- **Audit Requirements**: Supports regulatory inspections by maintaining document accessibility
- **Version Control**: Original file metadata ensures document authenticity across sites

### Team Coordination
- **Cross-Site Projects**: Enables workers involved in multiple construction sites to share relevant documents
- **Contractor Integration**: Supports subcontractor teams working across multiple TongPlaces
- **Resource Optimization**: Reduces document duplication while maintaining site-specific access

## 🔧 Implementation Notes

### Performance Optimizations
- **Sequential Processing**: TongPlace processing is sequential to handle errors gracefully
- **Early Exit**: Process stops immediately on first error to prevent partial state
- **Resource Limits**: File quota checks prevent excessive resource consumption

### Error Handling Strategy
- **Granular Error Messages**: Include specific TongPlace UUID in quota error messages
- **Fail-Fast Pattern**: Stop processing on first validation failure
- **Transaction Rollback**: Database transaction ensures data consistency on errors

### Business Logic Considerations
- **Idempotent Operations**: Multiple calls with same parameters don't create duplicates
- **File Type Transformation**: Automatic conversion from `OTHER_FILE` to `TONG_PLACE_OTHER_FILE`
- **Metadata Inheritance**: Shared files maintain all original file properties

## 📋 Usage Examples

### cURL Request
```bash
curl -X PATCH \
  'https://api.example.com/v1/profiles/file-share-other-file-into-tong-place' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "userUUID": "550e8400-e29b-41d4-a716-446655440000",
    "fileUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUIDList": [
      "789e4567-e89b-12d3-a456-426614174001",
      "789e4567-e89b-12d3-a456-426614174002"
    ]
  }'
```

### JavaScript Fetch
```javascript
const shareFileRequest = {
  userUUID: '550e8400-e29b-41d4-a716-446655440000',
  fileUUID: '123e4567-e89b-12d3-a456-426614174000',
  tongPlaceUUIDList: [
    '789e4567-e89b-12d3-a456-426614174001',
    '789e4567-e89b-12d3-a456-426614174002'
  ]
};

const response = await fetch('/v1/profiles/file-share-other-file-into-tong-place', {
  method: 'PATCH',
  headers: {
    'Authorization': 'Bearer ' + accessToken,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(shareFileRequest)
});

const success = await response.json(); // Returns: true
```

### Real-World Use Case
```javascript
// Construction worker sharing safety certificate across multiple sites
const shareComplianceDocument = async (workerUUID, certificationFileUUID, jobSites) => {
  try {
    const result = await fetch('/v1/profiles/file-share-other-file-into-tong-place', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userUUID: workerUUID,
        fileUUID: certificationFileUUID,
        tongPlaceUUIDList: jobSites
      })
    });
    
    if (result.ok) {
      console.log('Safety document shared successfully across all job sites');
      return await result.json();
    }
  } catch (error) {
    console.error('Failed to share safety document:', error);
  }
};
```

## 📈 Monitoring & Analytics

### Key Metrics to Track
- **File Share Success Rate**: Percentage of successful sharing operations
- **Quota Violations**: Frequency of file quota exceeded errors
- **Cross-Site Sharing Patterns**: Analysis of multi-site document distribution
- **Permission Profile Coverage**: Sites without proper user permissions

### Operational Considerations
- **Storage Impact**: Monitor S3 storage usage from increased file sharing
- **Database Performance**: Track query performance for file share lookups
- **Error Pattern Analysis**: Identify common failure scenarios for UX improvements

---

**Related Endpoints:**
- `POST /v1/profiles/basic-safety-and-health-training-certificate` - Upload safety certificates
- `GET /v1/profiles/me` - Get profile with shared file information  
- `GET /v1/tong-place-permission-profiles/search/workers-with-files` - Search workers with files
- `PATCH /v1/profiles/` - Update profile and manage OTHER_FILE files