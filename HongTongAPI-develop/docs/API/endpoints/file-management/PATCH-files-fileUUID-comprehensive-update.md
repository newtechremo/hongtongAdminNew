# PATCH /files/{fileUUID} - Comprehensive File Update API

## Overview
Updates file metadata with comprehensive profile and permission integration. This advanced file management API handles complex file updates across multiple permission contexts (contractor, partner company, and TongPlace), enabling granular control over file sharing and metadata management.

## Business Context
- **Purpose**: Provides comprehensive file metadata updates with cross-profile permission synchronization
- **Primary Users**: Contractors, partner companies, TongPlace administrators, file owners
- **Business Impact**: Critical for maintaining file organization, ensuring proper permission inheritance, and enabling seamless file management across organizational boundaries

## Technical Specifications

### HTTP Method & Endpoint
```
PATCH /files/{fileUUID}
```

### Authentication Requirements
- **Authentication**: Required (Bearer Token)
- **Guard**: `JWTUserGuard` with `HealthStatusCheckGuard`
- **Authorization Level**: File owner or authorized user with file access permissions

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `fileUUID` | UUID v4 | Yes | Unique identifier of the file to update |

### Request Body Schema

```typescript
interface UpdateFileRequest {
  name?: string;                                // Display name for the file
  profileUUID?: string;                         // Basic profile UUID for return context
  tongPlacePermissionProfileUUID?: string;      // TongPlace profile UUID for return context
}
```

### Request Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | string | No | File display name (e.g., "기초안전보건교육증") |
| `profileUUID` | UUID v4 | No | Basic profile UUID for return context |
| `tongPlacePermissionProfileUUID` | UUID v4 | No | TongPlace profile UUID for return context |

### Request Examples

#### Basic File Name Update
```bash
curl -X PATCH "https://api.example.com/files/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer {jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Safety Certificate"
  }'
```

#### Update with Profile Context
```bash
curl -X PATCH "https://api.example.com/files/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer {jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Construction Safety Training",
    "profileUUID": "987fcdeb-51a2-43d1-b567-123456789abc"
  }'
```

#### Update with TongPlace Permission Profile
```bash
curl -X PATCH "https://api.example.com/files/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer {jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Site-Specific Document",
    "tongPlacePermissionProfileUUID": "456789ab-cdef-4321-8765-fedcba987654"
  }'
```

### Response Schemas

#### Success Response (200) - Basic Profile Context
```typescript
interface ProfileContextResponse {
  profileUUID: string;
  userUUID: string;
  name: string;
  phoneNumber: string;
  email: string;
  profileImageUrl?: string;
  files?: FileInfo[];
  // ... additional profile fields
}
```

#### Success Response (200) - TongPlace Permission Profile Context
```typescript
interface TongPlacePermissionProfileResponse {
  tongPlacePermissionProfileUUID: string;
  tongPlaceUUID: string;
  userUUID: string;
  profileData: {
    name: string;
    phoneNumber: string;
    email: string;
    // ... profile details
  };
  files: FileInfo[];
  attendanceInfo?: AttendanceInfo;
  permissions: PermissionInfo[];
}
```

#### Success Response (200) - File-Only Update
```typescript
interface FileUpdateResponse {
  fileUUID: string;
  name: string;
  type: string;
  url: string;
  thumbnailUrl?: string;
  createdAt: string;
  updatedAt: string;
  userUUID: string;
}
```

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid UUID format for fileUUID parameter",
  "error": "Bad Request"
}
```

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Unauthorized access. Valid authentication token required",
  "error": "Unauthorized"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to update this file",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "File not found with the provided UUID",
  "error": "Not Found"
}
```

**404 Not Found - Profile Context**
```json
{
  "statusCode": 404,
  "message": "tong place permission profile not found",
  "error": "Not Found"
}
```

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Transaction failed during file update",
  "error": "Internal Server Error"
}
```

## Implementation Details

### Service Architecture
```typescript
async updateFile(
  params: FindFileDto,
  body: UpdateFileDto
): Promise<ProfileData | TongPlacePermissionProfileData | FileData>
```

### Transaction Processing
1. **File Validation**: Verify file exists and user has update permissions
2. **Core File Update**: Update file metadata in the database
3. **Permission Profile Sync**: Update all associated permission profiles:
   - Contractor permission profiles
   - Partner company permission profiles
   - TongPlace permission profiles
4. **Return Context Resolution**: Based on request parameters, return appropriate context:
   - Basic profile data (if `profileUUID` provided)
   - TongPlace permission profile data (if `tongPlacePermissionProfileUUID` provided)
   - Updated file data (default)

### Database Operations
```sql
-- Core file update
UPDATE files SET name = ?, updated_at = NOW() WHERE file_uuid = ?;

