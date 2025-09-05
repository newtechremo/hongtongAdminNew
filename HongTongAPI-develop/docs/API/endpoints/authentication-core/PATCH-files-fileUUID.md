# PATCH /v1/files/{fileUUID}

## Overview

**Endpoint**: `PATCH /v1/files/{fileUUID}`  
**Authentication**: JWT User Guard (Bearer Token Required)  
**Authorization**: HealthStatusCheckGuard + JWTUserGuard  
**Rate Limiting**: Yes - Throttled via Redis-based CommonThrottlerGuard  
**Business Context**: Secure file metadata management with permission-aware sharing across construction organizations

## Business Context

This endpoint provides comprehensive file metadata management within the construction workforce management platform, enabling secure document updates with sophisticated permission propagation across organizational hierarchies. It supports the platform's document management system that handles construction-related files such as safety certificates, training documents, and project materials for 625,000+ construction workers.

### Key Business Functions
- **Document Metadata Management**: Updates file names and properties for construction-related documents
- **Permission-Aware Sharing**: Automatic propagation of updates across contractor, partner company, and construction site permissions
- **Multi-Entity Response Handling**: Flexible response formats based on requested profile information
- **Organizational Boundary Respect**: Ensures file updates comply with permission boundaries
- **Audit Trail Maintenance**: Complete tracking of file modifications for compliance

## Technical Implementation

### File Update Architecture
1. **Authentication Validation**: JWT token verification for user authorization
2. **File Location & Validation**: Locates target file by UUID with existence validation
3. **Metadata Updates**: Applies name and property changes to the primary file record
4. **Permission Propagation**: Updates shared files across all permission profiles
5. **Response Context Selection**: Returns appropriate profile data based on request parameters

### Permission System Integration
- **Multi-Level Sharing**: Files shared across contractor, partner company, and construction site levels
- **Atomic Updates**: Transaction-based consistency across all permission profile updates
- **Profile Context Returns**: Supports returning updated profile information for UI consistency

## Request Specification

### HTTP Method
`PATCH`

