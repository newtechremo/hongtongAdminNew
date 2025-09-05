# Contractor Attendance Analytics API

## 1. Endpoint Overview

The contractor attendance analytics API provides comprehensive workforce analytics and attendance metrics for contractors within specific construction sites. This endpoint delivers detailed attendance statistics, performance indicators, and trend analysis to support data-driven workforce management decisions.

**Primary Functions:**
- Generate contractor-specific attendance analytics for designated time periods
- Provide detailed workforce performance metrics and KPIs
- Support management decision-making with comprehensive attendance data
- Enable trend analysis and performance comparison across different time ranges
- Deliver statistical insights for resource planning and optimization

## 2. HTTP Method & URL

```
GET /v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}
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
| **Contractor** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 0 (Direct) | Full contractor data access |
| **PartnerCompany** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 1 (Parent) | Access through partnership |
| **TongPlace** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 2 (Site Owner) | Site-level access control |

**Access Control Logic:**
- **Direct Access:** Contractor users can access their own organization's data
- **Partner Access:** Partner companies can access contractor data within shared projects
- **Site Access:** TongPlace administrators can access all contractor data on their sites
- **Hierarchical Permissions:** Higher hierarchy levels can access lower-level data

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | Yes | Construction site unique identifier |
| `contractorUUID` | string (UUID v4) | Yes | Contractor organization unique identifier |

### Query Parameters

```typescript
interface GetAttendanceCountsWithRangeDto {
  startDate: Date;                    // Analytics period start date (ISO 8601)
  endDate: Date;                      // Analytics period end date (ISO 8601)
  aggregationLevel?: string;          // Aggregation granularity (daily, weekly, monthly)
  includeWeekends?: boolean;          // Include weekend data in analytics
  timezone?: string;                  // Timezone for date calculations
  metrics?: string[];                 // Specific metrics to include in response
}
```

### Query Parameter Validation

| Field | Type | Required | Default | Validation | Description |
|-------|------|----------|---------|------------|-------------|
| `startDate` | Date | Yes | - | ISO 8601, ≤ endDate | Period start timestamp |
| `endDate` | Date | Yes | - | ISO 8601, ≥ startDate | Period end timestamp |
| `aggregationLevel` | string | No | daily | enum: daily, weekly, monthly | Data grouping level |
| `includeWeekends` | boolean | No | true | boolean | Weekend inclusion flag |
| `timezone` | string | No | UTC | Valid timezone | Date calculation timezone |
| `metrics` | string[] | No | all | Valid metric names | Specific metrics filter |

### Request Headers

```
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## 5. Request/Response Examples

### Request Example

```http
GET /v1/contractor-attendance-counts/987fcdeb-51d2-4567-8901-fedcba987654/contractor-123e4567-e89b-12d3-a456-426614174000?startDate=2025-01-01T00:00:00.000Z&endDate=2025-01-31T23:59:59.999Z&aggregationLevel=daily&includeWeekends=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
```

### Success Response (200 OK)

