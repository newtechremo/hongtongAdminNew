# GET /v1/admins/mau

**Verification Status**: ✅ Verified - 2025-08-29

## Overview

This API endpoint retrieves Monthly Active Users (MAU) analytics data for a specified year and month. It provides back office administrators with access to monthly active user metrics for business intelligence and platform monitoring. This is critical business metrics for platform growth analysis and operational decision-making.

## Technical Specification

- **Controller**: `AdminsController`
- **Service Method**: `adminsService.getMAU()`
- **Route**: `GET /v1/admins/mau`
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

| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| `year` | string | No | Target year | "2024" | Valid year string |
| `month` | string | No | Target month (01-12) | "01" | Valid month 01-12 |

### Query Parameter DTO
```typescript
export class MAUQueryDto {
  @IsOptional()
  @IsString()
  year?: string = '2024';  // 연도, 기본값은 2024년

  @IsOptional()
  @IsString()  
  month?: string = '01';  // 월, 기본값은 1월. 01 ~ 12로 입력한다
}
```

### Request Validation
- `year` parameter is optional, defaults to "2024"
- `month` parameter is optional, defaults to "01"
- Month must be in 01-12 format (zero-padded)
- Admin authentication token required
- Back office administrator role required

## Response

### Success Response (200 OK)
```json
{
  "startDate": "2025-01-01",
  "endDate": "2025-01-31",
  "monthlyActiveUsers": 8642
}
```

### Response Schema
```typescript
export class MAUSuccessResponse {
  startDate: string;  // MAU 시작일 ex) "2024-09-01"
  endDate: string;    // MAU 종료일 ex) "2024-09-30"
  monthlyActiveUsers: number;  // MAU(월별 유저 수). 기간 동안 중복 유저는 한 번만 count됨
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

### MAU Calculation Process
1. **Parameter Validation**: Validate year and month query parameters using MAUQueryDto
2. **Admin Authentication**: Verify back office admin token via JWTBackOfficeAdminGuard
3. **Service Call**: Call adminsService.getMAU() with validated query parameters
4. **Date Range Setup**: Calculate full month boundaries (1st to last day of month)
5. **Google Analytics Query**: Query Google Analytics API for unique users in the month
6. **User Deduplication**: Ensure each user is counted only once per month
7. **Response Formation**: Return structured MAU data with date range and user count

### Key Business Rules
- Only back office administrators can access analytics data
- Year and month parameters have default values (2024, 01)
- Data sourced from Google Analytics API integration
- Real-time or near-real-time data depending on Analytics API availability
- Monthly queries return unique active user count for the specified month period
- Users active multiple days in the month are counted only once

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
- **Unique User Counting**: Deduplication across the entire month period

### Authentication System
- **Guard**: JWTBackOfficeAdminGuard validates admin access
- **Token Type**: Back office admin JWT token required
- **Role Verification**: Ensures user has administrative privileges
- **Bearer Token**: Authorization header with Bearer prefix

### Service Layer Integration
- **Service Method**: `adminsService.getMAU(query: MAUQueryDto)`
- **Response Processing**: Returns MAUSuccessResponse structure
- **Error Transformation**: Service exceptions handled at controller level

## Dependencies

### Internal Services
- `AdminsService`: Core business logic for analytics operations
- `JWTBackOfficeAdminGuard`: Admin authentication and authorization
- `MAUQueryDto`: Request parameter validation with defaults
- `MAUSuccessResponse`: Response structure definition

### External Services
- **Google Analytics API**: Primary data source for user activity metrics
- **JWT Authentication**: Token validation for admin access

### Validation Dependencies
- `@IsOptional()` decorator for optional parameters
- `@IsString()` decorator for parameter validation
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
- **Input Validation**: Parameter validation with secure defaults

## Performance Considerations

### Response Time
- **Target Response Time**: < 1500ms under normal conditions
- **Google Analytics Dependency**: Response time varies with external API
- **Network Latency**: Affected by Google Analytics API latency
- **Data Processing**: Month-long data aggregation requires more processing

### Scalability
- **Stateless Operation**: No session state maintained
- **External API Dependency**: Limited by Google Analytics API rate limits
- **Caching Potential**: Could implement caching for completed months
- **Concurrent Requests**: Can handle multiple concurrent admin requests

### Optimization
- **Query Efficiency**: Month-range queries are more complex than single-day
- **Error Handling**: Efficient exception handling with minimal overhead
- **Response Size**: Small response payload with minimal data transfer
- **Memory Usage**: Moderate memory footprint for monthly analytics queries

## Usage Examples

### cURL Example
```bash
curl -X GET \
  'https://api.example.com/v1/admins/mau?year=2025&month=01' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

### Default Parameters Example
```bash
# Uses default year=2024, month=01
curl -X GET \
  'https://api.example.com/v1/admins/mau' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

### TypeScript Client Example
```typescript
interface MAURequest {
  year?: string;    // Optional, defaults to "2024"
  month?: string;   // Optional, defaults to "01"
}

