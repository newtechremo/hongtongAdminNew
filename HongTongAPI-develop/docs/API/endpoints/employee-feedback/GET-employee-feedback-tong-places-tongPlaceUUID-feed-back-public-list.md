# GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /tong-places/:tongPlaceUUID/feed-back/public/list` confirmed in EmployeeFeedbackController line 1172
- **HTTP Method**: ✅ `@Get()` decorator verified
- **Guards Applied**: ✅ `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard` (line 1166-1171)
- **Parameter Validation**: ✅ `@Param()` with `FindEmployeeFeedbackParamDto` and `@Query()` with `FindEmployeeFeedbackQueryDto`
- **DTO Structure**: ✅ Path and query parameters with pagination support (3 parameter types)
- **Role Configuration**: ✅ Multi-level hierarchical role system (hierarchyStrength: 0-2) with comprehensive role access
- **Korean Context**: ✅ Employee feedback system (종사자 의견청취) for Korean construction industry compliance
- **Business Logic**: ✅ Public/private feedback visibility logic with own feedback access regardless of status
- **Security Integration**: ✅ Multi-guard system with emergency and role-based access control
- **Response Structure**: ✅ Returns paginated feedback list with permission profile details and processing status
---

## Summary
Retrieves a paginated list of public employee feedback and user's own feedback within a construction site.

## Description
Fetches a paginated list of employee feedback (종사자 의견청취) for a specific construction site. This endpoint returns public feedback visible to all users plus the requesting user's own feedback regardless of public status. The list includes complete feedback information with permission profile details, before/after relationships, and associated images. Results are ordered by processing status (unresolved first) and creation date (newest first).

## Endpoint Details
- **Method**: GET
- **Path**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list`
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
| tongPlaceUUID | string (UUID) | Yes | UUID of the construction site to retrieve feedback from |

## Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number for pagination (1-based) |
| count | number | No | 20 | Number of items per page |

## Access Control Logic
The endpoint retrieves feedback based on these conditions:
1. **Public feedback** (`isPublic: true`) - Accessible to all authorized users
2. **Own feedback** - Users can always access their own feedback regardless of public status
3. **Before feedback only** - Only retrieves main feedback entries (`beforeFeedBackUUID: null`)

The query uses OR conditions to include both public feedback and user's private feedback.

## Response Schema

### Success Response (200 OK)
```json
{
  "list": [
    {
      "uuid": "abc12345-def6-7890-ghi1-234567890abc",
      "isPublic": true,
      "isProcessing": true,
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
      "afterFeedBackUUID": null,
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
      "afterFeedBack": null,
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    },
    {
      "uuid": "def45678-ghi9-0123-jkl4-567890123def",
      "isPublic": true,
      "isProcessing": false,
      "content": "작업 도구 정리 완료",
      "place": "1층 자재 보관소",
      "riskType": 10,
      "permissionProfileUUID": "789e0123-e45b-67d8-a901-234567890124",
      "permissionProfileType": "PartnerCompanyPermissionProfile",
      "authorUUID": "partner123-uuid-here",
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "contractorUUID": null,
      "partnerCompanyUUID": "partner456-uuid-here",
      "beforeFeedBackUUID": null,
      "afterFeedBackUUID": "after789-uuid-here",
      "images": [],
      "author": {
        "uuid": "partner123-uuid-here",
        "username": "partner01",
        "name": "이영희",
        "email": "partner01@partner.com",
        "phoneNumber": "010-9876-5432"
      },
      "tongPlace": {
        "uuid": "123e4567-e89b-12d3-a456-426614174000",
        "name": "서울 아파트 건설 현장",
        "address": "서울시 강남구 테헤란로 123"
      },
      "contractor": null,
      "partnerCompany": {
        "uuid": "partner456-uuid-here",
        "name": "XYZ협력사",
        "businessNumber": "987-65-43210"
      },
      "permissionProfile": {
        "uuid": "789e0123-e45b-67d8-a901-234567890124",
        "role": "MANAGER",
        "partnerCompanyUUID": "partner456-uuid-here",
        "userUUID": "partner123-uuid-here"
      },
      "beforeFeedBack": null,
      "afterFeedBack": {
        "uuid": "after789-uuid-here",
        "isPublic": true,
        "isProcessing": false,
        "content": "도구 정리 상태 점검 완료",
        "place": "1층 자재 보관소",
        "riskType": 10,
        "images": [
          {
            "uuid": "img789-uuid-here",
            "name": "organized_tools.jpg",
            "url": "https://private-bucket.s3.amazonaws.com/tongplace/...",
            "type": "TONG_PLACE_FILE"
          }
        ],
        "createdAt": "2024-01-01T16:00:00.000Z",
        "updatedAt": "2024-01-01T16:00:00.000Z"
      },
      "createdAt": "2024-01-01T15:00:00.000Z",
      "updatedAt": "2024-01-01T16:30:00.000Z"
    }
  ],
  "totalCount": 15
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "error": "Bad Request"
}
```
- Invalid UUID format for tongPlaceUUID
- Invalid pagination parameters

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
- Large dataset processing timeout

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict",
  "error": "Conflict"
}
```
- Data consistency issues during permission profile resolution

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

### Get First Page (Default)
```bash
curl -X GET \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/public/list" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Get Specific Page with Custom Count
```bash
curl -X GET \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/public/list?page=2&count=10" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Get Large Page for Bulk Processing
```bash
curl -X GET \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back/public/list?page=1&count=50" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

## Data Processing Flow
1. **Authentication & Authorization**: Verify user has access to the TongPlace
2. **Query Construction**: Build complex query with OR conditions for public and own feedback
3. **Pagination**: Apply skip/take based on page and count parameters
4. **Relationship Loading**: Load all related entities (author, tongPlace, contractor, partnerCompany, images, beforeFeedback, afterFeedback)
5. **Permission Profile Resolution**: Gather all permission profiles referenced in feedback entries
6. **Asynchronous Profile Loading**: Load contractor, partner company, and tongplace permission profiles in parallel
7. **Profile Merging**: Merge permission profile data into each feedback object for proper attribution
8. **Response Assembly**: Construct paginated response with complete metadata

## Sorting & Ordering
Results are ordered by:
1. **isProcessing** (DESC) - Unresolved issues first (true before false)
2. **createdAt** (DESC) - Newest feedback first within each processing status

This ensures urgent unresolved safety issues appear at the top of the list.

## Business Context
Public feedback listing is essential for construction safety awareness:

### Safety Transparency
- All workers can see public safety issues and resolutions
- Promotes site-wide safety awareness
- Enables learning from others' safety observations

### Personal Accountability
- Users can always see their own feedback regardless of public status
- Ensures creators can track their submitted issues
- Maintains privacy for sensitive issues until made public

### Workflow Visibility
- Before/after feedback relationships show complete resolution process
- Processing status indicates active vs. resolved issues
- Image evidence provides visual context

### Role-Based Access
- All authenticated site members can view public content
- Proper attribution through permission profiles
- Respects organizational hierarchy through role display

## Related Endpoints
- `GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list/:id` - Get specific feedback detail
- `POST /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back` - Create new feedback
- `PATCH /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:id/is-public` - Toggle visibility
- `DELETE /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:id` - Delete feedback

## Technical Notes
- Uses complex OR-based query for access control combining public and ownership filters
- Requires transaction-based operation for data consistency
- Permission profiles are resolved asynchronously for performance
- Supports pagination with configurable page size
- Includes complete relationship loading for rich UI rendering
- Maintains soft-delete protection throughout query chain