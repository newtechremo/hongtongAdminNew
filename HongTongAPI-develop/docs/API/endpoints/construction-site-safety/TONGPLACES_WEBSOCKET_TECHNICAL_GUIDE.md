# TongPlaces WebSocket Technical Implementation Guide
## Developer Reference for Construction Site Safety System

### Overview

This technical guide provides detailed implementation instructions for developers integrating with the TongPlaces WebSocket Gateway system. This is a life-safety critical system requiring precise implementation to ensure worker safety and regulatory compliance.

---

## Connection Implementation

### Client Connection Setup

#### JavaScript/Web Client
```javascript
import io from 'socket.io-client';

// Connect to TongPlaces namespace
const socket = io('wss://api.domain.com/messages/tong-places', {
  auth: {
    token: 'your-jwt-token'
  },
  transports: ['websocket'],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
  timeout: 20000
});

// Connection event handlers
socket.on('connect', () => {
  console.log('Connected to TongPlaces emergency system');
  // User automatically joined to authorized construction site rooms
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected from emergency system:', reason);
  // Implement fallback emergency communication
});

socket.on('connect_error', (error) => {
  console.error('Emergency system connection failed:', error);
  // Critical: Implement alternative emergency alert mechanism
});
```

#### React Native/Mobile Client
```javascript
import io from 'socket.io-client';

class EmergencyWebSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(jwtToken) {
    this.socket = io('wss://api.domain.com/messages/tong-places', {
      auth: { token: jwtToken },
      transports: ['websocket'],
      forceNew: true,
      reconnection: true
    });

    this.setupEventListeners();
    this.setupLocationTracking();
  }

  setupEventListeners() {
    // Emergency siren activation
    this.socket.on('EmergencySiren:Activate', (data) => {
      this.handleEmergencyActivation(data);
    });

    // Emergency resolution
    this.socket.on('EmergencySiren:DeActivate', (data) => {
      this.handleEmergencyDeactivation(data);
    });

    // Location broadcasts
    this.socket.on('Locations:BroadCastSingle', (data) => {
      this.updateWorkerLocation(data);
    });
  }

  // Critical: Emergency alert handling
  handleEmergencyActivation(emergencyData) {
    // Show emergency alert UI
    Alert.alert(
      'EMERGENCY ALERT',
      `Emergency activated at ${emergencyData.emergencySiren.tongPlaceName}`,
      [{ text: 'OK', onPress: () => this.startEmergencyMode() }]
    );

    // Start location tracking
    this.startLocationTracking();
    
    // Notification to OS
    this.showEmergencyNotification(emergencyData);
  }
}
```

---

## Event Handling Implementation

### 1. Location Tracking Events

#### Sending Location Updates
```javascript
// Send worker location during emergency
const sendLocationUpdate = (emergencySirenId, gpsCoordinates) => {
  const locationPayload = {
    emergencySirenId: emergencySirenId,
    points: [
      {
        coordinates: [gpsCoordinates.longitude, gpsCoordinates.latitude],
        timestamp: new Date(),
        accuracy: gpsCoordinates.accuracy
      }
    ]
  };

  socket.emit('Locations:Add', locationPayload, (ackResponse) => {
    if (ackResponse.escapeTarget) {
      console.log('Location updated successfully');
      updateLocalEscapeStatus(ackResponse.escapeTarget);
    } else {
      console.warn('Location update failed:', ackResponse.message);
      // Retry mechanism or fallback reporting
    }
  });
};

// GPS location tracking during emergencies
const startLocationTracking = () => {
  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      const coords = {
        longitude: position.coords.longitude,
        latitude: position.coords.latitude,
        accuracy: position.coords.accuracy
      };
      
      // Send location updates every 30 seconds during emergency
      if (isEmergencyActive) {
        sendLocationUpdate(currentEmergencyId, coords);
      }
    },
    (error) => {
      console.error('GPS tracking failed:', error);
      // Critical: Implement manual location reporting fallback
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 30000
    }
  );

  return watchId;
};
```

