# Get Emergency Siren for First Check

## 1. Endpoint Overview

**Purpose:** Retrieves the current emergency siren status and settings for initial page load when entering the emergency siren management interface. This API provides both the active emergency siren information (if any) and the emergency siren configuration settings, enabling users to understand the current emergency state and available response options.

**Business Context:** This endpoint is designed for initial page loads in emergency management interfaces, providing both real-time emergency status and system configuration in a single request. It supports emergency response dashboards, mobile apps, and management interfaces that need comprehensive emergency status information.

**Life-Safety Impact:** Provides critical initial assessment information for emergency responders and site managers. Accurate emergency status and configuration data is essential for making informed emergency response decisions and understanding available emergency response capabilities.

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/first-check
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Role-based access control

**Authorization Requirements:**
- User must have valid access to the specified TongPlace
- Supports hierarchical role verification across multiple organization types

**Permission Levels:**
- **TongPlace Roles**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Hierarchy Strength**: 0 (direct access required)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ Yes | Construction site identifier where emergency status will be checked |

### Query Parameters

None required.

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
  "emergencySiren": {
    "_id": "string",
    "contractorUUID": "string",
    "tongPlaceUUID": "string", 
    "tongPlaceName": "string",
    "initiatorName": "string",
    "initiatorPhone": "string",
    "initiatorJobTitle": "string",
    "initiatorAffiliatedCompany": "string",
    "initiatorUUID": "string",
    "initiatorPermissionProfileUUID": "string",
    "initiatorPermissionProfileType": "ContractorPermissionProfile | PartnerCompanyPermissionProfile | TongPlacePermissionProfile",
    "accidentStateName": "string",
    "accidentState": "number",
    "accidentLocation": {
      "type": "Point",
      "coordinates": [longitude, latitude]
    },
    "accidentLocationDescription": "string",
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:30:00.000Z",
    "deletedAt": null
  },
  "emergencySirenSetting": {
    "uuid": "string",
    "contractorUUID": "string", 
    "tongPlaceUUID": "string",
    "emergencyShelter": "string",
    "emergencyShelterCoordinates": {
      "type": "Point", 
      "coordinates": [longitude, latitude]
    },
    "images": [
      {
        "uuid": "string",
        "name": "string",
        "type": "TONG_PLACE_FILE",
        "url": "string",
        "userUUID": "string",
        "createdAt": "2024-08-24T10:30:00.000Z",
        "updatedAt": "2024-08-24T10:30:00.000Z"
      }
    ],
    "possibleInitiateStartedAt": "2024-08-24T00:00:00.000Z",
    "possibleInitiateEndedAt": "2024-08-24T23:59:59.000Z",
    "initiateMode": "ALL_DAYS | WEEK_DAYS_ONLY",
    "initiateModeNumber": 1,
    "createdAt": "2024-08-24T10:30:00.000Z",
    "updatedAt": "2024-08-24T10:30:00.000Z"
  }
}
```

**Response Field Descriptions:**

**Emergency Siren Object (nullable):**
- `_id`: MongoDB document identifier for the active emergency siren
- `contractorUUID`: Contractor organization identifier
- `tongPlaceUUID`: Construction site identifier 
- `tongPlaceName`: Human-readable construction site name
- `initiatorName`: Name of person who activated the emergency siren
- `initiatorPhone`: Contact phone number of emergency siren initiator
- `initiatorJobTitle`: Job title/role of the initiator
- `initiatorAffiliatedCompany`: Company/organization of the initiator
- `initiatorUUID`: User identifier of emergency initiator
- `initiatorPermissionProfileUUID`: Permission profile identifier for initiator
- `initiatorPermissionProfileType`: Type of permission profile (contractor/partner/tongplace)
- `accidentStateName`: Human-readable emergency status (e.g., "Activating", "Deactivated")
- `accidentState`: Numeric emergency status code
- `accidentLocation`: GPS coordinates of accident/emergency location
- `accidentLocationDescription`: Text description of emergency location
- `createdAt`: Emergency activation timestamp
- `updatedAt`: Last status update timestamp
- `deletedAt`: Deletion timestamp (null if active)

**Emergency Siren Settings Object (nullable):**
- `uuid`: Settings configuration identifier
- `contractorUUID`: Contractor organization identifier
- `tongPlaceUUID`: Construction site identifier
- `emergencyShelter`: Name/description of designated emergency shelter
- `emergencyShelterCoordinates`: GPS coordinates of emergency shelter location
- `images`: Array of supporting images (evacuation maps, safety instructions, etc.)
- `possibleInitiateStartedAt`: Start time when emergency sirens can be activated
- `possibleInitiateEndedAt`: End time for emergency siren activation window
- `initiateMode`: Activation mode (all days vs weekdays only)
- `initiateModeNumber`: Numeric representation of initiate mode
- `createdAt`: Settings creation timestamp
- `updatedAt`: Settings last modification timestamp

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid request parameters",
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
  "message": "Insufficient permissions to access emergency siren information",
  "error": "Forbidden" 
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Construction site not found",
  "error": "Not Found"
}
```

