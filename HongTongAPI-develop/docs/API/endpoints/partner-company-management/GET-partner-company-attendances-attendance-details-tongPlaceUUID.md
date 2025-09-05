# GET /v1/partner-company-attendances/attendance-details/{tongPlaceUUID}

## API Summary
**Partner Company Attendance Status Query API** - Comprehensive attendance detail retrieval system for partner company workforce management across construction sites with advanced filtering capabilities and multi-organizational coordination.

## Business Context
This critical enterprise API serves the Korean construction industry's need for sophisticated partner company attendance oversight, managing attendance data across 625,000+ construction workers. It enables multi-organizational construction operations by providing detailed attendance status queries with advanced filtering capabilities for partner company workforce management, team coordination, and compliance monitoring.

## Endpoint Information
- **URL**: `/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}`
- **Method**: `GET`
- **Controller**: `PartnerCompanyAttendancesController.searchPartnerCompanyAttendance`
- **Line Reference**: Line 216

## Authentication & Authorization

### Authentication Requirements
- **Guard Stack**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`
- **Authorization**: Bearer Token (JWT) required
- **Health Status**: System health validation required
- **Emergency Protocol**: Emergency siren status verification required

### Access Control
- **User Authentication**: Valid JWT token with user context required
- **Multi-layer Security**: Health status and emergency protocol validation
- **Partner Company Context**: Partner company UUID validation in query parameters
- **Organizational Boundary**: Partner company hierarchy permission enforcement

## Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ | Construction site unique identifier for attendance query |

### Query Parameters (GetAttendanceDefaultQueryDto)
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|-----------|
| `searchUserType` | enum | ✅ | User type filter (`ADMINISTRATOR`, `COMMON_MEMBER`, `ALL`) | Required |
| `targetDay` | string (ISO Date) | ✅ | Target date for attendance query (ISO string format) | Valid date format |
| `partnerCompanyUUID` | string (UUID v4) | ✅ | Partner company identifier for filtering | UUID v4 format |
| `teamUUID` | string[] | ❌ | Team filter array (obtained from `/v1/team/search-resource-team`) | UUID v4 array |
| `keyword` | string | ❌ | Search keyword for filtering | Max 1000 characters |
| `attendanceAccident` | boolean | ❌ | Filter for attendance with accident records | Boolean |
| `attendanceApproved` | boolean | ❌ | Filter for approved attendance status | Boolean |
| `sortingKey` | enum | ❌ | Sorting field (`attendanceTime`, `role`, `team`, `note`) | Valid sorting key |
| `sortDirection` | enum | ❌ | Sort direction (`ASC`, `DESC`) | Required when sortingKey provided |
| `page` | number | ❌ | Page number for pagination | Min 1 |
| `limit` | number | ❌ | Records per page | Min 1 |

### Query Parameter Details

#### Required Parameters Validation
- **partnerCompanyUUID**: Mandatory for partner company attendance filtering
- **Validation Error**: Returns `400 Bad Request` if partnerCompanyUUID is missing

#### Advanced Filtering Capabilities
- **Team Filtering**: Supports multiple team UUIDs for comprehensive team-based queries
- **Accident Status**: Filter attendance records with safety incident associations
- **Approval Status**: Query approved vs pending attendance records
- **Multi-dimensional Search**: Combine keyword search with status filters

## Request Processing Flow

### 1. Input Validation & Transformation
```typescript
// Parameter transformation and validation
if (query.teamUUID) {
  query.teamUUID = Array.isArray(query.teamUUID) ? query.teamUUID : [query.teamUUID];
}
if (query.attendanceAccident) {
  query.attendanceAccident = transformWrapperControllerBoolean(String(query.attendanceAccident));
}
if (query.attendanceApproved) {
  query.attendanceApproved = transformWrapperControllerBoolean(String(query.attendanceApproved));
}
```

### 2. Database Transaction Flow
1. **TongPlace Resolution**: Retrieve construction site details with timezone information
2. **Timezone Processing**: Convert target date to site-specific timezone with start-of-day precision
3. **Attendance Query**: Execute complex attendance search with partner company filtering
4. **Profile Enrichment**: Retrieve user profile data for attendance records
5. **Data Aggregation**: Merge attendance and profile information

### 3. Complex Data Processing
```typescript
// Timezone-aware date processing
query.targetDay = moment
  .tz(query.targetDay, tongPlace.timeZoneLocale)
  .startOf('day')
  .toDate();

