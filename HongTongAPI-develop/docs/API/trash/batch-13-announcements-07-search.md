# Announcements API - Search Announcements

## API Overview
**Endpoint:** `GET /v1/announcements/contractors/{contractorUUID}/search/page`  
**Purpose:** Searches and retrieves announcements with pagination, filtering, and keyword search capabilities  
**Scope:** Construction site communication search and discovery system  

## Authentication & Authorization

### Authentication Method
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <token>`

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication validation
- `EmergencySirenGuard` - Emergency state verification

### Authorization Requirements
- **Roles:** OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Permission Context:** Any authenticated user with contractor access

## Request Specification

### HTTP Method & URL
```http
GET /v1/announcements/contractors/{contractorUUID}/search/page
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | Construction company identifier |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number for pagination |
| `count` | number | No | 20 | Items per page |
| `keyword` | string | No | "" | Search keyword (searches titles) |
| `tongPlaceUUID` | string (UUID) | No | - | Filter by specific construction site |
| `announcementType` | enum | No | - | Filter by announcement type |

### Announcement Type Filter Values
| Type | Description |
|------|-------------|
| `CONTRACTOR_ANNOUNCEMENT` | Standard contractor announcements |
| `TONG_PLACE_ANNOUNCEMENT` | Site-specific pinned announcements |
| `HEAD_QUARTERS_ANNOUNCEMENT` | Headquarters communications |

### Request Headers
```http
Authorization: Bearer <jwt-token>
```

## Response Specification

### Success Response (200 OK)
```json
{
  "announcements": [
    {
      "_id": "ObjectId",
      "contractor": {
        "_id": "ObjectId",
        "uuid": "string",
        "name": "string"
      },
      "tongPlace": {
        "_id": "ObjectId",
        "uuid": "string", 
        "name": "string",
        "address": "string"
      },
      "authorName": "string",
      "authorUUID": "string",
      "jobTitle": "string",
      "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER"],
      "isPublic": true,
      "announcementType": "CONTRACTOR_ANNOUNCEMENT",
      "targetAudienceType": "ALL_MEMBERS",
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
      "comments": [],
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ],
  "totalCount": number
}
```

### Response Field Descriptions
- **announcements**: Array of announcement documents matching search criteria
- **totalCount**: Total number of announcements matching the search (for pagination)

## Business Logic

### Search Functionality
- **Keyword Search**: Searches announcement titles using text matching
- **Empty Keyword**: Returns all announcements when keyword is empty or not provided
- **Case Sensitivity**: Search is typically case-insensitive

### Filtering Options
- **Site Filtering**: Filter announcements for specific construction sites using `tongPlaceUUID`
- **Type Filtering**: Filter by announcement type to focus on specific communication types
- **Combined Filters**: Multiple filters can be applied simultaneously

### Pagination Behavior
- **Page-based**: Standard page/count pagination system
- **Sorting**: Results typically ordered by creation date (newest first)
- **Total Count**: Provides total matching records for UI pagination controls

## Usage Examples

### Basic Search with Pagination
```bash
curl -X GET \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?page=1&count=10' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Keyword Search
```bash
curl -X GET \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?keyword=safety&page=1&count=20' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Site-Specific Announcements
```bash
curl -X GET \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?tongPlaceUUID=987fcdeb-51a2-43d1-9c4f-123456789abc&page=1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Filter by Announcement Type
```bash
curl -X GET \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?announcementType=TONG_PLACE_ANNOUNCEMENT&page=1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Combined Search and Filtering
```bash
curl -X GET \
  'https://api.hongtong.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?keyword=meeting&tongPlaceUUID=987fcdeb-51a2-43d1-9c4f-123456789abc&announcementType=CONTRACTOR_ANNOUNCEMENT&page=1&count=15' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript Implementation
```javascript
async function searchAnnouncements(contractorUUID, searchParams = {}) {
  const params = new URLSearchParams();
  
  // Add pagination parameters
  params.append('page', searchParams.page || '1');
  params.append('count', searchParams.count || '20');
  
  // Add search keyword if provided
  if (searchParams.keyword) {
    params.append('keyword', searchParams.keyword);
  }
  
  // Add site filter if provided
  if (searchParams.tongPlaceUUID) {
    params.append('tongPlaceUUID', searchParams.tongPlaceUUID);
  }
  
  // Add type filter if provided
  if (searchParams.announcementType) {
    params.append('announcementType', searchParams.announcementType);
  }
  
  try {
    const response = await fetch(
      `/v1/announcements/contractors/${contractorUUID}/search/page?${params}`,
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
        announcements: result.announcements,
        totalCount: result.totalCount,
        hasMore: (searchParams.page || 1) * (searchParams.count || 20) < result.totalCount
      };
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to search announcements:', error);
    throw error;
  }
}

// Usage examples
const searchResults = await searchAnnouncements(contractorUUID, {
  keyword: 'safety meeting',
  page: 1,
  count: 10
});

const siteAnnouncements = await searchAnnouncements(contractorUUID, {
  tongPlaceUUID: 'site-uuid-here',
  announcementType: 'TONG_PLACE_ANNOUNCEMENT'
});
```

## Performance Considerations
- **Indexing**: Database indexes optimize keyword and filter searches
- **Pagination**: Efficient pagination reduces response size and load times
- **Caching**: Frequently searched results may be cached for performance

## Related APIs
- **Create Announcement**: `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Get Announcement Details**: `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page`
- **Search by Cursor**: `GET /v1/announcements/contractors/{contractorUUID}/search/cursor`