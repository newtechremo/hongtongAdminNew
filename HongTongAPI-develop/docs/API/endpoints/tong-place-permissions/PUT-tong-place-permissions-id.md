# PUT /v1/tong-place-permissions/{id}

## 1. Endpoint Overview

**⚠️ IMPLEMENTATION STATUS: NOT IMPLEMENTED**

This endpoint would completely replace a TongPlace permission with new data. Currently, this endpoint does not exist in the codebase but is part of the recommended complete REST API interface for TongPlace permission management.

**Purpose**: Perform a complete update (replacement) of an existing TongPlace permission, replacing all modifiable fields with new values.

## 2. HTTP Method & URL

- **Method**: `PUT`
- **URL**: `/v1/tong-place-permissions/{id}`
- **Content-Type**: `application/json`

## 3. Authentication & Authorization

### Required Guards (Recommended)
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `EmergencySirenGuard` - Emergency state checks

### Authorization Rules (Recommended)
Permission replacement requires appropriate authority:

| Requester Role | Can Replace Permissions For | Restrictions |
|----------------|----------------------------|--------------|
| OWNER | All roles | Can change any permission aspect |
| CO_OWNER | CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER | Cannot modify OWNER permissions |
| MANAGER | MANAGER, VIEWER, COMMON_MEMBER | Cannot modify OWNER or CO_OWNER permissions |

### Access Conditions
1. **Direct TongPlace Permission**: Requester has sufficient role in the target TongPlace
2. **Contractor Permission**: Requester has management role in the owning Contractor
3. **Partner Company Permission**: Requester has management role in associated Partner Company
4. **Authority Level**: Requester can only replace permissions for roles at or below their level

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string (UUID) | Yes | UUID of the TongPlace permission to replace |

### Request Body
| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| role | enum | Yes | New role for the permission | OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER |
| state | enum | Yes | New permission state | ALLOWED, DISALLOWED, REQUESTED |
| teamUUID | string (UUID) | No | New team assignment (null to remove) | Must be valid team UUID or null |
| jobTitleUUID | string (UUID) | No | New job title assignment (null to remove) | Must be valid job title UUID or null |
| providerUUID | string (UUID) | No | User who authorized this change | Defaults to current user |

**Note**: PUT operations replace the entire resource, so all modifiable fields should be provided. Fields not provided will be set to null or default values.

## 5. Request/Response Examples

### Request Example
```json
{
  "role": "CO_OWNER",
  "state": "ALLOWED",
  "teamUUID": "456e7890-e89b-12d3-a456-426614174001",
  "jobTitleUUID": "789e0123-e89b-12d3-a456-426614174002",
  "providerUUID": "provider1-e89b-12d3-a456-426614174007"
}
```

### Request Example (Remove team and job title assignments)
```json
{
  "role": "MANAGER",
  "state": "ALLOWED",
  "teamUUID": null,
  "jobTitleUUID": null
}
```

### Success Response (200 OK)
```json
{
  "tongPlacePermission": {
    "uuid": "abc12345-e89b-12d3-a456-426614174003",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
    "role": "CO_OWNER",
    "state": "ALLOWED",
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-15T16:45:00Z",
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
    "updatedAt": "2024-01-15T16:45:00Z"
  }
}
```

### Error Response (403 Forbidden)
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다. Cannot replace permission with higher authority role.",
  "error": "Forbidden"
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

### Error Response (409 Conflict)
```json
{
  "statusCode": 409,
  "message": "충돌이 발생했습니다. Cannot have multiple OWNER roles.",
  "error": "Conflict"
}
```

## 6. Business Logic (Recommended)

### Complete Replacement Logic
1. **Full Field Replacement**: All modifiable fields are replaced, not merged
2. **Null Handling**: Explicitly handle null values for optional fields (team, jobTitle)
3. **Immutable Fields**: userUUID and tongPlaceUUID cannot be changed via PUT
4. **Provider Assignment**: Update provider to current user if not specified

### Role Change Handling
1. **OWNER Transfer**: Assigning OWNER role demotes existing OWNER to CO_OWNER
2. **Role Validation**: Ensure requester has authority to assign the specified role
3. **Cascade Updates**: Update related permission profiles accordingly
4. **VIEWER Role Management**: Handle dual permission scenarios (VIEWER + other role)

### State Transition Rules
- **REQUESTED → ALLOWED**: Activate the permission
- **ALLOWED → DISALLOWED**: Deactivate but retain permission record
- **DISALLOWED → ALLOWED**: Reactivate previously disabled permission
- **Any → REQUESTED**: Reset to pending approval state

