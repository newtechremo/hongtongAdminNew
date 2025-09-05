# PATCH /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID/is-public

## Summary
Toggles the public/private visibility state of employee feedback for construction site safety reporting.

## Description
Toggles the public visibility state of employee feedback (종사자 의견청취) within a construction site. Only contractor managers (OWNER, CO_OWNER, MANAGER) can change the visibility state. This feature is critical for construction safety compliance where sensitive safety issues may need to be kept private initially and then made public after resolution or investigation.

## Endpoint Details
- **Method**: PATCH
- **Path**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID/is-public`
- **Content-Type**: `application/json`

## Authentication & Authorization
- **Authentication**: Bearer Token (JWT)
- **Guards**: HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard
- **Required Roles**:
  - **Contractor**: OWNER, CO_OWNER, MANAGER (hierarchyStrength: 0)
- **Permission Level**: Only contractor managers can toggle feedback visibility

## Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | UUID of the construction site containing the feedback |
| employeeFeedBackUUID | string (UUID) | Yes | UUID of the employee feedback to toggle |

## Request Body
This endpoint does not require a request body. The visibility state is toggled automatically.

## Business Logic
1. **Toggle Operation**: The `isPublic` field is automatically toggled (true ↔ false)
2. **Access Control**: Only contractor managers can modify visibility
3. **State Persistence**: The new state is immediately saved to the database
4. **No Content Validation**: Only the UUID and permissions are validated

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
  "createdAt": "2024-01-01T09:00:00.000Z",
  "updatedAt": "2024-01-01T14:30:00.000Z"
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request invalid employeeFeedBackUUID",
  "error": "Bad Request"
}
```
- Invalid UUID format
- Employee feedback not found in specified TongPlace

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

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict",
  "error": "Conflict"
}
```
- Concurrent modification conflict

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
- Database connection failure
- Unexpected system error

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

### Toggle Feedback Visibility
```bash
curl -X PATCH \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/abc12345-def6-7890-ghi1-234567890abc/is-public" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Response - Feedback Made Public
```json
{
  "uuid": "abc12345-def6-7890-ghi1-234567890abc",
  "isPublic": true,
  "isProcessing": false,
  "content": "안전모 미착용 직원 발견 - 교육 완료",
  "place": "2층 작업현장 A구역",
  "riskType": 1,
  "permissionProfileUUID": "456e7890-e12b-34d5-a678-901234567890",
  "permissionProfileType": "ContractorPermissionProfile",
  "authorUUID": "user123-uuid-here",
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "789e0123-e45b-67d8-a901-234567890123",
  "partnerCompanyUUID": null,
  "beforeFeedBackUUID": null,
  "afterFeedBackUUID": null,
  "images": [],
  "createdAt": "2024-01-01T09:00:00.000Z",
  "updatedAt": "2024-01-01T14:30:00.000Z"
}
```

## Business Context
Public/private visibility control is essential for construction safety compliance:

### Private Feedback (isPublic: false)
- Used for sensitive safety investigations
- Internal contractor discussions
- Preliminary incident reports
- Issues requiring confidential handling

### Public Feedback (isPublic: true)  
- Safety awareness sharing across all workers
- Resolved issues that serve as learning examples
- Compliance reporting to regulatory authorities
- Transparency in safety management

### Workflow Example
1. Worker reports safety issue → Initially private (isPublic: false)
2. Contractor manager investigates → Remains private during investigation
3. Issue resolved and appropriate for sharing → Manager toggles to public (isPublic: true)
4. All site workers can now see the resolved issue for learning

## Related Endpoints
- `POST /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back` - Create new feedback
- `GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list` - List public feedback
- `GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list/:id` - Get specific feedback detail
- `DELETE /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:id` - Delete feedback

## Technical Notes
- State change is atomic and immediately persisted
- No validation of feedback content during visibility toggle
- Only checks for existence and permission
- Transaction-based operation for data consistency
- Audit trail maintained through updatedAt timestamp