# Update Escape Target Locations

## 1. Endpoint Overview

**Purpose:** Updates the location history of an escape target user during an emergency evacuation by adding new GPS coordinate points. This API enables real-time location tracking of workers during emergency situations, allowing emergency responders to monitor evacuation progress and coordinate rescue operations with accurate location data.

**Business Context:** This endpoint is critical for real-time evacuation tracking, enabling workers to continuously update their location during emergency situations via mobile devices or emergency apps. The location data is used by emergency responders, supervisors, and rescue teams to track evacuation progress and coordinate assistance for workers who may need help reaching safety.

**Life-Safety Impact:** Essential for search and rescue operations, providing real-time location tracking for workers during emergency evacuations. Accurate, up-to-date location information can be life-saving for emergency response teams attempting to locate and assist workers who may be injured, trapped, or unable to evacuate safely on their own.

## 2. HTTP Method & URL

```
PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token

**Authorization Requirements:**
- User must be authenticated with a valid JWT token
- User must be included in the escape target list for the specified emergency siren
- No additional role-based restrictions (emergency situation override)

**Permission Levels:**
- Any authenticated user who is part of the evacuation target list
- Emergency situations override normal permission restrictions

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `emergencySirenId` | string (MongoDB ObjectId) | ✅ Yes | Emergency siren document identifier |

### Query Parameters

None required.

### Request Headers

| Header | Value | Required | Description |
|--------|-------|----------|-------------|
| `Authorization` | `Bearer {JWT_TOKEN}` | ✅ Yes | JWT authentication token |
| `Content-Type` | `application/json` | ✅ Yes | Content type specification |

### Request Body

**Content-Type:** `application/json`

```json
{
  "points": [
    {
      "type": "Point",
      "coordinates": [127.0276, 37.4979],
      "accuracy": 10.5,
      "altitude": 23.5,
      "altitudeAccuracy": 3.2,
      "heading": 180.0,
      "speed": 1.2,
      "timestamp": "2024-08-24T10:35:00.000Z"
    }
  ]
}
```

**Request Body Field Descriptions:**
- `points`: Array of GPS location points to add to the user's location history
- `type`: Geographic coordinate type (must be "Point")
- `coordinates`: [longitude, latitude] GPS coordinates (required)
- `accuracy`: Location accuracy in meters (optional)
- `altitude`: Elevation above sea level in meters (optional)
- `altitudeAccuracy`: Altitude accuracy in meters (optional)
- `heading`: Compass direction in degrees (0-360, optional)
- `speed`: Movement speed in meters per second (optional)
- `timestamp`: GPS reading timestamp (optional, defaults to current time)

## 5. Response Format

### Success Response (200 OK)

**Response Structure:**
```json
{
  "escapeTargetUser": {
    "_id": "66c9a8f7b8c1234567890abc",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "partnerCompanyUUID": null,
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "emergencySiren": "66c9a8f7b8c1234567890abc",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "+82-10-1234-5678",
    "userName": "김철수",
    "jobTitle": "현장관리자 - 안전관리자",
    "affiliatedCompany": "ABC건설(주)",
    "role": "MANAGER",
    "permissionProfileUUID": "123e4567-e89b-12d3-a456-426614174000",
    "permissionProfileType": "ContractorPermissionProfile",
    "locationHistory": [
      {
        "_id": "66c9a8f7b8c1234567890def",
        "type": "Point",
        "coordinates": [127.0276, 37.4979],
        "accuracy": 10.5,
        "altitude": 23.5,
        "altitudeAccuracy": 3.2,
        "heading": 180.0,
        "speed": 1.2,
        "timestamp": "2024-08-24T10:35:00.000Z",
        "createdAt": "2024-08-24T10:35:00.000Z",
        "updatedAt": "2024-08-24T10:35:00.000Z"
      }
    ],
    "isEscape": false,
    "isEscapeUpdatedAt": null,
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:35:00.000Z"
  }
}
```

**Response Field Descriptions:**

**Escape Target User Object:**
- `_id`: MongoDB document identifier for the escape target record
- `contractorUUID`: Contractor organization identifier (if applicable)
- `partnerCompanyUUID`: Partner company identifier (if applicable)  
- `tongPlaceUUID`: Construction site identifier
- `emergencySiren`: Emergency siren document reference
- `userUUID`: User identifier for the evacuation target
- `phone`: Contact phone number for the evacuation target
- `userName`: Full name of the evacuation target
- `jobTitle`: Job title and role description
- `affiliatedCompany`: Company/organization name
- `role`: Permission role level
- `permissionProfileUUID`: Permission profile identifier
- `permissionProfileType`: Type of permission profile
- `locationHistory`: Updated array of GPS location data points (including new points)
- `isEscape`: Boolean indicating evacuation confirmation status
- `isEscapeUpdatedAt`: Timestamp of evacuation status update
- `createdAt`: Record creation timestamp
- `updatedAt`: Record last modification timestamp (updated after location addition)

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "User not found in escape target user list",
  "error": "Bad Request"
}
```

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired authentication token",
  "error": "Unauthorized"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Emergency siren not found or user not in evacuation target list",
  "error": "Not Found"
}
```

**422 Unprocessable Entity**
```json
{
  "statusCode": 422,
  "message": "Invalid GPS coordinates format",
  "error": "Unprocessable Entity"
}
```

## 6. Business Logic

### Location Update Process
1. **User Verification**: Confirms the authenticated user is part of the emergency evacuation target list
2. **Location Validation**: Validates GPS coordinate format and data integrity
3. **History Addition**: Adds new location points to the user's existing location history
4. **Timestamp Handling**: Sets current timestamp if not provided in request
5. **Data Persistence**: Saves updated location information to MongoDB

### Real-time Broadcasting
1. **WebSocket Notification**: Broadcasts location updates to emergency response channels
2. **Live Tracking**: Enables real-time tracking for emergency response teams
3. **Coordination Updates**: Notifies emergency coordinators of location changes
4. **Dashboard Updates**: Updates emergency response dashboards with new location data

### Location Data Management
1. **History Preservation**: Maintains complete location history for evacuation tracking
2. **Data Validation**: Ensures location data integrity and accuracy
3. **Performance Optimization**: Manages location data storage for optimal performance
4. **Privacy Compliance**: Balances emergency needs with location privacy considerations

## 7. Integration Points

### Real-time Tracking Systems
- **WebSocket Broadcasting**: Broadcasts location updates via WebSocket connections
- **Emergency Dashboards**: Updates real-time emergency response dashboards
- **Mobile Apps**: Supports mobile emergency response applications

### Emergency Response Coordination
- **Rescue Operations**: Provides real-time location data for search and rescue teams
- **Supervisor Monitoring**: Enables supervisors to track evacuation progress
- **Resource Allocation**: Supports allocation of emergency resources based on locations

### Geographic Information Systems
- **GIS Integration**: Supports integration with geographic information systems
- **Mapping Services**: Enables location visualization on emergency response maps
- **Spatial Analysis**: Supports spatial analysis of evacuation patterns

## 8. Error Handling

### Data Validation
- **GPS Format**: Validates GPS coordinate format and ranges
- **Required Fields**: Ensures required location data fields are present
- **User Authorization**: Confirms user is authorized to update location data

### System Resilience
- **Database Connectivity**: Handles MongoDB connection issues gracefully
- **WebSocket Failures**: Manages WebSocket broadcasting failures
- **Performance Degradation**: Handles high-load emergency situations

## 9. Performance Considerations

### Location Update Efficiency
- **Batch Processing**: Supports multiple location points in single request
- **Optimized Storage**: Efficient storage of location history data
- **Real-time Performance**: Sub-second processing for emergency response needs

### WebSocket Broadcasting
- **Efficient Messaging**: Optimized WebSocket message broadcasting
- **Connection Management**: Efficient management of WebSocket connections
- **Scalability**: Handles multiple simultaneous location updates

## 10. Security Considerations

### Location Privacy
- **Emergency Override**: Emergency situations override normal location privacy restrictions
- **User Consent**: Location sharing implied through emergency evacuation participation
- **Data Protection**: Secures transmission and storage of sensitive location data

### Authentication Security
- **Token Validation**: Validates JWT tokens for location update requests
- **User Verification**: Confirms user identity before accepting location updates
- **Emergency Access**: Maintains security while enabling emergency response access

## 11. Usage Examples

### Update Location from Mobile Device
```bash
curl -X PATCH \
  "https://api.tongpeople.com/v1/emergency-sirens/sirens/66c9a8f7b8c1234567890abc/escape-targets/locations" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "points": [
      {
        "type": "Point",
        "coordinates": [127.0276, 37.4979],
        "accuracy": 8.2,
        "altitude": 25.3,
        "heading": 90.0,
        "speed": 2.1,
        "timestamp": "2024-08-24T10:35:00.000Z"
      }
    ]
  }'
