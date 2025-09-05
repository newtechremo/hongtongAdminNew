# Emergency Evacuation Location Updates API

**PATCH** `/v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations`

## Overview

**CRITICAL LIFE SAFETY SYSTEM** - This API enables real-time GPS location updates from personnel during active emergency evacuations. It provides essential location tracking capabilities for emergency response coordination, evacuation route optimization, and personnel safety verification in construction site emergency situations.

## Business Context

### Safety Priority Classification
- **Priority Level**: CRITICAL - Life Safety System
- **Response Time**: Real-time (immediate location processing)
- **Impact**: Personnel location tracking during emergency evacuation
- **Regulatory Compliance**: Emergency response location accountability
- **Integration**: Emergency management systems, GPS tracking, evacuation coordination

### Emergency Location Tracking Workflow
1. **Location Reception**: Receives GPS coordinates from evacuation personnel
2. **Real-Time Processing**: Immediately updates personnel location history
3. **Validation**: Verifies location data integrity and evacuation status
4. **Broadcasting**: Distributes location updates via WebSocket for coordination
5. **Route Optimization**: Enables emergency responders to locate personnel efficiently
6. **Safety Verification**: Confirms personnel movement toward designated safe areas

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTUserGuard`

### Authorization Requirements
- **Health Check**: Must pass `HealthStatusCheckGuard`
- **User Validation**: User must be part of the active evacuation target list
- **Emergency State**: Emergency siren must be in "ACTIVATING" state
- **Self-Reporting**: Users can only update their own location coordinates

### Access Control Validation
- User must be authenticated and included in evacuation target list
- Emergency siren must be active and accessible
- Location updates only accepted during active emergency situations
- User UUID must match the requesting authenticated user

## Request Specification

### URL Parameters
```typescript
{
  emergencySirenId: string;      // MongoDB ObjectId of active emergency siren
}
```

### Request Body
```typescript
{
  points: Array<{
    type: "Point";               // GeoJSON Point type (required)
    coordinates: [number, number]; // [longitude, latitude] in WGS84 format
    timestamp?: Date;            // Optional timestamp (defaults to current time)
  }>;
}
```

### Location Data Requirements
- **Coordinate System**: WGS84 (World Geodetic System 1984)
- **Format**: GeoJSON Point format with [longitude, latitude] array
- **Batch Size**: 1-100 location points per request
- **Precision**: Standard GPS precision (typically 3-5 meters)
- **Timestamp**: UTC timestamp for location accuracy

### Coordinate Format Examples
```typescript
// Single location update
{
  points: [{
    type: "Point",
    coordinates: [126.9780, 37.5665], // Seoul coordinates (longitude, latitude)
    timestamp: "2024-01-15T10:30:00.000Z"
  }]
}

