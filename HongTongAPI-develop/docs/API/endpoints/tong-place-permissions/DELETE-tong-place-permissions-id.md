# DELETE /v1/tong-place-permissions/{id}

## 1. Endpoint Overview

**⚠️ IMPLEMENTATION STATUS: NOT IMPLEMENTED**

This endpoint would remove a TongPlace permission, revoking a user's access to a specific construction site. Currently, this endpoint does not exist in the codebase but is part of the recommended complete REST API interface for TongPlace permission management.

**Purpose**: Delete (soft delete) a TongPlace permission, effectively removing a user's access rights to a construction site while maintaining audit trails.

## 2. HTTP Method & URL

- **Method**: `DELETE`
- **URL**: `/v1/tong-place-permissions/{id}`
- **Content-Type**: `application/json`

## 3. Authentication & Authorization

### Required Guards (Recommended)
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `EmergencySirenGuard` - Emergency state checks

### Authorization Rules (Recommended)
Permission deletion requires appropriate authority levels:

| Requester Role | Can Delete Permissions For | Restrictions |
|----------------|---------------------------|--------------|
| OWNER | All roles | Can delete any permission except their own OWNER role |
| CO_OWNER | CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER | Cannot delete OWNER permissions |
| MANAGER | MANAGER, VIEWER, COMMON_MEMBER | Cannot delete OWNER or CO_OWNER permissions |

### Special Deletion Rules
1. **Owner Protection**: OWNER cannot delete their own OWNER permission if they are the sole owner
2. **Self-Deletion**: Users can delete their own VIEWER and COMMON_MEMBER permissions
3. **Cascade Consideration**: Deleting management permissions may affect dependent permissions
4. **Attendance Impact**: Consider impact on active attendance records

### Access Conditions
1. **Direct TongPlace Permission**: Requester has sufficient role in the target TongPlace
2. **Contractor Permission**: Requester has management role in the owning Contractor
3. **Partner Company Permission**: Requester has management role in associated Partner Company
4. **Authority Level**: Requester can only delete permissions for roles at or below their level

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string (UUID) | Yes | UUID of the TongPlace permission to delete |

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| force | boolean | No | Force deletion even with active dependencies | false |
| reason | string | No | Reason for permission deletion (for audit purposes) | None |

## 5. Request/Response Examples

### Request Example
```
DELETE /v1/tong-place-permissions/abc12345-e89b-12d3-a456-426614174003?reason=User%20no%20longer%20working%20on%20site
```

### Request Example (Force deletion)
```
DELETE /v1/tong-place-permissions/abc12345-e89b-12d3-a456-426614174003?force=true&reason=Emergency%20access%20revocation
```

### Success Response (200 OK)
```json
{
  "deleted": true,
  "permission": {
    "uuid": "abc12345-e89b-12d3-a456-426614174003",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "def67890-e89b-12d3-a456-426614174004",
    "role": "MANAGER",
    "state": "ALLOWED",
    "deletedAt": "2024-01-15T16:45:00Z",
    "deletedBy": "deleter1-e89b-12d3-a456-426614174007",
    "deletionReason": "User no longer working on site"
  },
  "relatedChanges": {
    "permissionProfileDeleted": true,
    "attendanceRecordsAffected": 0,
    "dependentPermissionsAffected": 0
  }
}
```

### Success Response (204 No Content)
```
HTTP/1.1 204 No Content
```

