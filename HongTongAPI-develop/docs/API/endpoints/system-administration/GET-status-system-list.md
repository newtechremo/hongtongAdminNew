# GET /v1/status - List System Statuses

Retrieves a paginated list of system health statuses with optional filtering by health status type. This endpoint provides visibility into current and historical system operational states.

## Endpoint Information

- **URL**: `/v1/status`
- **Method**: `GET`
- **Authentication**: `JWTUserGuard` (Standard user authentication required)
- **Content-Type**: `application/json`
- **Rate Limiting**: Applied via Redis-based throttling

## Business Context

### System Health Monitoring
This endpoint enables comprehensive system health monitoring for the HongTong platform by providing:
- **Real-time Status**: Current operational state visible to all users
- **Transparency**: Platform health information accessible to 625,000+ construction workers
- **Historical Tracking**: Complete maintenance history and operational patterns
- **Monitoring Integration**: API support for automated monitoring systems

### User Experience
Users can monitor system health to:
- Check current operational status before critical operations
- Review planned maintenance schedules
- Access historical system reliability data
- Understand system availability patterns

## Request

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | `number` | No | `1` | Page number for pagination |
| `count` | `number` | No | `20` | Items per page (minimum 20) |
| `healthStatus` | `HealthStatusEnum` | No | - | Filter by specific health status |

#### Health Status Filter Values
```typescript
enum HealthStatusEnum {
  'OperatingNormally' = 'OperatingNormally',      // System functioning normally
  'ApplyingHotfix' = 'ApplyingHotfix',            // Emergency maintenance active
  'InMaintenanceMode' = 'InMaintenanceMode'        // Planned maintenance active
}
```

### Example Requests

#### 1. Get Current System Status (All Statuses)
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status?page=1&count=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### 2. Check if System is Operating Normally
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status?healthStatus=OperatingNormally&page=1&count=5" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### 3. Monitor Active Maintenance Operations
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status?healthStatus=InMaintenanceMode&page=1&count=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### 4. Check for Active Hotfixes
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status?healthStatus=ApplyingHotfix" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

