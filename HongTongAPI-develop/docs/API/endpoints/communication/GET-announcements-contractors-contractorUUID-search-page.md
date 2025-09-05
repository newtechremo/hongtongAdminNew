# GET /v1/announcements/contractors/:contractorUUID/search/page

## Overview

**HIGH PRIORITY API ENDPOINT**

Search announcements with traditional page-based pagination for contractor organizations. This endpoint provides full-text search capabilities across announcement titles and descriptions with offset-based pagination, offering an alternative to cursor-based pagination for scenarios requiring traditional page navigation, total count information, and jump-to-page functionality.

## Endpoint Details

- **Method:** `GET`
- **Path:** `/v1/announcements/contractors/:contractorUUID/search/page`
- **Controller:** `AnnouncementsController.searchAnnouncementsByPageNation()`
- **Service:** `AnnouncementsService.searchAnnouncementsByPageNation()`
- **Authentication:** Required (JWT User)
- **Authorization:** User roles (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER)

## Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation
- `EmergencySirenGuard` - Emergency state checking

### Access Control
- **Authorized Roles:** OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Authorization:** Bearer token in Authorization header
- **Scope:** Contractor organization access

## Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Unique identifier of the contractor organization |

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number for pagination (1-based indexing) |
| `count` | number | No | 20 | Number of items per page (max items per page) |
| `keyword` | string | No | '' | Search term for full-text search in title and description |
| `tongPlaceUUID` | string (UUID v4) | No | - | Filter results to specific construction site/workplace |
| `announcementType` | enum | No | - | Filter by announcement type |

### Announcement Type Options

| Value | Description |
|-------|-------------|
| `CONTRACTOR_ANNOUNCEMENT` | General contractor announcements |
| `TONG_PLACE_ANNOUNCEMENT` | Site-specific announcements (created by contractor managers) |
| `HEAD_QUARTERS_ANNOUNCEMENT` | Head office announcements (viewable regardless of attendance status) |

## Search Algorithm

### Full-Text Search Implementation
- **Search Fields:** `title` and `description` fields
- **Search Method:** Case-insensitive regex pattern matching
- **Query Logic:** MongoDB `$or` operator searches both fields
- **Pattern:** Uses JavaScript RegExp with 'i' flag for case-insensitive matching

### Filter Query Structure

**Without TongPlace Filter:**
```javascript
{
  $or: [
    {
      'contractor.uuid': contractorUUID,
      title: { $regex: regExp },
      deletedAt: { $exists: false }
    },
    {
      'contractor.uuid': contractorUUID,
      description: { $regex: regExp },
      deletedAt: { $exists: false }
    }
  ]
}
```

**With TongPlace Filter:**
```javascript
{
  $or: [
    {
      'contractor.uuid': contractorUUID,
      'tongPlace.uuid': tongPlaceUUID,
      title: { $regex: regExp },
      deletedAt: { $exists: false }
    },
    {
      'contractor.uuid': contractorUUID,
      'tongPlace.uuid': tongPlaceUUID,
      description: { $regex: regExp },
      deletedAt: { $exists: false }
    }
  ]
}
```

## Pagination Implementation

### Page-Based Pagination Logic
```javascript
const limit = GetTakeNo(count);           // Default: 20 items
const skip = GetPageNo(page) * limit;     // Offset calculation: (page - 1) * limit
```

### Pagination Utilities
- `GetPageNo(page)`: Converts 1-based page to 0-based offset index
- `GetTakeNo(count)`: Validates and defaults item count to 20

### Database Query
```javascript
const [announcements, totalCount] = await Promise.all([
  this.announcementsModel
    .find(filterQuery, {}, { session })
    .sort({ _id: 'desc' })           // Latest first
    .skip(skip)                      // Offset for pagination
    .limit(limit)                    // Page size limit
    .exec(),
  this.announcementsModel.countDocuments(filterQuery, { session }).exec()
]);
```

