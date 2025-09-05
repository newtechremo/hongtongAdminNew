# PATCH /emergency-sirens/sirens/:emergencySirenId/escape-targets/locations

## Overview
**Critical Life-Safety API** for updating evacuation target user locations during emergency situations. This endpoint enables real-time location tracking of personnel during emergency evacuations, providing crucial data for rescue coordination and safety monitoring. Essential for emergency response teams to track evacuation progress and locate individuals requiring assistance.

## Technical Specification
- **Controller**: `EmergencySirensController`
- **Service Method**: `addLocationHistoryToUser` via `EmergencySirenTargetUsersService`
- **Route**: `PATCH /v1/emergency-sirens/sirens/:emergencySirenId/escape-targets/locations`
- **Version**: v1

## Authentication & Authorization
- **Authentication**: Required (`JWTUserGuard`)
- **Health Check**: Required (`HealthStatusCheckGuard`)
- **Authorization**: User must be an evacuation target in the specified emergency
- **Self-Update Only**: Users can only update their own location data

## Request Specification

### Path Parameters
```typescript
interface PathParams {
  emergencySirenId: string;  // Emergency siren ObjectId (required)
}
```

### Request Body
```typescript
interface AddLocationsToEscapeTargetUserBodyDto {
  points: Array<PointBaseDto>;  // Location points array (1-100 items)
}

interface PointBaseDto {
  lat: number;        // Latitude coordinate
  lng: number;        // Longitude coordinate
  timestamp?: Date;   // Location timestamp
  accuracy?: number;  // GPS accuracy in meters
}
```

### Validation Rules
- `emergencySirenId`: Must be valid MongoDB ObjectId
- `points`: Array with 1-100 location points
- `lat`: Valid latitude (-90 to 90)
- `lng`: Valid longitude (-180 to 180)
- `timestamp`: Optional, defaults to current time
- `accuracy`: Optional GPS accuracy value

## Response Specification

### Success Response (200 OK)
```typescript
interface GetEscapeTargetUserAPISuccessResponse {
  escapeTargetUser: EscapeTargetSuccessBaseResponse;
}

interface EscapeTargetSuccessBaseResponse {
  _id: Types.ObjectId;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  tongPlaceUUID: string;
  emergencySiren: CreateEmergencySirenSuccessResponse | string;
  userUUID: string;
  phone: string;
  userName: string;
  jobTitle: string;
  affiliatedCompany: string;
  role: string;
  permissionProfileUUID: string;
  permissionProfileType: PermissionProfileAndAttendanceInfoType;
  locationHistory: Array<PointMongoBaseResponse>;
  attendanceAtLocal: Date;
  attendanceAtUTC: Date;
  isEscape: boolean;
  escapedAtLocal?: Date;
  escapedAtUTC?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Error Responses
- **400 Bad Request**: Invalid location data, not in evacuation target list, or emergency not active
- **401 Unauthorized**: Missing or invalid JWT token
- **404 Not Found**: Emergency siren does not exist
- **422 Unprocessable Entity**: Invalid location points or coordinate validation failure

## Business Logic Flow

### Primary Process
1. **Authentication & Validation**
   - Extract user UUID from JWT token
   - Validate emergency siren ObjectId format
   - Validate location points array (1-100 items)

2. **Authorization Check**
   - Verify user is an evacuation target for the emergency
   - Ensure emergency siren is still active
   - Confirm user can update their own location data

3. **Location Processing**
   - Validate coordinate ranges and accuracy data
   - Process location points with timestamps
   - Add points to user's location history

4. **Database Update**
   - Update evacuation target user document
   - Append new location points to history
   - Update document timestamp

5. **Real-Time Broadcasting**
   - Send WebSocket notification to emergency monitoring systems
   - Broadcast location update to connected emergency response teams
   - Update emergency dashboard with new location data

## Database Operations

### MongoDB Transaction
```typescript
// Update evacuation target user location
const escapeTargetUser = await this.emergencySirenTargetUsersService
  .addLocationHistoryToUser(
    new AddLocationsToEscapeTargetUserDto({
      emergencySirenId,
      points: body.points,
      userUUID
    }),
    session
  );
```

### Data Access Pattern
- **Collection**: `emergency_siren_target_users`
- **Operation**: Document update with array append
- **Indexes**: `emergencySirenId`, `userUUID`
- **Transaction**: MongoDB session for data consistency

## Dependencies

### Internal Services
- `EmergencySirenTargetUsersService`: Evacuation target user management
- `TongPlacesApproveAttendancesGateway`: WebSocket broadcasting
- `JWTUserGuard`: User authentication

### External Dependencies
- **MongoDB**: Location and evacuation data storage
- **WebSocket**: Real-time location broadcasting
- **Redis**: Session and cache management

## Security Considerations

### Location Data Security
- Users can only update their own location data
- Location history protected by emergency participation validation
- GPS accuracy validation prevents malicious location data

### Emergency Response Security
- Real-time location updates secured by authentication
- Prevents unauthorized location manipulation during emergencies
- Maintains audit trail of location updates

### Privacy Protection
- Location data only accessible during active emergencies
- Automatic data cleanup after emergency resolution
- Restricted access to authorized emergency personnel

## Performance Characteristics

### Real-Time Requirements
- **Immediate Processing**: Location updates processed without delay
- **WebSocket Broadcasting**: Instant notification to monitoring systems
- **Efficient Updates**: Optimized array append operations

### Optimization Notes
- Batched location points reduce API calls
- Indexed queries for fast evacuation target lookup
- Efficient MongoDB array operations for location history

## WebSocket Integration

### Real-Time Broadcasting
```typescript
// Automatic WebSocket notification after location update
await this.tongPlacesApproveAttendancesGateway
  .broadCastLocationUpdatedSingleEscapeTargetInfo(
    result.escapeTargetUser
  );
