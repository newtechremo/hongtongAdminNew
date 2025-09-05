# Leave Work Processing API

## 1. Endpoint Overview

The leave work processing API handles the completion of daily work attendance cycles for construction site workers. This endpoint manages the departure workflow, including safety confirmations, accident reporting, and comprehensive attendance closure across multiple organizational levels.

**Primary Functions:**
- Process worker departure from construction sites
- Record leave work time with safety confirmations
- Handle accident reporting during departure
- Update attendance statistics across contractor, partner company, and site levels
- Maintain audit trails for work completion cycles

## 2. HTTP Method & URL

```
PATCH /v1/tong-place-attendances/leave-work
```

## 3. Authentication & Authorization

**Authentication Requirements:**
- **Primary Guard:** `JWTUserGuard` - Validates JWT token and extracts user context
- **Health Check:** `HealthStatusCheckGuard` - Ensures system operational status
- **Emergency Protocol:** `EmergencySirenGuard` - Blocks operations during active emergencies

**Authorization Matrix:**
- **User Types:** Authenticated workers with active attendance records
- **Required Permissions:** Must have existing attendance record for the day
- **Self-Service:** Users can only update their own attendance records
- **Site Access:** Must have valid TongPlace access permissions

## 4. Request Parameters

### Request Body Schema

```typescript
interface UpdateTongPlaceLeaveWorkTimeBodyDto {
  leaveWorkTime: Date;                           // Departure timestamp (ISO 8601)
  note: ATTENDANCE_NOTE;                         // Safety confirmation status
  tongPlaceUUID: string;                         // Site identifier (UUID v4)
  tongPlaceAttendanceUUID: string;              // Attendance record identifier
  attendanceAccident?: CreateAttendanceAccidentBodyDto; // Optional accident report
}

interface CreateAttendanceAccidentBodyDto {
  accidentType: string;                          // Type of accident/incident
  description: string;                           // Detailed description
  severity: string;                             // Accident severity level
  injuredPersons?: number;                      // Number of injured persons
  medicalAttentionRequired?: boolean;           // Medical assistance needed
  reportedToAuthorities?: boolean;              // Authority notification status
}

enum ATTENDANCE_NOTE {
  SAFE_COMPLETION = "SAFE_COMPLETION",          // Work completed safely
  INCIDENT_REPORTED = "INCIDENT_REPORTED",      // Incident occurred and reported
  SYSTEM_LOGOUT = "SYSTEM_LOGOUT"               // System-initiated logout
}
```

### Validation Rules

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `leaveWorkTime` | Date | Yes | ISO 8601 format, future time allowed | Actual departure timestamp |
| `note` | enum | Yes | Valid ATTENDANCE_NOTE value | Safety confirmation status |
| `tongPlaceUUID` | string | Yes | UUID v4 format | Construction site identifier |
| `tongPlaceAttendanceUUID` | string | Yes | UUID v4 format | Active attendance record ID |
| `attendanceAccident` | object | No | Valid accident report structure | Incident details if applicable |

### Request Headers

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example - Safe Completion

```http
PATCH /v1/tong-place-attendances/leave-work
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "leaveWorkTime": "2025-01-15T17:30:00.000Z",
  "note": "SAFE_COMPLETION",
  "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
  "tongPlaceAttendanceUUID": "abc12345-def6-7890-ghi1-234567890abc"
}
```

### Request Example - With Accident Report

```http
PATCH /v1/tong-place-attendances/leave-work
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "leaveWorkTime": "2025-01-15T17:30:00.000Z",
  "note": "INCIDENT_REPORTED",
  "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
  "tongPlaceAttendanceUUID": "abc12345-def6-7890-ghi1-234567890abc",
  "attendanceAccident": {
    "accidentType": "MINOR_INJURY",
    "description": "Worker slipped on wet surface, minor ankle sprain",
    "severity": "LOW",
    "injuredPersons": 1,
    "medicalAttentionRequired": true,
    "reportedToAuthorities": false
  }
}
```

### Success Response (200 OK)

```json
{
  "statusCode": 200,
  "message": "Leave work time updated successfully",
  "data": {
    "tongPlaceAttendance": {
      "uuid": "abc12345-def6-7890-ghi1-234567890abc",
      "userUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
      "attendanceTime": "2025-01-15T09:30:00.000Z",
      "leaveWorkTime": "2025-01-15T17:30:00.000Z",
      "totalWorkHours": 8.0,
      "note": "SAFE_COMPLETION",
      "attendanceApproved": true,
      "leaveWorkConfirmed": true
    },
    "contractorAttendance": {
      "uuid": "contractor-attendance-uuid",
      "leaveWorkTime": "2025-01-15T17:30:00.000Z",
      "totalWorkHours": 8.0,
      "updated": true
    },
    "partnerCompanyAttendance": null,
    "attendanceCounts": {
      "dailyCount": 45,
      "completedWorkCycles": 43,
      "safeCompletionRate": 0.956
    },
    "attendanceAccident": {
      "uuid": "accident-report-uuid",
      "accidentType": "MINOR_INJURY",
      "severity": "LOW",
      "reportingComplete": true,
      "followUpRequired": true
    }
  }
}
```