## Response Format

### Success Response (200)

```json
{
  "announcements": [
    {
      "_id": "64a1b2c3d4e5f6789012345",
      "title": "Safety Meeting Tomorrow",
      "description": "Important safety briefing for all workers",
      "announcementType": "TONG_PLACE_ANNOUNCEMENT",
      "contractor": {
        "uuid": "contractor-uuid",
        "name": "ABC Construction"
      },
      "tongPlace": {
        "uuid": "tongplace-uuid",
        "name": "Building Site A"
      },
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T09:00:00.000Z",
      "isPublished": true,
      "viewCount": 25,
      "commentsCount": 3
    }
  ],
  "totalCount": 157
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `announcements` | Array | Array of announcement objects |
| `totalCount` | number | Total number of search results (for pagination metadata) |

### Individual Announcement Object

| Field | Type | Description |
|-------|------|-------------|
| `_id` | string | MongoDB ObjectId of the announcement |
| `title` | string | Announcement title |
| `description` | string | Announcement content/description |
| `announcementType` | enum | Type of announcement |
| `contractor` | object | Contractor organization information |
| `tongPlace` | object | Construction site information (if applicable) |
| `createdAt` | string (ISO date) | Creation timestamp |
| `updatedAt` | string (ISO date) | Last modification timestamp |
| `isPublished` | boolean | Publication status |
| `viewCount` | number | Number of views |
| `commentsCount` | number | Number of comments |

## Page-Based vs Cursor-Based Search Comparison

### Page-Based Search (This Endpoint)

**Advantages:**
- **Jump-to-Page:** Navigate directly to any page number
- **Total Count:** Provides total result count for UI pagination controls
- **Predictable Navigation:** Standard page numbers (1, 2, 3, etc.)
- **Search Result Context:** Users know position within total results
- **UI Friendly:** Easy to implement traditional pagination controls

**Disadvantages:**
- **Performance Impact:** `OFFSET/SKIP` operations become slower with large datasets
- **Deep Page Performance:** High page numbers (e.g., page 1000) have degraded performance
- **Result Consistency:** Potential for duplicate/missing items during concurrent insertions

### Cursor-Based Search (/search/cursor)

**Advantages:**
- **Consistent Performance:** Same speed regardless of position in dataset
- **Real-time Stability:** Handles concurrent data changes gracefully
- **Efficient for Large Datasets:** No OFFSET operation overhead
- **Memory Efficient:** Constant memory usage

**Disadvantages:**
- **No Jump-to-Page:** Can only navigate forward/backward sequentially
- **No Total Count:** Cannot determine total result set size
- **Complex UI:** Requires different pagination controls
- **No Position Context:** Users don't know their position in results

### When to Use Each Approach

**Use Page-Based Search When:**
- Total count information is required
- Jump-to-page functionality is needed
- Traditional pagination UI is preferred
- Result set size is manageable (< 10,000 results)
- Search is performed occasionally

**Use Cursor-Based Search When:**
- Large result sets (> 10,000 results)
- High-frequency searching
- Real-time data with frequent insertions
- Performance is critical
- Mobile applications with infinite scroll

## Performance Considerations

### Index Usage
- **Primary Index:** Compound index on `contractor.uuid` + `deletedAt`
- **Search Index:** Text indexes on `title` and `description` fields
- **TongPlace Index:** Compound index on `tongPlace.uuid` + `contractor.uuid`

### Performance Characteristics
- **Small Pages (1-100):** Excellent performance
- **Medium Pages (100-1000):** Good performance
- **Large Pages (1000+):** Degraded performance with OFFSET overhead
- **Search with Filters:** Performance depends on index coverage

### Optimization Recommendations
1. **Limit Page Depth:** Consider maximum page number limits
2. **Search Indexing:** Ensure proper text indexes on searchable fields
3. **Result Caching:** Cache frequently accessed search results
4. **Progressive Loading:** Show initial results quickly, load counts asynchronously

## Error Handling

### Validation Errors (400 Bad Request)

```json
{
  "statusCode": 400,
  "message": [
    "contractorUUID must be a UUID",
    "page must be a positive number",
    "count must be a positive number"
  ],
  "error": "Bad Request"
}
```

### Authentication Errors (401 Unauthorized)

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "JWT token invalid or expired"
}
```

