# Emergency Evacuation Location Tracking API

**API Endpoint**: `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations`  
**API Name**: Evacuation location tracking  
**Category**: Emergency Safety Systems  
**Priority**: Critical  
**Last Updated**: 2025-08-22

## Overview

Updates real-time GPS location tracking for emergency evacuation target users during active emergency situations. This API maintains critical location history for emergency response coordination, enabling emergency responders to track personnel movement and ensure comprehensive evacuation coverage.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication validation

## Request Specification

### HTTP Method
```
PATCH
```

### Route Pattern
```
/v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `emergencySirenId` | string | Yes | MongoDB ObjectId of the active emergency siren |

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for user authentication |
| `Content-Type` | string | Yes | Must be `application/json` |

### Request Body

```typescript
{
  points: Array<{
    latitude: number;                      // GPS latitude coordinate
    longitude: number;                     // GPS longitude coordinate
    timestamp: string;                     // ISO timestamp of location recording
    accuracy?: number;                     // GPS accuracy in meters
    altitude?: number;                     // Altitude in meters above sea level
    speed?: number;                        // Movement speed in m/s
    heading?: number;                      // Direction of movement in degrees
    locationSource?: string;               // Location source (GPS, network, passive)
  }>;
}
```

#### Field Descriptions

**Location Points Array:**
- **latitude**: GPS latitude coordinate (-90 to 90 degrees)
- **longitude**: GPS longitude coordinate (-180 to 180 degrees)
- **timestamp**: ISO 8601 timestamp when location was recorded
- **accuracy**: GPS accuracy measurement in meters (optional)
- **altitude**: Height above sea level in meters (optional)
- **speed**: Current movement speed in meters per second (optional)
- **heading**: Direction of movement in degrees from north (0-360) (optional)
- **locationSource**: Source of location data (GPS, network, passive) (optional)

### Validation Rules

1. **Location Coordinates**: Latitude and longitude must be valid GPS coordinates
2. **Timestamp Format**: Must be valid ISO 8601 timestamp format
3. **Array Limit**: Maximum number of location points per request (typically 100)
4. **Emergency Status**: Emergency siren must be in active state
5. **User Authorization**: User must be registered as evacuation target for this emergency

## Response Specification

### Success Response (200 OK)

```typescript
{
  escapeTargetUser: {
    userUUID: string;                      // User UUID
    emergencySirenId: string;              // Emergency siren MongoDB ObjectId
    userName: string;                      // User's name
    organizationType: string;              // Organization type (contractor/partner)
    organizationName: string;              // Organization name
    evacuationStatus: string;              // Current evacuation status
    locationHistory: Array<{
      latitude: number;                    // GPS latitude
      longitude: number;                   // GPS longitude
      timestamp: string;                   // ISO timestamp
      accuracy?: number;                   // GPS accuracy in meters
      altitude?: number;                   // Altitude in meters
      speed?: number;                      // Speed in m/s
      heading?: number;                    // Heading in degrees
      locationSource?: string;             // Location source
      recordedAt: string;                  // Server recording timestamp
    }>;
    lastKnownLocation: {
      latitude: number;                    // Most recent latitude
      longitude: number;                   // Most recent longitude
      timestamp: string;                   // Most recent timestamp
      accuracy?: number;                   // Most recent accuracy
    };
    distanceFromEmergency: number;         // Distance from emergency location in meters
    evacuationProgress: {
      totalDistance: number;               // Total distance traveled during evacuation
      averageSpeed: number;                // Average evacuation speed
      evacuationDirection: string;         // General evacuation direction
      safeZoneDistance: number;           // Distance to nearest safe zone
    };
  };
  locationProcessingResults: {
    totalPointsReceived: number;           // Total location points in request
    validPointsProcessed: number;          // Valid points successfully processed
    invalidPointsRejected: number;         // Invalid points rejected
    duplicatePointsSkipped: number;        // Duplicate points skipped
  };
  emergencyContext: {
    emergencySirenId: string;              // Emergency siren ID
    emergencyStatus: string;               // Current emergency status
    emergencyLocation: {
      latitude: number;                    // Emergency location latitude
      longitude: number;                   // Emergency location longitude
    };
    evacuationTargetCount: number;         // Total evacuation targets
    evacuatedCount: number;                // Users successfully evacuated
    inProgressCount: number;               // Users currently evacuating
  };
  realTimeUpdates: {
    webSocketChannelsNotified: Array<string>; // WebSocket channels updated
    dashboardUpdated: boolean;             // Emergency dashboard updated
    emergencyCoordinatorNotified: boolean; // Emergency coordinator notified
  };
  processingMetadata: {
    processedAt: string;                   // Server processing timestamp
    processingDuration: number;            // Processing time in milliseconds
    serverLocation: string;                // Processing server location
  };
}
```

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
  details?: {
    invalidPoints: Array<{
      index: number;                       // Point index in array
      error: string;                       // Specific validation error
    }>;
  };
}
```

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

