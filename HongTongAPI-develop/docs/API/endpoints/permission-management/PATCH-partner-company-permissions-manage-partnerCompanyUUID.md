# PATCH /v1/partner-company-permissions/manage/{partnerCompanyUUID}

## 1. Endpoint Overview

The Partner Company Permission Management API enables comprehensive role-based access control (RBAC) for managing partner company permissions within the HyeonJangTong construction management ecosystem. This endpoint supports hierarchical permission management with cross-organizational authority delegation, allowing both partner company administrators and associated contractor administrators to manage partner company user permissions.

**Key Features:**
- Multi-organizational permission management (Partner Company + Contractor oversight)
- Cross-organizational authority validation with contractor delegation capabilities
- Synchronized TongPlace permission management for multi-site operations
- Real-time attendance role synchronization across partner company and TongPlace attendances
- Automatic token refresh for immediate permission updates
- Viewer role management for attendance aggregation control
- Owner succession handling with automatic role transfers

## 2. HTTP Method & URL

```http
PATCH /v1/partner-company-permissions/manage/{partnerCompanyUUID}
```

**Path Parameters:**
- `partnerCompanyUUID` (required): UUID of the partner company whose permissions are being managed

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: `EmergencySirenGuard` for emergency state validation
- **Token Refresh**: Automatic token refresh upon successful permission update

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Multi-Organizational Authority**: 
  - **Partner Company Permissions**: User must have partner company permissions with roles: OWNER, CO_OWNER, MANAGER
  - **Contractor Delegation**: Associated contractor administrators (OWNER, CO_OWNER, MANAGER) can also manage partner company permissions
- **Authority Precedence**: Contractor permissions override partner company authority restrictions

**Role Hierarchy & Cross-Organizational Matrix:**
| API Requester Role | Source Organization | Manageable Partner Company Roles |
|-------------------|-------------------|--------------------------------|
| OWNER | Partner Company | OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER |
| CO_OWNER | Partner Company | MANAGER, COMMON_MEMBER, VIEWER |
| MANAGER | Partner Company | COMMON_MEMBER, VIEWER |
| OWNER | Associated Contractor | ALL (Override authority restrictions) |
| CO_OWNER | Associated Contractor | ALL (Override authority restrictions) |
| MANAGER | Associated Contractor | ALL (Override authority restrictions) |

**Cross-Organizational Validation Logic:**
1. Check partner company permissions first
2. If insufficient partner company permissions, check associated contractor permissions
3. Contractor permissions with administrative roles (OWNER/CO_OWNER/MANAGER) bypass partner company authority restrictions
4. If neither organization provides sufficient authority, request is denied

## 4. Request Parameters

### Path Parameters
```typescript
{
  partnerCompanyUUID: string; // UUID v4 format, partner company whose permissions are being managed
}
```

### Request Body
```typescript
{
  userUUID: string;                        // Required: UUID of user whose permissions are being modified
  tongPlaceUUID: string;                   // Required: TongPlace UUID for synchronized permission management
  teamUUID?: string;                       // Optional: Team assignment UUID
  jobTitleUUID?: string;                   // Optional: Job title assignment UUID  
  userName?: string;                       // Optional: User display name update
  role?: TRole;                           // Optional: New role assignment (OWNER|CO_OWNER|MANAGER|COMMON_MEMBER|VIEWER)
  isIncludeAttendanceAggregation?: boolean; // Optional: Attendance aggregation inclusion (Viewer role control)
  permissionState?: PermissionStateType;   // Optional: Permission approval state (ALLOWED|DISALLOWED|REQUESTED)
  phone?: CreateAccountDto;               // Optional: Phone number update
}
```

### Validation Rules
- `userUUID`: Must be valid UUID v4 format
- `tongPlaceUUID`: Must be valid UUID v4 format and represent associated TongPlace
- `teamUUID`: Must be valid UUID v4 format if provided
- `jobTitleUUID`: Must be valid UUID v4 format if provided  
- `userName`: String validation if provided
- `role`: Must be one of allowed enum values based on requester's authority
- `isIncludeAttendanceAggregation`: Boolean flag for viewer role management
- `permissionState`: Must be valid PERMISSION_STATE enum value
- `phone`: Must follow CreateAccountDto validation schema

## 5. Request/Response Examples

### Request Example
```http
PATCH /v1/partner-company-permissions/manage/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "userUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "tongPlaceUUID": "6ba7b813-9dad-11d1-80b4-00c04fd430c8",
  "role": "MANAGER",
  "teamUUID": "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
  "jobTitleUUID": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
  "userName": "Updated Partner Manager",
  "isIncludeAttendanceAggregation": true,
  "permissionState": "ALLOWED",
  "phone": {
    "countryCode": "+82",
    "number": "10-1234-5678"
  }
}
```

