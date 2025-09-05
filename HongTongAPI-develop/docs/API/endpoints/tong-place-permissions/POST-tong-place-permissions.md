# POST /v1/tong-place-permissions

## 1. Endpoint Overview

**⚠️ IMPLEMENTATION STATUS: NOT IMPLEMENTED**

This endpoint would create new TongPlace permissions for users. Currently, this endpoint does not exist in the codebase but is part of the recommended complete REST API interface for TongPlace permission management.

**Purpose**: Create a new permission granting a user access to a specific TongPlace with a designated role and initial state.

## 2. HTTP Method & URL

- **Method**: `POST`
- **URL**: `/v1/tong-place-permissions`
- **Content-Type**: `application/json`

## 3. Authentication & Authorization

### Required Guards (Recommended)
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `EmergencySirenGuard` - Emergency state checks

### Authorization Rules (Recommended)
Only users with appropriate permissions can create new TongPlace permissions:

| Requester Role | Can Create Roles | Notes |
|----------------|------------------|-------|
| OWNER | All roles | Full permission creation authority |
| CO_OWNER | CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER | Cannot create additional OWNER roles |
| MANAGER | MANAGER, VIEWER, COMMON_MEMBER | Limited to management-level roles |

### Access Conditions
1. **Direct TongPlace Permission**: Requester has OWNER, CO_OWNER, or MANAGER role in the target TongPlace
2. **Contractor Permission**: Requester has management role in the Contractor that owns the TongPlace
3. **Partner Company Permission**: Requester has management role in a Partner Company associated with the TongPlace

## 4. Request Parameters

### Request Body
| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| userUUID | string (UUID) | Yes | UUID of the user receiving the permission | Must be valid existing user |
| tongPlaceUUID | string (UUID) | Yes | UUID of the TongPlace | Must be valid existing TongPlace |
| role | enum | Yes | Role to assign | OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER |
| teamUUID | string (UUID) | No | UUID of the team assignment | Optional team assignment |
| jobTitleUUID | string (UUID) | No | UUID of the job title assignment | Optional job title assignment |
| state | enum | No | Initial permission state | ALLOWED, DISALLOWED, REQUESTED (default: REQUESTED) |
| providerUUID | string (UUID) | No | UUID of the user granting the permission | Auto-set from JWT if not provided |

## 5. Request/Response Examples

### Request Example
```json
{
  "userUUID": "123e4567-e89b-12d3-a456-426614174000",
  "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
  "role": "MANAGER",
  "teamUUID": "456e7890-e89b-12d3-a456-426614174001",
  "jobTitleUUID": "789e0123-e89b-12d3-a456-426614174002",
  "state": "ALLOWED"
}
```

### Success Response (201 Created)
```json
{
  "tongPlacePermission": {
    "uuid": "new12345-e89b-12d3-a456-426614174003",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
    "role": "MANAGER",
    "state": "ALLOWED",
    "createdAt": "2024-01-15T14:30:00Z",
    "updatedAt": "2024-01-15T14:30:00Z",
    "user": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "profile": {
        "name": "John Doe",
        "phone": "+821234567890"
      }
    },
    "provider": {
      "uuid": "provider1-e89b-12d3-a456-426614174007",
      "profile": {
        "name": "Admin User"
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
  },
  "tongPlacePermissionProfile": {
    "uuid": "profile1-e89b-12d3-a456-426614174008",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
    "name": "John Doe",
    "phone": "+821234567890",
    "affiliation": "Construction Company A",
    "state": "ALLOWED",
    "createdAt": "2024-01-15T14:30:00Z"
  }
}
```

### Error Response (400 Bad Request - Duplicate Permission)
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. cannot have more than two tong place permission.",
  "error": "Bad Request"
}
```

### Error Response (403 Forbidden)
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다. Not exist allowed permissions. for create MANAGER",
  "error": "Forbidden"
}
```

## 6. Business Logic (Recommended)

### Permission Creation Rules
1. **Dual Permission Limit**: Users can have maximum 2 permissions per TongPlace (one non-VIEWER + one VIEWER)
2. **Role Hierarchy Enforcement**: Requesters can only create roles at or below their permission level
3. **Owner Uniqueness**: Only one OWNER per TongPlace; creating new OWNER demotes existing OWNER to CO_OWNER
4. **Profile Auto-Creation**: Creating permission automatically creates corresponding permission profile

