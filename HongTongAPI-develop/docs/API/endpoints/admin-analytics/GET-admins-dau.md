# GET /v1/admins/dau

**Verification Status**: ✅ Verified - 2025-08-29

## Overview

This API endpoint retrieves Daily Active Users (DAU) analytics data for a specified date. It provides back office administrators with access to daily active user metrics for business intelligence and platform monitoring. This is critical business metrics for platform growth analysis and operational decision-making.

## Technical Specification

- **Controller**: `AdminsController`
- **Service Method**: `adminsService.getDAU()`
- **Route**: `GET /v1/admins/dau`
- **API Version**: v1
- **Module**: `AdminsModule`
- **Guard**: `JWTBackOfficeAdminGuard`

## Request

### Headers
```
Authorization: Bearer {admin_jwt_token}
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `date` | string | Yes | Target date in YYYY-MM-DD format | Valid date string |

### Query Parameter DTO
```typescript
export class DAUQueryDto {
  @IsString()
  date: string;  // 구하고자 하는 날짜, YYYY-MM-DD로 입력한다
}
```

### Request Validation
- `date` parameter is required
- Date must be provided in YYYY-MM-DD format
- Admin authentication token required
- Back office administrator role required

## Response

### Success Response (200 OK)
```json
{
  "startDate": "2025-01-15",
  "dailyActiveUsers": 1247
}
```

### Response Schema
```typescript
export class DAUOneDaySuccessResponse {
  startDate: string;  // 날짜 정보 ex) "2024-09-01"
  dailyActiveUsers: number;  // Daily Active User count
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Un Authorized Response Message",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden Request Response Message",
  "error": "Forbidden"
}
```

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout Response Message",
  "error": "Request Timeout"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Request Exception Message",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server error. Failed to fetch Data.",
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

## Business Logic

### DAU Calculation Process
1. **Parameter Validation**: Validate date query parameter using DAUQueryDto
2. **Admin Authentication**: Verify back office admin token via JWTBackOfficeAdminGuard
3. **Service Call**: Call adminsService.getDAU() with validated query parameters
4. **Google Analytics Query**: Query Google Analytics API for active users on specified date
5. **Data Processing**: Process and validate analytics response
6. **Response Formation**: Return structured DAU data with startDate and dailyActiveUsers

### Key Business Rules
- Only back office administrators can access analytics data
- Date must be provided in valid YYYY-MM-DD format
- Data sourced from Google Analytics API integration
- Real-time or near-real-time data depending on Analytics API availability
- Single date queries return daily active user count for that specific date

### Error Handling Process
1. **Controller Level**: Try-catch wrapper handles all exceptions
2. **HttpException Passthrough**: Known HTTP exceptions are re-thrown as-is
3. **Generic Error Handling**: Unknown errors converted to 500 Internal Server Error
4. **Standard Error Message**: "Internal Server error. Failed to fetch Data."

## Integration Details

### Google Analytics API Integration
- **Data Source**: Google Analytics API for user activity metrics
- **Authentication**: Google Analytics service account authentication
- **Rate Limiting**: Subject to Google Analytics API rate limits
- **Data Accuracy**: Depends on Google Analytics data processing delays

### Authentication System
- **Guard**: JWTBackOfficeAdminGuard validates admin access
- **Token Type**: Back office admin JWT token required
- **Role Verification**: Ensures user has administrative privileges
- **Bearer Token**: Authorization header with Bearer prefix

### Service Layer Integration
- **Service Method**: `adminsService.getDAU(query: DAUQueryDto)`
- **Response Processing**: Returns DAUOneDaySuccessResponse structure
- **Error Transformation**: Service exceptions handled at controller level

## Dependencies

### Internal Services
- `AdminsService`: Core business logic for analytics operations
- `JWTBackOfficeAdminGuard`: Admin authentication and authorization
- `DAUQueryDto`: Request parameter validation
- `DAUOneDaySuccessResponse`: Response structure definition

### External Services
- **Google Analytics API**: Primary data source for user activity metrics
- **JWT Authentication**: Token validation for admin access

### Validation Dependencies
- `@IsString()` decorator for date parameter validation
- NestJS validation pipe for automatic DTO validation
- Class-validator for parameter constraint checking

## Security Considerations

### Access Control
- **Admin Only**: Restricted to back office administrators only
- **JWT Authentication**: Requires valid admin JWT token
- **Guard Protection**: JWTBackOfficeAdminGuard enforces access control
- **Role-Based Access**: Admin role verification required

### Data Security
- **Business Metrics**: Contains sensitive business intelligence data
- **Analytics Data**: User activity patterns and engagement metrics
- **Access Logging**: Admin access logged for audit purposes
- **Data Privacy**: Compliance with data privacy regulations

### API Security
- **Bearer Token**: Secure token transmission via Authorization header
- **HTTPS Only**: All communications encrypted in transit
- **Rate Limiting**: Subject to general API rate limiting policies
- **Input Validation**: Strict validation of date parameters

## Performance Considerations

### Response Time
- **Target Response Time**: < 1000ms under normal conditions
- **Google Analytics Dependency**: Response time varies with external API
- **Network Latency**: Affected by Google Analytics API latency
- **Data Processing**: Minimal processing overhead for single date queries

### Scalability
- **Stateless Operation**: No session state maintained
- **External API Dependency**: Limited by Google Analytics API rate limits
- **Caching Potential**: Could implement caching for frequently requested dates
- **Concurrent Requests**: Can handle multiple concurrent admin requests

### Optimization
- **Query Efficiency**: Single date queries are lightweight
- **Error Handling**: Efficient exception handling with minimal overhead
- **Response Size**: Small response payload with minimal data transfer
- **Memory Usage**: Low memory footprint for analytics queries

## Usage Examples

### cURL Example
```bash
curl -X GET \
  'https://api.example.com/v1/admins/dau?date=2025-01-15' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

