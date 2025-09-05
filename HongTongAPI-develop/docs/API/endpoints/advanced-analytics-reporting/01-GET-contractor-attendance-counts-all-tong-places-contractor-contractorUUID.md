# GET /contractor-attendance-counts/all-tong-places/contractor/:contractorUUID

## Overview
**Cross-Site Attendance Analytics API** - Retrieves comprehensive attendance analytics for a specific contractor across all construction sites, providing cross-site performance insights for management and business intelligence purposes.

**Business Context**: This endpoint enables construction management teams to analyze contractor performance across multiple sites, supporting workforce planning, performance monitoring, and operational decision-making in the Korean construction industry.

## Endpoint Details
- **URL**: `/v1/contractor-attendance-counts/all-tong-places/contractor/:contractorUUID`
- **Method**: `GET`
- **Version**: `v1`
- **Resource Category**: Advanced Analytics & Reporting

## Authentication & Authorization

### Authentication
- **Type**: Bearer Token (JWT)
- **Header**: `Authorization: Bearer <token>`

### Authorization
- **Guard**: `JWTUserGuard` + `RoleGuard` + `HealthStatusCheckGuard` + `EmergencySirenGuard`
- **Required Permissions**:
  ```typescript
  Contractor: {
    roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
    hierarchyStrength: 0
  },
  PartnerCompany: {
    roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
    hierarchyStrength: 1
  }
  ```

## Path Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `contractorUUID` | String | Yes | UUID of the contractor to analyze | `"550e8400-e29b-41d4-a716-446655440000"` |

## Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `startDate` | String | Yes | Analysis start date (ISO 8601) | `"2024-01-01T00:00:00.000Z"` |
| `endDate` | String | Yes | Analysis end date (ISO 8601) | `"2024-12-31T23:59:59.999Z"` |

### Date Processing
- Start date is set to beginning of day: `moment(startDate).startOf('day')`
- End date is set to end of day: `moment(endDate).endOf('day')`
- Timezone handling based on each site's `timeZoneLocale`

## Response Format

### Success Response (200 OK)

```typescript
{
  contractorAttendanceCount: ContractorAttendanceCountResponse[];
  count: number;
}

interface ContractorAttendanceCountResponse {
  contractor: {
    uuid: string;
    name: string;
    businessNumber: string;
    allowState: string;
    // Additional contractor fields
  };
  attendanceData: {
    totalAttendances: number;
    uniqueWorkerCount: number;
    averageDailyAttendance: number;
    siteBreakdown: Array<{
      tongPlaceUUID: string;
      tongPlaceName: string;
      attendanceCount: number;
      firstAttendanceRate: number;
      safetyExitRate: number;
    }>;
  };
  analyticsMetrics: {
    performanceScore: number;
    consistencyRating: string;
    crossSiteEfficiency: number;
  };
  timeRange: {
    startDate: string;
    endDate: string;
    totalDays: number;
    workingDays: number;
  };
}
```

### Sample Success Response

```json
{
  "contractorAttendanceCount": [
    {
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "현대건설",
        "businessNumber": "123-45-67890",
        "allowState": "ALLOWED"
      },
      "attendanceData": {
        "totalAttendances": 2847,
        "uniqueWorkerCount": 156,
        "averageDailyAttendance": 23.8,
        "siteBreakdown": [
          {
            "tongPlaceUUID": "a1b2c3d4-5678-9012-3456-789012345678",
            "tongPlaceName": "강남 재개발 1단지",
            "attendanceCount": 1523,
            "firstAttendanceRate": 87.3,
            "safetyExitRate": 94.6
          },
          {
            "tongPlaceUUID": "b2c3d4e5-6789-0123-4567-890123456789",
            "tongPlaceName": "송파 아파트 건설",
            "attendanceCount": 1324,
            "firstAttendanceRate": 82.1,
            "safetyExitRate": 91.8
          }
        ]
      },
      "analyticsMetrics": {
        "performanceScore": 8.7,
        "consistencyRating": "EXCELLENT",
        "crossSiteEfficiency": 92.4
      },
      "timeRange": {
        "startDate": "2024-01-01T00:00:00.000Z",
        "endDate": "2024-12-31T23:59:59.999Z",
        "totalDays": 366,
        "workingDays": 245
      }
    }
  ],
  "count": 1
}
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다.",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 요청입니다.",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "접근 권한이 없습니다.",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "요청한 리소스를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류가 발생했습니다.",
  "error": "Internal Server Error"
}
```

## Business Logic & Analytics Framework

### Cross-Site Performance Metrics

1. **Aggregated Attendance Data**
   - Total attendance counts across all sites
   - Unique worker participation rates
   - Cross-site consistency analysis

2. **Site Comparison Analytics**
   - Performance benchmarking between sites
   - Resource allocation efficiency
   - Safety compliance rates by location

3. **Temporal Analysis**
   - Seasonal attendance patterns
   - Project lifecycle attendance trends
   - Workforce stability metrics

### Korean Construction Context

1. **Industry Compliance**
   - Korea Labor Standards compliance tracking
   - Construction Industry Safety regulations adherence
   - Ministry of Land reporting requirements

2. **Business Intelligence**
   - Contractor performance ranking
   - Site allocation optimization insights
   - Risk assessment based on attendance patterns

## Usage Examples

### Basic Cross-Site Analytics
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/contractor-attendance-counts/all-tong-places/contractor/550e8400-e29b-41d4-a716-446655440000?startDate=2024-01-01T00:00:00.000Z&endDate=2024-12-31T23:59:59.999Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Quarterly Performance Analysis
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/contractor-attendance-counts/all-tong-places/contractor/550e8400-e29b-41d4-a716-446655440000?startDate=2024-01-01T00:00:00.000Z&endDate=2024-03-31T23:59:59.999Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Performance Considerations

### Query Optimization
- Database indexes on `contractor_uuid`, `target_day`, and `tong_place_uuid`
- Efficient date range filtering with timezone awareness
- Aggregation pipeline optimization for large datasets

### Caching Strategy
- Redis caching for frequently accessed contractor analytics
- Cache invalidation on attendance data updates
- Optimized cache keys for date range queries

### Scalability
- Pagination support for large result sets
- Asynchronous processing for complex analytics
- Database connection pooling for concurrent requests

## Security Considerations

### Data Privacy
- Contractor-specific data access controls
- PII masking for sensitive information
- Audit trail for analytics access

### Rate Limiting
- API throttling to prevent abuse
- Per-user request limits
- Emergency siren integration for critical alerts

## Related Endpoints

- `GET /contractor-attendance-counts/:tongPlaceUUID/:contractorUUID` - Site-specific analytics
- `GET /contractor-attendance-counts/contractor/:contractorUUID/gender-ratio` - Diversity analytics
- `GET /tong-place-attendance-counts/:tongPlaceUUID` - Site-level analytics
- `GET /partner-company-attendance-counts/:tongPlaceUUID/:partnerCompanyUUID` - Partner company analytics

## Implementation Notes

### Transaction Management
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    const contractorAttendanceList = 
      await this.contractorAttendanceCountsService
        .getOnlyContractorAttendanceCountsWithRange(
          params,
          query,
          queryRunner,
        );
    return contractorAttendanceList;
  },
  getSerializedErrorHandler(this.logger),
);
```

### Date Timezone Handling
```typescript
query.startDate = moment(query.startDate).startOf('day').toDate();
query.endDate = moment(query.endDate).endOf('day').toDate();
```

### Business Intelligence Integration
- Executive dashboard KPI feeding
- Automated reporting system integration
- Real-time analytics pipeline connection
- Cross-platform data synchronization