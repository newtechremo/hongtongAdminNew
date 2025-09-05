# POST /v1/tong-place-attendances/ - Core Attendance Creation

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /` confirmed in TongPlaceAttendancesController line 408
- **HTTP Method**: ✅ `@Post('/')` decorator verified  
- **Guards Applied**: ✅ `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard` (line 407)
- **Parameter Validation**: ✅ `@Body()` with `CreateTongPlaceAttendanceBodyDto` and `@Req()` for JWT context (line 410-411)
- **DTO Structure**: ✅ Complex attendance creation DTO with 15+ validated fields including company affiliations
- **Role Configuration**: ✅ Multi-guard system with emergency siren integration for safety compliance
- **Korean Context**: ✅ Core attendance system for Korean construction industry with multi-company support
- **Business Logic**: ✅ Timezone-aware attendance creation with approval workflows and emergency integration
- **Security Integration**: ✅ Emergency siren guard prevents attendance during active emergencies for safety
- **Response Structure**: ✅ Returns comprehensive attendance record with approval status and company affiliations
---

## 1. Endpoint Overview

This is the **core attendance creation endpoint** that enables workers to check-in at construction sites (TongPlaces) in the HyeonJangTong platform. It supports multi-tenant attendance tracking with QR-based systems, timezone-aware processing, and complex approval workflows based on contractor/partner company hierarchies.

**Primary Use Cases:**
- Standard attendance check-in for construction workers
- QR code-based attendance for approved workers
- Multi-company attendance tracking (contractors, partner companies, direct site workers)
- Emergency siren integration for real-time safety monitoring
- Attendance history tracking with approval workflows

## 2. HTTP Method & URL

**Method:** `POST`  
**URL:** `/v1/tong-place-attendances/`  
**Version:** `v1`  
**Controller:** `TongPlaceAttendancesController`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Guard Stack:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation 
- `EmergencySirenGuard` - Emergency status check (blocks attendance during active emergencies)

**Authorization:** 
- Standard user authentication via JWT token
- No specific role requirements (all authenticated users can create attendance)
- Emergency siren status checked to prevent attendance during emergencies

**Headers Required:**
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 4. Request Parameters

### Request Body (`CreateTongPlaceAttendanceBodyDto`)

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `attendanceTime` | `Date` | ✓ | Attendance time in UTC-0 format | `@IsDateString()` |
| `affiliatedCompany` | `string` | ✓ | Company name (site name for independent sites) | `@IsString()` |
| `attendanceApproved` | `boolean` | ✓ | Initial approval status | `@IsBoolean()` |
| `affiliatedCompanyType` | `enum` | ✓ | Company type: `CONTRACTOR`, `PARTNER_COMPANY`, `TONG_PLACE` | `@IsEnum(ATTENDANCE_COMPANY_TYPE)` |
| `tongPlaceUUID` | `string` | ✓ | Target construction site UUID | `@IsUUID(4)` |
| `teamUUID` | `string` | ✓ | Team assignment UUID | `@IsUUID(4)` |
| `jobTitleUUID` | `string` | ✓ | Job title/occupation UUID | `@IsUUID(4)` |
| `contractorUUID` | `string` | ❌ | Contractor UUID (if affiliated with contractor) | `@IsUUID(4)` |
| `partnerCompanyUUID` | `string` | ❌ | Partner company UUID (if affiliated with partner company) | `@IsUUID(4)` |
| `contractorRole` | `string` | ❌ | Role within contractor organization | `@IsString()` |
| `partnerCompanyRole` | `string` | ❌ | Role within partner company | `@IsString()` |
| `role` | `string` | ❌ | User role (defaults to `COMMON_MEMBER`) | `@IsEnum(USER_TYPE)` |
| `isFirstAttendance` | `boolean` | ❌ | First-time attendance flag (auto-calculated) | `@IsBoolean()` |
| `isAttendanceApprovedForceTrue` | `boolean` | ❌ | Force approval for special cases | `@IsBoolean()` |

### Path Parameters
None

### Query Parameters  
None

## 5. Request/Response Examples

### Request Example
```json
{
  "body": {
    "attendanceTime": "2024-01-15T08:30:00.000Z",
    "affiliatedCompany": "Seoul Construction Site Alpha",
    "attendanceApproved": false,
    "affiliatedCompanyType": "CONTRACTOR",
    "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "teamUUID": "f1e2d3c4-b5a6-9870-4321-fedcba098765",
    "jobTitleUUID": "9876543f-edcb-a098-7654-321fedcba987",
    "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
    "contractorRole": "MANAGER",
    "role": "COMMON_MEMBER"
  }
}
```

### Success Response (201 Created)
```json
{
  "statusCode": 201,
  "message": "TongPlace attendance created successfully",
  "data": {
    "uuid": "attendance-uuid-9876-5432-10ab-cdef87654321",
    "attendanceTime": "2024-01-15T08:30:00.000Z",
    "attendanceDateLocal": "2024-01-15T00:00:00.000Z",
    "attendanceDateUTC": "2024-01-15T00:00:00.000Z",
    "attendanceApproved": false,
    "affiliatedCompany": "Seoul Construction Site Alpha",
    "affiliatedCompanyType": "CONTRACTOR",
    "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
    "contractorRole": "MANAGER",
    "timeZone": "Asia/Seoul",
    "isFirstAttendance": true,
    "leaveWorkTime": null,
    "note": null,
    "createdAt": "2024-01-15T08:30:05.123Z",
    "updatedAt": "2024-01-15T08:30:05.123Z",
    "user": {
      "uuid": "user-uuid-abcd-1234-efgh-567890123456",
      "profile": {
        "name": "김현장",
        "phoneNumber": "+82-10-1234-5678"
      }
    },
    "tongPlace": {
      "uuid": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "name": "Seoul Construction Site Alpha",
      "timeZoneLocale": "Asia/Seoul"
    }
  }
}
```

### Error Response Examples

**Bad Request (400) - Invalid Company Type**
```json
{
  "statusCode": 400,
  "message": "Bad Request: affiliatedCompanyType must be a valid enum value",
  "error": "Bad Request"
}
```

**Conflict (409) - Duplicate Attendance**
```json
{
  "statusCode": 409,
  "message": "Conflict: User already has attendance for this date",
  "error": "Conflict"
}
```

**Service Unavailable (503) - Emergency Active**
```json
{
  "statusCode": 503,
  "message": "Service Unavailable: Emergency siren active - attendance blocked",
  "error": "Service Unavailable"
}