### Validation Rules
1. **Permission Existence**: Verify permission exists and is modifiable
2. **Authority Check**: Validate requester can modify this permission
3. **Role Hierarchy**: Ensure role assignment respects hierarchy rules
4. **Entity Validation**: Validate team and job title assignments if provided

## 7. Error Handling

| Status Code | Condition | Message Pattern |
|-------------|-----------|-----------------|
| 400 | Invalid request data | "잘못된 요청입니다. {specific_reason}" |
| 400 | Invalid role | "잘못된 요청입니다. Invalid role: {role}" |
| 400 | Invalid state | "잘못된 요청입니다. Invalid state: {state}" |
| 401 | Missing authentication | "인증이 필요합니다." |
| 403 | Insufficient authority | "권한이 없습니다. Cannot replace permission with higher authority role." |
| 404 | Permission not found | "찾을 수 없습니다. tong place permission." |
| 404 | Team not found | "찾을 수 없습니다. team." |
| 404 | Job title not found | "찾을 수 없습니다. job title." |
| 409 | Role conflict | "충돌이 발생했습니다. Cannot have multiple OWNER roles." |
| 422 | Invalid state transition | "처리할 수 없는 요청입니다. Invalid state transition from {from} to {to}." |
| 500 | Internal server error | "서버 내부 오류입니다." |

## 8. Database Operations (Recommended)

### Transaction Flow
1. **Permission Lookup**: Find and validate existing permission
2. **Authority Validation**: Check requester's authorization level
3. **Entity Validation**: Validate team and job title if provided
4. **Role Conflict Check**: Handle OWNER role uniqueness
5. **Complete Replacement**: Replace all modifiable fields
6. **Profile Update**: Update corresponding permission profile
7. **Audit Logging**: Record the complete replacement operation

### Field Replacement Strategy
```sql
UPDATE tong_place_permission 
SET 
  role = ?,
  state = ?,
  teamUUID = ?,
  jobTitleUUID = ?,
  providerUUID = ?,
  updatedAt = NOW()
WHERE uuid = ? AND {authorization_conditions}
```

### Related Entity Updates
- Update TongPlacePermissionProfile with new state and metadata
- Handle cascading updates for role changes
- Maintain referential integrity across related entities

## 9. Integration Points

### Service Dependencies (Recommended)
- **TongPlacePermissionsService**: Core permission replacement logic
- **TongPlacePermissionProfilesService**: Profile synchronization
- **AuthorizationService**: Authority validation
- **TeamsService**: Team assignment validation
- **JobTitlesService**: Job title assignment validation
- **AuditService**: Change tracking and logging

### Event Triggers
- **Permission Changed**: Trigger notifications for significant role changes
- **Profile Updates**: Synchronize permission profile changes
- **Audit Events**: Log complete replacement operations
- **WebSocket Notifications**: Real-time updates for affected users

## 10. Performance Considerations

### Optimization Strategies
- **Single Transaction**: Perform all updates within one database transaction
- **Batch Validation**: Validate all entities in parallel
- **Selective Updates**: Only update fields that actually changed
- **Caching**: Cache validation results for frequently accessed entities

### Database Optimization
- Use indexed columns for permission lookups
- Optimize JOIN operations for related entity validation
- Implement efficient conflict checking for role uniqueness

### Transaction Management
- Keep transaction scope minimal but complete
- Handle deadlock scenarios gracefully
- Implement retry logic for transient failures

## 11. Security & Compliance

### Data Protection
- **Access Control**: Strict validation of replacement authority
- **Input Validation**: Comprehensive validation of all input fields
- **Audit Trails**: Complete logging of permission replacements
- **Data Integrity**: Maintain referential integrity across updates

### Security Validations
1. **Authority Verification**: Multiple levels of authorization checking
2. **Role Hierarchy Enforcement**: Prevent privilege escalation
3. **Input Sanitization**: Clean and validate all input parameters
4. **Transaction Security**: Secure handling of database transactions

### Compliance Features
- **Change Tracking**: Full audit trail of permission modifications
- **GDPR Compliance**: Proper handling of personal data updates
- **Construction Safety**: Role assignments align with safety regulations
- **Multi-tenant Isolation**: Strict boundaries between organizations

### Best Practices
- **Principle of Least Privilege**: Default to minimal permission changes
- **Atomic Operations**: Ensure all-or-nothing transaction semantics
- **Idempotency**: Support safe retry of replacement operations
- **Error Recovery**: Graceful handling of partial failure scenarios

---

**Implementation Notes**: This endpoint should be implemented using the existing `TongPlacePermissionsService.updateTongPlacePermission()` method with complete field replacement logic, combined with proper authority validation and the owner transfer logic from the existing manage endpoint.