```

### Multiple Location Points Update
```bash
curl -X PATCH \
  "https://api.tongpeople.com/v1/emergency-sirens/sirens/66c9a8f7b8c1234567890abc/escape-targets/locations" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "points": [
      {
        "type": "Point",
        "coordinates": [127.0276, 37.4979],
        "accuracy": 10.5,
        "timestamp": "2024-08-24T10:33:00.000Z"
      },
      {
        "type": "Point", 
        "coordinates": [127.0278, 37.4981],
        "accuracy": 8.2,
        "timestamp": "2024-08-24T10:34:00.000Z"
      }
    ]
  }'
```

### Successful Location Update Response
```json
{
  "escapeTargetUser": {
    "_id": "66c9a8f7b8c1234567890abc",
    "contractorUUID": null,
    "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "emergencySiren": "66c9a8f7b8c1234567890abc",
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "+82-10-9876-5432",
    "userName": "박영희",
    "jobTitle": "작업자 - 철근공",
    "affiliatedCompany": "XYZ협력사",
    "role": "COMMON_MEMBER",
    "permissionProfileUUID": "123e4567-e89b-12d3-a456-426614174000",
    "permissionProfileType": "PartnerCompanyPermissionProfile",
    "locationHistory": [
      {
        "_id": "66c9a8f7b8c1234567890def",
        "type": "Point",
        "coordinates": [127.0276, 37.4979],
        "accuracy": 10.5,
        "altitude": 25.3,
        "heading": 90.0,
        "speed": 2.1,
        "timestamp": "2024-08-24T10:35:00.000Z",
        "createdAt": "2024-08-24T10:35:00.000Z",
        "updatedAt": "2024-08-24T10:35:00.000Z"
      }
    ],
    "isEscape": false,
    "isEscapeUpdatedAt": null,
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:35:00.000Z"
  }
}
```

## 12. Emergency Response Use Cases

### Mobile Emergency Apps
- **Real-time Tracking**: Workers can continuously update location during evacuation
- **Automatic Updates**: Mobile apps can automatically send location updates
- **Battery Optimization**: Efficient location updates to preserve battery during emergencies

### Emergency Response Coordination
- **Live Monitoring**: Emergency responders can track evacuation progress in real-time
- **Resource Deployment**: Rescue teams can be directed to specific locations based on updates
- **Search and Rescue**: Provides accurate locations for search and rescue operations

### Supervisor Coordination
- **Team Tracking**: Supervisors can monitor their team members' evacuation progress
- **Assistance Coordination**: Identify team members who may need evacuation assistance
- **Safety Verification**: Verify team members are moving toward safety

This endpoint is crucial for emergency response operations, providing real-time location tracking capabilities that enable effective coordination of evacuation efforts and emergency response resources during construction site emergencies.