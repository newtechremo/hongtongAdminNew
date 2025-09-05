# File Metadata Update API

**API Endpoint**: `PATCH /v1/files/{fileUUID}`  
**API Name**: File metadata and permission updates  
**Category**: File Management  
**Priority**: Critical  
**Last Updated**: 2025-08-22

## Overview

Updates file metadata and permissions while maintaining cross-profile synchronization. This API handles comprehensive file management including permission profiles across contractors, partner companies, and TongPlaces with transactional integrity.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication validation

## Request Specification

### HTTP Method
```
PATCH
```

### Route Pattern
```
/v1/files/{fileUUID}
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `fileUUID` | string (UUID v4) | Yes | Unique identifier of the file to update |

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for authentication |
| `Content-Type` | string | Yes | Must be `application/json` |

### Request Body

```typescript
{
  name?: string;                                    // Updated file display name
  profileUUID?: string;                            // Profile UUID to return with response
  tongPlacePermissionProfileUUID?: string;         // TongPlace permission profile UUID to return
}
```

#### Field Descriptions

- **name** (optional): Display name for the file (e.g., "기초안전보건교육증" - Basic Safety Health Training Certificate)
- **profileUUID** (optional): When provided, response includes the complete profile with file list
- **tongPlacePermissionProfileUUID** (optional): When provided, response includes TongPlace permission profile with files and attendance info

## Response Specification

### Success Response (200 OK)

The response structure varies based on the request body parameters:

#### Standard File Update Response
```typescript
{
  uuid: string;                    // File UUID
  name: string;                    // Updated file name
  type: string;                    // File type
  url: string;                     // File URL
  thumbnail_url?: string;          // Thumbnail URL if available
  createdAt: string;               // ISO timestamp
  updatedAt: string;               // ISO timestamp
  // Additional file metadata...
}
```

#### Profile Response (when profileUUID provided)
```typescript
{
  uuid: string;                    // Profile UUID
  userUUID: string;                // Associated user UUID
  fileList: Array<{               // Complete file list for profile
    uuid: string;
    name: string;
    type: string;
    url: string;
    // File details...
  }>;
  // Additional profile data...
}
```

#### TongPlace Permission Profile Response (when tongPlacePermissionProfileUUID provided)
```typescript
{
  tongPlacePermissionProfile: {
    uuid: string;                  // TongPlace permission profile UUID
    userUUID: string;              // Associated user UUID
    tongPlaceUUID: string;         // Associated TongPlace UUID
    fileShareTongPlacePermissionProfileList: Array<{
      // File sharing permission details...
    }>;
    // Additional permission profile data...
  };
  tongPlaceAttendanceInfo: {
    uuid: string;                  // Attendance info UUID
    userUUID: string;              // User UUID
    tongPlaceUUID: string;         // TongPlace UUID
    // Attendance details...
  };
}
```

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
}
```

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

#### 409 Conflict
```typescript
{
  statusCode: 409;
  message: string;
  error: "Conflict";
}
```

#### 408 Request Timeout
```typescript
{
  statusCode: 408;
  message: string;
  error: "Request Timeout";
}
```

#### 429 Too Many Requests
```typescript
{
  statusCode: 429;
  message: string;
  error: "Too Many Requests";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **File Validation**:
   - Validates file exists with provided UUID
   - Verifies user permissions for the file

2. **Transactional Update**:
   - Updates main file record
   - Synchronizes across all permission profiles (contractor, partner company, TongPlace)
   - Ensures data consistency through database transactions

3. **Permission Profile Synchronization**:
   - Updates file share permissions for contractors
   - Updates file share permissions for partner companies  
   - Updates file share permissions for TongPlaces
   - Maintains referential integrity across all profiles

4. **Response Construction**:
   - Returns updated file if no profile UUIDs provided
   - Returns complete profile with files if profileUUID provided
   - Returns TongPlace permission profile with attendance info if tongPlacePermissionProfileUUID provided

### Database Operations

- **Primary Update**: Files table record modification
- **Cascade Updates**: File share permission profiles synchronization
- **Transaction Scope**: Complete operation wrapped in database transaction
- **Rollback Strategy**: Automatic rollback on any operation failure

## Usage Examples

### Basic File Name Update

```bash
curl -X PATCH "https://api.example.com/v1/files/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Safety Training Certificate"
  }'
