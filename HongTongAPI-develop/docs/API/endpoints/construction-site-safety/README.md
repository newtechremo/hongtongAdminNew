# Construction Site Safety & Emergency Response Documentation
## TongPlaces WebSocket Gateway System

### Overview

This directory contains comprehensive documentation for the TongPlaces WebSocket Gateway system - a mission-critical real-time infrastructure designed for construction site safety management and emergency response coordination. The system serves 625,000+ construction workers across multiple sites, providing life-safety systems, emergency response coordination, and real-time worker location tracking.

---

## Documentation Structure

### 📋 [TONGPLACES_WEBSOCKET_GATEWAY_SYSTEM.md](./TONGPLACES_WEBSOCKET_GATEWAY_SYSTEM.md)
**Enterprise-grade system documentation** covering:
- Business context and construction safety requirements
- WebSocket connection specifications and authentication
- Message handling patterns for emergency response
- Permission-based access control for construction sites
- Error handling and safety-critical communication patterns
- Integration examples for mobile apps and emergency dashboards
- Safety considerations and emergency response protocols
- Scalability for large construction sites and multi-site coordination

### ⚡ [TONGPLACES_WEBSOCKET_TECHNICAL_GUIDE.md](./TONGPLACES_WEBSOCKET_TECHNICAL_GUIDE.md)
**Developer implementation guide** featuring:
- Detailed client connection setup for web and mobile platforms
- Complete event handling implementation with code examples
- Platform-specific room management and multi-platform coordination
- Comprehensive error handling and connection resilience strategies
- Security implementation including JWT token management
- Performance optimization techniques and message throttling
- Testing frameworks and emergency scenario validation
- Monitoring, debugging, and production deployment guidelines

### 📖 [WEBSOCKET_API_REFERENCE.md](./WEBSOCKET_API_REFERENCE.md)
**Quick reference API specification** including:
- Complete WebSocket event definitions with payload schemas
- Client events (outbound): Location updates and escape target queries
- Server events (inbound): Emergency activations and location broadcasts
- Data type definitions for all emergency and location entities
- Error response patterns and status codes
- Room management and platform-specific routing
- Practical usage examples for different integration scenarios
- Security considerations and authentication requirements

---

## System Architecture

### Core Components
```
┌─────────────────────────────────────────┐
│           TongPlaces Gateway            │
│    /messages/tong-places namespace      │
├─────────────────────────────────────────┤
│  Emergency Response Management          │
│  • Emergency siren coordination         │
│  • Incident management                  │
│  • Life-safety system integration       │
├─────────────────────────────────────────┤
│  Real-time Location Tracking           │
│  • GPS-based worker positioning         │
│  • Safety zone monitoring               │
│  • Evacuation coordination              │
├─────────────────────────────────────────┤
│  Site-specific Broadcasting            │
│  • Targeted emergency communications    │
│  • Construction team coordination       │
│  • Multi-platform message delivery     │
├─────────────────────────────────────────┤
│  Permission-based Access Control       │
│  • Construction site hierarchy          │
│  • Role-based emergency permissions     │
│  • Automated room assignment            │
└─────────────────────────────────────────┘
```

### Key Features
- **Emergency Siren System**: Immediate site-wide emergency alerts with automated response protocols
- **Location Tracking**: Real-time GPS-based worker positioning for emergency coordination
- **Escape Target Management**: Coordinated evacuation tracking and safety verification
- **Permission Validation**: Role-based access control for safety-critical operations
- **Multi-platform Support**: Web, Android, and iOS client integration
- **Regulatory Compliance**: OSHA-compliant audit trails and incident reporting

---

## Quick Start Guide

### 1. Connection Setup
```javascript
import io from 'socket.io-client';

const socket = io('wss://api.domain.com/messages/tong-places', {
  auth: { token: 'your-jwt-token' },
  transports: ['websocket']
});
```

### 2. Emergency Event Handling
```javascript
// Emergency activation alert
socket.on('EmergencySiren:Activate', (data) => {
  showEmergencyAlert(data.emergencySiren);
  startLocationTracking();
});

// Location update broadcasting
socket.on('Locations:BroadCastSingle', (data) => {
  updateWorkerLocationOnMap(data.escapeTarget);
});
```

### 3. Location Reporting
```javascript
// Send worker location during emergency
socket.emit('Locations:Add', {
  emergencySirenId: emergencyId,
  points: [{
    coordinates: [longitude, latitude],
    timestamp: new Date()
  }]
});
```

