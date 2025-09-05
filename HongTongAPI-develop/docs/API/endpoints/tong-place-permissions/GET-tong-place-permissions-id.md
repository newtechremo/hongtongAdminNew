# GET /v1/tong-place-permissions/{id}

## 1. Endpoint Overview

**⚠️ IMPLEMENTATION STATUS: NOT IMPLEMENTED**

This endpoint would retrieve detailed information about a specific TongPlace permission by its UUID. Currently, this endpoint does not exist in the codebase but is part of the recommended complete REST API interface for TongPlace permission management.

**Purpose**: Fetch comprehensive details of a specific TongPlace permission including user information, role details, team assignments, and related metadata.

## 2. HTTP Method & URL

- **Method**: `GET`
- **URL**: `/v1/tong-place-permissions/{id}`
- **Content-Type**: `application/json`

## 3. Authentication & Authorization

### Required Guards (Recommended)
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `EmergencySirenGuard` - Emergency state checks

### Authorization Rules (Recommended)
Access to permission details should be restricted based on the requester's relationship to the permission:

| Access Condition | Allowed Access |
|------------------|----------------|
| Permission Owner | Full access to own permission details |
| TongPlace OWNER/CO_OWNER/MANAGER | Full access to all permissions in managed TongPlaces |
| Contractor OWNER/CO_OWNER/MANAGER | Access to permissions in contractor's TongPlaces |
| Partner Company OWNER/CO_OWNER/MANAGER | Access to permissions in associated TongPlaces |
| Other Users | No access |

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string (UUID) | Yes | UUID of the TongPlace permission to retrieve |

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| include | string[] | No | Additional data to include (profile, user, tongPlace, team, jobTitle, provider) | Basic permission data only |

## 5. Request/Response Examples

### Request Example
```
GET /v1/tong-place-permissions/abc12345-e89b-12d3-a456-426614174003?include=user,tongPlace,team,jobTitle,provider
```

### Success Response (200 OK)
```json
{
  "tongPlacePermission": {
    "uuid": "abc12345-e89b-12d3-a456-426614174003",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
    "role": "MANAGER",
    "state": "ALLOWED",
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z",
    "deletedAt": null,
    "user": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "email": "john.doe@construction.com",
      "profile": {
        "uuid": "profile1-e89b-12d3-a456-426614174005",
        "name": "John Doe",
        "phone": "+821234567890",
        "birthDay": "1985-06-15",
        "gender": "MAN",
        "address": "Seoul, South Korea",
        "nationality": "KR"
      }
    },
    "provider": {
      "uuid": "provider1-e89b-12d3-a456-426614174007",
      "profile": {
        "name": "Admin User",
        "phone": "+820987654321"
      }
    },
    "tongPlace": {
      "uuid": "def67890-e89b-12d3-a456-426614174004",
      "name": "Seoul Construction Site A",
      "address": "Gangnam-gu, Seoul",
      "status": "ACTIVE",
      "owner": {
        "uuid": "owner123-e89b-12d3-a456-426614174008",
        "profile": {
          "name": "Site Owner"
        }
      }
    },
    "team": {
      "uuid": "456e7890-e89b-12d3-a456-426614174001",
      "name": "Safety Team",
      "description": "Construction site safety management team",
      "isActive": true
    },
    "jobTitle": {
      "uuid": "789e0123-e89b-12d3-a456-426614174002",
      "name": "Site Manager",
      "description": "Responsible for daily site operations and safety compliance",
      "isActive": true
    }
  },
  "permissionProfile": {
    "uuid": "profile2-e89b-12d3-a456-426614174009",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
    "name": "John Doe",
    "phone": "+821234567890",
    "affiliation": "Construction Company A",
    "state": "ALLOWED",
    "contractorUUID": "contractor1-e89b-12d3-a456-426614174010",
    "partnerCompanyUUID": null,
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "relatedPermissions": [
    {
      "uuid": "viewer123-e89b-12d3-a456-426614174011",
      "role": "VIEWER",
      "state": "ALLOWED",
      "note": "Additional VIEWER permission for attendance aggregation exclusion"
    }
  ]
}
```

### Success Response (200 OK) - Minimal Data
```json
{
  "tongPlacePermission": {
    "uuid": "abc12345-e89b-12d3-a456-426614174003",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
    "role": "MANAGER",
    "state": "ALLOWED",
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z",
    "deletedAt": null
  }
}
```

### Error Response (404 Not Found)
```json
{
  "statusCode": 404,
  "message": "찾을 수 없습니다. tong place permission.",
  "error": "Not Found"
}
```

