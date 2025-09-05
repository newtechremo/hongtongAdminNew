# Message Gateway Events Component

## Overview

The `events` component is the central event management system for the message gateway, providing a comprehensive framework for WebSocket event definitions and lifecycle management. This component orchestrates both incoming and outgoing events, ensuring consistent real-time communication across the HongTong platform.

## Component Information

- **Path**: `./src/handler/message-gate-way/events/`
- **Type**: Event Management System
- **Priority**: P2 (Supporting functionality)
- **Architecture Layer**: Communication Layer

## Purpose

This component serves as the backbone for real-time communication in the HongTong system, providing:
- Standardized event definitions for WebSocket communication
- Lifecycle management for WebSocket connections
- Event routing and distribution mechanisms
- Type-safe event handling across the application

## System Architecture

### Directory Structure
```
events/
├── life-cycles/           # Connection lifecycle events
│   └── life-cycles.events.ts
├── receive/              # Client-to-server event definitions
│   ├── locations.events.ts
│   └── messages.events.ts
└── send/                 # Server-to-client event definitions
    ├── locations.events.ts
    ├── messages.events.ts
    └── tong-places.events.ts
```

### Component Hierarchy
```
Message Gateway Events
├── Life Cycles Management
│   ├── Connection handling
│   └── Disconnection handling
├── Receive Events (Client → Server)
│   ├── Location events
│   └── Message events
└── Send Events (Server → Client)
    ├── Location events
    ├── Message events
    └── TongPlace events
```

## Technical Architecture

### Event Management Pattern
The component implements a three-tier event management system:

1. **Lifecycle Events**: Core connection/disconnection handling
2. **Receive Events**: Handling incoming client requests
3. **Send Events**: Broadcasting server responses and notifications

### Type Safety System
```typescript
// All event definitions use const assertion for type safety
export const EventCategory = {
  'Domain:Action': 'Domain:Action',
  eventName: 'eventName',
} as const;

// Enables type inference and compile-time validation
type EventKeys = keyof typeof EventCategory;
```

### Event Routing Architecture
- **Centralized definitions**: All events defined in constant objects
- **Domain-based organization**: Events grouped by business domain
- **Consistent naming**: Standardized naming patterns across all events
- **Bidirectional communication**: Separate definitions for send/receive

## Core Components

### 1. Lifecycle Events (`life-cycles/`)
**Purpose**: Manages WebSocket connection lifecycle
```typescript
export const LifeCyclesEvents = {
  connectNotify: 'connectNotify',
  disconnectNotify: 'disconnectNotify',
};
```

**Key Features:**
- Connection establishment notifications
- Graceful disconnection handling
- Cross-server connection tracking
- Session management support

### 2. Receive Events (`receive/`)
**Purpose**: Defines events that clients can send to the server

#### Location Events
- `Locations:Add` - Add new location data
- `Locations:Get` - Request location information
- `LatestLocations:Get` - Get most recent locations
- `EscapeTargetUsers:GetList` - Emergency escape user list

#### Message Events
- `messages` - General messaging
- `connectNotify` - Connection notifications
- `disconnectNotify` - Disconnection notifications

### 3. Send Events (`send/`)
**Purpose**: Defines events that the server can emit to clients

#### Location Events
- `Locations:Add` - Broadcast location additions
- `getLocations` - Send location data
- `getLatestLocations` - Send latest location updates
- `Locations:BroadCastSingle` - Targeted location updates

#### Message Events
- `messages` - General message broadcasting
- `approvedAttendance` - Attendance approval notifications
- `rejectedAttendance` - Attendance rejection notifications
- `canceledAttendance` - Attendance cancellation notifications
- `EmergencySiren:Activate` - Emergency siren activation
- `EmergencySiren:DeActivate` - Emergency siren deactivation
- `IsEscape:BroadCastSingle` - Individual escape notifications

## Business Logic Integration

