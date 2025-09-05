# GET /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/page

## Overview

**HIGH PRIORITY API ENDPOINT**

Retrieves a specific announcement with paginated comments using traditional page-based navigation. This endpoint provides an alternative to cursor-based pagination for contractor announcement details, offering familiar page navigation patterns suitable for web interfaces and scenarios where total count information is essential.

**Business Context**: This API enables contractors to view detailed announcement information with page-based comment pagination, supporting construction site communication workflows where users need to jump to specific pages or understand the total scope of discussions. The page-based approach provides predictable navigation patterns familiar to users of traditional web applications.

## Endpoint Details

- **Method**: `GET`
- **Path**: `/v1/announcements/contractors/:contractorUUID/announcements/:announcementId/page`
- **Controller**: `AnnouncementsController.findOneAnnouncementWitCommentsByPageNation`
- **Service Method**: `AnnouncementsService.findOneForDetailWithCommentsByPageNation`

## Authentication & Authorization

### Required Guards
1. **HealthStatusCheckGuard** - System health verification
2. **JWTUserGuard** - JWT token validation for authenticated users
3. **EmergencySirenGuard** - Emergency state verification

### Authorization
- **Bearer Token Required**: Yes (`@ApiBearerAuth('authorization')`)
- **Authorized User Types**: 
  - `OWNER` - Construction site owner
  - `CO_OWNER` - Co-owner with full access
  - `MANAGER` - Site manager
  - `COMMON_MEMBER` - Regular team member  
  - `VIEWER` - Read-only access

### Security Notes
- RoleGuard implementation is noted as incomplete (as of 2024-07-22)
- Future enhancement planned for contractor UUID validation during attendance check-in

## Path Parameters

### contractorUUID
- **Type**: `string` (UUID v4)
- **Required**: `true`
- **Description**: UUID of the contractor who owns the announcement
- **Validation**: Must be a valid UUID v4 format
- **Example**: `"550e8400-e29b-41d4-a716-446655440000"`

### announcementId  
- **Type**: `string` (MongoDB ObjectId)
- **Required**: `true`
- **Description**: MongoDB ObjectId of the announcement to retrieve
- **Validation**: Must be a valid MongoDB ObjectId
- **Example**: `"507f1f77bcf86cd799439011"`

## Query Parameters

### page
- **Type**: `number`
- **Required**: `false`
- **Default**: `1` (DEFAULT_PAGE_NO)
- **Description**: Page number for comment pagination (1-based indexing)
- **Validation**: Positive integer, processed by `GetPageNo()` utility which converts to 0-based for internal use
- **Example**: `3`
- **Note**: Page numbers less than or equal to 0 default to page 1

### count
- **Type**: `number`
- **Required**: `false`
- **Default**: `20` (DEFAULT_PAGE_ITEM_COUNT)
- **Description**: Number of comments to retrieve per page
- **Validation**: Positive integer, processed by `GetTakeNo()` utility
- **Example**: `10`
- **Note**: Values less than or equal to 0 default to 20

## Page-Based Pagination Mechanics

### How It Works
1. **Offset Calculation**: `skip = (page - 1) * limit` where page is 1-based for user interface
2. **Query Execution**: MongoDB `skip()` and `limit()` operations for pagination
3. **Total Count**: Separate `countDocuments()` query provides total comment count
4. **Page Navigation**: Users can jump to any page number directly
5. **Sorting**: Comments are sorted by `_id` in descending order (newest first)

