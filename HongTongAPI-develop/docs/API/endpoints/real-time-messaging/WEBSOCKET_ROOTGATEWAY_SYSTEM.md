# RootGateway WebSocket System Documentation

## Overview

The RootGateway WebSocket system serves as the critical real-time messaging infrastructure for the construction workforce management platform, enabling bidirectional communication between the server and connected clients. This system facilitates instant coordination, emergency notifications, and real-time updates across construction sites supporting 625,000+ construction workers.

## Business Context

### Construction Site Coordination
- **Real-time Communication**: Instant messaging between site managers, contractors, and field workers
- **Emergency Alerts**: Immediate broadcasting of safety alerts and emergency notifications
- **Workforce Updates**: Live updates on attendance changes, work assignments, and site status
- **Mobile Integration**: Seamless connectivity for mobile workers across construction sites

### Platform Integration
- **Cross-Platform Support**: Enables real-time features for web dashboards and mobile applications
- **Scalable Architecture**: Redis-backed clustering for horizontal scaling across multiple server instances
- **Security Integration**: JWT-based authentication with role-based access control
- **Performance Optimization**: Throttling and rate limiting to ensure system stability

## WebSocket Connection Specifications

### Connection Details
- **Namespace**: `/messages`
- **Path**: `/messages` (defined in `WEB_SOCKET_PATH_ENUM`)
- **Protocol**: Socket.IO over WebSocket transport
- **CORS Policy**: Open (`origin: '*'`)
- **Transport**: WebSocket only (no fallback to polling)
- **Middleware**: Disabled (`skipMiddlewares: true`)

### Connection Configuration
```typescript
@WebSocketGateway({
  path: '/messages',
  cors: { origin: '*' },
  transports: ['websocket'],
  skipMiddlewares: true,
})
```

## Authentication and Security

### Authentication Middleware
The system implements multiple authentication scopes through middleware:

- **None Scope** (Current): No authentication required for root gateway
- **Login Scope**: JWT token validation required
- **Permission Scope**: TongPlace-specific permission validation  
- **Attendance Scope**: Attendance-based access control

### Security Implementation
- **JWT Token Validation**: Verifies access tokens in handshake authentication
- **Platform Identification**: Tracks client platform (mobile/web) for targeted functionality
- **User UUID Mapping**: Maps authenticated users to their active socket connections
- **Token Refresh Support**: Handles new access and refresh token distribution

### Authentication Flow
```typescript
// Middleware validation in lifecycle service
socket.handshake.auth?.token // JWT token
socket.handshake.auth?.platform // Client platform
socket.handshake.query?.tongPlaceUUID // TongPlace context
```

## Message Handling and Broadcasting

### Core Message Events

#### Receive Events (Client → Server)
- **`messages`**: Primary message reception handler

#### Send Events (Server → Client)  
- **`messages`**: Broadcast messages to all clients
- **`connectNotify`**: Connection confirmation message
- **`disconnectNotify`**: Disconnection notification
- **`approvedAttendance`**: Attendance approval notifications
- **`rejectedAttendance`**: Attendance rejection notifications
- **`canceledAttendance`**: Attendance cancellation notifications

### Message Broadcasting Pattern
```typescript
@SubscribeMessage('messages')
handleMessage(client: Socket, payload: MessageBaseDto): void {
  this.server.emit('messages', payload); // Broadcast to all clients
}
```

### Message Structure
```typescript
class MessageBaseDto {
  transactionUUID?: string; // Optional transaction identifier
  text: string; // Message content
}
```

## Rate Limiting and Throttling

### Throttling Configuration
- **Rate Limit**: 5 messages per second per client
- **Time Window**: 1000ms (1 second)
- **Block Duration**: 500ms when limit exceeded
- **Storage**: Redis-backed throttling for distributed rate limiting

### Throttling Implementation
```typescript
@Throttle({
  second: {
    ttl: 1000,
    limit: 5,
    blockDuration: 500,
  },
})
@UseGuards(WsThrottlerGuard)
```

### WsThrottlerGuard Features
- **IP-based Rate Limiting**: Uses client IP address for unique identification
- **Redis Integration**: Leverages ThrottlerStorageRedisService for distributed throttling
- **Exception Handling**: Throws ThrottlerException when limits exceeded
- **Logging**: Comprehensive logging of throttling events

