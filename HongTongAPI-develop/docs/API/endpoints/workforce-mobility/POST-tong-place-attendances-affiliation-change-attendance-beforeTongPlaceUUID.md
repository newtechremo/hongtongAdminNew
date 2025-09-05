# POST /v1/tong-place-attendances/affiliation-change-attendance/{beforeTongPlaceUUID} - Worker Affiliation Transfer Attendance

## 1. Endpoint Overview

This is a **critical workforce mobility management endpoint** that enables seamless construction worker transitions between construction sites while maintaining attendance continuity and organizational integrity. It manages complex multi-step processes including attendance record cleanup, organizational transfer workflows, system queue management, and new attendance initialization across contractor and partner company boundaries.

**Primary Use Cases:**
- Construction worker inter-site mobility management and coordination
- Real-time organizational affiliation changes with attendance continuity
- Multi-organizational workforce transfer workflows with compliance tracking
- Construction project workforce reallocation and resource optimization
- Cross-site worker deployment with attendance audit trail maintenance
- Emergency workforce redistribution across construction sites
- Contractor and partner company workforce coordination and management

## 2. HTTP Method & URL

**Method:** `POST`  
**URL:** `/v1/tong-place-attendances/affiliation-change-attendance/{beforeTongPlaceUUID}`  
**Version:** `v1`  
**Controller:** `TongPlaceAttendancesController`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Guard Stack:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation 
- `EmergencySirenGuard` - Emergency status check

**Authorization:** 
- Standard user authentication via JWT token
- Cross-organizational transfer permissions required
- Access restricted during emergency siren states
- Multi-site access validation for workforce mobility

