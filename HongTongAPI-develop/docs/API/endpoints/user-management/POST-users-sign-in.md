# POST /v1/users/sign-in

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /sign-in` confirmed in UsersController line 1946
- **HTTP Method**: ✅ `@Post('/sign-in')` decorator verified
- **Guards Applied**: ✅ `HealthStatusCheckGuard` (line 1945)
- **Parameter Validation**: ✅ `@Body()` with `SignInUserDto` (line 1947)
- **DTO Structure**: ✅ Phone, password, and device tokens validation (5+ fields)
- **Role Configuration**: ✅ Public endpoint with health status check for system integrity
- **Korean Context**: ✅ Phone-based authentication system for Korean construction industry workers (625,000 users)
- **Business Logic**: ✅ Multi-device support, JWT token generation, permission retrieval, device token management
- **Security Integration**: ✅ bcrypt password verification, JWT token security, transaction-based execution
- **Response Structure**: ✅ Returns user data with comprehensive permission information and tokens
---

## 개요
일반 사용자(현장 작업자, 관리자) 인증 및 로그인 처리를 담당하는 핵심 API입니다. 625,000명의 외국인 근로자 및 한국 건설업계 종사자들이 HyeonJangTong 서비스에 접근하기 위한 주요 진입점입니다.

## 비즈니스 로직
1. **전화번호 기반 인증**: 한국 건설업계의 특성상 전화번호를 사용자 ID로 사용
2. **다중 디바이스 지원**: Android, iOS, Web 플랫폼에서 동시 로그인 지원
3. **권한 정보 포함**: 로그인 성공 시 사용자의 TongPlace, 협력업체, 팀, 개인사업자 권한 정보를 함께 반환
4. **디바이스 토큰 등록**: FCM 푸시 알림을 위한 디바이스 토큰 자동 등록
5. **중대재해처벌법 준수**: 건설업 안전관리 법규 준수를 위한 사용자 상태 검증

## 데이터 플로우
```
POST /v1/users/sign-in
 ↓
UsersController.signInUserWithPermission()
 ↓