### URL Structure
```
/v1/files/{fileUUID}
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `fileUUID` | `string` (UUID v4) | Yes | Unique identifier for the target file |

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | `string` | Yes | Bearer JWT token for user authentication |
| `Content-Type` | `string` | Yes | Must be `application/json` |
| `User-Agent` | `string` | Recommended | Client identification for audit trail |

### Request Body

```json
{
  "name": "Updated Safety Certificate",
  "profileUUID": "550e8400-e29b-41d4-a716-446655440000",
  "tongPlacePermissionProfileUUID": "660e8400-e29b-41d4-a716-446655440001"
}
```

#### Request Body Schema

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `name` | `string` | Optional | Max 255 characters | Updated display name for the file |
| `profileUUID` | `string` (UUID v4) | Optional | Must be valid UUID | Profile UUID to return in response |
| `tongPlacePermissionProfileUUID` | `string` (UUID v4) | Optional | Must be valid UUID | Construction site profile UUID to return in response |

**Note**: At least one field must be provided. If no return profile is specified, the updated file object is returned directly.

### Validation Rules
- **fileUUID Path Parameter**: Must be valid UUID v4 format
- **name Field**: Optional string with maximum length of 255 characters
- **Profile UUIDs**: Must be valid UUID v4 format if provided
- **Authorization**: Valid JWT token with appropriate user permissions
- **Mutual Exclusivity**: Cannot specify both profileUUID and tongPlacePermissionProfileUUID simultaneously

## Response Specification

### Success Response (201 Created)

The response format varies based on the request context:

#### Case 1: Direct File Update (No Profile Specified)
```json
{
  "id": 12345,
  "uuid": "file-550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "name": "Updated Safety Certificate",
  "type": "SAFETY_CERTIFICATE",
  "url": "https://s3.amazonaws.com/bucket/files/safety-cert-v2.pdf",
  "thumbnail_url": "https://s3.amazonaws.com/bucket/thumbnails/safety-cert-v2-thumb.jpg",
  "userUUID": "user-550e8400-e29b-41d4-a716-446655440000",
  "profileId": 67890
}
```

#### Case 2: Profile Context Response (profileUUID specified)
```json
{
  "id": 67890,
  "uuid": "profile-550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2024-01-10T08:00:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "userUUID": "user-550e8400-e29b-41d4-a716-446655440000",
  "name": "김철수",
  "gender": "MALE",
  "birthDate": "1985-03-15",
  "phone": "01012345678",
  "fileList": [
    {
      "id": 12345,
      "name": "Updated Safety Certificate",
      "type": "SAFETY_CERTIFICATE",
      "url": "https://s3.amazonaws.com/bucket/files/safety-cert-v2.pdf"
    }
  ]
}
```

#### Case 3: Construction Site Profile Response (tongPlacePermissionProfileUUID specified)
```json
{
  "tongPlacePermissionProfile": {
    "id": 54321,
    "uuid": "tpp-550e8400-e29b-41d4-a716-446655440000",
    "userUUID": "user-550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "tongplace-550e8400-e29b-41d4-a716-446655440000",
    "fileShareTongPlacePermissionProfileList": [
      {
        "fileUUID": "file-550e8400-e29b-41d4-a716-446655440000",
        "fileName": "Updated Safety Certificate",
        "fileType": "SAFETY_CERTIFICATE",
        "sharedAt": "2024-01-15T10:30:00.000Z"
      }
    ]
  },
  "tongPlaceAttendanceInfo": {
    "id": 98765,
    "userUUID": "user-550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "tongplace-550e8400-e29b-41d4-a716-446655440000",
    "attendanceCount": 45,
    "lastAttendanceDate": "2024-01-14T17:30:00.000Z",
    "role": "SAFETY_MANAGER"
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid file UUID format",
  "error": "Bad Request"
}
```

**Common 400 Scenarios:**
- Invalid UUID format for fileUUID parameter
- Invalid request body structure
- Both profileUUID and tongPlacePermissionProfileUUID specified
- Empty request body with no update fields

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired JWT token",
  "error": "Unauthorized"
}
```

**Occurs when:**
- Missing Authorization header
- Invalid JWT token format
- Expired JWT token
- Token signature verification failure

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "File not found",
  "error": "Not Found"
}
```

**Occurs when:**
- File with specified UUID does not exist
- File exists but user lacks access permissions
- Specified profile UUIDs do not exist

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "System maintenance in progress",
  "error": "Service Unavailable"
}
```

## Security Implementation

### Authentication & Authorization
- **JWT User Guard**: Validates Bearer token and extracts user context
- **Health Status Check**: Ensures system availability before processing
- **Permission Validation**: Verifies user has access to target file
- **Cross-Entity Validation**: Ensures user can access requested profile contexts

### File Access Control
- **Owner-based Access**: Files can only be modified by their owners
- **Permission Boundary Respect**: Updates propagate only within user's permission scope
- **Profile Context Security**: Profile responses filtered by user access rights
- **Audit Trail**: Complete logging of file modification activities

### Transaction Security
- **Atomic Updates**: All file and permission updates in single transaction
- **Rollback Protection**: Failed updates don't leave system in inconsistent state
- **Concurrent Access Handling**: Database-level locking prevents race conditions
- **Error Recovery**: Graceful handling of partial update failures

## Integration Examples

### JavaScript/TypeScript (Web Application)
```typescript
interface FileUpdateRequest {
  name?: string;
  profileUUID?: string;
  tongPlacePermissionProfileUUID?: string;
}

interface FileUpdateResponse {
  // Response varies based on request context
  [key: string]: any;
}

async function updateFile(
  fileUUID: string,
  updates: FileUpdateRequest,
  authToken: string
): Promise<FileUpdateResponse> {
  const response = await fetch(`/v1/files/${fileUUID}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`File update failed: ${error.message}`);
  }

  return await response.json();
}

