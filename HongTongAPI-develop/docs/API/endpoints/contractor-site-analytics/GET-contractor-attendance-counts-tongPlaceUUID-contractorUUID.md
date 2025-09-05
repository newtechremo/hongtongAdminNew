# GET /v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}

## Overview
**Single Construction Site Contractor Performance Analytics API** - Retrieves comprehensive attendance count analytics for a specific contractor at a particular construction site within a specified date range. This critical contractor analytics endpoint provides real-time operational intelligence for construction workforce management, enabling site-specific performance tracking, resource optimization, and operational reporting across 625,000+ construction workers.

## Business Context
This API supports enterprise contractor workforce analytics by providing granular attendance analytics for individual contractors at specific construction sites. It enables construction business managers to:
- Monitor contractor performance at individual construction sites
- Track site-specific workforce attendance patterns and trends  
- Generate operational intelligence for resource allocation and planning
- Support regulatory compliance and audit requirements for construction projects
- Enable data-driven decision making for contractor performance management
- Provide insights for construction project optimization and workforce efficiency

## Endpoint Details
- **Method**: `GET`
- **Path**: `/v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}`
- **Controller**: `ContractorAttendanceCountsController.getContractorAttendanceCountsWithRange`
- **Service**: `ContractorAttendanceCountsService.getContractorAttendanceCountsWithRange`

## Authentication & Authorization
### Authentication
- **Type**: Bearer Token (JWT)
- **Guard**: `JWTUserGuard` 
- **Header**: `Authorization: Bearer <jwt_token>`

### Role-Based Access Control
- **Guard**: `RoleGuard` with hierarchical access control
- **Supported Roles**:
  - **Contractor Level** (Hierarchy: 0): `ADMIN`, `OWNER`, `CO_OWNER`, `MANAGER`, `VIEWER`
  - **Partner Company Level** (Hierarchy: 1): `ADMIN`, `OWNER`, `CO_OWNER`, `MANAGER`, `VIEWER` 
  - **TongPlace Level** (Hierarchy: 2): `ADMIN`, `OWNER`, `CO_OWNER`, `MANAGER`, `VIEWER`

### Security Guards
- `HealthStatusCheckGuard` - System health verification
- `EmergencySirenGuard` - Emergency situation access control

## Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID | Yes | Construction site UUID for site-specific analytics |
| `contractorUUID` | UUID | Yes | Contractor UUID for workforce performance tracking |

### Query Parameters  
| Parameter | Type | Required | Format | Description |
|-----------|------|----------|---------|-------------|
| `startDate` | Date | Yes | ISO 8601 (UTC-0) | Analytics period start date |
| `endDate` | Date | Yes | ISO 8601 (UTC-0) | Analytics period end date |
| `page` | Number | No | Integer | Page number for pagination (default: 1) |
| `count` | Number | No | Integer | Items per page (default: from PageNation) |

