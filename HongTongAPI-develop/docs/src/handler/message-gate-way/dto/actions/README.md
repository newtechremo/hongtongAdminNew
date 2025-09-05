# Message Gateway DTO Actions

## Overview

The `message-gate-way/dto/actions` folder contains action-based Data Transfer Objects (DTOs) that define structured patterns for WebSocket communication in the HongTong construction site management system. These DTOs establish a consistent framework for bidirectional and unidirectional communication between clients and servers.

## Component Structure

```
dto/actions/
├── actions-base.dto.ts              # Base action classes and communication patterns
├── escape-target-users-payload.dto.ts  # Emergency evacuation target user actions
├── gate-way-life-cycle-actions.dto.ts  # WebSocket lifecycle management actions
├── location-actions-payload.dto.ts  # Real-time location update actions
└── tong-place-attendances-action.dto.ts # Attendance and emergency siren actions
```

## Technical Architecture

### Base Action Framework (actions-base.dto.ts:1-109)

The foundation provides four communication patterns:

#### Core Communication Types
- **UniDirectionalToClientActionsBaseDto**: Server → Client only communication
- **UniDirectionalToServerActionsBaseDto**: Client → Server only communication  
- **BiDirectionalActionsBaseDto**: Two-way communication requiring both client and server
- **ActionsBaseDto**: Flexible pattern supporting optional client/server instances

#### Socket Instance Management
```typescript
// Client socket wrapper
ActionsClientBaseDto {
  client: RemoSocket  // Custom socket type with authentication
}

// Server instance wrapper  
ActionsServerBaseDto {
  server: Server      // Socket.IO server instance
}
```

### Emergency Management Actions

#### Evacuation Target Management (escape-target-users-payload.dto.ts:1-40)
- **EscapeTargetUsersPayloadDto**: Queries emergency siren evacuation targets
- **EscapeTargetUsersDto**: Extends payload with service integration
- Uses MongoDB ObjectId for emergency siren document identification
- Integrates with `EmergencySirenTargetUsersService` for business logic

#### Location Tracking (location-actions-payload.dto.ts:1-97)
- **LocationActionsPayloadDto**: Geographic coordinate synchronization
- **LocationActionsDto**: Bidirectional location updates
- Supports 1-100 coordinate points per message (bulk location updates)
- Links to emergency siren systems for real-time evacuation tracking

### WebSocket Lifecycle Management (gate-way-life-cycle-actions.dto.ts:1-124)

#### Connection State Management
- **GateWayLifeCycleConnectNotifyActionsDto**: Connection establishment notifications
- **GateWayLifeCycleDisConnectNotifyActionsDto**: Disconnection notifications

#### Middleware Security Framework
```typescript
GateWayAfterInitActionMiddleWareGuardScopeDto {
  nameSpace?: MessagesNameSpaces  // Optional namespace targeting
  scope: 'login' | 'permission' | 'attendance' | 'none'  // Security level
}
```

Security scopes:
- **login**: JWT token validation only
- **permission**: Role-based access control (planned)
- **attendance**: Attendance-specific authorization
- **none**: No authentication required

### Attendance & Emergency Actions (tong-place-attendances-action.dto.ts:1-90)

#### Attendance Approval System
- **ApproveAttendanceDto**: Links TongPlace, permissions, and attendance entities
- Supports attendance approval workflow with proper authorization

#### Emergency Broadcast System
- **sendEmergencySirenDto**: Distributes emergency siren alerts
- **BroadCastLocationUpdatedSingleEscapeTargetDto**: Real-time location broadcasts
- **BroadCastIsEscapeUpdatedSingleEscapeTargetDto**: Evacuation status updates

## Dependencies

### Internal Dependencies
- `../../../../types/express` - Custom RemoSocket type definition
- `../../../emergency-sirens/` - Emergency management services and schemas
- `../../../tong-places/entities/` - Construction site entities
- `../../../tong-place-permissions/entities/` - Permission system
- `../../../tong-place-attendances/entities/` - Attendance tracking
- `../../namespaces/MessagesNameSpaces` - WebSocket namespace definitions
- `../message.dto` - Base message structures

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `class-validator` - DTO validation decorators
- `class-transformer` - Object transformation utilities
- `socket.io` - WebSocket server framework
- `mongoose` - MongoDB ObjectId handling

## Core Implementation Details

### Type Safety & Validation
All action DTOs implement comprehensive validation:
- UUID validation for transaction tracking
- MongoDB ObjectId validation for document references
- Array size constraints (1-100 items for location arrays)
- Required field validation with clear error messages

### Constructor Patterns
Consistent constructor patterns throughout:
```typescript
constructor(props?: PropsType) {
  if (props) {
    // Property assignment with type checking
    // String to ObjectId conversion where needed
    // Nested object instantiation
  }
}
```

### Service Integration Pattern
Action DTOs can embed service instances for immediate business logic execution:
```typescript
// Service injection pattern
emergencySirenTargetUsersService: EmergencySirenTargetUsersService;
```

## Business Logic & Rules

### Emergency Response Workflow
1. **Emergency Detection**: Emergency siren triggered via `sendEmergencySirenDto`
2. **Target Identification**: Use `EscapeTargetUsersDto` to query evacuation targets
3. **Location Tracking**: Real-time updates via `LocationActionsDto`
4. **Status Broadcasting**: Evacuation status via broadcast DTOs

### Authentication Flow
1. **Connection**: WebSocket connects with lifecycle notifications
2. **Guard Application**: Middleware applies security scope (login/permission/attendance/none)
3. **Namespace Routing**: Optional namespace-specific security rules
4. **Action Execution**: Validated actions processed based on permissions

### Message Transaction Control
- Optional `transactionUUID` for deduplication
- Single processing guarantee for concurrent identical transactions
- Proper error handling and response patterns

## Integration Points

### WebSocket Gateway Integration
Actions integrate with the main message gateway for:
- Real-time attendance tracking
- Emergency alert distribution  
- Location synchronization
- Connection lifecycle management

### Database Integration
- **MySQL**: TongPlace entities, permissions, attendance records
- **MongoDB**: Emergency sirens, escape targets, message documents

### External Service Integration
- Emergency siren management system
- Location tracking services
- User notification systems

## Technical Specifications

### Performance Considerations
- Bulk location updates (up to 100 points per message)
- Efficient ObjectId string conversion
- Lazy service injection patterns
- Optimized validation decorators

### Security Features
- Multi-level authentication scopes
- JWT token validation
- Role-based access control preparation
- Secure socket instance management

### Error Handling
- Comprehensive validation error responses
- Type-safe property access
- Graceful degradation for optional properties
- Clear error messaging for debugging

## Reconstruction Guidelines

### Adding New Action Types
1. Extend appropriate base class (`UniDirectionalToClientActionsBaseDto`, `BiDirectionalActionsBaseDto`, etc.)
2. Implement validation decorators for all properties
3. Add constructor with props pattern
4. Include Swagger documentation
5. Consider service integration needs

### Modifying Communication Patterns
1. Update base DTO classes for new patterns
2. Ensure type safety across all derived classes
3. Update validation rules consistently
4. Test with WebSocket integration

### Emergency System Extensions
1. Follow existing emergency DTO patterns
2. Maintain ObjectId validation for MongoDB documents
3. Ensure proper service integration
4. Consider real-time performance implications

### Security Enhancements
1. Extend middleware guard scope options
2. Update authentication validation
3. Ensure proper namespace isolation
4. Implement additional authorization layers

---

*This action DTO system provides a robust foundation for real-time communication in the HongTong construction site management platform, with particular strength in emergency response and attendance tracking scenarios.*