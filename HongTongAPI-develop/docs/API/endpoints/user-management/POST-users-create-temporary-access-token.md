# POST /v1/users/create-temporary-access-token

## 개요
회원가입 과정에서 S3 파일 업로드(프로필 이미지, 서명 이미지) 작업을 위한 10분 유효 임시 JWT 토큰을 발급하는 긴급 액세스 API입니다. 이 API는 회원가입 진행 중인 사용자가 파일 업로드 등의 민감한 작업을 수행할 수 있도록 제한된 권한의 임시 토큰을 제공합니다.

## 비즈니스 로직
1. **회원가입 전용**: 가입 완료 후 `state`가 `SIGNATURE_INITIALIZED_AND_COMPLETED`인 사용자는 사용 불가
2. **제한된 권한**: 빈 권한 객체로 구성되어 파일 업로드 등 특정 작업에만 사용 가능
3. **단기 유효성**: 10분 유효로 보안 위험 최소화
4. **전화번호 기반 검증**: 기존 사용자 정보를 전화번호로 검색하여 토큰 발급
5. **S3 업로드 지원**: 유저 서명 초기화, 프로필 이미지 업로드 등에 활용

## 데이터 플로우
```
POST /v1/users/create-temporary-access-token
 ↓
UsersController.createTemporaryAccessToken()
 ↓
UsersService.createTemporaryAccessToken() [트랜잭션 내 실행]
 ├─ 1. 전화번호로 사용자 검색 (User Entity)
 ├─ 2. 사용자 존재 여부 검증 (NOT_FOUND 예외 처리)
 ├─ 3. 프로필 정보 포함하여 사용자 정보 조회
 ├─ 4. 빈 권한 객체 구성 (Contractor, PartnerCompany, TongPlace, Team)
 ├─ 5. JWT 임시 토큰 생성 (10분 유효)
 └─ 6. 임시 토큰 반환
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/users/create-temporary-access-token`
- **Authentication**: None (Public endpoint with health check)

### Headers
```json
{
  "Content-Type": "application/json"
}
```

### Body Schema
```json
{
  "phone": "string"                         // 필수: 사용자 전화번호 (한국 +82 포맷)
}
```

### Body Example
```json
{
  "phone": "+821012345678"
}
```

## Response

### Success (201 Created)
```json
{
  "temporaryAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7InV1aWQiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJwaG9uZSI6Iis4MjEwMTIzNDU2NzgiLCJsb2NhbGUiOiJrby1LUiIsInN0YXRlIjoiU0lHTkFUVVJFX1VOSU5JVElBTElaRUQiLCJwcm9maWxlIjp7InV1aWQiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDEiLCJuYW1lIjoi6rmA7ZiE7J6lIiwiYmlydGhEYXkiOiIxOTg1LTA1LTE1VDAwOjAwOjAwLjAwMFoiLCJnZW5kZXIiOiJNIiwibmF0aW9uYWxpdHkiOiJLUiJ9fSwicGVybWlzc2lvbiI6eyJDb250cmFjdG9yIjp7fSwiUGFydG5lckNvbXBhbnkiOnt9LCJUb25nUGxhY2UiOnt9LCJUZWFtIjp7fX0sImlhdCI6MTY5Mjg2NDAwMCwiaXNzIjoibG9jYWxob3N0IiwiYXVkIjoibG9jYWxob3N0Iiwic3ViIjoiQUNDRVNTX1RPS0VOIiwiZXhwIjoxNjkyODY0NjAwfQ.signature_here"
}
```

### Error Cases

#### 400 Bad Request
```json
{
  "error": "Bad Request",
  "message": "Invalid phone number format",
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
  "message": "Not Found user.",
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
  - `users`: `SELECT` (전화번호 기반 사용자 검색)
  - `profiles`: `SELECT` (사용자 프로필 정보 조회)

### MongoDB Collections
- **None**: 이 API는 MySQL 기반 사용자 검증만 수행

## Dependencies

### Internal Services
- `UsersService`: 사용자 검색 및 임시 토큰 생성 로직
- `JWTUtil`: JWT 임시 토큰 생성 (`createTemporaryJsonWebToken`)
- `executeQueryWithTransaction`: 트랜잭션 처리 유틸리티

### External Services
- **None**: 순수 내부 토큰 발급 처리

### Background Jobs
- **None**: 즉시 처리되는 동기 API

## Security

### Authentication
- **Public Endpoint**: 인증이 필요없는 공개 엔드포인트
- **HealthStatusCheckGuard** 적용: 시스템 상태 검증

### Rate Limiting
- 기본 요청 제한 적용 (구체적 제한 수치는 시스템 설정에 따름)

### Data Protection
- JWT 토큰은 HS256 알고리즘으로 서명
- 10분 단기 만료로 보안 위험 최소화
- 제한된 권한 객체(모든 권한이 빈 객체)로 보안 강화

### Token Specifications
- **Algorithm**: HS256
- **Expiration**: 10분 (`TemporaryTokenExpiresInEnum.ACCESS_TOKEN`)
- **Subject**: `ACCESS_TOKEN`
- **Issuer**: 환경 설정의 HOST 값
- **Payload**: 사용자 정보 + 빈 권한 객체

## 특별 고려사항

### 회원가입 프로세스 통합
- 회원가입 진행 중인 사용자만 대상
- S3 파일 업로드 작업을 위한 인증 토큰 제공
- 유저 서명 초기화 API와 연동

### 보안 제약사항
- 완전 가입 완료 사용자는 사용 불가
- 모든 리소스 권한이 빈 객체로 제한
- 10분 단기 유효로 남용 방지

### 성능 최적화
- 단일 데이터베이스 조회로 빠른 응답
- 트랜잭션 없는 READ-ONLY 작업
- 프로필 정보 포함하여 후속 API 호출 최소화

### 에러 처리
- 사용자 미존재 시 명확한 NOT_FOUND 응답
- JWT 토큰 생성 실패 시 `TokenGenerationException` 처리
- 포괄적인 HTTP 상태 코드 지원

---
**관련 API**: 
- `POST /v1/users/sign-up` - 사용자 회원가입
- `POST /v1/profiles/signatures/initialize` - 유저 서명 초기화
- `POST /v1/files/upload` - 파일 업로드 (S3)

**업데이트**: 2025-08-20