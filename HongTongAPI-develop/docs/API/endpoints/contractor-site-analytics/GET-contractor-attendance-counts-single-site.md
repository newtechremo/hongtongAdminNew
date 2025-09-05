# Contractor Attendance Analytics - Single Construction Site

## Overview
**Business Context**: Construction workforce performance analytics for individual construction sites. This API provides detailed attendance analytics for a specific contractor at a single construction site, enabling operational intelligence and compliance reporting for construction project management.

**Endpoint**: `GET /v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}`

**Purpose**: Retrieve paginated attendance count data for a specific contractor at a specific construction site within a date range. Essential for construction workforce management, operational reporting, and performance analysis.

---

## API Specification

### HTTP Method & Path
```
GET /v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID | ✓ | Construction site identifier |
| `contractorUUID` | UUID | ✓ | Contractor organization identifier |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `startDate` | Date (ISO 8601) | ✓ | - | Start date for analytics period (UTC-0) |
| `endDate` | Date (ISO 8601) | ✓ | - | End date for analytics period (UTC-0) |
| `page` | Integer | ✗ | 0 | Page number (0-indexed) |
| `count` | Integer | ✗ | 10 | Items per page |

### Request Headers
| Header | Required | Description |
|--------|----------|-------------|
| `Authorization` | ✓ | Bearer token for JWT authentication |

---

## Authentication & Authorization

### Authentication Guards
- **JWTUserGuard**: Validates JWT access token and user existence
- **HealthStatusCheckGuard**: Ensures system health status
- **EmergencySirenGuard**: Validates emergency system status
- **RoleGuard**: Enforces role-based access control

### Authorization Requirements
Role-based access with hierarchical permissions:

| Resource Type | Required Roles | Hierarchy Strength |
|---------------|----------------|-------------------|
| **Contractor** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 0 (Highest priority) |
| **PartnerCompany** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 1 |
| **TongPlace** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 2 |

**Access Logic**: Users must have appropriate permissions for the contractor, parent company, or construction site with sufficient role authority.

---

## Response Format

### Success Response (200 OK)
```json
{
  "contractorAttendanceCount": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "targetDay": "2024-01-15T00:00:00.000Z",
      "targetDayUTC": "2024-01-15T00:00:00.000Z",
      "counting": 45,
      "administratorCounting": 8,
      "commonMemberCounting": 37,
      "firstAttendanceAdministratorCounting": 2,
      "firstAttendanceCommonMemberCounting": 5,
      "elderlyAdministratorCounting": 1,
      "elderlyCommonMemberCounting": 3,
      "leaveWorkCounting": 42,
      "leaveWorkAdministratorCounting": 8,
      "leaveWorkCommonMemberCounting": 34,
      "leaveWorkAdministratorAccidentCounting": 0,
      "leaveWorkCommonMemberAccidentCounting": 0,
      "standbyAttendanceCounting": 3,
      "contractor": {
        "uuid": "contractor-uuid-here",
        "name": "ABC Construction Co.",
        "businessRegisterNumber": "123-45-67890"
      },
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T18:30:00.000Z"
    }
  ],
  "count": 30
}
```

### Response Field Descriptions

#### Attendance Count Fields
| Field | Type | Description |
|-------|------|-------------|
| `targetDay` | DateTime | Local timezone date for attendance counting |
| `targetDayUTC` | DateTime | UTC timestamp for database queries |
| `counting` | Integer | Total attendance count for the day |
| `administratorCounting` | Integer | Administrator attendance (OWNER, CO_OWNER, MANAGER) |
| `commonMemberCounting` | Integer | Worker attendance (COMMON_MEMBER) |
| `firstAttendanceAdministratorCounting` | Integer | New administrator first-time attendance |
| `firstAttendanceCommonMemberCounting` | Integer | New worker first-time attendance |
| `elderlyAdministratorCounting` | Integer | Elderly administrator attendance |
| `elderlyCommonMemberCounting` | Integer | Elderly worker attendance |
| `leaveWorkCounting` | Integer | Total departure count |
| `leaveWorkAdministratorCounting` | Integer | Administrator departures |
| `leaveWorkCommonMemberCounting` | Integer | Worker departures |
| `leaveWorkAdministratorAccidentCounting` | Integer | Administrator accident-related departures |
| `leaveWorkCommonMemberAccidentCounting` | Integer | Worker accident-related departures |
| `standbyAttendanceCounting` | Integer | Pending approval attendance count |

#### Contractor Information
| Field | Type | Description |
|-------|------|-------------|
| `contractor.uuid` | UUID | Contractor unique identifier |
| `contractor.name` | String | Contractor company name |
| `contractor.businessRegisterNumber` | String | Business registration number |

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid date format or missing required parameters",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired access token",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to access contractor analytics",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor or construction site not found",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Rate limit exceeded",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while processing analytics",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

---

## Business Logic & Implementation

### Core Functionality
1. **Database Query**: Retrieves attendance count records filtered by:
   - Date range (using `targetDayUTC` for consistent querying)
   - Contractor UUID
   - Construction site UUID

2. **Timezone Handling**: 
   - Input dates converted to start/end of day using moment.js
   - Local timezone preservation for display
   - UTC normalization for database operations

3. **Pagination**: Standard offset/limit pagination with configurable page size

4. **Data Aggregation**: Pre-calculated daily attendance metrics including:
   - Role-based counting (administrators vs workers)
   - First-time attendance tracking
   - Safety metrics (elderly worker tracking)
   - Departure analysis (normal vs accident-related)

### Performance Considerations
- **Database Indexing**: Optimized queries on `targetDayUTC`, contractor UUID, and site UUID
- **Transaction Management**: Uses `executeQueryWithTransaction` for data consistency
- **Memory Usage**: Paginated results prevent memory overflow for large datasets
- **Caching**: Consider Redis caching for frequently accessed analytics

### Security Implementation
- **Multi-layer Authentication**: JWT validation + user existence verification
- **Role-based Authorization**: Hierarchical permission checking across organizational levels
- **Data Isolation**: Strict filtering ensures users only access authorized data
- **Emergency Protocols**: Emergency siren guard prevents access during active emergencies

---

## Integration Examples

### Frontend Dashboard Integration
```javascript
// React/TypeScript example
const fetchContractorSiteAnalytics = async (
  tongPlaceUUID: string,
  contractorUUID: string,
  startDate: string,
  endDate: string,
  page = 0
) => {
  const response = await fetch(
    `/api/v1/contractor-attendance-counts/${tongPlaceUUID}/${contractorUUID}?` +
    new URLSearchParams({
      startDate,
      endDate,
      page: page.toString(),
      count: '20'
    }),
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  if (!response.ok) {
    throw new Error(`Analytics fetch failed: ${response.status}`);
  }
  
  return response.json();
};
```

### Analytics Processing
```javascript
// Process analytics data for dashboard visualization
const processAttendanceAnalytics = (data) => {
  return data.contractorAttendanceCount.map(record => ({
    date: record.targetDay,
    totalAttendance: record.counting,
    safetyRate: ((record.leaveWorkCounting - 
                  record.leaveWorkAdministratorAccidentCounting - 
                  record.leaveWorkCommonMemberAccidentCounting) / 
                  record.leaveWorkCounting * 100).toFixed(2),
    newWorkerCount: record.firstAttendanceCommonMemberCounting,
    pendingApprovals: record.standbyAttendanceCounting
  }));
};
```

### Mobile App Integration
```swift
// Swift/iOS example
struct ContractorAnalyticsRequest {
    let tongPlaceUUID: String
    let contractorUUID: String
    let startDate: String
    let endDate: String
    var page: Int = 0
    var count: Int = 10
}

func fetchContractorAnalytics(request: ContractorAnalyticsRequest) async throws -> ContractorAnalyticsResponse {
    guard let url = URL(string: "\(baseURL)/v1/contractor-attendance-counts/\(request.tongPlaceUUID)/\(request.contractorUUID)") else {
        throw APIError.invalidURL
    }
    
    var components = URLComponents(url: url, resolvingAgainstBaseURL: false)
    components?.queryItems = [
        URLQueryItem(name: "startDate", value: request.startDate),
        URLQueryItem(name: "endDate", value: request.endDate),
        URLQueryItem(name: "page", value: "\(request.page)"),
        URLQueryItem(name: "count", value: "\(request.count)")
    ]
    
    var urlRequest = URLRequest(url: components?.url ?? url)
    urlRequest.setValue("Bearer \(accessToken)", forHTTPHeaderField: "Authorization")
    
    let (data, response) = try await URLSession.shared.data(for: urlRequest)
    
    guard let httpResponse = response as? HTTPURLResponse,
          httpResponse.statusCode == 200 else {
        throw APIError.requestFailed
    }
    
    return try JSONDecoder().decode(ContractorAnalyticsResponse.self, from: data)
}
```

---

## Related Endpoints

### Multi-Site Analytics
- `GET /v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}` - Cross-site contractor analytics
- `GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail` - Detailed multi-site breakdown

### Site-Wide Analytics  
- `GET /v1/attendance-counts/{tongPlaceUUID}` - All contractors at single site
- `GET /v1/tong-place-attendance-counts/{tongPlaceUUID}` - Site-wide attendance analytics

### Individual Records
- `GET /v1/contractor-attendances/{tongPlaceUUID}` - Individual attendance records
- `GET /v1/contractor-attendance-infos/{contractorUUID}` - Contractor attendance info

---

## System Integration

### Database Schema
```sql
-- Core attendance count table structure
ContractorAttendanceCount {
  targetDay: TIMESTAMP (PRIMARY KEY, local timezone)
  targetDayUTC: TIMESTAMP (UTC for queries)
  contractorUUID: UUID (PRIMARY KEY, foreign key)
  tongPlaceUUID: UUID (PRIMARY KEY, foreign key)
  counting: INT (total attendance)
  administratorCounting: INT
  commonMemberCounting: INT
  -- ... additional counting fields
}
```

### Redis Caching Strategy
```javascript
// Cache key pattern for analytics
const cacheKey = `contractor:analytics:${contractorUUID}:${tongPlaceUUID}:${startDate}:${endDate}:${page}`;
const cacheTTL = 300; // 5 minutes for real-time analytics
```

### Monitoring & Alerting
- **Performance Metrics**: Query execution time, memory usage
- **Business Metrics**: Daily attendance trends, safety incidents
- **System Health**: Cache hit rates, error frequencies
- **Compliance**: Data access audit logs, permission violations

---

## Operational Intelligence Use Cases

### Construction Project Management
- **Daily Workforce Planning**: Track contractor capacity and availability
- **Safety Compliance**: Monitor first-time workers requiring additional supervision  
- **Resource Allocation**: Analyze attendance patterns for optimal scheduling

### Business Intelligence
- **Performance Analytics**: Contractor reliability and attendance consistency
- **Cost Management**: Labor cost tracking and workforce optimization
- **Compliance Reporting**: Regulatory requirement fulfillment

### Real-time Operations
- **Site Security**: Track authorized personnel on construction sites
- **Emergency Response**: Rapid headcount during safety incidents
- **Quality Control**: Ensure adequate supervision ratios

This API serves as a critical component in the construction workforce management ecosystem, supporting 625,000+ construction workers across multiple construction sites with enterprise-grade reliability and security.