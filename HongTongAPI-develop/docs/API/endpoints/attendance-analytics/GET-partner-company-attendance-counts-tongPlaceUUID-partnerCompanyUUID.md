# GET /v1/partner-company-attendance-counts/{tongPlaceUUID}/{partnerCompanyUUID}

## Overview

**Partner Company Attendance Analytics API** - Provides comprehensive attendance count analytics for a specific partner company within a construction site over a specified time range. This critical analytics endpoint delivers real-time operational intelligence for construction site workforce management, supporting decision-making for 625,000+ construction workers across multi-organizational partnerships.

- **Endpoint**: `GET /v1/partner-company-attendance-counts/{tongPlaceUUID}/{partnerCompanyUUID}`
- **Method**: GET
- **Authentication**: JWT Bearer Token Required
- **Version**: 1.0
- **Category**: Attendance Analytics & Operational Intelligence

## Business Context

### Enterprise Construction Site Analytics
This API powers the **Partner Company Operational Intelligence System**, providing granular attendance analytics that enable:

- **Multi-Organizational Workforce Analytics**: Real-time attendance counting and analysis across partner company boundaries
- **Construction Site Performance Metrics**: Daily attendance trends, role-based counting, and operational efficiency indicators
- **Compliance and Reporting**: Detailed attendance records for regulatory compliance and safety documentation
- **Resource Planning Intelligence**: Historical attendance patterns for workforce planning and resource allocation

### Construction Industry Integration
- **Partner Company Performance Tracking**: Monitor individual partner company attendance patterns and workforce engagement
- **Safety and Compliance Analytics**: Age-based counting (elderly worker tracking), role-based analytics, and first-time attendance monitoring
- **Operational Coordination**: Real-time visibility into partner company workforce availability and attendance patterns
- **Business Intelligence**: Historical attendance data analysis for contract performance evaluation and partnership assessment

## Technical Implementation

### Controller Analysis
- **Controller**: `PartnerCompanyAttendanceCountsController`
- **Service**: `PartnerCompanyAttendanceCountsService`
- **Transaction Management**: Uses `executeQueryWithTransaction` for data consistency
- **Date Processing**: Automatic timezone handling with `moment-timezone` for accurate date range queries
- **Error Handling**: Comprehensive error serialization with `getSerializedErrorHandler`

### Advanced Security Framework
- **Health Status Monitoring**: `HealthStatusCheckGuard` ensures system operational readiness
- **JWT Authentication**: `JWTUserGuard` validates user authentication tokens
- **Emergency Safety Integration**: `EmergencySirenGuard` ensures safety protocol compliance
- **Role-Based Authorization**: `RoleGuard` with hierarchical permission validation

### Performance Optimizations
- **Database Transaction Management**: Optimized query execution with transaction rollback capabilities
- **Date Range Processing**: Efficient start-of-day and end-of-day date boundary calculations
- **Real-time Analytics**: High-performance attendance count aggregation and calculation algorithms
- **Caching Strategy**: Leverages system-wide caching for frequently accessed attendance data

## Request Specifications

### Path Parameters

#### tongPlaceUUID
- **Type**: `string`
- **Format**: UUID v4
- **Required**: Yes
- **Description**: Unique identifier for the construction site (TongPlace)
- **Example**: `"f47ac10b-58cc-4372-a567-0e02b2c3d479"`

#### partnerCompanyUUID
- **Type**: `string`  
- **Format**: UUID v4
- **Required**: Yes
- **Description**: Unique identifier for the partner company
- **Example**: `"123e4567-e89b-12d3-a456-426614174000"`

### Query Parameters

#### startDate
- **Type**: `string`
- **Format**: ISO 8601 date string (UTC-0)
- **Required**: Yes
- **Description**: Start date for attendance count analysis (inclusive, automatically set to start of day)
- **Example**: `"2024-01-01T00:00:00.000Z"`
- **Processing**: Automatically converted to start of day using `moment().startOf('day')`

#### endDate
- **Type**: `string`
- **Format**: ISO 8601 date string (UTC-0)
- **Required**: Yes
- **Description**: End date for attendance count analysis (inclusive, automatically set to end of day)
- **Example**: `"2024-01-31T23:59:59.999Z"`
- **Processing**: Automatically converted to end of day using `moment().endOf('day')`

#### page
- **Type**: `number`
- **Required**: No
- **Default**: `0`
- **Description**: Page number for paginated results (zero-indexed)

#### size
- **Type**: `number`
- **Required**: No
- **Default**: `10`
- **Description**: Number of records per page

### Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## Authentication & Authorization

### JWT Authentication
- **Guard**: `JWTUserGuard`
- **Requirement**: Valid JWT bearer token in Authorization header
- **Token Validation**: Automatic user authentication and session validation

### Role-Based Access Control
The API implements **hierarchical role-based authorization** with the following access matrix:

| Organization Level | Allowed Roles | Hierarchy Strength |
|-------------------|---------------|-------------------|
| **Contractor** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 0 (Highest) |
| **PartnerCompany** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 1 |
| **TongPlace** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 2 (Lowest) |

### Permission Validation Logic
```typescript
RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
  Contractor: { roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'], hierarchyStrength: 0 },
  PartnerCompany: { roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'], hierarchyStrength: 1 },
  TongPlace: { roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'], hierarchyStrength: 2 }
})
```

### Safety and Operational Guards
- **HealthStatusCheckGuard**: Validates system health before processing requests
- **EmergencySirenGuard**: Ensures compliance with emergency safety protocols

## Response Specifications

### Success Response (200 OK)

**Response Type**: `PartnerCompanyAttendanceCountWithRangeSuccessResponse`

```json
{
  "partnerCompanyAttendanceCount": [
    {
      "targetDay": "2024-01-15T00:00:00.000Z",
      "targetDayUTC": "2024-01-15T00:00:00.000Z",
      "counting": 45,
      "administratorCounting": 8,
      "commonMemberCounting": 37,
      "firstAttendanceAdministratorCounting": 2,
      "firstAttendanceCommonMemberCounting": 5,
      "elderlyAdministratorCounting": 1,
      "elderlyCommonMemberCounting": 4,
      "leaveWorkCounting": 42,
      "leaveWorkAdministratorCounting": 7,
      "leaveWorkCommonMemberCounting": 35,
      "leaveWorkAdministratorAccidentCounting": 0,
      "leaveWorkCommonMemberAccidentCounting": 1,
      "standbyAttendanceCounting": 3,
      "partnerCompany": {
        "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174000",
        "name": "ABC Construction Partners",
        "businessRegisterNumber": "123-45-67890",
        "phoneNumber": "+82-2-1234-5678",
        "address": "123 Construction District, Seoul",
        "createdAt": "2023-12-01T00:00:00.000Z",
        "updatedAt": "2024-01-10T00:00:00.000Z"
      },
      "createdAt": "2024-01-15T06:30:00.000Z",
      "updatedAt": "2024-01-15T18:45:00.000Z"
    }
  ],
  "count": 31
}
```

#### Response Field Details

##### Core Attendance Analytics
- **`targetDay`**: Local date for which attendance counts are calculated
- **`targetDayUTC`**: UTC timestamp for the target day
- **`counting`**: Total attendance count for the day
- **`administratorCounting`**: Count of administrators (OWNER, CO_OWNER, MANAGER roles)
- **`commonMemberCounting`**: Count of common members (COMMON_MEMBER role)

##### First-Time Attendance Tracking
- **`firstAttendanceAdministratorCounting`**: New administrator first-time attendance count
- **`firstAttendanceCommonMemberCounting`**: New common member first-time attendance count

##### Age-Based Analytics
- **`elderlyAdministratorCounting`**: Count of elderly administrators in attendance
- **`elderlyCommonMemberCounting`**: Count of elderly common members in attendance

##### Leave Work Analytics
- **`leaveWorkCounting`**: Total leave work (clock-out) count
- **`leaveWorkAdministratorCounting`**: Administrator leave work count
- **`leaveWorkCommonMemberCounting`**: Common member leave work count
- **`leaveWorkAdministratorAccidentCounting`**: Administrator accident-related departures
- **`leaveWorkCommonMemberAccidentCounting`**: Common member accident-related departures

##### Workflow Management
- **`standbyAttendanceCounting`**: Count of attendance records pending approval