// Multiple location updates (movement tracking)
{
  points: [
    {
      type: "Point", 
      coordinates: [126.9780, 37.5665], // Starting position
      timestamp: "2024-01-15T10:30:00.000Z"
    },
    {
      type: "Point",
      coordinates: [126.9785, 37.5670], // Movement toward safety
      timestamp: "2024-01-15T10:30:30.000Z"
    },
    {
      type: "Point",
      coordinates: [126.9790, 37.5675], // Continued movement
      timestamp: "2024-01-15T10:31:00.000Z"
    }
  ]
}
```

## Response Specification

### Success Response (201)
```typescript
{
  escapeTargetUser: {
    _id: ObjectId;                        // MongoDB evacuation record ID
    emergencySiren: ObjectId;             // Reference to emergency siren document
    tongPlaceUUID: string;                // Construction site identifier
    contractorUUID?: string;              // Contractor UUID (if contractor employee)
    partnerCompanyUUID?: string;          // Partner company UUID (if partner employee)
    
    // Personnel Information  
    userUUID: string;                     // User identifier
    userName: string;                     // Full name of personnel
    phone: string;                        // Emergency contact phone number
    jobTitle: string;                     // Job title/position
    affiliatedCompany: string;            // Company affiliation name
    role: USER_TYPE;                      // User role within organization
    permissionProfileUUID: string;        // Permission profile identifier
    permissionProfileType: PermissionProfileType; // Profile type
    
    // Attendance Information
    attendanceAtLocal: Date;              // Check-in time (site timezone)
    attendanceAtUTC: Date;                // Check-in time (UTC)
    
    // Evacuation Status
    isEscape: boolean;                    // Evacuation completion status
    escapedAtLocal?: Date;                // Evacuation time (site timezone) - if evacuated
    escapedAtUTC?: Date;                  // Evacuation time (UTC) - if evacuated
    
    // Updated Location History
    locationHistory: Array<{              // Complete GPS location tracking history
      type: "Point";
      coordinates: [longitude, latitude]; // WGS84 coordinates
      timestamp: Date;                    // Location update timestamp
      _id: ObjectId;                      // Location record identifier
    }>;
    
    // Audit Fields
    createdAt: Date;                      // Record creation timestamp
    updatedAt: Date;                      // Last update timestamp (just updated)
  }
}
```

### Error Responses

#### 400 Bad Request - User Not in Evacuation List
```json
{
  "message": "BAD_REQUEST not exist in escape target user list",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Location Data
```json
{
  "message": "BAD_REQUEST invalid GPS coordinates format",
  "statusCode": 400
}
```

#### 400 Bad Request - Emergency Not Active
```json
{
  "message": "BAD_REQUEST emergency siren not in activating state",
  "statusCode": 400
}
```

#### 404 Not Found - Emergency Siren Not Found
```json
{
  "message": "NOT_FOUND emergency siren does not exist",
  "statusCode": 404
}
```

## Technical Implementation

### Location Update Process

1. **User Authentication & Validation**
   ```typescript
   const userUUID = req.decodedToken.user.user.uuid;
   const updateRequest = new AddLocationsToEscapeTargetUserDto({
     emergencySirenId: params.emergencySirenId,
     points: body.points,
     userUUID: userUUID
   });
   ```

2. **Location Data Processing**
   ```typescript
   // Validate and process GPS coordinates
   const processedPoints = body.points.map(point => ({
     type: "Point",
     coordinates: [
       parseFloat(point.coordinates[0]), // Longitude
       parseFloat(point.coordinates[1])  // Latitude  
     ],
     timestamp: point.timestamp || new Date()
   }));
   ```

3. **Database Transaction**
   ```typescript
   await executeOperationWithTransaction(async (session) => {
     const escapeTargetUser = await emergencySirenTargetUsersService
       .addLocationHistoryToUser(updateRequest, session);
       
     if (!escapeTargetUser) {
       throw new BadRequestException("Not exist in escape target user list");
     }
     
     return { escapeTargetUser };
   });
   ```

4. **Real-Time Broadcasting**
   ```typescript
   // WebSocket broadcast to emergency coordinators
   await tongPlacesApproveAttendancesGateway
     .broadCastLocationUpdatedSingleEscapeTargetInfo(escapeTargetUser);
   ```

### Location History Management
```typescript
// MongoDB location history update
const locationUpdate = {
  $push: {
    locationHistory: {
      $each: processedPoints.map(point => ({
        type: "Point",
        coordinates: point.coordinates,
        timestamp: point.timestamp,
        _id: new ObjectId()
      })),
      $sort: { timestamp: 1 }  // Maintain chronological order
    }
  },
  $set: {
    updatedAt: new Date()
  }
};

// Apply with size limit to prevent excessive storage
const locationHistoryLimit = {
  $push: {
    locationHistory: {
      $each: newLocations,
      $slice: -100  // Keep latest 100 location points
    }
  }
};
```

### Geographic Data Validation
```typescript
// Coordinate validation
const validateCoordinates = (coordinates) => {
  const [longitude, latitude] = coordinates;
  
  // Basic coordinate range validation
  if (longitude < -180 || longitude > 180) {
    throw new Error("Invalid longitude: must be between -180 and 180");
  }
  
  if (latitude < -90 || latitude > 90) {
    throw new Error("Invalid latitude: must be between -90 and 90");  
  }
  
  // Precision validation (reasonable GPS precision)
  const lonPrecision = longitude.toString().split('.')[1]?.length || 0;
  const latPrecision = latitude.toString().split('.')[1]?.length || 0;
  
  if (lonPrecision > 8 || latPrecision > 8) {
    throw new Error("Excessive coordinate precision");
  }
  
  return true;
};
```

### Real-Time Broadcasting System
```typescript
// WebSocket location update broadcast
const locationBroadcast = {
  type: "LOCATION_UPDATE",
  emergencySirenId: emergencySirenId,
  userUUID: userUUID,
  userName: escapeTargetUser.userName,
  affiliatedCompany: escapeTargetUser.affiliatedCompany,
  latestLocation: escapeTargetUser.locationHistory.slice(-1)[0],
  isEscape: escapeTargetUser.isEscape,
  timestamp: new Date()
};

// Broadcast to emergency coordination channels
await Promise.all([
  tongPlacesGateway.broadcastLocationUpdate(tongPlaceUUID, locationBroadcast),
  emergencyCoordinationGateway.broadcastPersonnelLocation(locationBroadcast)
]);
```

## Safety Protocols

### Location Accuracy Requirements
1. **Coordinate System**: WGS84 standard for global compatibility
2. **Precision Standards**: Standard GPS precision (3-5 meter accuracy)
3. **Timestamp Synchronization**: UTC timestamps for coordination accuracy
4. **Update Frequency**: Real-time updates as available from mobile devices
5. **Data Integrity**: Validation of coordinate ranges and format

### Emergency Response Integration
```typescript
// Location-based emergency assessment
const assessLocationSafety = (locationHistory, emergencyShelter) => {
  if (locationHistory.length === 0) {
    return { status: "NO_LOCATION", risk: "HIGH" };
  }
  
  const latestLocation = locationHistory.slice(-1)[0];
  const timeSinceUpdate = Date.now() - new Date(latestLocation.timestamp).getTime();
  
  // Calculate distance to emergency shelter
  const distanceToShelter = calculateDistance(
    latestLocation.coordinates, 
    emergencyShelter.coordinates
  );
  
  // Assess safety status
  if (timeSinceUpdate > 300000) { // 5+ minutes old
    return { status: "STALE_LOCATION", risk: "MEDIUM" };
  }
  
  if (distanceToShelter < 50) { // Within 50 meters of shelter
    return { status: "NEAR_SHELTER", risk: "LOW" };
  }
  
  return { 
    status: "LOCATION_TRACKED", 
    risk: "MEDIUM",
    distanceToShelter: Math.round(distanceToShelter)
  };
};
```

### Movement Pattern Analysis
```typescript
// Track evacuation progress based on location history
const analyzeEvacuationProgress = (locationHistory, emergencyShelter) => {
  if (locationHistory.length < 2) {
    return { progress: "INSUFFICIENT_DATA" };
  }
  
  const recentLocations = locationHistory.slice(-5); // Last 5 locations
  const distances = recentLocations.map(location => 
    calculateDistance(location.coordinates, emergencyShelter.coordinates)
  );
  
  // Check if moving toward shelter
  const isMovingTowardShelter = distances[0] > distances[distances.length - 1];
  const averageSpeed = calculateAverageSpeed(recentLocations);
  
  return {
    progress: isMovingTowardShelter ? "TOWARD_SHELTER" : "AWAY_FROM_SHELTER",
    currentDistance: distances[distances.length - 1],
    averageSpeed: averageSpeed,
    estimatedArrival: isMovingTowardShelter ? 
      calculateEstimatedArrival(distances[distances.length - 1], averageSpeed) : null
  };
};
```

### Critical Location Alerts
```typescript
// Generate alerts for critical location situations
const checkForCriticalSituations = (escapeTargetUser, siteHazards) => {
  const alerts = [];
  const latestLocation = escapeTargetUser.locationHistory.slice(-1)[0];
  
  if (!latestLocation) {
    alerts.push({
      type: "NO_LOCATION_DATA",
      severity: "HIGH",
      message: `${escapeTargetUser.userName} has no location data`
    });
    return alerts;
  }
  
  // Check proximity to known hazards
  siteHazards.forEach(hazard => {
    const distance = calculateDistance(latestLocation.coordinates, hazard.coordinates);
    if (distance < hazard.dangerRadius) {
      alerts.push({
        type: "NEAR_HAZARD",
        severity: "CRITICAL", 
        message: `${escapeTargetUser.userName} is near ${hazard.name} (${Math.round(distance)}m)`
      });
    }
  });
  
  // Check for stationary personnel
  const timeSinceUpdate = Date.now() - new Date(latestLocation.timestamp).getTime();
  if (timeSinceUpdate > 600000 && !escapeTargetUser.isEscape) { // 10+ minutes
    alerts.push({
      type: "STATIONARY_PERSONNEL",
      severity: "HIGH",
      message: `${escapeTargetUser.userName} location hasn't updated for ${Math.round(timeSinceUpdate / 60000)} minutes`
    });
  }
  
  return alerts;
};
```

## Integration Requirements

### Prerequisites
1. **Active Emergency**: Valid emergency siren in "ACTIVATING" state
2. **Evacuation Status**: User must be in the evacuation target list
3. **GPS Capability**: Mobile device with GPS/location services enabled
4. **Real-Time Connection**: Network connectivity for immediate updates
5. **WebSocket Support**: Real-time broadcasting capabilities

### Mobile Integration
```typescript
// Mobile app GPS integration example
const enableEmergencyLocationTracking = () => {
  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      const locationUpdate = {
        points: [{
          type: "Point",
          coordinates: [position.coords.longitude, position.coords.latitude],
          timestamp: new Date(position.timestamp)
        }]
      };
      
      // Send location update to emergency system
      sendLocationUpdate(emergencyId, locationUpdate);
    },
    (error) => {
      console.error("GPS Error:", error);
      // Fallback to manual location reporting
    },
    {
      enableHighAccuracy: true,   // Use GPS over network location
      timeout: 10000,            // 10 second timeout
      maximumAge: 30000          // Accept 30 second old positions
    }
  );
  
  return watchId;
};
```

### Related APIs
- **Emergency Activation**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Personnel Tracking**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`
- **Evacuation Status**: `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state`
- **Emergency Termination**: `PATCH /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`

