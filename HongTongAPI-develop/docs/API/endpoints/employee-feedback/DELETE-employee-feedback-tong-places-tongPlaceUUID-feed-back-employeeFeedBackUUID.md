# DELETE /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID

## Summary
Deletes employee feedback and associated files, with support for before/after feedback relationship cleanup.

## Description
Deletes employee feedback (종사자 의견청취) from a construction site with proper cleanup of associated files and relationships. Only contractor managers (OWNER, CO_OWNER, MANAGER) can delete feedback. The deletion process handles complex before/after feedback relationships and removes associated images from S3 storage. This operation uses soft delete for data integrity while ensuring complete resource cleanup.

## Endpoint Details
- **Method**: DELETE
- **Path**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID`
- **Content-Type**: `application/json`

## Authentication & Authorization
- **Authentication**: Bearer Token (JWT)
- **Guards**: HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard
- **Required Roles**:
  - **Contractor**: OWNER, CO_OWNER, MANAGER (hierarchyStrength: 0)
- **Permission Level**: Only contractor managers can delete feedback

## Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | UUID of the construction site containing the feedback |
| employeeFeedBackUUID | string (UUID) | Yes | UUID of the employee feedback to delete |

## Request Body
This endpoint does not require a request body.

## Deletion Logic

### Before Feedback Deletion (Main Entry)
When deleting a "before" feedback that has an associated "after" feedback:
1. Soft delete the "after" feedback
2. Soft delete the "before" feedback  
3. Remove all associated images from S3
4. Remove file records from database

### After Feedback Deletion (Follow-up Entry)
When deleting an "after" feedback:
1. Update the "before" feedback to remove the afterFeedBackUUID reference
2. Soft delete the "after" feedback
3. Remove associated images from S3

### Standalone Feedback Deletion
When deleting feedback without relationships:
1. Soft delete the feedback
2. Remove associated images from S3

## Response Schema

### Success Response (200 OK)
```json
{
  "uuid": "abc12345-def6-7890-ghi1-234567890abc",
  "isPublic": true,
  "isProcessing": false,
  "content": "안전모 미착용 직원 발견",
  "place": "2층 작업현장 A구역",
  "riskType": 1,
  "permissionProfileUUID": "456e7890-e12b-34d5-a678-901234567890",
  "permissionProfileType": "ContractorPermissionProfile",
  "authorUUID": "user123-uuid-here",
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "789e0123-e45b-67d8-a901-234567890123",
  "partnerCompanyUUID": null,
  "beforeFeedBackUUID": null,
  "afterFeedBackUUID": "def45678-ghi9-0123-jkl4-567890123def",
  "images": [
    {
      "uuid": "img123-uuid-here",
      "name": "safety_issue_1.jpg",
      "url": "https://private-bucket.s3.amazonaws.com/tongplace/...",
      "type": "TONG_PLACE_FILE",
      "userUUID": "user123-uuid-here",
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ],
  "beforeFeedBack": null,
  "afterFeedBack": {
    "uuid": "def45678-ghi9-0123-jkl4-567890123def",
    "isPublic": true,
    "isProcessing": false,
    "content": "안전모 착용 교육 완료 및 규정 준수 확인",
    "place": "2층 작업현장 A구역",
    "riskType": 1,
    "images": [
      {
        "uuid": "img456-uuid-here",
        "name": "safety_resolved.jpg",
        "url": "https://private-bucket.s3.amazonaws.com/tongplace/...",
        "type": "TONG_PLACE_FILE",
        "userUUID": "manager123-uuid-here",
        "createdAt": "2024-01-01T14:00:00.000Z",
        "updatedAt": "2024-01-01T14:00:00.000Z"
      }
    ],
    "createdAt": "2024-01-01T14:00:00.000Z",
    "updatedAt": "2024-01-01T14:00:00.000Z"
  },
  "createdAt": "2024-01-01T09:00:00.000Z",
  "updatedAt": "2024-01-01T09:00:00.000Z"
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request invalid employee feedback uuid. not exist.",
  "error": "Bad Request"
}
```
- Invalid UUID format
- Employee feedback not found in specified TongPlace
- Feedback already deleted

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```
- Invalid or missing JWT token
- Token expired

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```
- User does not have contractor manager role
- Insufficient permissions for the specified TongPlace

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Request Timeout"
}
```
- Database operation timeout
- S3 file deletion timeout

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict",
  "error": "Conflict"
}
```
- Concurrent modification conflict
- Referential integrity issues

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "ThrottlerException: Too Many Requests",
  "error": "Too Many Requests"
}
```
- Rate limit exceeded

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```
- Database transaction failure
- S3 deletion failure
- File cleanup failure

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service Unavailable",
  "error": "Service Unavailable"
}
```
- Temporary system unavailability

