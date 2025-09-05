# Message Gateway AsyncAPI Utilities

## Overview

**Location**: `./src/handler/message-gate-way/utils/async-api/`  
**Type**: WebSocket API documentation utilities  
**Priority**: P2 (Supporting functionality)  
**Domain**: Real-time communication documentation

The async-api utilities provide helper functions for generating WebSocket API documentation using the `nestjs-asyncapi` library. This component addresses specific limitations in the AsyncAPI documentation generation for WebSocket gateways in the 현장통 (HongTong) system.

## Component Structure

```
async-api/
├── channel-path-generator.ts    # Gateway channel path generation
└── docs-utils.ts                # WebSocket documentation helpers
```

## Core Implementation

### Channel Path Generator

**File**: `channel-path-generator.ts`

```typescript
export const channelPathGenerator = (
  eventBasePath: string,
  gateWayName?:
    | 'RootGateway'
    | 'TongPlaceGateway' 
    | 'TongPlacesApproveAttendancesGateway'
    | string,
) => {
  const defaultGateWayName = 'RootGateway';
  if (!gateWayName) return `${defaultGateWayName}:${eventBasePath}`;
  return `${gateWayName}:${eventBasePath}`;
};
```

#### Purpose & Context
- **Problem**: `nestjs-asyncapi` 모듈에서 게이트웨이별 문서 분리가 잘 이루어지지 않음
- **Solution**: 게이트웨이별 이벤트 경로를 명시적으로 생성하여 문서화 개선
- **Format**: `{GatewayName}:{EventPath}` 형태로 채널 경로 생성

#### Supported Gateways
- **RootGateway**: 기본 게이트웨이 (default)
- **TongPlaceGateway**: 현장 관련 실시간 이벤트
- **TongPlacesApproveAttendancesGateway**: 현장 출근 승인 관련 이벤트
- **Custom**: 확장 가능한 문자열 타입 지원

### Documentation Utilities

**File**: `docs-utils.ts`

#### Message Type Definitions

```typescript
export type RemoWSDocsPayloadMessageType =
  | (OneAsyncApiMessage & receiveDocsType)  // __type: 0
  | (OneAsyncApiMessage & sendDocsType)     // __type: 1
  | (OneAsyncApiMessage & ackDocsType);     // __type: 2
```

#### Core Documentation Functions

##### 1. Receive Payload Documentation
```typescript
export const generateReceivePayloadForDocs = (
  gateWayNames: Array<string>,
  payload: any,
): OneAsyncApiMessage & receiveDocsType
```
- **Purpose**: 클라이언트로부터 Subscribe 할 때 받는 페이로드 문서화
- **Name Format**: `{gateWayNames} 클라이언트 요청시 보내는 파라미터 payload`
- **Type**: 0 (receive)

##### 2. Send Payload Documentation
```typescript
export const generateSendPayloadForDocs = (
  gateWayNames: Array<string>,
  payload: any,
): OneAsyncApiMessage & sendDocsType
```
- **Purpose**: 클라이언트들에게 Publish 할 때 보내는 페이로드 문서화
- **Name Format**: `{gateWayNames} 퍼블리시 되는 payload`
- **Type**: 1 (send)

##### 3. Acknowledgment Payload Documentation
```typescript
export const generateAckPayloadForDocs = (
  gateWayNames: Array<string>,
  payload: any,
): OneAsyncApiMessage & ackDocsType
```
- **Purpose**: 이벤트 핸들러 호출에 따른 ACK 페이로드 문서화
- **Name Format**: `{gateWayNames} Ack 로 반환되는 payload`
- **Type**: 2 (ack)

##### 4. Format Socket Payload Documentation
```typescript
export const generateFormatSocketPayloadDocs = (
  ...others: RemoWSDocsPayloadMessageType[]
): OneAsyncApiMessage[]
```

**Features**:
- **Validation**: 최대 3가지 종류의 문서만 허용 (receive, send, ack)
- **Deduplication**: 중복된 종류의 문서 삽입 방지
- **Sorting**: 타입별 정렬 (0: receive, 1: send, 2: ack)
- **Type Cleanup**: 내부 `__type` 필드 제거 후 반환

## Technical Architecture

### AsyncAPI Integration
- **Library**: `nestjs-asyncapi` 패키지 활용
- **Interface**: `OneAsyncApiMessage` 인터페이스 확장
- **Documentation**: Swagger-like 문서화 지원

### Type Safety
- **Union Types**: 세 가지 메시지 타입의 합집합
- **Type Guards**: `__type` 필드로 타입 구분
- **Validation**: 컴파일 시점 및 런타임 검증

## Integration Points

### Message Gateway Module
- **Usage**: WebSocket 게이트웨이 클래스에서 문서화 데코레이터와 함께 사용
- **Documentation**: `@AsyncApiOperationId`, `@AsyncApiSub`, `@AsyncApiPub` 등과 연계

### Gateway Classes
```typescript
// 사용 예시
@AsyncApiOperationId({
  operationId: channelPathGenerator('attendance-update', 'TongPlaceGateway'),
  summary: '출근 상태 업데이트',
  message: generateFormatSocketPayloadDocs(
    generateReceivePayloadForDocs(['TongPlaceGateway'], AttendanceUpdateDto),
    generateSendPayloadForDocs(['TongPlaceGateway'], AttendanceStatusResponse),
    generateAckPayloadForDocs(['TongPlaceGateway'], RemoSocketBaseSuccessResponse)
  )
})
```

## Business Logic

### Documentation Generation Process
1. **Channel Path**: 게이트웨이별 고유 채널 경로 생성
2. **Payload Types**: 요청, 응답, 확인 메시지 타입 정의
3. **Message Creation**: 각 타입별 문서 메시지 생성
4. **Format & Validation**: 중복 제거, 정렬, 타입 정리

