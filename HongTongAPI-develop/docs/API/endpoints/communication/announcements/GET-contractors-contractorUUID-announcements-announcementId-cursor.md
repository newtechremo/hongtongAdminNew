# GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor

## Overview
Retrieves detailed information about a specific announcement including its associated comments using cursor-based pagination. This endpoint provides comprehensive announcement data with hierarchical comment structure, optimized for real-time updates and infinite scroll interfaces.

## Endpoint Details
- **Method**: GET
- **URL**: `/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor`
- **Content-Type**: `application/json`

## Authentication
- **Required**: Yes
- **Type**: Bearer Token (JWT)
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication
  - `EmergencySirenGuard` - Emergency status check

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Unique identifier of the contractor organization |
| `announcementId` | string (MongoDB ObjectId) | Yes | Unique identifier of the announcement |

## Query Parameters

| Parameter | Type | Required | Default | Constraints | Description |
|-----------|------|----------|---------|-------------|-------------|
| `count` | number | No | 20 | min: 1, max: 100 | Number of comments to return |
| `cursor` | string (MongoDB ObjectId) | No | - | Valid ObjectId | Cursor for comment pagination |

## Response

### Success Response (200 OK)

```json
{
  "statusCode": 200,
  "message": "success",
  "data": {
    "announcement": {
      "_id": "60d5ecb8b392a72b0c123456",
      "contractor": {
        "_id": "60d5ecb8b392a72b0c789012",
        "name": "ABC Construction",
        "uuid": "123e4567-e89b-12d3-a456-426614174000"
      },
      "tongPlace": {
        "_id": "60d5ecb8b392a72b0c901234",
        "name": "Downtown Office Complex",
        "uuid": "456e7890-e12b-34c5-d678-901234567890"
      },
      "authorName": "John Doe",
      "authorUUID": "789e0123-e45b-67c8-d901-234567890123",
      "jobTitle": "Site Manager",
      "title": "Safety Meeting Tomorrow",
      "description": "Mandatory safety meeting for all managers at 9 AM.",
      "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER"],
      "isPublic": true,
      "announcementType": "CONTRACTOR_ANNOUNCEMENT",
      "images": [],
      "files": [],
      "createdAt": "2023-12-01T10:00:00Z",
      "updatedAt": "2023-12-01T10:00:00Z"
    },
    "comments": {
      "items": [
        {
          "_id": "60d5ecb8b392a72b0c234567",
          "type": "root",
          "authorName": "Jane Smith",
          "authorUUID": "789e0123-e45b-67c8-d901-234567890124",
          "jobTitle": "Project Manager",
          "content": "Great initiative! I'll make sure our team is prepared.",
          "replies": [
            {
              "_id": "60d5ecb8b392a72b0c345678",
              "authorName": "Mike Johnson",
              "content": "I'll prepare additional materials.",
              "createdAt": "2023-12-01T10:15:00Z"
            }
          ],
          "createdAt": "2023-12-01T10:10:00Z",
          "updatedAt": "2023-12-01T10:10:00Z"
        }
      ],
      "cursor": {
        "nextCursor": "60d5ecb8b392a72b0c234567",
        "hasMore": true
      }
    }
  }
}
```

## Usage Examples

### Initial Request
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/announcements/60d5ecb8b392a72b0c123456/cursor' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### With Cursor
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/announcements/60d5ecb8b392a72b0c123456/cursor?cursor=60d5ecb8b392a72b0c234567&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

## Related Endpoints
- `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page` - Get with page pagination
- `POST /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/comments` - Add comment