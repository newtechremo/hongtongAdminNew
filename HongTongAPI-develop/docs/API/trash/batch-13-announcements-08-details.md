# Announcements API - Get Announcement Details

## API Overview
**Endpoint:** `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page`  
**Purpose:** Retrieves detailed announcement information with paginated comments  
**Scope:** Construction site communication detail viewing system  

## Authentication & Authorization
- **Type:** Bearer Token (JWT)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard
- **Roles:** OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER

## Request Specification

### HTTP Method & URL
```http
GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | Construction company identifier |
| `announcementId` | string (ObjectId) | Yes | Announcement document identifier |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number for comment pagination |
| `count` | number | No | 20 | Comments per page |

## Response Specification

### Success Response (200 OK)
```json
{
  "announcement": {
    "_id": "ObjectId",
    "contractor": {
      "_id": "ObjectId",
      "uuid": "string",
      "name": "string"
    },
    "tongPlace": {
      "_id": "ObjectId", 
      "uuid": "string",
      "name": "string"
    },
    "authorName": "string",
    "authorUUID": "string",
    "jobTitle": "string",
    "targetPermissions": ["OWNER", "CO_OWNER"],
    "isPublic": true,
    "announcementType": "CONTRACTOR_ANNOUNCEMENT",
    "targetAudienceType": "ONLY_MANAGERS",
    "title": "string",
    "description": "string",
    "images": [
      {
        "uuid": "string",
        "originalFileName": "string",
        "url": "string",
        "mimeType": "string",
        "size": number
      }
    ],
    "files": [],
    "comments": [
      {
        "_id": "ObjectId",
        "authorName": "string",
        "authorUUID": "string",
        "jobTitle": "string",
        "content": "string",
        "isRootComment": true,
        "replyComments": [
          {
            "_id": "ObjectId", 
            "authorName": "string",
            "content": "string",
            "createdAt": "2024-01-01T09:00:00.000Z"
          }
        ],
        "createdAt": "2024-01-01T09:00:00.000Z",
        "updatedAt": "2024-01-01T09:00:00.000Z"
      }
    ],
    "createdAt": "2024-01-01T09:00:00.000Z",
    "updatedAt": "2024-01-01T09:00:00.000Z"
  },
  "totalCount": number
}
```

## Business Logic
- **Complete Details**: Returns full announcement information including content, attachments, and metadata
- **Comment Threading**: Includes paginated comments with nested reply structure
- **File Access**: Provides secure URLs for image and file downloads
- **Author Context**: Shows complete author information and job titles

## Technical Implementation
- **MongoDB Queries**: Aggregated queries to include related comment data
- **Permission Filtering**: Respects announcement target permissions
- **Media URLs**: Generates time-limited secure URLs for file access
- **Comment Pagination**: Efficient pagination for announcements with many comments

## Usage Examples

### Basic Announcement Retrieval
```bash
curl -X GET \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/announcements/507f1f77bcf86cd799439011/page' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### With Comment Pagination
```bash
curl -X GET \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/announcements/507f1f77bcf86cd799439011/page?page=2&count=10' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript Implementation
```javascript
async function getAnnouncementDetails(contractorUUID, announcementId, page = 1, count = 20) {
  try {
    const response = await fetch(
      `/v1/announcements/contractors/${contractorUUID}/announcements/${announcementId}/page?page=${page}&count=${count}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      return {
        announcement: result.announcement,
        commentCount: result.totalCount,
        hasMoreComments: page * count < result.totalCount
      };
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  } catch (error) {
    console.error('Failed to get announcement details:', error);
    throw error;
  }
}
```

## Error Responses
- **400 Bad Request**: Invalid announcement ID format
- **401 Unauthorized**: Missing or invalid authentication token  
- **403 Forbidden**: Insufficient permissions to view announcement
- **404 Not Found**: Announcement not found or deleted

## Related APIs
- **Search Announcements**: `GET /v1/announcements/contractors/{contractorUUID}/search/page`
- **Create Comment**: `POST /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/comments`
- **Update Announcement**: `PATCH /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}`