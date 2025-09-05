# Daily Active Users (DAU) Analytics API

**API Endpoint**: `GET /v1/admins/dau`  
**API Name**: Daily Active Users analytics  
**Category**: Admin Analytics  
**Priority**: Critical  
**Last Updated**: 2025-08-22

## Overview

Retrieves Daily Active Users (DAU) analytics for a specific date, providing critical business intelligence for construction site management and user engagement tracking. This API supports administrative oversight and business decision-making by delivering accurate daily user activity metrics.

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
/v1/admins/dau
```

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for admin authentication |

### Query Parameters

| Parameter | Type | Required | Description | Format |
|-----------|------|----------|-------------|---------|
| `date` | string | Yes | Target date for DAU calculation | YYYY-MM-DD |

#### Query Parameter Details

- **date**: 
  - Format: YYYY-MM-DD (e.g., "2025-08-22")
  - Purpose: Specifies the exact date for which DAU metrics are requested
  - Validation: Must be valid date format
  - Range: Typically supports historical dates within retention period

## Response Specification

### Success Response (200 OK)

```typescript
{
  date: string;                        // Requested date (YYYY-MM-DD)
  dailyActiveUsers: number;            // Total DAU count for the date
  analyticsData: {
    totalSessions: number;             // Total user sessions
    uniqueUsers: number;               // Unique user count
    averageSessionDuration: number;    // Average session time in minutes
    newUsers: number;                  // New users registered on this date
    returningUsers: number;            // Returning users active on this date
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
  timeSeriesData: Array<{
    hour: string;                      // Hour of day (HH:00)
    activeUsers: number;               // Active users in that hour
  }>;
  comparisonData: {
    previousDay: {
      date: string;                    // Previous day date
      dailyActiveUsers: number;        // Previous day DAU
      percentageChange: number;        // Percentage change from previous day
    };
    previousWeek: {
      date: string;                    // Same day previous week
      dailyActiveUsers: number;        // Previous week same day DAU
      percentageChange: number;        // Percentage change from previous week
    };
  };
  dataSource: string;                  // Data source identifier
  lastUpdated: string;                 // ISO timestamp of last data update
}
```

#### Response Field Details

- **date**: Confirms the requested date
- **dailyActiveUsers**: Primary DAU metric - total unique active users for the date
- **analyticsData**: Detailed engagement metrics including sessions and duration
- **platformBreakdown**: User distribution across mobile and web platforms
- **userTypeBreakdown**: User distribution across different role types
- **timeSeriesData**: Hourly breakdown of user activity throughout the day
- **comparisonData**: Comparative analysis with previous periods
- **dataSource**: Identifies the analytics data source (e.g., "internal", "google-analytics")
- **lastUpdated**: Timestamp indicating data freshness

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
- Invalid date format in query parameter
- Date outside supported range
- Malformed query parameters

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

**Common Causes:**
- Insufficient admin permissions
- Non-admin user attempting access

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

**Common Causes:**
- Analytics service unavailability
- Database connectivity issues
- Data processing failures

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

1. **Date Validation**:
   - Validates date format and range
   - Ensures date is within supported analytics period
   - Handles timezone considerations

2. **Data Aggregation**:
   - Queries user activity logs for specified date
   - Calculates unique active users across all touchpoints
   - Aggregates session data and engagement metrics

3. **Platform Analysis**:
   - Segments users by platform (mobile app, web interface)
   - Analyzes user behavior patterns across platforms
   - Provides platform-specific engagement insights

4. **Comparative Analysis**:
   - Calculates day-over-day changes
   - Compares with same day in previous week
   - Provides percentage change calculations

5. **Response Construction**:
   - Formats data for business intelligence consumption
   - Includes metadata and data quality indicators
   - Provides comprehensive analytics dashboard data

### Data Sources

- **User Sessions**: Real-time and batch session tracking
- **Activity Logs**: Comprehensive user activity logging
- **Platform Analytics**: Mobile and web platform usage data
- **Authentication Logs**: Login and authentication activity

### Analytics Processing

- **Real-time Processing**: Live activity tracking and aggregation
- **Batch Processing**: Daily analytics data preparation
- **Data Quality**: Validation and cleansing of analytics data
- **Caching**: Optimized caching for frequently requested dates

## Usage Examples

### Basic DAU Query

```bash
curl -X GET "https://api.example.com/v1/admins/dau?date=2025-08-22" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Historical DAU Analysis

```bash
curl -X GET "https://api.example.com/v1/admins/dau?date=2025-08-15" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Response Example

```json
{
  "date": "2025-08-22",
  "dailyActiveUsers": 1247,
  "analyticsData": {
    "totalSessions": 2891,
    "uniqueUsers": 1247,
    "averageSessionDuration": 23.5,
    "newUsers": 89,
    "returningUsers": 1158
  },
  "platformBreakdown": {
    "mobile": 892,
    "web": 355,
    "total": 1247
  },
  "userTypeBreakdown": {
    "contractors": 78,
    "workers": 1089,
    "admins": 80,
    "total": 1247
  },
  "timeSeriesData": [
    { "hour": "00:00", "activeUsers": 12 },
    { "hour": "01:00", "activeUsers": 8 },
    { "hour": "02:00", "activeUsers": 5 },
    { "hour": "06:00", "activeUsers": 156 },
    { "hour": "07:00", "activeUsers": 289 },
    { "hour": "08:00", "activeUsers": 445 },
    { "hour": "09:00", "activeUsers": 678 }
  ],
  "comparisonData": {
    "previousDay": {
      "date": "2025-08-21",
      "dailyActiveUsers": 1189,
      "percentageChange": 4.88
    },
    "previousWeek": {
      "date": "2025-08-15",
      "dailyActiveUsers": 1156,
      "percentageChange": 7.87
    }
  },
  "dataSource": "internal-analytics",
  "lastUpdated": "2025-08-22T23:59:59.000Z"
}
```

## Business Rules & Constraints

### Analytics Accuracy Rules

1. **User Uniqueness**: Users counted once per day regardless of session count
2. **Activity Definition**: Minimum session duration or interaction threshold
3. **Platform Consolidation**: Cross-platform user activity consolidated
4. **Timezone Handling**: Consistent timezone application across all calculations

### Data Retention Rules

1. **Historical Access**: DAU data available for defined retention period
2. **Data Quality**: Validation and cleansing applied to all analytics data
3. **Real-time Updates**: DAU calculations updated throughout the day
4. **Audit Trail**: Analytics queries logged for compliance

### Construction Industry Context

1. **Shift Patterns**: Analytics account for construction work shift patterns
2. **Site-based Activity**: DAU includes site-specific user engagement
3. **Safety Compliance**: User activity related to safety training and compliance
4. **Seasonal Variations**: Recognition of seasonal construction industry patterns

## Error Handling & Edge Cases

### Data Availability Issues

1. **Missing Data**: Handling periods with incomplete data
2. **Data Processing Delays**: Graceful handling of delayed analytics processing
3. **Historical Gaps**: Management of data gaps in historical analytics
4. **System Downtime**: Impact of system maintenance on analytics accuracy

### Performance Considerations

1. **Large Date Ranges**: Optimization for high-volume analytics queries
2. **Real-time Processing**: Balance between accuracy and performance
3. **Cache Strategy**: Intelligent caching for frequently accessed dates
4. **Database Load**: Query optimization for analytics database impact

## Security Considerations

### Access Control

1. **Admin-Only Access**: Strict authentication for analytics endpoints
2. **Role Validation**: Verification of administrative permissions
3. **Audit Logging**: Comprehensive logging of analytics access
4. **Data Sensitivity**: Protection of business intelligence data

### Privacy Protection

1. **User Anonymization**: Individual user data not exposed in aggregates
2. **GDPR Compliance**: Analytics processing compliant with privacy regulations
3. **Data Minimization**: Only necessary data included in analytics
4. **Retention Policies**: Appropriate data retention and cleanup policies

## Performance Characteristics

### Expected Performance

- **Response Time**: < 500ms for recent dates, < 2s for historical data
- **Throughput**: 50+ concurrent analytics requests
- **Data Freshness**: Real-time or near real-time DAU updates
- **Cache Hit Rate**: 80%+ for frequently requested dates

### Optimization Strategies

1. **Caching Layer**: Multi-level caching for analytics data
2. **Database Indexing**: Optimized indexes for date-based queries
3. **Precomputation**: Pre-calculated analytics for common queries
4. **Async Processing**: Background processing for complex analytics

## Integration Patterns

### Business Intelligence Integration

```javascript
// Dashboard integration example
const getDauAnalytics = async (date) => {
  const response = await fetch(`/v1/admins/dau?date=${date}`, {
    headers: {
      'Authorization': `Bearer ${adminToken}`
    }
  });
  
  const data = await response.json();
  
  // Update dashboard metrics
  updateDashboardMetrics({
    dau: data.dailyActiveUsers,
    growth: data.comparisonData.previousDay.percentageChange,
    platformDistribution: data.platformBreakdown
  });
};
```

### Reporting System Integration

```javascript
// Automated reporting integration
const generateDauReport = async (startDate, endDate) => {
  const dates = generateDateRange(startDate, endDate);
  const dauData = [];
  
  for (const date of dates) {
    const dayData = await fetch(`/v1/admins/dau?date=${date}`);
    dauData.push(await dayData.json());
  }
  
  return generateAnalyticsReport(dauData);
};
```

## Monitoring & Observability

### Key Metrics

1. **Query Performance**: Response time distribution for DAU queries
2. **Data Accuracy**: Validation of DAU calculations against source data
3. **Cache Effectiveness**: Cache hit rates and performance impact
4. **Error Rate**: Frequency and types of analytics query errors

### Business Metrics

1. **DAU Trends**: Week-over-week and month-over-month DAU trends
2. **Platform Adoption**: Platform usage distribution and trends
3. **User Engagement**: Session duration and activity depth metrics
4. **Growth Patterns**: User acquisition and retention patterns

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

DAU analytics are crucial for understanding construction site digital engagement patterns. Peak usage typically aligns with shift changes, safety briefings, and administrative periods, requiring specialized analytics interpretation for the construction industry.

### Data Analysis Considerations

1. **Seasonal Patterns**: Construction industry shows seasonal usage variations
2. **Site-Specific Trends**: Different construction sites may show different engagement patterns
3. **Role-Based Usage**: Different user types (contractors, workers, admins) have distinct usage patterns
4. **Mobile-First**: Construction workers primarily access systems via mobile devices

### Future Enhancements

1. **Predictive Analytics**: Machine learning-based DAU forecasting
2. **Cohort Analysis**: User cohort-based engagement analysis
3. **Geographic Segmentation**: Location-based DAU analytics
4. **Real-time Streaming**: Live DAU tracking and alerting