### Database Query Structure
```javascript
// Page calculation utilities
const limit = GetTakeNo(count);        // Handles default and validation
const skip = GetPageNo(page) * limit;  // Converts to 0-based offset

// Filter query for comments
const filterQuery = {
  'contractor.uuid': contractorUUID,   // Contractor-specific filtering
  announcement: announcementId         // Announcement-specific filtering
};

// Parallel execution for performance
const [announcement, comments, totalCount] = await Promise.all([
  // Get announcement details
  this.announcementsModel.findOne({
    _id: announcementId, 
    deletedAt: { $exists: false }
  }),
  
  // Get paginated comments with replies
  this.announcementRootCommentsModel
    .find(filterQuery)
    .sort({ _id: 'desc' })
    .skip(skip)
    .limit(limit)
    .populate({
      path: 'replies',
      options: { sort: { _id: 'desc' }, limit }
    }),
    
  // Get total count for pagination metadata  
  this.announcementRootCommentsModel.countDocuments(filterQuery)
]);
```

### Performance Characteristics
- **Query Complexity**: O(skip + limit) due to offset-based navigation
- **Memory Usage**: Increases with page depth (skip value)
- **Database Load**: Higher for large skip values (deep pages)
- **Index Usage**: Requires compound indexes for optimal performance
- **Total Count**: Additional query required for pagination metadata

## Response Structure

### Success Response (200)

```typescript
{
  "announcement": {
    // Complete announcement object with paginated comments
    "_id": "507f1f77bcf86cd799439011",
    "title": "Safety Meeting Notice",
    "content": "Please attend mandatory safety briefing...",
    "createdAt": "2024-08-29T09:00:00.000Z",
    "updatedAt": "2024-08-29T09:00:00.000Z",
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "name": "ABC Construction"
    },
    "comments": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "content": "I'll be there on time",
        "createdAt": "2024-08-29T09:15:00.000Z",
        "author": {
          "userUUID": "660e8400-e29b-41d4-a716-446655440001",
          "name": "John Worker"
        },
        "replies": [
          {
            "_id": "507f1f77bcf86cd799439013", 
            "content": "See you there",
            "createdAt": "2024-08-29T09:20:00.000Z",
            "author": {
              "userUUID": "660e8400-e29b-41d4-a716-446655440002",
              "name": "Jane Supervisor" 
            }
          }
        ]
      }
    ]
  },
  "totalCount": 45
}
```

### Response Schema
- **announcement**: Complete announcement object with paginated comments array
- **totalCount**: Total number of root comments (excluding replies) for the announcement
- **comments**: Array of root comments with populated reply comments (limited by count parameter)

### Pagination Metadata Calculation
```javascript
// Calculate pagination information from response data
const currentPage = page || 1;
const itemsPerPage = count || DEFAULT_PAGE_ITEM_COUNT;
const totalPages = Math.ceil(totalCount / itemsPerPage);
const hasNextPage = currentPage < totalPages;
const hasPreviousPage = currentPage > 1;
```

## Page-Based vs Cursor-Based Pagination Comparison

### When to Use Page-Based Pagination

#### Ideal Scenarios
1. **Web Interfaces** - Traditional page navigation with numbered pages
2. **Small to Medium Datasets** - Comment counts under 10,000 for optimal performance
3. **Jump Navigation** - Users need to jump to specific pages (e.g., "Go to page 5")
4. **Total Count Display** - UI requires showing "Page 3 of 10" or similar
5. **Search Results** - When users expect familiar pagination patterns
6. **Administrative Interfaces** - Back-office tools requiring precise navigation

#### Advantages
- **Familiar UX** - Users understand page numbers intuitively
- **Direct Navigation** - Jump to any page without loading previous pages
- **Total Count** - Provides complete pagination context
- **Stateless** - No cursor state to manage between requests
- **SEO Friendly** - URL patterns support search engine crawling

#### Disadvantages
- **Performance Degradation** - Slower queries for high page numbers
- **Inconsistent Results** - New comments can shift pagination boundaries
- **Database Load** - Higher resource usage for deep pages
- **Memory Usage** - Skip operations require more memory

### When to Use Cursor-Based Pagination