// Usage examples

// Simple file name update
try {
  const result = await updateFile(
    'file-550e8400-e29b-41d4-a716-446655440000',
    { name: 'Updated Safety Training Certificate' },
    userAuthToken
  );
  console.log('File updated:', result.name);
} catch (error) {
  console.error('Update failed:', error);
}

// Update with profile context
try {
  const result = await updateFile(
    'file-550e8400-e29b-41d4-a716-446655440000',
    { 
      name: 'Latest Safety Certificate',
      profileUUID: 'profile-550e8400-e29b-41d4-a716-446655440000'
    },
    userAuthToken
  );
  console.log('Profile with updated files:', result.fileList);
} catch (error) {
  console.error('Profile update failed:', error);
}

// Update with construction site context
try {
  const result = await updateFile(
    'file-550e8400-e29b-41d4-a716-446655440000',
    { 
      name: 'Site-specific Safety Document',
      tongPlacePermissionProfileUUID: 'tpp-550e8400-e29b-41d4-a716-446655440000'
    },
    userAuthToken
  );
  console.log('Construction site profile updated:', result.tongPlacePermissionProfile);
} catch (error) {
  console.error('Site update failed:', error);
}
```

### cURL Examples
```bash
# Simple file name update
curl -X PATCH "https://api.hongtong.co.kr/v1/files/file-550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Construction Safety Certificate"
  }'

# Update with profile context
curl -X PATCH "https://api.hongtong.co.kr/v1/files/file-550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Latest Safety Training Certificate",
    "profileUUID": "profile-550e8400-e29b-41d4-a716-446655440000"
  }'

# Update with construction site context
curl -X PATCH "https://api.hongtong.co.kr/v1/files/file-550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Site Safety Documentation",
    "tongPlacePermissionProfileUUID": "tpp-550e8400-e29b-41d4-a716-446655440000"
  }'
```

## Business Logic Flow

### File Update Process Flow
```
JWT Authentication → File Lookup → Permission Validation → Metadata Update → Permission Propagation → Response Context → Return Data
        |                |              |                    |                    |                        |               |
   Validate User    Find Target File  Check Access      Update File Name   Update Shared Files    Select Response   Format Output
```

### Permission Propagation Flow
```
Primary File Update → Contractor Permissions → Partner Company Permissions → Construction Site Permissions
        |                      |                        |                            |
   Update Main Record    Update Shared Files      Update Company Shares     Update Site Shares
```

### Response Context Selection Flow
```
Request Analysis → Profile UUID Check → TongPlace UUID Check → Default Response
       |                  |                   |                    |
  Check Parameters   Return Profile Data   Return Site Data   Return File Data
```

## Database Operations

### File Update Transaction
```sql
BEGIN TRANSACTION;

-- Update primary file record
UPDATE files 
SET name = ?, 
    updated_at = NOW()
WHERE uuid = ? 
  AND user_uuid = ?;  -- Ensure ownership

-- Get file sharing relationships
SELECT contractor_permission_profile_uuid, 
       partner_company_permission_profile_uuid,
       tong_place_permission_profile_uuid
FROM file_share_*_permission_profiles 
WHERE file_uuid = ?;

-- Update shared file records
UPDATE file_share_contractor_permission_profiles 
SET file_name = ?, updated_at = NOW()
WHERE file_uuid = ?;

UPDATE file_share_partner_company_permission_profiles 
SET file_name = ?, updated_at = NOW()
WHERE file_uuid = ?;

UPDATE file_share_tong_place_permission_profiles 
SET file_name = ?, updated_at = NOW()
WHERE file_uuid = ?;

COMMIT;
```

### Profile Context Query
```sql
-- Get profile with updated file list
SELECT p.*, 
       f.id as file_id, f.name as file_name, f.type as file_type, f.url as file_url