#### Receiving Location Broadcasts
```javascript
// Handle location updates from other workers
socket.on('Locations:BroadCastSingle', (locationData) => {
  const escapeTarget = locationData.escapeTarget;
  
  // Update worker location on emergency dashboard
  updateWorkerLocationOnMap({
    userUUID: escapeTarget.userUUID,
    userName: escapeTarget.userName,
    lastKnownLocation: escapeTarget.locationHistory[escapeTarget.locationHistory.length - 1],
    isEscape: escapeTarget.isEscape,
    lastUpdated: new Date()
  });

  // Check if all workers are accounted for
  checkEvacuationStatus();
});
```

### 2. Emergency Management Events

#### Emergency Activation Handling
```javascript
socket.on('EmergencySiren:Activate', (emergencyData) => {
  const emergency = emergencyData.emergencySiren;
  
  // Store emergency context
  currentEmergencyId = emergency._id;
  isEmergencyActive = true;
  
  // UI Updates
  showEmergencyAlert({
    title: 'EMERGENCY ACTIVATION',
    message: `Emergency at ${emergency.tongPlaceName}`,
    type: 'critical',
    persistent: true
  });

  // Start emergency procedures
  activateEmergencyMode();
  startLocationTracking();
  
  // Log for audit trail
  logEmergencyEvent('ACTIVATION', emergency);
});

socket.on('EmergencySiren:DeActivate', (emergencyData) => {
  const emergency = emergencyData.emergencySiren;
  
  // Clear emergency state
  isEmergencyActive = false;
  currentEmergencyId = null;
  
  // Stop location tracking
  stopLocationTracking();
  
  // UI Updates
  showEmergencyResolution({
    title: 'EMERGENCY RESOLVED',
    message: `All clear at ${emergency.tongPlaceName}`,
    type: 'success'
  });

  // Log resolution
  logEmergencyEvent('DEACTIVATION', emergency);
});
```

### 3. Escape Target Management

#### Retrieving Escape Target List
```javascript
const getEscapeTargetUsers = (emergencySirenId) => {
  const payload = {
    emergencySirenId: emergencySirenId
  };

  socket.emit('EscapeTargetUsers:GetList', payload, (response) => {
    if (response.targetUsers && response.targetUsers.length > 0) {
      renderEscapeTargetDashboard(response.targetUsers);
      setupLocationMonitoring(response.targetUsers);
    } else {
      showMessage('No escape targets found for this emergency');
    }
  });
};

// Emergency dashboard implementation
const renderEscapeTargetDashboard = (targetUsers) => {
  const dashboard = {
    totalTargets: targetUsers.length,
    escaped: targetUsers.filter(user => user.isEscape).length,
    unaccounted: targetUsers.filter(user => !user.isEscape && 
      !hasRecentLocation(user.locationHistory)).length,
    tracking: targetUsers.filter(user => !user.isEscape && 
      hasRecentLocation(user.locationHistory)).length
  };

  updateEmergencyDashboard(dashboard);
  
  // Setup real-time tracking for each worker
  targetUsers.forEach(user => {
    setupWorkerTracking(user);
  });
};
```

---

## Platform-Specific Room Management

### Room ID Generation
The system uses platform-specific room IDs to support multi-platform emergency coordination:

```javascript
// Room ID format: {platform}|{tongPlaceUUID}
// Examples:
// "web|123e4567-e89b-12d3-a456-426614174000"
// "android|123e4567-e89b-12d3-a456-426614174000"  
// "ios|123e4567-e89b-12d3-a456-426614174000"

const ConnectPlatformEnum = {
  web: 'web',
  android: 'android',
  ios: 'ios'
};

// Server automatically assigns users to platform-specific rooms
// based on their construction site permissions
```