### Validation Logic
1. **User Existence**: Validate target user exists and is active
2. **TongPlace Existence**: Validate TongPlace exists and is accessible
3. **Team/JobTitle Validation**: Validate optional team and job title assignments
4. **Permission Conflict Check**: Ensure no conflicting permissions exist
5. **Authority Validation**: Verify requester has authority to grant the specified role

### State Management
- **REQUESTED**: Default state for new permissions requiring approval
- **ALLOWED**: Immediate access for authorized creators
- **DISALLOWED**: For explicitly denied permissions (rarely used in creation)

## 7. Error Handling

| Status Code | Condition | Message Pattern |
|-------------|-----------|-----------------|
| 400 | Invalid request data | "잘못된 요청입니다. {specific_reason}" |
| 400 | Duplicate permission | "잘못된 요청입니다. cannot have more than two tong place permission." |
| 400 | Existing non-viewer permission | "잘못된 요청입니다. already have {role} tong place permission." |
| 401 | Missing authentication | "인증이 필요합니다." |
| 403 | Insufficient permissions | "권한이 없습니다. Not exist allowed permissions. for create {role}" |
| 404 | User not found | "찾을 수 없습니다. user." |
| 404 | TongPlace not found | "찾을 수 없습니다. tong place." |
| 404 | Team not found | "찾을 수 없습니다. team." |
| 404 | Job title not found | "찾을 수 없습니다. job title." |
| 409 | Permission conflict | "충돌이 발생했습니다. Permission already exists." |
| 500 | Internal server error | "서버 내부 오류입니다." |

## 8. Database Operations (Recommended)

### Transaction Flow
1. **Validation Phase**:
   - Verify user, TongPlace, team, and job title existence
   - Check existing permissions for conflicts
   - Validate requester authority
2. **Permission Creation**:
   - Create TongPlacePermission entity
   - Handle OWNER role transfer if applicable
   - Create corresponding TongPlacePermissionProfile
3. **Relationship Establishment**:
   - Link to User, TongPlace, Team, and JobTitle entities
   - Set provider relationship

### Entity Relationships
- **TongPlacePermission** → User (many-to-one)
- **TongPlacePermission** → TongPlace (many-to-one)
- **TongPlacePermission** → Team (many-to-one, optional)
- **TongPlacePermission** → JobTitle (many-to-one, optional)
- **TongPlacePermission** → Provider/User (many-to-one)

## 9. Integration Points

### Service Dependencies (Recommended)
- **TongPlacePermissionsService**: Core permission creation logic
- **TongPlacePermissionProfilesService**: Profile creation and management
- **UsersService**: User validation and profile data
- **TongPlacesService**: TongPlace validation and ownership checks
- **TeamsService**: Team validation and assignment
- **JobTitlesService**: Job title validation and assignment

### Event Triggers
- Permission creation notifications via WebSocket
- Email notifications for permission grants
- Audit log entries for permission creation
- Integration with attendance tracking systems

## 10. Performance Considerations

### Optimization Strategies
- **Batch Validation**: Validate all entities in parallel
- **Transaction Efficiency**: Minimize transaction scope while maintaining consistency
- **Caching**: Cache frequently accessed validation data
- **Async Notifications**: Handle notification sending asynchronously

### Scalability Factors
- Permission creation rate limits to prevent abuse
- Database connection pooling for concurrent requests
- Efficient indexing on foreign key relationships

## 11. Security & Compliance

### Data Protection
- **Input Sanitization**: Validate and sanitize all input parameters
- **Permission Boundaries**: Strict enforcement of organizational boundaries
- **Audit Logging**: Comprehensive logging of permission creation activities
- **Data Encryption**: Secure handling of personal information

### Compliance Features
- **GDPR Compliance**: Proper handling of personal data in permission profiles
- **Construction Safety Regulations**: Role assignments align with safety requirements
- **Multi-tenant Security**: Strict isolation between different organizations

### Security Best Practices
- **Principle of Least Privilege**: Default to minimal required permissions
- **Authorization Chains**: Multiple validation points for permission creation
- **Rate Limiting**: Prevent permission creation abuse
- **Input Validation**: Comprehensive validation of all input parameters

---

**Implementation Notes**: This endpoint should be implemented using the existing `TongPlacePermissionsService.createTongPlacePermission()` method combined with the permission profile creation logic from `PermissionsService.tongPlacePermissionAndPermissionProfile()` method.