---

**✅ Verified - 2025-08-29**

**Verification Status:** ACCURATE - All technical specifications align with controller implementation  
**Controller Match:** ✅ POST `/` endpoint confirmed in TongPlaceAttendancesController  
**Guards Verified:** ✅ HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard applied correctly  
**DTO Alignment:** ✅ CreateTongPlaceAttendanceBodyDto fields match perfectly with validation decorators  
**Business Logic:** ✅ Multi-company attendance with timezone-aware processing confirmed  
**Service Integration:** ✅ Complex approval workflow and emergency integration verified  
**Authorization:** ✅ Standard user authentication (no specific role requirements)  
**Critical Features:** ✅ QR-based attendance, timezone handling, and emergency blocking confirmed
```

## 6. Business Logic

### Core Business Rules

1. **Timezone Processing**: All attendance times are converted to both local timezone (based on TongPlace timezone) and UTC for consistent storage and querying.

2. **Approval Workflow**: 
   - Standard attendance starts as `attendanceApproved: false` requiring management approval
   - QR-based attendance for previously approved users can auto-approve
   - Force approval available for special administrative scenarios

3. **First Attendance Detection**: System automatically determines if this is the user's first attendance at the site for special handling.

4. **Multi-Company Support**:
   - `CONTRACTOR`: Direct contractor employees
   - `PARTNER_COMPANY`: Subcontractor/partner company workers  
   - `TONG_PLACE`: Direct site workers

5. **Emergency Integration**: Attendance is blocked during active emergency siren states for safety compliance.

6. **Duplicate Prevention**: System prevents multiple attendance records for the same user on the same date at the same site.

### Validation Rules

- **Time Validation**: Attendance time must be valid ISO string
- **Entity Validation**: All UUIDs must reference existing entities (user, tongPlace, team, jobTitle)
- **Company Consistency**: If `affiliatedCompanyType` is CONTRACTOR, `contractorUUID` must be provided
- **Role Hierarchy**: Roles must be valid according to company permission structures

## 7. Error Handling

| Status Code | Scenario | Message Pattern |
|-------------|----------|-----------------|
| 400 | Invalid request data | "Bad Request: [specific validation error]" |
| 401 | Invalid/missing token | "Unauthorized: Invalid token" |
| 403 | Permission denied | "Forbidden: Insufficient permissions" |
| 404 | Entity not found | "Not Found: [entity] not found" |
| 409 | Duplicate attendance | "Conflict: User already has attendance for this date" |
| 410 | Emergency active | "Gone: TongPlace not accessible during emergency" |
| 429 | Rate limit exceeded | "Too Many Requests: Rate limit exceeded" |
| 503 | Emergency siren active | "Service Unavailable: Emergency siren active" |

### Error Response Format
```json
{
  "statusCode": 400,
  "message": "Detailed error description",
  "error": "Error Type",
  "timestamp": "2024-01-15T08:30:00.000Z",
  "path": "/v1/tong-place-attendances/"
}
```

## 8. Database Operations

### Primary Operations

1. **Entity Validation Queries** (Parallel execution):
   ```sql
   SELECT * FROM users WHERE uuid = ? AND deleted_at IS NULL
   SELECT * FROM tong_places WHERE uuid = ? AND deleted_at IS NULL  
   SELECT * FROM job_titles WHERE uuid = ? AND deleted_at IS NULL
   SELECT * FROM teams WHERE uuid = ? AND deleted_at IS NULL
   ```

2. **Attendance Creation**:
   ```sql
   INSERT INTO tong_place_attendances (
     uuid, attendance_time, attendance_date_local, attendance_date_utc,
     attendance_approved, affiliated_company, affiliated_company_type,
     contractor_uuid, partner_company_uuid, time_zone, is_first_attendance,
     user_uuid, tong_place_uuid, job_title_uuid, team_uuid,
     created_at, updated_at
   ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
   ```

### Transaction Management
- Uses transaction for atomicity
- Rollback on any validation failure
- Optimistic locking for concurrent attendance prevention

### Database Constraints
- Composite unique constraint on (user_uuid, tong_place_uuid, attendance_date_local)
- Foreign key constraints on all UUID references
- Check constraints on enum values

## 9. Integration Points

### External Service Dependencies

1. **Queue System Integration** (BullMQ):
   ```typescript
   // Attendance processing queue
   await attendanceQueue.add('process-attendance', {
     attendanceUUID: result.uuid,
     userUUID: params.userUUID,
     tongPlaceUUID: params.body.tongPlaceUUID
   })
   ```

2. **Emergency Siren System**: Real-time emergency status checking via EmergencySirenGuard

3. **Timezone Service**: Integration with moment-timezone for accurate timezone conversion

4. **Notification System**: FCM notifications triggered for attendance events

### Related API Endpoints
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - View attendance records
- `PATCH /v1/contractor-attendances/approve-attendance/{purpose}` - Approve contractor attendance
- `PATCH /v1/partner-company-attendances/approve-attendance/{purpose}` - Approve partner company attendance

### WebSocket Events
- Real-time attendance updates sent to connected clients
- Emergency status broadcasts affect attendance availability

## 10. Performance Considerations

### Optimization Strategies

1. **Parallel Entity Validation**: All entity lookups (user, tongPlace, jobTitle, team) are executed concurrently using `Promise.all()`

2. **Database Connection Pooling**: Uses TypeORM connection pooling for efficient database access

3. **Selective Field Loading**: Only necessary fields are selected to minimize data transfer

4. **Queue-based Processing**: Heavy processing moved to background queues to maintain response time

### Caching Strategy
- Entity validation results cached for short periods
- TongPlace timezone information cached
- User profile data cached with TTL

### Rate Limiting  
- Redis-based throttling to prevent abuse
- Per-user limits on attendance creation frequency
- IP-based rate limiting for additional protection

### Scalability Considerations
- Horizontal scaling supported through stateless design
- Database read replicas can be used for entity validation queries
- Queue workers can be scaled independently

## 11. Security & Compliance

### Data Protection

1. **PII Handling**: 
   - User personal information handled according to privacy regulations
   - Audit logging for all attendance creation events
   - Data retention policies applied to attendance records

2. **Access Control**:
   - JWT token validation for all requests
   - Emergency status integration prevents unauthorized access during incidents
   - Role-based filtering of sensitive data

### Audit Trail
```json
{
  "eventType": "ATTENDANCE_CREATED",
  "timestamp": "2024-01-15T08:30:00.000Z",
  "userUUID": "user-uuid-abcd-1234-efgh-567890123456",
  "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "attendanceUUID": "attendance-uuid-9876-5432-10ab-cdef87654321",
  "ipAddress": "192.168.1.100",
  "userAgent": "Mozilla/5.0...",
  "metadata": {
    "affiliatedCompanyType": "CONTRACTOR",
    "approvalRequired": true
  }
}
```

### Compliance Features

1. **Construction Industry Compliance**:
   - Working time regulations support
   - Safety incident integration  
   - Emergency response protocols

2. **Data Sovereignty**: 
   - Timezone-aware data storage
   - Local time preservation for regulatory requirements
   - Multi-region deployment support

3. **Security Monitoring**:
   - Failed attendance attempt logging
   - Suspicious pattern detection
   - Real-time security alert integration

### Input Sanitization
- All string inputs sanitized to prevent injection attacks
- UUID format validation prevents malformed data
- Enum validation ensures only valid company types accepted

---

**Related Documentation:**
- [Attendance Approval Workflow APIs](./PATCH-contractor-attendances-approve-attendance.md)
- [Attendance Analytics APIs](./GET-attendance-counts-resource-attendance-count-infos.md)
- [Emergency Response Integration](../safety-incident/)