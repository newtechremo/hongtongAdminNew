# Message Gateway Component Documentation

## 📋 Component Overview

The message-gate-way component is a sophisticated WebSocket-based real-time messaging system built on NestJS with Socket.IO. It serves as the central communication hub for the HongTongAPI application, handling real-time messaging, location tracking, emergency siren management, and attendance notifications across multiple namespaces.

**Location**: `./src/handler/message-gate-way/`  
**Priority**: P2 (Supporting functionality)  
**Type**: WebSocket Gateway Module  
**Framework**: NestJS + Socket.IO  

## 🏗️ Technical Architecture

### Core Framework Integration
- **NestJS WebSocket Module**: Built on @nestjs/websockets with Socket.IO server
- **Socket.IO**: Real-time bidirectional event-based communication
- **Redis Integration**: For scaling WebSocket connections and session management
- **Throttling**: Built-in rate limiting with @nestjs/throttler
- **AsyncAPI Documentation**: Comprehensive WebSocket API documentation

### WebSocket Configuration
- **Path**: `/messages` (WEB_SOCKET_PATH_ENUM)
- **Transport**: WebSocket only (no fallback to polling)
- **CORS**: Configured for cross-origin access
- **Middleware**: Custom authentication and authorization guards

## 🔧 Component Structure

### File Organization
```
message-gate-way/
├── message-gate-way.module.ts          # Module definition
├── message-gate-way.gateway.ts         # Main WebSocket gateway
├── message-gate-way.service.ts         # Business logic service
├── constants/
│   └── index.ts                        # WebSocket constants
├── dto/
│   ├── message-base.dto.ts            # Base message structure
│   └── actions/                       # Action DTOs
│       ├── actions-base.dto.ts
│       ├── bi-directional-actions-base.dto.ts
│       ├── location-actions.dto.ts
│       ├── location-actions-payload.dto.ts
│       └── escape-target-users-payload.dto.ts
├── events/
│   ├── life-cycles/
│   │   └── message-gate-way-life-cycle.service.ts
│   ├── receive/
│   │   ├── user-location-gate-way.service.ts
│   │   └── tong-place-gate-way.service.ts
│   └── send/
│       ├── tong-place-emergency-siren-gate-way.service.ts
│       ├── tong-place-gate-way.service.ts
│       └── user-location-gate-way.service.ts
├── interface/
│   └── message-gate-way.interface.ts   # Type definitions
├── namespaces/
│   └── index.ts                        # Namespace definitions
├── paths/
│   └── index.ts                        # WebSocket paths
├── responses/
│   └── message-gate-way.response.ts    # Response types
└── utils/
    ├── helpers.ts                      # Utility functions
    └── async-api/
        ├── async-api-channel-path-generator.ts
        └── async-api-doc-generator.ts
```

## 🌐 Gateway Architecture

### 1. Root Gateway (`/messages`)
- **Purpose**: Main entry point for basic messaging
- **Authentication**: Currently set to 'none' (planned to be 'login')
- **Features**:
  - Basic message broadcasting
  - Connection/disconnection notifications
  - User socket management by UUID
  - Cross-namespace socket utilities

### 2. TongPlaces Gateway (`/tong-places`)
- **Purpose**: Workplace-specific messaging and emergency management
- **Authentication**: 'login' scope with JWT validation
- **Features**:
  - Emergency siren activation/deactivation
  - Location tracking for emergency evacuees
  - Permission-based room joining
  - Emergency target user management

### 3. Approved Attendances Gateway (`/tong-places/approved-attendances`)
- **Purpose**: Real-time communication for approved workers
- **Authentication**: 'attendance' scope (strictest - requires valid attendance)
- **Features**:
  - Location tracking for emergency situations
  - Emergency siren notifications
  - Attendance-based room management
  - Real-time escape status updates

## 🔐 Authentication & Authorization System

### Three-Tier Security Model

1. **None Scope**: No authentication required
2. **Login Scope**: JWT token validation
3. **Permission Scope**: JWT + TongPlace permission validation
4. **Attendance Scope**: JWT + Active attendance validation

### Guard Implementation
- **JWT Validation**: Token verification with user existence check
- **Permission Validation**: TongPlace access rights verification
- **Attendance Validation**: Active attendance requirement for approved workers

## 📡 Event System

### Receive Events (Client → Server)
- `messages`: Basic message handling
- `Locations:Add`: Location updates for emergency evacuees
- `EscapeTargetUsers:GetList`: Retrieve emergency target users

### Send Events (Server → Client)
- `messages`: Message broadcasting
- `connectNotify`/`disconnectNotify`: Connection status
- `EmergencySiren:Activate`/`EmergencySiren:DeActivate`: Emergency alerts
- `Locations:BroadCastSingle`: Location updates broadcasting
- `IsEscape:BroadCastSingle`: Escape status updates

## 💼 Business Logic & Integration

### Emergency Management
- **Siren Activation**: Real-time emergency alerts to all connected users
- **Location Tracking**: GPS coordinate tracking for emergency evacuees
- **Escape Status**: Real-time evacuation status updates
- **Target User Management**: Emergency response team coordination

### Room Management
- **Platform-Based Rooms**: Separate channels for different platforms (iOS, Android, Web)
- **Permission-Based Access**: Users join rooms based on their TongPlace permissions
- **Attendance-Based Filtering**: Approved workers get access to specific channels

