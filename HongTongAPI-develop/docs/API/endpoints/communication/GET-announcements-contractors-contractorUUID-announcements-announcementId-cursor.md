# GET /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/cursor

## Overview

**HIGH PRIORITY API ENDPOINT**

Retrieves a specific announcement with paginated comments using cursor-based navigation. This endpoint is critical for efficient pagination of announcement details with associated comments, providing superior performance for mobile applications and large comment datasets.

**Business Context**: This API enables contractors to view detailed announcement information with efficiently paginated comments, supporting real-time communication workflows in construction site management. The cursor-based pagination ensures consistent performance regardless of comment volume.

## Endpoint Details

- **Method**: `GET`
- **Path**: `/v1/announcements/contractors/:contractorUUID/announcements/:announcementId/cursor`
- **Controller**: `AnnouncementsController.findOneAnnouncementWitCommentsByCursor`
- **Service Method**: `AnnouncementsService.findOneForDetailWithCommentsByCursor`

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

### count
- **Type**: `number`
- **Required**: `false`
- **Default**: `20` (DEFAULT_PAGE_ITEM_COUNT)
- **Description**: Number of comments to retrieve in the response
- **Validation**: Positive integer, processed by `GetTakeNo()` utility
- **Example**: `10`

### commentId
- **Type**: `string` (MongoDB ObjectId)  
- **Required**: `false`
- **Description**: Cursor position - ObjectId of the last comment from previous page
- **Validation**: Must be a valid MongoDB ObjectId when provided
- **Usage**: For pagination navigation - retrieve comments older than this ID
- **Example**: `"507f1f77bcf86cd799439012"`

## Cursor-Based Pagination Mechanics

### How It Works
1. **First Request**: Omit `commentId` parameter to get the most recent comments
2. **Subsequent Requests**: Use the `_id` of the last comment from previous response as `commentId`
3. **Direction**: Always retrieves comments older than the cursor (chronological backward navigation)
4. **Sorting**: Comments are sorted by `_id` in descending order (newest first)

### Filter Logic
```javascript
// When commentId is provided (cursor navigation)
const filterQuery = {
  _id: { $lt: commentId },           // Comments older than cursor
  'contractor.uuid': contractorUUID, // Contractor-specific filtering
  announcement: announcementId       // Announcement-specific filtering
};

// When commentId is not provided (first page)
const filterQuery = {
  'contractor.uuid': contractorUUID,
  announcement: announcementId
};
```

### Performance Benefits
- **Consistent Performance**: Query time remains constant regardless of page depth
- **Real-time Safe**: New comments don't affect pagination consistency  
- **Mobile Optimized**: Reduces memory usage and network overhead
- **Scalable**: Handles large comment datasets efficiently

## Response Structure

### Success Response (200)

```typescript
{
  "announcement": {
    // Announcement details with populated comments array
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

### Comment Population Details
- **Root Comments**: Limited by `count` parameter  
- **Replies**: Each root comment includes populated replies (also limited by count)
- **Sorting**: Both root comments and replies sorted by `_id: desc` (newest first)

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
**Causes**: Database query timeout, network issues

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
  "https://api.hongtongtong.com/v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/announcements/507f1f77bcf86cd799439011/cursor?count=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Cursor Navigation (Next Page)
```bash  
curl -X GET \
  "https://api.hongtongtong.com/v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/announcements/507f1f77bcf86cd799439011/cursor?count=20&commentId=507f1f77bcf86cd799439012" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Mobile App Implementation
```javascript
class AnnouncementDetail {
  async loadComments(announcementId, contractorUUID, cursor = null) {
    const params = new URLSearchParams({
      count: '20'
    });
    
    if (cursor) {
      params.append('commentId', cursor);
    }
    
    const response = await fetch(
      `/v1/announcements/contractors/${contractorUUID}/announcements/${announcementId}/cursor?${params}`,
      {
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return await response.json();
  }
  
  async loadMoreComments() {
    const lastComment = this.comments[this.comments.length - 1];
    const nextPage = await this.loadComments(
      this.announcementId,
      this.contractorUUID, 
      lastComment._id
    );
    
    this.comments.push(...nextPage.announcement.comments);
  }
}
```

## Technical Implementation Details

### Database Operations
- **Primary Query**: MongoDB find operation with cursor-based filtering
- **Population**: Comments populated with replies using Mongoose populate
- **Transaction**: Wrapped in `executeQueryAndOperationWithTransaction` for data consistency
- **Indexes**: Optimized with compound indexes on `contractor.uuid`, `announcement`, and `_id`

### Performance Characteristics  
- **Query Complexity**: O(log n) due to indexed cursor navigation
- **Memory Usage**: Constant regardless of total comment count
- **Network Efficiency**: Only requested page size transferred
- **Caching**: Response cacheable based on cursor position

### Business Logic Flow
1. **Parameter Validation**: Path and query parameters validated via DTOs
2. **Authentication**: JWT token validation and user permission check  
3. **Database Query**: Cursor-based comment retrieval with populated replies
4. **Response Assembly**: Announcement object merged with paginated comments
5. **Transaction Handling**: Automatic rollback on errors via transaction wrapper

## Related Endpoints

### Complementary Announcement APIs
- `GET /v1/announcements/contractors/:contractorUUID/announcements/:announcementId` - Page-based pagination
- `POST /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/comments` - Create comment
- `GET /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/comments/:commentId/replies/cursor` - Reply pagination

### Comment Management APIs  
- `PATCH /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/comments/:commentId` - Update comment
- `DELETE /v1/announcements/contractors/:contractorUUID/announcements/:announcementId/comments/:commentId` - Delete comment

## Best Practices

### Client Implementation
1. **Cache Management**: Cache responses locally to reduce redundant requests
2. **Progressive Loading**: Implement infinite scroll with cursor-based pagination
3. **Error Handling**: Implement retry logic with exponential backoff
4. **State Management**: Track cursor position for consistent navigation

### Performance Optimization
1. **Request Batching**: Combine with other API calls when possible
2. **Compression**: Enable gzip compression for response payloads  
3. **Caching Headers**: Leverage ETags and cache-control headers
4. **Connection Reuse**: Use HTTP/2 or connection pooling

### Data Consistency
1. **Real-time Updates**: Consider WebSocket integration for live comment updates
2. **Optimistic UI**: Update UI immediately, sync with server asynchronously
3. **Conflict Resolution**: Handle concurrent comment modifications gracefully

## Migration Notes

### From Page-based to Cursor-based
- **Backward Compatibility**: Both pagination methods supported simultaneously
- **Client Migration**: Gradual transition recommended for mobile apps
- **Performance Gains**: Cursor-based shows significant improvement with >1000 comments
- **API Consistency**: Response structure identical between both approaches

## Monitoring and Observability

### Key Metrics
- **Response Time**: Target <200ms for cursor navigation
- **Error Rate**: Monitor 400/500 error patterns
- **Cache Hit Rate**: Track cursor-based cache effectiveness  
- **Database Performance**: Monitor query execution time and index usage

### Alerting Thresholds
- **Response Time**: Alert if >500ms consistently
- **Error Rate**: Alert if >5% over 5-minute window
- **Database Load**: Monitor connection pool utilization

This endpoint represents a critical component of the construction site communication system, enabling efficient navigation through announcement discussions while maintaining optimal performance characteristics for mobile and web clients.