FROM profiles p
LEFT JOIN files f ON f.user_uuid = p.user_uuid
WHERE p.uuid = ?;
```

### Construction Site Context Query
```sql
-- Get construction site profile with attendance info
SELECT tpp.*, tai.*
FROM tong_place_permission_profiles tpp
LEFT JOIN tong_place_attendance_infos tai 
  ON tai.user_uuid = tpp.user_uuid 
  AND tai.tong_place_uuid = tpp.tong_place_uuid
WHERE tpp.uuid = ?;
```

## Performance Considerations

### Database Optimization
- **Composite Indexes**: Optimized indexes on (file_uuid, user_uuid) for permission checks
- **Foreign Key Indexes**: Efficient lookups for shared file relationships
- **Transaction Scope**: Minimal transaction duration to reduce lock contention

### Caching Strategy
- **File Metadata Cache**: Redis caching for frequently accessed file information
- **Permission Cache**: Cached permission relationships for faster authorization
- **Profile Cache**: User profile information cached for response generation

### Response Time Targets
- **Database Transaction**: < 100ms for all file and sharing updates
- **Profile Query**: < 50ms for profile context retrieval
- **Total Response**: < 300ms end-to-end including context processing

## Construction Industry Context

### Document Management Requirements
- **Safety Certificates**: Updates to safety training and certification documents
- **Project Files**: Construction plan and specification document management
- **Compliance Documents**: Regulatory filing and inspection report updates
- **Training Materials**: Safety education and skills training document management

### Organizational Sharing Patterns
- **Contractor Level**: Document sharing within contractor organization
- **Partner Company Level**: Cross-company document collaboration
- **Construction Site Level**: Site-specific document access and sharing
- **Multi-level Access**: Documents accessible across multiple organizational levels

### Regulatory Compliance
- **Document Versioning**: Audit trail maintenance for regulatory compliance
- **Access Control**: Strict permission boundaries for sensitive documents
- **Data Retention**: Compliance with construction industry document retention requirements
- **International Standards**: Support for various international construction standards

## Related Endpoints

### File Management Operations
- **File Upload**: `POST /v1/files` - Upload new construction documents
- **File Retrieval**: `GET /v1/files/{fileUUID}` - Download file content
- **File Deletion**: `DELETE /v1/files/{fileUUID}` - Remove files with permission checks

### Permission Management
- **Contractor Permissions**: File sharing management at contractor level
- **Partner Company Permissions**: Cross-company file access management
- **Construction Site Permissions**: Site-specific document access control

### Profile & Context APIs
- **Profile Management**: `GET /v1/profiles/me` - User profile information
- **Construction Site Info**: Construction site permission and attendance data
- **Attendance Records**: Worker attendance tracking and validation

## Troubleshooting Guide

### Common Issues

**1. File Not Found**
- **Symptom**: 404 Not Found error
- **Causes**: Invalid fileUUID, deleted file, insufficient permissions
- **Solution**: Verify file UUID and user access permissions

**2. Authentication Failure**
- **Symptom**: 401 Unauthorized error
- **Causes**: Missing/invalid JWT token, expired session
- **Solution**: Refresh authentication token and retry request

**3. Permission Denied**
- **Symptom**: 403 Forbidden (may appear as 404 for security)
- **Causes**: User doesn't own file or lack sharing permissions
- **Solution**: Verify file ownership or request appropriate permissions

**4. Transaction Failures**
- **Symptom**: 500 Internal Server Error with rollback messages
- **Causes**: Database concurrency issues, constraint violations
- **Solution**: Retry request or check for conflicting operations

### Debugging Steps

1. **Verify Authentication**: Ensure JWT token is valid and not expired
2. **Check File Ownership**: Verify user owns or has permission to modify file
3. **Validate UUIDs**: Ensure all UUID parameters are properly formatted
4. **Review Logs**: Check application logs for detailed error information
5. **Test Isolation**: Try updating without profile context to isolate issues

---

**Last Updated**: 2024-08-26  
**API Version**: v1  
**Document Version**: 1.0  
**Contact**: HongTong Platform Team