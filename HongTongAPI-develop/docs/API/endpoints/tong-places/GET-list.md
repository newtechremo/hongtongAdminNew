# GET /v1/tong-places/list - Site Listing (Dashboard)

## Overview

Retrieves a comprehensive dashboard view of all construction sites accessible to the authenticated user, including site details, associated contractors, attendance information, and latest attendance records. This endpoint serves as the primary dashboard data source for construction workers and managers to view their authorized construction sites.

**Key Features:**
- Real-time construction site access based on user permissions
- Integrated attendance tracking information
- Contractor relationship data
- Latest attendance status per site
- Emergency siren integration for safety alerts
- Comprehensive site state and metadata

**Business Context:**
- Central dashboard endpoint for mobile and web applications
- Permission-based access control (ALLOWED sites only)
- Real-time attendance tracking integration
- Construction site lifecycle status display
- Multi-role access (OWNER, CO_OWNER, MANAGER, VIEWER)

## Technical Specification

**Endpoint:** `GET /v1/tong-places/accessible-with-infos`  
**Method:** `GET`  
**Authentication:** Bearer Token (JWTUserGuard)  
**Authorization:** Authenticated users with site permissions  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters
None required. All filtering is based on user permissions and site access rights.

## Response Schema

### Success Response (200 OK)
```json
[
  {
    "tongPlace": {
      "uuid": "tongplace-uuid-1",
      "name": "Seoul Tower Construction Site",
      "state": "IN_OPERATION",
      "allowState": "ALLOWED",
      "allowStateSorting": 1,
      "initializationState": "ALL_INITIALIZED",
      "industryClassification": "CONSTRUCTION",
      "placeClassification": "INITIAL_CONTRACTOR",
      "placeImg": "https://s3.amazonaws.com/bucket/tongplace-image.jpg",
      "businessRegisterNumberImg": "https://s3.amazonaws.com/private/business-cert.pdf",
      "contractorName": "Seoul Construction Co.",
      "businessRegisterNumber": "1234567890",
      "dunsNumber": "123456789",
      "constructionStartDate": "2024-01-15T00:00:00.000Z",
      "constructionEndDate": "2024-12-31T23:59:59.999Z",
      "address": "Seoul, Gangnam District",
      "addressDetail": "Building 123, Floor 5",
      "longitude": 127.0276,
      "latitude": 37.4979,
      "tongPlaceNumber": "02-1234-5678",
      "locale": "ko-KR",
      "constructionType": "ARCHITECTURE",
      "constructionAmount": 8000,
      "timeZoneLocale": "Asia/Seoul",
      "workersCompensationClaimNumber": "WC-2024-001",
      "ownerUUID": "user-uuid",
      "version": 3,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "contractor": {
      "uuid": "contractor-uuid-1",
      "name": "Seoul Construction Co.",
      "businessRegisterNumber": "1234567890",
      "allowState": "ALLOWED",
      "allowStateSorting": 1,
      "initializationState": "ALL_INITIALIZED",
      "phoneNumber": "02-1234-5678",
      "locale": "ko-KR",
      "address": "Seoul Business District",
      "dunsNumber": "123456789",
      "ownerUUID": "user-uuid",
      "version": 2,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-10T14:20:00.000Z"
    },
    "attendanceInfo": {
      "uuid": "attendance-info-uuid-1",
      "userUUID": "user-uuid",
      "tongPlaceUUID": "tongplace-uuid-1",
      "team": {
        "uuid": "team-uuid-1",
        "name": "Construction Team A",
        "description": "Main construction crew"
      },
      "jobTitle": {
        "uuid": "job-title-uuid-1",
        "name": "Site Engineer",
        "description": "Construction site engineering role"
      },
      "state": "ACTIVE",
      "allowState": "ALLOWED",
      "createdAt": "2024-01-15T08:00:00.000Z",
      "updatedAt": "2024-01-15T08:00:00.000Z"
    },
    "latestAttendance": {
      "uuid": "attendance-uuid-1",
      "userUUID": "user-uuid",
      "tongPlaceUUID": "tongplace-uuid-1",
      "attendanceType": "CHECK_IN",
      "attendanceDate": "2024-01-15T08:30:00.000Z",
      "location": {
        "longitude": 127.0276,
        "latitude": 37.4979,
        "accuracy": 10.5
      },
      "workingHours": 8.5,
      "overtime": 0.5,
      "breakTime": 1.0,
      "memo": "Regular workday",
      "createdAt": "2024-01-15T08:30:00.000Z",
      "updatedAt": "2024-01-15T17:00:00.000Z"
    }
  },
  {
    "tongPlace": {
      "uuid": "tongplace-uuid-2",
      "name": "Busan Port Industrial Complex",
      "state": "NOT_STARTED",
      "allowState": "ALLOWED",
      "allowStateSorting": 1,
      "initializationState": "INITIALIZATION_IN_PROGRESS",
      // ... additional site data
    },
    "contractor": {
      "uuid": "contractor-uuid-2",
      "name": "Maritime Construction Ltd.",
      // ... contractor data
    },
    "attendanceInfo": null,
    "latestAttendance": null
  }
]
```

