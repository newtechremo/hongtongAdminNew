# Message Gateway Namespaces Documentation

## Component Overview

The message gateway namespaces component (`./src/handler/message-gate-way/namespaces/`) defines the WebSocket namespace routing configuration for the HongTong real-time messaging system. This component provides structured namespace segregation for different functional areas of the application.

**Priority**: P2 (Supporting functionality)  
**Type**: Configuration constants  
**Location**: `./src/handler/message-gate-way/namespaces/`

## Architecture

### Component Structure
```
namespaces/
└── MessagesNameSpaces.ts    # WebSocket namespace enum definitions
```

### Purpose
This component provides:
- Namespace-based WebSocket routing
- Functional segregation of real-time communication
- Type-safe namespace references
- Logical grouping of related WebSocket operations

## Technical Implementation

### MessagesNameSpaces Enum
```typescript
export enum MessagesNameSpaces {
  '/guest' = '/guest',
  '/tong-places' = '/tong-places',
  '/tong-places/approved-attendances' = '/tong-places/approved-attendances',
}
```

### Namespace Definitions

#### 1. Guest Namespace (`/guest`)
**Purpose**: Handles unauthenticated or pre-authentication communication
**Use Cases**:
- Initial connection handling
- Public information broadcasting
- Guest user interactions
- Connection health checks

**Security Level**: Low (public access)
**Target Users**: Unauthenticated users, system monitoring

#### 2. TongPlace Namespace (`/tong-places`)
**Purpose**: Handles general TongPlace (construction site) related communications
**Use Cases**:
- General site notifications
- User status updates
- Document sharing notifications
- Emergency alerts
- Team communication

**Security Level**: Medium (authenticated users)
**Target Users**: Site managers, contractors, partner companies

#### 3. TongPlace Approved Attendances Namespace (`/tong-places/approved-attendances`)
**Purpose**: Handles specific attendance approval workflow communications
**Use Cases**:
- Attendance approval notifications
- Real-time attendance status updates
- Approval workflow events
- Attendance-related alerts

**Security Level**: High (role-based access)
**Target Users**: Site managers, supervisors with approval authority

## Integration Points

### 1. Gateway Implementation
```typescript
@WebSocketGateway({
  namespace: MessagesNameSpaces['/tong-places'],
  path: WEB_SOCKET_PATH_ENUM['/messages'],
})
export class TongPlacesGateway {
  // Namespace-specific gateway implementation
}
```

### 2. Interface Integration
```typescript
export interface RootGateWayUtilActions {
  getSocketBySocketId: (
    socketId: SocketId | SocketId[],
    namespace?: MessagesNameSpaces | NameSpace,
  ) => Promise<RemoSocket[]>;
}
```

### 3. Room Management
- Namespaces support room-based sub-grouping
- Each namespace can have multiple rooms
- Hierarchical communication structure

## Business Logic

### Namespace Routing Strategy

#### Guest Communications
```typescript
MessagesNameSpaces['/guest']
```
- Public announcements
- System status updates
- General information broadcasting
- Connection establishment

#### TongPlace Operations
```typescript
MessagesNameSpaces['/tong-places']
```
- Site-specific notifications
- Team coordination
- Document workflow updates
- Emergency communications

#### Attendance Workflow
```typescript
MessagesNameSpaces['/tong-places/approved-attendances']
```
- Approval workflow states
- Real-time attendance updates
- Supervisor notifications
- Compliance reporting

### Message Flow Architecture
```
Client Connection
    ↓
Namespace Selection
    ↓
Room Assignment (optional)
    ↓
Message Broadcasting
    ↓
Targeted Delivery
```

## Security Model

### Access Control Matrix
| Namespace | Auth Required | Role Required | Access Level |
|-----------|---------------|---------------|--------------|
| `/guest` | No | None | Public |
| `/tong-places` | Yes | User | Site-specific |
| `/tong-places/approved-attendances` | Yes | Manager+ | Approval workflow |

### Authentication Integration
- JWT-based namespace access control
- Role-based message filtering
- Site-specific authorization checks

## Performance Considerations