## Connection Lifecycle Management

### Connection Events
```typescript
handleConnection(client: RemoSocket) {
  // Log connection
  this.logger.log(`Client connected: ${client.id}`);
  
  // Send welcome message
  client.emit('connectNotify', new MessageBaseDto({ 
    text: 'connect success.' 
  }));
}

handleDisconnection(client: RemoSocket) {
  this.logger.log(`Client disconnected: ${client.id}`);
}
```

### Socket Management Utilities
- **Socket Retrieval**: Get sockets by ID, namespace, or room
- **Room Management**: Access and manage socket rooms within namespaces
- **User Mapping**: Map user UUIDs to active socket connections
- **Namespace Operations**: Manage sockets across different namespaces

## Error Handling and Exception Management

### WebSocket Exception Filter
```typescript
@UseFilters(WsExceptionFilter)
```

### Error Response Structure
- **Error Emission**: Sends structured error responses to clients
- **Environment Awareness**: Filters stack traces in production
- **Logging**: Comprehensive error logging for debugging
- **JSON Format**: Standardized error response format

### Error Response Example
```json
{
  "status": "error",
  "message": "Error description",
  "error": { /* Error details */ }
}
```

## Redis Integration and Scaling

### Redis Adapter Configuration
- **Pub/Sub Architecture**: Uses Redis for message distribution across server instances
- **Connection Pooling**: Duplicate Redis connections for pub/sub operations
- **Cluster Support**: Enables horizontal scaling across multiple servers
- **Connection Monitoring**: Logs Redis connection status and health

### Scaling Architecture
```typescript
class RedisIoAdapter extends IoAdapter {
  async connectToRedis(): Promise<void> {
    const pubClient = redis.duplicate();
    const subClient = pubClient.duplicate(); 
    this.adapterConstructor = createAdapter(pubClient, subClient);
  }
}
```

### Benefits of Redis Integration
- **Distributed Messaging**: Messages broadcast across all server instances
- **Session Persistence**: Socket connections maintained during server scaling
- **Rate Limiting Distribution**: Shared throttling state across instances
- **High Availability**: Fault-tolerant messaging infrastructure

## AsyncAPI Documentation

### Documentation Integration
The gateway implements AsyncAPI specifications for comprehensive API documentation:

```typescript
@AsyncApiPub({
  channel: channelPathGenerator(ReceiveMessagesEvents.messages),
  description: '메시지 전송',
  message: generateFormatSocketPayloadDocs(...)
})
@AsyncApiSub({
  channel: channelPathGenerator(ReceiveMessagesEvents.messages), 
  description: '메시지 읽기',
  message: generateFormatSocketPayloadDocs(...)
})
```

### Documentation Features
- **Automatic Schema Generation**: Generates OpenAPI-compatible documentation
- **Payload Documentation**: Documents request/response message structures
- **Channel Documentation**: Maps WebSocket channels and their purposes
- **Integration Examples**: Provides client integration examples

## Client Integration Examples

### JavaScript/TypeScript Client
```javascript
import { io } from 'socket.io-client';

const socket = io('ws://your-server/messages', {
  auth: {
    token: 'Bearer your-jwt-token',
    platform: 'web' // or 'mobile'
  },
  transports: ['websocket']
});

// Listen for messages
socket.on('messages', (data) => {
  console.log('Received message:', data);
});

// Send message
socket.emit('messages', {
  text: 'Hello from client',
  transactionUUID: '12345678-1234-1234-1234-123456789abc'
});

// Handle connection
socket.on('connectNotify', (data) => {
  console.log('Connected:', data.text);
});
```

### Mobile Application Integration
```javascript
// React Native or mobile app
import SocketIOClient from 'socket.io-client';

const socket = SocketIOClient('ws://your-server/messages', {
  auth: {
    token: await getStoredJWTToken(),
    platform: 'mobile'
  },
  transports: ['websocket']
});

// Handle attendance notifications
socket.on('approvedAttendance', (data) => {
  showNotification('Attendance Approved', data.text);
});

socket.on('rejectedAttendance', (data) => {
  showNotification('Attendance Rejected', data.text);
});
```

## System Integration Points

