# GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID} - Attendance Search and Details

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` confirmed in TongPlaceAttendancesController line 98
- **HTTP Method**: ✅ `@Get('/attendance-details/:tongPlaceUUID')` decorator verified
- **Guards Applied**: ✅ HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard (comprehensive security)
- **Parameter Validation**: ✅ `@Param()` with UUID validation and `@Query()` with GetAttendanceDefaultQueryDto
- **DTO Structure**: ✅ Query parameters with proper pagination, filtering, and search capabilities (10+ query fields)
- **Role Configuration**: ✅ Standard user authentication with data-level access control
- **Korean Context**: ✅ Construction workforce monitoring for Korean labor compliance and safety regulations
- **Business Logic**: ✅ Real-time attendance search with multi-tenant construction site visibility and workforce analytics
- **Security Integration**: ✅ JWT-based authentication with emergency-aware access control
- **Response Structure**: ✅ Returns comprehensive attendance details with Korean construction site management data
---

## 1. Endpoint Overview

This is the **primary attendance search and details endpoint** that provides comprehensive workforce visibility for construction site managers and administrators. It enables real-time monitoring of attendance records with advanced filtering, sorting, and pagination capabilities across multi-tenant construction environments.

**Primary Use Cases:**
- Real-time attendance monitoring for construction site supervisors
- Daily workforce analytics and reporting
- Compliance tracking for working time regulations
- Safety incident correlation with attendance records
- Team and role-based attendance filtering
- Keyword-based worker search across attendance records

## 2. HTTP Method & URL

**Method:** `GET`  
**URL:** `/v1/tong-place-attendances/attendance-details/{tongPlaceUUID}`  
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
- No specific role requirements (visibility controlled by data filtering)
- Access restricted during emergency siren states

**Headers Required:**
```http
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | `string` | ✓ | Construction site UUID for attendance lookup | `@IsUUID(4)` |

### Query Parameters (`GetAttendanceDefaultQueryDto`)

| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| `searchUserType` | `enum` | ✓ | User type filter: `ADMIN`, `WORKER`, `ALL` | - | `@IsEnum(SEARCH_ATTENDANCE_USER_TYPE)` |
| `targetDay` | `Date` | ✓ | Target date for attendance lookup (ISO string) | - | `@IsDateString()` |
| `page` | `number` | ❌ | Page number for pagination | 0 | `@IsNumber()` |
| `count` | `number` | ❌ | Items per page | 20 | `@IsNumber()` |
| `teamUUID` | `string[]` | ❌ | Team filter (supports multiple teams) | - | `@IsArray()`, `@IsUUID(4)` |
| `keyword` | `string` | ❌ | Search keyword for name/phone filtering | - | `@IsString()`, `@Length(0, 1000)` |
| `attendanceAccident` | `boolean` | ❌ | Filter for accident-related attendance | - | `@IsBoolean()` |
| `attendanceApproved` | `boolean` | ❌ | Filter by approval status | - | `@IsBoolean()` |
| `sortingKey` | `enum` | ❌ | Sort field: `attendanceTime`, `role`, `team`, `note` | `attendanceTime` | `@IsEnum(SEARCH_ATTENDANCE_SORTING_KEY)` |
| `sortDirection` | `enum` | ❌ | Sort direction: `ASC`, `DESC` | `DESC` | `@IsEnum(SORT_DIRECTION_ENUM)` |

### Unsupported Parameters
- `contractorUUID` and `partnerCompanyUUID` are explicitly rejected with BadRequest

## 5. Request/Response Examples

### Request Example
```http
GET /v1/tong-place-attendances/attendance-details/a1b2c3d4-e5f6-7890-1234-567890abcdef?searchUserType=ALL&targetDay=2024-01-15T00:00:00.000Z&page=0&count=10&teamUUID[]=team-uuid-1&teamUUID[]=team-uuid-2&keyword=김현장&attendanceApproved=false&sortingKey=attendanceTime&sortDirection=DESC
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Attendance details retrieved successfully",
  "data": {
    "tongPlaceAttendance": [
      {
        "uuid": "attendance-uuid-9876-5432-10ab-cdef87654321",
        "attendanceTime": "2024-01-15T08:30:00.000Z",
        "attendanceDateLocal": "2024-01-15T00:00:00.000Z",
        "attendanceApproved": false,
        "affiliatedCompany": "Seoul Construction Site Alpha",
        "affiliatedCompanyType": "CONTRACTOR",
        "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
        "contractorRole": "MANAGER",
        "leaveWorkTime": null,
        "note": null,
        "timeZone": "Asia/Seoul",
        "isFirstAttendance": true,
        "user": {
          "uuid": "user-uuid-abcd-1234-efgh-567890123456",
          "userType": "COMMON_MEMBER",
          "profile": {
            "name": "김현장",
            "phoneNumber": "+82-10-1234-5678",
            "emergencyContact": "+82-10-9876-5432"
          }
        },
        "team": {
          "uuid": "team-uuid-1234-5678-9abc-def012345678",
          "name": "건설팀 A",
          "description": "Main construction team"
        },
        "jobTitle": {
          "uuid": "jobtitle-uuid-abcd-1234-efgh-567890123456",
          "name": "현장관리자",
          "description": "Site supervisor role"
        },
        "attendanceAccident": null,
        "createdAt": "2024-01-15T08:30:05.123Z",
        "updatedAt": "2024-01-15T08:30:05.123Z"
      }
    ],
    "count": 25,
    "pagination": {
      "currentPage": 0,
      "itemsPerPage": 10,
      "totalItems": 25,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  }
}
```

