# PATCH /v1/contractor-attendances/approve-attendance/{purpose} - Contractor Attendance Approval

## 1. Endpoint Overview

This is the **contractor-specific attendance approval endpoint** that enables contractor management personnel to approve or manage attendance records for their workforce. It implements role-based approval workflows with hierarchical permission validation and supports both bulk and individual attendance approval processes.

**Primary Use Cases:**
- Contractor managers approving daily workforce attendance
- Hierarchical approval workflows (OWNER → CO_OWNER → MANAGER)
- First-time worker attendance approval with permission validation
- Bulk attendance approval for efficient workforce management
- Integration with contractor permission profiles and role-based access control

## 2. HTTP Method & URL

**Method:** `PATCH`  
**URL:** `/v1/contractor-attendances/approve-attendance/{purpose}`  
**Version:** `v1`  
**Controller:** `ContractorAttendancesController`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Guard Stack:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation
- `RoleGuard` - Role-based authorization enforcement
- `EmergencySirenGuard` - Emergency status check

**Authorization Roles Required:**
```typescript
@Roles([
  RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
```

**Permission Hierarchy:**
- `OWNER`: Full approval authority
- `CO_OWNER`: Secondary approval authority
- `MANAGER`: Limited approval authority based on team assignments

**Headers Required:**
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `purpose` | `enum` | ✓ | Approval purpose type | `@IsEnum(ATTENDANCE_APPROVE_ENUM)` |

**Purpose Values:**
- `FIRST_ATTENDANCE_APPROVE`: Initial attendance approval for new workers
- `AUTHORITY_ATTENDANCE_APPROVE`: Regular attendance approval for authorized workers

### Request Body (`UpdateContractorAttendanceApproveDto`)

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `targetDay` | `Date` | ✓ | Target date for attendance approval (ISO string) | `@IsDateString()` |
| `tongPlaceUUID` | `string` | ✓ | Construction site UUID | `@IsUUID(4)` |
| `contractorUUID` | `string` | ✓ | Contractor organization UUID | `@IsUUID(4)` |

### Query Parameters
None

## 5. Request/Response Examples

### Request Example - First Attendance Approval
```http
PATCH /v1/contractor-attendances/approve-attendance/FIRST_ATTENDANCE_APPROVE
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>

{
  "targetDay": "2024-01-15T00:00:00.000Z",
  "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678"
}
```

### Request Example - Authority Attendance Approval
```http
PATCH /v1/contractor-attendances/approve-attendance/AUTHORITY_ATTENDANCE_APPROVE
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>

{
  "targetDay": "2024-01-15T00:00:00.000Z",
  "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678"
}
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Contractor attendance approved successfully",
  "data": {
    "approvalSummary": {
      "totalProcessed": 15,
      "successfulApprovals": 14,
      "failedApprovals": 1,
      "alreadyApproved": 0
    },
    "approvedAttendances": [
      {
        "uuid": "attendance-uuid-9876-5432-10ab-cdef87654321",
        "userUUID": "user-uuid-abcd-1234-efgh-567890123456",
        "userName": "김현장",
        "attendanceTime": "2024-01-15T08:30:00.000Z",
        "attendanceApproved": true,
        "approvalTime": "2024-01-15T10:15:00.000Z",
        "approvedBy": "manager-uuid-5678-9abc-def0-123456789abc",
        "purpose": "FIRST_ATTENDANCE_APPROVE",
        "team": {
          "uuid": "team-uuid-1234-5678-9abc-def012345678",
          "name": "건설팀 A"
        },
        "jobTitle": {
          "uuid": "jobtitle-uuid-abcd-1234-efgh-567890123456",
          "name": "현장관리자"
        }
      }
    ],
    "failedApprovals": [
      {
        "userUUID": "user-uuid-xyz-789-failed",
        "userName": "이현장",
        "reason": "Permission level insufficient for this user",
        "errorCode": "INSUFFICIENT_PERMISSION"
      }
    ],
    "metadata": {
      "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
      "contractorName": "ABC Construction Co.",
      "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "tongPlaceName": "Seoul Construction Site Alpha",
      "targetDay": "2024-01-15T00:00:00.000Z",
      "processedAt": "2024-01-15T10:15:30.123Z"
    }
  }
}
```

