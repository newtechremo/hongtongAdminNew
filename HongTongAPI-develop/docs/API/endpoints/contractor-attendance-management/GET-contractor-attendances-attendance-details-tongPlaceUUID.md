# GET /v1/contractor-attendances/attendance-details/{tongPlaceUUID}

## Business Context

This API serves as a critical component of the enterprise workforce management system, providing comprehensive contractor attendance status queries with advanced filtering capabilities for construction site oversight. It enables supervisory personnel to monitor and analyze contractor attendance patterns across workplace locations, supporting regulatory compliance and operational efficiency for the management of 625,000+ construction workers.

The endpoint facilitates real-time attendance oversight, enabling construction site managers to track worker presence, approval statuses, team assignments, and accident records within specific workplace locations. This functionality is essential for maintaining safety standards, ensuring proper workforce allocation, and meeting regulatory reporting requirements in large-scale construction operations.

## Technical Implementation

### Endpoint Details
- **Method**: `GET`
- **Path**: `/v1/contractor-attendances/attendance-details/{tongPlaceUUID}`
- **Controller**: `ContractorAttendancesController.searchContractorAttendance`
- **Lines**: 196-286

### Multi-Database Architecture
The implementation leverages a sophisticated multi-database approach:

- **Primary Database (MySQL)**: Manages attendance records, user relationships, and organizational hierarchies
- **Profile System Integration**: Retrieves worker profile information with optimized batch queries
- **Timezone Processing**: Handles localized datetime calculations based on workplace timezone settings
- **Transaction Management**: Ensures data consistency across complex multi-table queries

### Query Processing Pipeline

1. **Parameter Validation**: Validates required `contractorUUID` and optional filtering parameters
2. **Timezone Conversion**: Converts target date to workplace-specific timezone using `moment.tz()`
3. **Attendance Aggregation**: Executes complex queries to retrieve attendance records with user associations
4. **Profile Enrichment**: Batch-loads worker profiles using optimized UUID-based queries
5. **Data Transformation**: Restructures response data for client consumption with role-based field mapping

## Security Framework

### Multi-Layer Authentication
```typescript
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
```

1. **HealthStatusCheckGuard**: Validates system health and operational status
2. **JWTUserGuard**: Enforces JWT-based authentication with token validation
3. **EmergencySirenGuard**: Implements emergency protocol restrictions and safety compliance

### Authorization Requirements
- **Authentication**: Bearer token required (`ApiBearerAuth('authorization')`)
- **Access Control**: Organizational hierarchy-based access validation
- **Resource Permissions**: Contractor-specific data access restrictions

## Request Specification

### Path Parameters
- **tongPlaceUUID** (required): Workplace location identifier
  - Type: `UUID v4`
  - Validation: Must be valid workplace UUID
  - Description: Target construction site for attendance query

### Query Parameters

#### Required Parameters
- **contractorUUID** (required): Contractor organization identifier
  - Type: `UUID v4`
  - Validation: Must be valid contractor UUID
  - Description: Primary contractor filter for attendance records

- **searchUserType** (required): User type filter
  - Type: `SEARCH_ATTENDANCE_USER_TYPE` enum
  - Values: Administrator or worker classification
  - Description: Filters attendance records by user role classification

- **targetDay** (required): Target date for attendance query
  - Type: `Date` (ISO string format)
  - Validation: Must be valid ISO date string
  - Description: Specific date for attendance record retrieval
  - Processing: Converted to workplace timezone and normalized to start of day

#### Optional Filtering Parameters

- **teamUUID**: Team-based filtering
  - Type: `string[]` (array of UUIDs)
  - Validation: Each element must be valid UUID v4
  - Description: Filters attendance by specific team assignments
  - Processing: Automatically converted to array if single value provided

- **keyword**: Search term filtering
  - Type: `string`
  - Validation: Maximum 1000 characters
  - Description: Text-based search across attendance records

- **attendanceAccident**: Accident occurrence filter
  - Type: `boolean`
  - Processing: String-to-boolean transformation
  - Description: Filters records with registered accident incidents

- **attendanceApproved**: Approval status filter
  - Type: `boolean`
  - Processing: String-to-boolean transformation
  - Description: Filters by attendance approval status

#### Pagination Parameters
- **page**: Page number (inherited from PageNation)
- **limit**: Results per page (inherited from PageNation)

