# API 12: Role Management and Worker Classification

## 1. Endpoint Overview

**Purpose**: Dynamically changes worker roles within partner company attendance systems, enabling flexible workforce management and real-time role adjustments for construction site operations.

**Functionality**: This advanced role management API allows authorized users to modify worker classifications between administrator and common member roles within partner company structures. The endpoint updates attendance records, permission profiles, and attendance counters to maintain data consistency across all related systems.

**Use Cases**:
- Dynamic workforce role adjustments during project phases
- Promotion and demotion of workers based on qualifications
- Flexible team management for changing project requirements
- Real-time role-based access control updates

---

## 2. HTTP Method & URL

```
PATCH /v1/partner-company-attendances/change-role/{role}
```

**URL Parameters**:
- `role` (string, required): Target role for worker classification (`CO_OWNER` or `COMMON_MEMBER`)

---

## 3. Authentication & Authorization

**Authentication**: 
- Bearer Token (JWT) required
- Guards: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`, `EmergencySirenGuard`

**Authorization Roles**:
- **Contractor**: OWNER, CO_OWNER, MANAGER (hierarchyStrength: 0)
- **PartnerCompany**: OWNER, CO_OWNER, MANAGER (hierarchyStrength: 1)
- **TongPlace**: OWNER, CO_OWNER, MANAGER (hierarchyStrength: 2)

**Role Hierarchy**: Multi-level authorization ensuring proper management authority for role changes.

---

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| role | enum | Yes | Target role: `CO_OWNER` (administrator) or `COMMON_MEMBER` (general worker) |

### Request Body
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| userUUID | string (UUID) | Yes | UUID of the user whose role is being changed |
| partnerCompanyUUID | string (UUID) | Yes | UUID of the partner company |
| tongPlaceUUID | string (UUID) | Yes | UUID of the construction site |

### Role Types
- **CO_OWNER**: Administrator role with elevated permissions
- **COMMON_MEMBER**: General worker role with standard permissions

---

## 5. Request/Response Examples

### Request Example - Promote to Administrator
```http
PATCH /v1/partner-company-attendances/change-role/CO_OWNER
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "userUUID": "123e4567-e89b-12d3-a456-426614174000",
  "partnerCompanyUUID": "987fcdeb-51a2-4bc3-9876-543210987654",
  "tongPlaceUUID": "456789ab-cdef-1234-5678-90abcdef1234"
}
```

### Request Example - Demote to Common Member
```http
PATCH /v1/partner-company-attendances/change-role/COMMON_MEMBER
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "userUUID": "123e4567-e89b-12d3-a456-426614174000",
  "partnerCompanyUUID": "987fcdeb-51a2-4bc3-9876-543210987654",
  "tongPlaceUUID": "456789ab-cdef-1234-5678-90abcdef1234"
}
```

### Success Response Example (200 OK)
```json
{
  "uuid": "permission-uuid-123",
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "John Smith",
    "email": "john.smith@company.com"
  },
  "partnerCompany": {
    "uuid": "987fcdeb-51a2-4bc3-9876-543210987654",
    "name": "ABC Construction Partners"
  },
  "role": "CO_OWNER",
  "state": "ALLOWED",
  "createdAt": "2024-01-15T09:30:00.000Z",
  "updatedAt": "2024-01-15T14:45:00.000Z",
  "permissionProfile": {
    "uuid": "profile-uuid-456",
    "accessLevel": "ADMINISTRATOR",
    "permissions": ["READ", "WRITE", "DELETE", "MANAGE"]
  }
}
```

### Error Response Examples

**400 Bad Request - Non-approved Attendance**
```json
{
  "statusCode": 400,
  "message": "Bad Request: not approved attendance.",
  "error": "Bad Request"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to change worker roles",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Not Found: attendance.",
  "error": "Not Found"
}
```

---

## 6. Business Logic

### Pre-Conditions Validation
1. **Attendance Record Verification**: Validates latest attendance records exist for both TongPlace and PartnerCompany
2. **Approval Status Check**: Ensures attendance is approved before allowing role changes
3. **Permission Validation**: Confirms requestor has authority to modify roles

### Role Change Process
1. **Multi-System Updates**: Synchronizes role changes across:
   - TongPlace attendance records (`partnerCompanyRole` field)
   - PartnerCompany attendance records (`role` field)
   - Permission profiles and access levels

2. **Counter Adjustments**: Updates attendance counters based on role transitions:
   - **To Common Member**: Increases common member counts, decreases administrator counts
   - **To Administrator**: Increases administrator counts, decreases common member counts

3. **Age-Based Classifications**: Handles elderly worker classifications (65+ years) with separate counters

### Data Consistency Maintenance
- **Transactional Updates**: All changes wrapped in database transactions
- **Cascade Updates**: Role changes propagate to all related records
- **Audit Trail**: Maintains complete history of role modifications

---

## 7. Error Handling

| Status Code | Scenario | Response |
|-------------|----------|----------|
| 400 | Attendance not approved | Bad Request with specific error message |
| 400 | Invalid role parameter | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized |
| 403 | Insufficient permissions | Forbidden |
| 404 | User or attendance not found | Not Found |
| 408 | Request timeout | Request Timeout |
| 429 | Rate limit exceeded | Too Many Requests |
| 500 | Internal server error | Internal Server Error |
| 503 | Service unavailable | Service Unavailable |

**Business Logic Validations**:
- Attendance must be approved before role changes
- User must exist in both TongPlace and PartnerCompany systems
- Requestor must have sufficient authority level

---

## 8. Database Operations

### Primary Entities Updated
- **TongPlaceAttendance**: Updates `partnerCompanyRole` field
- **PartnerCompanyAttendance**: Updates `role` field  
- **PartnerCompanyPermission**: Updates role and permission state
- **PartnerCompanyAttendanceCount**: Adjusts role-specific counters
- **PermissionProfile**: Updates access levels and permissions

### Transaction Management
- **ACID Compliance**: All operations within database transactions
- **Rollback Capability**: Automatic rollback on any operation failure
- **Isolation Levels**: Prevents concurrent modification conflicts

### Counter Recalculation
- **Attendance Counters**: Updates administrator/common member counts
- **First Attendance Tracking**: Adjusts new worker counters if applicable
- **Elderly Worker Tracking**: Handles age-based classification counters

---

## 9. Integration Points

### Internal Service Dependencies
- **TongPlaceAttendancesService**: Site attendance record management
- **PartnerCompanyAttendancesService**: Partner company attendance tracking
- **PartnerCompanyAttendanceCountsService**: Statistical counter management
- **PermissionsService**: Role and permission management
- **ProfilesService**: User profile and demographic data

### Cross-System Integration
- **Attendance Management**: Synchronizes with attendance tracking systems
- **Permission Systems**: Updates role-based access control
- **Analytics Systems**: Provides data for workforce analytics

### Downstream Effects
- Updates reflect in attendance reports and analytics
- Permission changes take effect immediately
- Role-based UI elements adjust automatically

---

## 10. Performance Considerations

### Optimization Strategies
- **Parallel Updates**: Concurrent processing of related record updates
- **Efficient Queries**: Optimized database queries with proper indexing
- **Transaction Optimization**: Minimal transaction scope for performance

### Scalability Features
- **Bulk Operations**: Supports multiple role changes if needed
- **Connection Pooling**: Efficient database connection management
- **Asynchronous Processing**: Non-blocking operations where possible

### Performance Metrics
- Typical response time: < 1 second for single role change
- Memory usage: Minimal footprint for individual operations
- Concurrent handling: Supports multiple simultaneous role changes

---

## 11. Security & Compliance

### Data Protection
- **Role-Based Authorization**: Multi-level permission validation
- **Data Integrity**: Maintains referential integrity across all updates
- **Audit Logging**: Complete audit trail of role modifications

### Access Control
- **Hierarchical Permissions**: Respects organizational hierarchy
- **Approval Requirements**: Ensures only approved attendance can be modified
- **Emergency Controls**: Emergency siren guard for additional security

### Compliance Features
- **Labor Law Compliance**: Supports regulatory role classification requirements
- **Construction Safety**: Maintains proper role-based safety responsibilities
- **Data Privacy**: Protects worker information during role transitions

**Security Measures**:
- Input validation and sanitization
- SQL injection prevention through ORM
- JWT token validation and refresh
- Rate limiting to prevent abuse
- Comprehensive error handling without information disclosure