---

## Integration Scenarios

### 🏗️ Construction Site Emergency Response
- **Emergency Coordinators**: Real-time emergency management dashboards
- **Safety Officers**: Worker location monitoring and evacuation coordination
- **Site Managers**: Incident response and regulatory compliance reporting

### 📱 Mobile Worker Applications
- **Emergency Alerts**: Instant emergency notifications and safety protocols
- **Location Reporting**: Automated GPS tracking during emergency situations
- **Safety Status**: Real-time evacuation status and assembly point coordination

### 💻 Emergency Management Systems
- **Incident Dashboards**: Multi-site emergency monitoring and coordination
- **Regulatory Reporting**: OSHA-compliant incident documentation and audit trails
- **Resource Coordination**: Emergency response resource allocation and management

---

## Safety & Compliance

### Regulatory Requirements
- **OSHA Compliance**: Occupational Safety and Health Administration standards
- **Emergency Response**: Standardized incident response and worker evacuation procedures
- **Audit Trail**: Complete documentation of all emergency operations and responses
- **Worker Safety**: Real-time monitoring and emergency alert systems

### Critical Safety Features
- **Zero Downtime**: 99.99% uptime requirement during emergency situations
- **Redundant Communications**: Multiple communication paths for critical alerts
- **Geographic Failover**: Distributed infrastructure for disaster resilience
- **Life-Safety Priority**: Emergency operations prioritized over all other traffic

---

## File Locations

### Core Implementation
- **Gateway**: `/src/handler/message-gate-way/tong-places.gateway.ts`
- **Emergency Service**: `/src/handler/message-gate-way/tong-place-emergency-siren.gateway.service.ts`
- **Location Service**: `/src/handler/message-gate-way/user-location-gate-way.service.ts`

### Data Models
- **Emergency Schema**: `/src/handler/emergency-sirens/schemas/emergency-siren.schema.ts`
- **Escape Target Schema**: `/src/handler/emergency-sirens/schemas/escape-target.schema.ts`

### Event Definitions
- **Outbound Events**: `/src/handler/message-gate-way/events/send/tong-places.events.ts`
- **Location Events**: `/src/handler/message-gate-way/events/receive/locations.events.ts`

### DTOs and Payloads
- **Location DTOs**: `/src/handler/message-gate-way/dto/actions/location-actions-payload.dto.ts`
- **Escape Target DTOs**: `/src/handler/message-gate-way/dto/actions/escape-target-users-payload.dto.ts`

---

## Development Guidelines

### Implementation Priorities
1. **Worker Safety First**: All features must prioritize worker safety and emergency response
2. **Real-time Requirements**: Sub-second response times for emergency operations
3. **System Reliability**: Robust error handling and connection resilience
4. **Regulatory Compliance**: OSHA and local safety regulation adherence
5. **Audit Trail**: Complete logging of all emergency operations

### Testing Requirements
- **Emergency Simulation**: Controlled emergency response testing
- **Load Testing**: High-volume emergency situation simulation  
- **Failover Testing**: System resilience during infrastructure failures
- **Accuracy Validation**: GPS precision and location data verification
- **Compliance Testing**: Regulatory audit trail validation

### Monitoring and Alerting
- **System Health**: Real-time emergency system availability monitoring
- **Performance Metrics**: Location accuracy and message delivery tracking
- **Emergency Analytics**: Response time analysis and improvement recommendations
- **Compliance Reporting**: Automated regulatory audit trail generation

---

## Support and Maintenance

### Critical System Status
This WebSocket gateway is classified as **MISSION-CRITICAL INFRASTRUCTURE** for construction site safety. Any modifications or maintenance must follow strict safety protocols and include comprehensive testing to ensure worker safety is never compromised.

### Emergency Response Team
- **Primary Contact**: Construction Safety Systems Team
- **Escalation**: Emergency Response Coordination Team
- **Regulatory**: OSHA Compliance and Audit Team

### System Dependencies
- **Authentication**: JWT-based user authentication system
- **Permission Management**: TongPlace permission profile system
- **Database**: MongoDB for emergency incident storage
- **Real-time Infrastructure**: Socket.IO WebSocket framework
- **Monitoring**: Emergency system health and performance monitoring

This documentation ensures safe and effective integration with the TongPlaces WebSocket Gateway system while maintaining the highest standards of worker safety and regulatory compliance in construction site environments.