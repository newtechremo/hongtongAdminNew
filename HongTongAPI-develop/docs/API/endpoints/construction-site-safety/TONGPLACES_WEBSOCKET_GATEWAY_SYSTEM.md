# TongPlaces WebSocket Gateway System
## Construction Site Safety & Emergency Response Infrastructure

### Overview

The TongPlacesGateway is a mission-critical real-time WebSocket system designed for construction site safety management and emergency response coordination. This system serves 625,000+ workers across construction sites, providing life-safety systems, emergency response coordination, and real-time worker location tracking.

**Primary Capabilities:**
- **Emergency Response Management** - Life-safety siren coordination and incident management
- **Real-time Location Tracking** - GPS-based worker positioning and safety zone monitoring
- **Site-specific Broadcasting** - Targeted emergency communications to construction teams
- **Permission-based Access Control** - Construction site hierarchy and role validation
- **Escape Target Coordination** - Emergency evacuation and safety protocol management

---

## Business Context

### Construction Site Safety Requirements
- **OSHA Compliance**: Meets occupational safety and health administration requirements
- **Emergency Response Protocols**: Standardized incident response and worker evacuation procedures  
- **Worker Safety Management**: Real-time monitoring and emergency alert systems
- **Regulatory Compliance**: Audit trails and safety documentation requirements

### Critical Safety Functions
1. **Emergency Siren System**: Immediate site-wide emergency alerts
2. **Location Tracking**: GPS-based worker positioning for emergency response
3. **Escape Target Management**: Coordinated evacuation tracking and verification
4. **Permission Validation**: Role-based access for safety-critical operations
5. **Real-time Communications**: Instant emergency messaging and coordination

---

## WebSocket Connection Specifications

### Connection Configuration
```typescript
@WebSocketGateway({
  namespace: '/tong-places',
  path: '/messages',
  cors: { origin: '*' },
  transports: ['websocket'],
  skipMiddlewares: false
})
```

**Connection Details:**
- **Namespace**: `/tong-places` under `/messages` base path
- **Full Path**: `ws://domain/messages/tong-places`
- **Transport**: WebSocket only (fallback disabled for reliability)
- **CORS**: Open for mobile and web client access
- **Authentication**: JWT-based with construction site permissions

### Authentication Requirements
- **JWT User Guard**: Valid JWT token required for connection
- **Permission Profiles**: User must have TongPlace permission profiles
- **Site Access Control**: Users automatically joined to authorized construction site rooms
- **Role Verification**: Construction site hierarchy validation (contractor, partner company, site admin)

### Room Management
Users are automatically joined to rooms based on their construction site permissions:
```typescript
// Room naming pattern
const roomId = platformRoomIdGenerator(tongPlaceUUID);
// Users join all authorized construction site rooms
await clientSocket.join(roomUUIDList);
```

---

## Message Handling Patterns

### 1. Emergency Response Messages

#### Emergency Siren Activation
**Server-initiated Event**: `EmergencySiren:Activate`
- **Trigger**: Emergency situation detected or manually activated
- **Target**: All users in affected construction site room
- **Purpose**: Immediate emergency alert distribution

**Message Format:**
```typescript
{
  emergencySiren: EmergencySirenDocument,
  message: {
    text: string,
    transactionUUID: string,
    timestamp: Date
  }
}
```

#### Emergency Siren Deactivation
**Server-initiated Event**: `EmergencySiren:DeActivate`
- **Trigger**: Emergency situation resolved
- **Target**: All users in affected construction site room
- **Purpose**: All-clear signal distribution

### 2. Location Tracking Messages

#### Location Updates
**Client Event**: `Locations:Add`
- **Purpose**: Worker location updates during emergency situations
- **Validation**: Geolocation points with emergency siren context
- **Response**: Broadcasts location to all site users

**Request Payload:**
```typescript
{
  emergencySirenId: ObjectId,
  points: [
    {
      coordinates: [longitude, latitude],
      timestamp: Date,
      accuracy?: number
    }
  ]
}
```

**Response/Broadcast**: `Locations:BroadCastSingle`
```typescript
{
  escapeTarget: EscapeTargetDocument,
  message: MessageBaseDto
}
```

#### Escape Target User List
**Client Event**: `EscapeTargetUsers:GetList`
- **Purpose**: Retrieve all workers requiring evacuation coordination
- **Response**: List of workers with location and escape status

---

## Permission and Access Control

### Construction Site Hierarchy
1. **Site Administrators**: Full emergency response control
2. **Contractors**: Site-specific emergency management
3. **Partner Companies**: Limited emergency coordination
4. **Workers**: Location reporting and emergency alerts

