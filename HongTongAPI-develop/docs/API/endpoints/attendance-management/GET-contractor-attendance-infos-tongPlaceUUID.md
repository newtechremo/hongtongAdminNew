# Contractor Attendance Detail Tracking API

## 1. Endpoint Overview

The contractor attendance detail tracking API provides comprehensive individual worker attendance records and detailed tracking information for contractors within specific construction sites. This endpoint delivers granular attendance data, individual worker performance metrics, and detailed attendance history to support workforce monitoring and management.

**Primary Functions:**
- Retrieve detailed individual attendance records for contractor workers
- Provide comprehensive worker-level attendance tracking and history
- Support detailed workforce monitoring and performance evaluation
- Enable individual worker attendance pattern analysis
- Deliver detailed audit trails for attendance compliance

## 2. HTTP Method & URL

```
GET /v1/contractor-attendance-infos/{tongPlaceUUID}
```

## 3. Authentication & Authorization

**Authentication Requirements:**
- **Primary Guard:** `JWTUserGuard` - Validates JWT token and user authentication
- **Health Check:** `HealthStatusCheckGuard` - Ensures system operational status
- **Emergency Protocol:** `EmergencySirenGuard` - Respects emergency access restrictions
- **Role Validation:** `RoleGuard` - Enforces hierarchical access control

**Authorization Matrix:**
| Entity Level | Required Roles | Hierarchy Strength | Access Scope |
|-------------|----------------|-------------------|--------------|
| **Contractor** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 0 (Direct) | Full contractor worker data |
| **PartnerCompany** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 1 (Parent) | Access through partnership |
| **TongPlace** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 2 (Site Owner) | Site-level access control |

**Access Control Logic:**
- **Contractor Access:** Direct access to own organization's worker attendance details
- **Partner Access:** Access to contractor worker data within shared projects
- **Site Access:** TongPlace administrators can access all contractor worker data on their sites
- **Privacy Protection:** Individual worker details filtered based on access permissions

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | Yes | Construction site unique identifier |

### Query Parameters

```typescript
interface GetAttendanceInfoDefaultQueryDto {
  contractorUUID: string;             // Required: Contractor organization UUID
  startDate: Date;                    // Period start date (ISO 8601)
  endDate: Date;                      // Period end date (ISO 8601)
  page?: number;                      // Page number for pagination
  limit?: number;                     // Items per page (max 100)
  sortBy?: string;                    // Sort field (attendanceTime, userName, etc.)
  sortOrder?: 'ASC' | 'DESC';        // Sort direction
  filterByDepartment?: string;        // Filter by job title/department
  filterByTeam?: string;              // Filter by team assignment
  includeIncomplete?: boolean;        // Include incomplete attendance records
  searchKeyword?: string;             // Search in worker names
}
```

### Query Parameter Validation

| Field | Type | Required | Default | Validation | Description |
|-------|------|----------|---------|------------|-------------|
| `contractorUUID` | string | Yes | - | UUID v4 format | Contractor organization identifier |
| `startDate` | Date | Yes | - | ISO 8601, ≤ endDate | Period start timestamp |
| `endDate` | Date | Yes | - | ISO 8601, ≥ startDate | Period end timestamp |
| `page` | number | No | 1 | ≥ 1 | Pagination page number |
| `limit` | number | No | 20 | 1-100 | Items per page limit |
| `sortBy` | string | No | attendanceTime | Valid field name | Sort field specification |
| `sortOrder` | enum | No | DESC | ASC/DESC | Sort direction |
| `filterByDepartment` | string | No | - | Valid job title UUID | Department filter |
| `filterByTeam` | string | No | - | Valid team UUID | Team filter |
| `includeIncomplete` | boolean | No | false | boolean | Include incomplete records |
| `searchKeyword` | string | No | - | 2-50 characters | Worker name search |

### Request Headers