### Namespace Isolation
- Memory isolation between namespaces
- Separate connection pools
- Independent scaling capabilities

### Message Routing Efficiency
- Direct namespace routing
- Reduced broadcast overhead
- Targeted message delivery

### Scalability Patterns
```typescript
// Namespace-aware socket operations
getRoomsInNameSpaceGateWay: (nsp: MessagesNameSpaces | NameSpace) => Map<Room, Set<SocketId>>
getAllSocketsInNameSpaceGateWay: (nsp: MessagesNameSpaces | NameSpace) => Promise<RemoSocket[]>
```

## Event Handling

### Namespace-Specific Events
Each namespace supports distinct event types:

#### Guest Events
- `connection` - Initial connection
- `info-request` - Information queries
- `status-check` - Health checks

#### TongPlace Events
- `site-update` - Site information changes
- `team-message` - Team communications
- `document-notification` - Document events
- `emergency-alert` - Emergency situations

#### Attendance Events
- `approval-request` - Attendance approval requests
- `approval-decision` - Approval responses
- `status-update` - Attendance status changes

## Configuration Management

### Environment-Based Namespaces
```typescript
// Potential future expansion
export enum MessagesNameSpaces {
  '/guest' = '/guest',
  '/tong-places' = '/tong-places',
  '/tong-places/approved-attendances' = '/tong-places/approved-attendances',
  // Future namespaces
  '/admin' = '/admin',
  '/reports' = '/reports',
  '/notifications' = '/notifications',
}
```

### Namespace Extensions
- Hierarchical namespace structure
- Sub-namespace support
- Dynamic namespace creation

## Error Handling

### Namespace-Specific Errors
- Invalid namespace access
- Permission denied errors
- Connection timeout handling

### Fallback Mechanisms
- Namespace unavailable fallback
- Connection retry logic
- Error message routing

## Monitoring and Metrics

### Namespace Metrics
- Connection count per namespace
- Message volume per namespace
- Error rates by namespace
- Performance metrics

### Logging Strategy
```typescript
// Namespace-aware logging
logger.log(`Connection to namespace: ${MessagesNameSpaces['/tong-places']}`);
```

## Testing Strategy

### Namespace Testing
- Individual namespace connection tests
- Cross-namespace communication tests
- Access control verification
- Performance testing per namespace

### Integration Testing
- Gateway namespace routing
- Authentication integration
- Message delivery verification

## Reconstruction Guidelines

### Adding New Namespaces
1. **Define Namespace**: Add to `MessagesNameSpaces` enum
2. **Create Gateway**: Implement namespace-specific gateway
3. **Configure Security**: Set up access control
4. **Implement Events**: Define namespace-specific events
5. **Add Tests**: Create comprehensive test suite

### Namespace Design Principles
1. **Logical Separation**: Group related functionality
2. **Security Boundaries**: Clear access control
3. **Scalability**: Independent scaling capabilities
4. **Maintainability**: Clear naming conventions

### Best Practices
1. **Hierarchical Structure**: Use path-like namespace naming
2. **Consistent Naming**: Follow established conventions
3. **Security First**: Implement proper access controls
4. **Documentation**: Document namespace purposes

## Related Components

- **RootGateway**: Main gateway implementation
- **TongPlacesGateway**: TongPlace-specific gateway
- **WebSocketPath**: Base path configuration
- **Interface**: Gateway action interfaces
- **Events**: Namespace-specific event handlers

## Future Enhancements

### Planned Extensions
1. **Admin Namespace**: Administrative operations
2. **Reports Namespace**: Real-time reporting
3. **Notifications Namespace**: System-wide notifications
4. **Analytics Namespace**: Real-time analytics

### Advanced Features
1. **Dynamic Namespaces**: Runtime namespace creation
2. **Namespace Clustering**: Multi-server namespace support
3. **Load Balancing**: Namespace-aware load distribution
4. **Metrics Dashboard**: Namespace performance monitoring

---

**Note**: This namespace configuration provides the foundation for organized, scalable WebSocket communication in the HongTong construction site management system, enabling secure and efficient real-time messaging across different functional areas.