### Message Routing
- **Broadcast**: All users in a namespace/room
- **Targeted**: Specific users by UUID
- **Room-Based**: Users in specific TongPlace rooms
- **Platform-Specific**: iOS, Android, Web separated channels

## 📊 Data Transfer Objects (DTOs)

### Core DTOs
- `MessageBaseDto`: Base message structure with transaction UUID support
- `LocationActionsPayloadDto`: GPS coordinate updates (max 100 points)
- `EscapeTargetUsersPayloadDto`: Emergency target user management
- `LocationActionsDto`: Bidirectional location action handling

### Action DTOs
- `ActionsBasDto`: Base for all WebSocket actions
- `BiDirectionalActionsBaseDto`: Client ↔ Server actions
- `UniDirectionalToServerActionsBaseDto`: Server-only actions

## 🔧 Service Layer

### Core Services
- `MessageGateWayLifeCycleService`: Authentication and connection lifecycle
- `UserLocationGateWayService`: Location tracking and emergency user management
- `TongPlaceGateWayService`: TongPlace-specific operations
- `TongPlaceEmergencySirenGateWayService`: Emergency siren management

### Key Features
- **Transaction Management**: UUID-based transaction tracking
- **Error Handling**: Comprehensive WebSocket exception handling
- **Logging**: Detailed connection and action logging
- **Validation**: Class-validator integration for all payloads

## 🔗 Dependencies

### Internal Dependencies
- `@nestjs/websockets`: WebSocket module
- `@nestjs/throttler`: Rate limiting
- `socket.io`: WebSocket implementation
- `nestjs-asyncapi`: WebSocket API documentation
- `class-validator`: DTO validation
- `class-transformer`: Data transformation

### External Integrations
- **Emergency Sirens**: Real-time emergency alert system
- **Attendances**: Work attendance validation
- **Permissions**: Role-based access control
- **TongPlaces**: Workplace management system

### Database Integration
- **MySQL**: User authentication and permission data
- **MongoDB**: Emergency siren documents and location history
- **Redis**: Session management and WebSocket scaling

## 📋 Core Implementation Details

### Connection Lifecycle
1. **Connection**: JWT validation, room assignment based on permissions
2. **Authentication**: Multi-tier validation (login/permission/attendance)
3. **Room Management**: Platform-specific room assignment
4. **Disconnection**: Cleanup of all joined rooms

### Performance Optimizations
- **Throttling**: Rate limiting (5 requests/second with 500ms block)
- **Room Efficiency**: Platform-based room segregation
- **Connection Pooling**: Efficient socket management
- **Error Recovery**: Graceful failure handling

### Scalability Features
- **Namespace Isolation**: Separate concerns across namespaces
- **Room-Based Broadcasting**: Efficient message targeting
- **Platform Separation**: Reduced message collision
- **Redis Scaling**: Horizontal scaling support

## 📚 Technical Specifications

### WebSocket Events
```typescript
// Receive Events
'messages': MessageBaseDto
'Locations:Add': LocationActionsPayloadDto
'EscapeTargetUsers:GetList': EscapeTargetUsersPayloadDto

// Send Events
'messages': MessageBaseDto
'connectNotify': ConnectionNotification
'disconnectNotify': DisconnectionNotification
'EmergencySiren:Activate': EmergencySirenActivation
'EmergencySiren:DeActivate': EmergencySirenDeactivation
'Locations:BroadCastSingle': LocationBroadcast
'IsEscape:BroadCastSingle': EscapeStatusBroadcast
```

### Configuration
- **Path**: `/messages`
- **Transport**: WebSocket only
- **Throttling**: 5 requests/second, 500ms block
- **Authentication**: Multi-tier (none/login/permission/attendance)

## 📖 API Documentation

### AsyncAPI Integration
- **Channel Path Generation**: Standardized channel naming
- **Type Safety**: Full TypeScript integration
- **Swagger Integration**: API documentation for DTOs

### Usage Examples
```typescript
// Basic message sending
gateway.server.emit('messages', messageDto);

// Emergency siren activation
gateway.server.to(tongPlaceRoom).emit('EmergencySiren:Activate', sirenData);

// Location broadcasting
gateway.server.to(approvedAttendanceRoom).emit('Locations:BroadCastSingle', locationData);
```

## 🔄 Integration Points

### System Integration
- **Attendances Module**: Real-time attendance notifications
- **Emergency Sirens Module**: Emergency alert broadcasting
- **Permissions Module**: Access control validation
- **TongPlaces Module**: Workplace-specific messaging

### External Services
- **Redis**: Session management and scaling
- **MongoDB**: Emergency and location data persistence
- **MySQL**: User authentication and permissions

## 🛠️ Reconstruction Guidelines

### Environment Setup
1. Install dependencies: `@nestjs/websockets`, `socket.io`, `nestjs-asyncapi`
2. Configure WebSocket path and CORS settings
3. Set up Redis for scaling (optional)
4. Configure throttling parameters

### Module Implementation
1. Create gateway with proper decorators
2. Implement authentication guards
3. Set up namespace routing
4. Configure room management
5. Implement event handlers

### Testing Strategy
- Unit tests for service methods
- Integration tests for WebSocket events
- End-to-end tests for complete workflows
- Performance testing for concurrent connections

---

*This documentation provides a comprehensive overview of the message-gate-way component, serving as the real-time communication backbone for the HongTongAPI system with emphasis on emergency management, location tracking, and workplace safety coordination.*