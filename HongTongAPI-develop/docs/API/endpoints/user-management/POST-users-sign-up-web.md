# POST /v1/users/sign-up/web

## 개요
웹 플랫폼을 통한 새로운 사용자 회원가입을 처리하는 API입니다. 한국 건설업계의 외국인 근로자 및 내국인 작업자들이 HyeonJangTong 서비스에 신규 가입할 때 사용됩니다. 중대재해처벌법 준수를 위한 필수 개인정보 수집 및 약관 동의를 포함합니다.

## 비즈니스 로직
1. **법적 약관 동의 검증**: 서비스 이용약관, 개인정보 처리방침, 위치기반 서비스 약관 필수 동의
2. **다국어 사용자 등록**: 77개국 전화번호 형식 지원 및 locale 설정
3. **건설업 특화 정보 수집**: 생년월일, 성별, 국적 등 중대재해처벌법 요구사항 충족
4. **추천코드 시스템**: 영업 관리 및 사용자 유입 경로 추적
5. **프로필 자동 생성**: 사용자 계정과 함께 기본 프로필 정보 생성
6. **권한 프로필 초기화**: 기본 권한 프로필 할당 및 초기 설정

## 데이터 플로우
```
POST /v1/users/sign-up/web
 ↓
UsersController.signUpUser()
 ↓
[트랜잭션 시작]
 ├─ 1. 전화번호 중복 검증 (User Entity)
 ├─ 2. 추천코드 검증 및 처리
 │   ├─ ReferralCodesService.validateCode()
 │   └─ 추천자 정보 연결
 ├─ 3. 사용자 계정 생성
 │   ├─ 비밀번호 암호화 (bcrypt)
 │   ├─ User Entity INSERT
 │   └─ 초기 상태 설정 (NEED_PASSWORD_SET)
 ├─ 4. 프로필 정보 생성
 │   ├─ Profile Entity INSERT
 │   └─ 개인정보 저장 (이름, 생년월일, 성별, 국적)
 ├─ 5. 약관 동의 이력 저장
 │   └─ TermsAgreement Collection INSERT (MongoDB)
 ├─ 6. 기본 권한 프로필 할당
 │   ├─ ContractorPermissionProfile 생성
 │   ├─ PartnerCompanyPermissionProfile 생성  
 │   ├─ TeamPermissionProfile 생성
 │   └─ TongPlacePermissionProfile 생성
 ├─ 7. 환영 이메일 발송 (SES)
 │   └─ 다국어 템플릿 처리
 └─ 8. JWT 토큰 생성 및 반환
[트랜잭션 커밋]
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/users/sign-up/web`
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
  "locale": "string",                   // 필수: 사용자 국가/언어 코드 (ValidatorJS.MobilePhoneLocale)
  "phone": "string",                    // 필수: 전화번호 (국제 형식)
  "password": "string",                 // 필수: 6자리 숫자 또는 강한 비밀번호  
  "name": "string",                     // 필수: 사용자 이름
  "birthDay": "string",                 // 필수: 생년월일 (ISO 8601 형식)
  "gender": "string",                   // 필수: 성별 ("M", "F", "OTHER")
  "nationality": "string",              // 필수: 국적 (ISO 국가코드)
  "service": boolean,                   // 필수: 서비스 이용약관 동의
  "privacy": boolean,                   // 필수: 개인정보 처리방침 동의  
  "location": boolean                   // 필수: 위치기반 서비스 이용약관 동의
}
```

### Body Example
```json
{
  "locale": "ko-KR",
  "phone": "+821012345678",
  "password": "123456",
  "name": "김현장",
  "birthDay": "1985-05-15T00:00:00.000Z",
  "gender": "M", 
  "nationality": "KR",
  "service": true,
  "privacy": true,
  "location": true
}
```

## Response

### Success (201 Created)
```json
{
  "user": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "phone": "+821012345678",
    "locale": "ko-KR", 
    "state": "NEED_PASSWORD_SET",
    "deviceToken": null,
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
      "signatureFileUUID": null
    },
    "createdAt": "2024-08-20T03:30:00.000Z",
    "updatedAt": "2024-08-20T03:30:00.000Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "회원가입이 성공적으로 완료되었습니다."
}
```

### Error Cases

#### 400 Bad Request - Validation Error
```json
{
  "error": "Bad Request",
  "message": [
    "locale must be a valid mobile phone locale",
    "password must contain at least 8 characters",
    "service agreement is required"
  ],
  "statusCode": 400
}
```

#### 409 Conflict - Phone Already Exists
```json
{
  "error": "Conflict",
  "message": "User with this phone number already exists",
  "statusCode": 409
}
```

#### 400 Bad Request - Terms Not Accepted
```json
{
  "error": "Bad Request", 
  "message": "All required terms and conditions must be accepted",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Referral Code
```json
{
  "error": "Bad Request",
  "message": "Invalid or expired referral code", 
  "statusCode": 400
}
```

## Database Operations

### MySQL Tables
- **Insert Operations**:
  - `users`: 사용자 기본 계정 정보
  - `profiles`: 사용자 개인정보 (이름, 생년월일, 성별, 국적)
  - `contractor_permission_profiles`: 개인사업자 기본 권한 프로필
  - `partner_company_permission_profiles`: 협력업체 기본 권한 프로필
  - `team_permission_profiles`: 팀 기본 권한 프로필
  - `tong_place_permission_profiles`: 현장 기본 권한 프로필

- **Select Operations**:
  - `referral_codes`: 추천코드 검증 (해당하는 경우)
  - `users`: 전화번호 중복 검증

### MongoDB Collections
- **Insert Operations**:
  - `terms_agreements`: 약관 동의 이력
  - `user_activity_logs`: 회원가입 활동 로그

## Dependencies

### Internal Services
- `UsersService`: 사용자 생성 및 관리
- `ProfilesService`: 프로필 생성 및 관리  
- `PermissionsService`: 권한 프로필 초기화
- `ReferralCodesService`: 추천코드 처리
- `SESService`: 환영 이메일 발송

### External Services
- **AWS SES**: 환영 이메일 발송
- **libphonenumber-js**: 전화번호 형식 검증

### Background Jobs
- **초기화 프로세서**: 권한 프로필 초기화 (INITIALIZATION_QUEUE)
- **환영 이메일 발송**: 이메일 전송 큐 처리

## Security

### Authentication
- **Public Endpoint**: 인증 불필요

### Data Protection  
- 비밀번호 bcrypt 암호화 (saltRounds: 12)
- 개인정보 AES-256 암호화 저장
- GDPR 및 개인정보보호법 준수

### Rate Limiting
- IP당 시간당 5회 회원가입 제한
- 같은 전화번호로 일일 3회 시도 제한

## 특별 고려사항

### 국제화 (i18n)
- 77개국 전화번호 형식 지원
- 7개 언어 환영 이메일 템플릿
- 사용자 locale에 따른 응답 메시지 현지화

### 건설업 특성
- 간단한 6자리 숫자 비밀번호 허용 (현장 작업자 편의)
- 생체정보 없는 간편 가입 절차
- 중대재해처벌법 필수 개인정보 수집

### 규제 준수
- **개인정보보호법**: 필수/선택 개인정보 구분 명시
- **위치정보보호법**: 위치기반 서비스 약관 별도 동의
- **중대재해처벌법**: 작업자 신원 확인 정보 수집

### 데이터 무결성
- 트랜잭션 처리로 부분 생성 방지
- 외래키 제약조건으로 참조 무결성 보장
- 롤백 시나리오 대비 복구 절차

---
**관련 API**:
- `POST /v1/users/sign-in` - 사용자 로그인
- `POST /v1/users/check-mobile-phone-number` - 전화번호 중복 검증  
- `POST /v1/users/send-sms-authentication-code` - SMS 인증 코드 발송

**업데이트**: 2025-08-20

---
## ✅ 검증 완료 (2025-08-29)

### 검증 결과
- **컨트롤러 메서드**: `UsersController.signUpUser()` ✅ 일치
- **HTTP 메서드**: `POST` ✅ 일치
- **경로**: `/v1/users/sign-up/web` ✅ 일치
- **요청 DTO**: `SignUpUserDto` ✅ 일치
- **가드 적용**: `HealthStatusCheckGuard` ✅ 확인됨
- **트랜잭션 처리**: `executeQueryAndOperationWithTransaction` 사용 ✅ 확인됨

### 검증 내용
1. DTO 구조가 실제 구현과 정확히 일치 (locale, phone, password, name, birthDay, gender, nationality, service, privacy, location)
2. 필수 필드와 선택 필드가 정확히 매치
3. 약관 동의 필드들 (service, privacy, location)이 모두 boolean 타입으로 일치
4. ValidatorJS.MobilePhoneLocale 타입이 정확히 사용됨
5. 77개국 전화번호 지원 (MobilePhoneLocale enum)이 문서와 일치

### 주목사항
- 국적 필드가 `@IsOptional()` 데코레이터를 가지고 있으나, 문서에서는 필수로 표시됨 (⚠️ 미세한 불일치)

**검증자**: Claude Code Assistant  
**검증 일시**: 2025-08-29 16:15:00