### Error Response (403 Forbidden - Cannot delete own OWNER role)
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다. Cannot delete sole OWNER permission.",
  "error": "Forbidden"
}
```

### Error Response (409 Conflict - Active dependencies)
```json
{
  "statusCode": 409,
  "message": "충돌이 발생했습니다. Cannot delete permission with active attendance records. Use force=true to override.",
  "error": "Conflict",
  "details": {
    "activeAttendanceRecords": 3,
    "pendingApprovals": 1,
    "dependentPermissions": 0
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

## 6. Business Logic (Recommended)

### Deletion Strategy
1. **Soft Delete**: Use soft deletion to maintain audit trails and data integrity
2. **Cascade Handling**: Consider impact on related entities (profiles, attendance records)
3. **Dependency Checking**: Validate deletion safety before proceeding
4. **Force Override**: Allow forced deletion for emergency scenarios

### Pre-deletion Validation
1. **Permission Existence**: Verify permission exists and is deletable
2. **Authority Check**: Ensure requester has rights to delete this permission
3. **Self-Protection**: Prevent deletion of sole OWNER permissions
4. **Dependency Analysis**: Check for active dependencies that might be affected

### Related Entity Handling
1. **Permission Profile**: Soft delete corresponding TongPlacePermissionProfile
2. **Attendance Records**: Handle impact on active attendance tracking
3. **VIEWER Permissions**: Handle dual permission scenarios (VIEWER + other role)
4. **Team Assignments**: Clean up team membership if applicable

### Special Cases
1. **Sole Owner Protection**: Prevent deletion if user is the only OWNER
2. **Active Attendance**: Consider current attendance status before deletion
3. **Pending Approvals**: Handle permissions with pending approval workflows
4. **Emergency Scenarios**: Support forced deletion with proper logging

## 7. Error Handling

| Status Code | Condition | Message Pattern |
|-------------|-----------|-----------------|
| 400 | Invalid UUID format | "잘못된 요청입니다. Invalid permission ID format." |
| 401 | Missing authentication | "인증이 필요합니다." |
| 403 | Insufficient authority | "권한이 없습니다. Cannot delete permission with higher authority." |
| 403 | Sole owner protection | "권한이 없습니다. Cannot delete sole OWNER permission." |
| 404 | Permission not found | "찾을 수 없습니다. tong place permission." |
| 409 | Active dependencies | "충돌이 발생했습니다. Cannot delete permission with active dependencies." |
| 409 | Permission already deleted | "충돌이 발생했습니다. Permission already deleted." |
| 422 | Invalid deletion state | "처리할 수 없는 요청입니다. Permission cannot be deleted in current state." |
| 500 | Internal server error | "서버 내부 오류입니다." |

### Dependency Conflict Details
When deletion fails due to active dependencies, provide detailed information:
- Number of active attendance records
- Pending approval workflows
- Dependent permissions or roles
- Suggested resolution actions

## 8. Database Operations (Recommended)

### Soft Deletion Implementation
```sql
UPDATE tong_place_permission 
SET 
  deletedAt = NOW(),
  deletedBy = ?,
  deletionReason = ?,
  updatedAt = NOW()
WHERE uuid = ? AND deletedAt IS NULL AND {authorization_conditions}
```

### Related Entity Cleanup
1. **Permission Profile**: Soft delete TongPlacePermissionProfile
2. **Audit Trail**: Create audit log entry for deletion
3. **Cache Invalidation**: Remove permission from cached data
4. **Index Updates**: Update search indexes to exclude deleted permission

### Transaction Flow
1. **Validation Phase**:
   - Verify permission exists and is deletable
   - Check requester authority
   - Analyze dependencies
2. **Deletion Phase**:
   - Soft delete TongPlacePermission
   - Soft delete TongPlacePermissionProfile
   - Update related entities
3. **Cleanup Phase**:
   - Log deletion event
   - Invalidate caches
   - Send notifications

### Dependency Analysis Query
```sql
SELECT 
  COUNT(DISTINCT ta.uuid) as active_attendance_count,
  COUNT(DISTINCT ap.uuid) as pending_approval_count
FROM tong_place_permission tp
LEFT JOIN tong_place_attendance ta ON ta.userUUID = tp.userUUID 
  AND ta.tongPlaceUUID = tp.tongPlaceUUID 
  AND ta.deletedAt IS NULL
LEFT JOIN approval_workflow ap ON ap.permissionUUID = tp.uuid 
  AND ap.status = 'PENDING'
WHERE tp.uuid = ?
```

## 9. Integration Points

### Service Dependencies (Recommended)
- **TongPlacePermissionsService**: Core permission deletion logic
- **TongPlacePermissionProfilesService**: Profile deletion handling
- **AttendanceService**: Active attendance checking
- **ApprovalService**: Pending approval validation
- **AuditService**: Deletion logging and audit trails
- **NotificationService**: Deletion notifications

### External Impact Assessment
- **Attendance System**: Check for active attendance records
- **Approval Workflows**: Handle pending permission approvals
- **Reporting System**: Update user access reports
- **Mobile Applications**: Sync permission changes

### Event Triggers
- **Permission Deleted**: Trigger cleanup and notification workflows
- **Access Revoked**: Update user session and authentication state
- **Audit Event**: Log deletion for compliance and security monitoring
- **Cache Invalidation**: Clear permission-related cached data

## 10. Performance Considerations

### Optimization Strategies
- **Batch Dependency Checking**: Efficiently check multiple dependency types
- **Selective Cleanup**: Only clean up related entities that actually exist
- **Async Notifications**: Handle notifications asynchronously to improve response time
- **Index Usage**: Utilize database indexes for dependency checking

### Scalability Factors
- Permission deletion rate limits to prevent abuse
- Efficient soft deletion implementation
- Optimized dependency checking queries
- Minimal transaction scope for better concurrency

### Monitoring Points
- Deletion request frequency and patterns
- Failed deletion attempts and reasons
- Performance of dependency checking operations
- Impact on related system performance

## 11. Security & Compliance

### Data Protection
- **Audit Trails**: Comprehensive logging of all deletion attempts
- **Soft Deletion**: Maintain data for audit and compliance requirements
- **Access Logging**: Track who deleted what and when
- **Data Retention**: Follow data retention policies for deleted permissions

### Security Validations
1. **Authorization Verification**: Multiple levels of deletion authority checking
2. **Self-Protection**: Prevent accidental deletion of critical permissions
3. **Input Validation**: Validate deletion parameters and reasoning
4. **Rate Limiting**: Prevent bulk deletion abuse

### Compliance Features
- **GDPR Right to Erasure**: Handle data deletion requests appropriately
- **Audit Requirements**: Maintain deletion logs for regulatory compliance
- **Data Minimization**: Clean up unnecessary related data
- **Retention Policies**: Implement appropriate data retention for deleted permissions

### Emergency Procedures
- **Force Deletion**: Support emergency access revocation
- **Rollback Capability**: Ability to restore accidentally deleted permissions
- **Administrative Override**: Emergency deletion with enhanced logging
- **Incident Response**: Proper handling of security-related deletions

### Best Practices
- **Principle of Least Damage**: Minimize impact of permission deletion
- **Reversibility**: Design deletions to be reversible when possible
- **Clear Communication**: Provide clear feedback about deletion consequences
- **Documentation**: Maintain comprehensive logs of deletion reasoning

---

**Implementation Notes**: This endpoint should implement soft deletion using the existing entity structure, with additional logic for dependency checking and cascade handling. Consider using the existing service methods for related entity management and ensure proper transaction boundaries for consistency.