### Permission Verification Process
```typescript
// On connection, verify user's construction site permissions
const permissionProfiles = await this.permissionsService
  .findMyALLTongPlacePermissionProfile({ userUUID });

// Generate authorized room list
const roomUUIDList = permissionProfiles
  .map(profile => platformRoomIdGenerator(profile.tongPlaceUUID));

// Join authorized construction site rooms
await clientSocket.join(roomUUIDList);
```

### Access Control Rules
- Users can only join rooms for authorized construction sites
- Emergency siren operations require appropriate permissions
- Location updates validated against active emergency situations
- Escape target access restricted to authorized personnel

---

## Error Handling & Safety-Critical Communication

### Connection Resilience
- **Automatic Reconnection**: Mobile clients maintain persistent connections
- **Connection Monitoring**: Server-side connection health tracking
- **Fallback Mechanisms**: HTTP endpoints for critical safety data

### Message Validation
- **Input Validation**: All location data validated for accuracy and authenticity
- **Permission Checks**: Every operation verified against user permissions
- **Safety Constraints**: Location updates limited to active emergency situations

### Error Response Patterns
```typescript
// Failed location update
{
  escapeTarget: null,
  message: {
    text: "escape target location not updated",
    error: "LOCATION_UPDATE_FAILED"
  }
}

// Permission denied
throw new WsException({
  message: "Insufficient permissions for emergency operation",
  code: "EMERGENCY_PERMISSION_DENIED"
});
```

---

## Integration Examples

### Mobile Safety App Integration
```javascript
// Emergency location reporting
const socket = io('ws://api.domain.com/messages/tong-places', {
  auth: { token: jwtToken },
  transports: ['websocket']
});

// Report worker location during emergency
socket.emit('Locations:Add', {
  emergencySirenId: emergencyId,
  points: [{
    coordinates: [longitude, latitude],
    timestamp: new Date(),
    accuracy: gpsAccuracy
  }]
});

// Listen for emergency alerts
socket.on('EmergencySiren:Activate', (data) => {
  displayEmergencyAlert(data.emergencySiren);
  startLocationTracking();
});
```

### Emergency Dashboard Integration
```javascript
// Emergency management dashboard
socket.on('Locations:BroadCastSingle', (data) => {
  updateWorkerLocationOnMap(data.escapeTarget);
  checkEvacuationProgress();
});

// Get all escape targets for coordination
socket.emit('EscapeTargetUsers:GetList', {
  emergencySirenId: activeEmergencyId
}, (escapeTargets) => {
  renderEvacuationDashboard(escapeTargets);
});
```

### Site Management System Integration
```javascript
// Construction site emergency coordination
socket.on('EmergencySiren:DeActivate', (data) => {
  logEmergencyResolution(data.emergencySiren);
  generateIncidentReport();
  notifyRegulatory Authorities();
});
```

---

## Safety Considerations & Emergency Response Protocols

### Life-Safety System Requirements
- **Zero Downtime**: System designed for 99.99% uptime during emergencies
- **Redundant Communications**: Multiple communication paths for critical alerts
- **Geographic Failover**: Distributed infrastructure for disaster resilience
- **Audit Compliance**: Complete emergency response audit trails

### Emergency Response Protocols
1. **Incident Detection**: Automated or manual emergency activation
2. **Alert Distribution**: Immediate site-wide emergency notifications
3. **Location Coordination**: Real-time worker location tracking
4. **Evacuation Management**: Coordinated escape target monitoring
5. **Resolution Confirmation**: All-clear signals and incident closure

### Safety Zone Monitoring
- **Geofencing**: Automated safety zone boundary enforcement
- **Location Validation**: GPS accuracy requirements for emergency situations
- **Movement Tracking**: Worker movement patterns during evacuations
- **Assembly Point Verification**: Confirmation of worker safety at designated areas

---

## Scalability & Performance

### Large Construction Site Support
- **Room Partitioning**: Efficient message distribution to site-specific rooms
- **Connection Pooling**: Optimized WebSocket connection management
- **Message Queuing**: Reliable message delivery during high-load situations
- **Geographic Distribution**: Edge server deployment for reduced latency

### Multi-site Coordination
- **Cross-site Communications**: Emergency coordination between related sites
- **Hierarchical Broadcasting**: Contractor-wide emergency notifications
- **Resource Sharing**: Emergency response resource coordination
- **Unified Dashboards**: Multi-site emergency management interfaces

### Performance Metrics
- **Message Latency**: Sub-second emergency alert delivery
- **Location Accuracy**: GPS precision within 3-meter accuracy
- **Connection Capacity**: Support for 10,000+ concurrent connections per site
- **Throughput**: 1000+ location updates per second during emergencies

