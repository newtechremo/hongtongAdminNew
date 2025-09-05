# PATCH /v1/users/back-office/admins/users/permissions

## 1. Endpoint Overview
Updates user permissions and permission profiles through back-office administration interface. This endpoint allows administrators to modify user roles, permission states, and associated profile information across all permission types (Contractor, PartnerCompany, TongPlace). This is a critical administrative function for user access management and organizational hierarchy control.

**Primary Purpose**: Administrative management of user permissions and profiles with comprehensive role and state modification capabilities.

## 2. HTTP Method & URL
```
PATCH /v1/users/back-office/admins/users/permissions
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/users/back-office/admins/users/permissions`

## 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guard**: `JWTBackOfficeAdminGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `ADMIN` - Back-office administrator access

**Additional Guards**:
- `HealthStatusCheckGuard` - System health verification

**Restrictions**:
- Cannot update ADMIN or SALES_MANAGER roles
- Cannot modify own permissions

## 4. Request Parameters

### Request Headers
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Request Body
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `permissionDto` | object | Yes | Permission modification data |
| `permissionProfileDto` | object | Yes | Permission profile modification data |

### Permission DTO Object
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | string | Yes | Permission type: 'ContractorPermission', 'PartnerCompanyPermission', 'TongPlacePermission' |
| `permissionUUID` | string (UUID v4) | Yes | Permission record identifier |
| `userUUID` | string (UUID v4) | Yes | Target user identifier |
| `role` | string | No | New role assignment |
| `state` | string | No | Permission state: 'REQUESTED', 'ALLOWED', 'DISALLOWED' |

### Permission Profile DTO Object
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | string | Yes | Profile type: 'ContractorPermissionProfile', 'PartnerCompanyPermissionProfile', 'TongPlacePermissionProfile' |
| `permissionProfileUUID` | string (UUID v4) | Yes | Permission profile identifier |
| `name` | string | No | Updated name |
| `birthDay` | string (ISO Date) | No | Updated birth date |
| `gender` | string | No | Gender: 'MALE', 'FEMALE', 'OTHER' |
| `phone` | string | No | Updated phone number |

### Request Body Example
```json
{
  "permissionDto": {
    "type": "TongPlacePermission",
    "permissionUUID": "123e4567-e89b-12d3-a456-426614174000",
    "userUUID": "456e7890-e89b-12d3-a456-426614174001",
    "role": "MANAGER",
    "state": "ALLOWED"
  },
  "permissionProfileDto": {
    "type": "TongPlacePermissionProfile",
    "permissionProfileUUID": "789e1234-e89b-12d3-a456-426614174002",
    "name": "김수정작업자",
    "birthDay": "1985-03-15",
    "gender": "MALE",
    "phone": "01087654321"
  }
}
```

## 5. Request/Response Examples

