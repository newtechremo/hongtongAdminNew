# Real-Time Communication Implementation Guide

## Overview

This guide provides comprehensive implementation details for the HongTong platform's real-time communication system, built on Socket.IO with Redis adapter for horizontal scaling, enabling instant safety alerts, attendance updates, and emergency response coordination across construction sites.

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Redis Adapter Implementation](#redis-adapter-implementation)
3. [WebSocket Gateway System](#websocket-gateway-system)
4. [Event Broadcasting Patterns](#event-broadcasting-patterns)
5. [Emergency Response System](#emergency-response-system)
6. [Authentication and Security](#authentication-and-security)
7. [Performance Optimization](#performance-optimization)
8. [Troubleshooting Guide](#troubleshooting-guide)

## Architecture Overview

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                 Client Applications                     │
│  ├── Mobile Apps (React Native)                        │
│  ├── Web Dashboard (React)                             │
│  └── Admin Panel (React)                               │
└─────────────────┬───────────────────────────────────────┘
                  │ WebSocket Connections
┌─────────────────▼───────────────────────────────────────┐
│              Load Balancer                              │
└─────────────────┬───────────────────────────────────────┘
                  │
    ┌─────────────┼─────────────┐
    │             │             │
┌───▼────┐   ┌────▼────┐   ┌────▼────┐
│Server 1│   │Server 2 │   │Server 3 │
│Socket.IO│   │Socket.IO│   │Socket.IO│
└───┬────┘   └────┬────┘   └────┬────┘
    │             │             │
    └─────────────┼─────────────┘
                  │ Redis Pub/Sub
┌─────────────────▼───────────────────────────────────────┐
│                Redis Cluster                           │
│  ├── Pub/Sub Messaging                                │
│  ├── Session Storage                                   │
│  └── Event Coordination                               │
└─────────────────────────────────────────────────────────┘
```

### Integration Points

The real-time system integrates with:
- **Emergency Response**: Instant safety alerts and evacuation coordination
- **Attendance Management**: Live check-in/out notifications
- **Document Workflow**: Real-time approval notifications
- **Location Tracking**: Emergency evacuation coordination

## Redis Adapter Implementation

### Adapter Configuration

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/adapters/redis-io.adapter.ts
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { Redis } from 'ioredis';

export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;
  private readonly logger = new Logger(RedisIoAdapter.name);

  constructor(private readonly app: NestExpressApplication) {
    super(app);
  }

  async connectToRedis(): Promise<void> {
    // Get Redis client from DI container
    const redis = this.app.get<Redis>(REDIS);
    
    // Create publisher and subscriber clients
    const pubClient = redis.duplicate();
    const subClient = pubClient.duplicate();
    
    // Create Redis adapter
    this.adapterConstructor = createAdapter(pubClient, subClient);
    
    // Setup connection event handlers
    pubClient.on('ready', () => {
      this.logger.log('RedisIoAdapter PubClient connected to Redis.');
    });
    
    subClient.on('ready', () => {
      this.logger.log('RedisIoAdapter SubClient connected to Redis.');
    });
    
    pubClient.on('error', (error) => {
      this.logger.error('PubClient Redis connection error:', error);
    });
    
    subClient.on('error', (error) => {
      this.logger.error('SubClient Redis connection error:', error);
    });
  }

  createIOServer(port: number, options?: any): any {
    this.logger.log(`Creating Socket.IO server on port ${port}`);
    
    const server = super.createIOServer(port, {
      ...options,
      cors: {
        origin: '*', // Configure based on environment
      },
      transports: ['websocket'],
      pingTimeout: 60000,
      pingInterval: 25000,
    });
    
    // Attach Redis adapter
    server.adapter(this.adapterConstructor);
    
    return server;
  }
}
```

### Redis Service Integration

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/redis/redis.service.ts
@Injectable()
export class RedisService {
  constructor(
    @Inject(REDIS) private readonly redisClient: Redis,
  ) {}

  // WebSocket session management
  async storeSocketSession(socketId: string, sessionData: any): Promise<void> {
    const key = `socket:session:${socketId}`;
    await this.redisClient.setex(key, 3600, JSON.stringify(sessionData)); // 1 hour TTL
  }

  async getSocketSession(socketId: string): Promise<any> {
    const key = `socket:session:${socketId}`;
    const data = await this.redisClient.get(key);
    return data ? JSON.parse(data) : null;
  }

  async removeSocketSession(socketId: string): Promise<void> {
    const key = `socket:session:${socketId}`;
    await this.redisClient.del(key);
  }

  // Event broadcasting coordination
  async publishEvent(channel: string, event: any): Promise<void> {
    await this.redisClient.publish(channel, JSON.stringify(event));
  }

  async subscribeToChannel(channel: string, callback: (message: string) => void): Promise<void> {
    await this.redisClient.subscribe(channel);
    this.redisClient.on('message', (receivedChannel, message) => {
      if (receivedChannel === channel) {
        callback(message);
      }
    });
  }
}
```

## WebSocket Gateway System

### Root Gateway Implementation

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/message-gate-way/root.gateway.ts
@WebSocketGateway({
  path: WEB_SOCKET_PATH_ENUM['/messages'],
  cors: { origin: '*' },
  transports: ['websocket'],
  skipMiddlewares: true,
})
@UseFilters(WsExceptionFilter)
export class RootGateway implements GateWayLifeCycleActions {
  @WebSocketServer() server: Server;
  
  constructor(
    private readonly messageGateWayLifeCycleService: MessageGateWayLifeCycleService,
    private readonly tongPlaceGateWayService: TongPlaceGateWayService,
    private readonly logger: RemoLogger,
  ) {}

  // Throttled message handling
  @Throttle({
    second: { ttl: 1000, limit: 5, blockDuration: 500 }
  })
  @UseGuards(WsThrottlerGuard)
  @SubscribeMessage(ReceiveMessagesEvents.messages)
  handleMessage(client: Socket, payload: MessageBaseDto): void {
    // Broadcast to all clients across all servers via Redis
    this.server.emit(SendMessagesEvents.messages, payload);
  }

  handleConnection(client: RemoSocket) {
    this.logger.log(`Client connected: ${client.id}`);
    
    return executeWSTask(async () => {
      // Store session information
      await this.redisService.storeSocketSession(client.id, {
        connectedAt: new Date(),
        userAgent: client.handshake.headers['user-agent'],
      });
      
      // Send connection confirmation
      client.emit(SendMessagesEvents.connectNotify, 
        new MessageBaseDto({ text: 'Connection established successfully.' })
      );
    });
  }

  handleDisconnect(client: RemoSocket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    
    return executeWSTask(async () => {
      // Clean up session data
      await this.redisService.removeSocketSession(client.id);
      
      // Remove from all rooms
      const rooms = Array.from(client.rooms);
      rooms.forEach(room => client.leave(room));
    });
  }
}
```

### Advanced Socket Operations

```typescript
// User-specific socket management
async getUserSocketsByUUID(
  userUUID: string,
  nsp?: MessagesNameSpaces | NameSpace,
): Promise<RemoSocket[] | undefined> {
  const allSockets = await this.getAllSocketMapByUserUUIDMapping(nsp);
  const socketIdSet = allSockets.get(userUUID);
  
  if (!socketIdSet) return undefined;
  
  return await this.getSocketBySocketId(Array.from(socketIdSet.keys()), nsp);
}

// Room-based messaging
async getSocketsInRootGateWayRoom(room: Room | Room[]) {
  return (await this.server
    .in(room)
    .fetchSockets()) as unknown as Array<RemoSocket>;
}

// Namespace management for different features
getRoomsInNameSpaceGateWay(namespace: MessagesNameSpaces | NameSpace) {
  return this.server.of(namespace).adapter.rooms;
}
```

## Event Broadcasting Patterns

### Emergency Alert Broadcasting

```typescript
// Emergency siren broadcasting system
@WebSocketGateway({
  namespace: '/emergency',
  cors: { origin: '*' }
})
export class EmergencyGateway {
  @WebSocketServer() server: Server;

  // Broadcast emergency alert to all users in a construction site
  async broadcastEmergencyAlert(tongPlaceUUID: string, alertData: EmergencyAlertDto) {
    const room = `tongplace:${tongPlaceUUID}`;
    
    // Log emergency event for audit trail
    this.logger.emergency(`Emergency alert broadcasted for site: ${tongPlaceUUID}`);
    
    // Send to all clients in the room
    this.server.to(room).emit('emergency:alert', {
      type: 'EMERGENCY_SIREN',
      data: alertData,
      timestamp: new Date(),
      severity: 'CRITICAL'
    });
    
    // Also store in Redis for clients connecting during the emergency
    await this.redisService.setex(
      `emergency:active:${tongPlaceUUID}`,
      3600, // 1 hour
      JSON.stringify(alertData)
    );
  }

  // Handle evacuation status updates
  @SubscribeMessage('emergency:evacuation-status')
  async handleEvacuationStatus(
    client: RemoSocket, 
    payload: EvacuationStatusDto
  ) {
    const userUUID = client.decodedToken?.user?.uuid;
    
    if (!userUUID) {
      throw new WsException('Authentication required');
    }

    // Update evacuation status in database
    await this.emergencyService.updateEvacuationStatus(
      payload.tongPlaceUUID,
      userUUID,
      payload.status
    );

    // Broadcast status update to emergency coordinators
    const coordinatorRoom = `emergency:coordinators:${payload.tongPlaceUUID}`;
    this.server.to(coordinatorRoom).emit('emergency:evacuation-update', {
      userUUID,
      status: payload.status,
      location: payload.location,
      timestamp: new Date()
    });
  }
}
```

### Attendance Event Broadcasting

```typescript
// Real-time attendance updates
async broadcastAttendanceUpdate(attendanceData: AttendanceUpdateDto) {
  const { tongPlaceUUID, contractorUUID, status } = attendanceData;
  
  // Multiple room broadcasting for different stakeholders
  const rooms = [
    `tongplace:${tongPlaceUUID}:attendance`,
    `contractor:${contractorUUID}:attendance`,
    `admin:attendance`
  ];

  rooms.forEach(room => {
    this.server.to(room).emit('attendance:update', {
      ...attendanceData,
      timestamp: new Date()
    });
  });

  // Update Redis cache for real-time dashboard
  await this.redisService.setex(
    `attendance:live:${tongPlaceUUID}:${contractorUUID}`,
    86400, // 24 hours
    JSON.stringify(attendanceData)
  );
}
```

## Emergency Response System

### Emergency Gateway Implementation

```typescript
@WebSocketGateway({
  namespace: '/emergency-response',
  cors: { origin: '*' }
})
export class EmergencyResponseGateway {
  
  // Emergency siren activation
  @SubscribeMessage('emergency:activate-siren')
  async activateEmergencySiren(
    client: RemoSocket,
    payload: EmergencySirenDto
  ) {
    const tongPlaceUUID = payload.tongPlaceUUID;
    
    // Verify authorization
    if (!await this.emergencyService.canActivateSiren(client.decodedToken, tongPlaceUUID)) {
      throw new WsException('Insufficient permissions for emergency activation');
    }

    // Store emergency state
    const emergencyData = {
      activatedBy: client.decodedToken.user.uuid,
      activatedAt: new Date(),
      type: payload.type,
      severity: payload.severity,
      location: payload.location
    };

    await this.emergencyService.createEmergencyRecord(tongPlaceUUID, emergencyData);

    // Broadcast to all devices in the construction site
    const targetRoom = `tongplace:${tongPlaceUUID}`;
    this.server.to(targetRoom).emit('emergency:siren-activated', {
      ...emergencyData,
      instructions: payload.instructions,
      evacuationRoutes: await this.emergencyService.getEvacuationRoutes(tongPlaceUUID)
    });

    // Send push notifications via FCM queue
    await this.emergencyService.queueEmergencyNotifications(tongPlaceUUID, emergencyData);
  }

  // Location tracking during emergency
  @SubscribeMessage('emergency:location-update')
  async updateEmergencyLocation(
    client: RemoSocket,
    payload: LocationUpdateDto
  ) {
    const userUUID = client.decodedToken?.user?.uuid;
    
    // Update user location in emergency tracking
    await this.emergencyService.updateUserLocation(
      payload.tongPlaceUUID,
      userUUID,
      payload.latitude,
      payload.longitude
    );

    // Broadcast to emergency coordinators
    this.server.to(`emergency:tracking:${payload.tongPlaceUUID}`).emit('emergency:user-location', {
      userUUID,
      location: {
        latitude: payload.latitude,
        longitude: payload.longitude,
        accuracy: payload.accuracy,
        timestamp: new Date()
      }
    });
  }
}
```

## Authentication and Security

### WebSocket Authentication Middleware

```typescript
// JWT Authentication for WebSocket connections
export class MessageGateWayLifeCycleService {
  
  initHandShakeMiddleWare(params: GateWayAfterInitActionsDto) {
    const { server, middleWareScope } = params;
    
    server.use(async (socket: RemoSocket, next) => {
      try {
        const token = socket.handshake.auth.token || 
                     socket.handshake.headers.authorization?.replace('Bearer ', '');

        if (!token) {
          throw new WsException('Authentication token required');
        }

        // Verify JWT token
        const decoded = this.jwtUtil.verifyToken(token);
        socket.decodedToken = decoded;

        // Store authentication info in Redis
        await this.redisService.storeSocketSession(socket.id, {
          userUUID: decoded.user.uuid,
          role: decoded.user.role,
          authenticatedAt: new Date()
        });

        next();
      } catch (error) {
        this.logger.error(`WebSocket authentication failed: ${error.message}`);
        next(new WsException('Authentication failed'));
      }
    });
  }
}
```

### Role-Based Room Management

```typescript
// Join rooms based on user roles and permissions
async joinRoleBasedRooms(socket: RemoSocket) {
  const { user } = socket.decodedToken;
  
  // Join general user room
  socket.join(`user:${user.uuid}`);
  
  // Join role-specific rooms
  switch (user.role) {
    case 'CONTRACTOR':
      socket.join('contractors');
      if (user.tongPlaceUUID) {
        socket.join(`tongplace:${user.tongPlaceUUID}:contractors`);
      }
      break;
      
    case 'ADMIN':
      socket.join('admins');
      socket.join('admin:notifications');
      break;
      
    case 'EMERGENCY_COORDINATOR':
      socket.join('emergency:coordinators');
      // Join all emergency tracking rooms for their sites
      const managedSites = await this.userService.getManagedSites(user.uuid);
      managedSites.forEach(siteUUID => {
        socket.join(`emergency:tracking:${siteUUID}`);
      });
      break;
  }
}
```

## Performance Optimization

### Connection Pool Management

```typescript
// Redis connection optimization
const redisConfig = {
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT),
  // Connection pool settings
  maxRetriesPerRequest: 3,
  retryDelayOnFailover: 100,
  lazyConnect: true,
  keepAlive: 30000,
  // Cluster mode for high availability
  enableOfflineQueue: false,
  maxMemoryPolicy: 'allkeys-lru'
};
```

### Message Batching and Throttling

```typescript
// Message batching for high-frequency updates
class MessageBatcher {
  private batch: Map<string, any[]> = new Map();
  private flushTimer: NodeJS.Timeout;

  addMessage(channel: string, message: any) {
    if (!this.batch.has(channel)) {
      this.batch.set(channel, []);
    }
    
    this.batch.get(channel).push(message);
    
    // Schedule batch flush
    if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flushBatch(), 100);
    }
  }

  private flushBatch() {
    this.batch.forEach((messages, channel) => {
      if (messages.length > 0) {
        this.server.to(channel).emit('batch:update', messages);
      }
    });
    
    this.batch.clear();
    this.flushTimer = null;
  }
}
```

### Memory Usage Optimization

```typescript
// Efficient room management
async cleanupInactiveRooms() {
  const allRooms = this.server.sockets.adapter.rooms;
  
  for (const [roomId, sockets] of allRooms) {
    // Skip socket ID rooms
    if (sockets.size === 1 && sockets.has(roomId)) continue;
    
    // Remove empty rooms
    if (sockets.size === 0) {
      this.server.sockets.adapter.delAll(roomId);
    }
  }
}
```

## Troubleshooting Guide

### Common Issues and Solutions

#### Connection Drops and Reconnection

```typescript
// Client-side reconnection logic
const socket = io('ws://localhost:3000/messages', {
  transports: ['websocket'],
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  maxReconnectionAttempts: 5
});

socket.on('connect', () => {
  console.log('Connected to WebSocket server');
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
  if (reason === 'io server disconnect') {
    // Server initiated disconnect, reconnect manually
    socket.connect();
  }
});
```

#### Redis Connection Issues

```typescript
// Redis connection monitoring and recovery
const redis = new Redis({
  host: 'localhost',
  port: 6379,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true
});

redis.on('error', (error) => {
  logger.error('Redis connection error:', error);
});

redis.on('ready', () => {
  logger.log('Redis connection established');
});

redis.on('reconnecting', () => {
  logger.log('Reconnecting to Redis...');
});
```

#### Memory Leaks Prevention

```typescript
// Proper cleanup on application shutdown
process.on('SIGTERM', async () => {
  logger.log('Shutting down WebSocket server...');
  
  // Close all socket connections
  server.close((err) => {
    if (err) {
      logger.error('Error closing server:', err);
    } else {
      logger.log('Server closed successfully');
    }
  });
  
  // Close Redis connections
  await redis.disconnect();
});
```

#### Performance Monitoring

```typescript
// Socket.IO performance monitoring
setInterval(() => {
  const stats = {
    connectedClients: server.sockets.sockets.size,
    rooms: server.sockets.adapter.rooms.size,
    memoryUsage: process.memoryUsage(),
    uptime: process.uptime()
  };
  
  logger.log('WebSocket Stats:', stats);
  
  // Send to monitoring service
  this.monitoringService.recordMetrics(stats);
}, 30000); // Every 30 seconds
```

This comprehensive guide provides the foundation for implementing, maintaining, and troubleshooting the real-time communication system in the HongTong construction management platform, ensuring reliable emergency response and efficient construction site coordination.