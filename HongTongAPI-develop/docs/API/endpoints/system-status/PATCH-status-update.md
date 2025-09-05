# PATCH /v1/status

Update an existing system status record to modify its properties or close operational statuses.

## Overview

This endpoint allows back office administrators to modify existing system status records. It supports updating status descriptions, completion times, and most importantly, closing active statuses by setting the `isClosed` flag. The endpoint uses database transactions to ensure data consistency during updates.

## Authentication

**Required:** Yes  
**Type:** JWT Back Office Admin Authentication  
**Guard:** `JWTBackOfficeAdminGuard`

Only back office administrators can update system status records.

## HTTP Request

```
PATCH /v1/status
```

## Content Type

```
application/json
```

## Request Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `statusUUID` | `string` | Yes | UUID of the status record to update |
| `description` | `string` | No | Updated status description |
| `isClosed` | `boolean` | No | Whether to close the status |
| `issuedAt` | `string` | No | Updated issued timestamp (ISO format) |
| `estimatedCompletionTime` | `string` | No | Updated estimated completion time (ISO format) |

### Key Update Behaviors

#### Closing a Status (`isClosed: true`)
- Automatically sets `closedAt` timestamp to current time
- Marks the status as resolved/completed
- Important for maintenance and hotfix operations

#### Updating Timestamps
- `issuedAt`: When the status/maintenance actually started
- `estimatedCompletionTime`: When the operation is expected to complete

## Request Headers

```http
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

## Request Body Schema

```json
{
  "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
  "description": "Updated status description",
  "isClosed": true,
  "issuedAt": "2024-01-15T09:00:00.000Z",
  "estimatedCompletionTime": "2024-01-15T11:00:00.000Z"
}
```

## Response Format

### Success Response (200 OK)

```json
{
  "status": {
    "id": 1,
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "title": "System Maintenance",
    "authorName": "관리자",
    "description": "Maintenance completed successfully - all systems operational",
    "isNormalAnnouncement": false,
    "isClosed": true,
    "healthStatus": "InMaintenanceMode",
    "issuedAt": "2024-01-15T09:00:00.000Z",
    "closedAt": "2024-01-15T10:45:00.000Z",
    "estimatedCompletionTime": "2024-01-15T11:00:00.000Z",
    "parentStatusUUID": null,
    "files": null,
    "createdAt": "2024-01-15T08:55:00.000Z",
    "updatedAt": "2024-01-15T10:45:00.000Z"
  }
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `status` | `StatusBaseResponse` | Updated status record |

#### StatusBaseResponse Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Unique identifier |
| `uuid` | `string` | UUID of the status record |
| `title` | `string \| null` | Title of the status |
| `authorName` | `string` | Name of the admin who created the status |
| `description` | `string \| null` | Updated description content |
| `isNormalAnnouncement` | `boolean` | Whether this is a normal announcement |
| `isClosed` | `boolean` | Whether the status is closed |
| `healthStatus` | `HealthStatusEnum \| null` | System health status |
| `issuedAt` | `string \| null` | ISO timestamp when status was issued |
| `closedAt` | `string \| null` | ISO timestamp when status was closed |
| `estimatedCompletionTime` | `string \| null` | Estimated completion time |
| `parentStatusUUID` | `string \| null` | UUID of parent status |
| `files` | `StatusFileType[] \| null` | File attachments |
| `createdAt` | `string` | ISO timestamp of creation |
| `updatedAt` | `string` | ISO timestamp of last update |

## Business Logic

### Update Processing

The update operation follows this workflow:

1. **Transaction Start**: Uses database transaction for consistency
2. **Status Lookup**: Finds the target status by UUID
3. **Validation**: Ensures the status exists
4. **Field Updates**: Applies provided field changes
5. **Special Handling**: If `isClosed: true`, sets `closedAt` to current timestamp
6. **Timestamp Update**: Sets `updatedAt` to current time
7. **Save**: Persists changes to database
8. **Transaction Commit**: Ensures atomicity

### Updatable Fields

| Field | Update Behavior |
|-------|-----------------|
| `description` | Direct update to new value |
| `isClosed` | Sets to provided value + auto-sets `closedAt` if true |
| `issuedAt` | Updates the issued timestamp |
| `estimatedCompletionTime` | Updates completion estimate |

### Non-Updatable Fields

These fields cannot be modified via this endpoint:
- `uuid` (immutable identifier)
- `authorName` (set at creation)
- `healthStatus` (managed by creation logic)
- `isNormalAnnouncement` (set at creation)
- `parentStatusUUID` (relationship established at creation)
- `files` (managed separately)
- `createdAt` (immutable)

### Automatic Timestamp Management

- **updatedAt**: Always set to current time on any update
- **closedAt**: Automatically set when `isClosed: true` is provided

## Example Requests

### Close a Maintenance Status
```bash
curl -X PATCH "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
    "description": "Maintenance completed successfully - all systems operational",
    "isClosed": true
  }'
```

### Update Description Only
```bash
curl -X PATCH "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
    "description": "Maintenance is proceeding on schedule. Database optimization in progress."
  }'
```

### Update Estimated Completion Time
```bash
curl -X PATCH "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
    "estimatedCompletionTime": "2024-01-15T12:30:00.000Z",
    "description": "Maintenance extended to ensure thorough testing"
  }'
```

### Update Multiple Fields
```bash
curl -X PATCH "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
    "description": "Final phase of maintenance - testing complete",
    "isClosed": true,
    "estimatedCompletionTime": "2024-01-15T10:45:00.000Z"
  }'
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "statusUUID must be a UUID",
    "description must be a string"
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

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found: status"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred"
}
```

## Use Cases

1. **Close Maintenance Windows**: Mark maintenance operations as complete
2. **Update Progress**: Provide real-time updates on ongoing operations
3. **Extend Timelines**: Adjust estimated completion times for longer operations
4. **Clarify Status**: Update descriptions with more detailed information
5. **Correct Information**: Fix incorrect timestamps or descriptions
6. **Status Resolution**: Properly close hotfix or maintenance statuses

## Important Notes

### Transaction Safety
- All updates are performed within database transactions
- Ensures data consistency even if multiple fields are updated
- Rollback occurs if any part of the update fails

### Timestamp Behavior
- `closedAt` is automatically set when `isClosed: true`
- `updatedAt` is always updated to current time
- Original `createdAt` timestamp is preserved

### Field Validation
- `statusUUID` must be a valid UUID format
- Optional fields are validated only if provided
- Non-existent UUIDs result in 404 Not Found

### Business Workflow
- Typically used in sequence: Create → Update (progress) → Update (close)
- Essential for tracking maintenance and operational windows
- Supports both real-time updates and final closure

### Error Handling
- Uses centralized error handling with transaction rollback
- HTTP exceptions are properly caught and returned
- Internal server errors are logged for debugging

This endpoint is crucial for maintaining accurate system status information and ensuring users have up-to-date operational visibility.