**Headers Required:**
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
Accept: application/json
```

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `beforeTongPlaceUUID` | `string` | ✓ | Previous construction site UUID from which worker is transferring | `@IsUUID(4)` |

### Request Body (`CreateTongPlaceAttendanceBodyDto`)

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | `string` | ✓ | New construction site UUID to which worker is transferring | `@IsUUID(4)`, `@IsString()` |
| `affiliatedCompanyType` | `enum` | ✓ | Organizational affiliation type: `CONTRACTOR`, `PARTNER_COMPANY`, `TONG_PLACE` | `@IsEnum(ATTENDANCE_COMPANY_TYPE)` |
| `attendanceTime` | `Date` | ✓ | Attendance timestamp for new site (UTC-0) | `@IsDateString()` |
| `affiliatedCompany` | `string` | ✓ | Name of affiliated organization (contractor, partner company, or site name) | `@IsString()` |
| `attendanceApproved` | `boolean` | ✓ | Initial attendance approval status for new site | `@IsBoolean()` |
| `teamUUID` | `string` | ✓ | Team assignment UUID for new construction site | `@IsUUID(4)`, `@IsString()` |
| `jobTitleUUID` | `string` | ✓ | Job title/role UUID for new construction site | `@IsUUID(4)`, `@IsString()` |
| `contractorUUID` | `string` | ❌ | Contractor organization UUID (required if affiliatedCompanyType is CONTRACTOR) | `@IsOptional()`, `@IsUUID(4)` |
| `partnerCompanyUUID` | `string` | ❌ | Partner company UUID (required if affiliatedCompanyType is PARTNER_COMPANY) | `@IsOptional()`, `@IsUUID(4)` |
| `contractorRole` | `string` | ❌ | Role within contractor organization | `@IsOptional()`, `@IsString()` |
| `partnerCompanyRole` | `string` | ❌ | Role within partner company organization | `@IsOptional()`, `@IsString()` |
| `role` | `enum` | ❌ | User role for filtering and permissions (defaults to COMMON_MEMBER) | `@IsOptional()`, `@IsEnum(USER_TYPE)` |
| `isFirstAttendance` | `boolean` | ❌ | Indicates if this is the worker's first attendance at new site | `@IsOptional()`, `@IsBoolean()` |
| `isAttendanceApprovedForceTrue` | `boolean` | ❌ | Force approval for special circumstances | `@IsOptional()`, `@IsBoolean()` |

## 5. Request/Response Examples

### Request Example
```http
POST /v1/tong-place-attendances/affiliation-change-attendance/old-site-uuid-1234-5678-9abc-def012345678
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "tongPlaceUUID": "new-site-uuid-abcd-efgh-1234-567890123456",
  "affiliatedCompanyType": "CONTRACTOR",
  "attendanceTime": "2024-01-15T08:30:00.000Z",
  "affiliatedCompany": "Seoul Premier Construction Co., Ltd.",
  "attendanceApproved": false,
  "teamUUID": "team-uuid-new-site-1234-5678-9abc-def012345678",
  "jobTitleUUID": "jobtitle-uuid-site-manager-abcd-efgh-1234567890",
  "contractorUUID": "contractor-uuid-seoul-premier-1234-5678-9abc",
  "contractorRole": "SITE_MANAGER",
  "role": "COMMON_MEMBER",
  "isFirstAttendance": false
}
```

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "Worker affiliation transfer completed successfully",
  "data": {
    "transferSummary": {
      "fromSite": {
        "tongPlaceUUID": "old-site-uuid-1234-5678-9abc-def012345678",
        "siteName": "Seoul Construction Site Alpha",
        "previousAttendanceRemoved": true,
        "systemLeaveJobsRemoved": 3,
        "attendanceInfoUpdated": true
      },
      "toSite": {
        "tongPlaceUUID": "new-site-uuid-abcd-efgh-1234-567890123456",
        "siteName": "Busan Construction Site Beta"
      }
    },
    "newAttendance": {
      "uuid": "new-attendance-uuid-9876-5432-10ab-cdef87654321",
      "attendanceTime": "2024-01-15T08:30:00.000Z",
      "attendanceDateLocal": "2024-01-15T00:00:00.000Z",
      "attendanceDateUTC": "2024-01-14T23:00:00.000Z",
      "attendanceApproved": false,
      "affiliatedCompany": "Seoul Premier Construction Co., Ltd.",
      "affiliatedCompanyType": "CONTRACTOR",
      "contractorUUID": "contractor-uuid-seoul-premier-1234-5678-9abc",
      "contractorRole": "SITE_MANAGER",
      "partnerCompanyUUID": null,
      "partnerCompanyRole": null,
      "leaveWorkTime": null,
      "note": "Transferred from Seoul Construction Site Alpha",
      "timeZone": "Asia/Seoul",
      "isFirstAttendance": false,
      "tongPlaceUUID": "new-site-uuid-abcd-efgh-1234-567890123456",
      "userUUID": "user-uuid-worker-abcd-1234-efgh-567890123456",
      "teamUUID": "team-uuid-new-site-1234-5678-9abc-def012345678",
      "jobTitleUUID": "jobtitle-uuid-site-manager-abcd-efgh-1234567890",
      "role": "COMMON_MEMBER",
      "createdAt": "2024-01-15T08:30:05.123Z",
      "updatedAt": "2024-01-15T08:30:05.123Z",
      "version": 1
    },
    "organizationalTransfer": {
      "previousOrganization": {
        "type": "CONTRACTOR",
        "uuid": "old-contractor-uuid-1234-5678-9abc-def012345678",
        "name": "Previous Construction Company",
        "attendanceInfoUpdated": true,
        "lastAttendanceTime": "2024-01-14T17:30:00.000Z"
      },
      "newOrganization": {
        "type": "CONTRACTOR",
        "uuid": "contractor-uuid-seoul-premier-1234-5678-9abc",
        "name": "Seoul Premier Construction Co., Ltd.",
        "attendanceInfoCreated": true
      }
    }
  }
}
```

### Error Response Examples

**Bad Request (400) - Already Approved Attendance**
```json
{
  "statusCode": 400,
  "message": "Bad Request: already approved attendance.",
  "error": "Bad Request"
}
```

**Not Found (404) - Previous Construction Site Not Found**
```json
{
  "statusCode": 404,
  "message": "Not Found: Previous TongPlace not found",
  "error": "Not Found"
}
```

**Bad Request (400) - Invalid Organizational Transfer**
```json
{
  "statusCode": 400,
  "message": "Bad Request: Cannot transfer to same construction site",
  "error": "Bad Request"
}
```

**Service Unavailable (503) - Emergency Active**
```json
{
  "statusCode": 503,
  "message": "Service Unavailable: Emergency siren active",
  "error": "Service Unavailable"
}
```

