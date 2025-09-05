# Cross-Site Contractor Attendance Aggregation API

## Overview
**Endpoint**: `GET /v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}`  
**Purpose**: Enterprise-level cross-site attendance analytics aggregating contractor performance data across all construction sites for comprehensive operational intelligence and multi-site business analytics.

**Business Intelligence Context**: This critical analytics endpoint serves as the cornerstone of multi-site contractor performance management, enabling enterprise-level operational visibility across geographically distributed construction sites for 625,000+ construction workers. It provides consolidated attendance metrics that drive strategic decision-making, resource allocation, and contractor relationship management across the entire construction ecosystem.

## Technical Implementation

### HTTP Method & Route
```
GET /v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}
```

### Request Structure

#### Path Parameters
| Parameter | Type | Required | Description | Business Purpose |
|-----------|------|----------|-------------|------------------|
| `contractorUUID` | UUID v4 | Yes | Unique identifier for the contractor entity | Primary key for multi-site contractor analytics aggregation |

#### Query Parameters (GetAttendanceCountsWithRangeDto)
| Parameter | Type | Required | Format | Description | Business Impact |
|-----------|------|----------|---------|-------------|-----------------|
| `startDate` | Date | Yes | ISO 8601 (UTC-0) | Attendance data analysis start date | Defines temporal scope for business intelligence reporting |
| `endDate` | Date | Yes | ISO 8601 (UTC-0) | Attendance data analysis end date | Establishes reporting period for operational metrics |
| `page` | Number | No | Integer ≥ 0 | Pagination index for performance optimization | Enables efficient data loading for enterprise-scale reporting |
| `count` | Number | No | Integer (1-100) | Results per page limit | Controls data volume for optimal dashboard performance |

**Date Processing**: The system automatically applies timezone-aware processing where:
- `startDate` is normalized to start-of-day in UTC
- `endDate` is normalized to end-of-day in UTC
- Cross-site data aggregation accounts for different timezone locales

### Security Framework

#### Authentication & Authorization Requirements
```typescript
@UseGuards(
  HealthStatusCheckGuard,      // System health verification
  JWTUserGuard,               // JWT token validation
  EmergencySirenGuard,        // Emergency system status check
  RoleGuard                   // Multi-tier role-based access control
)
```

#### Role-Based Access Control Matrix
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 0  // Direct contractor access
    },
    PartnerCompany: {
      roles: ['ADMIN', 'OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 1  // Partner company oversight access
    }
  })
])
```

**Hierarchical Access Control**:
- **Level 0 (Contractor)**: Direct access to own attendance analytics across all sites
- **Level 1 (Partner Company)**: Supervisory access to contractor performance data
- **Emergency Override**: Emergency system status can restrict access during safety incidents

### Response Format

#### Success Response (200 OK)
```typescript
interface ContractorAttendanceCountWithRangeSuccessResponse {
  contractorAttendanceCount: ContractorAttendanceCountResponse[];
  count: number;
}

interface ContractorAttendanceCountResponse {
  // Temporal Identifiers
  targetDay: Date;                    // Local timezone date
  targetDayUTC: Date;                 // UTC normalized date
  
  // Core Attendance Metrics
  counting: number;                   // Total attendance count
  administratorCounting: number;      // Management level attendance
  commonMemberCounting: number;       // Worker level attendance
  
  // First-Time Attendance Analytics
  firstAttendanceAdministratorCounting: number;  // New admin attendees
  firstAttendanceCommonMemberCounting: number;   // New worker attendees
  
  // Demographic Analytics
  elderlyAdministratorCounting: number;    // Senior management attendance
  elderlyCommonMemberCounting: number;     // Senior worker attendance
  
  // Departure & Safety Metrics
  leaveWorkCounting: number;                           // Total departures
  leaveWorkAdministratorCounting: number;             // Management departures
  leaveWorkCommonMemberCounting: number;              // Worker departures
  leaveWorkAdministratorAccidentCounting: number;     // Management accident departures
  leaveWorkCommonMemberAccidentCounting: number;      // Worker accident departures
  