### Error Response Examples

**Forbidden (403) - Insufficient Role**
```json
{
  "statusCode": 403,
  "message": "Forbidden: Insufficient role permissions for contractor attendance approval",
  "error": "Forbidden",
  "details": {
    "requiredRoles": ["OWNER", "CO_OWNER", "MANAGER"],
    "userRole": "COMMON_MEMBER",
    "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678"
  }
}
```

**Bad Request (400) - Invalid Purpose**
```json
{
  "statusCode": 400,
  "message": "Bad Request: purpose must be a valid enum value",
  "error": "Bad Request",
  "allowedValues": ["FIRST_ATTENDANCE_APPROVE", "AUTHORITY_ATTENDANCE_APPROVE"]
}
```

**Not Found (404) - No Pending Attendances**
```json
{
  "statusCode": 404,
  "message": "Not Found: No pending contractor attendances found for the specified criteria",
  "error": "Not Found"
}
```

## 6. Business Logic

### Approval Workflow Logic

1. **Purpose-Based Processing**:
   - `FIRST_ATTENDANCE_APPROVE`: Approves initial attendance for new workers with permission validation
   - `AUTHORITY_ATTENDANCE_APPROVE`: Approves attendance for workers with existing permissions

2. **Role-Based Authorization**:
   - **OWNER**: Can approve all contractor attendances
   - **CO_OWNER**: Can approve attendances with hierarchy validation
   - **MANAGER**: Can approve attendances for assigned teams/workers only

3. **Batch Processing**: Processes all pending attendances for the specified contractor, date, and site simultaneously.

4. **Permission Validation**: Validates that the approver has sufficient permissions to approve specific worker attendance based on:
   - Organizational hierarchy
   - Team assignments
   - Worker permission levels
   - Historical approval patterns

### Approval Algorithm

1. **Query Pending Attendances**: Retrieve all contractor attendances for target date requiring approval
2. **Permission Matrix Validation**: Check approver permissions against each worker
3. **Batch Approval Processing**: Apply approvals in transaction with rollback capability
4. **Notification Triggers**: Send notifications to approved workers and stakeholders
5. **Analytics Updates**: Update contractor attendance statistics and metrics

### Edge Cases Handling

1. **Duplicate Approvals**: Prevents re-approval of already approved attendances
2. **Permission Conflicts**: Handles cases where approver lacks permission for specific workers
3. **Emergency Overrides**: Special handling during emergency situations
4. **Cross-Date Dependencies**: Validates approval consistency across dates

## 7. Error Handling

| Status Code | Scenario | Message Pattern |
|-------------|----------|-----------------|
| 400 | Invalid purpose enum | "Bad Request: purpose must be a valid enum value" |
| 400 | Invalid request body | "Bad Request: [specific validation error]" |
| 401 | Invalid/missing token | "Unauthorized: Invalid token" |
| 403 | Insufficient role permissions | "Forbidden: Insufficient role permissions for contractor attendance approval" |
| 404 | No pending attendances | "Not Found: No pending contractor attendances found" |
| 404 | Contractor not found | "Not Found: Contractor not found" |
| 409 | Approval conflicts | "Conflict: Approval conflicts detected" |
| 410 | Emergency active | "Gone: Contractor operations suspended during emergency" |
| 429 | Rate limit exceeded | "Too Many Requests: Approval rate limit exceeded" |
| 503 | Emergency siren active | "Service Unavailable: Emergency siren active" |

### Detailed Error Response
```json
{
  "statusCode": 403,
  "message": "Forbidden: Insufficient role permissions",
  "error": "Forbidden",
  "details": {
    "approverUUID": "manager-uuid-5678-9abc-def0-123456789abc",
    "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
    "requiredRoles": ["OWNER", "CO_OWNER", "MANAGER"],
    "userRole": "COMMON_MEMBER",
    "affectedWorkers": 5,
    "timestamp": "2024-01-15T10:15:00.000Z"
  }
}
```