### Safety and Emergency Management
The event system is tightly integrated with HongTong's safety features:
- **Emergency Sirens**: Real-time activation/deactivation across all connected clients
- **Location Tracking**: Continuous monitoring for safety compliance
- **Escape Procedures**: Targeted messaging for emergency evacuations

### Attendance Management
- **Real-time Approval**: Instant notifications for attendance status changes
- **Workflow Integration**: Events trigger business process updates
- **Status Broadcasting**: Multi-client synchronization of attendance states

### Real-time Communication
- **Bidirectional Messaging**: Support for both client-initiated and server-initiated communication
- **Targeted Broadcasting**: Selective message delivery to specific clients
- **Group Communication**: Room-based messaging for team coordination

## Dependencies

### Internal Dependencies
- **Message Gateway Service**: Main WebSocket service implementation
- **WebSocket Adapters**: Redis-based scaling and cross-server communication
- **Authentication Guards**: Security layer for event access control

### External Dependencies
- **Socket.IO**: WebSocket communication framework
- **Redis**: Cross-server event distribution
- **NestJS WebSocket**: Framework integration

### Type Dependencies
- **TypeScript**: Strong typing for event definitions
- **Const Assertions**: Compile-time type safety
- **Literal Types**: Precise event name validation

## Integration Points

### WebSocket Gateway Integration
```typescript
// Server-side event handling
@SubscribeMessage(ReceiveLocationsEvents['Locations:Add'])
async handleAddLocation(
  @MessageBody() data: LocationData,
  @ConnectedSocket() client: Socket
) {
  // Process location addition
  const result = await this.locationService.addLocation(data);
  
  // Broadcast to all clients
  this.server.emit(SendLocationsEvents['Locations:Add'], result);
}
```

### Service Layer Integration
```typescript
// Business logic triggering events
async approveAttendance(attendanceId: string) {
  const attendance = await this.attendanceService.approve(attendanceId);
  
  // Emit approval notification
  this.messageGateway.emit(
    SendMessagesEvents.approvedAttendance,
    attendance
  );
}
```

### Redis Adapter Integration
- **Cross-server events**: Events propagate across multiple server instances
- **Scalable messaging**: Supports horizontal scaling of WebSocket connections
- **Session persistence**: Maintains connection state across server restarts

## Performance Considerations

### Event Routing Optimization
- **Constant-time lookups**: Event names resolved at compile time
- **Minimal runtime overhead**: No dynamic event name generation
- **Efficient distribution**: Optimized Redis adapter configuration

### Memory Management
- **Lightweight constants**: Minimal memory footprint for event definitions
- **No state storage**: Event definitions are stateless
- **Garbage collection friendly**: No cyclic references or memory leaks

### Scalability Features
- **Horizontal scaling**: Redis adapter enables multi-server deployment
- **Connection pooling**: Efficient connection management
- **Load balancing**: Even distribution of WebSocket connections

## Security Considerations

### Event Validation
- **Type safety**: Compile-time validation prevents invalid events
- **Constant validation**: Only predefined events are accepted
- **Input sanitization**: All event data is validated before processing

### Access Control
- **Authentication required**: All events require valid JWT tokens
- **Role-based authorization**: Events respect user permissions
- **Resource-level security**: Access control for specific domains

### Emergency Event Security
- **Priority handling**: Emergency events bypass normal throttling
- **Audit logging**: All emergency events are logged
- **Failover mechanisms**: Redundant delivery for critical events

## Error Handling

### Event Processing Errors
```typescript
// Graceful error handling pattern
try {
  await this.processEvent(eventData);
} catch (error) {
  this.logger.error(`Event processing failed: ${error.message}`);
  // Emit error to client if appropriate
  client.emit('error', { message: 'Event processing failed' });
}
```

### Connection Management Errors
- **Reconnection logic**: Automatic reconnection attempts
- **State recovery**: Restore connection state after failures
- **Graceful degradation**: Fallback mechanisms for critical events