### Authorization Errors (403 Forbidden)

```json
{
  "statusCode": 403,
  "message": "Insufficient permissions",
  "error": "Access denied for contractor resource"
}
```

### Not Found (404)

```json
{
  "statusCode": 404,
  "message": "Contractor not found",
  "error": "Not Found"
}
```

## Example Requests

### Basic Search with Pagination

```bash
GET /v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?keyword=safety&page=1&count=10
Authorization: Bearer <jwt-token>
```

### Site-Specific Search

```bash
GET /v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?tongPlaceUUID=987e4567-e89b-12d3-a456-426614174001&keyword=meeting&page=2&count=20
Authorization: Bearer <jwt-token>
```

### Filtered by Announcement Type

```bash
GET /v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?announcementType=TONG_PLACE_ANNOUNCEMENT&keyword=urgent&page=1&count=15
Authorization: Bearer <jwt-token>
```

### Get All Announcements (No Keyword)

```bash
GET /v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/search/page?page=1&count=25
Authorization: Bearer <jwt-token>
```

## Integration Notes

### Frontend Integration
```javascript
// Example pagination metadata calculation
const totalPages = Math.ceil(totalCount / pageSize);
const hasNextPage = currentPage < totalPages;
const hasPrevPage = currentPage > 1;

// Jump to specific page
const jumpToPage = (pageNumber) => {
  if (pageNumber >= 1 && pageNumber <= totalPages) {
    fetchSearchResults(pageNumber);
  }
};
```

### Search State Management
```javascript
const searchState = {
  keyword: 'safety',
  contractorUUID: '123e4567-e89b-12d3-a456-426614174000',
  tongPlaceUUID: null,
  announcementType: null,
  currentPage: 1,
  pageSize: 20,
  totalCount: 0,
  results: []
};
```

## Database Transaction Handling

### Transaction Scope
- Uses `executeQueryAndOperationWithTransaction` for consistency
- MongoDB session support for transaction isolation
- Parallel execution of search query and count query for performance

### Error Recovery
- Automatic transaction rollback on errors
- Serialized error handling with structured logging
- Connection pool management for concurrent requests

## Business Logic Notes

### Search Scope
- **Contractor-Specific:** Only searches announcements within contractor organization
- **Soft Delete Aware:** Excludes deleted announcements (`deletedAt: { $exists: false }`)
- **Permission-Based:** Results filtered by user's organizational access

### Special Considerations
- **Emergency State:** EmergencySirenGuard may restrict access during emergency situations
- **Health Check:** System health verification before processing requests
- **Role-Based Access:** Future role guard implementation planned (noted in code comments)

### Data Consistency
- MongoDB session ensures consistent read/write operations
- Parallel count and search queries maintain atomicity
- Sort by `_id` descending ensures latest-first ordering

## Related Endpoints

- **Cursor-Based Search:** `GET /v1/announcements/contractors/:contractorUUID/search/cursor`
- **Announcement Details:** `GET /v1/announcements/contractors/:contractorUUID/announcements/:announcementId`
- **Create Announcement:** `POST /v1/announcements/contractors/:contractorUUID`

## Version History

- **v1.0:** Initial implementation with basic search and pagination
- **Current:** Enhanced with announcement type filtering and TongPlace scoping

---

**File Path:** `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/announcements/announcements.controller.ts` (lines 1390-1430)  
**Service Path:** `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/announcements/announcements.service.ts` (lines 573-618)