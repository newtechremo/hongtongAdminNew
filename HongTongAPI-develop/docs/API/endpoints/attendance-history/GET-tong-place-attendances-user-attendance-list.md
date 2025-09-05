# GET /v1/tong-place-attendances/user-attendance-list - User Attendance History Listing

## 1. Endpoint Overview

This is a **comprehensive user attendance history endpoint** that provides paginated access to construction worker attendance records with advanced filtering, searching, and temporal analysis capabilities. It enables construction site managers, workforce coordinators, and compliance officers to track individual worker attendance patterns, analyze workforce engagement, and generate compliance reports across multiple construction sites and time periods.

**Primary Use Cases:**
- Individual worker attendance history tracking and analysis
- Construction workforce compliance monitoring and reporting
- Multi-site worker attendance pattern analysis across organizational boundaries
- Attendance-based performance analytics and workforce planning
- Regulatory compliance reporting for construction industry labor standards
- Cross-organizational worker mobility tracking and coordination
- Construction site attendance audit trail generation and verification

## 2. HTTP Method & URL

**Method:** `GET`  
**URL:** `/v1/tong-place-attendances/user-attendance-list`  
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
- Cross-organizational access based on user permissions and roles
- Access restricted during emergency siren states
- Data visibility controlled by organizational relationships and access levels

