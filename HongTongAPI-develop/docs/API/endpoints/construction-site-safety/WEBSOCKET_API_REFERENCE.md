# TongPlaces WebSocket API Reference
## Construction Site Safety System - Quick Reference

### Connection Information

**WebSocket URL:** `wss://api.domain.com/messages/tong-places`
**Namespace:** `/tong-places`
**Authentication:** JWT Token required
**Transport:** WebSocket only

---

## Client Events (Outbound)

### 1. Locations:Add
**Purpose:** Send worker location updates during emergency situations

**Payload:**
```typescript
{
  emergencySirenId: string | ObjectId,  // MongoDB ObjectId of active emergency
  points: [
    {
      coordinates: [number, number],     // [longitude, latitude]
      timestamp?: Date,                  // Optional: defaults to current time
      accuracy?: number                  // GPS accuracy in meters
    }
  ]
}
```

**Response (ACK):**
```typescript
{
  escapeTarget: EscapeTargetDocument | null,
  message: {
    text: string,
    transactionUUID?: string
  }
}
```

**Example:**
```javascript
socket.emit('Locations:Add', {
  emergencySirenId: '507f1f77bcf86cd799439011',
  points: [
    {
      coordinates: [-74.006, 40.7128],
      timestamp: new Date(),
      accuracy: 5
    }
  ]
}, (ackResponse) => {
  if (ackResponse.escapeTarget) {
    console.log('Location updated successfully');
  }
});
```

### 2. EscapeTargetUsers:GetList
**Purpose:** Retrieve list of workers requiring evacuation coordination

**Payload:**
```typescript
{
  emergencySirenId: string | ObjectId  // MongoDB ObjectId of active emergency
}
```

**Response (ACK):**
```typescript
{
  targetUsers: EscapeTargetDocument[],
  message: {
    text: string,
    transactionUUID: string
  }
}
```

**Example:**
```javascript
socket.emit('EscapeTargetUsers:GetList', {
  emergencySirenId: '507f1f77bcf86cd799439011'
}, (response) => {
  console.log(`Found ${response.targetUsers.length} workers to evacuate`);
  response.targetUsers.forEach(worker => {
    console.log(`${worker.userName} - Escaped: ${worker.isEscape}`);
  });
});
```

---

## Server Events (Inbound)

### 1. EmergencySiren:Activate
**Purpose:** Emergency siren activation broadcast to all site workers

**Payload:**
```typescript
{
  emergencySiren: {
    _id: string,
    tongPlaceUUID: string,
    tongPlaceName: string,
    initiatorName: string,
    initiatorPhone: string,
    initiatorJobTitle: string,
    initiatorUUID: string,
    accidentState: 0,                    // AccidentState.Activating
    accidentStateName: "Activating",
    accidentLocation?: {
      coordinates: [number, number],
      description: string
    },
    initiatedAtLocal: Date,
    initiatedAtUTC: Date
  },
  message: {
    text: string,
    transactionUUID?: string
  }
}
```

**Handler Example:**
```javascript
socket.on('EmergencySiren:Activate', (data) => {
  const emergency = data.emergencySiren;
  
  // Show critical emergency alert
  showEmergencyAlert({
    title: 'EMERGENCY ACTIVATION',
    message: `Emergency at ${emergency.tongPlaceName}`,
    initiator: emergency.initiatorName,
    location: emergency.accidentLocation?.description,
    urgent: true
  });

  // Start emergency procedures
  startEmergencyMode(emergency._id);
  startLocationTracking();
});
```

### 2. EmergencySiren:DeActivate
**Purpose:** Emergency resolution broadcast to all site workers

**Payload:**
```typescript
{
  emergencySiren: {
    _id: string,
    tongPlaceUUID: string,
    tongPlaceName: string,
    accidentState: 1,                    // AccidentState.DeActivated
    accidentStateName: "DeActivated",
    terminatedAtLocal: Date,
    terminatedAtUTC: Date,
    situationTerminatorName?: string,
    situationTerminatorUUID?: string
  },
  message: {
    text: string,
    transactionUUID?: string
  }
}
```

**Handler Example:**
```javascript
socket.on('EmergencySiren:DeActivate', (data) => {
  const emergency = data.emergencySiren;
  
  // Show all-clear notification
  showEmergencyResolution({
    title: 'EMERGENCY RESOLVED',
    message: `All clear at ${emergency.tongPlaceName}`,
    resolver: emergency.situationTerminatorName,
    type: 'success'
  });

  // Stop emergency procedures
  stopEmergencyMode();
  stopLocationTracking();
});
```