### Success Response Example
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "profile": {
    "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "name": "Updated Partner Manager",
    "phone": "+82-10-1234-5678",
    "email": "partner-manager@example.com",
    "birthDay": "1985-05-15",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "partnerCompanyPermission": {
    "uuid": "permission-uuid-here",
    "role": "MANAGER",
    "state": "ALLOWED",
    "user": {
      "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "profile": {
        "name": "Updated Partner Manager"
      }
    },
    "partnerCompany": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "name": "ABC Construction Partners Ltd"
    },
    "team": {
      "uuid": "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
      "name": "Site Coordination Team"
    },
    "jobTitle": {
      "uuid": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
      "name": "Project Manager"
    },
    "createdAt": "2024-01-10T09:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "partnerCompanyPermissionProfile": {
    "uuid": "profile-uuid-here",
    "name": "Updated Partner Manager",
    "phone": "+82-10-1234-5678",
    "partnerCompanyUUID": "550e8400-e29b-41d4-a716-446655440000",
    "userUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "isIncludeAttendanceAggregation": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new_access_token...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new_refresh_token..."
}
```

### Error Response Examples

**403 Forbidden - Insufficient Cross-Organizational Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST Not exist valid Contractor & PartnerCompany Permission for manage partner company permissions",
  "error": "Forbidden"
}
```

**403 Forbidden - Insufficient Contractor Authority**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST Not exist valid Contractor Permission for manage partner company permissions",
  "error": "Forbidden"
}
```

**403 Forbidden - Beyond Authority**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST is beyond authority for manage partner company permission",
  "error": "Forbidden"
}
```

## 6. Business Logic

### Multi-Organizational Permission Management Flow
1. **Cross-Organizational Authority Validation**: Check both partner company and associated contractor permissions
2. **Authority Precedence Logic**: Contractor administrative permissions override partner company restrictions
3. **Role Hierarchy Enforcement**: Ensure role assignments comply with hierarchical constraints
4. **Synchronized Permission Updates**: Update both partner company and associated TongPlace permissions
5. **Attendance Synchronization**: Update today's attendance records across both partner company and TongPlace
6. **Viewer Role Management**: Create/remove viewer permissions based on attendance aggregation settings
7. **Owner Succession Logic**: Handle owner role transfers with automatic demotion of previous owner
8. **Token Refresh**: Generate new authentication tokens reflecting updated permissions

### Cross-Organizational Authority Logic
```typescript
// Authority validation priority
if (!partnerCompanyPermissions && !contractorPermissions) {
  throw ForbiddenException; // No permissions in either organization
}

if (!partnerCompanyPermissions && !allowedContractorPermissions.length) {
  throw ForbiddenException; // No administrative contractor permissions
}

// Contractor permissions bypass partner company authority restrictions
const hasContractorOverride = allowedContractorPermissions.length > 0;
const canManageRole = hasContractorOverride || isManageAllowedRole(partnerCompanyPermissions, targetRole);
```

### Synchronized Permission Management
The API manages permissions across three interconnected systems:
1. **Partner Company Permissions**: Primary permission entity
2. **TongPlace Permissions**: Site-specific permissions synchronized with partner company changes  
3. **Attendance Records**: Real-time role updates for both partner company and TongPlace attendances

### Attendance Aggregation Control
- **`isIncludeAttendanceAggregation: true`**: User included in attendance statistics (removes VIEWER role)
- **`isIncludeAttendanceAggregation: false`**: User excluded from statistics (creates VIEWER role)
- **Dual Role System**: Users can maintain primary role + VIEWER role simultaneously

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Permission successfully updated
- **400 Bad Request**: Invalid request parameters or validation errors
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions or cross-organizational authority violations
- **404 Not Found**: User, partner company, TongPlace, team, or job title not found
- **408 Request Timeout**: Database operation timeout
- **410 Gone**: Resource conflict or state issues
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Server-side processing errors
- **503 Service Unavailable**: Temporary service disruption

### Cross-Organizational Error Scenarios
1. **Missing Multi-Organizational Authority**: User lacks permissions in both partner company and contractor organizations
2. **Insufficient Contractor Authority**: Contractor permissions exist but are non-administrative roles
3. **Cross-Site Permission Conflicts**: TongPlace permission updates fail due to conflicting constraints
4. **Owner Succession Conflicts**: Multiple owner role assignments or succession failures
5. **Synchronized Update Failures**: Partial updates across partner company and TongPlace systems

## 8. Database Operations

### Primary Entities Involved
- **PartnerCompanyPermission**: Core partner company permission entity
- **PartnerCompanyPermissionProfile**: Extended partner company profile information
- **TongPlacePermission**: Site-specific permissions requiring synchronization
- **TongPlacePermissionProfile**: Site-specific profile information
- **Profile**: User profile data (name, phone)
- **PartnerCompanyAttendance**: Partner company attendance records requiring role updates
- **TongPlaceAttendance**: Site-specific attendance records requiring role updates

