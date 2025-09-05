# Emergency Sirens API - Get Escape Target Users

## API Overview
**Endpoint:** `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`  
**Purpose:** Retrieves the list of escape target users for a specific emergency siren, including their current escape status and location data  
**Scope:** Emergency response personnel tracking and evacuation management  

## Business Context
This API serves as the primary interface for emergency responders and management personnel to track the status of all individuals who were on-site when an emergency siren was activated. It provides real-time visibility into evacuation progress, individual escape status, and helps coordinate emergency response efforts.

## Authentication & Authorization

### Authentication Method
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <token>`

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication validation
- `RoleGuard` - Role-based authorization enforcement

### Authorization Requirements
- **Entity:** TongPlace (Construction Site)
- **Roles:** OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Hierarchy Strength:** 0 (all site personnel can view)
- **Permission Context:** Any authenticated user with site access can view escape targets

## Request Specification

### HTTP Method & URL
```http
GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |
| `emergencySirenId` | string (MongoDB ObjectId) | Yes | Emergency siren document identifier |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number for pagination |
| `count` | number | No | 20 | Number of items per page |

### Request Headers
```http
Authorization: Bearer <jwt-token>
```

## Response Specification

### Success Response (200 OK)
```json
{
  "escapeTargetUsers": [
    {
      "_id": "ObjectId",
      "contractorUUID": "string",
      "partnerCompanyUUID": "string",
      "tongPlaceUUID": "string",
      "emergencySiren": "ObjectId",
      "userUUID": "string",
      "phone": "string",
      "userName": "string",
      "jobTitle": "string",
      "affiliatedCompany": "string",
      "role": "COMMON_MEMBER",
      "permissionProfileUUID": "string",
      "permissionProfileType": "ContractorPermissionProfile",
      "locationHistory": [
        {
          "_id": "ObjectId",
          "latitude": number,
          "longitude": number,
          "accuracy": number,
          "altitude": number,
          "altitudeAccuracy": number,
          "heading": number,
          "speed": number,
          "timestamp": "2024-01-01T09:05:00.000Z",
          "createdAt": "2024-01-01T09:05:00.000Z",
          "updatedAt": "2024-01-01T09:05:00.000Z"
        }
      ],
      "attendanceAtLocal": "2024-01-01T08:00:00.000Z",
      "attendanceAtUTC": "2024-01-01T23:00:00.000Z",
      "isEscape": boolean,
      "escapedAtLocal": "2024-01-01T09:15:00.000Z",
      "escapedAtUTC": "2024-01-01T00:15:00.000Z",
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:15:00.000Z"
    }
  ]
}
```

### Response Field Descriptions

#### Core User Information
| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Escape target document identifier |
| `userUUID` | string | User's unique identifier |
| `userName` | string | Full name of the escape target |
| `phone` | string | Contact phone number |
| `jobTitle` | string | Job position/title at construction site |
| `affiliatedCompany` | string | Company name user belongs to |
| `role` | enum | User's role (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER) |

#### Company Affiliation
| Field | Type | Description |
|-------|------|-------------|
| `contractorUUID` | string | Construction company identifier (if applicable) |
| `partnerCompanyUUID` | string | Partner company identifier (if applicable) |
| `permissionProfileUUID` | string | Permission profile identifier |
| `permissionProfileType` | enum | Type of permission profile (ContractorPermissionProfile, PartnerCompanyPermissionProfile) |

#### Location and Status Tracking
| Field | Type | Description |
|-------|------|-------------|
| `locationHistory` | array | GPS location points with timestamps |
| `isEscape` | boolean | Whether user has confirmed escape completion |
| `escapedAtLocal` | Date | Local timezone timestamp of escape confirmation |
| `escapedAtUTC` | Date | UTC timestamp of escape confirmation |
| `attendanceAtLocal` | Date | Local timezone attendance check-in time |
| `attendanceAtUTC` | Date | UTC attendance check-in time |

