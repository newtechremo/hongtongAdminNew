# PATCH /v1/contractor-permissions/manage/{contractorUUID}

## 1. Endpoint Overview

The Contractor Permission Management API provides comprehensive role-based access control (RBAC) for managing contractor permissions within the HyeonJangTong construction management system. This endpoint allows authorized users (OWNER, CO_OWNER, MANAGER) to modify contractor permissions including roles, team assignments, job titles, and attendance aggregation settings with real-time token refresh for immediate permission updates.

**Key Features:**
- Hierarchical role management with authority validation
- Real-time attendance role synchronization across contractor and TongPlace attendances
- Automatic token refresh upon permission changes
- Viewer role management for attendance aggregation control
- Owner succession handling with automatic role transfers
- Profile updates (name, phone) alongside permission changes
- Comprehensive attendance count recalculation for role transitions

## 2. HTTP Method & URL

```http
PATCH /v1/contractor-permissions/manage/{contractorUUID}
```

**Path Parameters:**
- `contractorUUID` (required): UUID of the contractor whose permissions are being managed

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Token Refresh**: Automatic token refresh upon successful permission update

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Required Permissions**: User must have contractor permissions with one of the following roles:
  - `OWNER`: Can manage all roles including OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
  - `CO_OWNER`: Can manage MANAGER, COMMON_MEMBER, VIEWER roles
  - `MANAGER`: Can manage COMMON_MEMBER, VIEWER roles

**Role Hierarchy & Authority Matrix:**
| API Requester Role | Manageable Roles |
|-------------------|------------------|
| OWNER | OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER |
| CO_OWNER | MANAGER, COMMON_MEMBER, VIEWER |
| MANAGER | COMMON_MEMBER, VIEWER |

**Authority Validation:**
- Beyond authority checks prevent lower-ranked users from managing higher-ranked users
- Owner restriction conditions prevent unauthorized owner role assignments
- Hierarchical strength validation ensures proper role management boundaries

## 4. Request Parameters

### Path Parameters
```typescript
{
  contractorUUID: string; // UUID v4 format, contractor whose permissions are being managed
}
```

### Request Body
```typescript
{
  userUUID: string;                        // Required: UUID of user whose permissions are being modified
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
PATCH /v1/contractor-permissions/manage/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "userUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "role": "MANAGER",
  "teamUUID": "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
  "jobTitleUUID": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
  "userName": "Updated Manager Name",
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
    "name": "Updated Manager Name",
    "phone": "+82-10-1234-5678",
    "email": "manager@example.com",
    "birthDay": "1990-01-01",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "contractorPermission": {
    "uuid": "permission-uuid-here",
    "role": "MANAGER",
    "state": "ALLOWED",
    "user": {
      "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "profile": {
        "name": "Updated Manager Name"
      }
    },
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Construction Company Ltd"
    },
    "team": {
      "uuid": "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
      "name": "Site Management Team"
    },
    "jobTitle": {
      "uuid": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
      "name": "Site Manager"
    },
    "createdAt": "2024-01-10T09:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "contractorPermissionProfile": {
    "uuid": "profile-uuid-here",
    "name": "Updated Manager Name",
    "phone": "+82-10-1234-5678",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
    "userUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "isIncludeAttendanceAggregation": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new_access_token...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new_refresh_token..."
}
```

### Error Response Examples

**403 Forbidden - Insufficient Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST Not exist allowed contractor permissions. for manage OWNER",
  "error": "Forbidden"
}
```

**403 Forbidden - Beyond Authority**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST is beyond authority for manage contractor permission",
  "error": "Forbidden"
}
```

**404 Not Found - User Not Found**
```json
{
  "statusCode": 404,
  "message": "NOT_FOUND user.",
  "error": "Not Found"
}
```

## 6. Business Logic

### Core Permission Management Flow
1. **Authority Validation**: Verify requester has sufficient permissions to manage target user
2. **Role Hierarchy Check**: Ensure role assignment doesn't violate hierarchical constraints
3. **Owner Succession Logic**: Handle owner role transfers with automatic demotion of previous owner
4. **Attendance Synchronization**: Update all today's attendance records with new role
5. **Viewer Role Management**: Create/remove viewer permissions based on attendance aggregation setting
6. **Profile Updates**: Synchronize user profile changes across permission profiles
7. **Token Refresh**: Generate new authentication tokens reflecting updated permissions

### Permission State Management
- **ALLOWED**: Permission granted and active
- **REQUESTED**: Permission pending approval (currently auto-approved)
- **DISALLOWED**: Permission explicitly denied

### Attendance Aggregation Logic
- **`isIncludeAttendanceAggregation: true`**: User counted in attendance statistics (removes VIEWER role)
- **`isIncludeAttendanceAggregation: false`**: User excluded from statistics (creates VIEWER role)
- **Dual Role System**: Users can have both primary role + VIEWER role simultaneously

### Owner Role Transfer Logic
When promoting a user to OWNER role:
1. Find current contractor owner
2. Demote current owner to CO_OWNER role
3. Update contractor.ownerUUID to new owner
4. Assign OWNER role to target user

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Permission successfully updated
- **400 Bad Request**: Invalid request parameters or validation errors
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions or authority violations
- **404 Not Found**: User, contractor, team, or job title not found
- **408 Request Timeout**: Database operation timeout
- **410 Gone**: Resource conflict or state issues
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Server-side processing errors
- **503 Service Unavailable**: Temporary service disruption