## Example Requests

### Delete Before Feedback (Main Entry)
```bash
curl -X DELETE \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/abc12345-def6-7890-ghi1-234567890abc" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Delete After Feedback (Follow-up Entry)
```bash
curl -X DELETE \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/def45678-ghi9-0123-jkl4-567890123def" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Delete Standalone Feedback
```bash
curl -X DELETE \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/standalone123-def6-7890-ghi1-234567890xyz" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

## Detailed Deletion Workflow

### 1. Before Feedback with After Feedback
```
Initial State:
┌─────────────────┐     ┌─────────────────┐
│ Before Feedback │────▶│ After Feedback  │
│ (Main Issue)    │     │ (Resolution)    │
└─────────────────┘     └─────────────────┘
        │                       │
        ▼                       ▼
   [Images: 2]             [Images: 1]

After Deletion:
┌─────────────────┐     ┌─────────────────┐
│ DELETED         │  ╱─▶│ DELETED         │
│ Before Feedback │ ╱   │ After Feedback  │
└─────────────────┘     └─────────────────┘
                              
   S3 Files: ALL REMOVED (3 images total)
   Database: Both entries soft-deleted
```

### 2. After Feedback Only
```
Initial State:
┌─────────────────┐     ┌─────────────────┐
│ Before Feedback │────▶│ After Feedback  │
│ (Remains)       │     │ (Target)        │
└─────────────────┘     └─────────────────┘
                               │
                               ▼
                          [Images: 1]

After Deletion:
┌─────────────────┐     ┌─────────────────┐
│ Before Feedback │  ╱─▶│ DELETED         │
│ (Updated)       │ ╱   │ After Feedback  │
└─────────────────┘     └─────────────────┘
afterFeedBackUUID = null
                              
   S3 Files: After feedback images removed
   Database: After feedback soft-deleted, before feedback updated
```

## File Cleanup Process
1. **Image Identification**: Collect all image UUIDs from feedback and related after feedback
2. **S3 Deletion**: Remove images from private S3 bucket using file service
3. **Database Cleanup**: Remove file records from database
4. **Transaction Rollback**: If any file deletion fails, entire operation is rolled back

## Business Context
Feedback deletion is critical for construction safety data management:

### Data Governance
- Only authorized managers can delete safety feedback
- Maintains audit trail through soft delete
- Protects against accidental data loss

### Relationship Integrity  
- Properly handles before/after feedback chains
- Ensures no orphaned references remain
- Maintains data consistency across deletions

### Resource Management
- Cleans up associated S3 storage costs
- Removes obsolete file references
- Prevents storage bloat from deleted content

### Use Cases
- **Duplicate Reports**: Remove accidentally duplicated safety reports
- **False Alarms**: Delete incorrectly reported non-issues
- **Privacy Protection**: Remove sensitive information after resolution
- **Data Cleanup**: Periodic maintenance of old resolved issues

## Related Endpoints
- `POST /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back` - Create new feedback
- `PATCH /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:id/is-public` - Toggle visibility
- `GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list` - List feedback
- `GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list/:id` - Get feedback detail

## Technical Notes
- Uses transaction-based operations for atomicity
- Implements soft delete (deletedAt timestamp) for audit purposes
- Supports cascading deletion of related after feedback
- Handles S3 file cleanup through file service integration
- Includes proper error handling for partial failures
- Uses withDeleted: true for retrieving feedback before deletion
- Maintains referential integrity through careful relationship updates