## 8. Database Operations

### Primary Database Operations

1. **Pending Attendance Query**:
   ```sql
   SELECT ta.*, u.uuid as user_uuid, u.user_type, p.name, p.phone_number,
          t.name as team_name, jt.name as job_title_name
   FROM tong_place_attendances ta
   LEFT JOIN users u ON ta.user_uuid = u.uuid
   LEFT JOIN profiles p ON u.uuid = p.user_uuid
   LEFT JOIN teams t ON ta.team_uuid = t.uuid
   LEFT JOIN job_titles jt ON ta.job_title_uuid = jt.uuid
   WHERE ta.contractor_uuid = ?
     AND ta.tong_place_uuid = ?
     AND DATE(ta.attendance_date_local) = DATE(?)
     AND ta.attendance_approved = false
     AND ta.deleted_at IS NULL
   ORDER BY ta.created_at ASC
   ```

2. **Permission Validation Query**:
   ```sql
   SELECT cp.role, cp.hierarchy_level, cp.team_assignments
   FROM contractor_permissions cp
   WHERE cp.contractor_uuid = ?
     AND cp.user_uuid = ?
     AND cp.active = true
     AND cp.deleted_at IS NULL
   ```

3. **Bulk Approval Update**:
   ```sql
   UPDATE tong_place_attendances 
   SET attendance_approved = true,
       approved_at = NOW(),
       approved_by = ?,
       updated_at = NOW()
   WHERE uuid IN (?)
     AND attendance_approved = false
   ```

### Transaction Management

1. **ACID Compliance**: All approval operations wrapped in database transactions
2. **Rollback Capability**: Failed approvals trigger complete transaction rollback
3. **Concurrent Access**: Optimistic locking prevents double-approval scenarios
4. **Data Consistency**: Foreign key constraints ensure referential integrity

### Performance Optimizations

1. **Batch Operations**: Single transaction for multiple approvals
2. **Index Usage**: Optimized indexes for contractor and date-based queries
3. **Connection Pooling**: Efficient database connection management
4. **Query Caching**: Frequently accessed permission data cached

## 9. Integration Points

### Internal Service Dependencies

1. **Contractor Permission Service**: 
   - Validates approver permissions
   - Retrieves role hierarchy information
   - Checks team assignment constraints

2. **User Management Service**: 
   - Validates user existence and status
   - Retrieves user profile information
   - Handles user notification preferences

3. **Queue System Integration** (BullMQ):
   ```typescript
   // Approval processing queue
   await approvalQueue.add('process-contractor-approval', {
     approvalBatch: approvedAttendances,
     approverUUID: req.decodedToken.user.user.uuid,
     contractorUUID: body.contractorUUID,
     purpose: purpose
   })
   ```

### External Service Integrations

1. **FCM Notification Service**: 
   - Sends push notifications to approved workers
   - Notifies team leads of approval status changes
   - Triggers contractor dashboard updates

2. **Analytics Service**: 
   - Updates contractor attendance metrics
   - Feeds approval rate analytics
   - Provides workforce productivity insights

3. **Audit Logging Service**: 
   - Records all approval actions for compliance
   - Tracks permission validation results
   - Maintains approval audit trails

### Related API Endpoints
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - View pending approvals
- `PATCH /v1/partner-company-attendances/approve-attendance/{purpose}` - Partner company approvals
- `GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}` - Approval metrics

### WebSocket Events
```typescript
// Real-time approval notifications
{
  "event": "contractor-attendance-approved",
  "data": {
    "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
    "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "approvedCount": 14,
    "targetDay": "2024-01-15",
    "approverName": "김관리자"
  }
}
```

## 10. Performance Considerations

### Optimization Strategies