#### 409 Conflict
```typescript
{
  statusCode: 409;
  message: string;
  error: "Conflict";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

## Technical Implementation

### Business Logic Flow

1. **Emergency Validation**: Verifies emergency siren is active and user is authorized evacuation target
2. **Location Processing**: Validates and processes GPS location points
3. **Historical Tracking**: Updates user's location history in MongoDB
4. **Distance Calculations**: Calculates distances from emergency location and safe zones
5. **Real-time Notifications**: Updates emergency coordinators and dashboards
6. **Evacuation Analysis**: Analyzes evacuation progress and movement patterns

### Location Data Management

- **MongoDB Storage**: Real-time location data stored in MongoDB for scalability
- **Geospatial Indexing**: Optimized geospatial queries for location analysis
- **Historical Retention**: Configurable retention period for location history
- **Privacy Controls**: Location data access restricted to emergency personnel

## Usage Examples

### Single Location Update

```bash
curl -X PATCH "https://api.example.com/v1/emergency-sirens/sirens/64f1b2c3d4e5f6789abc1234/escape-targets/locations" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "points": [
      {
        "latitude": 37.5665,
        "longitude": 126.9780,
        "timestamp": "2025-08-22T14:35:00.000Z",
        "accuracy": 5.2,
        "speed": 1.8,
        "heading": 45,
        "locationSource": "GPS"
      }
    ]
  }'
```

### Multiple Location Updates (Path Tracking)

```bash
curl -X PATCH "https://api.example.com/v1/emergency-sirens/sirens/64f1b2c3d4e5f6789abc1234/escape-targets/locations" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "points": [
      {
        "latitude": 37.5665,
        "longitude": 126.9780,
        "timestamp": "2025-08-22T14:35:00.000Z",
        "accuracy": 5.2,
        "speed": 1.8
      },
      {
        "latitude": 37.5664,
        "longitude": 126.9781,
        "timestamp": "2025-08-22T14:35:30.000Z",
        "accuracy": 4.8,
        "speed": 2.1
      },
      {
        "latitude": 37.5663,
        "longitude": 126.9782,
        "timestamp": "2025-08-22T14:36:00.000Z",
        "accuracy": 6.1,
        "speed": 1.9
      }
    ]
  }'
```

## Business Rules & Constraints

### Emergency Response Rules

1. **Active Emergency Required**: Location updates only accepted during active emergencies
2. **Authorized Personnel Only**: Only registered evacuation targets can update locations
3. **Real-time Processing**: Location updates processed immediately for emergency response
4. **Privacy During Emergency**: Privacy restrictions relaxed during active emergencies

### Location Data Quality

1. **GPS Accuracy Validation**: Location points validated for reasonable GPS accuracy
2. **Temporal Consistency**: Location timestamps validated for chronological order
3. **Geographic Boundaries**: Location points validated within reasonable geographic bounds
4. **Duplicate Detection**: Duplicate location points filtered out

## Security Considerations

### Emergency Authorization

1. **Emergency Context**: Location updates only during active emergencies
2. **User Verification**: Strict verification that user is authorized evacuation target
3. **Audit Trail**: Comprehensive logging of location updates during emergencies
4. **Privacy Balance**: Balance between emergency response needs and privacy

### Data Protection

1. **Location Encryption**: Sensitive location data encrypted in storage
2. **Access Control**: Location data access restricted to emergency personnel
3. **Data Retention**: Location data retention policies for emergency situations
4. **GDPR Compliance**: Emergency exception handling for privacy regulations

## Performance Characteristics

### Expected Performance

- **Response Time**: < 500ms for location updates
- **Throughput**: 1000+ concurrent location updates
- **Real-time Processing**: Near real-time location processing and updates
- **Scalability**: Support for large-scale emergency evacuations

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

Real-time location tracking during construction site emergencies is critical for ensuring complete evacuation and personnel safety. This API supports emergency responders in maintaining accountability for all construction workers during emergency situations.

### Emergency Response Integration

Location tracking data integrates with emergency response systems, providing real-time situational awareness for emergency coordinators and first responders.

### Future Enhancements

1. **Predictive Analytics**: AI-powered evacuation route optimization
2. **Wearable Integration**: Integration with construction worker wearable devices
3. **Drone Coordination**: Integration with emergency response drone systems
4. **Advanced Geofencing**: Sophisticated safe zone and danger zone management