### Multi-Platform Coordination
```javascript
// Emergency coordinators can monitor all platforms
const monitorAllPlatforms = (tongPlaceUUID) => {
  const platformRooms = Object.values(ConnectPlatformEnum).map(
    platform => `${platform}|${tongPlaceUUID}`
  );
  
  // Join all platform rooms for comprehensive monitoring
  platformRooms.forEach(room => {
    socket.emit('join-room', room);
  });
};
```

---

## Error Handling & Resilience

### Connection Resilience
```javascript
class EmergencyConnectionManager {
  constructor() {
    this.maxRetries = 5;
    this.retryDelay = 1000;
    this.currentRetries = 0;
    this.isEmergencyActive = false;
  }

  connect() {
    this.socket = io('wss://api.domain.com/messages/tong-places', {
      auth: { token: this.getJWTToken() },
      transports: ['websocket']
    });

    this.socket.on('disconnect', (reason) => {
      if (this.isEmergencyActive) {
        // During emergency, aggressive reconnection
        this.handleEmergencyDisconnection(reason);
      } else {
        // Normal reconnection logic
        this.handleNormalDisconnection(reason);
      }
    });
  }

  handleEmergencyDisconnection(reason) {
    console.error('CRITICAL: Emergency system disconnected:', reason);
    
    // Immediate reconnection attempt during emergency
    setTimeout(() => {
      if (this.currentRetries < this.maxRetries) {
        console.log('Attempting emergency reconnection...');
        this.connect();
        this.currentRetries++;
      } else {
        // Activate fallback emergency protocols
        this.activateFallbackEmergencyMode();
      }
    }, 500); // Faster retry during emergency
  }

  activateFallbackEmergencyMode() {
    // Critical: Implement alternative emergency communication
    console.error('CRITICAL: Emergency system connection failed. Activating fallback.');
    
    // Options:
    // 1. HTTP polling for emergency status
    // 2. Local emergency protocols
    // 3. Direct emergency service contact
    // 4. Satellite communication backup
    
    this.startHttpEmergencyPolling();
    this.notifyEmergencyServices();
  }

  startHttpEmergencyPolling() {
    const pollInterval = setInterval(() => {
      fetch('/api/emergency-sirens/status', {
        headers: { Authorization: `Bearer ${this.getJWTToken()}` }
      })
      .then(response => response.json())
      .then(data => {
        if (data.emergencyActive) {
          this.handleEmergencyStatusUpdate(data);
        } else {
          clearInterval(pollInterval);
        }
      })
      .catch(error => {
        console.error('Emergency polling failed:', error);
      });
    }, 5000); // Poll every 5 seconds during emergency
  }
}
```

### Message Validation
```javascript
const validateLocationPayload = (payload) => {
  const errors = [];

  // Validate emergency siren ID
  if (!payload.emergencySirenId) {
    errors.push('Emergency siren ID is required');
  }

  // Validate points array
  if (!payload.points || !Array.isArray(payload.points)) {
    errors.push('Location points array is required');
  } else {
    payload.points.forEach((point, index) => {
      if (!point.coordinates || point.coordinates.length !== 2) {
        errors.push(`Invalid coordinates at point ${index}`);
      }
      
      const [longitude, latitude] = point.coordinates;
      if (longitude < -180 || longitude > 180) {
        errors.push(`Invalid longitude at point ${index}: ${longitude}`);
      }
      if (latitude < -90 || latitude > 90) {
        errors.push(`Invalid latitude at point ${index}: ${latitude}`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Use validation before sending location updates
const sendValidatedLocationUpdate = (payload) => {
  const validation = validateLocationPayload(payload);
  
  if (!validation.isValid) {
    console.error('Location payload validation failed:', validation.errors);
    return;
  }

  socket.emit('Locations:Add', payload);
};
```

---

## Security Implementation