### External Dependencies
- **MongoDB**: Location history storage with geospatial indexing
- **WebSocket Gateway**: Real-time location broadcasting
- **Mobile GPS Services**: Device location services
- **GIS Services**: Coordinate validation and geographic calculations
- **Emergency Systems**: Integration with emergency response platforms

## Code Examples

### Basic Location Update
```typescript
const updateEmergencyLocation = async (emergencyId, coordinates) => {
  const response = await fetch(
    `/v1/emergency-sirens/sirens/${emergencyId}/escape-targets/locations`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': 'Bearer your-jwt-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        points: [{
          type: "Point",
          coordinates: coordinates, // [longitude, latitude]
          timestamp: new Date().toISOString()
        }]
      })
    }
  );
  
  if (response.ok) {
    const result = await response.json();
    console.log("Location updated successfully", {
      user: result.escapeTargetUser.userName,
      locationCount: result.escapeTargetUser.locationHistory.length,
      lastUpdate: result.escapeTargetUser.updatedAt
    });
  } else {
    console.error("Location update failed:", await response.json());
  }
  
  return response;
};
```

### Continuous Location Tracking
```typescript
const startEmergencyLocationTracking = (emergencyId) => {
  let trackingActive = true;
  let lastKnownPosition = null;
  
  const trackLocation = () => {
    if (!trackingActive) return;
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const currentCoords = [position.coords.longitude, position.coords.latitude];
        
        // Only update if position changed significantly (> 5 meters)
        if (!lastKnownPosition || 
            calculateDistance(lastKnownPosition, currentCoords) > 5) {
          
          try {
            await updateEmergencyLocation(emergencyId, currentCoords);
            lastKnownPosition = currentCoords;
            
            console.log("Emergency location tracked", {
              coordinates: currentCoords,
              accuracy: position.coords.accuracy,
              timestamp: new Date().toISOString()
            });
          } catch (error) {
            console.error("Failed to update emergency location:", error);
          }
        }
        
        // Continue tracking every 30 seconds
        setTimeout(trackLocation, 30000);
      },
      (error) => {
        console.error("GPS error:", error);
        // Retry after delay
        setTimeout(trackLocation, 60000);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000
      }
    );
  };
  
  // Start tracking immediately
  trackLocation();
  
  // Return function to stop tracking
  return () => {
    trackingActive = false;
    console.log("Emergency location tracking stopped");
  };
};
```