### Related Components
- **MessageGateWayLifeCycleService**: Handles authentication middleware and connection lifecycle
- **TongPlaceGateWayService**: Manages TongPlace-specific WebSocket functionality
- **WsThrottlerGuard**: Implements rate limiting for WebSocket connections
- **WsExceptionFilter**: Handles WebSocket error management and response formatting

### Database Integration
- **User Repository**: Validates user authentication and permissions
- **TongPlace Service**: Manages workplace-specific messaging contexts
- **Attendance Service**: Integrates with attendance management for real-time updates
- **Permission Service**: Enforces role-based access control for messaging

## Performance Considerations

### Connection Management
- **Concurrent Connections**: Designed to handle thousands of simultaneous connections
- **Memory Optimization**: Efficient socket storage and retrieval mechanisms
- **Resource Cleanup**: Proper cleanup on disconnection to prevent memory leaks

### Message Throughput
- **Rate Limiting**: Prevents message spam and system overload
- **Batching Support**: Efficient handling of high-frequency messages
- **Load Distribution**: Redis-backed scaling for message distribution

### Monitoring and Logging
- **Connection Logging**: Tracks connection and disconnection events
- **Performance Metrics**: Monitors message throughput and response times
- **Error Tracking**: Comprehensive error logging for system health monitoring

## Security Considerations

### Authentication Security
- **JWT Validation**: Secure token verification with configurable algorithms
- **Token Expiry**: Proper handling of expired tokens with error responses
- **User Verification**: Database validation of user existence and status

### Network Security
- **CORS Configuration**: Currently open for development (should be restricted in production)
- **Transport Security**: WebSocket-only transport reduces attack surface
- **Rate Limiting**: Prevents DoS attacks through message flooding

### Data Privacy
- **User Data Protection**: Minimal data exposure in WebSocket messages
- **Audit Logging**: Connection and message logging for security audits
- **Token Management**: Secure handling of authentication tokens

## Deployment and Operations

### Production Configuration
```typescript
// Recommended production settings
@WebSocketGateway({
  path: '/messages',
  cors: { origin: ['https://your-domain.com'] }, // Restrict origins
  transports: ['websocket'],
  skipMiddlewares: false, // Enable middleware in production
})
```

### Monitoring Setup
- **Connection Metrics**: Monitor active connections and connection rates
- **Message Metrics**: Track message volume and processing times
- **Error Rates**: Monitor error frequencies and types
- **Resource Usage**: Track memory and CPU usage for WebSocket handling

### Scaling Recommendations
- **Load Balancer Configuration**: Configure sticky sessions for WebSocket connections
- **Redis Cluster**: Use Redis cluster for high-availability message distribution
- **Health Checks**: Implement WebSocket health check endpoints
- **Graceful Shutdown**: Implement proper connection cleanup during deployments

## Troubleshooting Guide

### Common Issues
1. **Connection Failures**: Check CORS settings and network connectivity
2. **Authentication Errors**: Verify JWT token format and expiration
3. **Message Delivery Issues**: Check Redis connection and server scaling
4. **Rate Limiting**: Monitor throttling logs and adjust limits as needed

### Debug Information
- **Connection Logs**: Monitor connection and disconnection patterns
- **Message Logs**: Track message flow and delivery confirmation
- **Error Logs**: Review exception filter outputs for detailed error information
- **Performance Logs**: Monitor response times and resource usage

## Future Enhancements

### Planned Features
- **Message Persistence**: Store critical messages for offline client synchronization
- **Message Acknowledgment**: Implement delivery confirmation for critical messages
- **Room-based Messaging**: Enhanced room management for site-specific communications
- **Message Encryption**: End-to-end encryption for sensitive communications

### Performance Improvements
- **Message Compression**: Implement message compression for bandwidth optimization
- **Connection Pooling**: Enhanced connection pooling for better resource management
- **Caching Layer**: Implement message caching for frequently accessed data
- **Analytics Integration**: Real-time analytics for message patterns and usage

---

**File Location**: `/mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/message-gate-way/root.gateway.ts`

**Related Documentation**: 
- WebSocket AsyncAPI Documentation
- Authentication System Documentation
- Redis Integration Guide
- Error Handling Reference

**Last Updated**: August 2025
**Version**: 1.0.0