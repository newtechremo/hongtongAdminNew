# Message Gateway Utilities

## Overview

**Location**: `./src/handler/message-gate-way/utils/`  
**Type**: WebSocket communication utilities  
**Priority**: P2 (Supporting functionality)  
**Domain**: Real-time communication infrastructure

The utils component provides essential utility functions for WebSocket communication within the message gateway system. It contains core utilities for acknowledgment handling, platform-specific room management, and AsyncAPI documentation generation.

## Component Structure

```
utils/
├── async-api/                          # AsyncAPI documentation utilities
│   ├── channel-path-generator.ts      # Gateway channel path generation
│   └── docs-utils.ts                  # WebSocket documentation helpers
├── call-ack.ts                        # Acknowledgment callback handler
└── platform-room-id-generator.ts     # Platform-specific room ID generator
```

## Core Implementation

### Acknowledgment Handler

**File**: `call-ack.ts`

```typescript
export const callAck = (payload: any, ack: any) => {
  if (typeof ack === 'function') {
    ack(payload);
    return true;
  }
  return false;
};
```

#### Features:
- **Type Safety**: Validates callback function type before execution
- **Error Prevention**: Prevents runtime errors from invalid callbacks
- **Return Status**: Returns boolean indicating success/failure
- **Payload Forwarding**: Passes payload directly to acknowledgment callback

#### Usage Pattern:
```typescript
// In WebSocket event handler
@SubscribeMessage('event-name')
handleEvent(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
  const result = processEvent(data);
  
  // Safe acknowledgment call
  const ackSent = callAck(result, client.ack);
  if (ackSent) {
    console.log('Acknowledgment sent successfully');
  }
}
```

### Platform Room ID Generator

**File**: `platform-room-id-generator.ts`

```typescript
export const platformRoomIdGenerator = (uuid: string): Array<Room> => {
  if (!isUUID(uuid, 4))
    throw new BadRequestException('platformRoomIdGenerator invalid uuid');
  return Object.values(ConnectPlatformEnum).map(
    (platformValue): Room => `${platformValue}|${uuid}`,
  );
};
```

#### Platform Support:
- **Web**: `web|{uuid}` - 웹 브라우저 클라이언트
- **Android**: `android|{uuid}` - 안드로이드 모바일 앱
- **iOS**: `ios|{uuid}` - iOS 모바일 앱

#### Features:
- **UUID Validation**: Ensures valid UUID v4 format
- **Multi-platform**: Generates room IDs for all supported platforms
- **Error Handling**: Throws `BadRequestException` for invalid UUIDs
- **Type Safety**: Returns strongly-typed `Room` array

#### Room ID Format:
```
{platform}|{uuid}
```

## Technical Architecture

### Type Definitions

#### Room Type
```typescript
export type Room = string;  // From src/types/express.d.ts
```

#### Platform Enum
```typescript
export const ConnectPlatformEnum = {
  web: 'web',
  android: 'android',
  ios: 'ios',
} as const;
export type ConnectPlatform = keyof typeof ConnectPlatformEnum;
```

### Socket Integration
```typescript
export interface RemoSocket extends Socket {
  decodedToken?: TAuthGuardSocketDataTypes;
  platform?: ConnectPlatform;
  tongPlaceData?: {
    tongPlace?: TongPlace;
    permission?: TongPlacePermission;
    attendance?: TongPlaceAttendance;
  };
}
```

## Integration Points

### WebSocket Gateway Usage
```typescript
@WebSocketGateway({
  namespace: '/message-gate-way',
  cors: true,
})
export class MessageGateway {
  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @MessageBody() data: { userUUID: string },
    @ConnectedSocket() client: RemoSocket,
  ) {
    // Generate platform-specific room IDs
    const roomIds = platformRoomIdGenerator(data.userUUID);
    
    // Join all platform rooms
    roomIds.forEach(roomId => {
      client.join(roomId);
    });
    
    // Send acknowledgment
    const ackSent = callAck(
      { message: 'Joined rooms successfully', rooms: roomIds },
      client.ack
    );
    
    return { success: true, rooms: roomIds };
  }
}
```

### Multi-platform Broadcasting
```typescript
// 특정 사용자에게 모든 플랫폼으로 메시지 전송
const broadcastToUser = (userUUID: string, message: any) => {
  const roomIds = platformRoomIdGenerator(userUUID);
  roomIds.forEach(roomId => {
    this.server.to(roomId).emit('notification', message);
  });
};
```

## Business Logic

### Platform-specific Communication
1. **Room Management**: 플랫폼별 독립적인 room 관리
2. **Targeted Broadcasting**: 특정 플랫폼 또는 모든 플랫폼 대상 메시지
3. **Session Isolation**: 플랫폼별 세션 격리

### Acknowledgment Flow
1. **Event Processing**: 클라이언트 이벤트 처리
2. **Result Generation**: 처리 결과 생성
3. **Safe Callback**: 안전한 콜백 호출
4. **Status Tracking**: 성공/실패 상태 추적

## Error Handling

### UUID Validation
```typescript
// Invalid UUID handling
if (!isUUID(uuid, 4)) {
  throw new BadRequestException('platformRoomIdGenerator invalid uuid');
}
```

### Callback Validation
```typescript
// Callback type checking
if (typeof ack === 'function') {
  ack(payload);
  return true;
}
return false;  // Callback is not a function
```