### Multi-System Transaction Flow
```sql
BEGIN TRANSACTION;

-- Update partner company permission
UPDATE partner_company_permissions SET 
  role = ?, state = ?, team_uuid = ?, job_title_uuid = ?, updated_at = NOW()
WHERE user_uuid = ? AND partner_company_uuid = ?;

-- Synchronize TongPlace permission
UPDATE tong_place_permissions SET 
  role = ?, state = ?, updated_at = NOW()
WHERE user_uuid = ? AND tong_place_uuid = ?;

-- Update today's partner company attendances
UPDATE partner_company_attendances SET role = ?
WHERE user_uuid = ? AND partner_company_uuid = ? 
  AND attendance_time >= ? AND attendance_time < ?;

-- Update today's tong place attendances with partner company role
UPDATE tong_place_attendances SET partner_company_role = ?
WHERE user_uuid = ? AND tong_place_uuid = ?
  AND attendance_time >= ? AND attendance_time < ?;

-- Recalculate partner company attendance counts
UPDATE partner_company_attendance_counts SET 
  administrator_counting = ?, common_member_counting = ?
WHERE partner_company_uuid = ? AND target_day = ?;

-- Update user profile if provided
UPDATE profiles SET name = ?, phone = ? WHERE user_uuid = ?;

COMMIT;
```

### Cross-System Data Consistency
- **Transaction Integrity**: All updates across partner company and TongPlace systems within single transaction
- **Rollback Protection**: Any failure triggers complete rollback of multi-system changes
- **Attendance Count Accuracy**: Synchronized recalculation across both organizational contexts
- **Profile Consistency**: Unified profile updates reflected across all permission profiles

## 9. Integration Points

### External Dependencies
- **JWT Service**: Token validation and refresh generation
- **Partner Company Service**: Organization data and contractor relationships
- **TongPlace Permission Service**: Site-specific permission synchronization
- **Profile Service**: User profile management and updates
- **Attendance Services**: Multi-system real-time attendance role synchronization
- **Emergency Siren Guard**: Emergency state validation for safety compliance

### Cross-Organizational Integration
- **Contractor-Partner Company Relations**: Validation of organizational associations and delegation rights
- **Multi-Site Operations**: TongPlace permission synchronization for construction sites
- **Attendance Coordination**: Synchronized attendance tracking across organizational boundaries
- **Emergency Response Integration**: Role changes affect emergency notification hierarchies

### Related APIs
- `GET /v1/partner-company-permissions`: List partner company permissions
- `POST /v1/partner-company-permissions`: Create new partner company permissions
- `PATCH /v1/contractor-permissions/manage/{contractorUUID}`: Contractor permission management
- `PATCH /v1/tong-place-permissions/manage/{tongPlaceUUID}`: TongPlace permission management
- `GET /v1/partner-companies`: Partner company information and relationships

## 10. Performance Considerations

### Multi-System Update Optimization
- **Batch Transaction Processing**: Single transaction spans multiple organizational systems
- **Selective Attendance Updates**: Target only today's attendance records for role synchronization
- **Parallel Permission Updates**: Concurrent updates to partner company and TongPlace permissions where possible
- **Optimized Cross-System Queries**: Efficient joins across organizational boundaries

### Scalability Factors
- **Multi-Organizational Complexity**: Cross-system permission validation impacts performance
- **Synchronized Update Volume**: Large-scale attendance updates across multiple systems
- **Authority Resolution Overhead**: Complex cross-organizational authority validation
- **Token Generation Load**: JWT creation overhead for high-concurrency scenarios

### Performance Monitoring
- **Cross-System Query Performance**: Monitor multi-organizational permission lookups
- **Transaction Duration Tracking**: Long-running multi-system transactions
- **Authority Resolution Latency**: Cross-organizational permission validation time
- **Synchronized Update Efficiency**: Partner company + TongPlace update performance

## 11. Security & Compliance

### Multi-Organizational Security
- **Cross-Organizational Authority Validation**: Strict verification of delegation rights
- **Authority Boundary Enforcement**: Prevention of unauthorized cross-organizational access
- **Emergency State Integration**: Safety compliance through emergency siren guard validation
- **Token Security**: Secure token generation with cross-organizational permission reflection

### Data Protection Across Organizations
- **Cross-System Audit Trails**: Comprehensive logging across partner company and TongPlace systems
- **Personal Information Security**: Secure handling across multiple organizational contexts
- **Permission Synchronization Integrity**: Consistent data protection across synchronized systems
- **Multi-Tenant Data Isolation**: Secure separation of organizational data

### Compliance Requirements
- **Cross-Organizational Governance**: Documentation of delegation and authority relationships
- **Multi-System Audit Compliance**: Unified audit trails across organizational boundaries
- **Construction Industry Standards**: Adherence to multi-organizational construction site requirements
- **Emergency Response Compliance**: Integration with emergency management systems for regulatory compliance

### Business Compliance
- **Multi-Organizational Accountability**: Clear authority chains across contractor and partner company relationships
- **Safety Compliance Integration**: Role-based access ensuring proper safety clearances across organizations
- **Regulatory Reporting**: Cross-organizational permission data for regulatory audits
- **Incident Response**: Multi-system role change logs for incident investigation across organizational boundaries

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0