#### Ideal Scenarios
1. **Mobile Applications** - Infinite scroll and progressive loading
2. **Large Datasets** - Comment counts over 10,000 for consistent performance
3. **Real-time Feeds** - Live updating content streams
4. **High Traffic APIs** - Performance-critical applications
5. **Social Media Style** - Timeline-based content consumption

#### Advantages
- **Consistent Performance** - O(log n) query time regardless of page depth
- **Real-time Safe** - New content doesn't affect pagination boundaries
- **Scalable** - Handles millions of records efficiently
- **Memory Efficient** - Constant memory usage per query

#### Disadvantages
- **Complex UX** - No direct page jumping capability
- **Cursor Management** - Client must track cursor state
- **No Total Count** - Cannot show "X of Y pages"
- **Limited Navigation** - Only forward/backward navigation

### Implementation Comparison

| Aspect | Page-Based | Cursor-Based |
|--------|------------|--------------|
| **Query Pattern** | `skip(offset).limit(count)` | `find({_id: {$lt: cursor}}).limit(count)` |
| **Performance** | O(skip + limit) | O(log n + limit) |
| **Total Count** | ✅ Available | ❌ Not provided |
| **Jump Navigation** | ✅ Direct page access | ❌ Sequential only |
| **Real-time Consistency** | ❌ Can show duplicates | ✅ Consistent results |
| **Database Resources** | High for deep pages | Constant |
| **Client Complexity** | Low | Medium |
| **Mobile Optimization** | Poor for large datasets | Excellent |

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST invalid announcement id",
  "error": "Bad Request"
}
```
**Causes**: Invalid announcementId, announcement not found, or announcement is soft-deleted

### 401 Unauthorized  
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```
**Causes**: Missing or invalid JWT token

### 403 Forbidden
```json
{
  "statusCode": 403, 
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```
**Causes**: User doesn't have required permissions for the resource

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Request Timeout"
}
```
**Causes**: Database query timeout (common with high skip values), network issues

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict", 
  "error": "Conflict"
}
```
**Causes**: Data consistency issues, concurrent access conflicts

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests",
  "error": "Too Many Requests"  
}
```
**Causes**: Rate limiting exceeded, throttling applied

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error",
  "error": "Internal Server Error"
}
```
**Causes**: Database connection issues, unexpected server errors

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "일시적 장애", 
  "error": "Service Unavailable"
}
```
**Causes**: Temporary system maintenance, service overload

## Usage Examples

### First Page Request
```bash
curl -X GET \
  "https://api.hongtongtong.com/v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/announcements/507f1f77bcf86cd799439011/page" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Specific Page with Custom Page Size
```bash
curl -X GET \
  "https://api.hongtongtong.com/v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/announcements/507f1f77bcf86cd799439011/page?page=3&count=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Large Page Request (Performance Testing)
```bash
curl -X GET \
  "https://api.hongtongtong.com/v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/announcements/507f1f77bcf86cd799439011/page?page=100&count=50" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Web Application Implementation
```javascript
class PageBasedAnnouncementView {
  constructor(announcementId, contractorUUID) {
    this.announcementId = announcementId;
    this.contractorUUID = contractorUUID;
    this.currentPage = 1;
    this.pageSize = 20;
    this.totalPages = 0;
  }

  async loadPage(pageNumber = 1, pageSize = 20) {
    const params = new URLSearchParams({
      page: pageNumber.toString(),
      count: pageSize.toString()
    });
    
    const response = await fetch(
      `/v1/announcements/contractors/${this.contractorUUID}/announcements/${this.announcementId}/page?${params}`,
      {
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    const data = await response.json();
    
    // Calculate pagination metadata
    this.currentPage = pageNumber;
    this.pageSize = pageSize;
    this.totalPages = Math.ceil(data.totalCount / pageSize);
    
    return data;
  }
  
  async goToPage(pageNumber) {
    if (pageNumber < 1 || pageNumber > this.totalPages) {
      throw new Error(`Invalid page number: ${pageNumber}`);
    }
    
    return await this.loadPage(pageNumber, this.pageSize);
  }
  
  async nextPage() {
    if (this.currentPage < this.totalPages) {
      return await this.loadPage(this.currentPage + 1, this.pageSize);
    }
    return null;
  }
  
  async previousPage() {
    if (this.currentPage > 1) {
      return await this.loadPage(this.currentPage - 1, this.pageSize);
    }
    return null;
  }
  
  getPaginationInfo() {
    return {
      currentPage: this.currentPage,
      totalPages: this.totalPages,
      pageSize: this.pageSize,
      hasNextPage: this.currentPage < this.totalPages,
      hasPreviousPage: this.currentPage > 1
    };
  }
}
```

