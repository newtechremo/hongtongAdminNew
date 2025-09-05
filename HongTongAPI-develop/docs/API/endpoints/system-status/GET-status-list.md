# GET /v1/status

List system statuses for monitoring server health and operational state.

## Overview

This endpoint retrieves a paginated list of system status records, allowing administrators and users to monitor the current operational state of the server. It supports filtering by health status and returns both system statuses and operational announcements.

## Authentication

**Required:** Yes  
**Type:** JWT User Authentication  
**Guard:** `JWTUserGuard`

All authenticated users can access this endpoint to view system status information.

## HTTP Request

```
GET /v1/status
```

## Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `healthStatus` | `HealthStatusEnum` | No | Filter by specific health status |
| `page` | `number` | No | Page number (default: 1) |
| `count` | `number` | No | Items per page (default: 10, minimum: 10) |

### HealthStatusEnum Values

| Value | Description |
|-------|-------------|
| `OperatingNormally` | System is operating normally |
| `ApplyingHotfix` | System is applying a hotfix |
| `InMaintenanceMode` | System is in maintenance mode |

## Request Headers

```http
Authorization: Bearer <jwt_token>
```

## Response Format

### Success Response (200 OK)

```json
{
  "statuses": [
    {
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
      "parentStatus": null,
      "childStatusHistoryList": [],
      "createdAt": "2024-01-15T08:55:00.000Z",
      "updatedAt": "2024-01-15T08:55:00.000Z",
      "deletedAt": null
    }
  ],
  "totalCount": 25
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `statuses` | `SystemStatusBaseResponse[]` | Array of system status records |
| `totalCount` | `number` | Total number of matching records |

#### SystemStatusBaseResponse Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Unique identifier |
| `uuid` | `string` | UUID of the status record |
| `title` | `string \| null` | Optional title for the status |
| `authorName` | `string` | Name of the admin who created the status |
| `description` | `string \| null` | Detailed description of the status |
| `isNormalAnnouncement` | `boolean` | Whether this is a normal announcement (default: false) |
| `isClosed` | `boolean` | Whether the status is closed/resolved |
| `healthStatus` | `HealthStatusEnum \| null` | Current health status of the system |
| `issuedAt` | `string \| null` | ISO timestamp when status was issued |
| `closedAt` | `string \| null` | ISO timestamp when status was closed |
| `estimatedCompletionTime` | `string \| null` | Estimated completion time for maintenance |
| `parentStatusUUID` | `string \| null` | UUID of parent status (for extensions) |
| `parentStatus` | `SystemStatusBaseResponse \| null` | Parent status object |
| `childStatusHistoryList` | `SystemStatusBaseResponse[]` | List of child/extension statuses |
| `createdAt` | `string` | ISO timestamp of creation |
| `updatedAt` | `string` | ISO timestamp of last update |
| `deletedAt` | `string \| null` | ISO timestamp of deletion (if soft deleted) |

## Business Logic

### Status Hierarchy
- **Parent-Child Relationships**: When maintenance or hotfix operations extend beyond initial estimates, child statuses can be created
- **Root Statuses**: Records with `parentStatusUUID: null` are root statuses
- **Extensions**: Child statuses represent extensions or updates to ongoing operations

### Status Types
1. **System Status Records** (`isNormalAnnouncement: false`)
   - Operational status updates
   - Maintenance notifications
   - Hotfix announcements
   - Have associated `healthStatus` values

2. **Normal Announcements** (`isNormalAnnouncement: true`)
   - General system announcements
   - Do not affect system health status
   - `healthStatus` is null for these records

### Filtering Logic
- **No Filter**: Returns all system status records (excludes normal announcements)
- **With healthStatus**: Returns only records matching the specified health status
- **Pagination**: Uses standard page/count parameters with minimum 10 items per page

### Open Status Detection
The API description mentions "시스템 상태 열린게 있는 경우는 작업중임" (if there are open system statuses, work is in progress). This refers to records where `isClosed: false`.

## Example Requests

### List All System Statuses
```bash
curl -X GET "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Filter by Health Status
```bash
curl -X GET "https://api.example.com/v1/status?healthStatus=InMaintenanceMode" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Paginated Request
```bash
curl -X GET "https://api.example.com/v1/status?page=2&count=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Error Responses

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while fetching status list"
}
```

## Use Cases

1. **System Health Dashboard**: Display current operational status to users
2. **Maintenance Tracking**: Monitor ongoing maintenance operations and their progress
3. **Historical Analysis**: Review past system status changes and patterns
4. **Automated Monitoring**: Integration with monitoring systems to track system health
5. **User Communication**: Keep users informed about system availability and planned maintenance

## Notes

- This endpoint excludes normal announcements by default (use separate endpoint for announcements)
- Returns system statuses in descending order by creation date (newest first)
- Supports hierarchical status relationships for extended maintenance operations
- All timestamps are in ISO 8601 format with UTC timezone
- Soft-deleted records are excluded from results