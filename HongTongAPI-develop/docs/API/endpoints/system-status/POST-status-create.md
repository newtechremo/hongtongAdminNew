# POST /v1/status

Create a new system status record for monitoring server health and operational announcements.

## Overview

This endpoint allows back office administrators to create new system status records. It supports two types of statuses:
1. **Normal Announcements**: General system announcements that don't affect operational status
2. **System Status Updates**: Operational status changes (maintenance, hotfixes, normal operations)

The endpoint handles file uploads for announcements and automatically manages status transitions based on health status values.

## Authentication

**Required:** Yes  
**Type:** JWT Back Office Admin Authentication  
**Guard:** `JWTBackOfficeAdminGuard`

Only back office administrators can create system status records.

## HTTP Request

```
POST /v1/status
```

## Content Type

```
multipart/form-data
```

## Request Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `description` | `string` | Yes | Status description content |
| `title` | `string` | No | Optional title for the status |
| `healthStatus` | `HealthStatusEnum` | No | System health status (required for non-announcements) |
| `isNormalAnnouncement` | `boolean` | No | Whether this is a normal announcement (default: false) |
| `issuedAt` | `string` | No | ISO timestamp when status is issued |
| `estimatedCompletionTime` | `string` | No | ISO timestamp for estimated completion |
| `parentStatusUUID` | `string` | No | UUID of parent status (for extensions) |
| `files` | `File[]` | No | Attachment files (max 5 files) |

### HealthStatusEnum Values

| Value | Description |
|-------|-------------|
| `OperatingNormally` | System is operating normally |
| `ApplyingHotfix` | System is applying a hotfix |
| `InMaintenanceMode` | System is in maintenance mode |

### Important Business Rules

1. **Normal Announcements**:
   - Set `isNormalAnnouncement: true`
   - Do NOT set `healthStatus` (will be null)
   - Can include file attachments

2. **System Status Updates**:
   - Do NOT set `isNormalAnnouncement` (will be false)
   - Must specify appropriate `healthStatus`
   - Cannot be used with `isNormalAnnouncement: true`

## Request Headers

```http
Authorization: Bearer <admin_jwt_token>
Content-Type: multipart/form-data
```

## File Upload Details

- **Maximum Files**: 5 files per request
- **Field Name**: `files`
- **Storage**: AWS S3 public bucket
- **Filename Encoding**: Supports UTF-8 filenames (converted from latin1)
- **Allowed for**: Normal announcements primarily

## Response Format

### Success Response (201 Created)