## Request Example
```bash
GET /v1/contractor-attendance-counts/a1b2c3d4-e5f6-7890-abcd-ef1234567890/b2c3d4e5-f6g7-8901-bcde-f23456789012?startDate=2024-01-01T00:00:00.000Z&endDate=2024-01-31T23:59:59.999Z&page=1&count=20

Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Response Format

### Success Response (200 OK)
```json
{
  "contractorAttendanceCount": [
    {
      "id": 12345,
      "uuid": "c3d4e5f6-g7h8-9012-cdef-g34567890123",
      "targetDay": "2024-01-01T00:00:00.000Z",
      "targetDayUTC": "2024-01-01T00:00:00.000Z", 
      "totalAttendanceCount": 45,
      "firstAttendanceCount": 8,
      "regularAttendanceCount": 37,
      "overtimeAttendanceCount": 12,
      "nightWorkCount": 3,
      "holidayWorkCount": 0,
      "leaveWorkCount": 42,
      "contractor": {
        "uuid": "b2c3d4e5-f6g7-8901-bcde-f23456789012",
        "name": "ABC Construction Co.",
        "businessRegisterNumber": "123-45-67890"
      },
      "tongPlace": {
        "uuid": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        "name": "Downtown Office Complex",
        "address": "123 Business District",
        "timeZoneLocale": "Asia/Seoul"
      }
    }
  ],
  "count": 31
}
```

### Response Schema
| Field | Type | Description |
|-------|------|-------------|
| `contractorAttendanceCount` | Array | Array of daily attendance count records |
| `contractorAttendanceCount[].id` | Number | Database primary key |
| `contractorAttendanceCount[].uuid` | UUID | Unique attendance count record identifier |
| `contractorAttendanceCount[].targetDay` | DateTime | Target date in construction site timezone |
| `contractorAttendanceCount[].targetDayUTC` | DateTime | Target date in UTC timezone |
| `contractorAttendanceCount[].totalAttendanceCount` | Number | Total worker attendance count for the day |
| `contractorAttendanceCount[].firstAttendanceCount` | Number | First-time attendees count |
| `contractorAttendanceCount[].regularAttendanceCount` | Number | Regular shift attendance count |
| `contractorAttendanceCount[].overtimeAttendanceCount` | Number | Overtime work attendance count |
| `contractorAttendanceCount[].nightWorkCount` | Number | Night shift work count |
| `contractorAttendanceCount[].holidayWorkCount` | Number | Holiday work attendance count |
| `contractorAttendanceCount[].leaveWorkCount` | Number | Workers who completed their shift |
| `contractorAttendanceCount[].contractor` | Object | Contractor organization details |
| `contractorAttendanceCount[].tongPlace` | Object | Construction site details |
| `count` | Number | Total number of records in the date range |

## Technical Implementation

### Data Flow
1. **Request Validation**: JWT authentication, role verification, parameter validation
2. **Date Processing**: Convert dates to construction site timezone using moment.js
3. **Database Query**: Execute transactional query with `executeQueryWithTransaction`
4. **Data Aggregation**: Retrieve attendance count records with contractor/site details
5. **Response Formation**: Format data with pagination and return analytics

### Database Operations
- **Primary Table**: `contractor_attendance_counts`
- **Related Tables**: `contractors`, `tong_places`
- **Query Type**: Range-based aggregation with date filtering
- **Transaction**: Uses `executeQueryWithTransaction` for data consistency
- **Timezone Handling**: Converts dates to local construction site timezone

### Performance Considerations
- **Indexing**: Date range queries optimized with database indexes
- **Pagination**: Configurable page size for large datasets
- **Caching**: Results may be cached for frequently accessed date ranges
- **Transaction Management**: Ensures data consistency across related tables

## Business Logic

### Analytics Processing
- **Date Range Analysis**: Calculates attendance patterns across specified period
- **Site-Specific Metrics**: Provides contractor performance at individual construction sites
- **Workforce Intelligence**: Generates insights for operational decision making
- **Compliance Reporting**: Supports regulatory and audit requirements

### Operational Intelligence
- **Performance Tracking**: Monitor contractor efficiency and attendance patterns
- **Resource Optimization**: Identify opportunities for workforce allocation improvements
- **Trend Analysis**: Track seasonal and project-specific attendance variations
- **Quality Metrics**: Evaluate contractor reliability and consistency

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid date range or UUID format",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "JWT token is missing or invalid",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to access contractor attendance data",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor or construction site not found",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request processing timeout",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Resource no longer available",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Rate limit exceeded",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error during attendance analytics processing",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Usage Examples

### Daily Performance Analysis
```javascript
// Retrieve daily attendance analytics for January 2024
const response = await fetch('/v1/contractor-attendance-counts/site-uuid/contractor-uuid?startDate=2024-01-01T00:00:00.000Z&endDate=2024-01-31T23:59:59.999Z', {
  headers: {
    'Authorization': 'Bearer <jwt_token>'
  }
});
const analytics = await response.json();

// Calculate average daily attendance
const avgAttendance = analytics.contractorAttendanceCount.reduce((sum, day) => 
  sum + day.totalAttendanceCount, 0) / analytics.count;

console.log(`Average daily attendance: ${avgAttendance}`);
```

### Operational Intelligence Dashboard
```javascript
// Multi-metric performance analysis
const performanceMetrics = analytics.contractorAttendanceCount.map(day => ({
  date: day.targetDay,
  attendance: day.totalAttendanceCount,
  efficiency: (day.leaveWorkCount / day.totalAttendanceCount * 100).toFixed(2),
  overtime: day.overtimeAttendanceCount,
  newWorkers: day.firstAttendanceCount
}));

// Identify peak performance days
const peakPerformance = performanceMetrics.reduce((max, day) => 
  day.attendance > max.attendance ? day : max
);
```

## Integration Notes

### Frontend Integration
- **Dashboard Analytics**: Real-time contractor performance visualization
- **Reporting Systems**: Automated report generation and delivery
- **Mobile Applications**: Field manager access to attendance analytics
- **Business Intelligence**: Integration with BI tools for advanced analytics

### System Integration
- **ERP Systems**: Workforce data synchronization
- **Payroll Systems**: Attendance-based compensation calculation
- **Compliance Systems**: Regulatory reporting and audit trail
- **Project Management**: Resource allocation and planning support

## Related Endpoints
- `GET /v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}` - Multi-site contractor analytics
- `GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail` - Comprehensive site details
- `GET /v1/tong-place-attendance-counts/{tongPlaceUUID}` - Site-wide attendance analytics
- `GET /v1/partner-company-attendance-counts/{tongPlaceUUID}/{partnerCompanyUUID}` - Partner company analytics

## Data Governance
- **Retention Policy**: Attendance data retained according to compliance requirements
- **Access Control**: Role-based access with hierarchical permissions
- **Data Privacy**: PII protection and GDPR compliance
- **Audit Trail**: Complete logging of data access and modifications

## Performance Benchmarks
- **Response Time**: < 200ms for typical date ranges
- **Throughput**: Supports 1000+ concurrent requests
- **Data Volume**: Efficiently handles multi-year historical data
- **Scalability**: Horizontally scalable with read replicas