### Error Responses

#### Attendance Record Not Found (404 Not Found)

```json
{
  "statusCode": 404,
  "message": "Not Found Response attendance record not found or already completed",
  "error": "Not Found",
  "details": {
    "tongPlaceAttendanceUUID": "abc12345-def6-7890-ghi1-234567890abc",
    "status": "already_completed",
    "originalLeaveTime": "2025-01-15T16:00:00.000Z"
  }
}
```

#### Invalid Leave Time (400 Bad Request)

```json
{
  "statusCode": 400,
  "message": "Bad Request Response leave work time cannot be before attendance time",
  "error": "Bad Request",
  "details": {
    "attendanceTime": "2025-01-15T09:30:00.000Z",
    "providedLeaveTime": "2025-01-15T08:00:00.000Z",
    "minimumLeaveTime": "2025-01-15T09:30:01.000Z"
  }
}
```

#### Emergency Active (503 Service Unavailable)

```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable due to active emergency",
  "error": "Service Unavailable",
  "emergencyInfo": {
    "emergencyType": "SAFETY_INCIDENT",
    "restrictedOperations": ["leave_work"],
    "estimatedResolution": "2025-01-15T18:00:00.000Z"
  }
}
```

## 6. Business Logic

### Core Workflow

1. **Authentication & Validation**
   - Verify JWT token and extract user UUID
   - Validate request parameters and business rules
   - Check system health and emergency status

2. **Attendance Record Validation**
   - Locate active TongPlaceAttendance record
   - Verify user ownership of attendance record
   - Ensure record hasn't already been completed

3. **Leave Time Processing**
   - Validate leave work time (must be after attendance time)
   - Update TongPlaceAttendance with departure information
   - Calculate total work hours and productivity metrics

4. **Cross-Resource Updates**
   - Update ContractorAttendance if user affiliated with contractor
   - Update PartnerCompanyAttendance if user affiliated with partner company
   - Maintain data consistency across all attendance tables

5. **Statistical Updates**
   - Update attendance count statistics
   - Calculate completion rates and safety metrics
   - Update daily and cumulative attendance summaries

6. **Accident Processing**
   - Create AttendanceAccident record if incident reported
   - Trigger safety notification workflows
   - Initiate follow-up procedures for incidents

### Business Rules

- **Time Validation:** Leave work time must be after attendance time
- **Record Uniqueness:** One leave work entry per attendance record
- **Safety Confirmation:** Mandatory safety status confirmation
- **Accident Reporting:** Optional but detailed when incidents occur
- **Cross-Resource Sync:** Attendance updates synchronized across all related entities

### Data Integrity

- **Transaction Safety:** All updates within single database transaction
- **Rollback Strategy:** Complete rollback on any operation failure
- **Audit Trail:** Comprehensive logging of all leave work operations
- **Consistency Checks:** Validation of related record states

## 7. Error Handling

### HTTP Status Codes

| Code | Scenario | Description |
|------|----------|-------------|
| 200 | Success | Leave work time updated successfully |
| 400 | Bad Request | Invalid parameters, time validation failure |
| 401 | Unauthorized | Invalid or missing JWT token |
| 403 | Forbidden | Insufficient permissions, emergency restriction |
| 404 | Not Found | Attendance record not found or completed |
| 422 | Unprocessable Entity | Business rule violation |
| 500 | Internal Error | Database or system error |
| 503 | Service Unavailable | Emergency siren active, system maintenance |

### Validation Errors

- **Time Constraints:** Leave time before attendance time
- **Record State:** Attendance already completed
- **Permission Denied:** User attempting to modify others' records
- **Missing Data:** Required fields not provided

### Error Recovery

- **Data Corruption:** Automatic data integrity checks and recovery
- **Network Issues:** Retry logic with exponential backoff
- **Emergency Situations:** Graceful degradation and status communication
- **Audit Failures:** Secondary logging mechanisms

## 8. Database Operations

### Primary Update Operations

1. **TongPlaceAttendance Update**
   ```sql
   UPDATE tong_place_attendance 
   SET leaveWorkTime = ?,
       leaveWorkTimeLocal = ?,
       note = ?,
       totalWorkHours = TIMESTAMPDIFF(HOUR, attendanceTime, leaveWorkTime),
       leaveWorkConfirmed = true,
       updatedAt = NOW()
   WHERE uuid = ? AND userUUID = ?
   ```

2. **ContractorAttendance Update** (if applicable)
   ```sql
   UPDATE contractor_attendance 
   SET leaveWorkTime = ?,
       leaveWorkTimeLocal = ?,
       note = ?,
       totalWorkHours = TIMESTAMPDIFF(HOUR, attendanceTime, leaveWorkTime),
       updatedAt = NOW()
   WHERE contractorUUID = ? AND userUUID = ? AND DATE(attendanceTime) = CURDATE()
   ```

