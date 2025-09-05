# Message Gateway Events - Life Cycles

## Overview

The `message-gate-way/events/life-cycles` folder contains event definitions for WebSocket connection lifecycle management in the HongTong construction site management system. This minimal but critical component defines standardized event names for connection establishment and termination notifications.

## Component Structure

```
events/life-cycles/
└── life-cycles.events.ts            # WebSocket connection lifecycle event definitions
```

## Technical Architecture

### Event Definition System (life-cycles.events.ts:1-5)

The module exports a single constant object that defines standardized event names:

```typescript
export const LifeCyclesEvents = {
  connectNotify: 'connectNotify',
  disconnectNotify: 'disconnectNotify',
};
```

### Event Specifications

#### Connection Events
- **connectNotify**: Fired when a WebSocket client successfully establishes connection
- **disconnectNotify**: Fired when a WebSocket client connection is terminated

#### Event Name Standards
- Consistent camelCase naming convention
- Descriptive event names indicating purpose
- String literal values matching property names for consistency

## Dependencies

### Internal Dependencies
- Integrated with WebSocket gateway lifecycle management
- Used by action DTOs in `../dto/actions/gate-way-life-cycle-actions.dto.ts`
- Referenced by event handlers in parent directories

### External Dependencies
- **None** - This is a pure constant definition module
- Consumed by Socket.IO event handling framework

## Core Implementation Details

### Event Naming Pattern
The event names follow a consistent pattern:
- **Action**: `connect` / `disconnect` - The lifecycle action
- **Suffix**: `Notify` - Indicates notification/broadcast nature
- **Format**: camelCase string literals

### Type Safety
- Constant object provides compile-time event name validation
- Prevents typos in event name strings throughout the application
- Enables IDE autocomplete and refactoring support

### Immutability
The exported object is effectively immutable:
- Constant export prevents reassignment
- String literal values prevent runtime modification
- Consistent reference throughout application lifecycle

## Business Logic & Rules

### Connection Lifecycle Management
1. **Connection Establishment**: Client connects → `connectNotify` event triggered
2. **Connection Termination**: Client disconnects → `disconnectNotify` event triggered
3. **Event Broadcasting**: Events notify interested systems of state changes

### Event Timing
- **connectNotify**: Fired after successful authentication and connection setup
- **disconnectNotify**: Fired before connection cleanup and resource deallocation

### Error Handling
- Events are fired for normal connection/disconnection flows
- Abnormal terminations (network errors, timeouts) also trigger `disconnectNotify`
- No error-specific events defined (handled by general error handling)

## Integration Points

### WebSocket Gateway Integration
- Primary integration point for connection lifecycle management
- Events trigger corresponding action DTOs for client notification
- Used in middleware for connection state tracking

### Authentication System
- Events fired after authentication validation
- Connection events include authenticated user context
- Used for session management and user tracking

### Logging and Monitoring
- Events provide audit trail for connection activities
- Performance monitoring for connection patterns
- Security monitoring for unusual connection behavior

### Real-time Communication
- Foundation for other real-time features
- Client presence tracking for emergency systems
- Active user monitoring for construction site operations

## Technical Specifications

### Event Format
```typescript
// Event emission pattern
server.emit(LifeCyclesEvents.connectNotify, { 
  userId: string,
  connectionId: string,
  timestamp: Date
});

server.emit(LifeCyclesEvents.disconnectNotify, {
  userId: string,
  connectionId: string,
  duration: number,
  timestamp: Date
});
```

### Performance Characteristics
- Zero runtime overhead (constant definitions)
- Minimal memory footprint
- No computational complexity

### Security Considerations
- Events themselves contain no sensitive data
- Payload security handled by event handlers
- Connection tracking for security monitoring

## Event Flow Patterns

### Standard Connection Flow
1. **Client Connection**: WebSocket connection initiated
2. **Authentication**: JWT token validation
3. **Connection Setup**: User context establishment
4. **Event Fire**: `connectNotify` event triggered
5. **Client Notification**: Connection success communicated

### Standard Disconnection Flow
1. **Disconnection Trigger**: User action or system event
2. **Connection Cleanup**: Resource deallocation
3. **Event Fire**: `disconnectNotify` event triggered
4. **State Update**: Connection state tracking updated
5. **Notification**: Other systems informed of disconnection

### Emergency Disconnection Flow
1. **Abnormal Termination**: Network failure or timeout
2. **Detection**: Connection monitoring identifies issue
3. **Cleanup**: Emergency resource deallocation
4. **Event Fire**: `disconnectNotify` event triggered
5. **Recovery**: System prepares for reconnection

## Message Gateway Context

### Role in WebSocket Architecture
- **Foundation Layer**: Basic event definitions for higher-level features
- **Standardization**: Consistent event naming across the system
- **Integration Hub**: Common reference point for all lifecycle handling

### Relationship to Action DTOs
- Action DTOs use these events for structured communication
- `GateWayLifeCycleConnectNotifyActionsDto` references `connectNotify`
- `GateWayLifeCycleDisConnectNotifyActionsDto` references `disconnectNotify`

### Real-time Features Support
- Enables user presence tracking for emergency systems
- Supports attendance monitoring through connection state
- Facilitates real-time collaboration features

## Reconstruction Guidelines

### Adding New Lifecycle Events
1. Follow existing naming convention (actionNotify)
2. Add event to `LifeCyclesEvents` object
3. Update corresponding action DTOs
4. Implement event handlers in gateway
5. Update integration points

### Modifying Existing Events
1. Consider backward compatibility impact
2. Update all references throughout system
3. Test with WebSocket integration
4. Update documentation and error handling

### Event Payload Extensions
1. Event names remain constant
2. Payload structure handled by event handlers
3. Maintain type safety in handler implementations
4. Consider security implications of payload data

### Error Event Additions
1. Consider separate error event definitions
2. Maintain consistency with existing patterns
3. Implement proper error handling and logging
4. Ensure integration with monitoring systems

---

*The life-cycles events module provides the foundational event definitions for WebSocket connection management, enabling reliable real-time communication in the HongTong construction site management platform.*