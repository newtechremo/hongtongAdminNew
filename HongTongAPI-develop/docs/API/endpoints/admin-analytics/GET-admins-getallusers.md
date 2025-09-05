# GET /v1/admins/getallusers

**Verification Status**: ✅ Verified - 2025-08-29

## Overview

This API endpoint retrieves the total number of users registered in the system database. It provides back office administrators with a simple count of all users for basic analytics and monitoring purposes. This is a fundamental metric for platform growth tracking and system monitoring.

## Technical Specification

- **Controller**: `AdminsController`
- **Service Method**: `adminsService.getAllUsers()`
- **Route**: `GET /v1/admins/getallusers`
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
This endpoint does not accept any query parameters.

### Request Validation
- No request parameters required
- Admin authentication token required
- Back office administrator role required

## Response

### Success Response (200 OK)
```json
{
  "totalUsers": 52834
}
```

### Response Schema
```typescript
export class GetAllUsersSuccessResponse {
  totalUsers: number;  // Total Users count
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

### User Count Process
1. **Admin Authentication**: Verify back office admin token via JWTBackOfficeAdminGuard
2. **Service Call**: Call adminsService.getAllUsers() with no parameters
3. **Database Query**: Execute database query to count all registered users
4. **Response Formation**: Return total user count in structured response

### Key Business Rules
- Only back office administrators can access user count data
- Count includes all registered users in the database
- No filtering or segmentation applied
- Simple aggregation query for total count
- Real-time count from database (no caching specified)

### Error Handling Process
1. **Controller Level**: Try-catch wrapper handles all exceptions
2. **HttpException Passthrough**: Known HTTP exceptions are re-thrown as-is
3. **Generic Error Handling**: Unknown errors converted to 500 Internal Server Error
4. **Standard Error Message**: "Internal Server error. Failed to fetch Data."

## Integration Details

### Database Integration
- **Data Source**: Internal user management database
- **Query Type**: Simple COUNT(*) query on user table
- **Performance**: Direct database query without complex joins
- **Accuracy**: Real-time count from primary user database

### Authentication System
- **Guard**: JWTBackOfficeAdminGuard validates admin access
- **Token Type**: Back office admin JWT token required
- **Role Verification**: Ensures user has administrative privileges
- **Bearer Token**: Authorization header with Bearer prefix

### Service Layer Integration
- **Service Method**: `adminsService.getAllUsers()`
- **Response Processing**: Returns GetAllUsersSuccessResponse structure
- **Error Transformation**: Service exceptions handled at controller level

## Dependencies

### Internal Services
- `AdminsService`: Core business logic for user operations
- `JWTBackOfficeAdminGuard`: Admin authentication and authorization
- `GetAllUsersSuccessResponse`: Response structure definition

### External Services
- **Database Connection**: Primary database for user data
- **JWT Authentication**: Token validation for admin access

### Database Dependencies
- User management table/collection for total count
- Database connection pool for query execution
- No external API dependencies

## Security Considerations

### Access Control
- **Admin Only**: Restricted to back office administrators only
- **JWT Authentication**: Requires valid admin JWT token
- **Guard Protection**: JWTBackOfficeAdminGuard enforces access control
- **Role-Based Access**: Admin role verification required

### Data Security
- **Aggregate Data**: Returns only count, no personal information
- **Analytics Data**: Basic metric for platform monitoring
- **Access Logging**: Admin access logged for audit purposes
- **No Sensitive Data**: Count only, no user details exposed

### API Security
- **Bearer Token**: Secure token transmission via Authorization header
- **HTTPS Only**: All communications encrypted in transit
- **Rate Limiting**: Subject to general API rate limiting policies
- **Simple Operation**: Minimal attack surface due to simplicity

## Performance Considerations

### Response Time
- **Target Response Time**: < 500ms under normal conditions
- **Database Dependency**: Response time varies with database performance
- **Simple Query**: COUNT query is typically fast with proper indexing
- **No Complex Processing**: Minimal processing overhead

### Scalability
- **Database Load**: Single query with minimal database impact
- **Concurrent Requests**: Can handle multiple concurrent admin requests
- **Caching Potential**: Could implement short-term caching for performance
- **Resource Efficient**: Low memory and CPU usage

### Optimization
- **Database Indexing**: Proper indexing on user table for count queries
- **Error Handling**: Efficient exception handling with minimal overhead
- **Response Size**: Minimal response payload
- **Memory Usage**: Very low memory footprint

## Usage Examples

### cURL Example
```bash
curl -X GET \
  'https://api.example.com/v1/admins/getallusers' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

### TypeScript Client Example
```typescript
interface GetAllUsersResponse {
  totalUsers: number;
}

async function getAllUsers(adminToken: string): Promise<number> {
  const response = await fetch(
    'https://api.example.com/v1/admins/getallusers',
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Get all users failed: ${response.status}`);
  }

  const data: GetAllUsersResponse = await response.json();
  return data.totalUsers;
}