## 6. Business Logic

### Multi-Step Transfer Workflow

1. **Pre-Transfer Validation**:
   - Validates that previous attendance is not already approved (only pending attendances can be transferred)
   - Verifies existence of both source and destination construction sites
   - Validates organizational compatibility for the transfer
   - Ensures user has appropriate permissions for cross-site mobility

2. **Attendance Record Cleanup**:
   - Removes current day's attendance record from previous construction site
   - Updates or removes attendance info records for the previous site
   - Maintains historical attendance data integrity and audit trails
   - Preserves attendance history while cleaning current operational records

3. **System Queue Management**:
   - Removes scheduled system leave jobs from previous site (3 jobs for development, 5+ for production)
   - Prevents orphaned background jobs that could cause system inconsistencies
   - Ensures clean slate for new site attendance tracking
   - Maintains system reliability across workforce transitions

### Organizational Transfer Management

1. **Contractor Organization Transfers**:
   - Updates contractor attendance records and info tables
   - Manages contractor role transitions and permission updates
   - Maintains contractor-specific attendance tracking and metrics
   - Ensures contractor billing and payroll continuity

2. **Partner Company Organization Transfers**:
   - Updates partner company attendance records and organizational affiliations
   - Manages partner company role transitions and access permissions
   - Maintains partner company performance metrics and tracking
   - Ensures partner company contractual compliance across transfers

3. **Construction Site Direct Transfers**:
   - Handles direct site-to-site transfers without intermediate organizational layers
   - Manages construction site workforce allocation and resource planning
   - Maintains site-specific attendance policies and procedures
   - Ensures construction site operational continuity

### Advanced Transfer Features

1. **Timezone-Aware Processing**:
   - Handles transfers across different timezone construction sites
   - Maintains accurate attendance date calculations for both sites
   - Ensures compliance with local labor laws and regulations
   - Provides consistent time tracking across geographical boundaries

2. **Environment-Specific Processing**:
   - Test environment uses provided attendance time for testing flexibility
   - Production environment uses current system time for operational integrity
   - Supports different queue removal strategies based on deployment environment
   - Enables comprehensive testing while maintaining production reliability

## 7. Error Handling

| Status Code | Scenario | Message Pattern |
|-------------|----------|-----------------|
| 400 | Already approved attendance | "Bad Request: already approved attendance." |
| 400 | Same site transfer | "Bad Request: Cannot transfer to same construction site" |
| 400 | Invalid organizational transfer | "Bad Request: Invalid organizational transfer configuration" |
| 400 | Missing required organizational UUID | "Bad Request: contractorUUID required for CONTRACTOR affiliation" |
| 401 | Invalid/missing token | "Unauthorized: Invalid token" |
| 403 | Permission denied | "Forbidden: Insufficient permissions for workforce transfer" |
| 404 | Previous site not found | "Not Found: Previous TongPlace not found" |
| 404 | New site not found | "Not Found: New TongPlace not found" |
| 404 | User attendance not found | "Not Found: User attendance not found at previous site" |
| 409 | Transfer conflict | "Conflict: Transfer already in progress" |
| 503 | Emergency siren active | "Service Unavailable: Emergency siren active" |

### Input Validation Errors
```json
{
  "statusCode": 400,
  "message": [
    "tongPlaceUUID must be a UUID",
    "affiliatedCompanyType must be a valid enum value",
    "attendanceTime must be a valid ISO 8601 date string",
    "contractorUUID must be a UUID when affiliatedCompanyType is CONTRACTOR"
  ],
  "error": "Bad Request"
}
```

## 8. Database Operations

### Primary Transaction Workflow

This endpoint uses `executeQueryWithTransaction()` to ensure data consistency across multiple database operations:

1. **Previous Attendance Lookup**:
   ```sql
   SELECT * FROM tong_place_attendances 
   WHERE user_uuid = ? AND tong_place_uuid = ? 
   AND attendance_date_local = ? AND deleted_at IS NULL
   ORDER BY attendance_time DESC LIMIT 1
   ```

2. **Historical Attendance Analysis**:
   ```sql
   SELECT * FROM tong_place_attendances 
   WHERE user_uuid = ? AND tong_place_uuid = ? 
   AND attendance_date_local != ? AND deleted_at IS NULL
   ORDER BY attendance_time DESC LIMIT 1
   ```