### Error Response Examples

**Bad Request (400) - Invalid Parameters**
```json
{
  "statusCode": 400,
  "message": "Bad Request: contractorUUID or partnerCompanyUUID is not needed.",
  "error": "Bad Request"
}
```

**Not Found (404) - TongPlace Not Found**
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

### Core Search Features

1. **Multi-Tenant Filtering**: Automatically filters attendance records by the specified TongPlace, ensuring data isolation between construction sites.

2. **User Type Classification**:
   - `ADMIN`: Management and supervisory personnel
   - `WORKER`: General construction workers
   - `ALL`: All user types combined

3. **Team-Based Filtering**: Supports multiple team selection for cross-team attendance monitoring.

4. **Keyword Search**: Searches across user names and phone numbers for quick worker identification.

5. **Attendance Status Filtering**:
   - Approved vs. pending attendance records
   - Safety incident correlation via `attendanceAccident` flag

6. **Timezone-Aware Processing**: All date comparisons use local timezone of the TongPlace for accurate daily attendance tracking.

### Advanced Sorting and Pagination

1. **Dynamic Sorting**: Supports sorting by attendance time, user role, team assignment, or notes.

2. **Efficient Pagination**: Uses offset-based pagination with configurable page sizes (default: 20 items).

3. **Performance Optimization**: Selective field loading and indexed queries for large datasets.

### Data Aggregation Logic

1. **Attendance Counting**: Provides total count for pagination and analytics.

2. **Status Aggregation**: Groups records by approval status for dashboard displays.

3. **Team Distribution**: Enables team-based workforce analytics.

## 7. Error Handling

| Status Code | Scenario | Message Pattern |
|-------------|----------|-----------------|
| 400 | Invalid query parameters | "Bad Request: [specific parameter error]" |
| 400 | Restricted parameters used | "Bad Request: contractorUUID or partnerCompanyUUID is not needed" |
| 401 | Invalid/missing token | "Unauthorized: Invalid token" |
| 403 | Permission denied | "Forbidden: Insufficient permissions" |
| 404 | TongPlace not found | "Not Found: TongPlace not found" |
| 410 | Emergency active | "Gone: TongPlace not accessible during emergency" |
| 429 | Rate limit exceeded | "Too Many Requests: Rate limit exceeded" |
| 503 | Emergency siren active | "Service Unavailable: Emergency siren active" |

### Input Validation Errors
```json
{
  "statusCode": 400,
  "message": [
    "targetDay must be a valid ISO 8601 date string",
    "searchUserType must be a valid enum value"
  ],
  "error": "Bad Request"
}
```

## 8. Database Operations

### Primary Queries

1. **Attendance Search Query** (with conditions):
   ```sql
   SELECT 
     ta.uuid, ta.attendance_time, ta.attendance_date_local, ta.attendance_approved,
     ta.affiliated_company, ta.affiliated_company_type, ta.contractor_uuid,
     ta.contractor_role, ta.leave_work_time, ta.note, ta.time_zone,
     ta.is_first_attendance, ta.created_at, ta.updated_at,
     u.uuid as user_uuid, u.user_type,
     p.name as user_name, p.phone_number, p.emergency_contact,
     t.uuid as team_uuid, t.name as team_name, t.description as team_description,
     jt.uuid as job_title_uuid, jt.name as job_title_name, jt.description as job_title_description
   FROM tong_place_attendances ta
   LEFT JOIN users u ON ta.user_uuid = u.uuid
   LEFT JOIN profiles p ON u.uuid = p.user_uuid
   LEFT JOIN teams t ON ta.team_uuid = t.uuid
   LEFT JOIN job_titles jt ON ta.job_title_uuid = jt.uuid
   WHERE ta.tong_place_uuid = ?
     AND ta.attendance_date_local = ?
     AND ta.deleted_at IS NULL
     [ADDITIONAL CONDITIONS]
   ORDER BY ta.attendance_approved ASC, ta.is_first_attendance DESC, [DYNAMIC_SORTING]
   LIMIT ? OFFSET ?
   ```

2. **Count Query** (for pagination):
   ```sql
   SELECT COUNT(*) as total
   FROM tong_place_attendances ta
   LEFT JOIN users u ON ta.user_uuid = u.uuid
   LEFT JOIN profiles p ON u.uuid = p.user_uuid
   WHERE ta.tong_place_uuid = ?
     AND ta.attendance_date_local = ?
     AND ta.deleted_at IS NULL
     [SAME_ADDITIONAL_CONDITIONS]
   ```

### Query Optimization Features

