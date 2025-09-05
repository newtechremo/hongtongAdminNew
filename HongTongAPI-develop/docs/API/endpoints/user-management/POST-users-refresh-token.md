# POST /v1/users/refresh-access-token

## 개요
만료된 JWT AccessToken을 RefreshToken을 사용하여 갱신하는 API입니다. 사용자의 로그인 세션을 유지하고, 보안성을 위해 주기적으로 토큰을 교체하는 중요한 인증 관리 엔드포인트입니다.

## 비즈니스 로직
1. **토큰 생명주기 관리**: AccessToken(24시간), RefreshToken(30일) 교체 정책
2. **무중단 서비스**: 사용자 재로그인 없이 지속적인 서비스 이용 보장
3. **보안 강화**: 토큰 회전(Token Rotation) 통한 보안 위험 최소화
4. **다중 디바이스 지원**: 각 플랫폼별 독립적인 토큰 관리
5. **감사 추적**: 모든 토큰 갱신 이력 기록 및 모니터링

## 데이터 플로우
```
POST /v1/users/refresh-access-token
 ↓
UsersController.refreshAccessToken()
 ↓
UsersService.refreshAccessToken()
 ↓
[토큰 갱신 프로세스]
 ├─ 1. RefreshToken 검증
 │   ├─ JWT 서명 검증
 │   ├─ 토큰 만료 시간 확인
 │   ├─ 토큰 블랙리스트 확인 (Redis)
 │   └─ 토큰 무결성 검증
 ├─ 2. 사용자 정보 확인
 │   ├─ Token payload에서 userUUID 추출
 │   ├─ User Entity 조회
 │   ├─ 사용자 상태 검증 (ACTIVE)
 │   └─ 계정 잠금 상태 확인
 ├─ 3. 기존 토큰 무효화
 │   ├─ 기존 RefreshToken Redis 블랙리스트 추가
 │   ├─ 기존 AccessToken 즉시 무효화
 │   └─ 토큰 세션 정리
 ├─ 4. 새로운 토큰 생성
 │   ├─ 새로운 AccessToken 생성 (24시간)
 │   ├─ 새로운 RefreshToken 생성 (30일)
 │   ├─ 토큰 페어 Redis 저장
 │   └─ 사용자 권한 정보 포함
 ├─ 5. 디바이스 정보 업데이트
 │   ├─ 마지막 토큰 갱신 시간 기록
 │   ├─ 디바이스별 토큰 매핑 업데이트
 │   └─ IP 주소 및 User-Agent 기록
 └─ 6. 응답 반환
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/users/refresh-access-token`
- **Authentication**: None (RefreshToken 기반 검증)

### Headers
```json
{
  "Content-Type": "application/json",
  "User-Agent": "HyeonJangTong-Mobile/1.2.3 (Android 12)",
  "X-Device-ID": "unique-device-identifier"
}
```

### Body Schema
```json
{
  "accessToken": "string",              // 필수: 갱신할 AccessToken
  "refreshToken": "string"              // 필수: 유효한 RefreshToken
}
```

