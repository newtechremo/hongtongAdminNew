# Emergency Siren Activation API

**POST** `/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`

## Overview

**CRITICAL LIFE SAFETY SYSTEM** - This API activates emergency sirens at construction sites, immediately creating evacuation target lists, sending multi-platform notifications (FCM, WebSocket), and initiating real-time emergency response protocols. This is the primary entry point for life-threatening emergency situations requiring immediate site evacuation.

## Business Context

### Safety Priority Classification
- **Priority Level**: CRITICAL - Life Safety System
- **Response Time**: Real-time (immediate activation)
- **Impact**: Site-wide emergency evacuation
- **Regulatory Compliance**: Construction industry safety regulations
- **Integration**: Emergency response protocols, safety management systems

### Emergency Response Workflow
1. **Immediate Activation**: Validates emergency conditions and activates siren
2. **Personnel Identification**: Creates evacuation target lists from current attendance
3. **Multi-Platform Notifications**: Sends FCM push notifications to all devices
4. **Real-Time Broadcasting**: Broadcasts via WebSocket to connected clients
5. **Location Tracking**: Initiates GPS tracking for evacuation personnel
6. **Safety Compliance**: Records all emergency actions for regulatory compliance

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTUserGuard`

### Authorization Requirements
- **Health Check**: Must pass `HealthStatusCheckGuard`
- **User Type**: Authenticated site personnel with attendance record
- **Timing Restrictions**: Must be within configured emergency activation hours
- **Site Validation**: Must have valid attendance record for the current day

### Permission Validation
- User must be currently checked-in to the construction site
- Emergency siren settings must be configured for the site
- Activation time must fall within permitted emergency response hours
- No active emergency siren already exists for the site

## Request Specification

### URL Parameters
```typescript
{
  contractorUUID: string;      // Main contractor UUID managing the site
  tongPlaceUUID: string;       // Construction site UUID where emergency occurs
}
```

### Request Body
```typescript
{
  accidentLocationDescription?: string;  // Optional description of emergency location
  initiateMode: EmergencySettingsMode;   // Emergency activation mode (ALL_DAYS | WEEK_DAYS_ONLY)
  initiateModeNumber: number;            // Numeric mode value (1: ALL_DAYS, 2: WEEK_DAYS_ONLY)
}
```

### Emergency Settings Modes
| Mode | Value | Description |
|------|-------|-------------|
| `ALL_DAYS` | 1 | Emergency can be activated any day including weekends/holidays |
| `WEEK_DAYS_ONLY` | 2 | Emergency activation limited to working weekdays only |

## Response Specification

### Success Response (201)
```typescript
{
  emergencySiren: {
    _id: ObjectId;                        // MongoDB document ID
    tongPlaceUUID: string;                // Site identifier
    tongPlaceName: string;                // Site name
    contractorUUID: string;               // Main contractor ID
    accidentState: "ACTIVATING";          // Current emergency state
    accidentStateName: "진행중";          // Korean emergency status
    accidentLocationDescription?: string;  // Emergency location details
    initiatorName: string;                // Name of person activating emergency
    initiatorPhone: string;               // Contact phone of initiator
    initiatorJobTitle: string;            // Job title of initiator
    initiatorAffiliatedCompany: string;   // Company affiliation of initiator
    initiatorUUID: string;                // User UUID of initiator
    initiatorPermissionProfileUUID: string; // Permission profile of initiator
    initiatorPermissionProfileType: string; // Type of permission profile
    initiatedAtLocal: Date;               // Local timezone activation time
    initiatedAtUTC: Date;                 // UTC activation time
    initiateMode: EmergencySettingsMode; // Activation mode used
    initiateModeNumber: number;           // Numeric mode value
  };
  emergencySirenSetting: {
    uuid: string;                         // Settings UUID
    contractorUUID: string;               // Contractor ID
    tongPlaceUUID: string;                // Site ID  
    emergencyShelter: string;             // Designated shelter location name
    emergencyShelterCoordinates: {        // GPS coordinates of shelter
      type: "Point";
      coordinates: [longitude, latitude]; // WGS84 coordinates
    };
    possibleInitiateStartedAt: Date;      // Permitted start time for emergencies
    possibleInitiateEndedAt: Date;        // Permitted end time for emergencies
    initiateMode: EmergencySettingsMode; // Configured activation mode
    initiateModeNumber: number;           // Numeric mode value
    images: FileEntity[];                 // Emergency procedure images
  };
  escapeTargetCount: number;              // Total number of people to evacuate
}
```

### Error Responses

#### 400 Bad Request - Invalid Emergency Mode
```json
{
  "message": "BAD_REQUEST cannot create Emergency Siren. bad initiate mode",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Site
```json
{
  "message": "BAD_REQUEST invalid tongPlaceUUID",
  "statusCode": 400
}
```

#### 400 Bad Request - No Settings
```json
{
  "message": "Not exist Emergency Siren Setting.",
  "statusCode": 400
}
```

#### 409 Conflict - Emergency Already Active
```json
{
  "message": "Exist Activating Emergency Siren in TongPlace",
  "statusCode": 409
}
```

#### 400 Bad Request - Outside Permitted Hours
```json
{
  "message": "BAD_REQUEST [current time] is not between [start time] and [end time]",
  "statusCode": 400
}
```

#### 400 Bad Request - No Attendance Record
```json
{
  "message": "BAD_REQUEST cannot create Emergency Siren. no users available for create",
  "statusCode": 400
}
```

## Technical Implementation

### Emergency Activation Process

1. **Pre-Validation**
   - Validates emergency activation mode compatibility
   - Checks site existence and validity
   - Verifies emergency siren settings configuration
   - Confirms no active emergency already exists

2. **Time Window Validation**
   - Calculates current time in site timezone
   - Compares against configured emergency activation hours
   - Validates day-of-week restrictions for WEEK_DAYS_ONLY mode
   - Checks national holidays for weekday restrictions

3. **Attendance Verification**
   - Verifies initiator has valid attendance record for current day
   - Retrieves initiator's permission profile and contact information
   - Queries all personnel currently checked-in to the site

4. **Emergency Document Creation**
   - Creates MongoDB emergency siren document
   - Records all initiator details and timestamps
   - Sets emergency state to "ACTIVATING"
   - Generates unique emergency identifier

5. **Evacuation Target List Creation**
   - Creates escape target documents for all checked-in personnel
   - Records current GPS coordinates for each person
   - Initializes evacuation status (isEscape: false)
   - Links to emergency siren document

### Real-Time Notification System

#### FCM Push Notifications
```typescript
// Multi-platform notification structure
{
  notification: {
    title: "위급사이렌 발동",        // Emergency siren activated
    body: "위급사이렌 발동"         // Emergency siren activated
  },
  webpush: {
    notification: {
      title: "위급사이렌 발동",
      body: "위급사이렌 발동", 
      lang: "ko-KR",
      timestamp: Date.now(),
      requireInteraction: true,      // Forces user interaction
      vibrate: [200]                 // Vibration pattern
    }
  },
  apns: {                           // iOS configuration
    headers: {
      "apns-expiration": "0",       // Immediate expiration
      "apns-priority": "10"         // Highest priority
    },
    payload: {
      aps: {
        contentAvailable: true,
        alert: {
          title: "위급사이렌 발동",
          body: "위급사이렌 발동"
        },
        sound: {
          name: "위급사이렌 사운드",   // Emergency siren sound
          critical: true,            // Critical alert
          volume: 1.0               // Maximum volume
        },
        category: "EMERGENCY_SIREN_CATEGORY"
      }
    }
  },
  android: {                       // Android configuration
    priority: "high",              // High priority delivery
    notification: {
      priority: "max"              // Maximum notification priority
    }
  }
}
```

#### WebSocket Broadcasting
```typescript
// Real-time WebSocket message
{
  text: "emergency siren created",
  transactionUUID: string,         // Unique transaction identifier
  data: {
    resourceType: "emergencysirens",
    data: {
      _id: ObjectId,
      tongPlaceUUID: string,
      accidentState: "ACTIVATING",
      accidentStateName: "진행중"
    }
  }
}
```

### Database Operations

#### Transaction Management
- Uses `executeQueryAndOperationWithTransaction` for ACID compliance
- MySQL operations for settings and attendance validation
- MongoDB operations for emergency document creation
- Rollback protection for partial failures

#### Data Consistency
- Validates permission profiles across contractor/partner company types
- Maintains referential integrity between attendance and emergency records
- Ensures timezone consistency across all timestamp fields
- Preserves audit trail for regulatory compliance

### Device Token Management
```typescript
// Multi-device notification targeting
const deviceTokens = {
  android: userList.filter(user => user.deviceToken).map(user => user.deviceToken),
  apple: userList.filter(user => user.appleDeviceToken).map(user => user.appleDeviceToken), 
  web: userList.filter(user => user.webDeviceToken).map(user => user.webDeviceToken)
};
```

## Safety Protocols

### Emergency Validation Rules
1. **Site Configuration**: Emergency siren settings must be pre-configured
2. **Time Restrictions**: Activation only within configured emergency hours  
3. **Attendance Requirement**: Initiator must have valid site attendance
4. **Single Active Emergency**: Only one active emergency per site
5. **Permission Validation**: Initiator must have appropriate site permissions

### Regulatory Compliance
- **Audit Trail**: Complete emergency activation log with timestamps
- **Personnel Tracking**: Real-time evacuation status for all site personnel
- **Communication Records**: FCM and WebSocket message delivery logs
- **Location History**: GPS coordinates for evacuation routing
- **Response Time Metrics**: Activation and notification delivery timestamps

### Risk Mitigation
- **Duplicate Prevention**: Conflict detection for active emergencies
- **Timeout Handling**: 2-minute maximum processing time
- **Fallback Notifications**: WebSocket fallback if FCM delivery fails
- **Error Recovery**: Transaction rollback on any critical failure
- **Status Broadcasting**: Real-time emergency status to all connected clients

## Integration Requirements

### Prerequisites
1. **Emergency Settings**: Site must have configured emergency siren settings
2. **Attendance System**: Users must be checked-in through attendance system
3. **Permission Profiles**: Valid contractor or partner company permission profiles
4. **Device Registration**: FCM device tokens for push notifications
5. **WebSocket Connection**: Active WebSocket connections for real-time updates

### Related APIs
- **Settings Configuration**: `POST /v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}`
- **Emergency Termination**: `PATCH /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`
- **Personnel Tracking**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`
- **Location Updates**: `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations`

### External Dependencies
- **MongoDB**: Emergency document storage and retrieval
- **MySQL**: Site configuration and attendance validation  
- **FCM Service**: Push notification delivery across all platforms
- **WebSocket Gateway**: Real-time emergency broadcasting
- **GPS Services**: Location tracking for evacuation personnel

## Code Examples

### Basic Emergency Activation
```typescript
const response = await fetch('/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-b789-123456789abc', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer your-jwt-token',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    accidentLocationDescription: "건설현장 2층 작업구역 화재 발생",
    initiateMode: "ALL_DAYS",
    initiateModeNumber: 1
  })
});

