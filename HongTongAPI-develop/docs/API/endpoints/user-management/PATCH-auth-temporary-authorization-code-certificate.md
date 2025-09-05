# PATCH /v1/auth-temporary-authorization-code/certificate/:purpose

## 개요
회원가입 및 비밀번호 재설정 시 발송된 SMS 인증 코드를 검증하는 사용자 인증 확인 API입니다. 한국 건설업계의 전화번호 기반 인증 시스템의 두 번째 단계로, 발송된 5자리 인증 코드의 유효성과 만료 시간을 검증합니다.

## 비즈니스 로직
1. **인증 코드 검색**: 전화번호와 목적으로 최신 인증 코드 조회
2. **Redis 검증**: 캐시된 인증 코드와 입력 코드 비교 검증
3. **만료 시간 검증**: 3분 유효 기간 내 인증 여부 확인
4. **인증 완료 처리**: 성공 시 인증 시간 기록 및 상태 업데이트
5. **보안 강화**: MySQL과 Redis 이중 검증으로 보안 강화

## 데이터 플로우
```
PATCH /v1/auth-temporary-authorization-code/certificate/:purpose
 ↓
AuthTemporaryAuthorizationCodeController.certificate()
 ↓
AuthTemporaryAuthorizationCodeService.updateAuthTemporaryAuthorizationCode()
 ├─ 1. 입력 검증 (전화번호 또는 이메일 중 하나만 입력)
 ├─ 2. 최신 인증 코드 DB 조회 (목적별, 전화번호별)
 ├─ 3. Redis에서 인증 코드 조회
 ├─ 4. 인증 코드 존재 여부 검증 (NOT_FOUND 예외)
 ├─ 5. 만료 시간 검증 (GONE 예외)
 ├─ 6. 인증 완료 시간 기록 (certifiedAt 업데이트)
 └─ 7. 인증된 코드 정보 반환
```

## Request

### Method & Path
- **Method**: `PATCH`
- **Path**: `/v1/auth-temporary-authorization-code/certificate/:purpose`
- **Authentication**: None (Public endpoint with health check)

### Path Parameters
- `purpose`: 인증 목적
  - `SIGN_UP` - 유저 가입 전화번호 인증 확인
  - `RESET_PASSWORD` - 유저 비밀번호 재설정 전화번호 인증 확인

### Headers
```json
{
  "Content-Type": "application/json"
}
```

### Body Schema
```json
{
  "phone": "string",                        // 조건부 필수: 인증 코드를 받은 전화번호
  "email": "string",                        // 조건부 필수: 인증 코드를 받은 이메일 (현재 지원 안 함)
  "code": "string"                          // 필수: 5자리 인증 코드
}
```

**참고**: `phone`과 `email` 중 하나만 입력해야 함. 둘 다 입력 시 400 에러 발생.

### Body Example
```json
{
  "phone": "+821012345678",
  "code": "12345"
}
```

## Response

### Success (201 Created)
```json
{
  "id": 123,
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2025-08-20T03:30:00.000Z",
  "updatedAt": "2025-08-20T03:33:15.000Z",
  "phone": "+821012345678",
  "email": null,
  "code": "12345",
  "purpose": "SIGN_UP",
  "certifiedAt": "2025-08-20T03:33:15.000Z",
  "expired": "2025-08-20T03:33:00.000Z"
}
```

### Error Cases

#### 400 Bad Request (중복 입력)
```json
{
  "error": "Bad Request",
  "message": "Please enter only one method(email or phone) used to generate the authentication code",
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

#### 404 Not Found (인증 코드 미존재)
```json
{
  "error": "Not Found",
  "message": "Not found temporary authorization code",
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

#### 410 Gone (인증 코드 만료)
```json
{
  "error": "Gone",
  "message": "temporary authorization code expired at 2025-08-20T03:33:00.000Z",
  "statusCode": 410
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
  - `auth_temporary_authorization_codes`: `SELECT` (인증 코드 조회)
  - `auth_temporary_authorization_codes`: `UPDATE` (인증 완료 시간 기록)

### MongoDB Collections
- **None**: 이 API는 MySQL 기반 인증 코드 검증

### Redis Cache
- **Key Pattern**: `authorizationCode:GET:+821012345678`
- **Operation**: `GET` (인증 코드 검증)
- **Behavior**: 캐시된 코드와 입력 코드 비교 검증

## Dependencies

### Internal Services
- `AuthTemporaryAuthorizationCodeService`: 인증 코드 검증 로직
- `RedisService`: 캐시된 인증 코드 조회
- `differenceInMilliseconds` (date-fns): 만료 시간 계산

### External Services
- **None**: 순수 내부 검증 로직

### Background Jobs
- **None**: 즉시 처리되는 동기 API

## Security

### Authentication
- **Public Endpoint**: 인증이 필요없는 공개 엔드포인트
- **HealthStatusCheckGuard** 적용: 시스템 상태 검증

### Rate Limiting
- 기본 요청 제한 적용
- 무차별 대입 공격 방지를 위한 제한

### Data Protection
- **이중 검증**: MySQL + Redis 동시 검증으로 보안 강화
- **시간 기반 검증**: 3분 만료로 짧은 유효 기간 유지
- **일회성 사용**: 인증 완료 후 재사용 불가 (certifiedAt 기록)

### Validation Logic
1. 인증 코드 존재 여부 확인
2. Redis 캐시 데이터와 매칭
3. 만료 시간 검증
4. 코드 정확성 검증

## 특별 고려사항

### 보안 메커니즘
- **이중 검증 시스템**: MySQL과 Redis 모두에서 인증 코드 확인
- **시간 기반 만료**: `differenceInMilliseconds`로 정확한 만료 시간 계산
- **최신 코드 우선**: `ORDER BY createdAt DESC`로 최신 인증 코드만 사용

### 에러 처리 분기
- **404 NOT_FOUND**: 인증 코드가 생성되지 않았거나 잘못된 전화번호
- **410 GONE**: 3분 유효 기간 만료 또는 Redis 캐시 만료
- **400 BAD_REQUEST**: 전화번호와 이메일 동시 입력 오류

### 사용자 경험 고려
- 명확한 에러 메시지로 사용자 가이드
- 만료 시간 정보 제공으로 재요청 안내
- 인증 성공 시 상세한 인증 정보 반환

### 성능 최적화
- Redis 캐시 우선 검증으로 빠른 응답
- 최신 코드만 조회하여 DB 부하 최소화
- 트랜잭션 없는 단순 UPDATE로 성능 향상

### 건설업계 특화
- 간단한 5자리 숫자 코드로 현장 작업자 편의성 고려
- 짧은 유효 시간으로 보안성과 사용성 균형
- 전화번호 기반 인증으로 IT 친숙도가 낮은 사용자 지원

---
**관련 API**: 
- `POST /v1/auth-temporary-authorization-code/request-code/:purpose` - SMS 인증 코드 발송
- `POST /v1/users/sign-up` - 사용자 회원가입
- `POST /v1/users/reset-password` - 비밀번호 재설정

**업데이트**: 2025-08-20