### Batch Location Updates
```typescript
const sendLocationBatch = async (emergencyId, locationQueue) => {
  if (locationQueue.length === 0) return;
  
  const batchUpdate = {
    points: locationQueue.map(location => ({
      type: "Point",
      coordinates: [location.longitude, location.latitude],
      timestamp: location.timestamp
    }))
  };
  
  try {
    const response = await fetch(
      `/v1/emergency-sirens/sirens/${emergencyId}/escape-targets/locations`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer your-jwt-token',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(batchUpdate)
      }
    );
    
    if (response.ok) {
      console.log(`Batch location update successful: ${locationQueue.length} points`);
      locationQueue.length = 0; // Clear queue
    } else {
      console.error("Batch location update failed:", await response.json());
    }
  } catch (error) {
    console.error("Network error during location update:", error);
    // Keep locations in queue for retry
  }
};

// Usage with offline capability
let locationQueue = [];
const queueLocation = (longitude, latitude) => {
  locationQueue.push({
    longitude,
    latitude, 
    timestamp: new Date().toISOString()
  });
  
  // Send immediately if online, queue if offline
  if (navigator.onLine && locationQueue.length > 0) {
    sendLocationBatch(emergencyId, locationQueue);
  }
};
```

## Security Considerations

### Access Control
- **User Authentication**: Valid JWT token required for all location updates
- **Self-Service Only**: Users can only update their own location data
- **Emergency Validation**: Location updates only accepted during active emergencies
- **Request Validation**: Coordinate format and range validation

### Data Privacy
- **Location Sensitivity**: GPS coordinates are highly sensitive personal data
- **Emergency Context**: Location tracking limited to active emergency situations
- **Data Retention**: Location history managed with appropriate retention policies
- **Access Logging**: All location updates logged for audit purposes

### Technical Security
- **Coordinate Validation**: Input sanitization and coordinate range checking
- **Rate Limiting**: Prevent excessive location update requests
- **Transaction Safety**: MongoDB transactions ensure data consistency
- **WebSocket Security**: Secure real-time broadcasting channels

This API provides essential real-time location tracking capabilities for emergency evacuation coordination, enabling effective emergency response and personnel safety verification during critical construction site emergency situations.