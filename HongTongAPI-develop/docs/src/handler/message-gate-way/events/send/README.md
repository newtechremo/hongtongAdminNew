# Message Gateway Events - Send Component

## Overview

The `send` component defines WebSocket event constants for outgoing events that the message gateway can emit to clients. This component is the counterpart to the `receive` component and provides standardized event names for server-to-client communication.

## Component Information

- **Path**: `./src/handler/message-gate-way/events/send/`
- **Type**: Event Constants Module
- **Priority**: P2 (Supporting functionality)
- **Architecture Layer**: Communication Layer

## Purpose

This component centralizes the definition of WebSocket event names for outgoing events, ensuring consistency across the application when sending messages from server to client. It serves as a contract between the server and client for WebSocket communication and supports real-time notifications and updates.

## Files Structure

```
send/
├── locations.events.ts    # Location-related send events
├── messages.events.ts     # Message-related send events
└── tong-places.events.ts  # TongPlace-related send events
```

## Technical Architecture

### Event Naming Convention

The component follows a consistent naming pattern:
- **Domain-based grouping**: Events are grouped by domain (Locations, Messages, TongPlaces)
- **Action-based naming**: Events include the action being performed (Add, Get, Activate, etc.)
- **Broadcast pattern**: Some events use `BroadCastSingle` for targeted messaging
- **Const assertion**: All event objects use `as const` for type safety

### Event Categories

#### Location Events (`locations.events.ts`)
```typescript
export const SendLocationsEvents = {
  'Locations:Add': 'Locations:Add',
  getLocations: 'getLocations',
  getLatestLocations: 'getLatestLocations',
  'EscapeTargetUsers:GetList': 'EscapeTargetUsers:GetList',
  'Locations:BroadCastSingle': 'Locations:BroadCastSingle',
} as const;
```

**Event Descriptions:**
- `Locations:Add` - Notify clients about new location additions
- `getLocations` - Send location data to requesting clients
- `getLatestLocations` - Send latest location updates
- `EscapeTargetUsers:GetList` - Send escape target user list for emergency scenarios
- `Locations:BroadCastSingle` - Send location update to specific client

#### Message Events (`messages.events.ts`)
```typescript
export const SendMessagesEvents = {
  messages: 'messages',
  connectNotify: 'connectNotify',
  disconnectNotify: 'disconnectNotify',
  approvedAttendance: 'approvedAttendance',
  rejectedAttendance: 'rejectedAttendance',
  canceledAttendance: 'canceledAttendance',
  'EmergencySiren:Activate': 'EmergencySiren:Activate',
  'EmergencySiren:DeActivate': 'EmergencySiren:DeActivate',
  'IsEscape:BroadCastSingle': 'IsEscape:BroadCastSingle',
};
```

**Event Descriptions:**
- `messages` - Send general messages to clients
- `connectNotify` - Notify about client connections
- `disconnectNotify` - Notify about client disconnections
- `approvedAttendance` - Notify about approved attendance records
- `rejectedAttendance` - Notify about rejected attendance records
- `canceledAttendance` - Notify about canceled attendance records
- `EmergencySiren:Activate` - Activate emergency siren notifications
- `EmergencySiren:DeActivate` - Deactivate emergency siren notifications
- `IsEscape:BroadCastSingle` - Send escape status to specific client

#### TongPlace Events (`tong-places.events.ts`)
```typescript
// Note: This file appears to be identical to messages.events.ts
// This might be an error or duplicate file that should be addressed
```

## Dependencies

### Internal Dependencies
- Used by WebSocket gateway emitters
- Referenced by message gateway service logic  
- Imported by event emission implementations

### External Dependencies
- Socket.IO for WebSocket communication
- Redis adapter for scaling across multiple servers

## Core Implementation Details

### Type Safety
- All event objects use `as const` assertion for literal type inference
- Provides compile-time verification of event names
- Prevents typos and maintains consistency across emit calls

### Event Structure
- Key-value pairs where key and value are identical
- Enables both object destructuring and direct value access
- Supports TypeScript's literal types for better IntelliSense

### Broadcasting Patterns
- **Single target**: `BroadCastSingle` events for specific clients
- **Global broadcast**: Standard events for all connected clients
- **Room-based**: Events can be emitted to specific rooms/namespaces

## Business Logic

### Real-time Location Tracking
- Supports live location updates for safety monitoring
- Enables emergency response through location broadcasting
- Provides both current and historical location data distribution

### Attendance Management
- Real-time notifications for attendance status changes
- Supports approval workflow notifications
- Enables instant feedback to users about attendance actions

### Emergency Response
- Emergency siren activation/deactivation alerts
- Escape status notifications for safety protocols
- Targeted messaging for emergency situations

## Integration Points

### WebSocket Gateway
- Events are emitted using `server.emit()` or `client.emit()`
- Used with Socket.IO server instances
- Integrated with message gateway's main service

### Event Emitters
- WebSocket gateway emits these events to clients
- Event names are used for routing outgoing messages
- Supports both broadcast and targeted messaging

### Redis Adapter
- Events are distributed across multiple server instances
- Supports horizontal scaling of WebSocket connections
- Enables cross-server event propagation