interface MAUResponse {
  startDate: string;
  endDate: string;
  monthlyActiveUsers: number;
}

async function getMAU(
  adminToken: string, 
  year?: string, 
  month?: string
): Promise<MAUResponse> {
  const params = new URLSearchParams();
  if (year) params.append('year', year);
  if (month) params.append('month', month);
  
  const queryString = params.toString();
  const url = `https://api.example.com/v1/admins/mau${queryString ? '?' + queryString : ''}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`MAU fetch failed: ${response.status}`);
  }

  return await response.json();
}

// Usage examples
try {
  // Current month with defaults
  const defaultMAU = await getMAU(adminToken);
  console.log(`Default MAU: ${defaultMAU.monthlyActiveUsers}`);
  
  // Specific month and year
  const specificMAU = await getMAU(adminToken, '2025', '01');
  console.log(`Jan 2025 MAU: ${specificMAU.monthlyActiveUsers}`);
  
  // Only specify year (uses default month 01)
  const yearMAU = await getMAU(adminToken, '2025');
  console.log(`2025 Q1 MAU: ${yearMAU.monthlyActiveUsers}`);
} catch (error) {
  console.error('Failed to fetch MAU:', error.message);
}
```

### JavaScript Fetch Example
```javascript
// Fetch MAU for specific year and month
function fetchMAU(year = '2024', month = '01') {
  const params = new URLSearchParams({
    year: year,
    month: month
  });

  fetch(`https://api.example.com/v1/admins/mau?${params}`, {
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
    console.log('Monthly Active Users:', data.monthlyActiveUsers);
    console.log('Period:', `${data.startDate} to ${data.endDate}`);
  })
  .catch(error => {
    console.error('Error fetching MAU:', error);
  });
}

// Usage
fetchMAU('2025', '01');  // January 2025
fetchMAU();              // Uses defaults (2024, 01)
```

### Admin Dashboard Integration Example
```typescript
// Admin dashboard component for MAU display
class MAUAnalytics {
  private adminToken: string;

  constructor(adminToken: string) {
    this.adminToken = adminToken;
  }

  async loadMAUTrends(months: Array<{year: string, month: string}>): Promise<void> {
    try {
      const mauPromises = months.map(({year, month}) => 
        this.getMAU(year, month)
      );
      
      const mauData = await Promise.all(mauPromises);
      this.renderTrends(mauData);
    } catch (error) {
      this.showError(`Failed to load MAU trends: ${error.message}`);
    }
  }

  private async getMAU(year: string, month: string): Promise<MAUResponse> {
    const params = new URLSearchParams({ year, month });
    const response = await fetch(
      `https://api.example.com/v1/admins/mau?${params}`,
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
      throw new Error(errorData.message || 'Failed to fetch MAU');
    }

    return await response.json();
  }

  private renderTrends(mauData: MAUResponse[]): void {
    const chartData = mauData.map(data => ({
      period: `${data.startDate.substring(0, 7)}`, // YYYY-MM format
      users: data.monthlyActiveUsers
    }));
    
    console.log('MAU Trends:', chartData);
    // Render chart with data
  }

  private showError(message: string): void {
    console.error(message);
    document.getElementById('mau-error').textContent = message;
  }
}
```

### Month Validation Helper
```typescript
// Utility functions for month parameter validation
class MAUHelper {
  static validateMonth(month: string): boolean {
    const monthNum = parseInt(month, 10);
    return monthNum >= 1 && monthNum <= 12 && month.length === 2;
  }

  static validateYear(year: string): boolean {
    const yearNum = parseInt(year, 10);
    return yearNum >= 2020 && yearNum <= 2030 && year.length === 4;
  }

  static formatMonth(month: number): string {
    return month.toString().padStart(2, '0');
  }

  static getCurrentMAUParams(): {year: string, month: string} {
    const now = new Date();
    return {
      year: now.getFullYear().toString(),
      month: this.formatMonth(now.getMonth() + 1)
    };
  }
}

// Usage
const currentParams = MAUHelper.getCurrentMAUParams();
const currentMAU = await getMAU(adminToken, currentParams.year, currentParams.month);
```

## Related Documentation

- [GET /v1/admins/dau](./GET-admins-dau.md) - Daily Active Users analytics
- [GET /v1/admins/yau](./GET-admins-yau.md) - Yearly Active Users analytics
- [GET /v1/admins/mau/period](./GET-admins-mau-period.md) - MAU for date range
- [GET /v1/admins/dau/month](./GET-admins-dau-month.md) - DAU for entire month
- [GET /v1/admins/getallusers](./GET-admins-getallusers.md) - Total user count
- [GET /v1/admins/uniqueuser](./GET-admins-uniqueuser.md) - Unique active users in period
- [Admin Authentication](../../authentication/admin-authentication.md) - Admin token requirements
- [Google Analytics Integration](../../integrations/google-analytics.md) - Analytics API setup