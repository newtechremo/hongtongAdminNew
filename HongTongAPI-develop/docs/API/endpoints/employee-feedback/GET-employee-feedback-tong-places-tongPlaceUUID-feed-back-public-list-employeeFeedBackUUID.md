# GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list/:employeeFeedBackUUID

## Summary
Retrieves detailed information for a specific public employee feedback with permission profile details and before/after feedback relationships.

## Description
Fetches detailed information for a specific employee feedback (종사자 의견청취) within a construction site. This endpoint returns public feedback or feedback created by the requesting user, regardless of public status. It includes complete before/after feedback relationships, permission profile information, and associated images. This is essential for displaying complete feedback details with proper context and user attribution.

## Endpoint Details
- **Method**: GET
- **Path**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list/:employeeFeedBackUUID`
- **Content-Type**: `application/json`

## Authentication & Authorization
- **Authentication**: Bearer Token (JWT)
- **Guards**: HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard
- **Required Roles**:
  - **Contractor**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER (hierarchyStrength: 0)
  - **PartnerCompany**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER (hierarchyStrength: 1)
  - **TongPlace**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER (hierarchyStrength: 2)

## Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | UUID of the construction site containing the feedback |
| employeeFeedBackUUID | string (UUID) | Yes | UUID of the specific employee feedback to retrieve |

## Query Parameters
This endpoint does not accept query parameters.

## Access Control Logic
The endpoint retrieves feedback based on these conditions:
1. **Public feedback** (`isPublic: true`) - Accessible to all authorized users
2. **Own feedback** - Users can always access their own feedback regardless of public status
3. **Before feedback only** - Only retrieves main feedback entries (not after-feedback responses)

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
  "author": {
    "uuid": "user123-uuid-here",
    "username": "worker01",
    "name": "김철수",
    "email": "worker01@company.com",
    "phoneNumber": "010-1234-5678",
    "profile": {
      "uuid": "profile123-uuid",
      "name": "김철수",
      "profileImageUrl": "https://...",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  },
  "tongPlace": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "서울 아파트 건설 현장",
    "address": "서울시 강남구 테헤란로 123",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "contractor": {
    "uuid": "789e0123-e45b-67d8-a901-234567890123",
    "name": "ABC건설",
    "businessNumber": "123-45-67890",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "partnerCompany": null,
  "permissionProfile": {
    "uuid": "456e7890-e12b-34d5-a678-901234567890",
    "role": "COMMON_MEMBER",
    "contractorUUID": "789e0123-e45b-67d8-a901-234567890123",
    "userUUID": "user123-uuid-here",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "beforeFeedBack": null,
  "afterFeedBack": {
    "uuid": "def45678-ghi9-0123-jkl4-567890123def",
    "isPublic": true,
    "isProcessing": false,
    "content": "안전모 착용 교육 완료 및 규정 준수 확인",
    "place": "2층 작업현장 A구역",
    "riskType": 1,
    "permissionProfileUUID": "789e0123-e45b-67d8-a901-234567890124",
    "permissionProfileType": "ContractorPermissionProfile",
    "authorUUID": "manager123-uuid-here",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "789e0123-e45b-67d8-a901-234567890123",
    "partnerCompanyUUID": null,
    "beforeFeedBackUUID": "abc12345-def6-7890-ghi1-234567890abc",
    "afterFeedBackUUID": null,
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
    "permissionProfile": {
      "uuid": "789e0123-e45b-67d8-a901-234567890124",
      "role": "MANAGER",
      "contractorUUID": "789e0123-e45b-67d8-a901-234567890123",
      "userUUID": "manager123-uuid-here",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "createdAt": "2024-01-01T14:00:00.000Z",
    "updatedAt": "2024-01-01T14:00:00.000Z"
  },
  "createdAt": "2024-01-01T09:00:00.000Z",
  "updatedAt": "2024-01-01T14:30:00.000Z"
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request invalid",
  "error": "Bad Request"
}
```
- Invalid UUID format
- Employee feedback not found
- Feedback not accessible (not public and not owned by user)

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
- Insufficient permissions for the specified TongPlace
- User does not have required role

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Request Timeout"
}
```
- Database query timeout

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict",
  "error": "Conflict"
}
```
- Data consistency issues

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
- Permission profile resolution failure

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

### Get Public Feedback Detail
```bash
curl -X GET \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/public/list/abc12345-def6-7890-ghi1-234567890abc" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Get Own Private Feedback Detail
```bash
curl -X GET \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/public/list/private123-def6-7890-ghi1-234567890xyz" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

## Data Processing Flow
1. **Authentication & Authorization**: Verify user has access to the TongPlace
2. **Feedback Retrieval**: Find feedback with complex access control logic
3. **Permission Profile Resolution**: Gather all permission profiles referenced in feedback and related entities
4. **Relationship Loading**: Load before/after feedback relationships with their images
5. **Profile Merging**: Merge permission profile data into feedback objects for proper attribution
6. **Response Assembly**: Construct complete response with all relationships and metadata

## Business Context
Detailed feedback view is essential for construction safety management:

### Complete Context Display
- Full before/after feedback workflow
- User attribution with permission profiles
- Visual evidence through images
- Risk categorization for compliance

### Access Control
- Public feedback visible to all site members
- Private feedback only visible to creator
- Proper role-based access through permission profiles

### Workflow Transparency
- Before feedback shows initial safety concern
- After feedback shows resolution and follow-up
- Image documentation provides visual proof
- Permission profiles show who was involved in each step

## Related Endpoints
- `GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list` - List all public feedback
- `POST /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back` - Create new feedback
- `PATCH /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:id/is-public` - Toggle visibility
- `DELETE /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:id` - Delete feedback

## Technical Notes
- Uses complex query with multiple OR conditions for access control
- Requires transaction-based operation for data consistency
- Permission profiles are resolved asynchronously and merged into response
- Supports both MySQL relations and file management integration
- Includes soft-delete protection (withDeleted: false)