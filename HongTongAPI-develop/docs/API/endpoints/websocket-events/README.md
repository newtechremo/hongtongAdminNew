# WebSocket Events Domain

## Overview

The WebSocket events domain manages real-time communication features, including live messaging, emergency notifications, attendance approvals, and interactive user experiences across the platform.

## WebSocket Architecture

### Core Gateway System
- **Root Gateway**: Primary WebSocket connection handler at `/messages`
- **Event-based Communication**: Pub/Sub pattern for real-time updates
- **Redis Adapter**: Scalable multi-instance WebSocket support
- **Throttling**: Rate limiting for connection and message handling

### Gateway Components

#### 1. Root Gateway (`/messages`)
- **Location**: `src/handler/message-gate-way/root.gateway.ts`
- **Purpose**: Main WebSocket entry point for messaging
- **Features**:
  - Message broadcasting to all connected clients
  - Connection lifecycle management
  - User authentication integration
  - Room and namespace management

#### 2. Emergency Siren Gateway
- **Purpose**: Real-time emergency notifications and evacuation management
- **Features**:
  - Emergency alert broadcasting
  - Evacuation status tracking
  - Target user notifications
  - Location-based emergency communication

#### 3. TongPlace Attendance Gateway
- **Purpose**: Live attendance approval workflows
- **Features**:
  - Real-time attendance status updates
  - Manager approval notifications
  - Work schedule coordination
  - Time tracking synchronization

## Event Categories

### Messaging Events
- **Message Broadcasting**: Real-time chat and communication
- **Connection Management**: Client connect/disconnect handling
- **User Presence**: Online/offline status tracking
- **Room Management**: Group communication channels

### Emergency Events  
- **Siren Activation**: Emergency alert distribution
- **Evacuation Tracking**: Real-time evacuation status
- **Safety Notifications**: Critical safety communications
- **Response Coordination**: Emergency response management

### Attendance Events
- **Approval Workflows**: Live attendance approval process
- **Status Updates**: Real-time work status changes
- **Manager Notifications**: Supervisor alert system
- **Schedule Synchronization**: Live schedule updates

## WebSocket Features

### Authentication & Security
- **JWT Integration**: Token-based WebSocket authentication
- **User Context**: Decoded user information in socket context
- **Permission Validation**: Role-based event access control
- **Throttling Protection**: Rate limiting for abuse prevention

### Scalability & Reliability
- **Redis Adapter**: Multi-instance WebSocket synchronization
- **Room Management**: Efficient user grouping and targeting
- **Connection Pooling**: Optimized connection handling
- **Error Recovery**: Automatic reconnection and error handling

### Event Documentation
- **AsyncAPI Integration**: Automated WebSocket API documentation
- **Event Specifications**: Standardized message formats
- **Channel Management**: Organized event routing
- **Payload Validation**: Type-safe message handling

## Integration Points

### FCM Integration
- **Push Notifications**: Fallback for offline users
- **Device Registration**: Multi-device support
- **Notification Targeting**: User and group targeting

### Background Jobs
- **Event Processing**: Asynchronous event handling
- **Notification Queues**: Reliable message delivery
- **Batch Operations**: Bulk event processing

### Database Synchronization
- **Real-time Updates**: Live data synchronization
- **Event Persistence**: Message and state storage
- **Audit Trails**: Event logging and tracking

## Technical Implementation

### Connection Management
- **Socket Lifecycle**: Connect, authenticate, join rooms, disconnect
- **User Mapping**: UUID-based user identification
- **Multi-device Support**: Multiple connections per user
- **Resource Cleanup**: Automatic connection cleanup

### Message Routing
- **Event Types**: Categorized message routing
- **Target Selection**: User, room, and broadcast targeting  
- **Message Queuing**: Reliable delivery mechanisms
- **Error Handling**: Failed delivery management

## Future Enhancements

Areas for expansion include:
- **Voice/Video Integration**: Real-time media communication
- **File Sharing**: Live document collaboration
- **Screen Sharing**: Remote assistance capabilities
- **Advanced Presence**: Rich status and activity tracking

## Related Documentation

Individual WebSocket endpoints and event specifications will be documented here as the real-time features are formalized and exposed to client applications.