3. **Attendance Info Management**:
   ```sql
   -- Update attendance info with previous day's data
   UPDATE tong_place_attendance_infos 
   SET last_attendance_time = ?, updated_at = NOW()
   WHERE user_uuid = ? AND tong_place_uuid = ?;
   
   -- Or remove if no historical data
   UPDATE tong_place_attendance_infos 
   SET deleted_at = NOW() 
   WHERE user_uuid = ? AND tong_place_uuid = ?;
   ```

4. **Contractor/Partner Company Record Management**:
   ```sql
   -- For contractor transfers
   SELECT * FROM contractor_attendances 
   WHERE user_uuid = ? AND contractor_uuid = ? AND tong_place_uuid = ?
   ORDER BY attendance_time DESC LIMIT 1;
   
   UPDATE contractor_attendance_infos 
   SET last_attendance_time = ?, updated_at = NOW()
   WHERE user_uuid = ? AND contractor_uuid = ?;
   ```

5. **New Attendance Creation**:
   ```sql
   INSERT INTO tong_place_attendances 
   (uuid, user_uuid, tong_place_uuid, attendance_time, attendance_approved, 
    affiliated_company, affiliated_company_type, contractor_uuid, team_uuid, 
    job_title_uuid, created_at, updated_at) 
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW());
   ```

### Queue Management Operations

1. **System Leave Job Removal**:
   ```typescript
   // Generate job IDs for removal
   const jobIds = Array.from({
     length: isDevelopment ? 3 : 5
   }, (_, v) => generateSystemLeaveJobId(attendance, v));
   
   // Remove jobs from queue
   await Promise.all(
     jobIds.map(jobId => this.attendanceQueue.remove(jobId))
   );
   ```

### Transaction Isolation and Consistency

- Uses database transactions to ensure all operations complete successfully or roll back entirely
- Implements proper isolation levels to prevent concurrent modification conflicts
- Maintains referential integrity across attendance, contractor, and partner company tables
- Ensures audit trail consistency throughout the transfer process

## 9. Integration Points

### Internal Service Dependencies

1. **TongPlaces Service Integration**: 
   - Validates both source and destination construction sites
   - Retrieves construction site timezone and operational settings
   - Manages construction site-specific attendance policies

2. **TongPlaceAttendances Service**: 
   - Handles attendance record lifecycle management
   - Manages attendance history and current record updates
   - Provides attendance validation and business rule enforcement

3. **Contractor Services Integration**:
   - `contractorAttendancesService` for contractor-specific attendance management
   - `contractorAttendanceInfosService` for contractor attendance tracking
   - Manages contractor organizational relationships and role transitions

4. **Partner Company Services Integration**:
   - `partnerCompanyAttendancesService` for partner company attendance management
   - `partnerCompanyAttendanceInfosService` for partner company tracking
   - Handles partner company organizational relationships and compliance

### Background Job Management

1. **System Leave Queue Integration**:
   - Removes scheduled leave jobs from BullMQ system
   - Prevents orphaned background processes
   - Ensures clean system state after transfers
   - Supports different queue strategies per environment

2. **Attendance Processing Pipeline**:
   - Integrates with attendance approval workflows
   - Triggers downstream processing for analytics and reporting
   - Maintains attendance metrics and performance tracking

### Related Endpoints
- `POST /v1/tong-place-attendances/` - Standard attendance creation
- `DELETE /v1/tong-place-attendances/{tongPlaceUUID}/{attendanceUUID}` - Attendance removal
- `GET /v1/tong-place-attendances/user-attendance-list` - Attendance history tracking

### External System Integrations
- Workforce management systems for transfer notifications
- Payroll systems for organizational change updates
- Compliance reporting systems for transfer audit trails

## 10. Performance Considerations

### Transaction Optimization

1. **Long-Running Transaction Management**:
   - Uses increased timeout settings for complex multi-step transfers
   - Implements proper transaction isolation to prevent deadlocks
   - Monitors transaction duration for performance optimization
   - Provides transaction rollback mechanisms for error recovery