## 6. Business Logic

### Emergency Status Resolution
1. **Active Emergency Check**: Queries for any active emergency siren in the specified construction site
2. **Settings Retrieval**: Fetches current emergency response configuration settings  
3. **Data Combination**: Returns both emergency status and settings in single response
4. **Null Handling**: Returns null for emergency siren if no active emergency exists

### Permission Verification
1. **Role Validation**: Verifies user has appropriate role level for the construction site
2. **Hierarchy Check**: Validates permission hierarchy across organizational relationships
3. **Access Control**: Ensures user has legitimate access to emergency information

### Response Preparation
1. **Status Mapping**: Converts internal emergency states to user-friendly information
2. **Settings Formatting**: Provides complete emergency response configuration
3. **Safety Information**: Includes evacuation shelter and emergency procedure details

## 7. Integration Points

### Related Emergency Systems
- **Emergency Activation**: Coordinates with emergency siren creation endpoints
- **Status Monitoring**: Integrates with real-time emergency status updates
- **Settings Management**: Connects with emergency configuration endpoints

### WebSocket Integration  
- **Real-time Updates**: Supports WebSocket broadcasting for emergency status changes
- **Live Coordination**: Enables real-time emergency response coordination
- **Status Synchronization**: Maintains consistent emergency status across client applications

### Mobile Application Support
- **Initial Load**: Provides comprehensive emergency status for mobile app startup
- **Offline Capability**: Supports emergency information caching for offline access
- **Quick Response**: Optimized for emergency response mobile interfaces

## 8. Error Handling

### Validation Errors
- **UUID Validation**: Ensures valid construction site identifiers
- **Permission Verification**: Validates user access rights
- **Data Consistency**: Verifies emergency status data integrity

### System Errors
- **Database Connectivity**: Handles database connection issues gracefully
- **Service Dependencies**: Manages failures in dependent services
- **Performance Monitoring**: Tracks response times for emergency-critical requests

## 9. Performance Considerations

### Response Optimization
- **Single Query**: Combines emergency status and settings in one request
- **Data Efficiency**: Returns only necessary information for initial page load
- **Caching Strategy**: Implements appropriate caching for configuration data

### Emergency Response Speed
- **Low Latency**: Optimized for emergency response time requirements
- **High Availability**: Designed for 99.9% uptime during emergency situations
- **Scalability**: Handles concurrent emergency status requests

## 10. Security Considerations

### Data Protection
- **Emergency Information**: Protects sensitive emergency response data
- **Location Privacy**: Secures accident and shelter location information
- **Access Logging**: Maintains audit trails for emergency information access

### Emergency Access
- **Rapid Authorization**: Balances security with emergency response speed
- **Critical Information**: Ensures authorized personnel have immediate access
- **Incident Documentation**: Logs all emergency information access for analysis

## 11. Usage Examples

### Successful Emergency Status Check
```bash
curl -X GET \
  "https://api.tongpeople.com/v1/emergency-sirens/tong-places/123e4567-e89b-12d3-a456-426614174000/first-check" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### No Active Emergency Response
```json
{
  "emergencySiren": null,
  "emergencySirenSetting": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000", 
    "emergencyShelter": "Main Assembly Area",
    "emergencyShelterCoordinates": {
      "type": "Point",
      "coordinates": [127.0276, 37.4979]
    },
    "images": [],
    "possibleInitiateStartedAt": "2024-08-24T00:00:00.000Z",
    "possibleInitiateEndedAt": "2024-08-24T23:59:59.000Z", 
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "createdAt": "2024-08-24T09:00:00.000Z",
    "updatedAt": "2024-08-24T09:00:00.000Z"
  }
}
```

This endpoint is essential for emergency preparedness interfaces, providing comprehensive emergency status and configuration information needed for effective emergency response coordination and management.