```json
{
  "statusCode": 200,
  "message": "Contractor attendance analytics retrieved successfully",
  "data": {
    "contractorInfo": {
      "uuid": "contractor-123e4567-e89b-12d3-a456-426614174000",
      "name": "ABC Construction Co.",
      "registrationNumber": "ABC-2024-001",
      "activeWorkers": 145,
      "totalProjects": 8
    },
    "tongPlaceInfo": {
      "uuid": "987fcdeb-51d2-4567-8901-fedcba987654",
      "name": "Downtown Office Complex",
      "location": "Seoul, South Korea",
      "timezone": "Asia/Seoul",
      "projectPhase": "Construction",
      "startDate": "2024-08-15T00:00:00.000Z"
    },
    "analyticsMetadata": {
      "periodStart": "2025-01-01T00:00:00.000Z",
      "periodEnd": "2025-01-31T23:59:59.999Z",
      "totalDays": 31,
      "workingDays": 22,
      "weekendDays": 9,
      "aggregationLevel": "daily",
      "timezone": "Asia/Seoul",
      "lastUpdated": "2025-01-15T10:30:00.000Z"
    },
    "attendanceMetrics": {
      "summary": {
        "totalAttendances": 2890,
        "uniqueWorkers": 145,
        "averageDailyAttendance": 93.2,
        "attendanceRate": 0.924,
        "completionRate": 0.956,
        "safetyIncidentRate": 0.003
      },
      "trends": {
        "weekOverWeekGrowth": 0.045,
        "monthOverMonthGrowth": 0.123,
        "seasonalVariation": 0.087,
        "weekdayVsWeekendRatio": 4.2
      },
      "performance": {
        "onTimeArrivalRate": 0.892,
        "earlyDepartureRate": 0.034,
        "overtimeHours": 234.5,
        "averageWorkHours": 8.2,
        "productivityScore": 87.5
      }
    },
    "dailyBreakdown": [
      {
        "date": "2025-01-01T00:00:00.000Z",
        "dayOfWeek": "Wednesday",
        "isWorkingDay": true,
        "totalAttendances": 98,
        "uniqueWorkers": 98,
        "firstTimeAttendances": 5,
        "onTimeArrivals": 87,
        "lateArrivals": 11,
        "completedShifts": 94,
        "incompleteShifts": 4,
        "averageWorkHours": 8.1,
        "overtimeHours": 7.5,
        "safetyIncidents": 0,
        "weatherCondition": "clear",
        "specialEvents": []
      },
      {
        "date": "2025-01-02T00:00:00.000Z",
        "dayOfWeek": "Thursday",
        "isWorkingDay": true,
        "totalAttendances": 102,
        "uniqueWorkers": 102,
        "firstTimeAttendances": 3,
        "onTimeArrivals": 91,
        "lateArrivals": 11,
        "completedShifts": 99,
        "incompleteShifts": 3,
        "averageWorkHours": 8.3,
        "overtimeHours": 12.5,
        "safetyIncidents": 0,
        "weatherCondition": "rainy",
        "specialEvents": ["safety_training"]
      }
    ],
    "departmentBreakdown": [
      {
        "department": "Construction",
        "workerCount": 89,
        "attendanceRate": 0.934,
        "averageWorkHours": 8.4,
        "overtimeHours": 178.2,
        "safetyIncidents": 1
      },
      {
        "department": "Electrical",
        "workerCount": 32,
        "attendanceRate": 0.912,
        "averageWorkHours": 8.1,
        "overtimeHours": 45.3,
        "safetyIncidents": 0
      },
      {
        "department": "Plumbing",
        "workerCount": 24,
        "attendanceRate": 0.896,
        "averageWorkHours": 7.9,
        "overtimeHours": 11.0,
        "safetyIncidents": 0
      }
    ],
    "complianceMetrics": {
      "laborLawCompliance": 0.998,
      "safetyRegulationCompliance": 1.0,
      "documentationCompleteness": 0.945,
      "auditReadiness": 0.923
    },
    "recommendations": [
      {
        "category": "attendance_improvement",
        "priority": "medium",
        "description": "Consider implementing flexible start times to reduce late arrivals",
        "expectedImpact": "5-8% improvement in on-time rate"
      },
      {
        "category": "safety_enhancement",
        "priority": "high",
        "description": "Increase safety training frequency for construction department",
        "expectedImpact": "Reduce incident rate by 40%"
      }
    ]
  }
}
```

### Error Responses

#### Unauthorized Access (403 Forbidden)

```json
{
  "statusCode": 403,
  "message": "Forbidden Response insufficient permissions to access contractor data",
  "error": "Forbidden",
  "details": {
    "requiredRole": "MANAGER",
    "userRole": "VIEWER",
    "hierarchyLevel": "PartnerCompany",
    "accessDeniedReason": "insufficient_hierarchy_level"
  }
}
```

#### Contractor Not Found (404 Not Found)

```json
{
  "statusCode": 404,
  "message": "Not Found Response contractor not found or not associated with specified TongPlace",
  "error": "Not Found",
  "details": {
    "contractorUUID": "contractor-123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "987fcdeb-51d2-4567-8901-fedcba987654",
    "associationStatus": "not_active",
    "lastActiveDate": "2024-12-15T00:00:00.000Z"
  }
}
```

#### Invalid Date Range (400 Bad Request)

```json
{
  "statusCode": 400,
  "message": "Bad Request Response invalid date range parameters",
  "error": "Bad Request",
  "details": {
    "startDate": "2025-01-31T00:00:00.000Z",
    "endDate": "2025-01-01T00:00:00.000Z",
    "error": "start_date_after_end_date",
    "maxRangeDays": 365,
    "providedRangeDays": -30
  }
}
```

## 6. Business Logic