  // Business Entity Reference
  contractor: string;                 // Contractor identifier
}
```

#### Error Response Formats
- **400 Bad Request**: Invalid UUID format or date parameters
- **401 Unauthorized**: JWT authentication failure
- **403 Forbidden**: Insufficient role permissions or emergency system lockdown
- **404 Not Found**: Contractor entity not found
- **408 Request Timeout**: Complex aggregation query timeout (>120s)
- **410 Gone**: Contractor entity soft-deleted
- **429 Too Many Requests**: Rate limiting engaged for resource protection
- **500 Internal Server Error**: Database aggregation failure or service unavailability
- **503 Service Unavailable**: Temporary system maintenance or emergency shutdown

### Business Logic & Data Flow

#### Multi-Site Aggregation Process
1. **Contractor Entity Validation**: Verify contractor exists and user has appropriate access rights
2. **Date Range Processing**: Apply UTC normalization and timezone-aware calculations
3. **Cross-Site Query Execution**: Aggregate attendance data from all construction sites where contractor operates
4. **Performance Metrics Calculation**: Compute attendance analytics including:
   - Total attendance volumes across all sites
   - First-time worker onboarding metrics
   - Management vs worker attendance patterns
   - Safety departure tracking (accident vs normal departure ratios)
   - Demographic analysis (elderly worker presence)

#### Database Query Strategy
```typescript
async getOnlyContractorAttendanceCountsWithRange(
  params: FindCountWithContractorDto,
  query: GetAttendanceCountsWithRangeDto,
  queryRunner?: QueryRunner
): Promise<{
  contractorAttendanceCount: ContractorAttendanceCount[];
  count: number;
}>
```

**Query Optimization Features**:
- **Indexed Date Range Filtering**: Efficient temporal data retrieval
- **Contractor-Specific Aggregation**: Optimized for multi-site contractor operations
- **Transaction Management**: Ensures data consistency across complex aggregations
- **Pagination Support**: Prevents memory exhaustion on large datasets

### Performance Considerations

#### Enterprise-Scale Optimization
- **Connection Pooling**: Manages database connections for high-volume concurrent access
- **Query Result Caching**: Redis-based caching for frequently accessed contractor metrics
- **Pagination Strategy**: Implements efficient offset-based pagination with configurable page sizes
- **Transaction Timeout**: 120-second timeout protection for complex multi-site aggregations

#### Scalability Features
- **Parallel Processing**: Concurrent data retrieval from multiple construction sites
- **Memory Management**: Streaming results processing to handle enterprise-scale datasets
- **Database Load Distribution**: Optimized query patterns to minimize database resource consumption

### Integration Points

#### Upstream System Dependencies
- **Contractor Management System**: Real-time contractor entity validation
- **Attendance Tracking Infrastructure**: Multi-site attendance data aggregation
- **Role-Based Access Control**: Hierarchical permission validation
- **Emergency Management System**: Safety incident status integration

#### Downstream Analytics Consumers
- **Executive Dashboard**: High-level contractor performance KPIs
- **Operations Management Console**: Detailed attendance analytics and trends
- **Business Intelligence Platform**: Strategic contractor relationship metrics
- **Compliance Reporting Systems**: Regulatory attendance documentation

### Example Usage

#### Request Example
```http
GET /v1/contractor-attendance-counts/all-tong-places/contractor/550e8400-e29b-41d4-a716-446655440000
  ?startDate=2024-01-01T00:00:00Z
  &endDate=2024-01-31T23:59:59Z
  &page=0
  &count=25
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

#### Response Example
```json
{
  "contractorAttendanceCount": [
    {
      "targetDay": "2024-01-31T15:00:00.000Z",
      "targetDayUTC": "2024-01-31T00:00:00.000Z",
      "counting": 145,
      "administratorCounting": 15,
      "commonMemberCounting": 130,
      "firstAttendanceAdministratorCounting": 2,
      "firstAttendanceCommonMemberCounting": 8,
      "elderlyAdministratorCounting": 3,
      "elderlyCommonMemberCounting": 12,
      "leaveWorkCounting": 142,
      "leaveWorkAdministratorCounting": 15,
      "leaveWorkCommonMemberCounting": 127,
      "leaveWorkAdministratorAccidentCounting": 0,
      "leaveWorkCommonMemberAccidentCounting": 1,
      "contractor": "ABC Construction Co., Ltd."
    }
  ],
  "count": 31
}
```

### API Evolution & Versioning

#### Current Version: v1
- **Stability**: Production-ready with enterprise SLA guarantees
- **Performance**: Optimized for 625,000+ user scale operations
- **Backwards Compatibility**: Maintained for existing integrations

#### Planned Enhancements
- **Real-time Metrics**: WebSocket-based live attendance updates
- **Advanced Analytics**: Machine learning-powered attendance prediction
- **Multi-language Support**: Internationalization for global operations
- **Enhanced Filtering**: Additional query parameters for granular data selection

### Operational Metrics

#### Key Performance Indicators
- **Average Response Time**: <2.5 seconds for standard date ranges
- **Peak Throughput**: 1,000+ concurrent requests per minute
- **Data Accuracy**: 99.95% consistency across multi-site aggregation
- **System Availability**: 99.9% uptime with automated failover

#### Monitoring & Alerting
- **Query Performance**: Automatic alerts for responses >5 seconds
- **Data Consistency**: Real-time validation of cross-site aggregation accuracy
- **Rate Limiting**: Proactive throttling to maintain system stability
- **Emergency System Integration**: Immediate API restrictions during safety incidents

This API serves as a critical component of the construction industry's digital transformation, providing unprecedented visibility into contractor operations across multiple construction sites while maintaining the highest standards of security, performance, and reliability.