### Cross-server Synchronization
- **Redis failover**: Automatic failover to backup Redis instances
- **Event queuing**: Queued events during Redis outages
- **Consistency checks**: Periodic validation of event distribution

## Testing Strategy

### Unit Testing
```typescript
describe('Events Component', () => {
  describe('LifeCyclesEvents', () => {
    it('should define connection events', () => {
      expect(LifeCyclesEvents.connectNotify).toBe('connectNotify');
      expect(LifeCyclesEvents.disconnectNotify).toBe('disconnectNotify');
    });
  });
  
  describe('Event Consistency', () => {
    it('should maintain consistency between send and receive events', () => {
      // Test overlapping events maintain consistency
      expect(SendMessagesEvents.messages).toBe(ReceiveMessagesEvents.messages);
    });
  });
});
```

### Integration Testing
- **WebSocket connection testing**: Verify full event flow
- **Cross-server communication**: Test Redis adapter functionality
- **Emergency scenario testing**: Validate critical event handling

### Load Testing
- **High-frequency events**: Test location update performance
- **Concurrent connections**: Validate scalability limits
- **Emergency broadcasts**: Test system behavior under emergency conditions

## Monitoring and Logging

### Event Metrics
- **Event frequency**: Monitor event processing rates
- **Connection statistics**: Track connection/disconnection patterns
- **Error rates**: Monitor failed event processing

### Performance Monitoring
- **Event latency**: Measure event processing time
- **Memory usage**: Monitor memory consumption patterns
- **Redis performance**: Track cross-server communication efficiency

### Security Monitoring
- **Invalid event attempts**: Monitor and alert on security violations
- **Emergency event usage**: Track safety-related event patterns
- **Authentication failures**: Monitor access control violations

## Reconstruction Guidelines

### Adding New Event Categories
1. Create new event file in appropriate directory (`receive/` or `send/`)
2. Follow naming convention: `{domain}.events.ts`
3. Use const assertion for type safety
4. Update corresponding handlers
5. Add comprehensive tests

### Modifying Existing Events
1. **Backward compatibility**: Ensure existing clients continue working
2. **Deprecation strategy**: Gradually phase out old events
3. **Version management**: Consider event versioning for major changes
4. **Documentation updates**: Update all related documentation

### Emergency Event Handling
1. **Priority classification**: Ensure emergency events have highest priority
2. **Redundancy**: Implement multiple delivery mechanisms
3. **Logging**: Comprehensive logging for audit trails
4. **Testing**: Rigorous testing of emergency scenarios

## Issues and Recommendations

### Current Issues
1. **Duplicate File**: `tong-places.events.ts` appears identical to `messages.events.ts`
2. **Event Overlap**: Some events are duplicated across receive/send categories
3. **Naming Inconsistency**: Mixed naming patterns across different event files

### Recommendations
1. **Event Audit**: Comprehensive review of all event definitions
2. **Consolidation**: Merge duplicate events and remove redundant files
3. **Documentation**: Create event specification documentation
4. **Testing**: Implement comprehensive event testing suite

### Future Enhancements
1. **Event Versioning**: Implement versioning for breaking changes
2. **Dynamic Events**: Consider runtime event registration for plugins
3. **Event Analytics**: Add detailed event analytics and monitoring
4. **Performance Optimization**: Implement event batching for high-frequency events

## Related Components

### Message Gateway Service
- **Main service**: Implements WebSocket gateway functionality
- **Event consumption**: Uses these events for message routing
- **Connection management**: Handles WebSocket connections and sessions

### Authentication System
- **JWT Guards**: Protect event access with authentication
- **Role-based access**: Control event access by user roles
- **Session management**: Maintain user sessions across WebSocket connections

### Business Services
- **Attendance Service**: Integrates with attendance-related events
- **Location Service**: Processes location-related events
- **Emergency Service**: Handles emergency and safety events

---

**Note**: This events component is critical for real-time functionality in the HongTong system. All changes should be thoroughly tested and coordinated with client-side implementations to ensure seamless operation of safety-critical features.