-- Permission profile synchronization
UPDATE file_share_contractor_permission_profiles SET name = ? WHERE file_uuid = ?;
UPDATE file_share_partner_company_permission_profiles SET name = ? WHERE file_uuid = ?;
UPDATE file_share_tong_place_permission_profiles SET name = ? WHERE file_uuid = ?;
```

### Cross-Service Integration
- **Files Service**: Core file metadata management
- **Profiles Service**: User profile data retrieval
- **TongPlace Permission Profiles Service**: TongPlace-specific profile management
- **File Share Services**: Permission profile synchronization across all organizational levels

## Permission Management

### Access Control Logic
```typescript
// File ownership verification
const file = await this.filesService.findOneFile({ fileUUID }, queryRunner);

// Permission validation through associated profiles
const permissionChecks = await Promise.all([
  checkContractorPermissions(userUUID, fileUUID),
  checkPartnerCompanyPermissions(userUUID, fileUUID), 
  checkTongPlacePermissions(userUUID, fileUUID)
]);
```

### Permission Profile Synchronization
- **Contractor Profiles**: Updates propagated to all contractor-level file shares
- **Partner Company Profiles**: Updates applied to partner company file sharing contexts
- **TongPlace Profiles**: Site-specific file sharing permissions updated

## Usage Patterns

### Basic File Renaming
```javascript
const updateFile = async (fileUUID, newName) => {
  const response = await fetch(`/files/${fileUUID}`, {
    method: 'PATCH',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name: newName })
  });
  return response.json();
};
```

### Profile-Context Update
```javascript
const updateFileWithProfile = async (fileUUID, updates, profileUUID) => {
  const response = await fetch(`/files/${fileUUID}`, {
    method: 'PATCH',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      ...updates,
      profileUUID: profileUUID
    })
  });
  return response.json();
};
```

### TongPlace-Context Update
```javascript
const updateFileForSite = async (fileUUID, updates, siteProfileUUID) => {
  const response = await fetch(`/files/${fileUUID}`, {
    method: 'PATCH',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      ...updates,
      tongPlacePermissionProfileUUID: siteProfileUUID
    })
  });
  return response.json();
};
```

## Performance Considerations

### Transaction Management
- Uses `executeQueryWithTransaction` for atomic operations
- Ensures data consistency across multiple table updates
- Automatic rollback on any operation failure

### Concurrent Update Handling
- Database-level locking prevents concurrent modification conflicts
- Transaction isolation ensures data consistency

### Bulk Permission Updates
- Parallel processing of permission profile updates using `Promise.all`
- Optimized for scenarios with multiple file sharing contexts

## Integration Points

### File Sharing System
- Automatically propagates metadata changes to all sharing contexts
- Maintains permission inheritance across organizational boundaries
- Supports granular file access control

### Profile Management
- Integrates with user profile system for context-aware responses
- Supports both basic and organization-specific profile contexts

### Audit and Compliance
- Transaction-based updates provide audit trail
- Maintains data integrity across complex permission structures

## Monitoring & Observability

### Key Metrics
- **Update Success Rate**: Monitor transaction completion rates
- **Permission Sync Performance**: Track propagation latency across profiles
- **Context Resolution Time**: Monitor profile data retrieval performance

### Error Tracking
- **Transaction Failures**: Database rollback scenarios
- **Permission Conflicts**: Access control violations
- **Profile Resolution Errors**: Context-specific data retrieval failures

## Security Considerations

### Data Validation
- UUID format validation for all identifier parameters
- Input sanitization for file name updates
- Permission boundary enforcement

### Access Control
- Multi-layered permission verification
- File ownership validation
- Organization-specific access restrictions

### Transaction Security
- Atomic operations prevent partial updates
- Rollback mechanisms ensure data consistency
- Audit trail for compliance requirements

---

**File Location**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/files/files.controller.ts:129`  
**Service Method**: `filesService.updateFile()`  
**Transaction Wrapper**: `executeQueryWithTransaction()`  
**Last Updated**: 2025-08-27