### Analytics Calculation Logic

1. **Data Aggregation**
   - Collect attendance records for specified contractor and TongPlace within date range
   - Apply timezone conversions based on TongPlace location settings
   - Filter data based on query parameters (weekends, specific metrics)

2. **Metric Calculations**
   - **Attendance Rate:** (Total Attendances / (Working Days × Active Workers))
   - **Completion Rate:** (Completed Shifts / Total Attendances)
   - **On-Time Rate:** (On-Time Arrivals / Total Attendances)
   - **Safety Incident Rate:** (Safety Incidents / Total Attendances)

3. **Trend Analysis**
   - Calculate period-over-period growth rates
   - Identify seasonal patterns and variations
   - Generate performance benchmarks and comparisons

4. **Department Breakdown**
   - Group data by job titles and team assignments
   - Calculate department-specific performance metrics
   - Identify high-performing and underperforming areas

### Data Processing Rules

- **Timezone Handling:** All calculations performed in TongPlace local timezone
- **Weekend Processing:** Configurable inclusion/exclusion of weekend data
- **Missing Data:** Handle incomplete records with appropriate defaults
- **Outlier Detection:** Identify and flag unusual attendance patterns

### Performance Optimizations

- **Caching Strategy:** Cache frequently requested analytics for 15 minutes
- **Pagination:** Large datasets returned with cursor-based pagination
- **Async Processing:** Complex calculations performed asynchronously when possible

## 7. Error Handling

### HTTP Status Codes

| Code | Scenario | Description |
|------|----------|-------------|
| 200 | Success | Analytics data retrieved successfully |
| 400 | Bad Request | Invalid parameters, date range errors |
| 401 | Unauthorized | Invalid or missing JWT token |
| 403 | Forbidden | Insufficient permissions for contractor data |
| 404 | Not Found | Contractor or TongPlace not found |
| 422 | Unprocessable Entity | Business rule violations |
| 500 | Internal Error | Database or calculation error |
| 503 | Service Unavailable | Analytics service temporarily unavailable |

### Business Rule Validations

- **Date Range Limits:** Maximum 365-day range for detailed analytics
- **Data Availability:** Minimum 1-day data requirement for meaningful analytics
- **Permission Scope:** Users can only access data within their hierarchy level
- **Real-time Limits:** Recent data may have slight delays due to processing

## 8. Database Operations

### Primary Query Operations

1. **Attendance Data Aggregation**
   ```sql
   SELECT 
     DATE(attendanceTimeLocal) as attendance_date,
     COUNT(*) as total_attendances,
     COUNT(DISTINCT userUUID) as unique_workers,
     SUM(CASE WHEN TIME(attendanceTimeLocal) <= '09:00:00' THEN 1 ELSE 0 END) as on_time_arrivals,
     SUM(CASE WHEN leaveWorkTime IS NOT NULL THEN 1 ELSE 0 END) as completed_shifts,
     AVG(TIMESTAMPDIFF(HOUR, attendanceTime, leaveWorkTime)) as avg_work_hours
   FROM tong_place_attendance 
   WHERE tongPlaceUUID = ? 
     AND contractorUUID = ?
     AND attendanceTimeLocal BETWEEN ? AND ?
   GROUP BY DATE(attendanceTimeLocal)
   ORDER BY attendance_date
   ```

2. **Department Performance Analysis**
   ```sql
   SELECT 
     jt.name as department,
     COUNT(DISTINCT tpa.userUUID) as worker_count,
     COUNT(*) as total_attendances,
     AVG(CASE WHEN tpa.leaveWorkTime IS NOT NULL 
         THEN TIMESTAMPDIFF(HOUR, tpa.attendanceTime, tpa.leaveWorkTime) 
         ELSE NULL END) as avg_work_hours,
     COUNT(aa.uuid) as safety_incidents
   FROM tong_place_attendance tpa
   JOIN job_title jt ON tpa.jobTitleUUID = jt.uuid
   LEFT JOIN attendance_accident aa ON tpa.uuid = aa.tongPlaceAttendanceUUID
   WHERE tpa.tongPlaceUUID = ? 
     AND tpa.contractorUUID = ?
     AND tpa.attendanceTimeLocal BETWEEN ? AND ?
   GROUP BY jt.uuid, jt.name
   ```