### Error Scenarios
1. **Authority Violations**: Lower-rank users attempting to manage higher-rank users
2. **Role Validation Errors**: Invalid role assignments outside permitted scope
3. **Resource Not Found**: Referenced entities (user, contractor, team, job title) don't exist
4. **Owner Restriction Violations**: Unauthorized owner role management attempts
5. **Database Transaction Failures**: Rollback on attendance update failures
6. **Token Generation Errors**: JWT refresh token creation failures

## 8. Database Operations

### Primary Entities Involved
- **ContractorPermission**: Core permission entity with role and state
- **ContractorPermissionProfile**: Extended profile information
- **Profile**: User profile data (name, phone)
- **ContractorAttendance**: Attendance records requiring role updates
- **TongPlaceAttendance**: Site-specific attendance records
- **ContractorAttendanceCount**: Attendance statistics requiring recalculation

### Transaction Flow
```sql
BEGIN TRANSACTION;

-- Update contractor permission
UPDATE contractor_permissions SET 
  role = ?, state = ?, team_uuid = ?, job_title_uuid = ?, updated_at = NOW()
WHERE user_uuid = ? AND contractor_uuid = ?;

-- Update today's contractor attendances
UPDATE contractor_attendances SET role = ?
WHERE user_uuid = ? AND contractor_uuid = ? 
  AND attendance_time >= ? AND attendance_time < ?;

-- Update today's tong place attendances  
UPDATE tong_place_attendances SET contractor_role = ?
WHERE user_uuid = ? AND tong_place_uuid IN (...)
  AND attendance_time >= ? AND attendance_time < ?;

-- Recalculate attendance counts
UPDATE contractor_attendance_counts SET 
  administrator_counting = ?, common_member_counting = ?
WHERE contractor_uuid = ? AND target_day = ?;

-- Update user profile if provided
UPDATE profiles SET name = ?, phone = ? WHERE user_uuid = ?;

COMMIT;
```

### Attendance Count Recalculation Logic
When role changes between administrative (OWNER/CO_OWNER/MANAGER) and worker (COMMON_MEMBER) roles:
- Decrement old role counts
- Increment new role counts
- Handle elderly worker counts (65+ age)
- Update first attendance counts
- Maintain statistical accuracy across role transitions

## 9. Integration Points

### External Dependencies
- **JWT Service**: Token validation and refresh generation
- **Profile Service**: User profile management and updates
- **Attendance Services**: Real-time attendance role synchronization
- **Permission Services**: Role hierarchy validation and authority checks
- **Contractor Service**: Owner succession and contractor data management

### Related APIs
- `GET /v1/contractor-permissions`: List contractor permissions
- `POST /v1/contractor-permissions`: Create new contractor permissions
- `GET /v1/contractor-permission-profiles`: Query permission profiles
- `PATCH /v1/tong-place-permissions/manage/{tongPlaceUUID}`: TongPlace permission management
- `PATCH /v1/partner-company-permissions/manage/{partnerCompanyUUID}`: Partner company permissions

### Downstream Impact
- **Real-time WebSocket Updates**: Permission changes trigger live updates
- **Attendance Statistics**: Role changes affect aggregate attendance reports
- **Mobile App Permissions**: Updated tokens reflect new role capabilities
- **Document Access Control**: Role changes affect document visibility
- **Emergency Response**: Updated roles affect emergency notification targets

## 10. Performance Considerations

### Optimization Strategies
- **Transaction Batching**: Single transaction for all permission updates
- **Selective Attendance Updates**: Only update today's attendance records
- **Lazy Loading**: Efficient entity relationships with selective loading
- **Connection Pooling**: Database connection reuse for high-volume operations
- **Query Optimization**: Indexed queries on UUID and date ranges

### Scalability Factors
- **Attendance Volume**: Large attendance datasets may impact update performance
- **Role Change Frequency**: High-frequency role changes require careful transaction management
- **Token Generation**: JWT creation overhead for high-concurrency scenarios
- **Database Locking**: Row-level locking to prevent permission conflicts

### Performance Monitoring
- **Query Execution Time**: Monitor attendance update query performance
- **Transaction Duration**: Track long-running permission update transactions
- **Token Generation Latency**: Monitor JWT creation and refresh times
- **Database Connection Usage**: Track connection pool utilization

## 11. Security & Compliance

### Security Measures
- **JWT Token Security**: Secure token generation with proper expiration
- **Role-based Authorization**: Multi-layer permission validation
- **Authority Boundary Enforcement**: Strict hierarchical access controls
- **Input Validation**: Comprehensive DTO validation and sanitization
- **Transaction Integrity**: ACID compliance for permission updates

### Data Protection
- **Personal Information**: Secure handling of names and phone numbers
- **Permission Audit Trail**: Comprehensive logging of permission changes
- **Token Lifecycle Management**: Secure token rotation and invalidation
- **Database Encryption**: Encrypted storage of sensitive permission data

### Compliance Requirements
- **Role Change Auditing**: Complete audit logs for permission modifications
- **Authority Validation**: Documented approval workflows for role changes
- **Data Retention**: Compliance with data retention policies for permission history
- **Access Control Documentation**: Comprehensive role and permission documentation

### Business Compliance
- **Construction Industry Standards**: Adherence to construction site access control requirements
- **Safety Compliance**: Role-based access ensuring proper safety clearances
- **Regulatory Reporting**: Permission data available for regulatory audits
- **Incident Response**: Role change logs for incident investigation support

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0