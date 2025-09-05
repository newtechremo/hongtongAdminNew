# PATCH /v1/users/update-device-token

## 개요
모바일 디바이스의 FCM(Firebase Cloud Messaging) 푸시 알림을 위한 디바이스 토큰을 업데이트하는 핵심 모바일 애플리케이션 API입니다. Android, iOS, Web 플랫폼 별 디바이스 토큰을 관리하며, 현장 관련 알림, 출입 알림, 긴급상황 알림 등을 수신할 수 있도록 합니다.

## 비즈니스 로직
1. **멀티 플랫폼 지원**: Android (deviceToken), iOS (appleDeviceToken), Web (webDeviceToken) 각각 관리
2. **선택적 식별자**: `userUUID` 또는 `phone` 중 하나를 필수로 제공하여 사용자 식별
3. **부분 업데이트**: 제공된 디바이스 토큰만 업데이트하며 기존 다른 플랫폼 토큰은 유지
4. **FCM 통합**: Firebase 푸시 알림 시스템과 연동하여 실시간 알림 기능 지원
5. **보안 인증**: JWT 사용자 토큰과 헬스체크를 통한 보안 검증 필수

## 데이터 플로우
```
PATCH /v1/users/update-device-token
 ↓
UsersController.updateDeviceToken()
 ├─ 1. 입력 검증 (userUUID 또는 phone 필수)
 ├─ 2. BadRequestException 발생 (둘 다 없는 경우)
 ↓
UsersService.updateDeviceToken()
 ├─ 1. 사용자 식별 (UUID 또는 전화번호 기반)
 ├─ 2. 디바이스 토큰 업데이트 (User Entity)
 ├─ 3. 플랫폼별 토큰 저장 (Android/iOS/Web)
 └─ 4. 업데이트 결과 반환
```

## Request

### Method & Path
- **Method**: `PATCH`
- **Path**: `/v1/users/update-device-token`
- **Authentication**: Bearer Token (JWT User Guard)

### Headers
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Body Schema
```typescript
{
  "userUUID"?: string;           // 선택적: 사용자 UUID (4자리 UUID 형식)
  "phone"?: string;              // 선택적: 사용자 전화번호 (ID 역할)
  "deviceToken"?: string;        // 선택적: Android FCM 디바이스 토큰
  "appleDeviceToken"?: string;   // 선택적: iOS FCM 디바이스 토큰  
  "webDeviceToken"?: string;     // 선택적: Web FCM 디바이스 토큰
}
```

### Body Example
```json
{
  "userUUID": "550e8400-e29b-41d4-a716-446655440000",
  "deviceToken": "fGw3k2dF5E8:APA91bE8m9yKzS3x...",
  "appleDeviceToken": "740f4707bebcf74f9b7c25d48e3358945f6aa01da5ddb387462c7eaf61bb78ad"
}
```

### Validation Rules
- `userUUID` 또는 `phone` 중 **최소 하나는 필수**
- `userUUID`: UUID v4 형식 검증
- 모든 디바이스 토큰 필드는 선택적이며 문자열 형식
- 빈 요청이나 모든 필드가 누락된 경우 400 에러 발생

## Response

### Success (200 OK)
```json
{
  "success": true,
  "message": "Device token updated successfully",
  "updatedFields": ["deviceToken", "appleDeviceToken"]
}
```

### Error Cases

#### 400 Bad Request - 필수 필드 누락
```json
{
  "error": "Bad Request",
  "message": "Bad request. phone or userUUID is required.",
  "statusCode": 400
}
```

#### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Authentication required",
  "statusCode": 401
}
```

#### 403 Forbidden
```json
{
  "error": "Forbidden",
  "message": "Access denied",
  "statusCode": 403
}
```

#### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "User not found",
  "statusCode": 404
}
```

#### 408 Request Timeout
```json
{
  "error": "Request Timeout",
  "message": "Request timeout",
  "statusCode": 408
}
```

#### 409 Conflict
```json
{
  "error": "Conflict",
  "message": "Request conflicts with current state",
  "statusCode": 409
}
```