### Error Response (403 Forbidden)
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다. Cannot access this permission.",
  "error": "Forbidden"
}
```

## 6. Business Logic (Recommended)

### Data Retrieval Logic
1. **Permission Validation**: Verify the permission exists and is accessible
2. **Authorization Check**: Ensure requester has rights to view the permission
3. **Related Data Loading**: Optionally load related entities based on include parameters
4. **Data Filtering**: Apply appropriate data filtering based on requester's access level

### Include Parameter Handling
- **user**: Load user entity with profile information
- **tongPlace**: Load TongPlace entity with basic information
- **team**: Load team assignment details
- **jobTitle**: Load job title assignment details
- **provider**: Load information about who granted the permission
- **profile**: Load extended permission profile data

### Access Control Logic
1. **Self Access**: Users can always view their own permissions
2. **Administrative Access**: TongPlace administrators can view all permissions in their sites
3. **Hierarchical Access**: Higher roles can view lower role permissions
4. **Organizational Access**: Contractor/Partner Company administrators can view permissions in their associated TongPlaces

## 7. Error Handling

| Status Code | Condition | Message Pattern |
|-------------|-----------|-----------------|
| 400 | Invalid UUID format | "잘못된 요청입니다. Invalid permission ID format." |
| 400 | Invalid include parameter | "잘못된 요청입니다. Invalid include parameter: {parameter}" |
| 401 | Missing authentication | "인증이 필요합니다." |
| 403 | Access denied | "권한이 없습니다. Cannot access this permission." |
| 404 | Permission not found | "찾을 수 없습니다. tong place permission." |
| 500 | Internal server error | "서버 내부 오류입니다." |

## 8. Database Operations (Recommended)

### Query Optimization
- **Selective Loading**: Only load requested related entities
- **Join Optimization**: Efficient JOIN operations for related data
- **Index Usage**: Utilize indexes on UUID primary keys
- **Access Control Filtering**: Apply authorization filters at database level

### Related Entity Loading
```sql
-- Example query structure for full data loading
SELECT tp.*, u.*, pr.*, tg.*, tm.*, jt.*, pv.*
FROM tong_place_permission tp
LEFT JOIN user u ON tp.userUUID = u.uuid
LEFT JOIN profile pr ON u.uuid = pr.userUUID
LEFT JOIN tong_place tg ON tp.tongPlaceUUID = tg.uuid
LEFT JOIN team tm ON tp.teamUUID = tm.uuid
LEFT JOIN job_title jt ON tp.jobTitleUUID = jt.uuid
LEFT JOIN user pv ON tp.providerUUID = pv.uuid
WHERE tp.uuid = ? AND {authorization_conditions}
```

### Performance Considerations
- Use eager loading for commonly requested related data
- Implement lazy loading for optional related entities
- Cache frequently accessed permission details

## 9. Integration Points

### Service Dependencies (Recommended)
- **TongPlacePermissionsService**: Core permission retrieval logic
- **TongPlacePermissionProfilesService**: Extended profile data retrieval
- **AuthorizationService**: Access control validation
- **UsersService**: User data enrichment
- **TongPlacesService**: TongPlace data enrichment

### Data Enrichment
- Enrich response with calculated fields (e.g., permission duration, last activity)
- Include permission history information if requested
- Add metadata about related permissions (e.g., VIEWER role for same user)

## 10. Performance Considerations

### Caching Strategy
- Cache frequently accessed permission details
- Implement Redis caching for permission data with related entities
- Use cache invalidation on permission updates

### Database Optimization
- Create indexes on frequently queried fields
- Optimize JOIN operations for related entity loading
- Implement query result caching for static data

### Response Optimization
- Compress large responses with related entity data
- Implement partial response capabilities
- Use CDN caching for static reference data

## 11. Security & Compliance

### Data Protection
- **Sensitive Data Filtering**: Remove sensitive information based on requester's access level
- **Personal Information**: Handle personal data according to privacy regulations
- **Access Logging**: Log all permission detail access for audit purposes

### Privacy Controls
- Filter out personal information for unauthorized viewers
- Implement data anonymization for limited access scenarios
- Respect user privacy preferences in data exposure

### Audit Requirements
- Log all permission detail access attempts
- Track data access patterns for security monitoring
- Maintain access logs for compliance requirements

### Security Best Practices
- **Input Validation**: Validate UUID format and include parameters
- **Authorization Chains**: Multiple validation points for data access
- **Data Sanitization**: Clean and validate all output data
- **Rate Limiting**: Prevent excessive permission detail requests

---

**Implementation Notes**: This endpoint should be implemented using the existing `TongPlacePermissionsService.findOneTongPlacePermissionByUserUUID()` method as the foundation, with additional authorization logic and optional related entity loading capabilities.