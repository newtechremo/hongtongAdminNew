# Message Gateway Interface Documentation

## Component Overview

The message gateway interface component (`./src/handler/message-gate-way/interface/`) defines the core WebSocket gateway interfaces for the HongTong real-time messaging system. This component serves as the contract layer for WebSocket lifecycle management and socket utility operations.

**Priority**: P2 (Supporting functionality)  
**Type**: Interface definitions  
**Location**: `./src/handler/message-gate-way/interface/`

## Architecture

### Component Structure
```
interface/
└── gate-way-action.interface.ts    # Core WebSocket gateway interfaces
```

### Purpose
This component provides type-safe interfaces for:
- WebSocket lifecycle management (connect/disconnect/init)
- Socket instance management and querying
- Room and namespace operations
- User-to-socket mapping utilities

## Technical Implementation

### Core Interfaces

#### 1. GateWayLifeCycleActions Interface
```typescript
export interface GateWayLifeCycleActions
  extends OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect {
  connectAction: (params: GateWayLifeCycleSocketActionsDto) => Promise<boolean>;
  disConnectAction: (params: GateWayLifeCycleSocketActionsDto) => Promise<boolean>;
}
```

**Purpose**: Defines the contract for WebSocket lifecycle event handlers
**Implementation**: Extended by gateway classes like `RootGateway`
**Dependencies**: 
- `@nestjs/websockets` lifecycle hooks
- `GateWayLifeCycleSocketActionsDto` from DTOs

#### 2. RootGateWayUtilActions Interface
```typescript
export interface RootGateWayUtilActions {
  getSocketBySocketId: (socketId: SocketId | SocketId[], namespace?: MessagesNameSpaces | NameSpace) => Promise<RemoSocket[]>;
  getRoomsInNameSpaceGateWay: (nsp: MessagesNameSpaces | NameSpace) => Map<Room, Set<SocketId>>;
  getAllSocketsInNameSpaceGateWay: (nsp: MessagesNameSpaces | NameSpace) => Promise<RemoSocket[]>;
  getAllSocketsInRootGateWay: () => Promise<RemoSocket[]>;
  getSocketsInRootGateWayRoom: (room: Room | Room[]) => Promise<RemoSocket[]>;
  getSocketIdsInNameSpaceGateWayRoom: (nsp: MessagesNameSpaces | NameSpace, room: Room | Room[]) => Promise<Set<SocketId>>;
  getRoomIdSetInNameSpaceGateWayBySocketId: (nsp: MessagesNameSpaces | NameSpace, socketId: SocketId) => Set<Room>;
  getAllSocketMapByUserUUIDMapping: (nsp?: MessagesNameSpaces | NameSpace) => Promise<Map<string, Set<SocketId>>>;
  getUserSocketsByUUID: (userUUID: string, nsp?: MessagesNameSpaces | NameSpace) => Promise<RemoSocket[] | undefined>;
}
```

**Purpose**: Defines utilities for socket management and querying across namespaces
**Key Features**:
- Socket lookup by ID or user UUID
- Room management operations
- Namespace-aware socket operations
- User-to-socket mapping for multi-device support

## Dependencies

### Internal Dependencies
- `../dto/actions/gate-way-life-cycle-actions.dto` - Action DTOs
- `../namespaces/MessagesNameSpaces` - Namespace enums
- `../../../types/express` - Custom type definitions

### External Dependencies
- `@nestjs/websockets` - WebSocket lifecycle hooks
- Socket.IO types (implicitly through custom types)

## Integration Points

### 1. Gateway Implementation
```typescript
@WebSocketGateway({
  path: WEB_SOCKET_PATH_ENUM['/messages'],
  cors: { origin: '*' },
  transports: ['websocket'],
})
export class RootGateway implements GateWayLifeCycleActions, RootGateWayUtilActions {
  // Implementation of interface methods
}
```

### 2. Namespace Integration
- Works with `MessagesNameSpaces` enum for namespace routing
- Supports both root and namespaced socket operations
- Enables namespace-specific socket queries

### 3. Room Management
- Provides room-based socket grouping
- Supports multi-room operations
- Enables targeted message broadcasting

## Business Logic

### Socket Lifecycle Management
1. **Connection Handling**: Manages WebSocket connection establishment
2. **Disconnection Cleanup**: Handles graceful disconnection and cleanup
3. **State Management**: Maintains socket state across lifecycle events

### User Session Management
```typescript
getUserSocketsByUUID: (userUUID: string, nsp?: MessagesNameSpaces | NameSpace) => Promise<RemoSocket[] | undefined>
```
- Supports multiple device connections per user
- Enables user-specific message delivery
- Handles session state across devices

### Room-Based Communication
```typescript
getSocketsInRootGateWayRoom: (room: Room | Room[]) => Promise<RemoSocket[]>
```
- Enables group-based messaging
- Supports TongPlace-specific rooms
- Facilitates attendance approval workflows

## Performance Considerations

### Scaling Concerns
```typescript
/**
 * @TODO 나중에는 검색 방식 바꿔야 한다.(접속자 수 많아지면 이런식으로 매핑관리 하면 안됨.)
 */
getUserSocketsByUUID: (userUUID: string, nsp?: MessagesNameSpaces | NameSpace) => Promise<RemoSocket[] | undefined>
```

**Current Implementation**: In-memory socket mapping
**Future Considerations**: 
- Redis-based socket registry for scalability
- Distributed socket management
- Optimized lookup algorithms

### Memory Management
- Socket reference management
- Room membership tracking
- User-to-socket mapping efficiency

## Error Handling

### Interface Contracts
- All methods return Promises for async error handling
- Optional parameters support graceful degradation
- Type-safe socket operations

### Fault Tolerance
- Handles disconnected sockets gracefully
- Manages stale socket references
- Provides fallback mechanisms

## Security Considerations

### Access Control
- Socket operations require proper authentication
- User UUID validation for socket access
- Namespace-based access control

### Data Protection
- Socket ID management
- User session isolation
- Secure room access

## Testing Strategy

### Interface Testing
- Mock implementation testing
- Contract verification
- Type safety validation

### Integration Testing
- Gateway implementation testing
- Cross-namespace operation testing
- Room management testing

## Reconstruction Guidelines

### Interface Implementation
1. **Extend Base Interfaces**: Implement both lifecycle and utility interfaces
2. **Handle Async Operations**: All methods return Promises
3. **Manage State**: Track socket connections and room memberships
4. **Error Handling**: Implement comprehensive error handling

### Performance Optimization
1. **Caching**: Implement socket lookup caching
2. **Batch Operations**: Support bulk socket operations
3. **Memory Management**: Efficient socket reference handling

### Future Enhancements
1. **Redis Integration**: Distributed socket management
2. **Metrics Collection**: Socket operation monitoring
3. **Auto-scaling**: Dynamic namespace management

## Related Components

- **RootGateway**: Main implementation of these interfaces
- **MessageGateWayModule**: Module containing gateway providers
- **MessagesNameSpaces**: Namespace definitions
- **WebSocketPath**: Path configuration
- **Events**: Event handling implementations

---

**Note**: This interface layer provides the foundation for the HongTong real-time messaging system, enabling scalable WebSocket communication for construction site management features including attendance tracking, emergency alerts, and document notifications.