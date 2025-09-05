# Message Gateway DTO

## Overview

The `message-gate-way/dto` folder contains Data Transfer Objects for WebSocket communication in the HongTong construction site management system. This module provides the foundational message structures and action frameworks that enable real-time communication between clients and servers for critical construction site operations.

## Component Structure

```
dto/
├── actions/                         # Action-based DTOs for structured communication patterns
│   ├── actions-base.dto.ts         # Base classes for uni/bidirectional actions
│   ├── escape-target-users-payload.dto.ts  # Emergency evacuation actions
│   ├── gate-way-life-cycle-actions.dto.ts  # WebSocket lifecycle management
│   ├── location-actions-payload.dto.ts     # Real-time location tracking
│   └── tong-place-attendances-action.dto.ts # Attendance and emergency actions
└── message.dto.ts                   # Base message structures and token management
```

## Technical Architecture

### Base Message Framework (message.dto.ts:1-48)

#### Core Message Structure
```typescript
MessageBaseDto {
  transactionUUID?: string  // Optional transaction deduplication
  text: string             // Primary message content
}
```

**Transaction Management:**
- Optional UUID-based deduplication system
- Prevents duplicate processing of concurrent identical messages
- Enables message tracking and audit trails

#### Token Refresh System
```typescript
NewAccessTokenMessageBaseDto {
  accessToken: string      // Updated JWT access token
}

NewRefreshTokenMessageBaseDto extends NewAccessTokenMessageBaseDto {
  refreshToken: string     // Updated JWT refresh token
}
```

**Use Cases:**
- Permission changes requiring new tokens
- Security policy updates
- Role modifications
- Session extension/renewal

### Action Framework Architecture

The actions subfolder implements a sophisticated communication pattern system:

#### Communication Patterns
1. **Unidirectional Client Actions**: Server-to-client only messages
2. **Unidirectional Server Actions**: Client-to-server only messages  
3. **Bidirectional Actions**: Two-way communication requiring both endpoints
4. **Flexible Actions**: Optional client/server targeting

#### Action Categories
- **Lifecycle Actions**: WebSocket connection management
- **Emergency Actions**: Real-time safety and evacuation systems
- **Location Actions**: Geographic coordinate synchronization
- **Attendance Actions**: Work time tracking and approval

## Dependencies

### Internal Dependencies
- `actions/` - Action-based DTO implementations
- WebSocket gateway integration components
- Authentication and authorization systems

### External Dependencies
- `@nestjs/swagger` - API documentation and validation
- `class-validator` - Input validation decorators
- `class-transformer` - Object transformation utilities
- `socket.io` - WebSocket communication framework

## Core Implementation Details

### Message Validation
All DTO classes implement comprehensive validation:
```typescript
@ApiProperty({
  description: 'Clear field descriptions',
  required: boolean,
  nullable: boolean,
})
@IsString() / @IsUUID(4) / @IsOptional()
fieldName: FieldType;
```

### Constructor Patterns
Consistent object instantiation across all DTOs:
```typescript
constructor(props?: PropsType) {
  if (props) {
    this.field = props.field;
    if (props.optionalField) this.optionalField = props.optionalField;
  }
}
```

### Type Safety
- Strong TypeScript typing throughout
- Runtime validation via class-validator
- Compile-time safety with strict property definitions

## Business Logic & Rules

### Message Transaction Control
- **Deduplication**: Identical `transactionUUID` messages processed once
- **Ordering**: No guaranteed message ordering (WebSocket nature)
- **Reliability**: Application-level acknowledgment for critical messages

### Token Management Workflow
1. **Permission Change Detection**: System identifies role/permission updates
2. **Token Generation**: New JWT tokens created with updated claims
3. **Client Notification**: `NewAccessTokenMessageBaseDto` sent via WebSocket
4. **Client Update**: Client updates stored tokens for subsequent requests

### Emergency Communication Priority
- Emergency messages use dedicated action DTOs
- High-priority routing for safety-critical communications
- Real-time location tracking for evacuation scenarios

## Integration Points

### WebSocket Gateway
- Primary integration point for real-time communication
- Handles message routing and client connection management
- Implements middleware for authentication and authorization

### Authentication System
- JWT token validation and refresh
- Role-based access control integration
- User session management

### Emergency Management
- Integration with emergency siren systems
- Real-time location tracking services
- Evacuation procedure coordination

### Attendance System
- Work time tracking integration
- Approval workflow coordination
- Real-time status updates

## Technical Specifications

### Message Format Standards
- JSON-based message serialization
- UTF-8 encoding for text fields
- UUID v4 format for transaction identifiers

### Performance Characteristics
- Lightweight message structures
- Efficient serialization/deserialization
- Minimal memory footprint per message

### Security Features
- Input validation on all incoming messages
- SQL injection prevention via parameterized queries
- XSS protection through proper encoding

### Error Handling
- Validation error responses with detailed field information
- Graceful handling of malformed messages
- Proper error logging for debugging

## Message Flow Patterns

### Standard Message Flow
1. **Client Action**: User interaction triggers message creation
2. **Validation**: DTO validation ensures message integrity
3. **Authentication**: JWT token verification
4. **Processing**: Business logic execution
5. **Response**: Result communicated back via appropriate DTO

### Emergency Message Flow
1. **Emergency Detection**: System or user triggers emergency
2. **Immediate Broadcast**: Emergency action DTOs sent to relevant clients
3. **Location Tracking**: Real-time coordinate updates
4. **Status Updates**: Evacuation progress communication
5. **Resolution**: Emergency completion notification

### Token Refresh Flow
1. **Token Expiration/Update**: System detects need for new tokens
2. **Token Generation**: New JWT tokens created
3. **WebSocket Notification**: `NewAccessTokenMessageBaseDto` sent
4. **Client Update**: Application updates stored authentication tokens

## Reconstruction Guidelines

### Adding New Message Types
1. Create DTO class extending appropriate base
2. Add comprehensive validation decorators
3. Implement constructor with props pattern
4. Add Swagger documentation
5. Update integration points

### Modifying Existing Messages
1. Ensure backward compatibility where possible
2. Update validation rules appropriately
3. Test with WebSocket integration
4. Update related action DTOs if needed

### Emergency System Extensions
1. Follow existing emergency DTO patterns
2. Ensure real-time performance requirements
3. Implement proper error handling
4. Consider failover scenarios

### Security Enhancements
1. Add additional validation rules
2. Implement rate limiting where appropriate
3. Enhance input sanitization
4. Update authentication requirements

---

*The Message Gateway DTO system provides a robust, type-safe foundation for real-time communication in construction site management, with particular emphasis on emergency response, attendance tracking, and security management.*