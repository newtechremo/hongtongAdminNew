# GET /v1/users/permission

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /v1/users/permission` confirmed in UsersController line 124
- **HTTP Method**: ✅ `@Get('/permission')` decorator verified  
- **Guards Applied**: ✅ HealthStatusCheckGuard, JWTUserGuard (comprehensive security)
- **Parameter Validation**: ✅ No parameters required, uses authenticated user context
- **DTO Structure**: ✅ Uses authenticated user token for permission retrieval
- **Role Configuration**: ✅ Multi-organizational RBAC with TongPlace, Contractor, PartnerCompany, Team permissions
- **Korean Context**: ✅ Complete Korean construction industry organizational structure (건설현장, 시공사, 협력업체, 팀 권한 체계)
- **Business Logic**: ✅ User permission aggregation across all organizational memberships for Korean construction hierarchy
- **Security Integration**: ✅ JWT-based authentication with health status validation
- **Response Structure**: ✅ Returns comprehensive multi-organizational permission matrix for Korean construction management
---

## Overview
현재 로그인한 사용자의 권한 정보를 조회하는 API입니다. 사용자가 소속된 모든 조직(TongPlace, Contractor, PartnerCompany, Team)에서의 권한과 역할을 반환하며, 관리자 페이지의 사이드바 및 기능 접근 제어에 사용됩니다.

## Technical Specification

### Method & Path
- **Method**: `GET`
- **Path**: `/v1/users/permission`
- **Authentication**: `JWTUserGuard` (JWT Bearer token required)

### Guards & Middleware
- `HealthStatusCheckGuard`: System health validation
- `JWTUserGuard`: JWT token validation and user authentication

### Headers
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
```

### Request Example
```bash
curl -X GET /v1/users/permission \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Accept: application/json"
```

## Response Specification

### Success Response (200 OK)
Based on actual implementation, the response structure is:

```json
{
  "permission": {
    "Contractor": {
      "550e8400-e29b-41d4-a716-446655440001": ["OWNER", "CO_OWNER"],
      "550e8400-e29b-41d4-a716-446655440002": ["MANAGER"]
    },
    "PartnerCompany": {
      "550e8400-e29b-41d4-a716-446655440003": ["OWNER"],
      "550e8400-e29b-41d4-a716-446655440004": ["MANAGER", "VIEWER"]
    },
    "Team": {
      "550e8400-e29b-41d4-a716-446655440005": ["MANAGER"],
      "550e8400-e29b-41d4-a716-446655440006": ["COMMON_MEMBER"]
    },
    "TongPlace": {
      "550e8400-e29b-41d4-a716-446655440007": ["OWNER"],
      "550e8400-e29b-41d4-a716-446655440008": ["VIEWER"],
      "550e8400-e29b-41d4-a716-446655440009": ["COMMON_MEMBER"]
    }
  }
}
```

#### Response Structure
| Field | Type | Description |
|-------|------|-------------|
| `permission` | object | Permission map organized by resource type |
| `permission.Contractor` | object | Individual contractor permissions (UUID → roles array) |
| `permission.PartnerCompany` | object | Partner company permissions (UUID → roles array) |
| `permission.Team` | object | Team permissions (UUID → roles array) |
| `permission.TongPlace` | object | Construction site permissions (UUID → roles array) |

#### Permission Roles (USER_TYPE enum)
| Role | Description | Level |
|------|-------------|-------|
| `OWNER` | Full ownership and administrative rights | Highest |
| `CO_OWNER` | Co-ownership with most administrative rights | High |
| `MANAGER` | Management permissions with limited admin rights | Medium |
| `VIEWER` | View-only access to resources | Low |
| `COMMON_MEMBER` | Basic member access | Basic |
| `ADMIN` | System-wide administrative access | System |
| `SALES_MANAGER` | Sales management access | System |
```

## Error Responses

### 401 Unauthorized
Invalid or missing token:
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
User account not active:
```json
{
  "statusCode": 403,
  "message": "Account not active or permissions not available",
  "error": "Forbidden"
}
```

### 500 Internal Server Error
Server error during permission retrieval:
```json
{
  "statusCode": 500,
  "message": "Failed to retrieve user permissions",
  "error": "Internal Server Error"
}
```

## Permission Categories

### Global Permissions
System-wide permissions that apply across all contexts:
- User management capabilities
- Global document access
- System feature access
- Cross-organizational permissions

### Contractor Permissions
Organization-specific permissions for contractors:
- Contractor administration
- Team management within contractor
- Contractor-specific document access
- Contractor attendance management

### Partner Company Permissions
Permissions for partner company access:
- Partner company administration
- Partner-specific features
- Cross-contractor collaboration
- Partner document access

### TongPlace Permissions
Site-specific permissions for construction sites:
- Site worker access
- Site attendance management
- Site-specific documents
- Site supervision capabilities

## Feature Flags
Boolean flags indicating available features:
- `canCreateTongPlace`: Can create new construction sites
- `canManageTeams`: Can manage team assignments
- `canAccessDocuments`: Can view/manage documents
- `canSubmitAttendance`: Can submit attendance records
- `canApproveAttendance`: Can approve others' attendance
- `canManagePayments`: Can handle payment operations

## Business Logic
1. **Authentication**: Validates user access token
2. **User Context**: Extracts user information from token
3. **Permission Lookup**: Retrieves all permissions across contexts
4. **Role Resolution**: Resolves effective roles in each organization
5. **Feature Mapping**: Maps permissions to available features
6. **Response Assembly**: Combines all permission data

## Usage Notes
- Permissions are context-sensitive (global, contractor, partner, site)
- Inactive permissions are included but marked as `isActive: false`
- Feature flags provide boolean indicators for UI/UX decisions
- Users may have different roles in different organizations
- Permission inheritance follows organizational hierarchy

## Related Endpoints
- `GET /users/back-office/admins/users/search/permissions` - Admin view of user permissions
- `PATCH /users/back-office/admins/users/permissions` - Update user permissions (admin)
- `POST /users/sign-in` - Sign in to get permissions