#### 429 Too Many Requests
```json
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded. Please try again later",
  "statusCode": 429
}
```

#### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "An internal server error occurred",
  "statusCode": 500
}
```

#### 503 Service Unavailable
```json
{
  "error": "Service Unavailable",
  "message": "일시적 장애",
  "statusCode": 503
}
```

## Database Operations

### MySQL Tables
- **Primary Operations**:
  - `users`: `UPDATE` (디바이스 토큰 필드 업데이트)
    - `deviceToken`: Android FCM 토큰 저장
    - `appleDeviceToken`: iOS FCM 토큰 저장  
    - `webDeviceToken`: Web FCM 토큰 저장
  - `users`: `SELECT` (사용자 식별 및 검색)

### MongoDB Collections
- **None**: 이 API는 MySQL 기반 사용자 정보 업데이트만 수행

## Dependencies

### Internal Services
- `UsersService.updateDeviceToken()`: 디바이스 토큰 업데이트 비즈니스 로직
- `HealthStatusCheckGuard`: 시스템 상태 검증
- `JWTUserGuard`: 사용자 인증 검증

### External Services
- **Firebase Cloud Messaging (FCM)**: 푸시 알림 전송 서비스
- **AWS Cognito**: 사용자 인증 통합 (간접적)

### Background Jobs
- **None**: 동기적으로 즉시 처리되는 API

## Security

### Authentication
- **JWT User Authentication**: 필수 사용자 토큰 검증
- **Health Status Check**: 시스템 상태 확인
- **Bearer Token**: Authorization 헤더 필수

### Authorization
- 인증된 사용자만 자신의 디바이스 토큰 업데이트 가능
- 관리자 권한 불필요 (개인 정보 수정)

### Rate Limiting
- 기본 요청 제한 적용
- 과도한 요청 시 429 응답

### Data Protection
- JWT 토큰을 통한 사용자 신원 보장
- 디바이스 토큰은 FCM 규격에 따른 안전한 토큰 형식

## 사용 사례

### 모바일 앱 설치/업데이트 시
```bash
curl -X PATCH "/v1/users/update-device-token" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userUUID": "550e8400-e29b-41d4-a716-446655440000",
    "deviceToken": "fGw3k2dF5E8:APA91bE8m9yKzS3x..."
  }'
```

### 웹 애플리케이션 알림 설정
```bash
curl -X PATCH "/v1/users/update-device-token" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+821012345678",
    "webDeviceToken": "BKn3k2dF5E8:APA91bE8m9yKzS3x..."
  }'
```

### iOS 기기 토큰 업데이트
```javascript
const updateToken = async (appleDeviceToken) => {
  const response = await fetch('/v1/users/update-device-token', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      userUUID: currentUser.uuid,
      appleDeviceToken: appleDeviceToken
    })
  });
  return response.json();
};
```

## 특별 고려사항

### 푸시 알림 통합
- FCM을 통한 현장 출입 알림
- 긴급상황 알림 (Emergency Siren)
- 업무 승인 요청 알림
- 안전교육 알림

### 멀티 플랫폼 지원
- 동일 사용자가 여러 디바이스 사용 시 모든 토큰 유지
- 플랫폼별 독립적인 토큰 관리
- 기존 토큰을 덮어쓰지 않고 선택적 업데이트

### 성능 최적화
- 단일 데이터베이스 UPDATE 쿼리로 빠른 응답
- 토큰 검증 없이 저장 (FCM에서 유효성 검증)
- 불필요한 조회 없이 직접 업데이트

### 에러 처리
- 필수 식별자 누락 시 명확한 에러 메시지
- 사용자 미존재 시 404 응답
- 토큰 형식 오류도 허용 (FCM이 검증)

---
**관련 API**: 
- `POST /v1/users/sign-out/:connectPlatform` - 플랫폼별 로그아웃 및 토큰 제거
- `POST /v1/emergency-sirens` - 긴급상황 알림 발송
- `POST /v1/tong-place-attendances` - 출입 알림 발송

**업데이트**: 2025-08-26