### Error Responses

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired JWT token",
  "error": "Unauthorized"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Emergency siren active - access restricted",
  "error": "Forbidden"
}
```

**503 Service Unavailable**
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

### 1. Authentication & Authorization
- JWT token validation and user context extraction
- Health status check enforcement
- Emergency siren status verification

### 2. Permission-Based Site Retrieval
- Query user's TongPlace permissions with `ALLOWED` state only
- Retrieve sites ordered by creation date (ascending)
- Include full site relationship data (contractor, owner, etc.)

### 3. Data Enrichment
- **Site Data**: Complete TongPlace entity with state calculations
- **Contractor Data**: Associated contractor information and business details
- **Attendance Info**: User's attendance configuration for each site
- **Latest Attendance**: Most recent attendance record per site

### 4. Response Assembly
- Transform database entities to response DTOs
- Handle null cases for sites without attendance data
- Apply security filtering for sensitive information

## Database Operations

### Primary Query Pattern
```sql
-- 1. Find user's accessible sites
SELECT tp.*, c.* 
FROM tong_place_permissions tpp
JOIN tong_places tp ON tp.uuid = tpp.tongPlaceUUID
LEFT JOIN contractors c ON c.uuid = tp.contractorUUID
WHERE tpp.userUUID = ? 
  AND tpp.state = 'ALLOWED'
ORDER BY tpp.createdAt ASC

-- 2. Get attendance info per site
SELECT tai.*, t.*, jt.*
FROM tong_place_attendance_infos tai
LEFT JOIN teams t ON t.uuid = tai.teamUUID
LEFT JOIN job_titles jt ON jt.uuid = tai.jobTitleUUID
WHERE tai.tongPlaceUUID = ? AND tai.userUUID = ?

-- 3. Get latest attendance record
SELECT ta.*
FROM tong_place_attendances ta
WHERE ta.tongPlaceUUID = ? AND ta.userUUID = ?
ORDER BY ta.createdAt DESC
LIMIT 1
```

### Performance Optimizations
- Indexed queries on permission relationships
- Batch processing for multiple site data retrieval
- Lazy loading for optional relationships
- Transaction-based consistency

## Security Considerations

### Access Control
- **Permission-Based**: Only `ALLOWED` state permissions returned
- **User-Scoped**: Results filtered by authenticated user context
- **Emergency Response**: Emergency siren guard blocks access during alerts
- **Role-Based**: Respects user roles within each site

### Data Sensitivity
- Business registration images restricted to authorized users
- Personal attendance data limited to user's own records
- Contractor financial information filtered based on permissions
- Location data precision controlled per user role

### Rate Limiting & Health Checks
- Standard API throttling applied
- Health status monitoring integration
- Emergency system integration for safety compliance

## Performance Considerations

### Query Optimization
- **Indexed Joins**: Permission-to-site relationships indexed
- **Batch Operations**: Multiple site data retrieved in parallel
- **Selective Loading**: Only required relationship data loaded
- **Caching Strategy**: User permission data cached when appropriate

### Response Size Management
- **Pagination**: While not implemented, consider for users with many sites
- **Field Selection**: Only essential data included in response
- **Null Handling**: Efficient handling of missing attendance data

### Real-time Considerations
- **State Accuracy**: Site states calculated based on current time
- **Attendance Freshness**: Latest attendance data reflects real-time status
- **Permission Updates**: Permission changes reflected immediately

## Usage Examples

### Example 1: Basic Dashboard Request
```bash
curl -X GET "https://api.tongpeople.com/v1/tong-places/accessible-with-infos" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 2: Dashboard with Response Handling
```javascript
// Frontend JavaScript example
async function fetchDashboardData() {
  try {
    const response = await fetch('/v1/tong-places/accessible-with-infos', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const sites = await response.json();
    
    // Process dashboard data
    sites.forEach(site => {
      console.log(`Site: ${site.tongPlace.name}`);
      console.log(`Status: ${site.tongPlace.state}`);
      console.log(`Latest Attendance: ${site.latestAttendance?.attendanceDate || 'No records'}`);
    });
    
  } catch (error) {
    console.error('Dashboard fetch error:', error);
  }
}
```

## Integration Notes

### Related APIs
- `GET /v1/tong-places/accessible-with-infos/all` - Extended version with all permission states
- `GET /v1/tong-places/:tongPlaceUUID` - Individual site details
- `POST /v1/tong-place-attendances/` - Create attendance records
- `GET /v1/teams/` - Team management for attendance setup

### Mobile App Integration
- **Dashboard Screen**: Primary data source for mobile dashboard
- **Attendance Tracking**: Provides context for attendance features
- **Site Selection**: Used for site picker in attendance and other features
- **Push Notifications**: Site-specific notifications based on accessible sites

### State Management
- **Construction Lifecycle**: Site states automatically managed by background jobs
- **Permission Changes**: Real-time updates when permissions are modified
- **Emergency Alerts**: Integration with emergency siren system for safety

### Data Synchronization
- **Real-time Updates**: WebSocket integration for live site status updates
- **Offline Support**: Response suitable for offline caching strategies
- **Background Sync**: Supports background data synchronization patterns

This endpoint serves as the central data hub for the TongPeople dashboard experience, providing users with immediate access to their authorized construction sites and related operational data.