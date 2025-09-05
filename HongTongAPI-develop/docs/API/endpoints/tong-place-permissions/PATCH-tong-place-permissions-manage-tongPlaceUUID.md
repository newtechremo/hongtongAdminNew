# PATCH /v1/tong-place-permissions/manage/{tongPlaceUUID}

## 1. Endpoint Overview

This API manages TongPlace (construction site) permissions for users, allowing authorized personnel to create, update, and modify permission roles and user access to specific construction sites. The API supports sophisticated role-based access control with a hierarchical permission system (OWNER > CO_OWNER > MANAGER > VIEWER).

**Purpose**: Update and manage user permissions within a specific TongPlace (construction site), including role assignments, team allocations, job titles, and permission states.

## 2. HTTP Method & URL

- **Method**: `PATCH`
- **URL**: `/v1/tong-place-permissions/manage/{tongPlaceUUID}`
- **Content-Type**: `application/json`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `EmergencySirenGuard` - Emergency state checks

### Authorization Rules
The API implements a sophisticated multi-tenant permission architecture:

| Requester Role | Can Manage Roles | Hierarchy Level |
|----------------|------------------|----------------|
| OWNER | OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER | 0 (Highest) |
| CO_OWNER | CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER | 1 |
| MANAGER | MANAGER, VIEWER, COMMON_MEMBER | 2 |

### Access Conditions
1. **Direct TongPlace Permission**: User has OWNER, CO_OWNER, or MANAGER role in the target TongPlace
2. **Contractor Permission**: User has OWNER, CO_OWNER, or MANAGER role in the Contractor that owns the TongPlace
3. **Partner Company Permission**: User has OWNER, CO_OWNER, or MANAGER role in a Partner Company associated with the TongPlace

### Role Hierarchy Enforcement
- Users cannot grant roles higher than their own
- OWNER role transfer automatically demotes the previous OWNER to CO_OWNER
- Special handling for attendance aggregation via VIEWER role management

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | UUID of the TongPlace where permissions are being managed |

### Request Body
| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| userUUID | string (UUID) | Yes | UUID of the user whose permission is being modified | Must be valid UUID |
| teamUUID | string (UUID) | No | UUID of the team to assign the user to | Optional assignment |
| jobTitleUUID | string (UUID) | No | UUID of the job title to assign | Optional assignment |
| userName | string | No | Display name for the user in this context | For permission profile updates |
| role | enum | No | Role to assign to the user | OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER |
| isIncludeAttendanceAggregation | boolean | No | Whether to include user in attendance statistics | false = creates VIEWER role, true = removes VIEWER role |
| permissionState | enum | No | State of the permission | ALLOWED, DISALLOWED, REQUESTED |
| phone | object | No | Phone number update object | Contains phone and locale fields |

### Role Enum Values
```typescript
enum USER_TYPE {
  OWNER = "OWNER",
  CO_OWNER = "CO_OWNER", 
  MANAGER = "MANAGER",
  VIEWER = "VIEWER",
  COMMON_MEMBER = "COMMON_MEMBER"
}
```

### Permission State Enum Values
```typescript
enum PERMISSION_STATE {
  ALLOWED = "ALLOWED",
  DISALLOWED = "DISALLOWED", 
  REQUESTED = "REQUESTED"
}
```

## 5. Request/Response Examples

### Request Example
```json
{
  "userUUID": "123e4567-e89b-12d3-a456-426614174000",
  "teamUUID": "456e7890-e89b-12d3-a456-426614174001",
  "jobTitleUUID": "789e0123-e89b-12d3-a456-426614174002",
  "userName": "John Doe",
  "role": "MANAGER",
  "isIncludeAttendanceAggregation": true,
  "permissionState": "ALLOWED",
  "phone": {
    "phone": "+821234567890",
    "locale": "KR"
  }
}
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
  },
  "tongPlacePermissionProfile": {
    "uuid": "ghi34567-e89b-12d3-a456-426614174005",
    "name": "John Doe",
    "phone": "+821234567890",
    "affiliation": "Construction Company A",
    "state": "ALLOWED"
  },
  "profile": {
    "uuid": "jkl78901-e89b-12d3-a456-426614174006",
    "name": "John Doe",
    "phone": "+821234567890"
  },
  "isIncludeAttendanceAggregation": true
}
```

