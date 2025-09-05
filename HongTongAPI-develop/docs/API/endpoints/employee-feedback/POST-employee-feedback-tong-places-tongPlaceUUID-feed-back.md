# POST /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back

## Summary
Creates employee feedback with image attachments for construction site safety compliance and incident reporting.

## Description
Creates employee feedback (종사자 의견청취) for a specific construction site (TongPlace). This API supports both "before" (처리전) and "after" (처리후) feedback creation with image uploads. The feedback system is critical for construction safety compliance where workers can report safety issues with visual evidence. The system supports permission profile-based authentication across contractors, partner companies, and site-specific roles.

## Endpoint Details
- **Method**: POST
- **Path**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back`
- **Content-Type**: `multipart/form-data`

## Authentication & Authorization
- **Authentication**: Bearer Token (JWT)
- **Guards**: HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard
- **Required Roles**:
  - **Contractor**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER (hierarchyStrength: 0)
  - **PartnerCompany**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER (hierarchyStrength: 1)  
  - **TongPlace**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER (hierarchyStrength: 2)

## Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | UUID of the construction site where feedback is being created |

## Request Body (Multipart Form Data)

### Required Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| isProcessing | boolean | Yes | Processing state: `true` for "before" feedback, `false` for "after" feedback |
| content | string | Yes | Feedback content (max 2000 characters) |
| place | string | Yes | Location description where the issue occurred (max 2000 characters) |
| permissionProfileUUID | string (UUID) | Yes | UUID of the permission profile (contractor/partner/tongplace) |
| permissionProfileType | string | Yes | Type of permission profile: `ContractorPermissionProfile`, `PartnerCompanyPermissionProfile`, or `TongPlacePermissionProfile` |

### Optional Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| riskType | number (enum) | No | Risk category (0-10): 0=협착, 1=추락, 2=낙하, 3=전도, 4=충돌, 5=찔림, 6=베임, 7=붕괴, 8=감전, 9=화재, 10=기타 |
| beforeFeedBackUUID | string (UUID) | No | UUID of "before" feedback when creating "after" feedback |
| contractorUUID | string (UUID) | No | UUID of associated contractor |
| partnerCompanyUUID | string (UUID) | No | UUID of associated partner company |
| images | file[] | No | Image files (max 3 files, binary format) |

### Business Logic Rules
1. **Before/After Workflow**: 
   - Initial feedback is created with `isProcessing: true` (before state)
   - Follow-up feedback is created with `isProcessing: false` and references the original via `beforeFeedBackUUID`
   - When "after" feedback is created, both feedbacks are marked as `isProcessing: false`

2. **Image Limitations**: Maximum 3 image files per feedback

3. **File Storage**: Images are uploaded to S3 private bucket with TongPlace prefix

4. **Permission Profile Integration**: The system tracks the creator's permission profile for proper attribution and access control

## Response Schema

### Success Response (200 OK)
```json
{
  "uuid": "string",
  "isPublic": false,
  "isProcessing": true,
  "content": "string",
  "place": "string", 
  "riskType": 10,
  "permissionProfileUUID": "string",
  "permissionProfileType": "ContractorPermissionProfile",
  "authorUUID": "string",
  "tongPlaceUUID": "string",
  "contractorUUID": "string",
  "partnerCompanyUUID": "string",
  "beforeFeedBackUUID": null,
  "afterFeedBackUUID": null,
  "images": [
    {
      "uuid": "string",
      "name": "string",
      "url": "string",
      "type": "TONG_PLACE_FILE",
      "userUUID": "string",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "beforeFeedBack": null,
  "afterFeedBack": null,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### Error Responses

#### 400 Bad Request
- Invalid UUID format
- Missing required fields
- Content/place exceeds character limit
- Images exceed limit (3 files)
- Invalid permission profile type

#### 401 Unauthorized
- Invalid or missing JWT token
- Token expired

#### 403 Forbidden
- Insufficient permissions for the specified TongPlace
- User does not have required role

#### 408 Request Timeout
- File upload timeout
- Database operation timeout

#### 409 Conflict
- Referenced beforeFeedBackUUID not found
- Invalid state transition

#### 429 Too Many Requests
- Rate limit exceeded

#### 500 Internal Server Error
- S3 upload failure
- Database transaction failure

#### 503 Service Unavailable
- Temporary system unavailability

## Example Requests

### 1. Create Initial "Before" Feedback with Images
```bash
curl -X POST \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: multipart/form-data" \
  -F "isProcessing=true" \
  -F "content=안전모 미착용 직원 발견" \
  -F "place=2층 작업현장 A구역" \
  -F "riskType=1" \
  -F "permissionProfileUUID=456e7890-e12b-34d5-a678-901234567890" \
  -F "permissionProfileType=ContractorPermissionProfile" \
  -F "contractorUUID=789e0123-e45b-67d8-a901-234567890123" \
  -F "images=@safety_issue_1.jpg" \
  -F "images=@safety_issue_2.jpg"
```

### 2. Create "After" Feedback (Follow-up)
```bash
curl -X POST \
  "https://api.example.com/v1/employee-feedback/tong-places/123e4567-e89b-12d3-a456-426614174000/feed-back" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: multipart/form-data" \
  -F "isProcessing=false" \
  -F "content=안전모 착용 교육 완료 및 규정 준수 확인" \
  -F "place=2층 작업현장 A구역" \
  -F "riskType=1" \
  -F "beforeFeedBackUUID=abc12345-def6-7890-ghi1-234567890abc" \
  -F "permissionProfileUUID=456e7890-e12b-34d5-a678-901234567890" \
  -F "permissionProfileType=ContractorPermissionProfile" \
  -F "contractorUUID=789e0123-e45b-67d8-a901-234567890123" \
  -F "images=@safety_resolved.jpg"
```

## Business Context
Employee feedback is essential for construction safety compliance where:
- Workers report safety hazards with photographic evidence
- Before/after workflow ensures issue resolution tracking
- Public/private visibility controls protect sensitive safety matters
- Permission profiles ensure proper attribution and access control
- Risk categorization helps with safety analytics and compliance reporting

## Related Endpoints
- `PATCH /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:id/is-public` - Toggle feedback visibility
- `GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list` - List public feedback
- `DELETE /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:id` - Delete feedback

## Technical Notes
- Images are stored in S3 private bucket with TongPlace-specific prefixes
- File records are created in the database and linked to the feedback
- Permission profiles are resolved and merged into the response for proper UI rendering
- Transaction-based operations ensure data consistency
- Supports both MySQL (main data) and file management integration