1. **Bulk Processing**: 
   - Single transaction for multiple attendance approvals
   - Batch notification sending to reduce API calls
   - Efficient memory usage for large contractor workforces

2. **Database Optimization**: 
   ```sql
   -- Compound index for contractor approval queries
   CREATE INDEX idx_contractor_approval 
   ON tong_place_attendances(contractor_uuid, attendance_date_local, attendance_approved, deleted_at);
   
   -- Permission lookup optimization
   CREATE INDEX idx_contractor_permissions 
   ON contractor_permissions(contractor_uuid, user_uuid, active, deleted_at);
   ```

3. **Caching Strategy**: 
   - Contractor permission data cached with Redis (TTL: 30 minutes)
   - User profile information cached for session duration
   - Team hierarchy data cached with longer TTL

### Scalability Features

1. **Horizontal Scaling**: 
   - Stateless approval processing
   - Database read replicas for permission validation
   - Queue-based background processing

2. **Load Distribution**: 
   - Contractor-based data partitioning
   - Geographically distributed database replicas
   - CDN for static notification content

3. **Rate Limiting**: 
   - Per-contractor approval rate limits
   - Burst protection for bulk operations
   - Graceful degradation during peak usage

### Performance Monitoring

1. **Metrics Collection**: 
   - Approval processing time tracking
   - Database query performance monitoring
   - Permission validation latency measurement

2. **Alerting Thresholds**: 
   - Slow approval processing alerts (>5 seconds)
   - High failure rate notifications (>10%)
   - Database connection pool exhaustion warnings

## 11. Security & Compliance

### Security Controls

1. **Role-Based Access Control (RBAC)**: 
   - Hierarchical permission validation
   - Principle of least privilege enforcement
   - Dynamic permission checking per approval

2. **Input Validation and Sanitization**: 
   - UUID format validation for all identifiers
   - Date range validation to prevent historical manipulation
   - Enum validation for approval purposes

3. **Audit Trail Requirements**: 
   ```json
   {
     "eventType": "CONTRACTOR_ATTENDANCE_APPROVAL",
     "timestamp": "2024-01-15T10:15:00.000Z",
     "approverUUID": "manager-uuid-5678-9abc-def0-123456789abc",
     "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
     "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
     "approvalDetails": {
       "purpose": "FIRST_ATTENDANCE_APPROVE",
       "targetDay": "2024-01-15",
       "approvedCount": 14,
       "failedCount": 1,
       "approvedWorkers": ["user-uuid-1", "user-uuid-2"],
       "failedWorkers": ["user-uuid-3"]
     },
     "ipAddress": "192.168.1.100",
     "userAgent": "Mozilla/5.0...",
     "sessionId": "session-abc123"
   }
   ```

### Compliance Features

1. **Construction Industry Compliance**: 
   - OSHA working time tracking support
   - Labor law compliance validation
   - Safety certification verification

2. **Data Protection Compliance**: 
   - GDPR-compliant personal data handling
   - Worker consent tracking for data processing
   - Right to erasure implementation

3. **Financial Audit Support**: 
   - Payroll integration capabilities
   - Working time verification for billing
   - Contractor performance metrics

### Risk Mitigation

1. **Approval Fraud Prevention**: 
   - Multi-factor authentication for high-value approvals
   - Anomaly detection for unusual approval patterns
   - Cross-validation with biometric attendance systems

2. **Data Integrity Protection**: 
   - Immutable approval records with blockchain integration
   - Cryptographic signatures for approval actions
   - Real-time data validation and verification

3. **Emergency Response Integration**: 
   - Automatic approval suspension during emergencies
   - Emergency override procedures for safety situations
   - Incident correlation with attendance approvals

---

**Related Documentation:**
- [Partner Company Attendance Approval](./PATCH-partner-company-attendances-approve-attendance-purpose.md)
- [Core Attendance Creation](./POST-tong-place-attendances-core-attendance-creation.md)
- [Attendance Search and Analytics](./GET-attendance-counts-resource-attendance-count-infos.md)
- [Contractor Permission Management](../contractor-management/)