### React Component Example
```jsx
function AnnouncementPagedComments({ announcementId, contractorUUID }) {
  const [announcement, setAnnouncement] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [pageSize] = useState(20);
  
  const totalPages = Math.ceil(totalCount / pageSize);
  
  const loadPage = async (page) => {
    setLoading(true);
    try {
      const response = await fetch(
        `/v1/announcements/contractors/${contractorUUID}/announcements/${announcementId}/page?page=${page}&count=${pageSize}`,
        {
          headers: { 'Authorization': `Bearer ${authToken}` }
        }
      );
      
      const data = await response.json();
      setAnnouncement(data.announcement);
      setTotalCount(data.totalCount);
      setCurrentPage(page);
    } catch (error) {
      console.error('Failed to load page:', error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    loadPage(1);
  }, [announcementId, contractorUUID]);
  
  return (
    <div>
      <AnnouncementDetails announcement={announcement} />
      
      <CommentsList comments={announcement?.comments || []} />
      
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={loadPage}
        loading={loading}
      />
    </div>
  );
}

function PaginationControls({ currentPage, totalPages, onPageChange, loading }) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  
  return (
    <div className="pagination">
      <button 
        disabled={currentPage === 1 || loading}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </button>
      
      {pages.map(page => (
        <button
          key={page}
          className={page === currentPage ? 'active' : ''}
          disabled={loading}
          onClick={() => onPageChange(page)}
        >
          {page}
        </button>
      ))}
      
      <button
        disabled={currentPage === totalPages || loading}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </button>
      
      <span>Page {currentPage} of {totalPages}</span>
    </div>
  );
}
```

## Technical Implementation Details

### Database Operations
- **Primary Query**: MongoDB find operation with skip/limit pagination
- **Population**: Comments populated with replies using Mongoose populate  
- **Transaction**: Wrapped in `executeQueryAndOperationWithTransaction` for data consistency
- **Parallel Execution**: Announcement, comments, and count queries run concurrently
- **Indexes**: Requires compound indexes on `contractor.uuid`, `announcement`, and `_id`

### Performance Optimization Strategies

#### Database Level
```javascript
// Recommended MongoDB indexes for optimal performance
db.announcementRootComments.createIndex({
  "contractor.uuid": 1,
  "announcement": 1,
  "_id": -1
});

// For deep pagination optimization
db.announcementRootComments.createIndex({
  "contractor.uuid": 1,
  "announcement": 1,
  "_id": -1
}, {
  "partialFilterExpression": {
    "contractor.uuid": { "$exists": true }
  }
});
```

#### Application Level
```javascript
// Pagination utility functions
const GetPageNo = (page) => 
  page <= 0 || page === undefined || page === null 
    ? 0 
    : parseInt(page.toString(), 10) - 1;  // Convert to 0-based

const GetTakeNo = (count) =>
  count <= 0 || count === undefined || count === null
    ? DEFAULT_PAGE_ITEM_COUNT
    : parseInt(count.toString(), 10);
```