const emergencyResponse = await response.json();
console.log(`Emergency activated: ${emergencyResponse.emergencySiren._id}`);
console.log(`Evacuation targets: ${emergencyResponse.escapeTargetCount} people`);
```

### Emergency Activation with Location Details
```typescript
const emergencyActivation = {
  accidentLocationDescription: "3층 동쪽 작업구역 - 가스 누출 감지",
  initiateMode: "WEEK_DAYS_ONLY",
  initiateModeNumber: 2
};

try {
  const response = await activateEmergencySiren(contractorId, siteId, emergencyActivation);
  
  // Log critical emergency information
  console.log("EMERGENCY ACTIVATED", {
    emergencyId: response.emergencySiren._id,
    site: response.emergencySiren.tongPlaceName,
    initiator: response.emergencySiren.initiatorName,
    evacuationCount: response.escapeTargetCount,
    activatedAt: response.emergencySiren.initiatedAtLocal
  });
  
  // Start evacuation tracking
  startEvacuationMonitoring(response.emergencySiren._id);
  
} catch (error) {
  console.error("EMERGENCY ACTIVATION FAILED:", error.message);
  // Implement fallback emergency procedures
}
```

## Security Considerations

### Access Control
- **JWT Validation**: All requests must include valid authentication token
- **Site Permissions**: Users can only activate emergencies for sites they have access to
- **Health Checks**: System health validation before emergency activation
- **Attendance Verification**: Initiator must be currently checked-in to site

### Data Protection  
- **Audit Logging**: Complete audit trail of all emergency activations
- **Secure Communication**: HTTPS for API calls, WSS for WebSocket connections
- **Personal Data**: Emergency records include personal contact information
- **Location Privacy**: GPS coordinates tracked during emergency situations

### Regulatory Compliance
- **Emergency Records**: Maintained for safety audit and compliance purposes
- **Response Time Documentation**: Critical for safety regulation compliance
- **Personnel Accountability**: Real-time tracking during emergency evacuation
- **Communication Logs**: FCM and WebSocket delivery confirmation records

This API represents a critical life safety system that requires careful implementation, thorough testing, and robust error handling to ensure reliable emergency response in construction environments.