### Body Example
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJpYXQiOjE2OTIzNDU2MDAsImV4cCI6MTY5NDkzNzYwMH0...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJpYXQiOjE2OTIzNDU2MDAsImV4cCI6MTY5NDkzNzYwMH0..."
}
```

## Response

### Success (200 OK)
```json
{
  "user": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "phone": "+821012345678",
    "locale": "ko-KR",
    "state": "ACTIVE",
    "isAdmin": false,
    "adminRole": null
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 86400,                   // AccessToken 유효시간 (초 단위)
  "refreshExpiresIn": 2592000,          // RefreshToken 유효시간 (초 단위)
  "tokenType": "Bearer",
  "issuedAt": "2024-08-20T03:30:00.000Z",
  "permissions": {
    "tongPlacePermissions": [
      {
        "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440005",
        "permissionState": "GRANTED"
      }
    ],
    "contractorPermissions": [
      {
        "contractorUUID": "550e8400-e29b-41d4-a716-446655440007", 
        "permissionState": "GRANTED"
      }
    ],
    "partnerCompanyPermissions": [],
    "teamPermissions": []
  }
}
```

### Error Cases

#### 400 Bad Request - Invalid Token Format
```json
{
  "error": "Bad Request",
  "message": "Invalid refresh token format",
  "statusCode": 400
}
```

#### 401 Unauthorized - Token Expired
```json
{
  "error": "Unauthorized", 
  "message": "Refresh token has expired",
  "statusCode": 401,
  "errorCode": "TOKEN_EXPIRED"
}
```

#### 401 Unauthorized - Token Revoked
```json
{
  "error": "Unauthorized",
  "message": "Refresh token has been revoked",
  "statusCode": 401,
  "errorCode": "TOKEN_REVOKED"
}
```

#### 403 Forbidden - Account Suspended
```json
{
  "error": "Forbidden",
  "message": "User account is suspended", 
  "statusCode": 403,
  "errorCode": "ACCOUNT_SUSPENDED"
}
```

#### 404 Not Found - User Not Found
```json
{
  "error": "Not Found",
  "message": "User associated with token not found",
  "statusCode": 404
}
```

#### 429 Too Many Requests
```json
{
  "error": "Too Many Requests",
  "message": "Token refresh rate limit exceeded",
  "statusCode": 429,
  "retryAfter": 60
}
```

## Database Operations

### MySQL Tables
- **Select Operations**:
  - `users`: 사용자 정보 및 상태 확인
    - `SELECT uuid, phone, state, isAdmin, adminRole WHERE uuid = ?`
  - `tong_place_permissions`: 현장 권한 정보 조회
  - `contractor_permissions`: 개인사업자 권한 정보 조회
  - `partner_company_permissions`: 협력업체 권한 정보 조회
  - `team_permissions`: 팀 권한 정보 조회

- **Update Operations**:
  - `users`: 디바이스 토큰 갱신, 마지막 토큰 갱신 시간 업데이트
    - `UPDATE users SET deviceToken = ?, lastTokenRefresh = ? WHERE uuid = ?`

### Redis Operations
- **Set Operations**:
  - `token_blacklist:{refreshToken}`: 무효화된 RefreshToken 블랙리스트
  - `token_pairs:{userUUID}`: 사용자별 활성 토큰 쌍 저장
  - `refresh_rate_limit:{userUUID}`: 토큰 갱신 속도 제한 카운터

- **Get Operations**:
  - `token_blacklist:{refreshToken}`: 토큰 블랙리스트 확인
  - `user_sessions:{userUUID}`: 사용자 세션 정보 조회

### MongoDB Collections
- **Insert Operations**:
  - `token_refresh_logs`: 토큰 갱신 이력 로그
  - `security_events`: 의심스러운 토큰 갱신 패턴 기록

## Dependencies

### Internal Services
- `UsersService`: 사용자 정보 관리 및 토큰 검증
- `JWTUtil`: JWT 토큰 생성, 검증, 파싱
- `RedisService`: 토큰 블랙리스트 및 세션 관리
- `PermissionsService`: 사용자 권한 정보 조회

### External Services
- **Redis**: 토큰 상태 관리 및 세션 스토어
- **AWS CloudWatch**: 토큰 갱신 패턴 모니터링

### Background Jobs
- **토큰 정리 작업**: 만료된 토큰 블랙리스트 정리 (매일 실행)
- **의심스러운 활동 감지**: 비정상적인 토큰 갱신 패턴 알림

## Security

### Authentication
- **RefreshToken 검증**: JWT 서명 및 페이로드 검증

### Token Security
1. **토큰 회전**: 매번 갱신 시 새로운 토큰 쌍 발급
2. **블랙리스트 관리**: 사용된 RefreshToken 즉시 무효화
3. **Rate Limiting**: 사용자당 분당 5회 갱신 제한
4. **디바이스 바인딩**: 토큰과 디바이스 ID 연결
5. **IP 추적**: 토큰 갱신 IP 변경 감지

### Security Monitoring
- 비정상적인 토큰 갱신 패턴 감지
- 지리적으로 다른 위치에서의 동시 갱신 알림
- 짧은 시간 내 반복 갱신 시도 모니터링

### Data Protection
- RefreshToken은 httpOnly 쿠키로 저장 권장
- 토큰 페이로드 최소화 (민감정보 제외)
- 모든 토큰 통신 HTTPS 강제

## 특별 고려사항

### 사용자 경험
- **매끄러운 갱신**: 사용자가 인지하지 못하도록 자동 갱신
- **오프라인 지원**: 네트워크 복구 시 자동 토큰 갱신 시도
- **다중 디바이스**: 각 디바이스별 독립적인 토큰 관리

### 성능 최적화
- Redis 기반 빠른 토큰 검증
- 토큰 페이로드 최소화로 네트워크 부하 감소
- 권한 정보 캐싱으로 DB 조회 최소화

### 규제 준수
- **개인정보보호법**: 토큰 갱신 로그 보관 기간 준수
- **정보통신망법**: 사용자 인증 정보 보호 기준 적용
- **GDPR**: 유럽 사용자 토큰 데이터 처리 기준

### 장애 대응
- Redis 장애 시 MySQL 기반 폴백 메커니즘
- 토큰 갱신 실패 시 재시도 로직
- 대량 토큰 갱신 시 부하 분산

---
**관련 API**:
- `POST /v1/users/sign-in` - 초기 토큰 발급
- `POST /v1/users/sign-out/:platform` - 토큰 무효화
- `GET /v1/users/profiles` - 갱신된 토큰으로 프로필 조회

**업데이트**: 2025-08-20

---
## ⚠️ 검증 완료 - 수정 필요 (2025-08-29)

### 검증 결과
- **컨트롤러 메서드**: `UsersController.refreshAccessToken()` ✅ 일치
- **HTTP 메서드**: `POST` ✅ 일치
- **경로**: `/v1/users/refresh-access-token` ⚠️ 수정됨 (기존: `/v1/users/refresh-token`)
- **요청 DTO**: `RefreshAccessTokenBodyDTO` ⚠️ 수정됨
- **가드 적용**: `HealthStatusCheckGuard` ✅ 확인됨
- **트랜잭션 처리**: `executeQueryWithTransaction` 사용 ✅ 확인됨

### 주요 수정 사항
1. **경로 변경**: `/v1/users/refresh-token` → `/v1/users/refresh-access-token`
2. **요청 구조 변경**: 
   - 기존: `{refreshToken, deviceToken, appleDeviceToken, webDeviceToken}`
   - 실제: `{accessToken, refreshToken}` (deviceToken 필드들 없음)
3. **DTO 이름**: `RefreshAccessTokenBodyDTO` 사용

### 검증 내용
1. 실제 엔드포인트는 `/refresh-access-token`이며 문서와 다름
2. 실제 DTO는 accessToken과 refreshToken 두 필드만 포함
3. 디바이스 토큰 관련 필드는 실제 구현에 없음
4. 컨트롤러 메서드명과 비즈니스 로직은 문서 설명과 일치

**검증자**: Claude Code Assistant  
**검증 일시**: 2025-08-29 16:30:00