### Request Example
```http
PATCH /v1/users/back-office/admins/users/permissions
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "permissionDto": {
    "type": "TongPlacePermission",
    "permissionUUID": "123e4567-e89b-12d3-a456-426614174000",
    "userUUID": "456e7890-e89b-12d3-a456-426614174001",
    "role": "MANAGER",
    "state": "ALLOWED"
  },
  "permissionProfileDto": {
    "type": "TongPlacePermissionProfile",
    "permissionProfileUUID": "789e1234-e89b-12d3-a456-426614174002",
    "name": "김수정작업자",
    "birthDay": "1985-03-15",
    "gender": "MALE",
    "phone": "01087654321"
  }
}
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "User permissions and profile updated successfully",
  "data": {
    "updatedPermission": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "type": "TongPlacePermission",
      "userUUID": "456e7890-e89b-12d3-a456-426614174001",
      "tongPlaceUUID": "987fcdeb-51a2-43d7-8f9e-123456789abc",
      "role": "MANAGER",
      "state": "ALLOWED",
      "previousRole": "VIEWER",
      "previousState": "REQUESTED",
      "updatedBy": "admin-uuid-12345",
      "updatedAt": "2024-08-21T13:30:00.000Z",
      "effectiveFrom": "2024-08-21T13:30:00.000Z"
    },
    "updatedProfile": {
      "uuid": "789e1234-e89b-12d3-a456-426614174002",
      "type": "TongPlacePermissionProfile",
      "userUUID": "456e7890-e89b-12d3-a456-426614174001",
      "name": "김수정작업자",
      "birthDay": "1985-03-15",
      "gender": "MALE",
      "phone": "01087654321",
      "previousName": "김작업자",
      "previousPhone": "01012345678",
      "isProfileComplete": true,
      "updatedBy": "admin-uuid-12345",
      "updatedAt": "2024-08-21T13:30:00.000Z"
    },
    "auditTrail": {
      "actionId": "audit-12345-permission-update",
      "adminUser": "admin-uuid-12345",
      "targetUser": "456e7890-e89b-12d3-a456-426614174001",
      "action": "PERMISSION_AND_PROFILE_UPDATE",
      "changes": [
        {
          "field": "role",
          "oldValue": "VIEWER",
          "newValue": "MANAGER",
          "changeReason": "PROMOTION"
        },
        {
          "field": "state",
          "oldValue": "REQUESTED",
          "newValue": "ALLOWED",
          "changeReason": "ADMIN_APPROVAL"
        },
        {
          "field": "name",
          "oldValue": "김작업자",
          "newValue": "김수정작업자",
          "changeReason": "PROFILE_CORRECTION"
        }
      ],
      "timestamp": "2024-08-21T13:30:00.000Z",
      "ipAddress": "192.168.1.100",
      "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
    },
    "notificationStatus": {
      "userNotified": true,
      "notificationMethod": "EMAIL_AND_SMS",
      "notificationSentAt": "2024-08-21T13:31:00.000Z"
    }
  }
}
```

### Error Response (400 Bad Request - Invalid Role)
```json
{
  "statusCode": 400,
  "message": "Bad request. not permitted update to ADMIN,SALES_MANAGER",
  "error": "Bad Request"
}
```

### Error Response (404 Not Found - Permission Not Found)
```json
{
  "statusCode": 404,
  "message": "Permission or permission profile not found",
  "error": "Not Found",
  "details": {
    "permissionUUID": "123e4567-e89b-12d3-a456-426614174000",
    "permissionProfileUUID": "789e1234-e89b-12d3-a456-426614174002"
  }
}
```

### Error Response (403 Forbidden - Self Modification)
```json
{
  "statusCode": 403,
  "message": "Cannot modify own permissions",
  "error": "Forbidden"
}
```

## 6. Business Logic

### Permission Management Framework
- **Three-Tier Permission System**: Contractor, PartnerCompany, and TongPlace permissions
- **Role Hierarchy**: OWNER > CO_OWNER > MANAGER > VIEWER > COMMON_MEMBER
- **State Management**: REQUESTED → ALLOWED/DISALLOWED workflow
- **Profile Synchronization**: Automatic profile updates with permission changes

### Role Assignment Rules
- **OWNER**: Full access and management capabilities
- **CO_OWNER**: Shared ownership with administrative rights
- **MANAGER**: Operational management and team leadership
- **VIEWER**: Read-only access to assigned resources
- **COMMON_MEMBER**: Basic access to assigned tasks

### Administrative Constraints
- Administrators cannot modify ADMIN or SALES_MANAGER roles
- Self-permission modification is strictly prohibited
- Role downgrades require explicit confirmation
- State changes trigger automatic notification workflows

### Profile Update Validation
- **Name Changes**: Require administrative approval for audit trails
- **Contact Information**: Phone and email validation with conflict checking
- **Personal Data**: Birth date and gender updates with privacy compliance
- **Profile Completeness**: Automatic calculation of profile completion status

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Attempting to modify ADMIN/SALES_MANAGER role | Bad Request with role restriction message |
| 400 | Invalid permission type | Bad Request with valid type enumeration |
| 400 | Invalid UUID format | Bad Request with UUID validation details |
| 401 | Invalid or expired admin token | Unauthorized access message |
| 403 | Attempting self-permission modification | Forbidden with self-modification error |
| 404 | Permission or profile not found | Not Found with resource identifiers |
| 409 | Phone number conflict | Conflict with existing user information |
| 422 | Invalid date format | Unprocessable entity with date validation |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Database transaction failure | Internal server error |