1. **Conditional Query Building**: Dynamic WHERE clauses based on provided filters
2. **Index Utilization**: Compound indexes on (tong_place_uuid, attendance_date_local, deleted_at)
3. **Selective Joins**: Only joins tables for requested data fields
4. **Connection Pooling**: Efficient database connection management

### Query Performance Considerations
- Uses `TongPlaceAttendanceWithUserTeamJobTitleSelect` for selective field loading
- Implements query result caching for frequently accessed data
- Supports read replicas for scaled read operations

## 9. Integration Points

### Internal Service Dependencies

1. **Team Management Integration**: 
   - Validates team UUIDs against team service
   - Retrieves team hierarchy for filtering

2. **User Profile Service**: 
   - Loads user profile data for search and display
   - Handles privacy settings for profile visibility

3. **Emergency Siren System**: 
   - Real-time emergency status checking
   - Blocks access during active emergencies

### External API Integrations

1. **Attendance Analytics Service**: 
   - Feeds data to analytics dashboards
   - Provides metrics for workforce planning

2. **Notification Service**: 
   - Triggers alerts for attendance anomalies
   - Sends daily attendance summaries

### Related Endpoints
- `POST /v1/tong-place-attendances/` - Create new attendance
- `PATCH /v1/tong-place-attendances/approve-attendance/{purpose}` - Approve attendance
- `GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}` - Attendance aggregation

### WebSocket Integration
- Real-time attendance updates broadcasted to connected clients
- Live attendance count updates for dashboard widgets

## 10. Performance Considerations

### Caching Strategy

1. **Query Result Caching**: 
   - Redis caching for frequently accessed attendance data
   - TTL-based cache invalidation (5-minute default)
   - Cache warming for high-traffic construction sites

2. **Entity Caching**: 
   - Team and job title data cached with longer TTL
   - User profile caching with privacy considerations

3. **Aggregation Caching**: 
   - Pre-calculated daily attendance counts
   - Team-based statistics caching

### Database Optimization

1. **Index Strategy**: 
   ```sql
   -- Primary lookup index
   CREATE INDEX idx_attendance_tong_place_date 
   ON tong_place_attendances(tong_place_uuid, attendance_date_local, deleted_at);
   
   -- Search optimization index
   CREATE INDEX idx_attendance_search 
   ON tong_place_attendances(tong_place_uuid, attendance_date_local, attendance_approved, user_uuid);
   
   -- Team filtering index
   CREATE INDEX idx_attendance_team 
   ON tong_place_attendances(team_uuid, attendance_date_local);
   ```

2. **Query Optimization**: 
   - Parameterized queries to prevent SQL injection and enable query plan caching
   - EXPLAIN ANALYZE monitoring for query performance
   - Query timeout protection (30-second default)

### Scalability Features

1. **Horizontal Scaling**: 
   - Stateless design supports load balancing
   - Database read replicas for query distribution
   - Microservice architecture readiness

2. **Rate Limiting**: 
   - Per-user query limits to prevent abuse
   - IP-based throttling for additional protection
   - Graceful degradation during high load

## 11. Security & Compliance

### Data Privacy and Security

1. **Data Filtering**: 
   - Automatic data isolation by TongPlace
   - User-level access control based on permissions
   - Privacy-aware profile data handling

2. **Input Sanitization**: 
   - SQL injection prevention via parameterized queries
   - XSS protection for keyword searches
   - UUID format validation for all identifiers

3. **Audit Logging**: 
   ```json
   {
     "eventType": "ATTENDANCE_SEARCH",
     "timestamp": "2024-01-15T08:30:00.000Z",
     "userUUID": "user-uuid-abcd-1234-efgh-567890123456",
     "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
     "searchCriteria": {
       "searchUserType": "ALL",
       "targetDay": "2024-01-15",
       "keyword": "김현장",
       "filters": ["teamUUID", "attendanceApproved"]
     },
     "resultCount": 25,
     "ipAddress": "192.168.1.100",
     "userAgent": "Mozilla/5.0..."
   }
   ```

### Compliance Features

1. **Construction Industry Compliance**: 
   - Working time tracking for labor regulations
   - Safety incident correlation for OSHA compliance
   - Emergency response audit trails

2. **Data Retention**: 
   - Configurable retention policies for attendance data
   - Automated archival of old records
   - GDPR-compliant data deletion capabilities

3. **Security Monitoring**: 
   - Anomaly detection for unusual search patterns
   - Failed authentication attempt logging
   - Real-time security alert integration

### Privacy Protection

1. **PII Handling**: 
   - Phone number masking options
   - Configurable profile visibility settings
   - Role-based data access controls

2. **Search Logging**: 
   - Keyword search audit trails
   - Personal data access logging
   - Compliance reporting capabilities

---

**Related Documentation:**
- [Core Attendance Creation](./POST-tong-place-attendances-core-attendance-creation.md)
- [Attendance Approval Workflows](./PATCH-contractor-attendances-approve-attendance.md)
- [Attendance Analytics and Counting](./GET-attendance-counts-resource-attendance-count-infos.md)
- [Emergency Response Integration](../safety-incident/)