### Caching Strategies
```javascript
// Redis caching for frequently accessed pages
const cacheKey = `announcement:${announcementId}:contractor:${contractorUUID}:page:${page}:count:${count}`;
const cachedResult = await redis.get(cacheKey);

if (cachedResult) {
  return JSON.parse(cachedResult);
}

const result = await fetchAnnouncementPage(params);

// Cache for 5 minutes with shorter TTL for first pages
const ttl = page <= 3 ? 300 : 600;
await redis.setex(cacheKey, ttl, JSON.stringify(result));

return result;
```

## Best Practices

### Client Implementation
1. **Page Size Optimization**: Use 10-20 items per page for optimal performance
2. **Progress Indication**: Show loading states during page transitions
3. **Error Handling**: Implement retry logic with exponential backoff
4. **URL State Management**: Reflect current page in URL for bookmarking
5. **Preloading**: Consider preloading next/previous pages for faster navigation

### Performance Guidelines
1. **Limit Deep Pagination**: Warn users when accessing pages beyond reasonable limits (>100)
2. **Alternative Navigation**: Provide search and filtering to reduce deep page access
3. **Caching Strategy**: Cache frequently accessed pages with appropriate TTL
4. **Index Optimization**: Monitor query performance and optimize indexes regularly
5. **Page Size Limits**: Enforce maximum page size limits (e.g., 100 items)

### Data Consistency
1. **Refresh Strategy**: Implement refresh mechanisms for stale data
2. **Real-time Updates**: Consider WebSocket integration for live comment updates
3. **Optimistic Updates**: Show immediate UI changes while syncing with server
4. **Conflict Resolution**: Handle concurrent comment modifications gracefully

## Migration Guidelines

### From Cursor to Page-Based
```javascript
// Convert cursor-based implementation to page-based
class PaginationMigrator {
  // Estimate page number from cursor position
  async estimatePageFromCursor(announcementId, contractorUUID, cursorId) {
    const totalCount = await this.getTotalCount(announcementId, contractorUUID);
    const positionFromEnd = await this.getPositionFromEnd(cursorId);
    const estimatedPage = Math.ceil((totalCount - positionFromEnd) / this.pageSize);
    
    return Math.max(1, estimatedPage);
  }
  
  // Provide smooth transition for existing cursor-based clients
  async handleLegacyClient(request) {
    if (request.query.cursor && !request.query.page) {
      const estimatedPage = await this.estimatePageFromCursor(
        request.params.announcementId,
        request.params.contractorUUID,
        request.query.cursor
      );
      
      return this.redirectToPageBased(request, estimatedPage);
    }
    
    return this.handlePageBasedRequest(request);
  }
}
```

### From Page to Cursor-Based
```javascript
// Provide cursor for page-based clients migrating to cursor-based
function getLastItemCursor(pageBasedResponse) {
  const comments = pageBasedResponse.announcement.comments;
  if (comments && comments.length > 0) {
    return comments[comments.length - 1]._id;
  }
  return null;
}

// Include cursor hints in page-based responses for migration
function addMigrationHints(response, page, count) {
  return {
    ...response,
    _pagination: {
      currentPage: page,
      nextPageCursor: getLastItemCursor(response),
      // Migration helper URLs
      cursorBasedUrl: `/v1/announcements/contractors/${contractorUUID}/announcements/${announcementId}/cursor?commentId=${getLastItemCursor(response)}&count=${count}`
    }
  };
}
```

## Monitoring and Observability

### Key Metrics
- **Response Time by Page**: Track performance degradation with higher page numbers
- **Page Access Patterns**: Monitor which pages are accessed most frequently
- **Error Rate by Page Depth**: Higher error rates on deep pages indicate performance issues
- **Cache Hit Rate**: Monitor effectiveness of page-based caching strategy
- **Database Query Performance**: Track skip operation performance and index effectiveness

