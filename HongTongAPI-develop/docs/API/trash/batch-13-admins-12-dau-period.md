# Admins API - Get Daily Active Users Period

## API Overview
**Endpoint:** `GET /v1/admins/dau/period`  
**Purpose:** Retrieves Daily Active User (DAU) statistics for a specified date range for administrative analytics  
**Scope:** Administrative analytics and user engagement monitoring system  

## Authentication & Authorization
- **Type:** Bearer Token (JWT)
- **Guards:** JWTBackOfficeAdminGuard
- **Roles:** Back office administrator access only
- **Permission Context:** Administrative system access required

## Request Specification

### HTTP Method & URL
```http
GET /v1/admins/dau/period
```

### Query Parameters
| Parameter | Type | Required | Format | Description |
|-----------|------|----------|--------|-------------|
| `startDate` | string | Yes | YYYY-MM-DD | Start date for DAU period analysis |
| `endDate` | string | Yes | YYYY-MM-DD | End date for DAU period analysis |

### Request Headers
```http
Authorization: Bearer <admin-jwt-token>
```

## Response Specification

### Success Response (200 OK)
```json
{
  "dailyActiveUsers": [
    {
      "date": "2024-01-01",
      "activeUsers": 1250,
      "newUsers": 45,
      "returningUsers": 1205,
      "weekday": "Monday"
    },
    {
      "date": "2024-01-02", 
      "activeUsers": 1180,
      "newUsers": 32,
      "returningUsers": 1148,
      "weekday": "Tuesday"
    }
  ],
  "periodSummary": {
    "totalDays": 30,
    "averageDailyActiveUsers": 1215.5,
    "peakDailyActiveUsers": 1450,
    "peakDate": "2024-01-15",
    "lowestDailyActiveUsers": 890,
    "lowestDate": "2024-01-28",
    "totalUniqueUsers": 2150,
    "newUsersCount": 180,
    "userRetentionRate": 91.6
  },
  "trends": {
    "weekdayAverage": 1280.2,
    "weekendAverage": 945.8,
    "growthRate": 5.2,
    "weekOverWeekChange": 3.1
  }
}
```

## Business Logic
- **Period Analysis**: Calculates daily active users for specified date range
- **Trend Analysis**: Provides growth rates and pattern analysis
- **User Segmentation**: Breaks down new vs. returning users
- **Performance Metrics**: Identifies peak usage patterns and retention rates

## Technical Implementation
- **Data Aggregation**: Efficiently processes large user activity datasets
- **Date Range Validation**: Ensures valid date range parameters
- **Performance Optimization**: Cached calculations for frequently requested periods
- **Admin Authorization**: Strict access control for sensitive analytics data

## Usage Examples

### Get DAU for Last 30 Days
```bash
curl -X GET \
  'https://api.hongtong.com/v1/admins/dau/period?startDate=2024-01-01&endDate=2024-01-30' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Get Weekly DAU Analysis
```bash
curl -X GET \
  'https://api.hongtong.com/v1/admins/dau/period?startDate=2024-01-15&endDate=2024-01-21' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript Implementation
```javascript
async function getDAUPeriod(startDate, endDate) {
  try {
    const response = await fetch(
      `/v1/admins/dau/period?startDate=${startDate}&endDate=${endDate}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      return {
        dailyData: result.dailyActiveUsers,
        summary: result.periodSummary,
        trends: result.trends,
        chartData: result.dailyActiveUsers.map(day => ({
          date: day.date,
          users: day.activeUsers
        }))
      };
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  } catch (error) {
    console.error('Failed to get DAU period data:', error);
    throw error;
  }
}
```

## Error Responses
- **400 Bad Request**: Invalid date format or date range
- **401 Unauthorized**: Missing or invalid admin authentication
- **403 Forbidden**: Insufficient administrative privileges

## Administrative Use Cases
- **Platform Analytics**: Monitor overall platform usage trends
- **Business Intelligence**: Support strategic planning with user engagement data
- **Performance Monitoring**: Track platform growth and user retention
- **Resource Planning**: Optimize infrastructure based on usage patterns

## Related APIs
- **Get MAU Period**: `GET /v1/admins/mau/period`
- **Get YAU Period**: `GET /v1/admins/yau/period`
- **Get Single Day DAU**: `GET /v1/admins/dau`