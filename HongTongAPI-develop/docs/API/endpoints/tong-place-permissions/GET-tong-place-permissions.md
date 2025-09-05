# GET /v1/tong-place-permissions

## 1. Endpoint Overview

**⚠️ IMPLEMENTATION STATUS: NOT IMPLEMENTED**

This endpoint would list TongPlace permissions with filtering and pagination capabilities. Currently, this endpoint does not exist in the codebase but is part of the recommended complete REST API interface for TongPlace permission management.

**Purpose**: Retrieve a paginated list of TongPlace permissions based on various filter criteria such as TongPlace UUID, user UUID, permission state, and role.

## 2. HTTP Method & URL

- **Method**: `GET`
- **URL**: `/v1/tong-place-permissions`
- **Content-Type**: `application/json`

## 3. Authentication & Authorization

### Required Guards (Recommended)
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `EmergencySirenGuard` - Emergency state checks

### Authorization Rules (Recommended)
Access should be restricted based on the requester's permission level:

| Requester Role | Access Scope |
|----------------|--------------|
| OWNER | All permissions in owned TongPlaces |
| CO_OWNER | All permissions in co-owned TongPlaces |
| MANAGER | All permissions in managed TongPlaces |
| VIEWER | Read-only access to own permissions |
| COMMON_MEMBER | Read-only access to own permissions |

## 4. Request Parameters

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| tongPlaceUUID | string (UUID) | No | Filter by specific TongPlace | None |
| userUUID | string (UUID) | No | Filter by specific user | None |
| role | enum | No | Filter by role (OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER) | None |
| state | enum | No | Filter by permission state (ALLOWED, DISALLOWED, REQUESTED) | None |
| page | number | No | Page number for pagination | 0 |
| count | number | No | Items per page | 20 |
| withCount | boolean | No | Include total count in response | false |
| keyword | string | No | Search by user name or phone | None |

## 5. Request/Response Examples

### Request Example
```
GET /v1/tong-place-permissions?tongPlaceUUID=def67890-e89b-12d3-a456-426614174004&role=MANAGER&state=ALLOWED&page=0&count=10&withCount=true
```

### Success Response (200 OK)
```json
{
  "tongPlacePermissions": [
    {
      "uuid": "abc12345-e89b-12d3-a456-426614174003",
      "userUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
      "role": "MANAGER",
      "state": "ALLOWED",
      "createdAt": "2024-01-15T09:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z",
      "user": {
        "uuid": "123e4567-e89b-12d3-a456-426614174000",
        "profile": {
          "name": "John Doe",
          "phone": "+821234567890"
        }
      },
      "tongPlace": {
        "uuid": "def67890-e89b-12d3-a456-426614174004",
        "name": "Seoul Construction Site A"
      },
      "team": {
        "uuid": "456e7890-e89b-12d3-a456-426614174001",
        "name": "Safety Team"
      },
      "jobTitle": {
        "uuid": "789e0123-e89b-12d3-a456-426614174002",
        "name": "Site Manager"
      }
    }
  ],
  "totalCount": 25
}
```

## 6. Business Logic (Recommended)

### Filtering Logic
1. **TongPlace Filtering**: Show only permissions for TongPlaces where the requester has appropriate access
2. **Role-based Visibility**: Limit visible permissions based on requester's authority level
3. **Search Functionality**: Support keyword search across user names and contact information
4. **State Filtering**: Allow filtering by permission approval states

### Pagination
- Default page size of 20 items
- Maximum page size limit of 100 items
- Efficient counting only when requested via withCount parameter

## 7. Error Handling

| Status Code | Condition | Message Pattern |
|-------------|-----------|-----------------|
| 400 | Invalid query parameters | "잘못된 요청입니다. {specific_reason}" |
| 401 | Missing or invalid JWT token | "인증이 필요합니다." |
| 403 | Insufficient permissions | "권한이 없습니다." |
| 429 | Rate limit exceeded | "너무 많은 요청입니다." |
| 500 | Internal server error | "서버 내부 오류입니다." |

## 8. Database Operations (Recommended)

### Query Optimization
- Use indexed columns for filtering (tongPlaceUUID, userUUID, state, role)
- Implement efficient pagination with LIMIT/OFFSET
- Join optimization for related entity data (user, tongPlace, team, jobTitle)

### Security Filters
- Apply row-level security based on requester's permissions
- Prevent unauthorized access to permission data from other organizations

## 9. Integration Points

### Service Dependencies
- **TongPlacePermissionsService**: Core permission listing functionality
- **AuthorizationService**: Access control validation
- **PaginationService**: Standardized pagination handling

## 10. Performance Considerations

### Caching Strategy
- Cache frequently accessed permission lists
- Implement query result caching for common filter combinations
- Use Redis for session-based permission caching

### Database Optimization
- Create composite indexes on common filter combinations
- Optimize JOIN operations for related entity data
- Implement query pagination at database level

## 11. Security & Compliance

### Data Protection
- Filter out sensitive user data based on requester permissions
- Implement proper access logging for permission data access
- Ensure GDPR compliance for personal data in responses

### Audit Trail
- Log all permission list access attempts
- Track filtering patterns for security monitoring
- Maintain access logs for compliance requirements

---

**Implementation Notes**: This endpoint should be implemented using the existing `TongPlacePermissionsService.findTongPlacePermissionList()` and `TongPlacePermissionsService.searchTongPlacePermissionList()` methods as the foundation, with additional authorization and filtering logic.