### JWT Token Management
```javascript
class EmergencyAuthService {
  constructor() {
    this.token = null;
    this.tokenExpiry = null;
  }

  async getValidToken() {
    if (this.isTokenExpired()) {
      await this.refreshToken();
    }
    return this.token;
  }

  isTokenExpired() {
    return !this.token || !this.tokenExpiry || Date.now() >= this.tokenExpiry;
  }

  async refreshToken() {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.getRefreshToken() })
      });

      const data = await response.json();
      this.token = data.accessToken;
      this.tokenExpiry = Date.now() + (data.expiresIn * 1000);
      
      // Reconnect with new token
      this.reconnectWithNewToken();
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Handle authentication failure during emergency
    }
  }
}
```

### Permission Validation
```javascript
const validateEmergencyPermissions = (userPermissions, requiredAction) => {
  const emergencyPermissions = {
    'LOCATION_REPORTING': ['worker', 'contractor', 'admin'],
    'EMERGENCY_ACTIVATION': ['admin', 'safety_coordinator'],
    'ESCAPE_TARGET_ACCESS': ['admin', 'safety_coordinator', 'emergency_responder'],
    'LOCATION_MONITORING': ['admin', 'safety_coordinator', 'emergency_responder']
  };

  const requiredRoles = emergencyPermissions[requiredAction];
  return userPermissions.some(permission => requiredRoles.includes(permission.role));
};
```

---

## Performance Optimization

### Message Throttling
```javascript
class LocationUpdateThrottler {
  constructor() {
    this.lastUpdate = 0;
    this.minInterval = 5000; // Minimum 5 seconds between updates
    this.emergencyMinInterval = 2000; // 2 seconds during active emergency
  }

  shouldSendUpdate(isEmergencyActive) {
    const now = Date.now();
    const minInterval = isEmergencyActive ? this.emergencyMinInterval : this.minInterval;
    
    if (now - this.lastUpdate >= minInterval) {
      this.lastUpdate = now;
      return true;
    }
    return false;
  }
}

const locationThrottler = new LocationUpdateThrottler();

// Throttled location updates
const sendThrottledLocationUpdate = (payload) => {
  if (locationThrottler.shouldSendUpdate(isEmergencyActive)) {
    socket.emit('Locations:Add', payload);
  }
};
```

### Connection Pool Management
```javascript
class EmergencyConnectionPool {
  constructor() {
    this.connections = new Map();
    this.maxConnections = 3;
  }

  getConnection(tongPlaceUUID) {
    if (!this.connections.has(tongPlaceUUID)) {
      if (this.connections.size >= this.maxConnections) {
        // Remove oldest connection
        const firstKey = this.connections.keys().next().value;
        this.connections.get(firstKey).disconnect();
        this.connections.delete(firstKey);
      }

      const connection = this.createConnection(tongPlaceUUID);
      this.connections.set(tongPlaceUUID, connection);
    }

    return this.connections.get(tongPlaceUUID);
  }
}
```

---

## Testing & Validation

### Emergency Scenario Testing
```javascript
describe('Emergency WebSocket System', () => {
  let socket;
  let mockEmergencyData;

  beforeEach(() => {
    socket = io('ws://localhost:3000/messages/tong-places', {
      auth: { token: 'test-jwt-token' }
    });

    mockEmergencyData = {
      emergencySiren: {
        _id: 'emergency-id',
        tongPlaceUUID: 'test-site-uuid',
        tongPlaceName: 'Test Construction Site',
        accidentState: 0,
        initiatorName: 'Test Safety Coordinator'
      },
      message: {
        text: 'Emergency test activation',
        transactionUUID: 'test-transaction-uuid'
      }
    };
  });

  test('should handle emergency activation', (done) => {
    socket.on('EmergencySiren:Activate', (data) => {
      expect(data.emergencySiren._id).toBe('emergency-id');
      expect(data.emergencySiren.tongPlaceName).toBe('Test Construction Site');
      done();
    });

    // Simulate emergency activation from server
    socket.emit('test-emergency-activation', mockEmergencyData);
  });

  test('should send location updates during emergency', (done) => {
    const locationPayload = {
      emergencySirenId: 'emergency-id',
      points: [
        {
          coordinates: [-74.006, 40.7128],
          timestamp: new Date()
        }
      ]
    };

    socket.emit('Locations:Add', locationPayload, (ackResponse) => {
      expect(ackResponse.escapeTarget).toBeDefined();
      done();
    });
  });

  test('should handle connection failures during emergency', (done) => {
    let reconnectAttempts = 0;
    
    socket.on('disconnect', () => {
      reconnectAttempts++;
      if (reconnectAttempts === 1) {
        // Simulate reconnection
        socket.connect();
      }
    });

    socket.on('connect', () => {
      if (reconnectAttempts > 0) {
        expect(reconnectAttempts).toBe(1);
        done();
      }
    });

    // Simulate connection loss
    socket.disconnect();
  });
});
```