// Usage example
try {
  const totalUsers = await getAllUsers(adminToken);
  console.log(`Total registered users: ${totalUsers}`);
} catch (error) {
  console.error('Failed to fetch total users:', error.message);
}
```

### JavaScript Fetch Example
```javascript
// Fetch total user count
fetch('https://api.example.com/v1/admins/getallusers', {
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
  console.log('Total Users:', data.totalUsers);
  document.getElementById('user-count').textContent = data.totalUsers.toLocaleString();
})
.catch(error => {
  console.error('Error fetching total users:', error);
});
```

### Admin Dashboard Integration Example
```typescript
// Admin dashboard component for user count display
class UserCountWidget {
  private adminToken: string;
  private refreshInterval: number;

  constructor(adminToken: string, refreshInterval = 30000) {
    this.adminToken = adminToken;
    this.refreshInterval = refreshInterval;
  }

  async initialize(): Promise<void> {
    await this.updateUserCount();
    setInterval(() => this.updateUserCount(), this.refreshInterval);
  }

  private async updateUserCount(): Promise<void> {
    try {
      const totalUsers = await this.getAllUsers();
      this.renderUserCount(totalUsers);
    } catch (error) {
      this.showError(`Failed to update user count: ${error.message}`);
    }
  }

  private async getAllUsers(): Promise<number> {
    const response = await fetch(
      'https://api.example.com/v1/admins/getallusers',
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
      throw new Error(errorData.message || 'Failed to fetch user count');
    }

    const data = await response.json();
    return data.totalUsers;
  }

  private renderUserCount(count: number): void {
    const formattedCount = count.toLocaleString();
    document.getElementById('total-users').textContent = formattedCount;
    document.getElementById('user-count-updated').textContent = new Date().toLocaleTimeString();
  }

  private showError(message: string): void {
    console.error(message);
    document.getElementById('user-count-error').textContent = message;
  }
}

// Usage
const userWidget = new UserCountWidget(adminToken);
userWidget.initialize();
```

### Monitoring and Alerting Example
```typescript
// User count monitoring for alerts
class UserCountMonitor {
  private adminToken: string;
  private thresholds: {
    growth: number;
    decline: number;
  };
  private lastCount: number | null = null;

  constructor(adminToken: string, thresholds = { growth: 1000, decline: 100 }) {
    this.adminToken = adminToken;
    this.thresholds = thresholds;
  }

  async checkUserGrowth(): Promise<void> {
    try {
      const currentCount = await this.getAllUsers();
      
      if (this.lastCount !== null) {
        const change = currentCount - this.lastCount;
        
        if (change >= this.thresholds.growth) {
          this.alertGrowth(change, currentCount);
        } else if (change <= -this.thresholds.decline) {
          this.alertDecline(Math.abs(change), currentCount);
        }
      }
      
      this.lastCount = currentCount;
    } catch (error) {
      console.error('User count monitoring failed:', error.message);
    }
  }

  private async getAllUsers(): Promise<number> {
    const response = await fetch(
      'https://api.example.com/v1/admins/getallusers',
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.adminToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch user count: ${response.status}`);
    }

    const data = await response.json();
    return data.totalUsers;
  }

  private alertGrowth(growth: number, total: number): void {
    console.log(`🚀 Significant user growth detected: +${growth} users (Total: ${total})`);
    // Send notification to administrators
  }

  private alertDecline(decline: number, total: number): void {
    console.warn(`⚠️ User count decline detected: -${decline} users (Total: ${total})`);
    // Send alert to administrators
  }
}
```

### Batch Analytics Collection Example
```typescript
// Collect user count as part of larger analytics batch
class AnalyticsCollector {
  private adminToken: string;

  constructor(adminToken: string) {
    this.adminToken = adminToken;
  }

  async collectDashboardMetrics(): Promise<{
    totalUsers: number;
    timestamp: string;
  }> {
    const totalUsers = await this.getAllUsers();
    
    return {
      totalUsers,
      timestamp: new Date().toISOString()
    };
  }

  private async getAllUsers(): Promise<number> {
    const response = await fetch(
      'https://api.example.com/v1/admins/getallusers',
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.adminToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch user count: ${response.status}`);
    }

    const data = await response.json();
    return data.totalUsers;
  }
}
```

## Related Documentation

- [GET /v1/admins/dau](./GET-admins-dau.md) - Daily Active Users analytics
- [GET /v1/admins/mau](./GET-admins-mau.md) - Monthly Active Users analytics
- [GET /v1/admins/yau](./GET-admins-yau.md) - Yearly Active Users analytics
- [GET /v1/admins/uniqueuser](./GET-admins-uniqueuser.md) - Unique active users in period
- [Admin Authentication](../../authentication/admin-authentication.md) - Admin token requirements
- [User Management APIs](../../user-management/) - User registration and management