### Error Response (403 Forbidden)
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다. is beyond authority for manage tong place permission",
  "error": "Forbidden"
}
```

### Error Response (404 Not Found)
```json
{
  "statusCode": 404,
  "message": "찾을 수 없습니다. tong place.",
  "error": "Not Found"
}
```

## 6. Business Logic

### Core Permission Management Rules
1. **Dual Permission System**: Users can have up to 2 permissions per TongPlace (one non-VIEWER + one VIEWER)
2. **Attendance Aggregation Control**: 
   - `isIncludeAttendanceAggregation: false` creates a VIEWER role for the user
   - `isIncludeAttendanceAggregation: true` removes any existing VIEWER role
3. **Owner Transfer Logic**: Assigning OWNER role to a new user automatically demotes the current OWNER to CO_OWNER
4. **Hierarchical Authority**: Users can only manage roles at or below their permission level

### Permission State Management
- **ALLOWED**: User has active access to the TongPlace
- **REQUESTED**: Permission is pending approval
- **DISALLOWED**: Permission has been denied or revoked

### Profile Synchronization
- Updates to userName and phone are propagated to both the permission profile and user profile
- Maintains data consistency across permission and profile entities

## 7. Error Handling

| Status Code | Condition | Message Pattern |
|-------------|-----------|-----------------|
| 400 | Invalid request data | "잘못된 요청입니다. {specific_reason}" |
| 401 | Missing or invalid JWT token | "인증이 필요합니다." |
| 403 | Insufficient permissions | "권한이 없습니다. {specific_reason}" |
| 404 | TongPlace not found | "찾을 수 없습니다. tong place." |
| 404 | User not found | "찾을 수 없습니다. user." |
| 404 | Job title not found | "찾을 수 없습니다. job title." |
| 404 | Team not found | "찾을 수 없습니다. team." |
| 408 | Request timeout | "요청 시간이 초과되었습니다." |
| 410 | Conflict state | "충돌이 발생했습니다." |
| 429 | Rate limit exceeded | "너무 많은 요청입니다." |
| 500 | Internal server error | "서버 내부 오류입니다." |
| 503 | Service unavailable | "일시적 장애" |

### Authority Validation Errors
- "Not exist valid Contractor & PartnerCompany & TongPlace Permission for manage tong place permissions"
- "is beyond authority for manage tong place permission"
- "Not exist allowed permissions. for manage {role}"

## 8. Database Operations

### Entities Involved
- **TongPlacePermission**: Main permission entity linking user to TongPlace with role
- **TongPlacePermissionProfile**: Extended user profile data for TongPlace context
- **User**: Base user entity and profile information
- **TongPlace**: Construction site entity
- **Team**: Team assignment entity
- **JobTitle**: Job title assignment entity

### Transaction Operations
1. **Permission Lookup**: Find existing permissions and validate authority
2. **Owner Transfer**: Handle OWNER role reassignment if applicable
3. **Permission Upsert**: Create or update TongPlace permission
4. **Profile Upsert**: Create or update TongPlace permission profile
5. **VIEWER Role Management**: Create/remove VIEWER permissions based on attendance aggregation setting
6. **Profile Updates**: Update user profile if name or phone changes

### Relationship Management
- Maintains foreign key relationships to User, TongPlace, Team, and JobTitle entities
- Handles cascading updates for role changes
- Ensures referential integrity through transaction boundaries

## 9. Integration Points

### Internal Service Dependencies
- **TongPlacesService**: TongPlace entity management and validation
- **TongPlacePermissionsService**: Core permission CRUD operations
- **TongPlacePermissionProfilesService**: Permission profile management
- **UsersService**: User entity validation
- **ProfilesService**: User profile updates
- **ContractorsService**: Contractor permission validation
- **PartnerCompaniesService**: Partner company permission validation

### External Dependencies
- **JWT Token Service**: Authentication token validation
- **Role Guard System**: Authorization enforcement
- **Database Transaction Manager**: Ensures data consistency

### Event Triggers
- Permission changes may trigger WebSocket notifications
- Attendance aggregation changes affect reporting systems
- Profile updates synchronize across multiple permission contexts

## 10. Performance Considerations

### Optimization Strategies
- **Transaction Bundling**: All related operations performed in single database transaction
- **Selective Field Updates**: Only specified fields are updated to minimize database load
- **Permission Caching**: Role hierarchies and access rules cached for performance
- **Batch Permission Lookups**: Multiple permission checks performed in parallel

### Scalability Factors
- Permission validation scales with the number of related entities (Contractor, PartnerCompany)
- Profile synchronization impact increases with user's permission count across multiple TongPlaces
- Transaction size grows with complex role changes involving multiple entities

### Monitoring Points
- Transaction duration for complex permission updates
- Permission validation query performance
- Profile synchronization completion rates

## 11. Security & Compliance

### Data Protection
- **Personal Information**: Phone numbers and names handled according to privacy policies
- **Access Logging**: All permission changes logged for audit trails
- **Input Validation**: Comprehensive validation of all user inputs
- **SQL Injection Prevention**: Parameterized queries and ORM usage

### Audit Requirements
- **Permission Changes**: All role modifications logged with requester information
- **Failed Access Attempts**: Unauthorized permission requests logged
- **Profile Updates**: Personal data changes tracked for compliance

### Compliance Features
- **GDPR Considerations**: User data updates respect data protection regulations
- **Construction Industry Standards**: Role hierarchies align with construction site safety requirements
- **Multi-tenant Isolation**: Strict permission boundaries between different organizations

### Security Best Practices
- **Principle of Least Privilege**: Users can only grant roles they possess or lower
- **Authorization at Multiple Levels**: Contractor, PartnerCompany, and direct TongPlace permissions
- **Token-based Authentication**: Secure JWT implementation with proper validation
- **Emergency Override Protection**: EmergencySirenGuard prevents operations during emergency states