---

## Monitoring & Debugging

### Connection Status Monitoring
```javascript
class EmergencyConnectionMonitor {
  constructor() {
    this.metrics = {
      connectionAttempts: 0,
      successfulConnections: 0,
      disconnections: 0,
      messagesSent: 0,
      messagesReceived: 0,
      errors: []
    };
  }

  trackConnection(event, data) {
    switch (event) {
      case 'connect':
        this.metrics.successfulConnections++;
        console.log('[EMERGENCY] Connected successfully');
        break;
      case 'disconnect':
        this.metrics.disconnections++;
        console.warn('[EMERGENCY] Disconnected:', data);
        break;
      case 'error':
        this.metrics.errors.push({ timestamp: Date.now(), error: data });
        console.error('[EMERGENCY] Error:', data);
        break;
    }
    
    this.sendMetrics();
  }

  sendMetrics() {
    // Send metrics to monitoring service
    fetch('/api/monitoring/websocket-metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(this.metrics)
    });
  }
}
```

### Debug Logging
```javascript
const logger = {
  emergency: (message, data) => {
    console.log(`[EMERGENCY] ${new Date().toISOString()}: ${message}`, data);
    // Send to emergency logging service
  },
  location: (message, data) => {
    console.log(`[LOCATION] ${new Date().toISOString()}: ${message}`, data);
  },
  connection: (message, data) => {
    console.log(`[CONNECTION] ${new Date().toISOString()}: ${message}`, data);
  }
};

// Usage throughout the application
logger.emergency('Emergency siren activated', emergencyData);
logger.location('Location update sent', locationPayload);
logger.connection('WebSocket connected', connectionInfo);
```

---

## Integration Checklist

### Pre-deployment Validation
- [ ] JWT authentication properly configured
- [ ] Emergency event handlers implemented
- [ ] Location tracking accuracy validated
- [ ] Connection resilience tested
- [ ] Error handling implemented
- [ ] Platform-specific room management configured
- [ ] Security validations in place
- [ ] Performance optimization applied
- [ ] Monitoring and logging configured
- [ ] Emergency scenario testing completed

### Critical Implementation Points
1. **Never ignore emergency events** - Always implement handlers for all emergency-related events
2. **Implement fallback mechanisms** - System must function even with WebSocket failures
3. **Validate all location data** - GPS coordinates must be accurate and authentic
4. **Maintain connection during emergencies** - Implement aggressive reconnection during active emergencies
5. **Log all emergency operations** - Complete audit trail required for regulatory compliance

### Production Deployment
1. Test emergency scenarios in staging environment
2. Validate GPS accuracy in actual construction sites
3. Perform load testing with expected worker counts
4. Configure monitoring and alerting systems
5. Train emergency response teams on system usage
6. Establish fallback communication protocols
7. Document incident response procedures

This technical implementation guide ensures proper integration with the TongPlaces WebSocket Gateway system while maintaining the critical safety requirements necessary for construction site emergency response.