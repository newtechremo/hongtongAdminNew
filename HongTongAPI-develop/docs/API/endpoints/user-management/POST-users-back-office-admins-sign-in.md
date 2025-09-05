# POST /v1/users/back-office/admins/sign-in

## 개요
HyeonJangTong 백오피스 시스템의 관리자(Admin) 인증 API입니다. 리모 프로젝트 최고 관리자 계정의 로그인을 처리하며, 전체 시스템의 관리 권한을 가진 루트 관리자 전용 엔드포인트입니다.

## 비즈니스 로직
1. **최고 관리자 인증**: 시스템에 단 하나만 존재하는 루트 관리자 계정 인증
2. **백오피스 전용 접근**: 일반 사용자와 완전히 분리된 관리자 인증 체계
3. **강화된 보안**: 관리자용 JWT 토큰 발급 및 별도 권한 체계 적용
4. **감사 로그**: 모든 관리자 로그인 이력을 상세 기록
5. **시스템 관리**: 사용자 관리, 현장 관리, 결제 관리, 시스템 설정 등 전체 권한

## 데이터 플로우
```
POST /v1/users/back-office/admins/sign-in
 ↓
UsersController.signInRemoAdminAccount()
 ↓
UsersService.signInBackOfficeAdminAccount(body, false)
 ↓
[관리자 인증 프로세스]
 ├─ 1. 관리자 계정 검증
 │   ├─ phone 기반 사용자 검색
 │   ├─ isAdmin = true 확인
 │   └─ adminRole = 'ADMIN' 확인
 ├─ 2. 비밀번호 검증
 │   ├─ 관리자 전용 비밀번호 정책 적용
 │   └─ 실패 시도 횟수 추적
 ├─ 3. 계정 상태 검증
 │   ├─ USER_STATE.ACTIVE 확인
 │   └─ 계정 잠금 상태 확인
 ├─ 4. 관리자 JWT 토큰 생성
 │   ├─ AccessToken (ADMIN 권한 포함)
 │   └─ RefreshToken (관리자 전용)
 ├─ 5. 관리자 프로필 조회
 │   └─ AdminProfile Entity 포함 반환
 ├─ 6. 감사 로그 기록
 │   ├─ 로그인 시간 기록
 │   ├─ IP 주소 기록
 │   └─ User-Agent 기록
 └─ 7. 응답 반환
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/users/back-office/admins/sign-in`
- **Authentication**: None (Public endpoint)

### Headers
```json
{
  "Content-Type": "application/json",
  "User-Agent": "HyeonJangTong-Admin/1.0.0",
  "X-Forwarded-For": "203.104.xxx.xxx"  // 관리자 IP 추적용
}
```

### Body Schema
```json
{
  "phone": "string",                    // 필수: 관리자 전화번호
  "password": "string",                 // 필수: 관리자 비밀번호 (강한 비밀번호 정책)
  "deviceToken": "string",              // 선택: Android FCM 토큰
  "appleDeviceToken": "string",         // 선택: iOS FCM 토큰
  "webDeviceToken": "string"            // 선택: Web FCM 토큰
}
```

### Body Example
```json
{
  "phone": "+821087654321",
  "password": "AdminSecure@123!",
  "deviceToken": null,
  "appleDeviceToken": null,
  "webDeviceToken": "cUzN9pMsSTgH..."
}
```

## Response

### Success (200 OK)
```json
{
  "user": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "phone": "+821087654321",
    "locale": "ko-KR",
    "state": "ACTIVE",
    "deviceToken": null,
    "webDeviceToken": "cUzN9pMsSTgH...",
    "appleDeviceToken": null,
    "isAdmin": true,
    "adminRole": "ADMIN",
    "profile": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "시스템 관리자",
      "email": "admin@hongtong.co.kr",
      "department": "SYSTEM",
      "position": "ROOT_ADMIN"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-08-20T03:30:00.000Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "adminPermissions": {
    "systemManagement": true,
    "userManagement": true,
    "tongPlaceManagement": true,
    "partnerCompanyManagement": true,
    "paymentManagement": true,
    "reportManagement": true,
    "securityManagement": true
  },
  "lastLoginAt": "2024-08-19T15:45:00.000Z",
  "loginCount": 1247
}
```

### Error Cases

#### 400 Bad Request - Invalid Credentials
```json
{
  "error": "Bad Request",
  "message": "Invalid admin credentials format",
  "statusCode": 400
}
```