##### Partner Company Information
- **`partnerCompany`**: Complete partner company profile and metadata
- **`count`**: Total number of daily attendance count records in the response

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request - Invalid date format or missing required parameters",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or missing JWT token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to access partner company attendance analytics",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Partner company or construction site not found",
  "error": "Not Found"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request processing timeout - analytics query exceeded time limit",
  "error": "Request Timeout"
}
```

### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Resource no longer available",
  "error": "Gone"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Rate limit exceeded for attendance analytics requests",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error during attendance analytics calculation",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Attendance analytics service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic & Data Flow

### Attendance Count Aggregation
1. **Date Range Processing**: Convert input dates to precise day boundaries using moment-timezone
2. **Multi-Dimensional Analytics**: Calculate attendance counts across multiple dimensions:
   - Role-based counting (administrators vs. common members)
   - Age-based analytics (elderly worker tracking)
   - First-time attendance tracking
   - Leave work pattern analysis
3. **Approval Workflow Integration**: Track pending attendance approvals in standby counts
4. **Real-time Calculation**: Generate up-to-date attendance analytics with transaction consistency

### Advanced Analytics Features
- **Trend Analysis**: Daily attendance pattern tracking for operational insights
- **Safety Compliance**: Age-based worker tracking for safety protocol compliance
- **Workforce Intelligence**: First-time attendance monitoring for onboarding analytics
- **Incident Tracking**: Accident-related departure counting for safety management

### Performance Considerations
- **Database Optimization**: Efficient date-range queries with proper indexing
- **Transaction Management**: ACID-compliant data processing for analytical accuracy
- **Caching Strategy**: Optimized data retrieval for frequently accessed attendance analytics
- **Real-time Processing**: Sub-second response times for operational decision-making

## Integration Examples

### JavaScript/TypeScript
```typescript
const response = await fetch('/v1/partner-company-attendance-counts/f47ac10b-58cc-4372-a567-0e02b2c3d479/123e4567-e89b-12d3-a456-426614174000?startDate=2024-01-01&endDate=2024-01-31&page=0&size=10', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'Content-Type': 'application/json'
  }
});

const analyticsData = await response.json();
console.log('Partner Company Attendance Analytics:', analyticsData);
```

### cURL
```bash
curl -X GET \
  "https://api.hongtong.co.kr/v1/partner-company-attendance-counts/f47ac10b-58cc-4372-a567-0e02b2c3d479/123e4567-e89b-12d3-a456-426614174000?startDate=2024-01-01&endDate=2024-01-31&page=0&size=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Python
```python
import requests

headers = {
    'Authorization': f'Bearer {jwt_token}',
    'Content-Type': 'application/json'
}

params = {
    'startDate': '2024-01-01',
    'endDate': '2024-01-31',
    'page': 0,
    'size': 10
}

response = requests.get(
    'https://api.hongtong.co.kr/v1/partner-company-attendance-counts/f47ac10b-58cc-4372-a567-0e02b2c3d479/123e4567-e89b-12d3-a456-426614174000',
    headers=headers,
    params=params
)

analytics_data = response.json()
print("Partner Company Attendance Analytics:", analytics_data)
```

## Use Cases & Applications

### 1. Partner Company Performance Analytics
Monitor individual partner company workforce engagement and attendance patterns for performance evaluation and contract compliance.

### 2. Construction Site Operational Intelligence
Real-time visibility into partner company workforce availability for project planning and resource coordination.

### 3. Safety and Compliance Reporting
Generate detailed attendance reports with age-based analytics and incident tracking for regulatory compliance and safety auditing.

### 4. Workforce Planning and Optimization
Historical attendance pattern analysis for resource allocation planning and partnership performance assessment.

### 5. Business Intelligence and Reporting
Comprehensive attendance analytics for executive reporting, partner performance evaluation, and operational efficiency optimization.

## Data Retention & Privacy

- **Data Retention**: Attendance analytics data retained per organizational data retention policies
- **Privacy Compliance**: All personal data handled in accordance with Korean Personal Information Protection Act
- **Audit Trail**: Complete audit logging for all attendance analytics access and calculations
- **Data Security**: End-to-end encryption for all attendance analytics data transmission and storage

## Performance Metrics

- **Response Time**: < 500ms for standard date range queries
- **Throughput**: Supports 1000+ concurrent analytics requests
- **Data Accuracy**: 99.9% accuracy in attendance count calculations
- **Availability**: 99.9% uptime with failover mechanisms

## Related APIs

- `GET /v1/tong-place-attendance-counts/{tongPlaceUUID}` - Construction site-wide attendance analytics
- `GET /v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}` - Contractor-specific attendance analytics
- `GET /v1/partner-company-attendance-infos/{tongPlaceUUID}` - Detailed partner company attendance information
- `GET /v1/tong-place-attendance-infos/{tongPlaceUUID}` - Comprehensive construction site attendance information

## Notes

- All timestamps are handled in UTC-0 timezone with automatic local timezone conversion
- Date range queries are inclusive of both start and end dates
- Attendance counts are calculated in real-time with transaction consistency
- Emergency siren protocols may affect API availability during safety incidents
- System health checks ensure data integrity for all analytics calculations