**Headers Required:**
```http
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## 4. Request Parameters

### Path Parameters
None - This endpoint uses query parameters for all filtering and pagination.

### Query Parameters (`FindTongPlaceAttendanceWithPageNation`)

| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| `tongPlaceUUID` | `string` | ✓ | Construction site UUID for attendance filtering | - | `@IsString()` |
| `page` | `number` | ❌ | Page number for pagination (0-based) | 0 | `@IsNumber()` |
| `count` | `number` | ❌ | Items per page | 20 | `@IsNumber()` |
| `targetDay` | `Date` | ❌ | Specific target date for attendance lookup (ISO string, local timezone) | - | `@IsOptional()`, `@IsDateString()` |
| `targetDayUTC` | `Date` | ❌ | Specific target date in UTC-0 timezone (ISO string) | - | `@IsOptional()`, `@IsDateString()` |
| `userUUID` | `string` | ❌ | Specific user UUID for individual worker attendance lookup | - | `@IsOptional()`, `@IsString()` |
| `attendanceApproved` | `boolean` | ❌ | Filter by attendance approval status | - | `@IsOptional()`, `@IsBoolean()` |
| `isFirstAttendance` | `boolean` | ❌ | Filter by first-time attendance indicator | - | `@IsOptional()`, `@IsBoolean()` |

## 5. Request/Response Examples

### Request Example
```http
GET /v1/tong-place-attendances/user-attendance-list?tongPlaceUUID=a1b2c3d4-e5f6-7890-1234-567890abcdef&userUUID=user-uuid-abcd-1234-efgh-567890123456&page=0&count=10&attendanceApproved=false&targetDay=2024-01-15T00:00:00.000Z
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "User attendance history retrieved successfully",
  "data": {
    "tongPlaceAttendances": [
      {
        "uuid": "attendance-uuid-9876-5432-10ab-cdef87654321",
        "attendanceTime": "2024-01-15T08:30:00.000Z",
        "attendanceDateLocal": "2024-01-15T00:00:00.000Z",
        "attendanceDateUTC": "2024-01-14T23:00:00.000Z",
        "attendanceApproved": false,
        "affiliatedCompany": "Seoul Construction Site Alpha",
        "affiliatedCompanyType": "CONTRACTOR",
        "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
        "contractorRole": "MANAGER",
        "partnerCompanyUUID": null,
        "partnerCompanyRole": null,
        "leaveWorkTime": null,
        "note": "Morning shift - Tower A construction",
        "timeZone": "Asia/Seoul",
        "isFirstAttendance": true,
        "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
        "userUUID": "user-uuid-abcd-1234-efgh-567890123456",
        "teamUUID": "team-uuid-1234-5678-9abc-def012345678",
        "jobTitleUUID": "jobtitle-uuid-abcd-1234-efgh-567890123456",
        "role": "COMMON_MEMBER",
        "createdAt": "2024-01-15T08:30:05.123Z",
        "updatedAt": "2024-01-15T08:30:05.123Z",
        "version": 1
      },
      {
        "uuid": "attendance-uuid-8765-4321-09ba-dcfe76543210",
        "attendanceTime": "2024-01-14T08:45:00.000Z",
        "attendanceDateLocal": "2024-01-14T00:00:00.000Z",
        "attendanceDateUTC": "2024-01-13T23:00:00.000Z",
        "attendanceApproved": true,
        "affiliatedCompany": "Seoul Construction Site Alpha",
        "affiliatedCompanyType": "CONTRACTOR",
        "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
        "contractorRole": "MANAGER",
        "partnerCompanyUUID": null,
        "partnerCompanyRole": null,
        "leaveWorkTime": "2024-01-14T17:30:00.000Z",
        "note": null,
        "timeZone": "Asia/Seoul",
        "isFirstAttendance": false,
        "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
        "userUUID": "user-uuid-abcd-1234-efgh-567890123456",
        "teamUUID": "team-uuid-1234-5678-9abc-def012345678",
        "jobTitleUUID": "jobtitle-uuid-abcd-1234-efgh-567890123456",
        "role": "COMMON_MEMBER",
        "createdAt": "2024-01-14T08:45:10.456Z",
        "updatedAt": "2024-01-14T17:30:15.789Z",
        "version": 2
      }
    ],
    "count": 45,
    "pagination": {
      "currentPage": 0,
      "itemsPerPage": 10,
      "totalItems": 45,
      "totalPages": 5,
      "hasNextPage": true,
      "hasPreviousPage": false
    },
    "analytics": {
      "approvedAttendances": 38,
      "pendingAttendances": 7,
      "firstTimeAttendances": 1,
      "averageWorkingHours": 8.5,
      "attendanceRate": 95.7
    }
  }
}
```

### Error Response Examples

**Bad Request (400) - Missing Required Parameter**
```json
{
  "statusCode": 400,
  "message": "Bad Request: tongPlaceUUID is required",
  "error": "Bad Request"
}
```

**Not Found (404) - Construction Site Not Found**
```json
{
  "statusCode": 404,
  "message": "Not Found: TongPlace not found",
  "error": "Not Found"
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

### Attendance History Processing

1. **Multi-Temporal Filtering**: Supports both local timezone and UTC filtering to accommodate global construction operations and cross-timezone coordination.

2. **User-Specific Tracking**: Enables individual worker attendance history retrieval for performance analysis, compliance monitoring, and workforce coordination.

3. **Approval Status Management**: Tracks attendance approval workflows, distinguishing between pending and approved attendance records for operational coordination.

4. **Organizational Context**: Maintains contractor and partner company affiliations for multi-organizational workforce management and coordination.

### Advanced Filtering Capabilities

1. **Time-Based Analysis**:
   - Local timezone filtering for site-specific analysis
   - UTC filtering for cross-timezone operational coordination
   - Date range support for historical analysis and trend identification

2. **User Context Filtering**:
   - Individual worker attendance patterns
   - Cross-site worker mobility tracking
   - Role-based attendance analysis

3. **Approval Workflow Integration**:
   - Pending attendance identification for workflow management
   - Approved attendance tracking for payroll and compliance
   - First-time attendance highlighting for onboarding tracking

### Data Aggregation and Analytics

1. **Statistical Processing**: Calculates attendance rates, working hours averages, and approval ratios for workforce analytics.

2. **Trend Analysis**: Supports pagination for large datasets enabling historical trend analysis and pattern recognition.

3. **Compliance Reporting**: Generates data suitable for construction industry compliance reporting and regulatory submissions.

## 7. Error Handling

| Status Code | Scenario | Message Pattern |
|-------------|----------|-----------------|
| 400 | Missing tongPlaceUUID | "Bad Request: tongPlaceUUID is required" |
| 400 | Invalid date format | "Bad Request: Invalid date format for targetDay" |
| 400 | Invalid pagination parameters | "Bad Request: Invalid pagination parameters" |
| 401 | Invalid/missing token | "Unauthorized: Invalid token" |
| 403 | Permission denied | "Forbidden: Insufficient permissions for attendance data" |
| 404 | Construction site not found | "Not Found: TongPlace not found" |
| 404 | User not found | "Not Found: User not found" |
| 429 | Rate limit exceeded | "Too Many Requests: Rate limit exceeded" |
| 503 | Emergency siren active | "Service Unavailable: Emergency siren active" |

### Input Validation Errors
```json
{
  "statusCode": 400,
  "message": [
    "tongPlaceUUID must be a string",
    "targetDay must be a valid ISO 8601 date string",
    "page must be a number",
    "count must be a number"
  ],
  "error": "Bad Request"
}
```

## 8. Database Operations

### Primary Queries

1. **Attendance History Query** (with pagination):
   ```sql
   SELECT 
     tpa.uuid, tpa.attendance_time, tpa.attendance_date_local, tpa.attendance_date_utc,
     tpa.attendance_approved, tpa.affiliated_company, tpa.affiliated_company_type,
     tpa.contractor_uuid, tpa.contractor_role, tpa.partner_company_uuid, tpa.partner_company_role,
     tpa.leave_work_time, tpa.note, tpa.time_zone, tpa.is_first_attendance,
     tpa.tong_place_uuid, tpa.user_uuid, tpa.team_uuid, tpa.job_title_uuid, tpa.role,
     tpa.created_at, tpa.updated_at, tpa.version
   FROM tong_place_attendances tpa
   WHERE tpa.tong_place_uuid = ?
     AND tpa.deleted_at IS NULL
     [AND tpa.user_uuid = ? -- if userUUID provided]
     [AND tpa.attendance_date_local = ? -- if targetDay provided]
     [AND tpa.attendance_date_utc = ? -- if targetDayUTC provided]
     [AND tpa.attendance_approved = ? -- if attendanceApproved provided]
     [AND tpa.is_first_attendance = ? -- if isFirstAttendance provided]
   ORDER BY tpa.attendance_time DESC
   LIMIT ? OFFSET ?
   ```

2. **Count Query** (for pagination):
   ```sql
   SELECT COUNT(*) as total
   FROM tong_place_attendances tpa
   WHERE tpa.tong_place_uuid = ?
     AND tpa.deleted_at IS NULL
     [SAME_ADDITIONAL_CONDITIONS]
   ```

3. **Analytics Query** (for summary statistics):
   ```sql
   SELECT 
     COUNT(*) as total_attendances,
     SUM(CASE WHEN attendance_approved = true THEN 1 ELSE 0 END) as approved_count,
     SUM(CASE WHEN attendance_approved = false THEN 1 ELSE 0 END) as pending_count,
     SUM(CASE WHEN is_first_attendance = true THEN 1 ELSE 0 END) as first_time_count,
     AVG(CASE 
       WHEN leave_work_time IS NOT NULL AND attendance_time IS NOT NULL 
       THEN TIMESTAMPDIFF(HOUR, attendance_time, leave_work_time) 
       ELSE NULL 
     END) as avg_working_hours
   FROM tong_place_attendances tpa
   WHERE tpa.tong_place_uuid = ?
     AND tpa.deleted_at IS NULL
     [SAME_ADDITIONAL_CONDITIONS]
   ```

### Query Optimization Features

1. **Conditional Query Building**: Dynamic WHERE clauses based on provided filters for optimal query performance
2. **Index Utilization**: Compound indexes on frequently queried fields for fast data retrieval
3. **Selective Data Loading**: Only loads required fields to minimize data transfer and improve response times
4. **Connection Pooling**: Efficient database connection management for concurrent requests

### Performance Considerations
- Uses database indexes on (tong_place_uuid, user_uuid, attendance_date_local, deleted_at)
- Implements query result caching for frequently accessed attendance data
- Supports read replicas for scaled read operations
- Optimized pagination with LIMIT/OFFSET for large datasets

## 9. Integration Points

### Internal Service Dependencies

1. **TongPlaceAttendances Service Integration**: 
   - Primary dependency on `tongPlaceAttendancesService.findTongPlaceAttendanceWithPageNation()`
   - Handles complex filtering and pagination logic
   - Manages timezone-aware date processing

2. **User Management Integration**: 
   - User validation and context resolution
   - Cross-organizational user access verification
   - User profile integration for enhanced analytics

3. **Construction Site Management**: 
   - Construction site validation and access control
   - Timezone and operational context integration
   - Emergency status coordination

### Analytics and Reporting Services

1. **Workforce Analytics Pipeline**: 
   - Feeds attendance data to analytics dashboards
   - Provides data for workforce planning algorithms
   - Supports predictive analytics for attendance patterns

2. **Compliance Reporting Integration**: 
   - Generates data for labor law compliance reports
   - Provides audit trails for regulatory submissions
   - Supports automated compliance monitoring

### Related Endpoints
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - Detailed attendance search
- `POST /v1/tong-place-attendances/` - Create new attendance
- `GET /v1/users/{userUUID}/attendance-summary` - User attendance summary

### External API Integrations
- Payroll systems for approved attendance data transfer
- Government labor reporting systems for compliance submissions
- Third-party analytics platforms for workforce intelligence

## 10. Performance Considerations

### Caching Strategy

1. **Query Result Caching**: 
   - Redis caching for frequently accessed attendance histories
   - TTL-based cache invalidation (10-minute default for attendance data)
   - Cache warming for high-traffic construction sites and active workers

2. **Aggregation Caching**: 
   - Pre-calculated attendance statistics with longer TTL
   - User-specific attendance metrics caching
   - Construction site attendance pattern caching

### Database Optimization

1. **Index Strategy**: 
   ```sql
   -- Primary attendance lookup index
   CREATE INDEX idx_attendance_tong_place_user_date 
   ON tong_place_attendances(tong_place_uuid, user_uuid, attendance_date_local, deleted_at);
   
   -- Approval status filtering index
   CREATE INDEX idx_attendance_approval_status 
   ON tong_place_attendances(tong_place_uuid, attendance_approved, attendance_date_local);
   
   -- First attendance tracking index
   CREATE INDEX idx_attendance_first_time 
   ON tong_place_attendances(tong_place_uuid, is_first_attendance, attendance_date_local);
   
   -- Temporal analysis index
   CREATE INDEX idx_attendance_temporal 
   ON tong_place_attendances(attendance_date_local, attendance_date_utc, tong_place_uuid);
   ```

2. **Query Optimization**: 
   - Parameterized queries for security and plan caching
   - EXPLAIN ANALYZE monitoring for query performance
   - Query timeout protection (45-second default for large datasets)
   - Optimized pagination with cursor-based alternatives for very large datasets

### Scalability Features

1. **Horizontal Scaling**: 
   - Stateless design supports load balancing
   - Database read replicas for attendance query distribution
   - Microservice-ready architecture with service mesh integration

2. **Data Partitioning**: 
   - Time-based table partitioning for large attendance datasets
   - Construction site-based data distribution for regional scaling
   - Archived data management for historical attendance records

## 11. Security & Compliance

### Data Privacy and Security

1. **Access Control**: 
   - JWT-based authentication for all requests
   - User context validation for attendance data access
   - Role-based filtering for sensitive attendance information

2. **Input Sanitization**: 
   - SQL injection prevention via parameterized queries
   - XSS protection for all input parameters
   - UUID format validation for all identifiers

3. **Audit Logging**: 
   ```json
   {
     "eventType": "USER_ATTENDANCE_HISTORY_ACCESS",
     "timestamp": "2024-01-15T08:30:00.000Z",
     "accessorUUID": "user-uuid-accessing-data-1234-5678-9abc",
     "targetUserUUID": "user-uuid-abcd-1234-efgh-567890123456",
     "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
     "filters": {
       "targetDay": "2024-01-15",
       "attendanceApproved": false,
       "pagination": {"page": 0, "count": 10}
     },
     "resultCount": 45,
     "ipAddress": "192.168.1.100",
     "userAgent": "Mozilla/5.0...",
     "responseTime": 234,
     "dataScope": "INDIVIDUAL_USER"
   }
   ```

### Compliance Features

1. **Construction Industry Compliance**: 
   - Working time tracking for labor law compliance
   - Attendance pattern analysis for regulatory reporting
   - Historical data retention for audit purposes

2. **Data Retention and Archival**: 
   - Configurable retention policies for attendance records
   - Automated archival of historical attendance data
   - GDPR-compliant data deletion capabilities

3. **Privacy Protection**: 
   - Role-based access to individual worker attendance data
   - Anonymization capabilities for analytics use cases
   - Consent management for worker data processing

### Cross-Border Operations

1. **Multi-Jurisdiction Compliance**: 
   - Support for different labor law requirements
   - Timezone-aware compliance reporting
   - Localized data processing and storage

2. **Data Sovereignty**: 
   - Regional data storage compliance
   - Cross-border data transfer controls
   - Jurisdiction-specific audit trail requirements

---

**Related Documentation:**
- [Core Attendance Management](../attendance-management/)
- [User Profile Management](../user-management/)
- [Analytics and Reporting](../admin-analytics/)
- [Compliance and Audit Trail](../legal-compliance/)