3. **Trend Calculation Queries**
   ```sql
   SELECT 
     WEEK(attendanceTimeLocal) as week_number,
     COUNT(*) as weekly_attendances,
     COUNT(DISTINCT userUUID) as weekly_unique_workers
   FROM tong_place_attendance
   WHERE tongPlaceUUID = ? 
     AND contractorUUID = ?
     AND attendanceTimeLocal >= DATE_SUB(NOW(), INTERVAL 12 WEEK)
   GROUP BY YEAR(attendanceTimeLocal), WEEK(attendanceTimeLocal)
   ORDER BY YEAR(attendanceTimeLocal), WEEK(attendanceTimeLocal)
   ```

### Query Optimization

- **Composite Indexes:** (tongPlaceUUID, contractorUUID, attendanceTimeLocal)
- **Covering Indexes:** Include commonly selected columns in index
- **Partitioning:** Date-based partitioning for historical data
- **Materialized Views:** Pre-calculated statistics for common queries

## 9. Integration Points

### Internal Service Dependencies

- **ContractorsService:** Contractor information and validation
- **TongPlacesService:** Site information and timezone data
- **TongPlaceAttendancesService:** Core attendance data access
- **AttendanceCountsService:** Pre-calculated statistics and aggregations
- **JobTitlesService:** Department and role information

### External Service Integrations

- **Business Intelligence Platform:** Export analytics data for advanced reporting
- **HR Management System:** Integration with payroll and performance systems
- **Project Management Tools:** Workforce planning and resource allocation
- **Compliance Systems:** Regulatory reporting and audit trail maintenance

### Data Export Capabilities

- **CSV Export:** Detailed analytics data in spreadsheet format
- **PDF Reports:** Formatted executive reports with visualizations
- **API Webhooks:** Real-time analytics updates to external systems
- **Data Warehouse:** Bulk export for business intelligence platforms

## 10. Performance Considerations

### Caching Strategy

- **Query Result Cache:** 15-minute cache for complex analytics queries
- **Aggregation Cache:** 1-hour cache for daily/weekly/monthly summaries
- **Metadata Cache:** 24-hour cache for contractor and TongPlace information
- **User Permission Cache:** 30-minute cache for role-based access control

### Database Performance

- **Index Optimization:**
  - Composite indexes for multi-column filtering
  - Partial indexes for active records only
  - Function-based indexes for date calculations

- **Query Performance:**
  - Limit result sets with appropriate date ranges
  - Use EXPLAIN PLAN for query optimization
  - Implement query result pagination for large datasets

### Scalability Measures

- **Horizontal Scaling:** Read replicas for analytics queries
- **Data Archiving:** Historical data moved to separate analytics database
- **Asynchronous Processing:** Complex calculations moved to background jobs
- **Load Balancing:** Distribute analytics load across multiple instances

### Monitoring Metrics

- **Response Time:** Target < 2 seconds for complex analytics queries
- **Cache Hit Rate:** Target > 80% cache hit rate for repeated queries
- **Data Freshness:** Analytics data updated within 15 minutes of source changes
- **Resource Utilization:** Monitor CPU and memory usage during analytics calculations

## 11. Security & Compliance

### Data Protection

- **Sensitive Data Handling:** Secure processing of personal work data
- **Data Anonymization:** Option to anonymize individual worker details
- **Access Logging:** Complete audit trail of analytics data access
- **Data Retention:** Compliance with data retention policies and regulations

### Security Measures

- **Role-Based Access Control:** Multi-level permission validation
- **Data Filtering:** Automatic filtering based on user permissions
- **Query Injection Prevention:** Parameterized queries and input validation
- **Rate Limiting:** Prevent abuse of analytics endpoints

### Compliance Requirements

- **Labor Law Compliance:** Accurate reporting for regulatory requirements
- **Data Privacy Regulations:** GDPR/local privacy law compliance
- **Audit Standards:** SOX-compliant audit trails for analytics access
- **Industry Standards:** Construction industry reporting standards compliance

### Business Continuity

- **Data Backup:** Regular backup of analytics data and calculations
- **Disaster Recovery:** Cross-region replication for critical analytics
- **Service Redundancy:** Multiple analytics service instances for high availability
- **Emergency Access:** Alternative reporting methods during system outages

---

**API Version:** v1  
**Last Updated:** 2025-01-15  
**Responsible Team:** Analytics & Reporting Team  
**Support Contact:** analytics-support@hyeonjangtong.com