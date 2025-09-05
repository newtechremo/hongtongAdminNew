# GET /v1/announcements/me/cursor & /me/page

## Overview
Retrieves announcements created by the authenticated user. These endpoints provide personal announcement history with both cursor-based and page-based pagination options, allowing users to view and manage their own announcement contributions.

## Endpoint Variants

### Cursor-Based Pagination
- **Method**: GET
- **URL**: `/v1/announcements/me/cursor`
- **Ideal for**: Real-time feeds, infinite scroll, mobile applications

### Page-Based Pagination  
- **Method**: GET
- **URL**: `/v1/announcements/me/page`
- **Ideal for**: Traditional web interfaces, pagination controls, jumping to specific pages

## Authentication
- **Required**: Yes
- **Type**: Bearer Token (JWT)
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication
  - `EmergencySirenGuard` - Emergency status check

## Query Parameters

### Cursor Pagination (/me/cursor)

| Parameter | Type | Required | Default | Constraints | Description |
|-----------|------|----------|---------|-------------|-------------|
| `count` | number | No | 20 | min: 1, max: 100 | Number of announcements to return |
| `cursor` | string (MongoDB ObjectId) | No | - | Valid ObjectId | Cursor for pagination (last item's _id from previous request) |

### Page Pagination (/me/page)

| Parameter | Type | Required | Default | Constraints | Description |
|-----------|------|----------|---------|-------------|-------------|
| `page` | number | No | 1 | min: 1 | Page number for pagination |
| `count` | number | No | 20 | min: 1, max: 100 | Number of announcements per page |

## Response Format

### Cursor Response (200 OK)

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
        "description": "Mandatory safety meeting for all managers at 9 AM.",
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
        "files": [],
        "createdAt": "2023-12-01T10:00:00Z",
        "updatedAt": "2023-12-01T10:00:00Z"
      }
    ],
    "cursor": {
      "nextCursor": "60d5ecb8b392a72b0c123456",
      "hasMore": true
    }
  }
}
```

### Page Response (200 OK)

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
        "description": "Mandatory safety meeting for all managers at 9 AM.",
        "comments": ["60d5ecb8b392a72b0c567890"],
        "images": [],
        "files": [],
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

## Business Logic

### Authorization Scope
- **Author Filter**: Only returns announcements where `authorUUID` matches the authenticated user
- **Cross-Contractor**: Returns announcements across all contractors the user has access to
- **All Sites**: Includes announcements from all TongPlaces the user has participated in
- **Soft Delete Exclusion**: Deleted announcements are excluded from results

### Data Enrichment
- **Full Context**: Includes contractor and TongPlace information for each announcement
- **File Metadata**: Complete file and image information included
- **Comment Counts**: Comment ObjectId arrays for reference
- **Engagement Metrics**: Implicit engagement data through comment arrays

### Sorting & Filtering
- **Chronological Order**: Results sorted by creation date (newest first)
- **No Additional Filters**: Currently no keyword or type filtering (returns all user's announcements)
- **Performance Optimized**: Efficient queries using author UUID index

## Usage Examples

### Get My Announcements (Cursor)
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/me/cursor?count=15' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Continue Cursor Pagination
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/me/cursor?cursor=60d5ecb8b392a72b0c123456&count=15' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Get My Announcements (Page)
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/me/page?page=1&count=20' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Get Specific Page
```bash
curl -X GET \
  'https://api.example.com/v1/announcements/me/page?page=3&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

## Implementation Notes

### Performance Characteristics
- **Author Index**: Optimized with index on `authorUUID` field
- **Efficient Pagination**: Both cursor and page methods use efficient MongoDB operations
- **Memory Efficient**: Results streamed rather than loaded entirely into memory

### Data Consistency
- **Real-time Updates**: Cursor pagination handles real-time data changes gracefully
- **Consistent Ordering**: Page pagination maintains consistent results for session duration
- **Cross-Session Stability**: Page-based results stable across browser sessions

### Use Case Optimization
- **Dashboard Views**: Page pagination ideal for dashboard and management interfaces
- **Mobile Feeds**: Cursor pagination perfect for mobile infinite scroll
- **Audit Trails**: Both methods suitable for tracking user's announcement history

## Error Responses

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid query parameters",
  "error": "Bad Request"
}
```

## JavaScript Implementation Example

```javascript
class MyAnnouncementLoader {
  constructor(apiToken) {
    this.apiToken = apiToken;
    this.cursor = null;
    this.hasMore = true;
  }

  // Cursor-based loading for infinite scroll
  async loadMoreCursor(count = 20) {
    if (!this.hasMore) return [];

    const params = new URLSearchParams({ count: count.toString() });
    if (this.cursor) {
      params.append('cursor', this.cursor);
    }

    const response = await fetch(
      `https://api.example.com/v1/announcements/me/cursor?${params}`,
      {
        headers: { 'Authorization': `Bearer ${this.apiToken}` }
      }
    );

    const data = await response.json();
    if (data.statusCode === 200) {
      this.cursor = data.data.cursor.nextCursor;
      this.hasMore = data.data.cursor.hasMore;
      return data.data.items;
    }
    throw new Error(data.message);
  }

  // Page-based loading for traditional pagination
  async loadPage(page = 1, count = 20) {
    const params = new URLSearchParams({
      page: page.toString(),
      count: count.toString()
    });

    const response = await fetch(
      `https://api.example.com/v1/announcements/me/page?${params}`,
      {
        headers: { 'Authorization': `Bearer ${this.apiToken}` }
      }
    );

    const data = await response.json();
    if (data.statusCode === 200) {
      return {
        items: data.data.items,
        pagination: data.data.pagination
      };
    }
    throw new Error(data.message);
  }
}

// Usage examples
const loader = new MyAnnouncementLoader('your-jwt-token');

// For infinite scroll
const announcements = await loader.loadMoreCursor(15);

// For page navigation
const pageData = await loader.loadPage(2, 10);
console.log(`Page ${pageData.pagination.currentPage} of ${pageData.pagination.totalPages}`);
```

## Related Endpoints
- `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` - Create new announcement
- `PATCH /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Edit announcement
- `DELETE /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Delete announcement
- `GET /v1/announcements/contractors/{contractorUUID}/search/page` - Search all announcements

## Best Practices

### Client Implementation
1. **Pagination Choice**: Choose cursor for real-time feeds, page for navigation interfaces
2. **Caching Strategy**: Cache results appropriately based on pagination type
3. **Error Handling**: Implement proper error handling for network issues
4. **Loading States**: Show appropriate loading indicators during data fetching

### Performance Tips
1. **Reasonable Page Sizes**: Use appropriate `count` values (10-50 items)
2. **Lazy Loading**: Load additional data only when needed
3. **Memory Management**: Clear old data when appropriate in long-running sessions
4. **Network Optimization**: Batch requests when possible