### Performance Alerting
```javascript
// Performance monitoring thresholds
const PERFORMANCE_THRESHOLDS = {
  responseTime: {
    page_1_to_10: 200,    // First 10 pages: 200ms
    page_11_to_50: 500,   // Pages 11-50: 500ms
    page_51_plus: 1000    // Deep pages: 1000ms
  },
  errorRate: {
    overall: 0.05,        // 5% overall error rate
    deepPages: 0.10       // 10% for pages > 50
  }
};

// Alert conditions
function shouldAlert(page, responseTime, errorRate) {
  const threshold = page <= 10 ? PERFORMANCE_THRESHOLDS.responseTime.page_1_to_10 :
                   page <= 50 ? PERFORMANCE_THRESHOLDS.responseTime.page_11_to_50 :
                   PERFORMANCE_THRESHOLDS.responseTime.page_51_plus;
                   
  return responseTime > threshold || 
         errorRate > (page > 50 ? PERFORMANCE_THRESHOLDS.errorRate.deepPages : PERFORMANCE_THRESHOLDS.errorRate.overall);
}
```

### Dashboard Metrics
1. **Average Response Time by Page Range** (1-10, 11-50, 51+)
2. **Page Access Distribution** (heat map of page access frequency)
3. **Error Rate by Page Depth** (identify problematic page ranges)
4. **Database Skip Operation Performance** (MongoDB specific metrics)
5. **Cache Performance** (hit/miss rates by page range)

## Related Endpoints

### Complementary Announcement APIs
- `GET /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/cursor` - Cursor-based pagination alternative
- `POST /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/comments` - Create comment
- `GET /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/comments/:commentId/replies/page` - Reply pagination

### Comment Management APIs  
- `PATCH /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/comments/:commentId` - Update comment
- `DELETE /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/comments/:commentId` - Delete comment

## Use Case Scenarios

### Administrative Dashboard
```javascript
// Admin interface requiring page jumping and total counts
class AdminAnnouncementView {
  async showAnnouncementReport(announcementId, contractorUUID) {
    const firstPage = await this.loadPage(1, 50);
    const totalComments = firstPage.totalCount;
    const totalPages = Math.ceil(totalComments / 50);
    
    // Display overview statistics
    console.log(`Total Comments: ${totalComments}`);
    console.log(`Total Pages: ${totalPages}`);
    
    // Load specific pages for analysis
    if (totalPages > 10) {
      const lastPage = await this.loadPage(totalPages, 50);
      console.log('Latest comments:', firstPage.announcement.comments);
      console.log('Oldest comments:', lastPage.announcement.comments);
    }
  }
}
```

### Web Application Pagination
```javascript
// Traditional web pagination interface
class WebAnnouncementComments {
  renderPaginationNav(currentPage, totalPages) {
    const maxVisible = 10;
    const startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    const endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    return {
      pages: Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i),
      showFirstPage: startPage > 1,
      showLastPage: endPage < totalPages,
      showPrevious: currentPage > 1,
      showNext: currentPage < totalPages
    };
  }
}
```

### SEO-Optimized Content
```javascript
// Generate SEO-friendly URLs for announcement pages
class SEOAnnouncementPages {
  generateCanonicalURL(announcementId, contractorUUID, page = 1) {
    const baseUrl = `https://construction-site.com/announcements/${announcementId}`;
    return page === 1 ? baseUrl : `${baseUrl}?page=${page}`;
  }
  
  generatePaginationMeta(currentPage, totalPages, announcementId, contractorUUID) {
    return {
      canonical: this.generateCanonicalURL(announcementId, contractorUUID, currentPage),
      prev: currentPage > 1 ? this.generateCanonicalURL(announcementId, contractorUUID, currentPage - 1) : null,
      next: currentPage < totalPages ? this.generateCanonicalURL(announcementId, contractorUUID, currentPage + 1) : null
    };
  }
}
```

This endpoint represents a crucial component of the construction site communication system, providing familiar page-based navigation for announcement discussions while offering clear trade-offs compared to cursor-based pagination. The choice between page-based and cursor-based approaches should be based on specific use case requirements, dataset size, and user interface patterns.