# Get Escape Target User Detail

## 1. Endpoint Overview

**Purpose:** Retrieves detailed information about a specific escape target user during an emergency evacuation, including their personal information, evacuation status, and the most recent location data. This API enables emergency responders to get comprehensive information about individual workers during emergency situations for targeted assistance and rescue coordination.

**Business Context:** This endpoint is critical for emergency response coordination when detailed information about specific evacuation targets is needed. Emergency responders, site supervisors, and rescue teams use this endpoint to access individual worker details, current location, evacuation status, and contact information for targeted emergency assistance.

**Life-Safety Impact:** Essential for search and rescue operations, providing detailed information about individual workers who may need assistance during evacuations. Accurate personal and location data can be critical for emergency response teams to locate and assist workers who may be injured, trapped, or unable to evacuate independently.

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users/detail
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Role-based access control

**Authorization Requirements:**
- User must have valid access to the specified TongPlace
- Permission to access emergency evacuation information
- Role-based access control for emergency response data

**Permission Levels:**
- **TongPlace Roles**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Hierarchy Strength**: 0 (direct access required)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ Yes | Construction site identifier where emergency is active |
| `emergencySirenId` | string (MongoDB ObjectId) | ✅ Yes | Emergency siren document identifier |

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userUUID` | string (UUID v4) | ✅ Yes | Specific user identifier to get detailed information for |

### Request Headers

| Header | Value | Required | Description |
|--------|-------|----------|-------------|
| `Authorization` | `Bearer {JWT_TOKEN}` | ✅ Yes | JWT authentication token |
| `Content-Type` | `application/json` | ✅ Yes | Content type specification |

### Request Body

None required (GET request).

## 5. Response Format

### Success Response (200 OK)

**Response Structure:**
```json
{
  "escapeTargetUser": {
    "_id": "66c9a8f7b8c1234567890abc",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "partnerCompanyUUID": "123e4567-e89b-12d3-a456-426614174000",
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
    "isEscape": true,
    "isEscapeUpdatedAt": "2024-08-24T10:40:00.000Z",
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:40:00.000Z"
  }
}
```

**Response Field Descriptions:**

**Escape Target User Object:**
- `_id`: MongoDB document identifier for the escape target record
- `contractorUUID`: Contractor organization identifier (if applicable)
- `partnerCompanyUUID`: Partner company organization identifier (if applicable)
- `tongPlaceUUID`: Construction site identifier
- `emergencySiren`: MongoDB ObjectId reference to the emergency siren document
- `userUUID`: User identifier for the evacuation target
- `phone`: Contact phone number for the evacuation target
- `userName`: Full name of the evacuation target
- `jobTitle`: Job title and role description
- `affiliatedCompany`: Company/organization name
- `role`: Permission role level (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER)
- `permissionProfileUUID`: Permission profile identifier
- `permissionProfileType`: Type of permission profile (Contractor/PartnerCompany/TongPlace)
- `locationHistory`: Array of GPS location data points (returns most recent location only)
- `isEscape`: Boolean indicating if user has confirmed safe evacuation
- `isEscapeUpdatedAt`: Timestamp when evacuation status was last updated
- `createdAt`: Record creation timestamp
- `updatedAt`: Record last modification timestamp

**Location History Object:**
- `_id`: Location record identifier
- `type`: Geographic coordinate type (always "Point")
- `coordinates`: [longitude, latitude] GPS coordinates
- `accuracy`: Location accuracy in meters
- `altitude`: Elevation above sea level in meters
- `altitudeAccuracy`: Altitude accuracy in meters
- `heading`: Compass direction (0-360 degrees)
- `speed`: Movement speed in meters per second
- `timestamp`: GPS reading timestamp
- `createdAt`: Location record creation timestamp
- `updatedAt`: Location record update timestamp

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid request parameters or user not found in escape target list",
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

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to access escape target user details",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Emergency siren, construction site, or escape target user not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### User Detail Retrieval
1. **Target Validation**: Verifies the specified user is part of the emergency evacuation target list
2. **Data Aggregation**: Combines user information, emergency status, and location data
3. **Recent Location**: Returns only the most recent location point for performance optimization
4. **Status Information**: Includes current evacuation confirmation status and timing

### Location Data Processing
1. **Latest Location**: Filters location history to return only the most recent GPS point
2. **Accuracy Assessment**: Includes GPS accuracy metrics for location reliability
3. **Movement Data**: Provides speed and heading information for movement tracking
4. **Timestamp Precision**: Ensures accurate timing for emergency coordination

### Permission Verification
1. **Role-based Access**: Verifies user permissions to access detailed evacuation information
2. **Emergency Authorization**: Validates access to sensitive emergency response data
3. **Data Protection**: Ensures only authorized personnel access personal information

## 7. Integration Points

### Emergency Response Coordination
- **Rescue Operations**: Provides detailed information for search and rescue teams
- **Medical Response**: Supplies contact and location data for emergency medical services
- **Communication**: Enables direct communication with evacuation targets

### Real-time Tracking Systems
- **GPS Monitoring**: Integrates with real-time location tracking systems
- **Status Updates**: Connects with evacuation status update mechanisms
- **Coordination Platforms**: Supports emergency response coordination platforms

### Mobile Emergency Apps
- **Responder Apps**: Provides data for emergency responder mobile applications
- **Supervisor Tools**: Supports supervisor tools for evacuation management
- **Communication Systems**: Enables communication with individual evacuation targets

## 8. Error Handling

### Data Validation
- **Parameter Validation**: Validates MongoDB ObjectId and UUID formats
- **User Existence**: Verifies user exists in the evacuation target list
- **Emergency Status**: Confirms emergency siren is active and accessible

### System Resilience
- **Database Connectivity**: Handles MongoDB connection issues gracefully
- **Location Data**: Manages cases where location data may be unavailable
- **Performance Degradation**: Handles high-load emergency situations

## 9. Performance Considerations

### Response Optimization
- **Single Location**: Returns only most recent location point for performance
- **Essential Data**: Focuses on critical information for emergency response
- **Fast Queries**: Optimized database queries for emergency response speed

### Emergency Response Requirements
- **Low Latency**: Sub-second response times for emergency situations
- **High Availability**: 99.9% uptime during emergency operations
- **Concurrent Access**: Handles multiple emergency responders accessing data simultaneously

## 10. Security Considerations

### Personal Data Protection
- **Emergency Access**: Balances privacy with emergency response needs
- **Authorized Personnel**: Restricts access to authorized emergency responders
- **Data Minimization**: Provides only necessary information for emergency response

### Location Privacy
- **Emergency Override**: Emergency situations override normal location privacy restrictions
- **Secure Transmission**: Ensures secure transmission of sensitive location data
- **Access Logging**: Maintains detailed logs of emergency data access

## 11. Usage Examples

### Get Detailed Information for Emergency Response
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/tong-places/123e4567-e89b-12d3-a456-426614174000/sirens/66c9a8f7b8c1234567890abc/escape-target-users/detail?userUUID=123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Response for User Who Has Not Confirmed Evacuation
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
        "coordinates": [127.0298, 37.4965],
        "accuracy": 15.2,
        "altitude": 18.3,
        "altitudeAccuracy": 4.1,
        "heading": 90.0,
        "speed": 0.0,
        "timestamp": "2024-08-24T10:33:00.000Z",
        "createdAt": "2024-08-24T10:33:00.000Z",
        "updatedAt": "2024-08-24T10:33:00.000Z"
      }
    ],
    "isEscape": false,
    "isEscapeUpdatedAt": null,
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:33:00.000Z"
  }
}
```

## 12. Emergency Response Use Cases

### Search and Rescue Coordination
- **Location Tracking**: Provides last known location for rescue team coordination
- **Contact Information**: Enables direct communication attempts with evacuation targets
- **Status Verification**: Confirms evacuation status for accountability purposes

### Medical Emergency Response
- **Personal Information**: Provides identity and contact details for medical response
- **Location Data**: Supplies precise coordinates for emergency medical services
- **Emergency Contacts**: Enables notification of emergency contacts

### Supervisor Coordination
- **Team Accountability**: Helps supervisors track team member evacuation status
- **Assistance Coordination**: Identifies team members who may need evacuation assistance
- **Communication Management**: Facilitates communication with individual team members

This endpoint is crucial for emergency response operations, providing the detailed information necessary for effective search and rescue coordination, medical response, and evacuation management during construction site emergencies.