#### Location History Structure
Each location point contains:
- **Coordinates**: `latitude`, `longitude` (WGS84 format)
- **Accuracy**: GPS accuracy in meters
- **Altitude**: Elevation data if available
- **Movement**: `heading` (compass direction), `speed`
- **Timestamp**: When location was recorded

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST not exist in escape target user list",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Emergency siren not found",
  "error": "Not Found"
}
```

## Business Logic & Data Flow

### Target User Generation Process
1. **Attendance-Based Selection**: Targets are generated from users who had valid attendance records when emergency was activated
2. **Real-time Status**: Reflects current escape status and location updates
3. **Company Segregation**: Users grouped by contractor vs. partner company affiliation
4. **Role Preservation**: Maintains user roles and permission contexts from time of emergency

### Location Tracking System
- **GPS Coordinates**: Real-time location updates from mobile devices
- **Historical Trail**: Complete movement history during emergency
- **Accuracy Metrics**: GPS precision data for reliability assessment
- **Timestamp Synchronization**: Both local and UTC time tracking

### Escape Status Management
- **Binary State**: `isEscape` indicates confirmed safe evacuation
- **Timestamp Recording**: Precise time when escape status was updated
- **Manual Confirmation**: Users must actively confirm their safe status
- **Default State**: Initially `false` until user confirms safety

## Technical Implementation Details

### Database Operations
- **Primary Storage**: MongoDB (Escape Target Documents)
- **Session Management**: MongoDB sessions for data consistency
- **Query Optimization**: Indexed queries on emergency siren ID
- **Real-time Updates**: Live data reflecting current user states

### Pagination Support
- **Standard Pagination**: Page-based navigation through large user lists
- **Configurable Count**: Adjustable items per page (default: 20)
- **Performance Optimization**: Efficient querying for large construction sites

### Data Relationships
- **Emergency Siren**: References the parent emergency document
- **User Profiles**: Links to complete user information
- **Permission Profiles**: Maintains role and company context
- **Attendance Records**: Preserves original attendance context

## Real-time Capabilities

### Live Status Updates
- **WebSocket Integration**: Real-time status changes via WebSocket connections
- **Location Streaming**: Continuous GPS updates during emergency
- **Escape Confirmations**: Immediate status changes when users confirm safety

### Synchronization Features
- **Cross-device Sync**: Status updates across all connected devices
- **Multi-user Coordination**: Shared visibility for emergency response teams
- **Historical Preservation**: Complete audit trail of all status changes

## Usage Scenarios

### Emergency Response Coordination
- **Personnel Accountability**: Track all on-site individuals during emergency
- **Evacuation Progress**: Monitor completion rates and identify missing persons
- **Resource Allocation**: Deploy rescue resources based on location data

### Post-Emergency Analysis
- **Response Time Analysis**: Evaluate evacuation efficiency
- **Route Optimization**: Analyze escape routes for future improvements
- **Compliance Reporting**: Document emergency response for regulatory requirements

### Safety Management
- **Real-time Visibility**: Immediate status of all construction site personnel
- **Communication Targeting**: Contact individuals who haven't confirmed safety
- **Situational Awareness**: Complete picture of emergency response progress

## Integration Points

### Mobile Applications
- **Location Services**: GPS tracking from mobile devices
- **Push Notifications**: Status update confirmations
- **Offline Capability**: Location caching when connectivity is limited

### Emergency Response Systems
- **Command Centers**: Integration with emergency management platforms
- **First Responders**: Data sharing with emergency services
- **Safety Officers**: Real-time dashboards for safety personnel

## Performance Considerations

### Large-Scale Operations
- **High User Count**: Optimized for construction sites with hundreds of workers
- **Real-time Processing**: Efficient handling of concurrent location updates
- **Data Volume**: Manages large amounts of location and status data

### Network Resilience
- **Offline Tolerance**: Graceful handling of connectivity issues
- **Data Synchronization**: Consistent state management across devices
- **Bandwidth Optimization**: Efficient data transmission for mobile networks

## Security & Privacy

### Data Protection
- **Location Privacy**: Secure handling of sensitive GPS data
- **Access Controls**: Role-based access to evacuation information
- **Audit Logging**: Complete tracking of data access and modifications

### Emergency Override
- **Critical Situations**: Relaxed privacy constraints during life-safety emergencies
- **Temporary Access**: Emergency-specific data visibility permissions
- **Post-Emergency Cleanup**: Data retention and privacy restoration

## Related APIs
- **Create Emergency Siren**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Update Escape State**: `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state`
- **Get Target User Detail**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users/detail`

## Usage Examples

### Basic Escape Target Retrieval
```bash
curl -X GET \
  'https://api.hongtong.com/v1/emergency-sirens/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/sirens/507f1f77bcf86cd799439011/escape-target-users' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Paginated Request
```bash
curl -X GET \
  'https://api.hongtong.com/v1/emergency-sirens/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/sirens/507f1f77bcf86cd799439011/escape-target-users?page=2&count=50' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Response Processing Example
```javascript
// Process escape target response
const response = await fetch('/v1/emergency-sirens/tong-places/.../escape-target-users');
const data = await response.json();

// Track evacuation progress
const totalUsers = data.escapeTargetUsers.length;
const escapedUsers = data.escapeTargetUsers.filter(user => user.isEscape).length;
const evacuationProgress = (escapedUsers / totalUsers) * 100;

console.log(`Evacuation Progress: ${evacuationProgress}%`);

// Identify users needing assistance
const needsHelp = data.escapeTargetUsers.filter(user => 
  !user.isEscape && 
  user.locationHistory.length > 0
);

console.log(`Users potentially needing assistance: ${needsHelp.length}`);
```