3. **AttendanceCount Statistics**
   ```sql
   UPDATE attendance_counts 
   SET completedCount = completedCount + 1,
       totalWorkHours = totalWorkHours + ?,
       safeCompletionCount = safeCompletionCount + CASE WHEN note = 'SAFE_COMPLETION' THEN 1 ELSE 0 END,
       lastUpdateTime = NOW()
   WHERE tongPlaceUUID = ? AND targetDate = DATE(?)
   ```

4. **AttendanceAccident Creation** (if incident reported)
   ```sql
   INSERT INTO attendance_accident (
     uuid, tongPlaceAttendanceUUID, accidentType, description,
     severity, injuredPersons, medicalAttentionRequired,
     reportedToAuthorities, reportedAt, createdAt
   ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
   ```

### Transaction Management

- **Isolation Level:** Serializable for critical attendance updates
- **Deadlock Prevention:** Ordered resource acquisition
- **Timeout Configuration:** 45-second timeout for complex multi-table operations
- **Retry Logic:** Automatic retry for transient failures

## 9. Integration Points

### Internal Service Dependencies

- **TongPlaceAttendancesService:** Core attendance record management
- **ContractorAttendancesService:** Contractor-specific attendance updates
- **PartnerCompanyAttendancesService:** Partner company attendance synchronization
- **AttendanceCountsService:** Statistical calculation and updates
- **AttendanceAccidentsService:** Incident reporting and management

### External Service Integrations

- **FCM (Firebase Cloud Messaging):** Departure confirmation notifications
- **Emergency Response System:** Automatic incident escalation
- **Safety Management System:** Integration with safety compliance tracking
- **HR Management System:** Work hour calculations for payroll integration

### Webhook Events

- **Leave Work Completion:** Real-time notifications to management dashboards
- **Safety Incident Alerts:** Immediate notifications for reported accidents
- **Productivity Updates:** Statistical updates for performance monitoring
- **Compliance Reporting:** Automated reports for regulatory compliance

## 10. Performance Considerations

### Caching Strategy

- **User Context Cache:** JWT payload cached for request duration
- **Attendance Record Cache:** Active attendance records cached for 15 minutes
- **Count Statistics Cache:** Daily statistics cached for 5 minutes

### Database Optimization

- **Index Strategy:**
  - Composite index on `(userUUID, tongPlaceUUID, attendanceTime)`
  - Index on `tongPlaceAttendanceUUID` for direct record access
  - Partial index on incomplete attendance records

- **Query Performance:**
  - Use covering indexes for common query patterns
  - Optimize JOIN operations across attendance tables
  - Implement query result caching for statistical operations

### Concurrent Processing

- **Row-Level Locking:** Prevent concurrent modifications of same attendance record
- **Batch Processing:** Efficient handling of multiple leave work operations
- **Queue Management:** Background processing for non-critical updates

### Monitoring Metrics

- **Response Time:** Target < 300ms for 95th percentile
- **Throughput:** Support 500+ concurrent leave work operations
- **Data Consistency:** 100% cross-table synchronization accuracy
- **Error Rate:** < 0.1% error rate for valid operations

## 11. Security & Compliance

### Data Protection

- **Work Hour Privacy:** Secure storage of sensitive work time data
- **Incident Confidentiality:** Encrypted storage of accident reports
- **Audit Compliance:** Complete audit trail for all attendance modifications
- **Data Retention:** Compliance with labor law record keeping requirements

### Security Measures

- **Authorization Validation:** Multi-layer permission checking
- **Input Sanitization:** Comprehensive validation of all input parameters
- **Concurrent Access Control:** Prevention of race conditions in attendance updates
- **Emergency Security:** Elevated security protocols during incident reporting

### Compliance Requirements

- **Labor Law Compliance:** Accurate work hour recording for legal requirements
- **Safety Regulations:** Comprehensive incident reporting and tracking
- **Audit Standards:** SOX-compliant audit trails for attendance and safety data
- **Data Privacy:** GDPR/local privacy law compliance for personal work data

### Business Continuity

- **Fault Tolerance:** Graceful handling of partial system failures
- **Data Recovery:** Point-in-time recovery for critical attendance data
- **Alternative Workflows:** Manual override procedures for system outages
- **Incident Escalation:** Automated escalation for critical safety incidents

### Risk Management

- **Data Integrity Monitoring:** Real-time validation of cross-table consistency
- **Security Incident Response:** Immediate lockdown procedures for security breaches
- **Compliance Monitoring:** Continuous monitoring of regulatory compliance
- **Business Impact Assessment:** Regular evaluation of attendance system criticality

---

**API Version:** v1  
**Last Updated:** 2025-01-15  
**Responsible Team:** Attendance Management Team  
**Support Contact:** api-support@hyeonjangtong.com