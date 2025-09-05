# GET /contractor-attendance-counts/:tongPlaceUUID/:contractorUUID

## Overview
**Site-Specific Contractor Attendance Analytics API** - Retrieves detailed attendance analytics for a specific contractor at a particular construction site, providing comprehensive performance insights for targeted site management and operational optimization.

**Business Context**: This endpoint enables site managers and project supervisors to analyze contractor performance at specific locations, supporting detailed workforce management, productivity optimization, and site-specific decision-making in Korean construction projects.

## Endpoint Details
- **URL**: `/v1/contractor-attendance-counts/:tongPlaceUUID/:contractorUUID`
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
  },
  TongPlace: {
    roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
    hierarchyStrength: 2
  }
  ```

## Path Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `tongPlaceUUID` | String | Yes | UUID of the construction site | `"a1b2c3d4-5678-9012-3456-789012345678"` |
| `contractorUUID` | String | Yes | UUID of the contractor to analyze | `"550e8400-e29b-41d4-a716-446655440000"` |

## Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `startDate` | String | Yes | Analysis start date (ISO 8601) | `"2024-01-01T00:00:00.000Z"` |
| `endDate` | String | Yes | Analysis end date (ISO 8601) | `"2024-12-31T23:59:59.999Z"` |

### Date Processing
- Start date: `moment(startDate).startOf('day').toDate()`
- End date: `moment(endDate).endOf('day').toDate()`
- Site-specific timezone handling: `moment.tz(date, tongPlace.timeZoneLocale)`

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
    ownerProfile: UserProfile;
  };
  tongPlace: {
    uuid: string;
    name: string;
    address: string;
    timeZoneLocale: string;
    constructionType: string;
    projectStatus: string;
  };
  attendanceMetrics: {
    totalAttendances: number;
    uniqueWorkerCount: number;
    averageDailyAttendance: number;
    peakAttendanceDay: {
      date: string;
      count: number;
    };
    attendanceRate: number;
    firstAttendanceCount: number;
    safetyExitRate: number;
  };
  timeAnalysis: {
    dailyBreakdown: Array<{
      date: string;
      totalCount: number;
      firstTimeCount: number;
      onTimeRate: number;
    }>;
    weeklyTrends: Array<{
      weekStart: string;
      avgDailyCount: number;
      consistency: number;
    }>;
    monthlyAggregates: Array<{
      month: string;
      totalCount: number;
      workingDays: number;
      avgPerDay: number;
    }>;
  };
  performanceIndicators: {
    punctualityScore: number;
    consistencyRating: string;
    safetyCompliance: number;
    productivityIndex: number;
  };
  complianceMetrics: {
    totalWorkingDays: number;
    attendedDays: number;
    absenceRate: number;
    overtimeFrequency: number;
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
        "allowState": "ALLOWED",
        "ownerProfile": {
          "name": "김철수",
          "phone": "010-1234-5678",
          "email": "kim@hyundai.com"
        }
      },
      "tongPlace": {
        "uuid": "a1b2c3d4-5678-9012-3456-789012345678",
        "name": "강남 재개발 1단지",
        "address": "서울시 강남구 테헤란로 123",
        "timeZoneLocale": "Asia/Seoul",
        "constructionType": "아파트",
        "projectStatus": "IN_OPERATION"
      },
      "attendanceMetrics": {
        "totalAttendances": 1523,
        "uniqueWorkerCount": 87,
        "averageDailyAttendance": 24.2,
        "peakAttendanceDay": {
          "date": "2024-06-15T00:00:00.000Z",
          "count": 45
        },
        "attendanceRate": 89.4,
        "firstAttendanceCount": 1329,
        "safetyExitRate": 94.6
      },
      "timeAnalysis": {
        "dailyBreakdown": [
          {
            "date": "2024-01-01T00:00:00.000Z",
            "totalCount": 23,
            "firstTimeCount": 20,
            "onTimeRate": 87.0
          }
        ],
        "weeklyTrends": [
          {
            "weekStart": "2024-01-01T00:00:00.000Z",
            "avgDailyCount": 22.4,
            "consistency": 0.85
          }
        ],
        "monthlyAggregates": [
          {
            "month": "2024-01",
            "totalCount": 487,
            "workingDays": 22,
            "avgPerDay": 22.1
          }
        ]
      },
      "performanceIndicators": {
        "punctualityScore": 8.7,
        "consistencyRating": "EXCELLENT",
        "safetyCompliance": 94.6,
        "productivityIndex": 87.3
      },
      "complianceMetrics": {
        "totalWorkingDays": 245,
        "attendedDays": 219,
        "absenceRate": 10.6,
        "overtimeFrequency": 12.3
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
  "message": "잘못된 요청입니다. 날짜 형식을 확인해주세요.",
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
  "message": "해당 현장 또는 시공사에 대한 접근 권한이 없습니다.",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "요청한 현장 또는 시공사를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

## Business Logic & Analytics Framework

### Site-Specific Performance Metrics

1. **Detailed Attendance Analysis**
   - Daily attendance patterns with timezone handling
   - First-time vs. returning worker analysis
   - Peak performance periods identification

2. **Productivity Indicators**
   - Work consistency across different periods
   - On-time arrival rates and punctuality scoring
   - Safety exit compliance tracking

3. **Temporal Pattern Analysis**
   - Seasonal attendance variations
   - Weather impact correlation
   - Project phase attendance trends

### Korean Construction Context

1. **Regulatory Compliance**
   - Labor Standards Act compliance monitoring
   - Construction safety regulation adherence
   - Working hours regulation tracking

2. **Industry-Specific Metrics**
   - Korean construction industry benchmarks
   - Regional performance standards
   - Safety compliance scoring per KOSHA standards

## Analytics Calculations

### Performance Score Calculation
```typescript
const punctualityScore = (onTimeAttendances / totalAttendances) * 10;
const consistencyRating = calculateConsistencyRating(dailyVariance);
const safetyCompliance = (safeExits / totalExits) * 100;
const productivityIndex = (actualOutput / plannedOutput) * 100;
```

### Attendance Rate Formula
```typescript
const attendanceRate = (attendedDays / totalWorkingDays) * 100;
const absenceRate = ((totalWorkingDays - attendedDays) / totalWorkingDays) * 100;
```

## Usage Examples

### Site-Specific Performance Analysis
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/contractor-attendance-counts/a1b2c3d4-5678-9012-3456-789012345678/550e8400-e29b-41d4-a716-446655440000?startDate=2024-01-01T00:00:00.000Z&endDate=2024-12-31T23:59:59.999Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Monthly Performance Review
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/contractor-attendance-counts/a1b2c3d4-5678-9012-3456-789012345678/550e8400-e29b-41d4-a716-446655440000?startDate=2024-06-01T00:00:00.000Z&endDate=2024-06-30T23:59:59.999Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Weekly Analytics Dashboard
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/contractor-attendance-counts/a1b2c3d4-5678-9012-3456-789012345678/550e8400-e29b-41d4-a716-446655440000?startDate=2024-08-19T00:00:00.000Z&endDate=2024-08-25T23:59:59.999Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Performance Considerations

### Database Optimization
- Composite indexes on `(contractor_uuid, tong_place_uuid, target_day)`
- Efficient date range queries with timezone conversion
- Optimized aggregation queries for analytics calculations

### Caching Strategy
- Redis caching for recent analytics queries
- Cache warming for frequently accessed site-contractor combinations
- Intelligent cache invalidation on attendance updates

### Scalability Features
- Asynchronous analytics processing for large datasets
- Paginated results for extended date ranges
- Connection pooling for concurrent analytics requests

## Security & Privacy

### Data Access Controls
- Hierarchical permission validation
- Site-specific data isolation
- Contractor data privacy compliance

### Audit & Compliance
- Access logging for analytics queries
- Data retention policy compliance
- GDPR/PIPL compliance for personal data

## Integration Points

### Dashboard Integration
```typescript
// Real-time dashboard data feed
const dashboardData = {
  sitePerformance: attendanceMetrics,
  contractorRanking: performanceIndicators,
  complianceStatus: complianceMetrics
};
```

### Reporting System
```typescript
// Automated report generation
const reportData = {
  period: { startDate, endDate },
  site: tongPlace,
  contractor: contractor,
  analytics: timeAnalysis,
  recommendations: generateRecommendations(performanceIndicators)
};
```

## Related Endpoints

- `GET /contractor-attendance-counts/all-tong-places/contractor/:contractorUUID` - Cross-site analytics
- `GET /tong-place-attendance-counts/:tongPlaceUUID` - Site overview analytics
- `GET /partner-company-attendance-counts/:tongPlaceUUID/:partnerCompanyUUID` - Partner analytics
- `GET /attendance-counts/resource-attendance-count-infos/:tongPlaceUUID` - Resource analytics

## Implementation Notes

### Transaction Handling
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    const contractorAttendanceList = 
      await this.contractorAttendanceCountsService
        .getContractorAttendanceCountsWithRange(
          params,
          tongPlaceParams,
          query,
          queryRunner,
        );
    return contractorAttendanceList;
  },
  getSerializedErrorHandler(this.logger),
);
```

### Timezone Processing
```typescript
// Site-specific timezone handling
const localStartDate = moment
  .tz(query.startDate, tongPlace.timeZoneLocale)
  .startOf('day')
  .toDate();

const localEndDate = moment
  .tz(query.endDate, tongPlace.timeZoneLocale)
  .endOf('day')
  .toDate();
```

### Analytics Data Pipeline
- Real-time attendance data processing
- Batch analytics calculation scheduling
- Data warehouse integration for historical analysis
- Machine learning model feeding for predictive analytics