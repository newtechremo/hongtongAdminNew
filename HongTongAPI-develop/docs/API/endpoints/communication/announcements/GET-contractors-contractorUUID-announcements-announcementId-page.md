# GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page

## Overview
Retrieves detailed information about a specific announcement including its associated comments using page-based pagination. This endpoint provides comprehensive announcement data with hierarchical comment structure, supporting both root comments and reply comments with traditional page navigation.

## Endpoint Details
- **Method**: GET
- **URL**: `/v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page`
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
| `page` | number | No | 1 | min: 1 | Page number for comment pagination |
| `count` | number | No | 20 | min: 1, max: 100 | Number of comments per page |

### Comment Pagination
- Comments are paginated separately from the main announcement data
- Page-based navigation for easy comment browsing
- Hierarchical structure maintained (root comments with nested replies)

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
      "partnerCompany": {
        "_id": "60d5ecb8b392a72b0c345678",
        "name": "DEF Partners",
        "uuid": "987fcdeb-51a2-43e1-b234-567890123456"
      },
      "tongPlace": {
        "_id": "60d5ecb8b392a72b0c901234",
        "name": "Downtown Office Complex",
        "uuid": "456e7890-e12b-34c5-d678-901234567890"
      },
      "authorName": "John Doe",
      "authorUUID": "789e0123-e45b-67c8-d901-234567890123",
      "jobTitle": "Site Manager",
      "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER"],
      "isPublic": true,
      "announcementType": "CONTRACTOR_ANNOUNCEMENT",
      "targetAudienceType": "TONG_PLACE_ALL_MANAGER",
      "title": "Safety Meeting Tomorrow",
      "description": "Mandatory safety meeting for all managers at 9 AM in the main conference room. Please review the attached safety protocols and come prepared with questions.",
      "images": [
        {
          "_id": "60d5ecb8b392a72b0c567890",
          "fileName": "safety_diagram.jpg",
          "url": "https://s3.amazonaws.com/bucket/safety_diagram.jpg",
          "size": 234567,
          "mimeType": "image/jpeg"
        }
      ],
      "files": [
        {
          "_id": "60d5ecb8b392a72b0c678901",
          "fileName": "safety_checklist.pdf",
          "url": "https://s3.amazonaws.com/bucket/safety_checklist.pdf",
          "size": 145678,
          "mimeType": "application/pdf"
        }
      ],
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
              "type": "reply",
              "authorName": "Mike Johnson",
              "authorUUID": "789e0123-e45b-67c8-d901-234567890125",
              "jobTitle": "Safety Officer",
              "content": "I'll prepare additional safety materials for the discussion.",
              "createdAt": "2023-12-01T10:15:00Z",
              "updatedAt": "2023-12-01T10:15:00Z"
            }
          ],
          "createdAt": "2023-12-01T10:10:00Z",
          "updatedAt": "2023-12-01T10:10:00Z"
        },
        {
          "_id": "60d5ecb8b392a72b0c456789",
          "type": "root",
          "authorName": "Sarah Wilson",
          "authorUUID": "789e0123-e45b-67c8-d901-234567890126",
          "jobTitle": "Team Lead",
          "content": "What time should we arrive for setup?",
          "replies": [],
          "createdAt": "2023-12-01T10:20:00Z",
          "updatedAt": "2023-12-01T10:20:00Z"
        }
      ],
      "pagination": {
        "currentPage": 1,
        "totalPages": 3,
        "totalItems": 45,
        "itemsPerPage": 20,
        "hasNextPage": true,
        "hasPreviousPage": false
      }
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid announcement ID format",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Announcement not found",
  "error": "Not Found"
}
```

## Business Logic

### Announcement Access Control
1. **Permission Validation**: User must have appropriate permissions for the contractor
2. **Target Audience Check**: User must be in the announcement's target audience
3. **Visibility Rules**: Public/private announcement visibility respected
4. **Soft Delete Handling**: Deleted announcements return 404

### Comment Structure
- **Hierarchical Comments**: Root comments with nested reply comments
- **Two-Level Depth**: Comments → Replies (no deeper nesting)
- **Pagination**: Only root comments are paginated; all replies loaded with each root comment
- **Chronological Order**: Comments sorted by creation date (oldest first)

### Data Enrichment
- **Full Announcement Data**: Complete announcement details including files and metadata
- **Embedded Documents**: Contractor, partner company, and TongPlace data included
- **Author Information**: Comment authors include name, UUID, and job title
- **File Metadata**: Images and files with download URLs and metadata

### Permission Filtering
- Comments filtered based on user's access permissions
- Only comments from authorized users are displayed
- Author information respects privacy settings

## Usage Examples

### Get Announcement with Comments (First Page)
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/announcements/60d5ecb8b392a72b0c123456/page' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Get Announcement with Custom Pagination
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/announcements/60d5ecb8b392a72b0c123456/page?page=2&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Get Specific Comment Page
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/announcements/60d5ecb8b392a72b0c123456/page?page=3&count=15' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

## Implementation Notes

### Performance Optimization
- **Efficient Queries**: Optimized MongoDB queries for announcement and comment retrieval
- **Index Usage**: Proper indexing on announcement ID and comment relationships
- **Data Projection**: Only necessary fields loaded to minimize response size

### Comment Management
- **Reply Handling**: All replies loaded with parent comment (no separate pagination for replies)
- **Comment Depth**: Maximum two levels (root comment → reply)
- **Order Preservation**: Comments maintain chronological order for conversation flow

### File Access
- **Secure URLs**: Pre-signed URLs for file access with appropriate permissions
- **File Metadata**: Complete file information including size, type, and name
- **Access Control**: Files inherit announcement's access permissions

### Mobile Considerations
- **Data Efficiency**: Structured response for efficient mobile parsing
- **Image Optimization**: Image URLs include metadata for proper sizing
- **Offline Support**: Response structure supports offline caching

## Comment Structure Details

### Root Comment Properties
| Property | Type | Description |
|----------|------|-------------|
| `_id` | string | Unique comment identifier |
| `type` | string | Always "root" for root comments |
| `authorName` | string | Comment author's display name |
| `authorUUID` | string | Comment author's user UUID |
| `jobTitle` | string | Comment author's job title |
| `content` | string | Comment text content |
| `replies` | array | Array of reply comments |
| `createdAt` | string | Comment creation timestamp |
| `updatedAt` | string | Comment last update timestamp |

### Reply Comment Properties
| Property | Type | Description |
|----------|------|-------------|
| `_id` | string | Unique reply identifier |
| `type` | string | Always "reply" for reply comments |
| `authorName` | string | Reply author's display name |
| `authorUUID` | string | Reply author's user UUID |
| `jobTitle` | string | Reply author's job title |
| `content` | string | Reply text content |
| `createdAt` | string | Reply creation timestamp |
| `updatedAt` | string | Reply last update timestamp |

## Related Endpoints
- `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor` - Get announcement with cursor pagination
- `POST /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/comments` - Add comment
- `PATCH /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Update announcement
- `DELETE /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Delete announcement

## Use Cases
- **Announcement Detail View**: Display full announcement with discussion
- **Comment Threading**: Show conversation flow with replies
- **Team Communication**: Enable team discussion on announcements
- **File Sharing**: Access announcement attachments and images
- **Progress Tracking**: Monitor team engagement and responses