### Use Cases
- **API Documentation**: 실시간 WebSocket API 문서 자동 생성
- **Client Integration**: 클라이언트 개발자를 위한 명확한 인터페이스 제공
- **Testing**: WebSocket 이벤트 테스트 케이스 생성 지원

## Error Handling

### Validation Errors
```typescript
// 최대 3가지 종류 초과 시
throw new Error('최대 3가지 종류의 문서만 삽입 가능. receive, send, ack');

// 중복 타입 삽입 시
throw new Error('중복된 종류의 문서는 삽입 가능하지 않음.');
```

### Type Safety
- **Compile-time**: TypeScript 타입 검증
- **Runtime**: 명시적 에러 처리
- **Gateway Names**: 배열 형태로 다중 게이트웨이 지원

## Performance Considerations

### Lightweight Processing
- **Simple Functions**: 복잡한 로직 없이 단순 변환
- **Memory Efficient**: 대용량 데이터 처리 없음
- **Build-time**: 문서 생성은 빌드 시점에 처리

### Scalability
- **Stateless**: 상태 저장 없는 순수 함수
- **Extensible**: 새로운 게이트웨이 타입 쉽게 추가 가능
- **Modular**: 각 함수가 독립적으로 사용 가능

## Reconstruction Guidelines

### Adding New Gateway Types
```typescript
// channel-path-generator.ts 확장
export const channelPathGenerator = (
  eventBasePath: string,
  gateWayName?:
    | 'RootGateway'
    | 'TongPlaceGateway'
    | 'TongPlacesApproveAttendancesGateway'
    | 'NewGatewayType'  // 새로운 게이트웨이 타입 추가
    | string,
) => {
  // 기존 로직 유지
};
```

### Creating Custom Documentation Functions
```typescript
// 커스텀 문서화 함수 예시
export const generateCustomPayloadForDocs = (
  gateWayNames: Array<string>,
  payload: any,
  customType: number,
): OneAsyncApiMessage & CustomDocsType => {
  return {
    name: `${gateWayNames.toString()} 커스텀 payload`,
    payload,
    __type: customType,
  };
};
```

### Gateway Documentation Pattern
```typescript
// 게이트웨이 클래스에서의 사용 패턴
@WebSocketGateway({
  namespace: '/message-gate-way',
  cors: true,
})
export class MessageGateway {
  @AsyncApiOperationId({
    operationId: channelPathGenerator('event-name', 'TongPlaceGateway'),
    summary: '이벤트 설명',
    message: generateFormatSocketPayloadDocs(
      generateReceivePayloadForDocs(['TongPlaceGateway'], RequestDto),
      generateSendPayloadForDocs(['TongPlaceGateway'], ResponseDto),
      generateAckPayloadForDocs(['TongPlaceGateway'], AckDto)
    )
  })
  @SubscribeMessage('event-name')
  handleEvent(@MessageBody() data: RequestDto) {
    // 이벤트 처리 로직
  }
}
```

## Related Components

### Message Gateway Core
- **Location**: `./src/handler/message-gate-way/`
- **Relationship**: 부모 모듈, 이 유틸리티를 활용하여 WebSocket 문서화

### Documentation Infrastructure
- **nestjs-asyncapi**: 외부 라이브러리, AsyncAPI 문서 생성 기반
- **Swagger**: REST API 문서화와 일관된 패턴 유지

### Gateway Implementations
- **RootGateway**: 기본 WebSocket 게이트웨이
- **TongPlaceGateway**: 현장 관련 실시간 이벤트
- **TongPlacesApproveAttendancesGateway**: 출근 승인 관련 이벤트

## System Context

### Domain Placement
메시지 게이트웨이의 **Communication & Notifications** 도메인 내에서 문서화 지원 역할을 담당합니다. 실시간 통신 기능 자체보다는 해당 기능의 문서화를 위한 유틸리티입니다.

### Technology Stack Alignment
- **NestJS AsyncAPI**: `nestjs-asyncapi` 패키지 활용
- **TypeScript**: 강타입 시스템으로 안전한 문서 생성
- **WebSocket**: Socket.IO 기반 실시간 통신 문서화
- **Documentation**: Swagger와 유사한 문서화 패턴

## Limitations & Workarounds

### nestjs-asyncapi 모듈 제한사항
- **Gateway Separation**: 게이트웨이별 문서 분리 미흡
- **Custom Naming**: 자동 생성 이름이 현장통 요구사항에 맞지 않음
- **Korean Support**: 한국어 문서화 지원 필요

### 해결 방안
- **Channel Path Generator**: 명시적 게이트웨이 구분
- **Custom Name Format**: 한국어 설명이 포함된 이름 생성
- **Type-based Organization**: 메시지 타입별 체계적 분류

## Future Enhancements

### Documentation Improvements
1. **Auto-generation**: 게이트웨이 클래스 스캔을 통한 자동 문서 생성
2. **Validation**: 더 엄격한 페이로드 검증 및 타입 체크
3. **Internationalization**: 다국어 문서 지원

### Integration Enhancements
4. **Testing Framework**: 문서 기반 자동 테스트 생성
5. **Client SDK**: 문서를 기반으로 클라이언트 SDK 생성
6. **Real-time Validation**: 런타임 메시지 검증

### Performance Optimizations
7. **Caching**: 문서 생성 결과 캐싱
8. **Lazy Loading**: 필요 시점에만 문서 생성
9. **Compression**: 대용량 문서 압축 지원

---

**Documentation Status**: Complete  
**Last Updated**: Current analysis  
**Component Priority**: P2 (Supporting functionality)  
**Maintenance Level**: Standard