#### 5. Get Historical System Status (High Volume)
```bash
curl -X GET "https://api.hongtongsystem.com/v1/status?page=1&count=50" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Response

### Success Response (200 OK)

#### System Status List Response
```json
{
  "statuses": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "authorName": "관리자",
      "title": "System Operations Restored",
      "description": "Database hotfix completed successfully. All systems are now operating normally.",
      "isNormalAnnouncement": false,
      "isClosed": false,
      "healthStatus": "OperatingNormally",
      "issuedAt": "2024-01-15T14:30:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "parentStatusUUID": null,
      "parentStatus": null,
      "childStatusHistoryList": [],
      "createdAt": "2024-01-15T14:30:00.000Z",
      "updatedAt": "2024-01-15T14:30:00.000Z"
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "authorName": "관리자",
      "title": "Emergency Database Hotfix",
      "description": "Critical database performance issue requires immediate hotfix. System may experience intermittent slowdowns.",
      "isNormalAnnouncement": false,
      "isClosed": true,
      "healthStatus": "ApplyingHotfix",
      "issuedAt": "2024-01-15T12:00:00.000Z",
      "closedAt": "2024-01-15T14:30:00.000Z",
      "estimatedCompletionTime": "2024-01-15T14:30:00.000Z",
      "parentStatusUUID": null,
      "parentStatus": null,
      "childStatusHistoryList": [
        {
          "uuid": "550e8400-e29b-41d4-a716-446655440002",
          "authorName": "관리자",
          "title": "Hotfix Progress Update",
          "description": "Database optimization 80% complete. System performance improving.",
          "isNormalAnnouncement": false,
          "isClosed": true,
          "healthStatus": "ApplyingHotfix",
          "issuedAt": "2024-01-15T13:30:00.000Z",
          "closedAt": "2024-01-15T14:30:00.000Z",
          "estimatedCompletionTime": "2024-01-15T14:30:00.000Z",
          "parentStatusUUID": "550e8400-e29b-41d4-a716-446655440001"
        }
      ],
      "createdAt": "2024-01-15T12:00:00.000Z",
      "updatedAt": "2024-01-15T14:30:00.000Z"
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440003",
      "authorName": "관리자",
      "title": "Scheduled Maintenance - January 2024",
      "description": "Monthly database optimization and security updates. System will be unavailable for 2 hours.",
      "isNormalAnnouncement": false,
      "isClosed": true,
      "healthStatus": "InMaintenanceMode",
      "issuedAt": "2024-01-14T02:00:00.000Z",
      "closedAt": "2024-01-14T04:00:00.000Z",
      "estimatedCompletionTime": "2024-01-14T04:00:00.000Z",
      "parentStatusUUID": null,
      "parentStatus": null,
      "childStatusHistoryList": [],
      "createdAt": "2024-01-14T02:00:00.000Z",
      "updatedAt": "2024-01-14T04:00:00.000Z"
    }
  ],
  "totalCount": 45
}
```

#### Empty Result Set
```json
{
  "statuses": [],
  "totalCount": 0
}
```

#### Single Status Filter Result
```json
{
  "statuses": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "authorName": "관리자",
      "title": "System Operations Restored",
      "description": "Database hotfix completed successfully. All systems are now operating normally.",
      "isNormalAnnouncement": false,
      "isClosed": false,
      "healthStatus": "OperatingNormally",
      "issuedAt": "2024-01-15T14:30:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "parentStatusUUID": null,
      "parentStatus": null,
      "childStatusHistoryList": [],
      "createdAt": "2024-01-15T14:30:00.000Z",
      "updatedAt": "2024-01-15T14:30:00.000Z"
    }
  ],
  "totalCount": 1
}
```

### Error Responses

#### 400 Bad Request - Invalid Parameters
```json
{
  "statusCode": 400,
  "message": [
    "healthStatus must be a valid enum value",
    "page must be a positive number",
    "count must be a positive number"
  ],
  "error": "Bad Request",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 401 Unauthorized - Invalid Token
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 500 Internal Server Error - System Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

## Response Schema

### SystemStatusBaseResponse
```typescript
interface SystemStatusBaseResponse {
  uuid: string;                           // Unique status identifier
  authorName: string;                     // Administrator who created the status
  title?: string;                         // Optional status title
  description: string;                    // Status description
  isNormalAnnouncement: boolean;          // false for system health statuses
  isClosed: boolean;                      // Whether operation is complete
  healthStatus: HealthStatusEnum;         // System health level
  issuedAt: Date | null;                 // Operation start time
  closedAt: Date | null;                 // Operation completion time
  estimatedCompletionTime: Date | null;   // Expected completion time
  parentStatusUUID: string | null;        // Parent operation UUID
  parentStatus: SystemStatusBaseResponse | null;           // Parent operation details
  childStatusHistoryList: SystemStatusBaseResponse[];      // Child operation history
  createdAt: Date;                        // Record creation timestamp
  updatedAt: Date;                        // Record last modified timestamp
}
```

### SystemStatusesWithCountResponse
```typescript
interface SystemStatusesWithCountResponse {
  statuses: SystemStatusBaseResponse[];   // Array of system status records
  totalCount: number;                     // Total records available
}
```

## Business Logic & Features

### Status Filtering Logic
The endpoint provides comprehensive filtering capabilities:
- **No Filter**: Returns all system health statuses (excludes normal announcements)
- **Health Status Filter**: Returns only statuses matching specified health status
- **Chronological Order**: Results sorted by creation date, newest first
- **Relationship Loading**: Includes parent-child status relationships

### Pagination Behavior
```typescript
// Default pagination settings
const defaultPage = 1;
const defaultCount = 20;  // Minimum enforced
const maxCount = 100;     // Implementation limit

// Query parameters processing
query.page = query.page ? query.page : defaultPage;
query.count = query.count >= defaultCount ? query.count : defaultCount;
```

### Parent-Child Relationship Loading
The endpoint automatically loads hierarchical status relationships:
- **Parent Status**: Root operation (maintenance, hotfix)
- **Child Status History**: All extensions and updates to the operation
- **Complete Context**: Full operational history for comprehensive monitoring

## Technical Implementation

### Database Query Structure
```typescript
// Service implementation for status retrieval
const statuses = await statusService.findAllOperatingStatus({
  page: query.page,
  count: query.count,
  healthStatus: query.healthStatus
});

// Includes relationship loading and pagination
const findOptions: FindManyOptions<Status> = {
  where: {
    isNormalAnnouncement: false,
    healthStatus: query.healthStatus || undefined
  },
  relations: {
    parentStatus: true,
    childStatusHistoryList: true
  },
  order: { createdAt: 'DESC' },
  take: query.count,
  skip: (query.page - 1) * query.count
};
```

### Performance Optimizations
1. **Indexed Queries**: Database indexes on `isNormalAnnouncement`, `healthStatus`, and `createdAt`
2. **Selective Loading**: Only loads relationships for system status records
3. **Count Optimization**: Separate count query for pagination metadata
4. **Caching Strategy**: Status list cached for high-frequency monitoring requests

## Integration Patterns

### System Health Dashboard
```typescript
// Dashboard integration example
async function getSystemHealthOverview() {
  // Check current operational status
  const currentStatus = await api.get('/v1/status', {
    params: { healthStatus: 'OperatingNormally', count: 1 }
  });
  
  // Get active maintenance operations
  const activeOperations = await api.get('/v1/status', {
    params: { healthStatus: 'InMaintenanceMode' }
  });
  
  return {
    isOperational: currentStatus.data.totalCount > 0,
    activeMaintenance: activeOperations.data.statuses,
    lastUpdate: currentStatus.data.statuses[0]?.createdAt
  };
}
```

### Monitoring System Integration
```typescript
// Monitoring system health check
async function performHealthCheck() {
  try {
    const response = await api.get('/v1/status', {
      params: { 
        healthStatus: 'OperatingNormally',
        count: 1 
      }
    });
    
    const isHealthy = response.data.totalCount > 0;
    const lastNormalStatus = response.data.statuses[0];
    
    return {
      status: isHealthy ? 'healthy' : 'degraded',
      lastNormalOperation: lastNormalStatus?.createdAt,
      details: lastNormalStatus?.description
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
}
```

### Historical Analysis
```typescript
// System reliability analysis
async function getReliabilityMetrics(days: number = 30) {
  const allStatuses = await api.get('/v1/status', {
    params: { count: 1000 }  // Get comprehensive history
  });
  
  const statuses = allStatuses.data.statuses;
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  const recentStatuses = statuses.filter(s => 
    new Date(s.createdAt) > cutoffDate
  );
  
  const maintenanceCount = recentStatuses.filter(s => 
    s.healthStatus === 'InMaintenanceMode'
  ).length;
  
  const hotfixCount = recentStatuses.filter(s => 
    s.healthStatus === 'ApplyingHotfix'
  ).length;
  
  return {
    totalIncidents: maintenanceCount + hotfixCount,
    plannedMaintenance: maintenanceCount,
    emergencyRepairs: hotfixCount,
    period: `${days} days`
  };
}
```

## Security Considerations

### Access Control
- **User Authentication**: Requires valid JWT token for access
- **Public Information**: System health status is generally public within the platform
- **Rate Limiting**: Prevents abuse through Redis-based throttling
- **Query Validation**: All parameters validated to prevent injection attacks

### Data Privacy
- **Operational Transparency**: Health status information is intentionally visible to users
- **Administrative Details**: Internal system details limited in public responses
- **Audit Trail**: Request logging for system monitoring and troubleshooting

## Use Cases & Applications

### Real-Time Monitoring
1. **User Interfaces**: Display current system status on dashboards and mobile apps
2. **API Integration**: Third-party systems monitor platform health
3. **Automated Alerts**: Monitoring systems trigger alerts based on status changes
4. **Load Balancing**: Systems route traffic based on operational status

### Historical Analysis
1. **Reliability Reporting**: Track system uptime and maintenance patterns
2. **Performance Metrics**: Analyze maintenance frequency and duration
3. **Planning**: Use historical data for future maintenance scheduling
4. **Compliance**: Maintain operational records for audit requirements

### Business Intelligence
1. **Uptime Tracking**: Calculate system availability percentages
2. **Maintenance Planning**: Optimize maintenance windows based on historical data
3. **Resource Allocation**: Plan technical resources based on operational patterns
4. **User Communication**: Proactive communication about expected maintenance

This endpoint provides essential visibility into system health and operational status, enabling effective monitoring, planning, and communication across the HongTong construction workforce management platform.