2. **Concurrent Transfer Prevention**:
   - Implements row-level locking to prevent concurrent transfers for same user
   - Uses optimistic locking with version numbers for conflict detection
   - Ensures data consistency during high-concurrency scenarios

### Background Job Optimization

1. **Queue Management Efficiency**:
   - Batch removal of multiple system leave jobs
   - Asynchronous job removal to minimize transaction time
   - Environment-specific job removal strategies
   - Monitors queue health and performance

### Database Performance

1. **Index Strategy**:
   ```sql
   -- Attendance lookup optimization
   CREATE INDEX idx_attendance_user_site_date 
   ON tong_place_attendances(user_uuid, tong_place_uuid, attendance_date_local, deleted_at);
   
   -- Contractor attendance optimization
   CREATE INDEX idx_contractor_attendance_user_contractor_site 
   ON contractor_attendances(user_uuid, contractor_uuid, tong_place_uuid);
   
   -- Partner company attendance optimization
   CREATE INDEX idx_partner_attendance_user_company_site 
   ON partner_company_attendances(user_uuid, partner_company_uuid, tong_place_uuid);
   ```

2. **Query Optimization**:
   - Uses prepared statements for security and performance
   - Implements proper join strategies for multi-table operations
   - Monitors query execution plans for optimization opportunities

## 11. Security & Compliance

### Data Integrity and Security

1. **Transaction Security**:
   - All operations wrapped in database transactions for atomicity
   - Input validation and sanitization for all parameters
   - SQL injection prevention through parameterized queries
   - Proper authorization checks throughout transfer workflow

2. **Audit Trail Management**:
   ```json
   {
     "eventType": "WORKFORCE_AFFILIATION_TRANSFER",
     "timestamp": "2024-01-15T08:30:00.000Z",
     "userUUID": "user-uuid-worker-abcd-1234-efgh-567890123456",
     "initiatedBy": "supervisor-uuid-dcba-4321-hgfe-654321098765",
     "transfer": {
       "fromSite": {
         "tongPlaceUUID": "old-site-uuid-1234-5678-9abc-def012345678",
         "siteName": "Seoul Construction Site Alpha",
         "previousAttendanceRemoved": true
       },
       "toSite": {
         "tongPlaceUUID": "new-site-uuid-abcd-efgh-1234-567890123456",
         "siteName": "Busan Construction Site Beta"
       }
     },
     "organizationalChange": {
       "from": {
         "type": "CONTRACTOR",
         "uuid": "old-contractor-uuid-1234-5678-9abc-def012345678"
       },
       "to": {
         "type": "CONTRACTOR", 
         "uuid": "contractor-uuid-seoul-premier-1234-5678-9abc"
       }
     },
     "systemOperations": {
       "systemLeaveJobsRemoved": 3,
       "attendanceInfoUpdated": true,
       "newAttendanceCreated": true
     },
     "ipAddress": "192.168.1.100",
     "userAgent": "Mozilla/5.0...",
     "transactionId": "txn-abc123-def456-ghi789"
   }
   ```

### Compliance Features

1. **Construction Industry Compliance**:
   - Maintains complete audit trails for worker transfers
   - Ensures compliance with labor mobility regulations
   - Provides data for regulatory reporting requirements
   - Supports multi-jurisdictional compliance tracking

2. **Data Protection and Privacy**:
   - Secure handling of worker personal and organizational data
   - Role-based access control for transfer operations
   - GDPR-compliant data processing for international operations
   - Consent management for worker data transfers

### Workforce Mobility Security

1. **Cross-Site Access Control**:
   - Validates user permissions for both source and destination sites
   - Ensures proper organizational authorization for transfers
   - Maintains security boundaries during cross-organizational transfers
   - Monitors and logs all workforce mobility activities

2. **Emergency Response Integration**:
   - Respects emergency status restrictions across all sites
   - Maintains emergency contact information during transfers
   - Ensures workforce accountability during emergency situations
   - Provides real-time transfer status for emergency coordination

---

**Related Documentation:**
- [Core Attendance Management](../attendance-management/)
- [Contractor Management](../contractor-management/)
- [Partner Company Management](../partner-company-management/)
- [Background Job Processing](../background-jobs/)
- [Emergency Response Systems](../emergency-safety/)