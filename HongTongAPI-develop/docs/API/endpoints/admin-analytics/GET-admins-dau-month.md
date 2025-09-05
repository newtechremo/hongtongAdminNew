# GET /admins/dau/month - Monthly DAU Breakdown API

## Overview
Retrieves Daily Active Users (DAU) breakdown for a specific month. This critical analytics API provides daily-level user activity data within a month period, enabling administrators to monitor user engagement patterns and identify trends in platform usage.

## Business Context
- **Purpose**: Provides granular daily user activity analytics for administrative dashboards
- **Primary Users**: System administrators, data analysts, business intelligence teams
- **Business Impact**: Essential for understanding user engagement patterns, identifying peak usage periods, and making data-driven decisions about platform improvements

## Technical Specifications

### HTTP Method & Endpoint
```
GET /admins/dau/month
```

### Authentication Requirements
- **Authentication**: Required (Bearer Token)
- **Guard**: `JWTBackOfficeAdminGuard` (implied from admin analytics context)
- **Authorization Level**: Administrator access required

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `year` | string | No | "2024" | Target year in YYYY format |
| `month` | string | No | "01" | Target month in MM format (01-12) |

### Request Example
```bash
# Get DAU breakdown for January 2024 (default)
curl -X GET "https://api.example.com/admins/dau/month" \
  -H "Authorization: Bearer {admin_jwt_token}"

# Get DAU breakdown for specific month
curl -X GET "https://api.example.com/admins/dau/month?year=2024&month=06" \
  -H "Authorization: Bearer {admin_jwt_token}"
```

### Response Schema

#### Success Response (200)
```typescript
interface MonthlyDAUResponse {
  // Returns daily breakdown of active users for the specified month
  data: Array<{
    date: string;           // Format: YYYY-MM-DD
    dailyActiveUsers: number;
  }>;
  startDate: string;        // First day of the month (YYYY-MM-DD)
  endDate: string;          // Last day of the month (YYYY-MM-DD)
  totalDays: number;        // Number of days in the month
  averageDAU: number;       // Average daily active users for the month
}
```

#### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid month format. Use MM format (01-12)",
  "error": "Bad Request"
}
```

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Unauthorized access. Admin privileges required",
  "error": "Unauthorized"
}
```

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Internal Server error. Failed to fetch Data.",
  "error": "Internal Server Error"
}
```

**503 Service Unavailable**
```json
{
  "statusCode": 503,
  "message": "Analytics service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Implementation Details

### Service Method
```typescript
async getDAUInMonth(query: MAUQueryDto): Promise<MonthlyDAUResponse>
```

### Internal Processing
1. **Date Calculation**: Automatically calculates the last day of the specified month
2. **Period Generation**: Creates start date (YYYY-MM-01) and end date (YYYY-MM-LastDay)
3. **DAU Query**: Internally calls `getDAUPeriod()` with the calculated date range
4. **Google Analytics Integration**: Retrieves data from Google Analytics API
5. **Data Transformation**: Processes raw analytics data into structured daily breakdown

### Database Operations
- Queries Google Analytics API for user activity data
- No direct database writes (read-only analytics operation)
- Validates response data format before returning

## Usage Examples

### Basic Monthly Analysis
```javascript
// Get current month DAU breakdown
const response = await fetch('/admins/dau/month', {
  headers: {
    'Authorization': 'Bearer ' + adminToken
  }
});
const dauData = await response.json();

// Process daily DAU data
dauData.forEach(day => {
  console.log(`${day.date}: ${day.dailyActiveUsers} users`);
});
```

### Historical Comparison
```javascript
// Compare multiple months
const months = ['01', '02', '03'];
const yearlyData = await Promise.all(
  months.map(month => 
    fetch(`/admins/dau/month?year=2024&month=${month}`)
      .then(res => res.json())
  )
);
```

## Performance Considerations

### Response Time
- **Expected**: 2-5 seconds (depends on Google Analytics API response time)
- **Timeout**: 120 seconds (standard API timeout)

### Rate Limiting
- Subject to standard API throttling limits
- Google Analytics API quotas may apply

### Caching Strategy
- Consider implementing Redis caching for frequently accessed months
- Cache TTL: 1 hour for current month, 24 hours for historical months

## Related Endpoints

### Complementary Analytics APIs
- `GET /admins/dau/period` - DAU for custom date ranges
- `GET /admins/mau` - Monthly Active Users summary
- `GET /admins/yau` - Yearly Active Users summary

### Dashboard Integration
- Commonly used with other admin analytics endpoints for comprehensive reporting
- Part of the core administrative analytics suite

## Monitoring & Alerts

### Key Metrics to Monitor
- **Response Time**: Should remain under 10 seconds
- **Error Rate**: Monitor 500/503 errors indicating Google Analytics issues
- **Usage Patterns**: Track which months are most frequently queried

### Business Intelligence Usage
- **Daily Monitoring**: Track day-over-day user activity changes
- **Trend Analysis**: Identify weekly and monthly usage patterns
- **Capacity Planning**: Use DAU trends for infrastructure scaling decisions

## Security Considerations

### Access Control
- Restricted to administrators only
- Sensitive user activity data requires proper authorization
- Audit trail recommended for analytics data access

### Data Privacy
- Aggregated data only (no individual user identification)
- Complies with data privacy regulations
- No PII exposed in analytics responses

---

**File Location**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/admins/admins.controller.ts:456`  
**Service Method**: `adminsService.getDAUInMonth()`  
**Last Updated**: 2025-08-27