// Profile data enrichment
const UUIDList = attendances.tongPlaceAttendance.map((item) => {
  const user = item.user as User;
  return user.uuid;
});
const profileList = await this.profilesService.findProfileList(UUIDList, true, queryRunner);
```

## Response Structure

### Success Response (200 OK)
**Type**: `SearchPartnerCompanyAttendanceSuccessResponse`

```json
{
  "partnerCompanyAttendance": [
    {
      "uuid": "string",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z",
      "attendanceDateLocal": "2024-01-15",
      "attendanceTime": "2024-01-15T09:00:00Z",
      "attendanceDateUTC": "2024-01-15T00:00:00Z",
      "leaveWorkTime": "2024-01-15T18:00:00Z",
      "leaveWorkDateUTC": "2024-01-15T09:00:00Z",
      "affiliatedCompany": "Partner Construction Co.",
      "note": "USER_OUT",
      "attendanceApproved": true,
      "isFirstAttendance": false,
      "role": "COMMON_MEMBER",
      "userUUID": "user-uuid-here",
      "team": {
        "uuid": "team-uuid",
        "name": "Steel Structure Team",
        "description": "Steel framework installation"
      },
      "jobTitle": {
        "uuid": "job-title-uuid",
        "name": "Steel Worker",
        "description": "Steel structure specialist"
      },
      "profile": {
        "uuid": "profile-uuid",
        "name": "Kim Min-su",
        "phoneNumber": "+82-10-1234-5678",
        "birthDay": "1985-03-15"
      }
    }
  ],
  "count": 1
}
```

### Response Field Definitions

#### Core Attendance Fields
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Unique attendance record identifier |
| `attendanceDateLocal` | string | Local date in site timezone (YYYY-MM-DD format) |
| `attendanceTime` | datetime | Actual check-in timestamp (ISO format) |
| `attendanceDateUTC` | string | UTC date for search operations |
| `leaveWorkTime` | datetime | Check-out timestamp |
| `leaveWorkDateUTC` | string | UTC check-out date |
| `affiliatedCompany` | string | Partner company name |
| `attendanceApproved` | boolean | Approval status for attendance |
| `isFirstAttendance` | boolean | First-time site attendance indicator |

#### Status & Classification Fields
| Field | Type | Values | Description |
|-------|------|--------|-------------|
| `note` | enum | `USER_OUT`, `ACCIDENT_OUT`, `SYSTEM_OUT`, `ACCIDENT_MEASURE_COMPLETE` | Attendance note classification |
| `role` | enum | `OWNER`, `CO_OWNER`, `MANAGER`, `COMMON_MEMBER` | Partner company role assignment |

#### Associated Data
- **User Information**: `userUUID` for worker identification
- **Team Data**: Team assignment with name and description
- **Job Title**: Worker's role and specialization
- **Profile**: Personal information including contact details

### Empty Response Handling
```json
{
  "partnerCompanyAttendance": [],
  "count": 0
}
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request. partnerCompanyUUID is needed.",
  "error": "Bad Request"
}
```

**Causes**:
- Missing required `partnerCompanyUUID` parameter
- Invalid date format in `targetDay`
- Invalid UUID format in path or query parameters

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource access",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Construction site not found",
  "error": "Not Found"
}
```

## Business Logic Implementation

### 1. Multi-Organizational Data Access
- **Partner Company Filtering**: Strict filtering based on partnerCompanyUUID
- **Organizational Boundaries**: Enforced partner company hierarchy permissions
- **Cross-resource Querying**: TongPlace attendance data with partner company context

### 2. Advanced Search Capabilities
- **Multi-dimensional Filtering**: Team, role, approval status, accident status
- **Timezone Handling**: Site-specific timezone conversion for accurate date filtering
- **Profile Integration**: Enriched response with worker profile information