#### Sorting Parameters
- **sortingKey**: Sorting field selection
  - Type: `SEARCH_ATTENDANCE_SORTING_KEY` enum
  - Values: `attendanceTime`, `role`, `team`, `note`
  - Description: Field for result ordering

- **sortDirection**: Sort direction
  - Type: `SORT_DIRECTION_ENUM`
  - Values: `ASC`, `DESC`
  - Description: Ascending or descending sort order

## Response Specification

### Success Response (200 OK)
```typescript
{
  contractorAttendance: SearchContractorAttendance[],
  count: number
}
```

#### SearchContractorAttendance Schema
```typescript
{
  // Attendance Information
  attendanceDateLocal: string,           // Localized attendance date
  attendanceTime: Date | null,           // Check-in timestamp
  attendanceDateUTC: string | null,      // UTC attendance date (search field)
  leaveWorkTime: Date | null,           // Check-out timestamp  
  leaveWorkDateUTC: string | null,      // UTC leave work date (search field)
  
  // Organization Details
  affiliatedCompany: string | null,      // Associated company name
  
  // Status Information
  note: ATTENDANCE_NOTE | null,          // System notes (accident, auto-checkout)
  attendanceApproved: boolean,           // Approval status
  isFirstAttendance: boolean,            // First-time attendance flag
  role: TRole | null,                    // User role classification
  
  // User Association
  userUUID: string,                      // Worker identifier
  
  // Related Entity Information
  team: TeamDefaultSuccessResponse | null,        // Team assignment
  jobTitle: JobTitleDefaultSuccessResponse | null, // Job title/occupation
  profile: ProfileDefaultSuccessResponse | null,   // Worker profile data
  
  // Base Entity Fields (inherited)
  uuid: string,                          // Primary identifier
  createdAt: Date,                       // Record creation timestamp
  updatedAt: Date                        // Last modification timestamp
}
```

## Data Flow Architecture

### Transaction-Based Processing
```typescript
const { tongPlaceAttendance, count } = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // 1. Workplace Validation and Timezone Processing
    const tongPlace = await tongPlacesService.findTongPlace(params, queryRunner);
    const adjustedTargetDay = moment.tz(targetDay, tongPlace.timeZoneLocale)
                                    .startOf('day').toDate();
    
    // 2. Attendance Query with Filtering
    const attendances = await tongPlaceAttendancesService
                             .searchTongPlaceAttendance(params, query, true, queryRunner);
    
    // 3. Profile Batch Loading
    const userUUIDs = attendances.tongPlaceAttendance.map(item => item.user.uuid);
    const profiles = await profilesService.findProfileList(userUUIDs, true, queryRunner);
    
    // 4. Data Association and Enrichment
    attendances.tongPlaceAttendance.forEach((item, idx) => {
      const profile = profiles.filter(p => p.owner.uuid === userUUIDs[idx])[0];
      Object.assign(item, { profile });
    });
    
    return attendances;
  }
);
```

### Response Transformation Pipeline
1. **Role Mapping**: Converts `contractorRole` to generic `role` field
2. **Field Cleanup**: Removes internal references (`tongPlace`, `user`, role-specific fields)
3. **UUID Association**: Maps user UUID for client reference
4. **Profile Integration**: Attaches worker profile information

## Business Logic Implementation

### Contractor Workforce Management
- **Organizational Filtering**: Restricts data access to authorized contractor organizations
- **Timezone Normalization**: Ensures consistent date handling across multiple time zones
- **Profile Association**: Enriches attendance data with comprehensive worker information
- **Team-Based Filtering**: Supports granular team-level attendance oversight

### Advanced Filtering Capabilities
- **Multi-Team Support**: Handles array-based team filtering for complex organizational structures
- **Accident Integration**: Incorporates safety incident tracking with attendance records
- **Approval Workflow**: Differentiates between approved and pending attendance records
- **Keyword Search**: Enables text-based searching across attendance data

### Performance Optimizations
- **Batch Profile Loading**: Minimizes database queries through optimized batch operations
- **Transaction Isolation**: Ensures data consistency during complex multi-table operations
- **Index Utilization**: Leverages database indexes for efficient UUID-based lookups

## Error Handling

### Client Errors (4xx)
- **400 Bad Request**: Missing required `contractorUUID` parameter
  ```json
  {
    "message": "Bad Request. contractorUUID is needed."
  }
  ```