```
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## 5. Request/Response Examples

### Request Example

```http
GET /v1/contractor-attendance-infos/987fcdeb-51d2-4567-8901-fedcba987654?contractorUUID=contractor-123e4567-e89b-12d3-a456-426614174000&startDate=2025-01-01T00:00:00.000Z&endDate=2025-01-15T23:59:59.999Z&page=1&limit=20&sortBy=attendanceTime&sortOrder=DESC&includeIncomplete=false
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
```

### Success Response (200 OK)

```json
{
  "statusCode": 200,
  "message": "Contractor attendance details retrieved successfully",
  "data": {
    "contractorAttendanceInfo": [
      {
        "attendanceRecord": {
          "uuid": "attendance-abc123-def456-ghi789",
          "userUUID": "user-123e4567-e89b-12d3-a456-426614174000",
          "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
          "contractorUUID": "contractor-123e4567-e89b-12d3-a456-426614174000",
          "attendanceTime": "2025-01-15T09:30:00.000Z",
          "attendanceTimeLocal": "2025-01-15T18:30:00.000Z",
          "leaveWorkTime": "2025-01-15T17:30:00.000Z",
          "leaveWorkTimeLocal": "2025-01-16T02:30:00.000Z",
          "totalWorkHours": 8.0,
          "attendanceApproved": true,
          "isFirstAttendance": false,
          "note": "SAFE_COMPLETION",
          "attendanceMethod": "QR_SCAN"
        },
        "workerInfo": {
          "userUUID": "user-123e4567-e89b-12d3-a456-426614174000",
          "employeeId": "EMP-2024-0456",
          "name": "김철수",
          "phoneNumber": "+82-10-1234-5678",
          "email": "kim.chulsoo@abcconstruction.com",
          "profileImage": "https://s3.amazonaws.com/profiles/kim-chulsoo.jpg",
          "age": 35,
          "gender": "MALE",
          "nationality": "KOR"
        },
        "jobAssignment": {
          "teamUUID": "team-456def-789ghi-012jkl",
          "teamName": "건설팀 A조",
          "jobTitleUUID": "job-789abc-012def-345ghi",
          "jobTitleName": "건설 작업자",
          "department": "건설부",
          "role": "COMMON_MEMBER",
          "contractorRole": "WORKER",
          "seniority": "EXPERIENCED"
        },
        "attendanceStats": {
          "attendanceCount": 45,
          "monthlyAttendanceCount": 12,
          "consecutiveDays": 5,
          "averageWorkHours": 8.2,
          "totalOvertimeHours": 23.5,
          "onTimeRate": 0.912,
          "completionRate": 0.956,
          "safetyIncidents": 0
        },
        "complianceInfo": {
          "safetyTrainingCompleted": true,
          "safetyTrainingExpiry": "2025-06-15T00:00:00.000Z",
          "medicalCheckupCompleted": true,
          "medicalCheckupExpiry": "2025-12-15T00:00:00.000Z",
          "certificationStatus": "VALID",
          "complianceScore": 95.2
        },
        "locationInfo": {
          "checkInLocation": {
            "latitude": 37.5665,
            "longitude": 126.9780,
            "accuracy": 5.2,
            "address": "서울특별시 중구 명동2가"
          },
          "workZone": "Zone A - Main Construction Area",
          "proximityToSite": "ON_SITE"
        }
      },
      {
        "attendanceRecord": {
          "uuid": "attendance-def456-ghi789-jkl012",
          "userUUID": "user-456def-789ghi-012jkl-345mno",
          "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
          "contractorUUID": "contractor-123e4567-e89b-12d3-a456-426614174000",
          "attendanceTime": "2025-01-15T09:25:00.000Z",
          "attendanceTimeLocal": "2025-01-15T18:25:00.000Z",
          "leaveWorkTime": "2025-01-15T17:35:00.000Z",
          "leaveWorkTimeLocal": "2025-01-16T02:35:00.000Z",
          "totalWorkHours": 8.17,
          "attendanceApproved": true,
          "isFirstAttendance": false,
          "note": "SAFE_COMPLETION",
          "attendanceMethod": "MANUAL_ENTRY"
        },
        "workerInfo": {
          "userUUID": "user-456def-789ghi-012jkl-345mno",
          "employeeId": "EMP-2024-0789",
          "name": "이영희",
          "phoneNumber": "+82-10-2345-6789",
          "email": "lee.younghee@abcconstruction.com",
          "profileImage": "https://s3.amazonaws.com/profiles/lee-younghee.jpg",
          "age": 28,
          "gender": "FEMALE",
          "nationality": "KOR"
        },
        "jobAssignment": {
          "teamUUID": "team-789ghi-012jkl-345mno",
          "teamName": "전기팀 B조",
          "jobTitleUUID": "job-012def-345ghi-678jkl",
          "jobTitleName": "전기 기술자",
          "department": "전기부",
          "role": "COMMON_MEMBER",
          "contractorRole": "TECHNICIAN",
          "seniority": "JUNIOR"
        },
        "attendanceStats": {
          "attendanceCount": 38,
          "monthlyAttendanceCount": 10,
          "consecutiveDays": 8,
          "averageWorkHours": 8.1,
          "totalOvertimeHours": 12.3,
          "onTimeRate": 0.947,
          "completionRate": 0.973,
          "safetyIncidents": 0
        },
        "complianceInfo": {
          "safetyTrainingCompleted": true,
          "safetyTrainingExpiry": "2025-08-20T00:00:00.000Z",
          "medicalCheckupCompleted": true,
          "medicalCheckupExpiry": "2025-11-30T00:00:00.000Z",
          "certificationStatus": "VALID",
          "complianceScore": 98.1
        },
        "locationInfo": {
          "checkInLocation": {
            "latitude": 37.5668,
            "longitude": 126.9783,
            "accuracy": 3.8,
            "address": "서울특별시 중구 명동2가"
          },
          "workZone": "Zone B - Electrical Installation Area",
          "proximityToSite": "ON_SITE"
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 15,
      "totalItems": 289,
      "itemsPerPage": 20,
      "hasNextPage": true,
      "hasPreviousPage": false
    },
    "summary": {
      "periodSummary": {
        "totalWorkers": 145,
        "activeWorkersInPeriod": 142,
        "totalAttendanceRecords": 289,
        "completedShifts": 276,
        "incompleteShifts": 13,
        "averageWorkersPerDay": 93.2
      },
      "performanceMetrics": {
        "overallAttendanceRate": 0.924,
        "overallCompletionRate": 0.955,
        "overallOnTimeRate": 0.889,
        "averageWorkHours": 8.15,
        "totalOvertimeHours": 234.7
      },
      "complianceMetrics": {
        "safetyTrainingCompliance": 0.986,
        "medicalCheckupCompliance": 0.993,
        "certificationCompliance": 0.979,
        "overallComplianceScore": 94.6
      }
    },
    "filters": {
      "appliedFilters": {
        "contractorUUID": "contractor-123e4567-e89b-12d3-a456-426614174000",
        "dateRange": {
          "startDate": "2025-01-01T00:00:00.000Z",
          "endDate": "2025-01-15T23:59:59.999Z"
        },
        "includeIncomplete": false,
        "sortBy": "attendanceTime",
        "sortOrder": "DESC"
      },
      "availableFilters": {
        "departments": [
          { "uuid": "dept-001", "name": "건설부", "workerCount": 89 },
          { "uuid": "dept-002", "name": "전기부", "workerCount": 32 },
          { "uuid": "dept-003", "name": "배관부", "workerCount": 24 }
        ],
        "teams": [
          { "uuid": "team-001", "name": "건설팀 A조", "workerCount": 25 },
          { "uuid": "team-002", "name": "건설팀 B조", "workerCount": 28 },
          { "uuid": "team-003", "name": "전기팀 A조", "workerCount": 16 }
        ]
      }
    }
  }
}
```

### Error Responses

#### Missing Contractor UUID (400 Bad Request)

```json
{
  "statusCode": 400,
  "message": "Bad Request Response contractor attendance info need contractorUUID.",
  "error": "Bad Request",
  "details": {
    "missingParameter": "contractorUUID",
    "parameterType": "query",
    "requiredFormat": "UUID v4"
  }
}
```

#### Unauthorized Access (403 Forbidden)

```json
{
  "statusCode": 403,
  "message": "Forbidden Response insufficient permissions to access contractor attendance details",
  "error": "Forbidden",
  "details": {
    "requiredRole": "MANAGER",
    "userRole": "VIEWER",
    "accessLevel": "contractor_details",
    "hierarchyLevel": "PartnerCompany"
  }
}
```

#### TongPlace Not Found (404 Not Found)

```json
{
  "statusCode": 404,
  "message": "Not Found Response TongPlace not found or not accessible",
  "error": "Not Found",
  "details": {
    "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
    "accessStatus": "not_found",
    "possibleCause": "site_deactivated_or_deleted"
  }
}
```

## 6. Business Logic

### Core Workflow

1. **Parameter Validation**
   - Validate required contractorUUID parameter
   - Verify date range and pagination parameters
   - Check filter parameters for valid formats

2. **Authorization Check**
   - Verify user permissions for TongPlace access
   - Validate contractor data access rights
   - Apply hierarchical permission filtering

3. **Data Retrieval**
   - Query TongPlaceAttendanceInfos with contractor filter
   - Apply date range, pagination, and search filters
   - Retrieve related user, team, and job title information

4. **Attendance Count Calculation**
   - Calculate individual worker attendance counts
   - Compute performance metrics and statistics
   - Filter workers with zero attendance if specified

5. **Data Enrichment**
   - Add compliance information for each worker
   - Include location and proximity data
   - Calculate derived metrics and scores

### Data Processing Rules

- **Attendance Filtering:** Only workers with attendance count > 0 included unless specified
- **Privacy Protection:** Sensitive personal data filtered based on user permissions
- **Timezone Handling:** All times converted to appropriate timezone for display
- **Performance Calculation:** Real-time calculation of worker performance metrics

### Business Rules

- **Contractor Association:** Must specify valid contractorUUID for filtering
- **Data Access:** Users can only access data within their permission scope
- **Real-time Updates:** Data reflects attendance records up to last system sync
- **Compliance Tracking:** Include current compliance status for all workers

## 7. Error Handling

### HTTP Status Codes

| Code | Scenario | Description |
|------|----------|-------------|
| 200 | Success | Attendance detail data retrieved successfully |
| 400 | Bad Request | Missing contractorUUID, invalid parameters |
| 401 | Unauthorized | Invalid or missing JWT token |
| 403 | Forbidden | Insufficient permissions for detailed attendance data |
| 404 | Not Found | TongPlace or contractor not found |
| 422 | Unprocessable Entity | Business rule violations |
| 500 | Internal Error | Database or system error |
| 503 | Service Unavailable | Attendance service temporarily unavailable |

### Validation Errors

- **Missing Parameters:** Required contractorUUID not provided
- **Invalid Date Range:** Start date after end date, or excessive range
- **Permission Denied:** User lacks access to contractor detail data
- **Pagination Limits:** Page size exceeds maximum allowed

### Error Recovery

- **Parameter Defaults:** Apply sensible defaults for optional parameters
- **Permission Fallback:** Provide limited data based on available permissions
- **Graceful Degradation:** Return available data even with partial failures
- **Retry Logic:** Automatic retry for transient database issues

## 8. Database Operations

### Primary Query Operations

1. **TongPlace Attendance Info Retrieval**
   ```sql
   SELECT 
     tpa.uuid, tpa.userUUID, tpa.attendanceTime, tpa.attendanceTimeLocal,
     tpa.leaveWorkTime, tpa.leaveWorkTimeLocal, tpa.attendanceApproved,
     tpa.isFirstAttendance, tpa.note, tpa.affiliatedCompany,
     u.employeeId, u.name, u.phoneNumber, u.email, u.profileImage,
     u.age, u.gender, u.nationality,
     t.uuid as teamUUID, t.name as teamName,
     jt.uuid as jobTitleUUID, jt.name as jobTitleName,
     jt.department, tpa.role, tpa.contractorRole
   FROM tong_place_attendance tpa
   JOIN users u ON tpa.userUUID = u.uuid
   JOIN team t ON tpa.teamUUID = t.uuid
   JOIN job_title jt ON tpa.jobTitleUUID = jt.uuid
   WHERE tpa.tongPlaceUUID = ?
     AND tpa.contractorUUID = ?
     AND tpa.attendanceTimeLocal BETWEEN ? AND ?
     AND u.deletedAt IS NULL
   ORDER BY tpa.attendanceTimeLocal DESC
   LIMIT ? OFFSET ?
   ```

2. **Attendance Count Calculation**
   ```sql
   SELECT 
     userUUID,
     COUNT(*) as total_attendance_count
   FROM tong_place_attendance
   WHERE userUUID IN (?)
     AND tongPlaceUUID = ?
     AND attendanceTimeLocal BETWEEN ? AND ?
     AND deletedAt IS NULL
   GROUP BY userUUID
   ```

3. **Performance Metrics Calculation**
   ```sql
   SELECT 
     userUUID,
     COUNT(*) as total_shifts,
     COUNT(CASE WHEN leaveWorkTime IS NOT NULL THEN 1 END) as completed_shifts,
     COUNT(CASE WHEN TIME(attendanceTimeLocal) <= '09:00:00' THEN 1 END) as on_time_arrivals,
     AVG(CASE WHEN leaveWorkTime IS NOT NULL 
         THEN TIMESTAMPDIFF(HOUR, attendanceTime, leaveWorkTime) END) as avg_work_hours,
     SUM(CASE WHEN TIMESTAMPDIFF(HOUR, attendanceTime, leaveWorkTime) > 8 
         THEN TIMESTAMPDIFF(HOUR, attendanceTime, leaveWorkTime) - 8 ELSE 0 END) as overtime_hours
   FROM tong_place_attendance
   WHERE userUUID IN (?)
     AND tongPlaceUUID = ?
     AND attendanceTimeLocal BETWEEN ? AND ?
   GROUP BY userUUID
   ```

### Query Optimization

- **Composite Indexes:** (tongPlaceUUID, contractorUUID, attendanceTimeLocal)
- **Covering Indexes:** Include frequently selected columns
- **JOIN Optimization:** Use appropriate JOIN types for related data
- **Subquery Optimization:** Optimize attendance count calculations

## 9. Integration Points

### Internal Service Dependencies

- **TongPlaceAttendanceInfosService:** Core attendance detail retrieval
- **TongPlaceAttendancesService:** Attendance count calculations
- **UsersService:** Worker information and profile data
- **TeamsService:** Team assignment and organizational structure
- **JobTitlesService:** Job title and department information

### External Service Integrations

- **HR Management System:** Employee data synchronization
- **Compliance Tracking System:** Safety and certification status
- **Geolocation Service:** Location verification and proximity detection
- **Document Management System:** Certification and training records

### Data Synchronization

- **Real-time Updates:** Attendance data synchronized in near real-time
- **Batch Processing:** Performance metrics calculated in scheduled batches
- **Cache Invalidation:** Automatic cache clearing on data updates
- **Audit Trail:** Complete logging of data access and modifications

## 10. Performance Considerations

### Caching Strategy

- **Query Result Cache:** 5-minute cache for attendance detail queries
- **User Information Cache:** 30-minute cache for worker profile data
- **Performance Metrics Cache:** 15-minute cache for calculated statistics
- **Permission Cache:** 30-minute cache for access control decisions

### Database Performance

- **Index Strategy:**
  - Composite indexes for multi-column filtering
  - Partial indexes for active attendance records
  - Covering indexes for common SELECT patterns

- **Query Optimization:**
  - Use LIMIT and OFFSET for efficient pagination
  - Optimize JOIN operations with proper index usage
  - Implement query result caching for repeated requests

### Scalability Measures

- **Pagination Controls:** Limit maximum page size to prevent resource exhaustion
- **Asynchronous Processing:** Background calculation of complex metrics
- **Read Replicas:** Distribute read load across multiple database instances
- **Connection Pooling:** Efficient database connection management

### Performance Metrics

- **Response Time:** Target < 1 second for detailed attendance queries
- **Throughput:** Support 100+ concurrent detail requests
- **Cache Hit Rate:** Target > 70% cache hit rate for repeated queries
- **Database Load:** Monitor query execution time and resource usage

## 11. Security & Compliance

### Data Protection

- **Personal Data Security:** Encryption of sensitive worker information
- **Access Control:** Role-based filtering of detailed personal data
- **Audit Logging:** Complete logging of detailed data access
- **Data Minimization:** Return only necessary data based on user permissions

### Security Measures

- **Input Validation:** Comprehensive validation of all query parameters
- **SQL Injection Prevention:** Parameterized queries and ORM protection
- **Rate Limiting:** Prevent abuse of detailed data endpoints
- **Authentication Verification:** Multi-layer authentication validation

### Compliance Requirements

- **Privacy Regulations:** GDPR/local privacy law compliance for worker data
- **Labor Law Compliance:** Accurate attendance tracking for legal requirements
- **Data Retention:** Compliance with data retention policies
- **Audit Standards:** SOX-compliant audit trails for detailed attendance access

### Business Continuity

- **Data Availability:** High availability for critical attendance tracking
- **Backup Strategy:** Regular backup of detailed attendance data
- **Disaster Recovery:** Cross-region replication for business continuity
- **Service Recovery:** Quick recovery procedures for service outages

---

**API Version:** v1  
**Last Updated:** 2025-01-15  
**Responsible Team:** Workforce Management Team  
**Support Contact:** workforce-support@hyeonjangtong.com