### Validation Rules
- `permissionUUID` and `permissionProfileUUID` must be valid UUIDs
- `userUUID` must exist and not be the requesting admin
- `role` must be valid role type (excluding ADMIN/SALES_MANAGER)
- `state` must be valid permission state
- `phone` must be unique if provided

## 8. Database Operations

### Primary Tables
- **MySQL**: `contractor_permissions`, `partner_company_permissions`, `tong_place_permissions`
- **MySQL**: `contractor_permission_profiles`, `partner_company_permission_profiles`, `tong_place_permission_profiles`
- **MySQL**: `audit_logs` for change tracking

### Transaction Operations
1. Begin database transaction
2. Validate permission and profile existence
3. Check for administrative constraints
4. Update permission record with new role/state
5. Update profile record with new information
6. Create audit log entries
7. Send user notifications
8. Commit transaction or rollback on failure

### Performance Optimizations
- Single transaction for atomic updates
- Prepared statements for secure updates
- Indexed UUID lookups for fast access
- Batch notification processing

## 9. Integration Points

### External Dependencies
- **Audit System**: Comprehensive change tracking and logging
- **Notification Service**: User notification for permission changes
- **Redis**: Session invalidation for permission changes
- **Monitoring System**: Administrative action tracking

### Related API Endpoints
- `GET /v1/users/back-office/admins/users/search` - User search for administration
- `GET /v1/permissions/{permissionUUID}` - Permission details
- `GET /v1/profiles/{profileUUID}` - Profile information
- `POST /v1/audit/permission-changes` - Audit trail access

### Permission System Integration
- **Real-time Updates**: Immediate permission effect application
- **Cache Invalidation**: Session and permission cache clearing
- **Workflow Integration**: Automatic approval workflow updates
- **Compliance Tracking**: Regulatory change documentation

## 10. Performance Considerations

### Update Processing
- **Atomic Operations**: Single transaction for data consistency
- **Validation Caching**: Permission type and role validation caching
- **Notification Queuing**: Asynchronous user notification processing
- **Audit Optimization**: Efficient change tracking and storage

### Rate Limiting
- **Administrative Actions**: 100 permission updates per hour per admin
- **User Target Limits**: 10 updates per user per day
- **Global Limits**: 1000 administrative operations per hour per organization

### Concurrency Management
- Database locks for permission modifications
- Optimistic locking for profile updates
- Session invalidation coordination
- Multi-admin operation coordination

## 11. Security & Compliance

### Data Protection
- **Administrative Audit**: Complete tracking of all permission changes
- **PII Handling**: Personal information updates with privacy compliance
- **Access Control**: Strict administrative role verification
- **Change Validation**: Multi-layer validation for security

### Compliance Requirements
- **Data Privacy Laws**: GDPR/CCPA compliant profile change tracking
- **Employment Regulations**: Role change documentation and approval
- **Construction Industry Standards**: Permission audit trails for safety compliance
- **Financial Regulations**: Access control changes for payment system protection

### Security Measures
- **Input Sanitization**: All parameters validated and sanitized
- **SQL Injection Protection**: Parameterized queries throughout
- **Rate Limiting**: Aggressive limits on administrative endpoints
- **Authorization Layers**: Multi-level admin permission verification
- **Audit Logging**: Complete administrative action tracking with forensic detail

### Administrative Controls
- **Separation of Duties**: Multiple approval requirements for sensitive changes
- **Change Approval**: Workflow-based approval for role elevations
- **Emergency Procedures**: Secure administrator override capabilities
- **Compliance Reporting**: Automated compliance report generation for audits

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0