- **401 Unauthorized**: Invalid or missing authentication token
- **403 Forbidden**: Insufficient permissions for contractor data access
- **404 Not Found**: Specified workplace or contractor not found
- **410 Gone**: Resource no longer available
- **429 Too Many Requests**: Rate limiting exceeded

### Server Errors (5xx)
- **500 Internal Server Error**: Database transaction failures or system errors
- **503 Service Unavailable**: Temporary system maintenance or overload
- **408 Request Timeout**: Query execution timeout

## Integration Points

### External Service Dependencies
- **TongPlaceAttendancesService**: Core attendance data retrieval
- **ProfilesService**: Worker profile information management
- **TongPlacesService**: Workplace configuration and timezone management

### Database Integration
- **MySQL Transactions**: Ensures ACID compliance for complex queries
- **Connection Pooling**: Optimizes database resource utilization
- **Query Optimization**: Leverages prepared statements and index-based lookups

## Performance Considerations

### Scalability Features
- **Pagination Support**: Handles large datasets efficiently with configurable page sizes
- **Index-Based Filtering**: Utilizes database indexes for UUID and date-based queries
- **Batch Processing**: Minimizes N+1 query problems through optimized batch operations

### Resource Optimization
- **Transaction Management**: Uses read-only transactions for query operations
- **Memory Efficiency**: Processes results in batches to prevent memory overflow
- **Connection Pooling**: Reuses database connections for improved performance

### Monitoring and Observability
- **Error Logging**: Comprehensive error tracking with serialized error handlers
- **Performance Metrics**: Transaction timing and query performance monitoring
- **Resource Utilization**: Database connection and memory usage tracking

## Usage Examples

### Basic Attendance Query
```http
GET /v1/contractor-attendances/attendance-details/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer <jwt_token>
Content-Type: application/json

Query Parameters:
- contractorUUID=123e4567-e89b-12d3-a456-426614174000
- searchUserType=WORKER
- targetDay=2024-01-15T00:00:00.000Z
```

### Advanced Filtered Query
```http
GET /v1/contractor-attendances/attendance-details/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer <jwt_token>

Query Parameters:
- contractorUUID=123e4567-e89b-12d3-a456-426614174000
- searchUserType=WORKER
- targetDay=2024-01-15T00:00:00.000Z
- teamUUID[]=team-uuid-1&teamUUID[]=team-uuid-2
- attendanceApproved=false
- sortingKey=attendanceTime
- sortDirection=DESC
- page=1
- limit=50
```

### Response Example
```json
{
  "contractorAttendance": [
    {
      "uuid": "att-uuid-123",
      "attendanceDateLocal": "2024-01-15",
      "attendanceTime": "2024-01-15T08:30:00Z",
      "attendanceDateUTC": "2024-01-15",
      "leaveWorkTime": null,
      "leaveWorkDateUTC": null,
      "affiliatedCompany": "ABC Construction Co.",
      "note": null,
      "attendanceApproved": false,
      "isFirstAttendance": true,
      "role": "WORKER",
      "userUUID": "user-uuid-456",
      "team": {
        "uuid": "team-uuid-789",
        "name": "Site Preparation Team",
        "createdAt": "2024-01-10T00:00:00Z",
        "updatedAt": "2024-01-10T00:00:00Z"
      },
      "jobTitle": {
        "uuid": "job-title-uuid-101",
        "name": "Construction Worker",
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z"
      },
      "profile": {
        "uuid": "profile-uuid-202",
        "name": "John Doe",
        "phoneNumber": "+82-10-1234-5678",
        "createdAt": "2024-01-05T00:00:00Z",
        "updatedAt": "2024-01-05T00:00:00Z"
      },
      "createdAt": "2024-01-15T08:30:00Z",
      "updatedAt": "2024-01-15T08:30:00Z"
    }
  ],
  "count": 1
}
```

## Regulatory Compliance

### Construction Industry Standards
- **Worker Tracking**: Maintains comprehensive attendance records for regulatory reporting
- **Safety Integration**: Links attendance data with accident and incident reporting
- **Time Zone Compliance**: Ensures accurate time recording across multiple geographic locations

### Data Protection
- **Access Controls**: Implements role-based access restrictions for sensitive worker information
- **Audit Trails**: Maintains comprehensive logging for compliance and security auditing
- **Data Minimization**: Returns only necessary fields based on user permissions

This API endpoint represents a critical component of the enterprise workforce management system, providing the foundation for attendance oversight, compliance reporting, and operational efficiency in large-scale construction operations.