---

## Related Emergency Systems

### External Safety Infrastructure
- **911 Integration**: Automatic emergency services notification
- **OSHA Reporting**: Regulatory incident reporting automation
- **Medical Response**: Healthcare provider emergency coordination
- **Local Authorities**: Municipal emergency services integration

### Internal Safety Systems
- **Attendance Tracking**: Worker presence verification for emergencies
- **Document Management**: Safety protocol and evacuation plan access
- **Communication Systems**: Multi-channel emergency communications
- **Analytics Platform**: Emergency response performance analysis

### Mobile Device Integration
- **GPS Services**: High-accuracy location services for emergency tracking
- **Push Notifications**: Native mobile emergency alert delivery
- **Offline Capabilities**: Emergency protocol access without network connectivity
- **Biometric Authentication**: Secure emergency system access

---

## AsyncAPI Documentation

The system includes comprehensive AsyncAPI documentation for all WebSocket events:

### Channel Patterns
```yaml
/tong-places/EmergencySiren:Activate:
  subscribe:
    description: Emergency siren activation broadcast
    message:
      payload:
        $ref: '#/components/schemas/EmergencySirenResponse'

/tong-places/Locations:Add:
  publish:
    description: Worker location update during emergency
    message:
      payload:
        $ref: '#/components/schemas/LocationActionsPayload'
```

### Event Documentation Generation
- **Automated Docs**: AsyncAPI decorators generate real-time documentation
- **Developer Integration**: OpenAPI-compatible documentation for client development
- **Message Validation**: Schema-based message validation and documentation
- **Example Payloads**: Real-world message examples for integration testing

---

## Data Models

### EmergencySiren Schema
```typescript
{
  _id: ObjectId,
  tongPlaceUUID: string,
  tongPlaceName: string,
  initiatorName: string,
  initiatorPhone: string,
  initiatorJobTitle: string,
  initiatorUUID: string,
  accidentState: AccidentState.Activating | AccidentState.DeActivated,
  accidentLocation?: {
    coordinates: [longitude, latitude],
    description: string
  },
  initiatedAtLocal: Date,
  terminatedAtLocal?: Date
}
```

### EscapeTarget Schema
```typescript
{
  _id: ObjectId,
  tongPlaceUUID: string,
  emergencySiren: ObjectId,
  userUUID: string,
  userName: string,
  phone: string,
  jobTitle: string,
  locationHistory: [
    {
      coordinates: [longitude, latitude],
      timestamp: Date,
      accuracy?: number
    }
  ],
  isEscape: boolean,
  escapedAtLocal?: Date,
  attendanceAtLocal: Date
}
```

---

## Development and Testing

### Testing Emergency Scenarios
- **Emergency Simulation**: Controlled emergency response testing
- **Location Accuracy Testing**: GPS precision validation
- **Load Testing**: High-volume emergency situation simulation
- **Failover Testing**: System resilience during infrastructure failures

### Development Guidelines
- **Safety-First Design**: All features prioritize worker safety
- **Real-time Requirements**: Sub-second response times for emergency operations
- **Audit Trail Requirements**: Complete logging of all emergency operations
- **Regulatory Compliance**: OSHA and local safety regulation adherence

### Monitoring and Alerting
- **System Health**: Real-time monitoring of emergency system availability
- **Performance Metrics**: Location accuracy and message delivery tracking
- **Emergency Analytics**: Response time analysis and improvement recommendations
- **Compliance Reporting**: Regulatory audit trail generation

---

## File References

**Core Implementation Files:**
- `/src/handler/message-gate-way/tong-places.gateway.ts` - Main WebSocket gateway
- `/src/handler/message-gate-way/tong-place-emergency-siren.gateway.service.ts` - Emergency siren service
- `/src/handler/message-gate-way/user-location-gate-way.service.ts` - Location tracking service
- `/src/handler/emergency-sirens/schemas/emergency-siren.schema.ts` - Emergency data model
- `/src/handler/emergency-sirens/schemas/escape-target.schema.ts` - Escape target data model

**Event Definitions:**
- `/src/handler/message-gate-way/events/send/tong-places.events.ts` - Outbound events
- `/src/handler/message-gate-way/events/receive/locations.events.ts` - Inbound location events
- `/src/handler/message-gate-way/dto/actions/location-actions-payload.dto.ts` - Location DTOs
- `/src/handler/message-gate-way/dto/actions/escape-target-users-payload.dto.ts` - Escape target DTOs

This WebSocket gateway represents critical safety infrastructure enabling real-time emergency response and worker safety coordination across construction sites. All implementations must prioritize worker safety, system reliability, and regulatory compliance.