```json
{
  "status": {
    "id": 1,
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "title": "System Maintenance",
    "authorName": "관리자",
    "description": "Scheduled maintenance for database optimization",
    "isNormalAnnouncement": false,
    "isClosed": false,
    "healthStatus": "InMaintenanceMode",
    "issuedAt": "2024-01-15T09:00:00.000Z",
    "closedAt": null,
    "estimatedCompletionTime": "2024-01-15T11:00:00.000Z",
    "parentStatusUUID": null,
    "files": null,
    "createdAt": "2024-01-15T08:55:00.000Z",
    "updatedAt": "2024-01-15T08:55:00.000Z"
  }
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `status` | `StatusBaseResponse` | Created status record |

#### StatusBaseResponse Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Unique identifier |
| `uuid` | `string` | UUID of the status record |
| `title` | `string \| null` | Optional title for the status |
| `authorName` | `string` | Name of the admin (set to "관리자") |
| `description` | `string \| null` | Detailed description of the status |
| `isNormalAnnouncement` | `boolean` | Whether this is a normal announcement |
| `isClosed` | `boolean` | Whether the status is closed (always false for new records) |
| `healthStatus` | `HealthStatusEnum \| null` | System health status |
| `issuedAt` | `string \| null` | ISO timestamp when status was issued |
| `closedAt` | `string \| null` | ISO timestamp when closed (null for new records) |
| `estimatedCompletionTime` | `string \| null` | Estimated completion time |
| `parentStatusUUID` | `string \| null` | UUID of parent status |
| `files` | `StatusFileType[] \| null` | Uploaded file information |
| `createdAt` | `string` | ISO timestamp of creation |
| `updatedAt` | `string` | ISO timestamp of last update |

#### StatusFileType Structure

```json
{
  "name": "document.pdf",
  "srcURL": "https://s3.amazonaws.com/bucket/path/to/file",
  "distURL": "https://s3.amazonaws.com/bucket/path/to/file"
}
```

## Business Logic

### Status Creation Types

#### 1. Normal Announcement (`isNormalAnnouncement: true`)
- Creates general announcements
- `healthStatus` is set to null
- Supports file attachments
- Does not affect system operational status

#### 2. Operating Normally Status (`healthStatus: "OperatingNormally"`)
- Indicates system is back to normal operation
- **Automatically closes** all open non-normal statuses
- Updates all `isClosed: false` records with `healthStatus != "OperatingNormally"` to `isClosed: true`

#### 3. Maintenance/Hotfix Status (`healthStatus: "InMaintenanceMode" | "ApplyingHotfix"`)
- Indicates system is undergoing maintenance or applying hotfixes
- Can be extended with child statuses if work takes longer than expected
- If `parentStatusUUID` is provided, creates a child status linked to the parent
- Default estimated completion time is 30 minutes from creation if not specified

### Parent-Child Status Relationships

When creating an extension status (`parentStatusUUID` provided):
1. Finds the parent status record
2. Creates the child status
3. Links child to parent via `parentStatus` and `childStatusHistoryList`
4. Uses database transaction for consistency

### File Processing

When files are uploaded:
1. Files are uploaded to S3 public bucket with status prefix
2. Original filenames are preserved with proper UTF-8 encoding
3. Both `srcURL` and `distURL` point to the same S3 location
4. File metadata is stored as JSON in the database

## Example Requests

### Create Normal Announcement with Files
```bash
curl -X POST "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "description=Important system announcement" \
  -F "title=Service Update Notice" \
  -F "isNormalAnnouncement=true" \
  -F "files=@announcement.pdf" \
  -F "files=@update_guide.png"
```

### Create Maintenance Status
```bash
curl -X POST "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "description=Database optimization maintenance" \
  -F "title=Scheduled Maintenance" \
  -F "healthStatus=InMaintenanceMode" \
  -F "issuedAt=2024-01-15T09:00:00.000Z" \
  -F "estimatedCompletionTime=2024-01-15T11:00:00.000Z"
```

### Create Hotfix Status
```bash
curl -X POST "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "description=Critical security hotfix" \
  -F "title=Security Update" \
  -F "healthStatus=ApplyingHotfix" \
  -F "estimatedCompletionTime=2024-01-15T10:30:00.000Z"
```

### Create Status Extension
```bash
curl -X POST "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "description=Maintenance extended due to unexpected issues" \
  -F "title=Maintenance Extension" \
  -F "healthStatus=InMaintenanceMode" \
  -F "parentStatusUUID=550e8400-e29b-41d4-a716-446655440000" \
  -F "estimatedCompletionTime=2024-01-15T13:00:00.000Z"
```

### Mark System as Operating Normally
```bash
curl -X POST "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "description=All systems are now operating normally" \
  -F "title=Maintenance Complete" \
  -F "healthStatus=OperatingNormally"
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "description must be a string",
    "healthStatus must be a valid enum value"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource"
}
```

### 404 Not Found (when parentStatusUUID doesn't exist)
```json
{
  "statusCode": 404,
  "message": "Parent status not found"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while creating status"
}
```

## Use Cases

1. **Maintenance Notifications**: Inform users about scheduled maintenance windows
2. **Hotfix Announcements**: Notify about critical security or bug fixes
3. **System Recovery**: Mark system as operational after maintenance
4. **General Announcements**: Share important system or service updates
5. **Extended Operations**: Create child statuses when work takes longer than expected
6. **File Distribution**: Share documents and guides with system announcements

## Important Notes

- **Author Name**: Automatically set to "관리자" (administrator) for all created statuses
- **Mutual Exclusivity**: `healthStatus` and `isNormalAnnouncement: true` cannot be used together
- **Auto-Close Logic**: Creating `OperatingNormally` status automatically closes all open operational issues
- **Transaction Safety**: Parent-child status creation uses database transactions
- **File Limits**: Maximum 5 files per status record
- **Default Timing**: Maintenance operations default to 30-minute duration if not specified
- **S3 Storage**: All uploaded files are stored in public S3 bucket with proper prefixing