#### 401 Unauthorized - Wrong Password
```json
{
  "error": "Unauthorized",
  "message": "Invalid admin password",
  "statusCode": 401
}
```

#### 403 Forbidden - Account Locked
```json
{
  "error": "Forbidden",
  "message": "Admin account is temporarily locked due to multiple failed login attempts",
  "statusCode": 403,
  "retryAfter": 1800  // 30분 후 재시도 가능
}
```

#### 404 Not Found - Admin Not Found
```json
{
  "error": "Not Found",
  "message": "Admin account not found or insufficient privileges",
  "statusCode": 404
}
```

#### 423 Locked - Maintenance Mode
```json
{
  "error": "Locked",
  "message": "System is under maintenance. Admin access is temporarily restricted",
  "statusCode": 423
}
```

## Database Operations

### MySQL Tables
- **Select Operations**:
  - `users`: 관리자 계정 조회 및 인증
    - `WHERE isAdmin = true AND adminRole = 'ADMIN'`
  - `admin_profiles`: 관리자 프로필 정보 조회
  - `admin_login_history`: 이전 로그인 이력 조회

- **Update Operations**:
  - `users`: 마지막 로그인 시간, 디바이스 토큰 업데이트
  - `admin_profiles`: 로그인 카운트 증가

- **Insert Operations**:
  - `admin_login_history`: 로그인 이력 기록
  - `audit_logs`: 관리자 활동 감사 로그

### MongoDB Collections
- **Insert Operations**:
  - `admin_activity_logs`: 관리자 로그인 세부 로그
  - `security_events`: 보안 이벤트 로그

## Dependencies

### Internal Services
- `UsersService`: 관리자 인증 로직
- `AdminProfilesService`: 관리자 프로필 관리
- `AuditService`: 관리자 활동 감사 로그
- `SecurityService`: 보안 정책 및 계정 잠금

### External Services
- **Redis**: 실패 시도 횟수 추적 및 세션 관리
- **AWS CloudWatch**: 관리자 접근 로그 수집

### Background Jobs
- **보안 모니터링**: 비정상적인 관리자 접근 패턴 감지
- **감사 로그 처리**: 관리자 활동 로그 후처리

## Security

### Authentication
- **Public Endpoint**: 인증 불필요하지만 IP 화이트리스트 적용 권장

### Enhanced Security Measures
1. **IP 화이트리스트**: 관리자 접근 허용 IP 제한
2. **강한 비밀번호 정책**: 최소 12자리, 특수문자 포함 필수
3. **계정 잠금**: 5회 실패 시 30분 잠금
4. **2FA 권장**: 추후 이중 인증 도입 예정
5. **세션 타임아웃**: 4시간 비활성 시 자동 로그아웃

### Rate Limiting
- **엄격한 제한**: IP당 분당 3회 시도 제한
- **계정별 제한**: 계정당 일일 100회 로그인 제한

### Audit Trail
- 모든 관리자 로그인 시도 기록
- 실패한 로그인 시도 상세 분석
- 의심스러운 접근 패턴 자동 감지

## 특별 고려사항

### 관리자 권한 체계
- **ROOT_ADMIN**: 시스템 전체 관리 권한
- **SYSTEM_ADMIN**: 시스템 설정 관리
- **USER_ADMIN**: 사용자 관리 전용
- **BILLING_ADMIN**: 결제 및 구독 관리

### 규제 준수
- **개인정보보호법**: 관리자의 개인정보 접근 로그 기록
- **정보통신망법**: 관리자 인증 및 권한 관리 기준 준수
- **중대재해처벌법**: 안전관리 시스템 관리자 책임 명시

### 보안 모니터링
- 실시간 관리자 활동 모니터링
- 비정상 접근 패턴 자동 알림
- 정기적인 관리자 권한 검토 및 감사

### 재해 복구
- 관리자 계정 백업 및 복구 절차
- 긴급 시 임시 관리자 계정 생성 절차
- 관리자 권한 위임 체계

---
**관련 API**:
- `POST /v1/users/back-office/sales-managers/sign-in` - 영업 관리자 로그인
- `POST /v1/users/back-office/admins/create-account` - 관리자 계정 생성
- `PATCH /v1/users/profiles` - 관리자 프로필 수정

**업데이트**: 2025-08-20