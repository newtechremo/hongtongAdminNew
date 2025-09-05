# GET /v1/admins/yau - Year Active Users Analytics

## Overview
**Endpoint:** `GET /v1/admins/yau`  
**Description:** Retrieves Year Active Users (YAU) analytics for administrative reporting and user engagement monitoring  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT Back Office Admin Token
- **Guard:** `JWTBackOfficeAdminGuard`
- **Minimum Role:** Back Office Administrator

## Request Parameters

### Query Parameters
| Parameter | Type   | Required | Default | Description                    |
|-----------|--------|----------|---------|--------------------------------|
| year      | string | No       | "2024"  | Target year for YAU analytics  |

### Example Request
```http
GET /v1/admins/yau?year=2024
Authorization: Bearer <admin_jwt_token>
```

## Response Format

### Success Response (200)
```json
{
  "year": "2024",
  "yearActiveUsers": 1250,
  "previousYear": "2023",
  "previousYearActiveUsers": 1100,
  "growthRate": 13.64,
  "monthlyBreakdown": [
    {
      "month": "01",
      "activeUsers": 890,
      "newUsers": 45
    },
    {
      "month": "02",
      "activeUsers": 920,
      "newUsers": 52
    }
  ],
  "metadata": {
    "calculatedAt": "2025-08-28T10:30:00Z",
    "dataSource": "user_activity_logs",
    "includedUserTypes": ["contractor", "partner_company", "tong_place"]
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid year format. Please provide year in YYYY format",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized. Admin token required",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for admin analytics",
  "error": "Forbidden"
}
```

## Business Logic & Features

### Analytics Calculation
- **YAU Definition:** Users who performed any meaningful action within the specified year
- **Activity Tracking:** Includes login, attendance creation, document management, profile updates
- **User Types:** Aggregates across contractors, partner companies, and construction sites
- **Growth Calculation:** Year-over-year comparison with percentage growth rate

### Data Aggregation
- **Monthly Breakdown:** YAU data segmented by month for trend analysis
- **New User Tracking:** Identification of new user registrations per month
- **Historical Comparison:** Comparison with previous year for growth metrics
- **Real-time Updates:** Analytics updated daily with latest activity data

## Implementation Notes

### Performance Considerations
- **Query Optimization:** Uses indexed user activity tables for fast retrieval
- **Caching Strategy:** Results cached for 1 hour to reduce database load
- **Data Processing:** Background jobs maintain pre-calculated YAU metrics
- **Memory Management:** Efficient aggregation queries to handle large datasets

### Administrative Use Cases
- **Business Intelligence:** Annual user engagement reporting for stakeholders
- **Growth Planning:** User acquisition and retention trend analysis
- **Platform Health:** Overall ecosystem activity monitoring
- **Resource Planning:** Infrastructure scaling decisions based on user growth

## Error Handling
- Invalid year formats return structured error messages
- Missing authentication tokens trigger 401 responses
- Insufficient permissions result in 403 errors
- Database connectivity issues return 503 service unavailable

## Related APIs
- `GET /v1/admins/dau` - Daily Active Users analytics
- `GET /v1/admins/mau` - Monthly Active Users analytics
- `GET /v1/admins/yau/period` - YAU analytics for date ranges
- `GET /v1/admins/getallusers` - Total user count analytics

## Usage Examples

### Basic YAU Retrieval
```javascript
const response = await fetch('/v1/admins/yau?year=2024', {
  headers: {
    'Authorization': `Bearer ${adminToken}`,
    'Content-Type': 'application/json'
  }
});
const yauData = await response.json();
console.log(`2024 YAU: ${yauData.yearActiveUsers}`);
```

### Growth Rate Analysis
```javascript
const currentYear = await getYAU('2024');
const previousYear = await getYAU('2023');
const growthRate = ((currentYear.yearActiveUsers - previousYear.yearActiveUsers) / previousYear.yearActiveUsers) * 100;
```

## Korean Construction Industry Context
- **Annual Reporting:** Supports Korean construction industry annual business reporting requirements
- **Workforce Analytics:** Tracks seasonal workforce patterns in construction projects
- **Compliance Monitoring:** Assists with labor management and safety training participation tracking
- **Business Growth:** Measures platform adoption across Korean construction companies