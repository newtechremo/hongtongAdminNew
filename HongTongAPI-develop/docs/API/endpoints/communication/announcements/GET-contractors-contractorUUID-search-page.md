# GET /v1/announcements/contractors/{contractorUUID}/search/page

## Overview
Searches and retrieves announcements for a specific contractor using page-based pagination. This endpoint allows users to find announcements by keyword, filter by announcement type, and scope results to specific construction sites. Results are returned in a paginated format for efficient data loading.

## Endpoint Details
- **Method**: GET
- **URL**: `/v1/announcements/contractors/{contractorUUID}/search/page`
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

## Query Parameters

| Parameter | Type | Required | Default | Constraints | Description |
|-----------|------|----------|---------|-------------|-------------|
| `page` | number | No | 1 | min: 1 | Page number for pagination |
| `count` | number | No | 20 | min: 1, max: 100 | Number of items per page |
| `tongPlaceUUID` | string (UUID v4) | No | - | - | Filter announcements for specific construction site |
| `keyword` | string | No | - | - | Search keyword for announcement titles (empty for all announcements) |
| `announcementType` | string | No | - | Enum: CONTRACTOR_ANNOUNCEMENT, TONG_PLACE_ANNOUNCEMENT, HEAD_QUARTERS_ANNOUNCEMENT | Filter by announcement type (empty for all types) |

### Query Parameter Details

**Page Parameters**:
- `page`: 1-based page number
- `count`: Items per page (default 20, maximum 100)

**Filter Parameters**:
- `tongPlaceUUID`: When provided, only returns announcements for that specific construction site
- `keyword`: Searches in announcement titles (case-sensitive, partial matches supported)
- `announcementType`: Filters by specific announcement type

**AnnouncementType Enum Values**:
- `CONTRACTOR_ANNOUNCEMENT`: Basic announcements
- `TONG_PLACE_ANNOUNCEMENT`: Site-specific announcements (pinned)
- `HEAD_QUARTERS_ANNOUNCEMENT`: Headquarters announcements

## Response

### Success Response (200 OK)

```json
{
  "statusCode": 200,
  "message": "success",
  "data": {
    "items": [
      {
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
        "description": "Mandatory safety meeting for all managers at 9 AM in the main conference room.",
        "comments": ["60d5ecb8b392a72b0c567890"],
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
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 89,
      "itemsPerPage": 20,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid query parameters",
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
  "message": "Contractor not found",
  "error": "Not Found"
}
```

## Business Logic

### Search Logic
1. **Keyword Search**: Searches within announcement titles using partial string matching
2. **Type Filtering**: Filters announcements by the specified announcement type
3. **Site Filtering**: When `tongPlaceUUID` is provided, only returns announcements for that site
4. **Permission Filtering**: Only returns announcements the user has permission to view

### Pagination Logic
- **Page-based**: Traditional page-based pagination (page 1, 2, 3, etc.)
- **Sorting**: Results sorted by creation date (newest first)
- **Metadata**: Response includes pagination metadata for navigation

### Permission Validation
- User must have appropriate permissions for the contractor
- Announcements filtered based on user's role and target permissions
- Public/private announcement visibility respected

### Data Enrichment
- Contractor, partner company, and TongPlace data embedded
- File metadata included (images and documents)
- Comment counts included (ObjectId references)

## Usage Examples

### Basic Search - All Announcements
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Search with Pagination
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?page=2&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Search by Keyword
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?keyword=safety&page=1&count=20' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Filter by TongPlace
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?tongPlaceUUID=456e7890-e12b-34c5-d678-901234567890' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Filter by Announcement Type
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?announcementType=TONG_PLACE_ANNOUNCEMENT' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Combined Filters
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?tongPlaceUUID=456e7890-e12b-34c5-d678-901234567890&keyword=meeting&announcementType=CONTRACTOR_ANNOUNCEMENT&page=1&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

## Implementation Notes

### Search Performance
- Indexed on common search fields (title, createdAt, contractor.uuid)
- Pagination implemented efficiently with MongoDB skip/limit
- Results cached temporarily for better performance

### Filter Combinations
- All filters can be combined for precise results
- Empty or missing filters are ignored (inclusive search)
- Case-sensitive keyword matching on title field

### Data Loading
- Embedded documents loaded efficiently
- File metadata included without binary content
- Comment ObjectIds provided for lazy loading

### Permission Security
- All results filtered by user permissions
- Target audience validation applied
- Private announcements excluded unless user has access

### Response Optimization
- Structured pagination metadata for easy navigation
- Consistent response format across all search endpoints
- Minimal data transfer with essential information

## Related Endpoints
- `GET /v1/announcements/contractors/{contractorUUID}/search/cursor` - Search with cursor pagination
- `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page` - Get announcement details
- `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` - Create announcement

## Pagination vs Cursor
This endpoint uses **page-based pagination** which is ideal for:
- **UI Navigation**: Easy page numbering and navigation
- **Jump to Page**: Users can jump to specific page numbers
- **Total Count**: Provides total number of results and pages
- **Bookmarkable**: Page URLs can be bookmarked

For real-time data or large datasets, consider using the cursor-based search endpoint instead.