```

### Emergency Dashboard Updates
- Live location tracking on emergency response dashboards
- Real-time evacuation progress monitoring
- Immediate location alerts for emergency coordinators

## Usage Examples

### cURL Request
```bash
curl -X PATCH \
  "https://api.hongtong.com/v1/emergency-sirens/sirens/507f1f77bcf86cd799439011/escape-targets/locations" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "points": [
      {
        "lat": 37.5665,
        "lng": 126.9780,
        "timestamp": "2024-08-24T10:30:00.000Z",
        "accuracy": 5.2
      },
      {
        "lat": 37.5670,
        "lng": 126.9785,
        "timestamp": "2024-08-24T10:31:00.000Z",
        "accuracy": 3.8
      }
    ]
  }'
```

### TypeScript Client
```typescript
interface LocationUpdateRequest {
  emergencySirenId: string;
  points: Array<{
    lat: number;
    lng: number;
    timestamp?: Date;
    accuracy?: number;
  }>;
}

async function updateEvacuationLocation(
  request: LocationUpdateRequest
): Promise<GetEscapeTargetUserAPISuccessResponse> {
  const response = await fetch(
    `/v1/emergency-sirens/sirens/${request.emergencySirenId}/escape-targets/locations`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        points: request.points
      })
    }
  );
  
  if (!response.ok) {
    throw new Error(`Location update failed: ${response.status}`);
  }
  
  return await response.json();
}

// Emergency location tracking usage
class EmergencyLocationTracker {
  private trackingInterval: NodeJS.Timeout | null = null;
  
  startTracking(emergencySirenId: string) {
    this.trackingInterval = setInterval(async () => {
      try {
        const position = await this.getCurrentPosition();
        await updateEvacuationLocation({
          emergencySirenId,
          points: [{
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: new Date(),
            accuracy: position.coords.accuracy
          }]
        });
      } catch (error) {
        console.error('Location tracking error:', error);
      }
    }, 10000); // Update every 10 seconds during emergency
  }
  
  stopTracking() {
    if (this.trackingInterval) {
      clearInterval(this.trackingInterval);
      this.trackingInterval = null;
    }
  }
}
```

### Response Example
```json
{
  "escapeTargetUser": {
    "_id": "507f1f77bcf86cd799439012",
    "contractorUUID": "12345678-1234-1234-1234-123456789abc",
    "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
    "emergencySiren": "507f1f77bcf86cd799439011",
    "userUUID": "user-uuid-1234-5678-9abc-def012345678",
    "phone": "010-1234-5678",
    "userName": "김철수",
    "jobTitle": "작업반장",
    "affiliatedCompany": "ABC건설",
    "role": "CONTRACTOR_MANAGER",
    "permissionProfileUUID": "profile-uuid-1234-5678",
    "permissionProfileType": "ContractorPermissionProfile",
    "locationHistory": [
      {
        "_id": "location-id-1",
        "lat": 37.5665,
        "lng": 126.9780,
        "accuracy": 5.2,
        "createdAt": "2024-08-24T10:30:00.000Z"
      },
      {
        "_id": "location-id-2",
        "lat": 37.5670,
        "lng": 126.9785,
        "accuracy": 3.8,
        "createdAt": "2024-08-24T10:31:00.000Z"
      }
    ],
    "attendanceAtLocal": "2024-08-24T08:00:00.000Z",
    "attendanceAtUTC": "2024-08-24T08:00:00.000Z",
    "isEscape": false,
    "createdAt": "2024-08-24T09:30:00.000Z",
    "updatedAt": "2024-08-24T10:31:00.000Z"
  }
}
```

## Safety Compliance Notes

### Life-Safety Criticality
- **Real-Time Tracking**: Enables live monitoring of evacuation progress
- **Rescue Coordination**: Provides precise location data for rescue operations
- **Safety Monitoring**: Continuous tracking ensures no personnel are left behind

### Emergency Response Integration
- **Location Intelligence**: Provides situational awareness for emergency teams
- **Evacuation Progress**: Tracks movement toward safe zones
- **Rescue Prioritization**: Helps identify personnel needing immediate assistance
- **Response Coordination**: Enables efficient deployment of rescue resources

### Regulatory Compliance
- Supports workplace safety monitoring requirements
- Provides location audit trail for emergency investigations
- Enables real-time safety status reporting to authorities
- Meets evacuation tracking standards for construction sites

## Error Handling

### Location-Specific Errors
- Invalid coordinate validation with detailed error messages
- GPS accuracy threshold enforcement
- Location history size limitations
- Emergency state validation

### Emergency Response Reliability
- Graceful degradation when GPS accuracy is low
- Retry mechanisms for critical location updates
- Fallback location estimation methods
- Continuous service availability during emergencies

## Mobile Integration

### GPS Tracking Integration
```typescript
// Mobile app integration for continuous tracking
class MobileEmergencyTracker {
  private watchId: number | null = null;
  
  startEmergencyTracking(emergencySirenId: string) {
    const options = {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0
    };
    
    this.watchId = navigator.geolocation.watchPosition(
      async (position) => {
        await updateEvacuationLocation({
          emergencySirenId,
          points: [{
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          }]
        });
      },
      (error) => console.error('GPS tracking error:', error),
      options
    );
  }
}
```

---

**Status**: ✅ Verified  
**Priority**: Critical - Life Safety System  
**Last Updated**: 2024-08-24  
**API Version**: v1