### Exception Types
- **BadRequestException**: UUID 검증 실패 시
- **Type Error**: 잘못된 콜백 타입 (방지됨)
- **Runtime Error**: 무효한 플랫폼 값 (방지됨)

## Performance Considerations

### Lightweight Operations
- **Simple Mapping**: 복잡한 로직 없이 단순 변환
- **Memory Efficient**: 작은 메모리 사용량
- **Fast Execution**: 빠른 실행 시간

### Scalability
- **Stateless Functions**: 상태 저장 없음
- **Multi-platform**: 여러 플랫폼 동시 지원
- **Concurrent Safe**: 동시성 안전

## Reconstruction Guidelines

### Adding New Platforms
```typescript
// 1. ConnectPlatformEnum 확장
export const ConnectPlatformEnum = {
  web: 'web',
  android: 'android',
  ios: 'ios',
  desktop: 'desktop',  // 새 플랫폼 추가
} as const;

// 2. 자동으로 platformRoomIdGenerator에 반영됨
```

### Custom Room ID Formats
```typescript
// 커스텀 룸 ID 생성기
export const customRoomIdGenerator = (
  uuid: string,
  namespace: string
): Array<Room> => {
  if (!isUUID(uuid, 4))
    throw new BadRequestException('Invalid UUID');
  
  return Object.values(ConnectPlatformEnum).map(
    (platform): Room => `${namespace}:${platform}|${uuid}`
  );
};
```

### Enhanced Acknowledgment
```typescript
// 확장된 acknowledgment 처리
export const callAckWithTimeout = (
  payload: any,
  ack: any,
  timeout: number = 5000
): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof ack === 'function') {
      const timer = setTimeout(() => {
        resolve(false);  // Timeout
      }, timeout);
      
      ack(payload, () => {
        clearTimeout(timer);
        resolve(true);   // Success
      });
    } else {
      resolve(false);    // No callback
    }
  });
};
```

## Related Components

### AsyncAPI Documentation
- **Location**: `./utils/async-api/`
- **Relationship**: 자식 컴포넌트, WebSocket API 문서화 담당

### Message Gateway Core
- **Location**: `./src/handler/message-gate-way/`
- **Relationship**: 부모 모듈, 이 유틸리티들을 활용

### Express Types
- **Location**: `./src/types/express.d.ts`
- **Relationship**: 타입 정의 제공, `Room` 타입 정의

### User Enums
- **Location**: `./src/handler/users/enum/connect-type.enum.ts`
- **Relationship**: 플랫폼 타입 정의 제공

## System Context

### Domain Placement
메시지 게이트웨이의 **Communication & Notifications** 도메인 내에서 핵심 유틸리티 역할을 담당합니다. 실시간 통신의 기반이 되는 룸 관리와 콜백 처리를 제공합니다.

### Technology Stack Alignment
- **Socket.IO**: 룸 기반 실시간 통신
- **NestJS WebSocket**: 데코레이터 기반 이벤트 처리
- **class-validator**: UUID 검증
- **TypeScript**: 강타입 시스템으로 안전성 보장

## Use Cases

### Real-time Notifications
```typescript
// 현장 출근 알림을 모든 관련자에게 전송
const notifyAttendanceUpdate = (userUUID: string, attendanceData: any) => {
  const roomIds = platformRoomIdGenerator(userUUID);
  
  roomIds.forEach(roomId => {
    this.server.to(roomId).emit('attendance-update', {
      type: 'attendance',
      data: attendanceData,
      timestamp: new Date()
    });
  });
};
```

### Platform-specific Features
```typescript
// 플랫폼별 기능 제공
const handlePlatformSpecificEvent = (
  client: RemoSocket,
  data: any
) => {
  const platform = client.platform;
  
  if (platform === 'web') {
    // 웹 전용 기능
  } else if (platform === 'android' || platform === 'ios') {
    // 모바일 전용 기능
  }
  
  const result = processEvent(data, platform);
  callAck(result, client.ack);
};
```

### Session Management
```typescript
// 사용자 세션 관리
const manageUserSession = (userUUID: string, action: 'join' | 'leave') => {
  const roomIds = platformRoomIdGenerator(userUUID);
  
  roomIds.forEach(roomId => {
    if (action === 'join') {
      client.join(roomId);
    } else {
      client.leave(roomId);
    }
  });
};
```

## Future Enhancements

### Advanced Room Management
1. **Hierarchical Rooms**: 계층적 룸 구조 (현장 > 팀 > 사용자)
2. **Dynamic Rooms**: 동적 룸 생성 및 관리
3. **Room Permissions**: 룸별 권한 관리

### Enhanced Acknowledgments
4. **Timeout Handling**: 응답 타임아웃 처리
5. **Retry Logic**: 실패 시 재시도 로직
6. **Batch Acknowledgments**: 배치 응답 처리

### Multi-platform Optimization
7. **Platform Detection**: 자동 플랫폼 감지
8. **Adaptive Messaging**: 플랫폼별 최적화된 메시지
9. **Cross-platform Sync**: 플랫폼 간 동기화

### Performance Improvements
10. **Room Caching**: 룸 ID 캐싱
11. **Connection Pooling**: 연결 풀 관리
12. **Message Compression**: 메시지 압축

---

**Documentation Status**: Complete  
**Last Updated**: Current analysis  
**Component Priority**: P2 (Supporting functionality)  
**Maintenance Level**: Standard