# GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID} - Resource Attendance Aggregation

## 1. Endpoint Overview

This is the **comprehensive attendance analytics and aggregation endpoint** that provides real-time workforce statistics and attendance metrics across multiple organizational entities at construction sites. It delivers critical workforce intelligence for construction site management, safety compliance, and operational planning through sophisticated multi-dimensional attendance counting and analysis.

**Primary Use Cases:**
- Real-time workforce headcount and capacity monitoring
- Daily attendance analytics for construction site dashboards
- Multi-organizational workforce distribution analysis (contractors, partner companies, direct workers)
- Safety compliance headcount verification and emergency planning
- Resource allocation and workforce planning analytics
- Performance metrics for contractor and partner company evaluation

## 2. HTTP Method & URL

**Method:** `GET`  
**URL:** `/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}`  
**Version:** `v1`  
**Controller:** `AttendanceCountsController`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Guard Stack:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation
- `EmergencySirenGuard` - Emergency status check (allows read access during emergencies)

**Authorization:** 
- Standard user authentication via JWT token
- No specific role requirements (data visibility controlled by organizational filtering)
- Emergency access allowed for headcount verification during incidents

**Headers Required:**
```http
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | `string` | ✓ | Construction site UUID for attendance aggregation | `@IsUUID(4)` |

### Query Parameters (`FindAttendanceCountControllerDto`)

| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| `targetDay` | `Date` | ❌ | Target date for attendance counting (ISO string) | Current date in site timezone | `@IsDateString()` |

**Note:** The `targetDayUTC` parameter is omitted from the controller DTO and handled internally for timezone conversion.

### Optional Filters (Applied Internally)
- Organizational filtering based on user permissions
- Active worker status filtering
- Emergency situation adjustments

## 5. Request/Response Examples

### Request Example - Current Day Analytics
```http
GET /v1/attendance-counts/resource-attendance-count-infos/a1b2c3d4-e5f6-7890-1234-567890abcdef
Authorization: Bearer <JWT_TOKEN>
```

### Request Example - Specific Date Analytics
```http
GET /v1/attendance-counts/resource-attendance-count-infos/a1b2c3d4-e5f6-7890-1234-567890abcdef?targetDay=2024-01-15T00:00:00.000Z
Authorization: Bearer <JWT_TOKEN>
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Resource attendance count information retrieved successfully",
  "data": {
    "tongPlaceInfo": {
      "uuid": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "name": "Seoul Construction Site Alpha",
      "timeZoneLocale": "Asia/Seoul",
      "capacity": {
        "maxWorkers": 150,
        "safetyLimit": 120,
        "emergencyCapacity": 200
      }
    },
    "attendanceSummary": {
      "targetDay": "2024-01-15T00:00:00.000Z",
      "localDate": "2024-01-15",
      "totalAttendance": 87,
      "approvedAttendance": 82,
      "pendingApproval": 5,
      "activeWorkers": 78,
      "onBreak": 4,
      "leftWork": 9,
      "emergencyEvacuated": 0
    },
    "organizationalBreakdown": {
      "contractors": [
        {
          "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
          "contractorName": "ABC Construction Co.",
          "totalWorkers": 45,
          "approvedWorkers": 43,
          "pendingWorkers": 2,
          "activeWorkers": 40,
          "teams": [
            {
              "teamUUID": "team-uuid-1234-5678-9abc-def012345678",
              "teamName": "건설팀 A",
              "workerCount": 25,
              "approvedCount": 24,
              "activeCount": 22
            },
            {
              "teamUUID": "team-uuid-5678-9abc-def0-123456789abc",
              "teamName": "안전관리팀",
              "workerCount": 20,
              "approvedCount": 19,
              "activeCount": 18
            }
          ]
        }
      ],
      "partnerCompanies": [
        {
          "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc",
          "partnerCompanyName": "XYZ Electric Solutions Co.",
          "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
          "totalWorkers": 28,
          "approvedWorkers": 26,
          "pendingWorkers": 2,
          "activeWorkers": 24,
          "specializations": ["electrical", "automation"],
          "teams": [
            {
              "teamUUID": "partner-team-uuid-1234-5678-9abc-def012345678",
              "teamName": "전기설비팀",
              "workerCount": 18,
              "approvedCount": 17,
              "activeCount": 16
            },
            {
              "teamUUID": "partner-team-uuid-9abc-def0-1234-56789abc",
              "teamName": "자동화팀",
              "workerCount": 10,
              "approvedCount": 9,
              "activeCount": 8
            }
          ]
        }
      ],
      "directWorkers": {
        "tongPlaceWorkers": 14,
        "approvedWorkers": 13,
        "pendingWorkers": 1,
        "activeWorkers": 12,
        "teams": [
          {
            "teamUUID": "tongplace-team-uuid-def0-1234-5678-9abcdef0",
            "teamName": "현장관리팀",
            "workerCount": 14,
            "approvedCount": 13,
            "activeCount": 12
          }
        ]
      }
    },
    "workStatusDistribution": {
      "byJobTitle": [
        {
          "jobTitleUUID": "jobtitle-uuid-abcd-1234-efgh-567890123456",
          "jobTitleName": "현장관리자",
          "workerCount": 8,
          "approvedCount": 8,
          "activeCount": 7
        },
        {
          "jobTitleUUID": "jobtitle-uuid-efgh-5678-ijkl-901234567890",
          "jobTitleName": "안전관리자",
          "workerCount": 6,
          "approvedCount": 6,
          "activeCount": 6
        },
        {
          "jobTitleUUID": "jobtitle-uuid-ijkl-9012-mnop-345678901234",
          "jobTitleName": "일반작업자",
          "workerCount": 58,
          "approvedCount": 54,
          "activeCount": 52
        }
      ],
      "byWorkStatus": {
        "working": 78,
        "onBreak": 4,
        "leftWork": 9,
        "absent": 0,
        "emergency": 0
      }
    },
    "safetyMetrics": {
      "safetyOfficersPresent": 6,
      "firstAidCertified": 12,
      "emergencyEvacuationCapable": 87,
      "safetyComplianceRate": 0.98,
      "accidentReports": 0
    },
    "timeAnalytics": {
      "averageArrivalTime": "08:15:00",
      "latestArrival": "09:30:00",
      "earliestArrival": "07:00:00",
      "onTimeRate": 0.85,
      "lateArrivals": 13
    },
    "historicalComparison": {
      "yesterdayTotal": 84,
      "weekAverage": 81,
      "monthAverage": 79,
      "attendanceTrend": "increasing"
    },
    "metadata": {
      "lastUpdated": "2024-01-15T10:30:15.123Z",
      "dataFreshnessMinutes": 2,
      "emergencyStatus": "normal",
      "weatherImpact": "none",
      "aggregationSource": "real_time",
      "cacheStatus": "fresh"
    }
  }
}
```

### Error Response Examples

**Bad Request (400) - Invalid Date Format**
```json
{
  "statusCode": 400,
  "message": "Bad Request: targetDay must be a valid ISO 8601 date string",
  "error": "Bad Request"
}
```

**Not Found (404) - TongPlace Not Found**
```json
{
  "statusCode": 404,
  "message": "Not Found: TongPlace not found or access denied",
  "error": "Not Found"
}
```

**Service Unavailable (503) - Data Processing Error**
```json
{
  "statusCode": 503,
  "message": "Service Unavailable: Attendance aggregation service temporarily unavailable",
  "error": "Service Unavailable",
  "retryAfter": 30
}
```

## 6. Business Logic

### Core Aggregation Logic

1. **Multi-Dimensional Counting**: 
   - **Organizational Dimension**: Separates contractors, partner companies, and direct site workers
   - **Approval Dimension**: Distinguishes approved, pending, and rejected attendance
   - **Status Dimension**: Tracks active, on-break, left-work, and emergency statuses
   - **Time Dimension**: Provides real-time and historical attendance analytics

2. **Timezone-Aware Processing**: 
   - All date calculations use the TongPlace's local timezone
   - Supports cross-timezone attendance analytics
   - Handles daylight saving time transitions

3. **Real-Time Data Aggregation**: 
   - Live attendance status updates
   - Dynamic recalculation as workers check in/out
   - Event-driven updates for status changes

### Advanced Analytics Features

1. **Hierarchical Counting**: 
   - Contractor-level aggregation with team breakdowns
   - Partner company aggregation with specialization tracking
   - Cross-organizational team analytics

2. **Safety and Compliance Metrics**: 
   - Safety officer presence verification
   - Emergency evacuation capacity calculation
   - Compliance rate tracking for regulatory requirements

3. **Performance Analytics**: 
   - Attendance trend analysis
   - On-time arrival rate calculation
   - Workforce productivity correlation

### Data Processing Pipeline

1. **Data Collection**: 
   - Real-time attendance data from multiple sources
   - Cross-reference with approval workflows
   - Integration with emergency and safety systems

2. **Aggregation Processing**: 
   - Parallel processing of organizational entities
   - Cached intermediate results for performance
   - Incremental updates for efficiency

3. **Analytics Enhancement**: 
   - Historical comparison calculations
   - Trend analysis and pattern recognition
   - Predictive workforce planning insights

## 7. Error Handling

| Status Code | Scenario | Message Pattern |
|-------------|----------|-----------------|
| 400 | Invalid date format | "Bad Request: targetDay must be a valid ISO 8601 date string" |
| 400 | Invalid TongPlace UUID | "Bad Request: Invalid tongPlaceUUID format" |
| 401 | Invalid/missing token | "Unauthorized: Invalid token" |
| 403 | Access denied | "Forbidden: Insufficient permissions to access attendance data" |
| 404 | TongPlace not found | "Not Found: TongPlace not found or access denied" |
| 410 | Historical data unavailable | "Gone: Attendance data not available for requested date" |
| 429 | Rate limit exceeded | "Too Many Requests: Analytics rate limit exceeded" |
| 503 | Service unavailable | "Service Unavailable: Attendance aggregation service temporarily unavailable" |
| 504 | Processing timeout | "Gateway Timeout: Attendance aggregation processing timeout" |

### Analytics-Specific Error Handling
```json
{
  "statusCode": 503,
  "message": "Service Unavailable: Partial attendance data available",
  "error": "Service Unavailable",
  "details": {
    "availableData": ["contractors", "directWorkers"],
    "unavailableData": ["partnerCompanies"],
    "reason": "Partner company service temporarily unavailable",
    "partialResults": true,
    "estimatedRecovery": "2024-01-15T10:45:00.000Z"
  }
}
```

## 8. Database Operations

### Complex Aggregation Queries

1. **Multi-Entity Attendance Aggregation**:
   ```sql
   -- Contractor attendance aggregation
   SELECT 
     ta.contractor_uuid,
     c.name as contractor_name,
     COUNT(*) as total_workers,
     SUM(CASE WHEN ta.attendance_approved = true THEN 1 ELSE 0 END) as approved_workers,
     SUM(CASE WHEN ta.attendance_approved = false THEN 1 ELSE 0 END) as pending_workers,
     SUM(CASE WHEN ta.attendance_approved = true AND ta.leave_work_time IS NULL THEN 1 ELSE 0 END) as active_workers
   FROM tong_place_attendances ta
   LEFT JOIN contractors c ON ta.contractor_uuid = c.uuid
   WHERE ta.tong_place_uuid = ?
     AND ta.attendance_date_local = ?
     AND ta.deleted_at IS NULL
   GROUP BY ta.contractor_uuid, c.name
   
   UNION ALL
   
   -- Partner company attendance aggregation
   SELECT 
     ta.partner_company_uuid,
     pc.name as partner_company_name,
     COUNT(*) as total_workers,
     SUM(CASE WHEN ta.attendance_approved = true THEN 1 ELSE 0 END) as approved_workers,
     SUM(CASE WHEN ta.attendance_approved = false THEN 1 ELSE 0 END) as pending_workers,
     SUM(CASE WHEN ta.attendance_approved = true AND ta.leave_work_time IS NULL THEN 1 ELSE 0 END) as active_workers
   FROM tong_place_attendances ta
   LEFT JOIN partner_companies pc ON ta.partner_company_uuid = pc.uuid
   WHERE ta.tong_place_uuid = ?
     AND ta.attendance_date_local = ?
     AND ta.deleted_at IS NULL
   GROUP BY ta.partner_company_uuid, pc.name
   ```

2. **Team-Level Breakdown Query**:
   ```sql
   SELECT 
     ta.team_uuid, t.name as team_name,
     ta.contractor_uuid, ta.partner_company_uuid,
     COUNT(*) as worker_count,
     SUM(CASE WHEN ta.attendance_approved = true THEN 1 ELSE 0 END) as approved_count,
     SUM(CASE WHEN ta.attendance_approved = true AND ta.leave_work_time IS NULL THEN 1 ELSE 0 END) as active_count
   FROM tong_place_attendances ta
   LEFT JOIN teams t ON ta.team_uuid = t.uuid
   WHERE ta.tong_place_uuid = ?
     AND ta.attendance_date_local = ?
     AND ta.deleted_at IS NULL
   GROUP BY ta.team_uuid, t.name, ta.contractor_uuid, ta.partner_company_uuid
   ORDER BY worker_count DESC
   ```

3. **Job Title Distribution Analysis**:
   ```sql
   SELECT 
     jt.uuid as job_title_uuid, jt.name as job_title_name,
     COUNT(*) as worker_count,
     SUM(CASE WHEN ta.attendance_approved = true THEN 1 ELSE 0 END) as approved_count,
     SUM(CASE WHEN ta.attendance_approved = true AND ta.leave_work_time IS NULL THEN 1 ELSE 0 END) as active_count
   FROM tong_place_attendances ta
   LEFT JOIN job_titles jt ON ta.job_title_uuid = jt.uuid
   WHERE ta.tong_place_uuid = ?
     AND ta.attendance_date_local = ?
     AND ta.deleted_at IS NULL
   GROUP BY jt.uuid, jt.name
   ORDER BY worker_count DESC
   ```

### Performance Optimization

1. **Materialized Views for Fast Aggregation**:
   ```sql
   CREATE MATERIALIZED VIEW attendance_daily_summary AS
   SELECT 
     tong_place_uuid, attendance_date_local,
     contractor_uuid, partner_company_uuid,
     COUNT(*) as total_count,
     SUM(CASE WHEN attendance_approved = true THEN 1 ELSE 0 END) as approved_count,
     created_at as last_updated
   FROM tong_place_attendances
   WHERE deleted_at IS NULL
   GROUP BY tong_place_uuid, attendance_date_local, contractor_uuid, partner_company_uuid;
   ```

2. **Optimized Indexes for Analytics**:
   ```sql
   -- Multi-dimensional aggregation index
   CREATE INDEX idx_attendance_analytics 
   ON tong_place_attendances(tong_place_uuid, attendance_date_local, contractor_uuid, partner_company_uuid, attendance_approved, deleted_at);
   
   -- Team-based analytics index
   CREATE INDEX idx_attendance_team_analytics 
   ON tong_place_attendances(tong_place_uuid, attendance_date_local, team_uuid, attendance_approved);
   
   -- Job title analytics index
   CREATE INDEX idx_attendance_job_title_analytics 
   ON tong_place_attendances(tong_place_uuid, attendance_date_local, job_title_uuid, attendance_approved);
   ```

## 9. Integration Points

### Real-Time Data Sources

1. **Attendance Management System**: 
   - Live attendance status updates
   - Real-time approval workflow events
   - Emergency status change notifications

2. **Emergency Response System**: 
   - Emergency evacuation status integration
   - Safety incident correlation with attendance
   - Emergency headcount verification

3. **Workforce Management Integration**: 
   - Team assignment updates
   - Job title and role changes
   - Organizational structure modifications

### External Analytics Services

1. **Business Intelligence Platform**: 
   - Data warehouse integration for historical analytics
   - Predictive analytics and workforce planning
   - Cross-site performance comparison

2. **Safety Compliance System**: 
   - OSHA compliance reporting integration
   - Safety training correlation with attendance
   - Incident prevention analytics

3. **Queue-Based Analytics Processing** (BullMQ):
   ```typescript
   // Real-time analytics updates
   await analyticsQueue.add('update-attendance-metrics', {
     tongPlaceUUID: params.tongPlaceUUID,
     targetDay: query.targetDay,
     triggerSource: 'api_request',
     cacheRefresh: true
   })
   ```

### Related API Endpoints
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - Detailed attendance records
- `POST /v1/tong-place-attendances/` - New attendance creation (triggers count updates)
- `PATCH /v1/contractor-attendances/approve-attendance/{purpose}` - Approval actions (updates metrics)

### WebSocket Integration
```typescript
// Real-time attendance count broadcasts
{
  "event": "attendance-count-updated",
  "data": {
    "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "totalAttendance": 87,
    "approvedAttendance": 82,
    "activeWorkers": 78,
    "timestamp": "2024-01-15T10:30:15.123Z",
    "changeType": "approval_update"
  }
}
```

## 10. Performance Considerations

### High-Performance Aggregation

1. **Caching Strategy**: 
   ```typescript
   // Multi-level caching for attendance analytics
   const cacheKey = `attendance:counts:${tongPlaceUUID}:${targetDay}`;
   const ttl = 300; // 5 minutes for real-time data
   
   // L1 Cache: In-memory application cache
   // L2 Cache: Redis distributed cache
   // L3 Cache: Database materialized views
   ```

2. **Incremental Processing**: 
   - Delta updates for attendance changes
   - Event-driven recalculation triggers
   - Background processing for complex analytics

3. **Database Query Optimization**: 
   - Partitioned tables by date for historical data
   - Covering indexes for common query patterns
   - Read replicas for analytics workloads

### Scalability Architecture

1. **Horizontal Scaling**: 
   - Microservice architecture for analytics processing
   - Load balancing for high-traffic construction sites
   - Distributed caching across multiple nodes

2. **Data Partitioning**: 
   ```sql
   -- Date-based partitioning for historical analytics
   CREATE TABLE attendance_analytics_2024_01 PARTITION OF attendance_analytics
   FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
   ```

3. **Async Processing**: 
   - Background calculation of complex metrics
   - Queue-based processing for non-urgent analytics
   - Batch processing for historical data analysis

### Real-Time Performance

1. **Sub-Second Response Times**: 
   - Optimized query execution plans
   - Pre-calculated aggregations
   - Efficient data structure design

2. **Concurrent User Support**: 
   - Connection pooling for database access
   - Request rate limiting and throttling
   - Graceful degradation under load

## 11. Security & Compliance

### Data Security and Privacy

1. **Organizational Data Isolation**: 
   - Row-level security for multi-tenant data
   - Role-based aggregation filtering
   - Privacy-aware worker information handling

2. **Analytics Audit Trail**: 
   ```json
   {
     "eventType": "ATTENDANCE_ANALYTICS_ACCESS",
     "timestamp": "2024-01-15T10:30:00.000Z",
     "userUUID": "user-uuid-abcd-1234-efgh-567890123456",
     "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
     "analyticsQuery": {
       "targetDay": "2024-01-15",
       "dataRequested": ["organizational_breakdown", "safety_metrics"],
       "aggregationLevel": "team_level"
     },
     "dataAccessed": {
       "totalRecords": 87,
       "contractorData": true,
       "partnerCompanyData": true,
       "personalData": false
     },
     "ipAddress": "192.168.1.100",
     "userAgent": "Mozilla/5.0..."
   }
   ```

### Compliance and Reporting

1. **Construction Industry Compliance**: 
   - OSHA headcount reporting capabilities
   - Labor law compliance metrics
   - Safety regulation adherence tracking

2. **Real-Time Emergency Compliance**: 
   - Emergency evacuation headcount verification
   - Safety officer presence validation
   - Emergency capacity compliance checking

3. **Data Retention and Archival**: 
   - Configurable retention policies for attendance analytics
   - Automated archival of historical aggregation data
   - Compliance-driven data lifecycle management

### Advanced Security Features

1. **Anomaly Detection**: 
   - Unusual attendance pattern detection
   - Suspicious aggregation request monitoring
   - Automated security alert generation

2. **Data Anonymization for Analytics**: 
   - Worker identity protection in aggregate reports
   - Statistical disclosure control
   - Differential privacy for sensitive metrics

---

**Related Documentation:**
- [Core Attendance Creation](./POST-tong-place-attendances-core-attendance-creation.md)
- [Attendance Search and Details](./GET-tong-place-attendances-attendance-details-tongPlaceUUID.md)
- [Attendance Approval Workflows](./PATCH-contractor-attendances-approve-attendance-purpose.md)
- [Safety Incident Management](../safety-incident/)
- [Real-time Communication](../realtime-communication/)