### 3. Locations:BroadCastSingle
**Purpose:** Real-time location updates for individual workers

**Payload:**
```typescript
{
  escapeTarget: {
    _id: string,
    tongPlaceUUID: string,
    emergencySiren: string,             // ObjectId reference
    userUUID: string,
    userName: string,
    phone: string,
    jobTitle: string,
    affiliatedCompany: string,
    locationHistory: [
      {
        coordinates: [number, number],   // [longitude, latitude]
        timestamp: Date,
        accuracy?: number
      }
    ],
    isEscape: boolean,                  // Has worker reached safety
    escapedAtLocal?: Date,
    attendanceAtLocal: Date
  },
  message: {
    text: string,
    transactionUUID?: string
  }
}
```

**Handler Example:**
```javascript
socket.on('Locations:BroadCastSingle', (data) => {
  const worker = data.escapeTarget;
  const lastLocation = worker.locationHistory[worker.locationHistory.length - 1];
  
  // Update worker position on emergency dashboard
  updateWorkerLocationOnMap({
    userUUID: worker.userUUID,
    name: worker.userName,
    position: lastLocation.coordinates,
    isEscaped: worker.isEscape,
    lastUpdated: lastLocation.timestamp,
    accuracy: lastLocation.accuracy
  });

  // Check evacuation progress
  if (worker.isEscape) {
    markWorkerAsSafe(worker.userUUID);
  }
  
  checkEvacuationStatus();
});
```

---

## Data Type Definitions

