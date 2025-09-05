# DELETE /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}

## Overview
Performs a soft delete operation on a specific announcement. This endpoint marks the announcement as deleted without permanently removing it from the database, maintaining data integrity and audit trails while removing it from active use.

## Endpoint Details
- **Method**: DELETE
- **URL**: `/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}`
- **Content-Type**: `application/json`

## Authentication
- **Required**: Yes
- **Type**: Bearer Token (JWT)
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication
  - `EmergencySirenGuard` - Emergency status check
  - `RoleGuard` - Permission-based access control

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Unique identifier of the contractor organization |
| `tongPlaceUUID` | string (UUID v4) | Yes | Unique identifier of the construction site |
| `announcementId` | string (MongoDB ObjectId) | Yes | Unique identifier of the announcement to delete |

## Authorization Rules
- **Author Permission**: Only the original author can delete their announcement
- **Role Validation**: User must have appropriate role permissions
- **Contractor Access**: User must have access to the specified contractor
- **TongPlace Access**: User must have access to the specified construction site

## Response

### Success Response (200 OK)

```json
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
  "description": "Mandatory safety meeting for all managers at 9 AM in the main conference room.",
  "comments": [],
  "images": [],
  "files": [],
  "createdAt": "2023-12-01T10:00:00Z",
  "updatedAt": "2023-12-01T10:00:00Z",
  "deletedAt": "2023-12-01T14:30:00Z"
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
  "message": "Forbidden: Only the author can delete this announcement",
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

### Soft Delete Implementation
1. **Data Preservation**: Announcement data is preserved with `deletedAt` timestamp
2. **Audit Trail**: Maintains complete record of who deleted what and when
3. **Cascade Effects**: Comments and replies remain but announcement becomes inaccessible
4. **File Handling**: Associated files remain in S3 but access is restricted

### Author Validation
- **Identity Check**: Validates requesting user is the original author
- **UUID Matching**: Compares requester UUID with announcement `authorUUID`
- **Permission Inheritance**: Author permissions verified through contractor relationship

### Transaction Safety
- **Database Transaction**: Wrapped in MongoDB transaction for consistency
- **Rollback Support**: Automatic rollback on any operation failure
- **Concurrent Access**: Handles concurrent delete attempts safely

### Impact Assessment
- **Search Results**: Deleted announcements excluded from search results
- **Related Data**: Comments become inaccessible but are preserved
- **Notifications**: No further notifications sent for deleted announcements

## Usage Examples

### Delete Announcement
```bash
curl -X DELETE \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e12b-34c5-d678-901234567890/announcements/60d5ecb8b392a72b0c123456' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Check Deletion Status
```bash
# This will return 404 after successful deletion
curl -X GET \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/announcements/60d5ecb8b392a72b0c123456/page' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

## Implementation Notes

### Security Considerations
- **Author-Only Deletion**: Strict validation ensures only authors can delete their content
- **Role-Based Access**: Additional role validation for extra security
- **Audit Logging**: All deletion attempts logged for security monitoring

### Data Integrity
- **Referential Integrity**: Related comments and files handled appropriately
- **Cascade Behavior**: Defines how deletion affects related entities
- **Recovery Options**: Soft delete allows for potential data recovery if needed

### Performance Impact
- **Minimal Overhead**: Soft delete is faster than hard delete operations
- **Index Updates**: Database indexes updated to exclude deleted items
- **Cache Invalidation**: Relevant caches cleared to reflect deletion

### Recovery Considerations
- **Admin Recovery**: System administrators can potentially recover deleted announcements
- **Audit Trail**: Complete deletion history maintained for compliance
- **Data Retention**: Deleted data follows organization's retention policies

## Related Operations

### Comment Deletion
Once an announcement is deleted, related comment operations are also affected:
- `DELETE /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}` - Delete comment
- `DELETE /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}` - Delete reply

### Alternative Operations
- `PATCH /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Update announcement (alternative to deletion)
- `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` - Create new announcement

## Best Practices

### Before Deletion
1. **Confirm Intent**: Implement confirmation dialogs in UI
2. **Check Dependencies**: Verify if announcement has important comments
3. **Archive Option**: Consider archiving instead of deletion for important content

### After Deletion
1. **User Notification**: Inform users when their content is deleted
2. **Cache Cleanup**: Clear relevant caches and search indexes
3. **Audit Logging**: Log deletion events for compliance and security

### Error Handling
1. **Graceful Degradation**: Handle deletion of already-deleted content gracefully
2. **Concurrent Access**: Manage concurrent deletion attempts properly
3. **Rollback Strategy**: Implement proper rollback for failed operations