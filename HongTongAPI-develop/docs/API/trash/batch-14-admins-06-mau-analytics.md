# Monthly Active Users (MAU) Analytics API

**API Endpoint**: `GET /v1/admins/mau`  
**API Name**: Monthly Active Users analytics  
**Category**: Admin Analytics  
**Priority**: Critical  
**Last Updated**: 2025-08-22

## Overview

Retrieves Monthly Active Users (MAU) analytics for a specified month and year, providing essential business intelligence for long-term user engagement tracking and strategic planning in construction site management. This API delivers comprehensive monthly user activity metrics for administrative oversight and business decision-making.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - Administrative authentication (implied by admin controller)

## Request Specification

### HTTP Method
```
GET
```

### Route Pattern
```
/v1/admins/mau
```

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for admin authentication |

### Query Parameters

| Parameter | Type | Required | Description | Format | Default |
|-----------|------|----------|-------------|---------|---------|
| `year` | string | No | Target year for MAU calculation | YYYY | "2024" |
| `month` | string | No | Target month for MAU calculation | 01-12 | "01" |

#### Query Parameter Details

- **year**: 
  - Format: YYYY (e.g., "2024", "2025")
  - Default: "2024"
  - Purpose: Specifies the target year for MAU metrics
  - Validation: Must be valid 4-digit year

- **month**: 
  - Format: MM (e.g., "01", "02", "12")
  - Default: "01" (January)
  - Purpose: Specifies the target month for MAU metrics
  - Validation: Must be valid month number with leading zero (01-12)

## Response Specification

### Success Response (200 OK)

```typescript
{
  period: {
    year: string;                      // Target year (YYYY)
    month: string;                     // Target month (MM)
    monthName: string;                 // Month name (e.g., "January")
    totalDays: number;                 // Days in the month
  };
  monthlyActiveUsers: number;          // Total MAU count for the month
  analyticsData: {
    totalSessions: number;             // Total user sessions in the month
    uniqueUsers: number;               // Unique user count (same as MAU)
    averageSessionDuration: number;    // Average session time in minutes
    newUsers: number;                  // New users registered in this month
    returningUsers: number;            // Returning users active in this month
    averageDailyActiveUsers: number;   // Average DAU for the month
  };
  platformBreakdown: {
    mobile: number;                    // Mobile platform active users
    web: number;                       // Web platform active users
    total: number;                     // Total across all platforms
  };
  userTypeBreakdown: {
    contractors: number;               // Active contractor users
    workers: number;                   // Active worker users
    admins: number;                    // Active admin users
    total: number;                     // Total across all user types
  };
  dailyBreakdown: Array<{
    date: string;                      // Date (YYYY-MM-DD)
    activeUsers: number;               // Daily active users
    newUsers: number;                  // New users on that day
    sessions: number;                  // Total sessions on that day
  }>;
  weeklyBreakdown: Array<{
    weekNumber: number;                // Week number in month (1-5)
    weekStart: string;                 // Week start date (YYYY-MM-DD)
    weekEnd: string;                   // Week end date (YYYY-MM-DD)
    activeUsers: number;               // Weekly active users
    averageDailyUsers: number;         // Average daily users for the week
  }>;
  comparisonData: {
    previousMonth: {
      year: string;                    // Previous month year
      month: string;                   // Previous month number
      monthlyActiveUsers: number;      // Previous month MAU
      percentageChange: number;        // Percentage change from previous month
    };
    previousYear: {
      year: string;                    // Same month previous year
      month: string;                   // Same month number
      monthlyActiveUsers: number;      // Previous year same month MAU
      percentageChange: number;        // Year-over-year percentage change
    };
  };
  engagementMetrics: {
    sessionsPerUser: number;           // Average sessions per active user
    daysActivePerUser: number;         // Average days active per user
    retentionRate: number;             // Monthly user retention rate
    churnRate: number;                 // Monthly user churn rate
  };
  dataSource: string;                  // Data source identifier
  lastUpdated: string;                 // ISO timestamp of last data update
  calculationTimestamp: string;        // When MAU was calculated
}
```

#### Response Field Details