### 3. Data Processing Optimization
```typescript
// Role transformation for partner company context
const attendanceResult = tongPlaceAttendance.map((item: TongPlaceAttendance) => {
  const modifyAttendanceInfo = {
    ...item,
    userUUID: (item.user as User).uuid,
    role: item.partnerCompanyRole, // Partner company role mapping
  };
  delete modifyAttendanceInfo.tongPlace;
  delete modifyAttendanceInfo.user;
  delete modifyAttendanceInfo.contractorRole;
  delete modifyAttendanceInfo.partnerCompanyRole;
  return modifyAttendanceInfo;
});
```

## Performance Considerations

### 1. Database Query Optimization
- **Transaction Management**: Single transaction for consistency across multiple queries
- **Profile Bulk Loading**: Efficient batch profile retrieval for attendance records
- **Index Utilization**: Optimized queries using tongPlaceUUID and partnerCompanyUUID indexes

### 2. Memory Management
- **Lazy Loading**: Profile data loaded only for returned attendance records
- **Data Transformation**: Efficient object mapping and field filtering
- **Pagination Support**: Built-in pagination for large dataset handling

### 3. Timezone Processing
- **Site-specific Conversion**: Accurate timezone handling for global construction operations
- **Date Boundary Precision**: Start-of-day precision for consistent daily attendance queries

## Integration Points

### 1. Related Services Integration
- **TongPlaces Service**: Construction site information and timezone data
- **TongPlace Attendances Service**: Core attendance data retrieval
- **Profiles Service**: Worker profile information enrichment

### 2. Team Management Integration
- **Team UUID Resolution**: Integration with `/v1/team/search-resource-team`
- **Multi-team Filtering**: Support for complex team-based queries

### 3. Role-based Data Processing
- **Partner Company Roles**: Distinction from contractor roles
- **Hierarchical Permissions**: Multi-level organizational access control

## Security Implementation

### 1. Multi-layer Authentication
- **Health Status Guard**: System operational status validation
- **JWT Authentication**: User session validation
- **Emergency Protocol**: Emergency siren status verification

### 2. Data Access Control
- **Partner Company Boundary**: Strict organizational data isolation
- **User Context Validation**: JWT token user context verification
- **Resource-level Security**: TongPlace access permission validation

## Usage Examples

### Basic Partner Company Attendance Query
```bash
curl -X GET \
  "https://api.example.com/v1/partner-company-attendances/attendance-details/tong-place-uuid-here?searchUserType=ALL&targetDay=2024-01-15T00:00:00Z&partnerCompanyUUID=partner-company-uuid-here" \
  -H "Authorization: Bearer your-jwt-token"
```

### Advanced Filtering with Team and Status
```bash
curl -X GET \
  "https://api.example.com/v1/partner-company-attendances/attendance-details/tong-place-uuid-here?searchUserType=ADMINISTRATOR&targetDay=2024-01-15T00:00:00Z&partnerCompanyUUID=partner-company-uuid-here&teamUUID[]=team-uuid-1&teamUUID[]=team-uuid-2&attendanceApproved=true&attendanceAccident=false" \
  -H "Authorization: Bearer your-jwt-token"
```

### Paginated Results with Sorting
```bash
curl -X GET \
  "https://api.example.com/v1/partner-company-attendances/attendance-details/tong-place-uuid-here?searchUserType=COMMON_MEMBER&targetDay=2024-01-15T00:00:00Z&partnerCompanyUUID=partner-company-uuid-here&sortingKey=attendanceTime&sortDirection=DESC&page=1&limit=20" \
  -H "Authorization: Bearer your-jwt-token"
```

## Implementation Notes

### 1. Data Consistency
- **Transaction Scope**: All queries executed within single database transaction
- **Profile Synchronization**: Attendance and profile data maintained in sync
- **Role Mapping**: Proper role transformation for partner company context

### 2. Error Handling
- **Graceful Degradation**: Empty result handling for no matching records
- **Validation Errors**: Comprehensive parameter validation with descriptive messages
- **Database Errors**: Transaction rollback and proper error propagation

### 3. Monitoring & Observability
- **Performance Metrics**: Query execution time and resource utilization tracking
- **Business Metrics**: Attendance query patterns and usage analytics
- **Error Tracking**: Comprehensive error logging for troubleshooting

This API provides comprehensive partner company attendance management capabilities, enabling sophisticated workforce oversight across multi-organizational construction operations with advanced filtering, timezone handling, and profile integration for the Korean construction industry's enterprise requirements.