### EscapeTargetDocument
```typescript
interface EscapeTargetDocument {
  _id: string;
  tongPlaceUUID: string;
  emergencySiren: string;              // ObjectId reference
  userUUID: string;
  userName: string;
  phone: string;
  jobTitle: string;
  affiliatedCompany: string;
  role: string;                        // USER_TYPE enum
  permissionProfileUUID: string;
  permissionProfileType: string;       // 'contractor' | 'partnerCompany' | 'tongPlace'
  locationHistory: LocationPoint[];
  attendanceAtLocal: Date;
  attendanceAtUTC: Date;
  isEscape: boolean;
  escapedAtLocal?: Date;
  escapedAtUTC?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### EmergencySirenDocument
```typescript
interface EmergencySirenDocument {
  _id: string;
  contractorUUID?: string;
  tongPlaceUUID: string;
  tongPlaceName: string;
  initiatorName: string;
  initiatorPhone: string;
  initiatorJobTitle: string;
  initiatorUUID: string;
  initiatorPermissionProfileUUID: string;
  initiatorPermissionProfileType: string;
  accidentLocationDescription?: string;
  accidentLocation?: LocationPoint;
  accidentStateName: 'Activating' | 'DeActivated';
  accidentState: 0 | 1;               // AccidentState enum
  situationTerminatorName?: string;
  situationTerminatorUUID?: string;
  situationTerminatorPermissionProfileUUID?: string;
  initiatedAtLocal: Date;
  initiatedAtUTC: Date;
  terminatedAtLocal?: Date;
  terminatedAtUTC?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### LocationPoint
```typescript
interface LocationPoint {
  coordinates: [number, number];       // [longitude, latitude]
  timestamp: Date;
  accuracy?: number;                   // GPS accuracy in meters
}
```

---

## Error Responses

### Connection Errors
```typescript
// Invalid JWT token
{
  error: 'Unauthorized',
  message: 'Invalid authentication token',
  code: 'AUTH_FAILED'
}

// Insufficient permissions
{
  error: 'Forbidden',
  message: 'Insufficient permissions for construction site access',
  code: 'PERMISSION_DENIED'
}
```

### Event Errors
```typescript
// Invalid location payload
{
  escapeTarget: null,
  message: {
    text: 'escape target location not updated',
    error: 'LOCATION_UPDATE_FAILED'
  }
}

// Emergency not found
{
  targetUsers: [],
  message: {
    text: 'Emergency siren not found or inactive',
    error: 'EMERGENCY_NOT_FOUND'
  }
}
```

---

## Room Management

### Automatic Room Assignment
Users are automatically joined to construction site rooms based on their permissions:

**Room Format:** `{platform}|{tongPlaceUUID}`

**Examples:**
- `web|123e4567-e89b-12d3-a456-426614174000`
- `android|123e4567-e89b-12d3-a456-426614174000`
- `ios|123e4567-e89b-12d3-a456-426614174000`

### Platform Types
```typescript
enum ConnectPlatformEnum {
  web = 'web',
  android = 'android',
  ios = 'ios'
}
```

---

## Usage Examples

### Emergency Response Dashboard
```javascript
class EmergencyDashboard {
  constructor() {
    this.socket = io('wss://api.domain.com/messages/tong-places', {
      auth: { token: localStorage.getItem('jwt') }
    });
    
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    // Emergency activation
    this.socket.on('EmergencySiren:Activate', (data) => {
      this.displayEmergencyAlert(data.emergencySiren);
      this.loadEscapeTargets(data.emergencySiren._id);
    });

    // Worker location updates
    this.socket.on('Locations:BroadCastSingle', (data) => {
      this.updateWorkerMap(data.escapeTarget);
    });

    // Emergency resolution
    this.socket.on('EmergencySiren:DeActivate', (data) => {
      this.clearEmergencyAlert();
      this.generateIncidentReport(data.emergencySiren);
    });
  }

  loadEscapeTargets(emergencyId) {
    this.socket.emit('EscapeTargetUsers:GetList', 
      { emergencySirenId: emergencyId },
      (response) => {
        this.renderWorkerList(response.targetUsers);
      }
    );
  }
}
```

### Mobile Worker App
```javascript
class WorkerEmergencyApp {
  constructor() {
    this.isEmergencyActive = false;
    this.locationWatchId = null;
    this.currentEmergencyId = null;
    
    this.connectToEmergencySystem();
  }

  connectToEmergencySystem() {
    this.socket = io('wss://api.domain.com/messages/tong-places', {
      auth: { token: this.getAuthToken() }
    });

    // Emergency alert handler
    this.socket.on('EmergencySiren:Activate', (data) => {
      this.handleEmergencyActivation(data);
    });

    // All-clear handler
    this.socket.on('EmergencySiren:DeActivate', (data) => {
      this.handleEmergencyDeactivation(data);
    });
  }

  handleEmergencyActivation(emergencyData) {
    this.isEmergencyActive = true;
    this.currentEmergencyId = emergencyData.emergencySiren._id;
    
    // Show emergency UI
    this.showEmergencyAlert(emergencyData.emergencySiren);
    
    // Start location tracking
    this.startLocationTracking();
  }

  startLocationTracking() {
    this.locationWatchId = navigator.geolocation.watchPosition(
      (position) => {
        this.sendLocationUpdate({
          emergencySirenId: this.currentEmergencyId,
          points: [{
            coordinates: [position.coords.longitude, position.coords.latitude],
            accuracy: position.coords.accuracy
          }]
        });
      },
      (error) => console.error('Location tracking failed:', error),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  sendLocationUpdate(payload) {
    this.socket.emit('Locations:Add', payload, (ack) => {
      if (ack.escapeTarget) {
        console.log('Location updated successfully');
      } else {
        console.warn('Location update failed');
      }
    });
  }
}
```

---

## Testing & Validation

### Connection Testing
```javascript
// Test WebSocket connection
const testConnection = () => {
  const socket = io('wss://api.domain.com/messages/tong-places', {
    auth: { token: 'test-jwt-token' }
  });

  socket.on('connect', () => {
    console.log('✅ Emergency system connected');
    
    // Test location update
    socket.emit('Locations:Add', {
      emergencySirenId: 'test-emergency-id',
      points: [{ coordinates: [-74.006, 40.7128] }]
    }, (response) => {
      console.log('📍 Location update response:', response);
    });
  });

  socket.on('connect_error', (error) => {
    console.error('❌ Connection failed:', error);
  });
};
```

### Event Testing
```javascript
// Mock emergency scenario
const simulateEmergency = () => {
  const mockEmergency = {
    emergencySiren: {
      _id: 'test-emergency-123',
      tongPlaceUUID: 'test-site-456',
      tongPlaceName: 'Test Construction Site',
      initiatorName: 'Safety Coordinator',
      accidentState: 0
    },
    message: { text: 'Test emergency activation' }
  };

  // Simulate server event
  socket.emit('test-emergency', mockEmergency);
};
```

---

## Security Considerations

### Authentication
- **JWT Required**: Valid JWT token required for all connections
- **Token Refresh**: Implement automatic token refresh for long-lived connections
- **Permission Validation**: Server validates construction site access permissions

### Data Security
- **TLS Encryption**: All WebSocket communication encrypted
- **Input Validation**: Location data validated for accuracy and authenticity
- **Rate Limiting**: Location updates throttled to prevent abuse

### Emergency Security
- **Priority Access**: Emergency operations prioritized over normal traffic
- **Audit Trail**: All emergency operations logged for compliance
- **Fallback Protocols**: Alternative communication methods for system failures

This API reference provides complete documentation for integrating with the TongPlaces WebSocket Gateway system for construction site safety and emergency response coordination.