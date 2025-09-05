# GET /v1/announcements/contractors/{contractorUUID}/search/cursor

## Overview
Searches and retrieves announcements for a specific contractor using cursor-based pagination. This endpoint provides efficient infinite scrolling capabilities and real-time data consistency, making it ideal for mobile applications and scenarios requiring high-performance data loading.

## Endpoint Details
- **Method**: GET
- **URL**: `/v1/announcements/contractors/{contractorUUID}/search/cursor`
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
| `count` | number | No | 20 | min: 1, max: 100 | Number of items to return |
| `cursor` | string (MongoDB ObjectId) | No | - | Valid ObjectId | Cursor for pagination (last item's _id from previous request) |
| `tongPlaceUUID` | string (UUID v4) | No | - | - | Filter announcements for specific construction site |
| `keyword` | string | No | - | - | Search keyword for announcement titles (empty for all announcements) |
| `announcementType` | string | No | - | Enum: CONTRACTOR_ANNOUNCEMENT, TONG_PLACE_ANNOUNCEMENT, HEAD_QUARTERS_ANNOUNCEMENT | Filter by announcement type (empty for all types) |

### Cursor Pagination Flow
1. **First Request**: Call without `cursor` parameter to get initial results
2. **Subsequent Requests**: Use the `_id` of the last item from previous response as `cursor` value
3. **End Detection**: When response returns fewer items than requested `count`, you've reached the end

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
      },
      {
        "_id": "60d5ecb8b392a72b0c123455",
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
        "authorName": "Jane Smith",
        "authorUUID": "789e0123-e45b-67c8-d901-234567890124",
        "jobTitle": "Project Manager",
        "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER", "COMMON_MEMBER", "VIEWER"],
        "isPublic": true,
        "announcementType": "TONG_PLACE_ANNOUNCEMENT",
        "targetAudienceType": "TONG_PLACE_ALL_MEMBER",
        "title": "New Safety Protocols",
        "description": "Updated safety protocols are now in effect for all site activities.",
        "comments": [],
        "images": [],
        "files": [],
        "createdAt": "2023-12-01T09:30:00Z",
        "updatedAt": "2023-12-01T09:30:00Z"
      }
    ],
    "cursor": {
      "nextCursor": "60d5ecb8b392a72b0c123455",
      "hasMore": true
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid cursor value",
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

### Cursor Pagination Benefits
1. **Performance**: More efficient for large datasets (no OFFSET operations)
2. **Consistency**: Real-time data consistency (no duplicate results when data changes)
3. **Scalability**: Better performance as dataset grows
4. **Mobile Friendly**: Perfect for infinite scroll implementations

### Search & Filter Logic
- **Keyword Search**: Partial string matching on announcement titles
- **Type Filtering**: Filter by specific announcement types
- **Site Filtering**: Scope to specific TongPlace when provided
- **Permission Filtering**: Respects user's access permissions

### Cursor Mechanics
- Uses MongoDB ObjectId as cursor (natural ordering by creation time)
- Results always sorted by `_id` in descending order (newest first)
- `nextCursor` provides the cursor value for the next request
- `hasMore` indicates if more results are available

## Usage Examples

### Initial Request (First Page)
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/cursor?count=20' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Subsequent Request (Using Cursor)
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/cursor?count=20&cursor=60d5ecb8b392a72b0c123455' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Search with Keyword
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/cursor?keyword=safety&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Filter by TongPlace
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/cursor?tongPlaceUUID=456e7890-e12b-34c5-d678-901234567890&count=15' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Filter by Announcement Type
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/cursor?announcementType=TONG_PLACE_ANNOUNCEMENT&count=25' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Combined Filters with Cursor
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/cursor?tongPlaceUUID=456e7890-e12b-34c5-d678-901234567890&keyword=meeting&cursor=60d5ecb8b392a72b0c123455&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

## Implementation Notes

### Performance Considerations
- **Index Optimization**: Efficient indexes on cursor field and search criteria
- **Memory Efficiency**: No need to skip large numbers of documents
- **Real-time Safe**: No inconsistencies when new data is added during pagination

### Mobile Application Integration
- **Infinite Scroll**: Perfect for mobile infinite scroll UI patterns
- **Offline Support**: Cursor values can be stored for offline synchronization
- **Battery Efficient**: Reduced server load and faster response times

### Error Handling
- **Invalid Cursor**: Returns 400 if cursor is not a valid MongoDB ObjectId
- **Expired Cursor**: Handles cases where cursor points to deleted documents
- **Permission Changes**: Gracefully handles permission changes during pagination

### Data Consistency
- **Stable Ordering**: Results maintain consistent order using `_id` field
- **No Duplicates**: Cursor pagination prevents duplicate results
- **Real-time Updates**: New announcements don't affect current pagination session

## JavaScript Example (Infinite Scroll)

```javascript
class AnnouncementLoader {
  constructor(contractorUUID, apiToken) {
    this.contractorUUID = contractorUUID;
    this.apiToken = apiToken;
    this.cursor = null;
    this.hasMore = true;
    this.loading = false;
  }

  async loadMore(filters = {}) {
    if (this.loading || !this.hasMore) return [];

    this.loading = true;
    
    const params = new URLSearchParams({
      count: '20',
      ...filters
    });
    
    if (this.cursor) {
      params.append('cursor', this.cursor);
    }

    try {
      const response = await fetch(
        `https://api.example.com/v1/announcements/contractors/${this.contractorUUID}/search/cursor?${params}`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`
          }
        }
      );

      const data = await response.json();
      
      if (data.statusCode === 200) {
        this.cursor = data.data.cursor.nextCursor;
        this.hasMore = data.data.cursor.hasMore;
        return data.data.items;
      }
      
      throw new Error(data.message);
    } finally {
      this.loading = false;
    }
  }
}

// Usage
const loader = new AnnouncementLoader('123e4567-e89b-12d3-a456-426614174000', 'your-jwt-token');

// Load first batch
const announcements = await loader.loadMore();

// Load more (with filters)
const moreAnnouncements = await loader.loadMore({ 
  keyword: 'safety',
  tongPlaceUUID: '456e7890-e12b-34c5-d678-901234567890' 
});
```

## Related Endpoints
- `GET /v1/announcements/contractors/{contractorUUID}/search/page` - Search with page pagination
- `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor` - Get announcement details with cursor
- `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` - Create announcement

## Cursor vs Page Pagination
**Use Cursor Pagination When**:
- Building infinite scroll interfaces
- Working with real-time data
- Handling large datasets (1000+ items)
- Prioritizing performance and consistency

**Use Page Pagination When**:
- Need page numbering and navigation
- Users need to jump to specific pages
- Total count information is required
- Building traditional table interfaces