### TypeScript Client Example
```typescript
interface DAURequest {
  date: string;  // YYYY-MM-DD format
}

interface DAUResponse {
  startDate: string;
  dailyActiveUsers: number;
}

async function getDAU(date: string, adminToken: string): Promise<DAUResponse> {
  const response = await fetch(
    `https://api.example.com/v1/admins/dau?date=${date}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`DAU fetch failed: ${response.status}`);
  }

  return await response.json();
}

// Usage example
try {
  const dauData = await getDAU('2025-01-15', adminToken);
  console.log(`DAU for ${dauData.startDate}: ${dauData.dailyActiveUsers}`);
} catch (error) {
  console.error('Failed to fetch DAU:', error.message);
}
```

### JavaScript Fetch Example
```javascript
// Fetch DAU for specific date
fetch('https://api.example.com/v1/admins/dau?date=2025-01-15', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' + adminToken,
    'Content-Type': 'application/json',
  },
})
.then(response => {
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
})
.then(data => {
  console.log('Daily Active Users:', data.dailyActiveUsers);
  console.log('Date:', data.startDate);
})
.catch(error => {
  console.error('Error fetching DAU:', error);
});
```

### Admin Dashboard Integration Example
```typescript
// Admin dashboard component for DAU display
class DAUWidget {
  private adminToken: string;

  constructor(adminToken: string) {
    this.adminToken = adminToken;
  }

  async loadDAUForDate(date: string): Promise<void> {
    try {
      const dauData = await this.getDAU(date);
      this.updateWidget(dauData);
    } catch (error) {
      this.showError(`Failed to load DAU for ${date}: ${error.message}`);
    }
  }

  private async getDAU(date: string): Promise<DAUResponse> {
    const response = await fetch(
      `https://api.example.com/v1/admins/dau?date=${date}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.adminToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch DAU');
    }

    return await response.json();
  }

  private updateWidget(data: DAUResponse): void {
    document.getElementById('dau-count').textContent = data.dailyActiveUsers.toString();
    document.getElementById('dau-date').textContent = data.startDate;
  }

  private showError(message: string): void {
    console.error(message);
    document.getElementById('dau-error').textContent = message;
  }
}
```

## Related Documentation

- [GET /v1/admins/mau](./GET-admins-mau.md) - Monthly Active Users analytics
- [GET /v1/admins/yau](./GET-admins-yau.md) - Yearly Active Users analytics
- [GET /v1/admins/dau/period](./GET-admins-dau-period.md) - DAU for date range
- [GET /v1/admins/dau/month](./GET-admins-dau-month.md) - DAU for entire month
- [GET /v1/admins/getallusers](./GET-admins-getallusers.md) - Total user count
- [GET /v1/admins/uniqueuser](./GET-admins-uniqueuser.md) - Unique active users in period
- [Admin Authentication](../../authentication/admin-authentication.md) - Admin token requirements
- [Google Analytics Integration](../../integrations/google-analytics.md) - Analytics API setup