```

### Update with Profile Return

```bash
curl -X PATCH "https://api.example.com/v1/files/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Safety Training Certificate",
    "profileUUID": "456e7890-e89b-12d3-a456-426614174001"
  }'
```

### Update with TongPlace Permission Profile Return

```bash
curl -X PATCH "https://api.example.com/v1/files/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Safety Training Certificate",
    "tongPlacePermissionProfileUUID": "789e0123-e89b-12d3-a456-426614174002"
  }'
```

## Business Rules & Constraints

### Validation Rules

1. **File UUID**: Must be valid UUID v4 format and exist in system
2. **Profile UUIDs**: When provided, must be valid UUID v4 format and exist in system
3. **Name Field**: Optional string with reasonable length constraints
4. **Permission Verification**: User must have appropriate permissions to update the file

### Business Constraints

1. **Multi-Profile Consistency**: All file share permissions must remain synchronized
2. **Transactional Integrity**: All updates must succeed or all must be rolled back
3. **Permission Inheritance**: File permissions follow organizational hierarchy
4. **Audit Trail**: All file updates are logged for compliance

### Construction Industry Compliance

1. **Document Integrity**: Critical safety documents maintain version history
2. **Access Control**: File permissions align with construction site hierarchy
3. **Regulatory Compliance**: File updates support safety regulation requirements

## Error Handling & Edge Cases

### Common Error Scenarios

1. **File Not Found**: Invalid fileUUID or file doesn't exist
2. **Permission Denied**: User lacks permission to update the file
3. **Profile Not Found**: Provided profile UUIDs don't exist
4. **Transaction Failure**: Database inconsistency during update operation
5. **Concurrent Updates**: Multiple simultaneous file updates

### Recovery Mechanisms

1. **Automatic Rollback**: Database transactions ensure data consistency
2. **Error Reporting**: Detailed error messages for troubleshooting
3. **Retry Logic**: Transient failures handled with appropriate retry mechanisms

## Integration Notes

### Related Systems

1. **File Storage**: AWS S3 for actual file content
2. **Permission System**: Role-based access control integration
3. **Audit System**: File modification logging
4. **Notification System**: Updates trigger relevant notifications

### Dependencies

1. **Database**: MySQL for file metadata and permissions
2. **Authentication**: JWT token validation system
3. **Authorization**: Role-based permission verification
4. **Transaction Management**: Database transaction coordinator

## Security Considerations

### Data Protection

1. **Authentication**: JWT token validation for all requests
2. **Authorization**: Role-based access control for file operations
3. **Input Validation**: Comprehensive validation of all input parameters
4. **SQL Injection Prevention**: Parameterized queries and ORM usage

### Privacy & Compliance

1. **Data Minimization**: Only necessary data included in responses
2. **Access Logging**: All file access and modifications logged
3. **Retention Policy**: File metadata follows data retention requirements

## Performance Characteristics

### Expected Performance

- **Response Time**: < 500ms for standard updates
- **Throughput**: 100+ requests per second under normal load
- **Database Impact**: Optimized queries with proper indexing
- **Memory Usage**: Efficient object handling for large file lists

### Optimization Strategies

1. **Database Indexing**: Optimized indexes on file UUID and permission relationships
2. **Transaction Optimization**: Minimized transaction scope for better performance
3. **Caching Strategy**: File metadata caching where appropriate
4. **Connection Pooling**: Database connection reuse for efficiency

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

This API serves the critical function of maintaining construction site document integrity. Files often represent safety certificates, training records, and compliance documents that must be accurately tracked across complex organizational structures involving contractors, partner companies, and construction sites.

### Multi-Tenant Architecture

The file permission system supports complex multi-tenant scenarios where files can be shared across different organizational boundaries while maintaining appropriate access controls and audit trails.

### Future Enhancements

1. **Batch Updates**: Support for updating multiple files in a single operation
2. **Version Control**: Enhanced file versioning capabilities
3. **Advanced Permissions**: More granular permission models
4. **Integration APIs**: Enhanced integration with external document management systems