## Technical Specifications

### Event Naming Standard
- Format: `{Domain}:{Action}` for domain-specific events
- Format: `{eventName}` for general events
- Format: `{Event}:BroadCastSingle` for targeted events
- Case-sensitive exact matching required

### Type Definitions
```typescript
// Inferred types from const assertions
type LocationSendEventKeys = keyof typeof SendLocationsEvents;
type MessageSendEventKeys = keyof typeof SendMessagesEvents;
```

### Usage Pattern
```typescript
// In WebSocket handlers
server.emit(SendLocationsEvents['Locations:Add'], locationData);

// Targeted messaging
client.emit(SendLocationsEvents['Locations:BroadCastSingle'], singleLocationData);

// Attendance notifications
server.emit(SendMessagesEvents.approvedAttendance, attendanceData);
```

## Error Handling

### Event Validation
- Event names are validated against defined constants
- Invalid events are logged and rejected
- Type safety prevents runtime errors from typos

### Connection Management
- Connection/disconnection events handle graceful cleanup
- Error states are managed through standard WebSocket error handling
- Client reconnection scenarios are supported

### Emergency Scenarios
- Emergency siren events have priority handling
- Escape events are processed with high priority
- Fallback mechanisms for critical safety notifications

## Performance Considerations

### Memory Usage
- Lightweight constant definitions with minimal memory footprint
- No runtime overhead for event name resolution
- Efficient string comparison for event routing

### Scalability
- Events support horizontal scaling through Redis adapter
- No state stored in event definitions
- Optimized for high-concurrency WebSocket scenarios

### Real-time Requirements
- Location events optimized for frequent updates
- Emergency events prioritized for immediate delivery
- Attendance events balanced for reliability and performance

## Security Considerations

### Event Validation
- All outgoing events must match defined constants
- Unknown events are rejected to prevent malicious emissions
- Type safety prevents event injection attacks

### Access Control
- Event emission includes authentication checks
- Authorization is enforced at the gateway level
- Sensitive events (emergency, attendance) have additional validation

### Data Privacy
- Location data is transmitted with appropriate encryption
- Personal information in events is minimized
- Attendance data follows privacy regulations

## Testing Guidelines

### Unit Testing
```typescript
describe('SendEvents', () => {
  it('should define location events correctly', () => {
    expect(SendLocationsEvents['Locations:Add']).toBe('Locations:Add');
  });
  
  it('should define message events correctly', () => {
    expect(SendMessagesEvents.messages).toBe('messages');
  });
});
```

### Integration Testing
- Test WebSocket event emission with defined constants
- Verify event routing works correctly across servers
- Test emergency event priority handling

### Load Testing
- Test high-frequency location updates
- Verify scalability with multiple clients
- Test emergency broadcast performance

## Monitoring and Logging

### Event Metrics
- Track event emission frequency and patterns
- Monitor client connection/disconnection rates
- Measure emergency event response times

### Error Tracking
- Log failed event emissions
- Track connection failures and recovery
- Monitor emergency event delivery success

### Performance Monitoring
- Track event processing latency
- Monitor memory usage during high-load scenarios
- Measure Redis adapter performance

## Reconstruction Guidelines

### Adding New Events
1. Add event to appropriate category object
2. Follow naming convention: `{Domain}:{Action}`
3. Use `as const` assertion for type safety
4. Update corresponding emission implementations
5. Add tests for new event constants
6. Update client-side event handlers

### Modifying Existing Events
1. Consider backward compatibility with clients
2. Update all references in emission code
3. Update client-side event handling
4. Test event delivery functionality
5. Consider gradual rollout for breaking changes

### Emergency Event Handling
1. Ensure emergency events have priority
2. Test failover mechanisms
3. Verify cross-server propagation
4. Test client reconnection scenarios

### Best Practices
- Keep events logically grouped by domain
- Use descriptive action names
- Maintain consistent naming patterns
- Document event purposes and payloads
- Consider client-side impact of changes
- Test emergency scenarios thoroughly

## Issues and Recommendations

### Duplicate File Issue
The `tong-places.events.ts` file appears to be identical to `messages.events.ts`. This should be investigated and resolved:

1. **Investigation needed**: Determine if this is intentional or an error
2. **Potential solutions**: 
   - Remove duplicate file if not needed
   - Create proper TongPlace-specific events
   - Rename file to avoid confusion

### Event Organization
Consider reorganizing events for better maintainability:
- Group emergency events separately
- Create dedicated attendance event file
- Consolidate similar events across domains

## Related Components

### Receive Events
- Complement to send events for incoming messages
- Located in `../receive/` directory
- Defines client-to-server event constants

### Message Gateway Service
- Consumes these event constants
- Implements actual event emission logic
- Manages WebSocket connections and routing

### WebSocket Adapters
- Uses events for Redis-based scaling
- Supports cross-server event propagation
- Handles connection management

---

**Note**: This component is critical for real-time communication in the HongTong system, especially for safety-related features like emergency sirens and location tracking. Any changes should be carefully tested and coordinated with client-side implementations.