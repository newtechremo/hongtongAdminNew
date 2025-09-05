# Message Gateway Events - Receive Component

## Overview

The `receive` component defines WebSocket event constants for incoming events that the message gateway can handle. This component is part of the message gateway's event system and provides standardized event names for client-to-server communication.

## Component Information

- **Path**: `./src/handler/message-gate-way/events/receive/`
- **Type**: Event Constants Module
- **Priority**: P2 (Supporting functionality)
- **Architecture Layer**: Communication Layer

## Purpose

This component centralizes the definition of WebSocket event names for incoming events, ensuring consistency across the application when handling client-originated messages. It serves as a contract between the client and server for WebSocket communication.

## Files Structure

```
receive/
├── locations.events.ts    # Location-related receive events
└── messages.events.ts     # Message-related receive events
```

## Technical Architecture

### Event Naming Convention

The component follows a consistent naming pattern:
- **Domain-based grouping**: Events are grouped by domain (Locations, Messages)
- **Action-based naming**: Events include the action being performed (Add, Get, Connect, etc.)
- **Const assertion**: All event objects use `as const` for type safety

### Event Categories

#### Location Events (`locations.events.ts`)
```typescript
export const ReceiveLocationsEvents = {
  'Locations:Add': 'Locations:Add',
  'Locations:Get': 'Locations:Get', 
  'LatestLocations:Get': 'LatestLocations:Get',
  'EscapeTargetUsers:GetList': 'EscapeTargetUsers:GetList',
} as const;
```

**Event Descriptions:**
- `Locations:Add` - Client requests to add a new location
- `Locations:Get` - Client requests to retrieve locations
- `LatestLocations:Get` - Client requests the most recent locations
- `EscapeTargetUsers:GetList` - Client requests list of users for emergency scenarios

#### Message Events (`messages.events.ts`)
```typescript
export const ReceiveMessagesEvents = {
  messages: 'messages',
  connectNotify: 'connectNotify',
  disconnectNotify: 'disconnectNotify',
};
```

**Event Descriptions:**
- `messages` - General message handling from client
- `connectNotify` - Client connection notification
- `disconnectNotify` - Client disconnection notification

## Dependencies

### Internal Dependencies
- Used by WebSocket gateway handlers
- Referenced in message gateway service logic
- Imported by event listener implementations

### External Dependencies
- None (pure constant definitions)

## Core Implementation Details

### Type Safety
- All event objects use `as const` assertion for literal type inference
- Provides compile-time verification of event names
- Prevents typos and maintains consistency

### Event Structure
- Key-value pairs where key and value are identical
- Enables both object destructuring and direct value access
- Supports TypeScript's literal types for better IntelliSense

## Business Logic

### Location Management
- Supports real-time location tracking for safety monitoring
- Enables emergency response through escape target user identification
- Provides both current and historical location data access

### Message Handling
- Manages general message communication between clients
- Handles connection lifecycle notifications
- Supports real-time messaging features

## Integration Points

### WebSocket Gateway
- Events are consumed by `@SubscribeMessage()` decorators
- Used in Socket.IO event handlers
- Integrated with message gateway's main service

### Event Listeners
- WebSocket handlers subscribe to these events
- Event names are used for routing incoming messages
- Supports both synchronous and asynchronous event processing

## Technical Specifications

### Event Naming Standard
- Format: `{Domain}:{Action}` for domain-specific events
- Format: `{eventName}` for general events
- Case-sensitive exact matching required

### Type Definitions
```typescript
// Inferred types from const assertions
type LocationEventKeys = keyof typeof ReceiveLocationsEvents;
type MessageEventKeys = keyof typeof ReceiveMessagesEvents;
```

### Usage Pattern
```typescript
// In WebSocket handlers
@SubscribeMessage(ReceiveLocationsEvents['Locations:Add'])
handleAddLocation(client: Socket, data: LocationData) {
  // Handle location addition
}

@SubscribeMessage(ReceiveMessagesEvents.messages)
handleMessage(client: Socket, message: MessageData) {
  // Handle general messages
}
```

## Error Handling

### Event Validation
- Event names are validated against defined constants
- Invalid events are rejected by the WebSocket gateway
- Type safety prevents runtime errors from typos

### Connection Management
- Connection/disconnection events support graceful handling
- Error states are managed through standard WebSocket error handling
- Client reconnection scenarios are supported

## Performance Considerations

### Memory Usage
- Lightweight constant definitions with minimal memory footprint
- No runtime overhead for event name resolution
- Efficient string comparison for event routing

### Scalability
- Events support horizontal scaling through Redis adapter
- No state stored in event definitions
- Suitable for high-concurrency WebSocket scenarios

## Security Considerations

### Event Validation
- All incoming events must match defined constants
- Unknown events are rejected to prevent malicious payloads
- Type safety prevents event injection attacks

### Access Control
- Event handling includes authentication checks
- Authorization is enforced at the gateway level
- Events are validated before processing

## Testing Guidelines

### Unit Testing
```typescript
describe('ReceiveEvents', () => {
  it('should define location events correctly', () => {
    expect(ReceiveLocationsEvents['Locations:Add']).toBe('Locations:Add');
  });
  
  it('should define message events correctly', () => {
    expect(ReceiveMessagesEvents.messages).toBe('messages');
  });
});
```

### Integration Testing
- Test WebSocket event handling with defined constants
- Verify event routing works correctly
- Test connection lifecycle events

## Monitoring and Logging

### Event Metrics
- Track event frequency and patterns
- Monitor connection/disconnection rates
- Measure location update frequency

### Error Tracking
- Log invalid event attempts
- Track connection failures
- Monitor emergency event usage

## Reconstruction Guidelines

### Adding New Events
1. Add event to appropriate category object
2. Follow naming convention: `{Domain}:{Action}`
3. Use `as const` assertion for type safety
4. Update corresponding handler implementations
5. Add tests for new event constants

### Modifying Existing Events
1. Consider backward compatibility
2. Update all references in handlers
3. Update client-side event usage
4. Test event routing functionality

### Best Practices
- Keep events logically grouped by domain
- Use descriptive action names
- Maintain consistent naming patterns
- Document event purposes and payloads
- Consider client-side impact of changes

## Related Components

### Send Events
- Complement to receive events for outgoing messages
- Located in `../send/` directory
- Defines server-to-client event constants

### Message Gateway Service
- Consumes these event constants
- Implements actual event handling logic
- Manages WebSocket connections and routing

### WebSocket Adapters
- Uses events for Redis-based scaling
- Supports cross-server event propagation
- Handles connection management

---

**Note**: This component is essential for maintaining consistency in WebSocket event handling across the application. Any changes should be carefully coordinated with client-side implementations and tested thoroughly.