- **period**: Detailed information about the analyzed time period
- **monthlyActiveUsers**: Primary MAU metric - total unique active users for the month
- **analyticsData**: Comprehensive engagement metrics including sessions and user acquisition
- **platformBreakdown**: User distribution across mobile and web platforms
- **userTypeBreakdown**: User distribution across different role types
- **dailyBreakdown**: Day-by-day breakdown of user activity throughout the month
- **weeklyBreakdown**: Week-by-week analysis within the month
- **comparisonData**: Comparative analysis with previous periods
- **engagementMetrics**: Advanced engagement and retention metrics
- **dataSource**: Identifies the analytics data source
- **lastUpdated**: Timestamp indicating data freshness
- **calculationTimestamp**: When the MAU calculation was performed

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;                     // Specific validation error
  error: "Bad Request";
}
```

**Common Causes:**
- Invalid year format
- Invalid month format or range (must be 01-12)
- Future dates beyond current month

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

#### 408 Request Timeout
```typescript
{
  statusCode: 408;
  message: string;
  error: "Request Timeout";
}
```

#### 429 Too Many Requests
```typescript
{
  statusCode: 429;
  message: string;
  error: "Too Many Requests";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **Parameter Validation**:
   - Validates year and month parameters
   - Sets defaults for missing parameters
   - Ensures requested period is within available data range

2. **Monthly Data Aggregation**:
   - Queries user activity logs for entire month
   - Calculates unique active users across all days in month
   - Aggregates session data and engagement metrics

3. **Temporal Analysis**:
   - Breaks down activity by day and week
   - Calculates trends and patterns within the month
   - Identifies peak activity periods

4. **Comparative Analysis**:
   - Calculates month-over-month changes
   - Compares with same month in previous year
   - Provides percentage change calculations

5. **Engagement Calculations**:
   - Calculates advanced engagement metrics
   - Determines user retention and churn rates
   - Provides insights into user behavior patterns

### Data Processing

- **Monthly Aggregation**: Comprehensive monthly data collection and processing
- **Unique User Calculation**: Deduplication across multiple days and sessions
- **Cross-Platform Consolidation**: User activity consolidated across platforms
- **Engagement Analysis**: Advanced metrics calculation for user engagement

### Performance Optimization

- **Cached Results**: Monthly analytics cached for frequently accessed periods
- **Incremental Processing**: Daily updates to monthly aggregations
- **Batch Processing**: Optimized batch processing for historical data
- **Database Optimization**: Specialized indexes for monthly analytics queries

## Usage Examples

### Current Month MAU (with defaults)

```bash
curl -X GET "https://api.example.com/v1/admins/mau" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Specific Month and Year MAU

```bash
curl -X GET "https://api.example.com/v1/admins/mau?year=2025&month=08" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Historical Analysis

```bash
curl -X GET "https://api.example.com/v1/admins/mau?year=2024&month=12" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Response Example

```json
{
  "period": {
    "year": "2025",
    "month": "08",
    "monthName": "August",
    "totalDays": 31
  },
  "monthlyActiveUsers": 3247,
  "analyticsData": {
    "totalSessions": 15632,
    "uniqueUsers": 3247,
    "averageSessionDuration": 28.7,
    "newUsers": 423,
    "returningUsers": 2824,
    "averageDailyActiveUsers": 1247
  },
  "platformBreakdown": {
    "mobile": 2456,
    "web": 791,
    "total": 3247
  },
  "userTypeBreakdown": {
    "contractors": 287,
    "workers": 2654,
    "admins": 306,
    "total": 3247
  },
  "dailyBreakdown": [
    {
      "date": "2025-08-01",
      "activeUsers": 1156,
      "newUsers": 23,
      "sessions": 2341
    },
    {
      "date": "2025-08-02",
      "activeUsers": 1203,
      "newUsers": 18,
      "sessions": 2467
    }
  ],
  "weeklyBreakdown": [
    {
      "weekNumber": 1,
      "weekStart": "2025-08-01",
      "weekEnd": "2025-08-03",
      "activeUsers": 1789,
      "averageDailyUsers": 1187
    }
  ],
  "comparisonData": {
    "previousMonth": {
      "year": "2025",
      "month": "07",
      "monthlyActiveUsers": 3089,
      "percentageChange": 5.12
    },
    "previousYear": {
      "year": "2024",
      "month": "08",
      "monthlyActiveUsers": 2654,
      "percentageChange": 22.35
    }
  },
  "engagementMetrics": {
    "sessionsPerUser": 4.81,
    "daysActivePerUser": 12.3,
    "retentionRate": 87.2,
    "churnRate": 12.8
  },
  "dataSource": "internal-analytics",
  "lastUpdated": "2025-08-31T23:59:59.000Z",
  "calculationTimestamp": "2025-09-01T00:15:00.000Z"
}
```

## Business Rules & Constraints

### MAU Calculation Rules

1. **User Uniqueness**: Users counted once per month regardless of activity frequency
2. **Activity Threshold**: Minimum activity level required for inclusion in MAU
3. **Platform Consolidation**: Cross-platform user activity consolidated
4. **Month Boundaries**: Strict adherence to calendar month boundaries

### Data Quality Rules

1. **Data Completeness**: MAU calculations require complete month data
2. **Validation**: Comprehensive validation of source data before aggregation
3. **Historical Consistency**: Consistent calculation methodology across time periods
4. **Audit Trail**: Detailed logging of MAU calculation processes

### Construction Industry Context

1. **Seasonal Adjustments**: Recognition of seasonal construction patterns
2. **Project Lifecycle**: MAU patterns aligned with construction project phases
3. **Site Operations**: Monthly metrics reflect construction site operational patterns
4. **Workforce Mobility**: Accounting for construction workforce mobility patterns

## Error Handling & Edge Cases

### Data Completeness Issues

1. **Partial Month Data**: Handling current month with incomplete data
2. **Historical Gaps**: Management of missing data periods
3. **System Downtime Impact**: Accounting for system maintenance periods
4. **Data Migration**: Handling data consistency during system migrations

### Calculation Edge Cases

1. **Month Transitions**: Proper handling of user activity across month boundaries
2. **Timezone Considerations**: Consistent timezone application across calculations
3. **Leap Year Handling**: Proper handling of February in leap years
4. **DST Transitions**: Daylight saving time impact on calculations

## Security Considerations

### Administrative Access

1. **Role-Based Access**: Strict authentication for MAU analytics
2. **Permission Validation**: Verification of administrative privileges
3. **Audit Logging**: Comprehensive logging of analytics access
4. **Data Classification**: Proper classification of business intelligence data

### Data Privacy

1. **Aggregated Data Only**: Individual user data not exposed
2. **GDPR Compliance**: Privacy-compliant analytics processing
3. **Data Anonymization**: User privacy protection in analytics
4. **Retention Management**: Appropriate data retention policies

## Performance Characteristics

### Expected Performance

- **Response Time**: < 1s for recent months, < 3s for historical data
- **Throughput**: 30+ concurrent MAU requests
- **Data Processing**: Optimized monthly aggregation algorithms
- **Cache Utilization**: High cache hit rates for completed months

### Scalability Considerations

1. **Batch Processing**: Efficient batch processing for monthly calculations
2. **Incremental Updates**: Daily incremental updates to monthly totals
3. **Database Partitioning**: Monthly data partitioning for performance
4. **Caching Strategy**: Multi-tier caching for different data types

## Integration Patterns

### Business Intelligence Integration

```javascript
// Executive dashboard integration
const getMauTrends = async (months = 12) => {
  const mauData = [];
  const currentDate = new Date();
  
  for (let i = 0; i < months; i++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
    const year = date.getFullYear().toString();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    
    const response = await fetch(`/v1/admins/mau?year=${year}&month=${month}`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    
    mauData.push(await response.json());
  }
  
  return analyzeMauTrends(mauData);
};
```

### Reporting Integration

```javascript
// Monthly business reporting
const generateMonthlyReport = async (year, month) => {
  const mauData = await fetch(`/v1/admins/mau?year=${year}&month=${month}`);
  const data = await mauData.json();
  
  return {
    executiveSummary: {
      mau: data.monthlyActiveUsers,
      growth: data.comparisonData.previousMonth.percentageChange,
      retention: data.engagementMetrics.retentionRate
    },
    platformInsights: data.platformBreakdown,
    userSegmentation: data.userTypeBreakdown,
    trends: data.dailyBreakdown
  };
};
```

## Monitoring & Observability

### System Metrics

1. **Calculation Performance**: MAU calculation execution time
2. **Data Quality**: Validation success rates and data completeness
3. **Cache Performance**: Cache hit rates and optimization effectiveness
4. **Error Tracking**: Analytics query error patterns and frequencies

### Business Metrics

1. **MAU Growth**: Month-over-month and year-over-year MAU trends
2. **Platform Adoption**: Long-term platform usage evolution
3. **User Engagement**: Monthly engagement depth and quality metrics
4. **Retention Analysis**: User retention and churn pattern analysis

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Insights

MAU metrics in construction management systems show distinct patterns related to project phases, seasonal variations, and workforce dynamics. Peak usage typically occurs during active construction phases, with variations during planning and completion stages.

### Seasonal Considerations

1. **Weather Impact**: Construction activity influenced by seasonal weather patterns
2. **Holiday Periods**: Reduced activity during major holiday seasons
3. **Project Cycles**: MAU patterns aligned with typical construction project timelines
4. **Regional Variations**: Geographic differences in construction season patterns

### Strategic Value

MAU analytics provide critical insights for:
- **Capacity Planning**: Infrastructure and system capacity requirements
- **Feature Development**: Product development prioritization based on usage patterns
- **Market Analysis**: Understanding construction industry digital adoption
- **Business Growth**: Strategic planning for user acquisition and retention

### Future Enhancements

1. **Cohort Analysis**: Monthly user cohort behavior analysis
2. **Predictive Modeling**: MAU forecasting and trend prediction
3. **Segmentation Analysis**: Advanced user segmentation and analysis
4. **Benchmarking**: Industry benchmarking and comparative analysis