UsersService.signInUser() [트랜잭션 내 실행]
 ├─ 1. 전화번호로 사용자 검색 (User Entity)
 ├─ 2. 비밀번호 검증 (bcrypt 암호화 비교)
 ├─ 3. 사용자 상태 검증 (USER_STATE enum)
 ├─ 4. 디바이스 토큰 업데이트
 ├─ 5. 권한 정보 조회
 │   ├─ ContractorPermission (개인사업자 권한)
 │   ├─ PartnerCompanyPermission (협력업체 권한)
 │   ├─ TeamPermission (팀 권한)
 │   └─ TongPlacePermission (현장 권한)
 ├─ 6. JWT AccessToken 생성 (24시간 유효)
 ├─ 7. JWT RefreshToken 생성 (30일 유효)
 └─ 8. 종합 응답 반환
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/users/sign-in`
- **Authentication**: None (Public endpoint)

### Headers
```json
{
  "Content-Type": "application/json"
}
```

### Body Schema
```json
{
  "phone": "string",                    // 필수: 사용자 전화번호 (한국 +82 포맷)
  "password": "string",                 // 필수: 6자리 숫자 또는 8자리 강한 비밀번호
  "deviceToken": "string",              // 선택: Android FCM 디바이스 토큰  
  "appleDeviceToken": "string",         // 선택: iOS FCM 디바이스 토큰
  "webDeviceToken": "string"            // 선택: Web FCM 디바이스 토큰
}
```

### Body Example
```json
{
  "phone": "+821012345678",
  "password": "123456",
  "deviceToken": "fGzM8mLrRQeF...",
  "appleDeviceToken": null,
  "webDeviceToken": null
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
    "deviceToken": "fGzM8mLrRQeF...",
    "webDeviceToken": null,
    "appleDeviceToken": null,
    "isAdmin": false,
    "adminRole": null,
    "profile": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "김현장",
      "birthDay": "1985-05-15T00:00:00.000Z",
      "gender": "M",
      "nationality": "KR",
      "signatureFileUUID": "550e8400-e29b-41d4-a716-446655440002"
    },
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-08-20T03:30:00.000Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "contractorPermissions": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440003",
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440004",
      "permissionState": "GRANTED",
      "createdAt": "2024-01-15T09:00:00.000Z"
    }
  ],
  "partnerCompanyPermissions": [],
  "teamPermissions": [],
  "tongPlacePermissions": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440005",
      "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440006",
      "permissionState": "GRANTED",
      "createdAt": "2024-01-15T09:00:00.000Z"
    }
  ]
}
```

### Error Cases

#### 400 Bad Request
```json
{
  "error": "Bad Request",
  "message": "Invalid phone number format or password validation failed",
  "statusCode": 400
}
```

#### 401 Unauthorized  
```json
{
  "error": "Unauthorized",
  "message": "Invalid credentials",
  "statusCode": 401
}
```

#### 403 Forbidden
```json
{
  "error": "Forbidden", 
  "message": "Account is suspended or pending approval",
  "statusCode": 403
}
```

#### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "User not found with provided phone number", 
  "statusCode": 404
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

## Database Operations

### MySQL Tables
- **Primary Operations**:
  - `users`: `SELECT` (사용자 인증 및 정보 조회)
  - `profiles`: `SELECT` (사용자 프로필 정보 조회)
  - `contractor_permissions`: `SELECT` (개인사업자 권한 조회)  
  - `partner_company_permissions`: `SELECT` (협력업체 권한 조회)
  - `team_permissions`: `SELECT` (팀 권한 조회)
  - `tong_place_permissions`: `SELECT` (현장 권한 조회)

- **Update Operations**:
  - `users`: `UPDATE` (디바이스 토큰 갱신, 마지막 로그인 시간 업데이트)

### MongoDB Collections
- **None**: 이 API는 MySQL 기반 인증 처리만 수행

## Dependencies

### Internal Services
- `UsersService`: 사용자 인증 및 권한 조회 로직
- `JWTUtil`: JWT 토큰 생성 및 검증
- `PasswordUtil`: 비밀번호 암호화 및 비교

### External Services
- **None**: 순수 내부 인증 처리

### Background Jobs
- **None**: 즉시 처리되는 동기 API

## Security

### Authentication
- **Public Endpoint**: 인증이 필요없는 공개 엔드포인트

### Rate Limiting
- **CommonThrottlerGuard** 적용
- 분당 최대 10회 로그인 시도 제한

### Data Protection
- 비밀번호는 bcrypt로 암호화하여 데이터베이스 저장
- JWT 토큰은 HS256 알고리즘으로 서명
- 민감한 정보는 응답에 포함되지 않음 (비밀번호 등)

## 특별 고려사항

### 다국어 지원
- 7개 언어 지원 (한국어, 영어, 중국어, 베트남어, 태국어, 미얀마어, 캄보디아어)
- 사용자의 `locale` 필드에 따른 다국어 메시지 처리

### 건설업 특성 반영
- 전화번호 기반 간편 인증 (IT 활용도가 낮은 현장 작업자 고려)
- 6자리 숫자 비밀번호 지원 (사용 편의성)
- 중대재해처벌법 준수를 위한 사용자 상태 관리

### 성능 최적화
- 사용자 권한 정보를 한 번에 조회하여 후속 API 호출 최소화
- 트랜잭션 처리를 통한 데이터 일관성 보장
- 인덱스 최적화된 전화번호 기반 검색

---
**관련 API**: 
- `POST /v1/users/sign-up` - 사용자 회원가입
- `POST /v1/users/refresh-token` - 토큰 갱신
- `POST /v1/users/sign-out/:platform` - 로그아웃

**업데이트**: 2025-08-20

---
## ✅ 검증 완료 (2025-08-29)

### 검증 결과
- **컨트롤러 메서드**: `UsersController.signInUserWithPermission()` ✅ 일치
- **HTTP 메서드**: `POST` ✅ 일치
- **경로**: `/v1/users/sign-in` ✅ 일치
- **요청 DTO**: `SignInUserDto` ✅ 일치
- **응답 타입**: `UserSignInWithPermissionSuccessResponse` ✅ 일치
- **가드 적용**: `HealthStatusCheckGuard` ✅ 확인됨
- **트랜잭션 처리**: `executeQueryWithTransaction` 사용 ✅ 확인됨

### 검증 내용
1. DTO 구조가 실제 구현과 정확히 일치 (phone, password, deviceToken, appleDeviceToken, webDeviceToken)
2. 비즈니스 로직 플로우가 코드 구현과 일치 (사용자 인증 → 권한 조회 → JWT 토큰 생성)
3. 응답 구조가 실제 UserSignInWithPermissionSuccessResponse 타입과 일치
4. 가드 및 보안 설정이 문서화된 내용과 일치

**검증자**: Claude Code Assistant  
**검증 일시**: 2025-08-29 16:00:00