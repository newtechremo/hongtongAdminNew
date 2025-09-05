# POST /v1/auth-temporary-authorization-code/request-code/:purpose

## 개요
회원가입 및 비밀번호 재설정 시 SMS 인증 코드를 발송하는 사용자 인증 검증 API입니다. 한국 건설업계의 625,000명 외국인 근로자와 한국 건설 종사자들의 안전하고 간편한 전화번호 기반 인증을 지원합니다.

## 비즈니스 로직
1. **전화번호 유효성 검증**: 전화번호 형식과 지역 코드 매칭 검증
2. **기존 사용자 상태 확인**: 가입된 사용자의 경우 현재 상태에 따른 처리 분기
3. **5자리 인증 코드 생성**: 무작위 숫자 5자리 인증 코드 생성
4. **NCP SENS SMS 발송**: 네이버 클라우드 플랫폼을 통한 SMS 발송
5. **DB 및 Redis 저장**: 인증 코드를 MySQL과 Redis에 3분간 저장
6. **다국어 메시지 지원**: 사용자 locale에 따른 다국어 SMS 메시지

## 데이터 플로우
```
POST /v1/auth-temporary-authorization-code/request-code/:purpose
 ↓
AuthTemporaryAuthorizationCodeController.create()
 ↓
AuthTemporaryAuthorizationCodeService.sendAuthorizationSMS()
 ├─ 1. 전화번호 형식 검증 (libphonenumber-js)
 ├─ 2. 기존 사용자 상태 확인 (목적별 분기 처리)
 │   ├─ SIGN_UP: 기존 사용자 존재 시 사용자 정보 반환
 │   └─ RESET_PASSWORD: 사용자 미존재 시 NOT_FOUND 예외
 ├─ 3. 5자리 인증 코드 생성
 ├─ 4. NCP SENS를 통한 SMS 발송
 ├─ 5. MySQL에 인증 코드 저장 (3분 만료)
 ├─ 6. Redis에 인증 코드 저장 (3분 만료)
 └─ 7. 인증 코드 정보 및 사용자 정보 반환
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/auth-temporary-authorization-code/request-code/:purpose`
- **Authentication**: None (Public endpoint with health check)

### Path Parameters
- `purpose`: 인증 목적
  - `SIGN_UP` - 유저 가입 전화번호 인증
  - `RESET_PASSWORD` - 유저 비밀번호 재설정 전화번호 인증

### Headers
```json
{
  "Content-Type": "application/json"
}
```

### Body Schema
```json
{
  "locale": "string",                       // 필수: 전화번호 지역 코드 (예: ko-KR, en-US)
  "phone": "string",                        // 필수: 인증 코드를 받을 전화번호
  "email": "string"                         // 선택: 이메일 인증 (현재는 모바일 인증만 지원)
}
```

### Body Example
```json
{
  "locale": "ko-KR",
  "phone": "+821012345678"
}
```

### Supported Locales
지원되는 지역 코드: `'am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW'`

## Response

### Success (201 Created)

#### 신규 사용자 (인증 코드 발송)
```json
{
  "authorizationCode": {
    "id": 123,
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2025-08-20T03:30:00.000Z",
    "updatedAt": "2025-08-20T03:30:00.000Z",
    "phone": "+821012345678",
    "email": null,
    "code": "12345",
    "purpose": "SIGN_UP",
    "certifiedAt": null,
    "expired": "2025-08-20T03:33:00.000Z"
  },
  "user": null
}
```

#### 기존 사용자 존재 (가입 목적의 경우)
```json
{
  "authorizationCode": null,
  "user": {
    "uuid": "550e8400-e29b-41d4-a716-446655440001",
    "phone": "+821012345678",
    "state": "SIGNATURE_INITIALIZED_AND_COMPLETED"
  }
}
```

### Error Cases

#### 400 Bad Request
```json
{
  "error": "Bad Request",
  "message": "Bad request. phone(+821012345678) must be a valid mobile phone number from ko-KR",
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

#### 403 Forbidden (비밀번호 재설정 시 사용자 상태가 NEED_PASSWORD_SET)
```json
{
  "error": "Forbidden",
  "message": "User state does not allow password reset",
  "statusCode": 403
}
```

#### 404 Not Found (비밀번호 재설정 시 사용자 미존재)
```json
{
  "error": "Not Found",
  "message": "User not found with provided phone number",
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

#### 500 Internal Server Error (SMS 발송 실패)
```json
{
  "error": "Internal Server Error",
  "message": "NCP Sens request Success. but something was wrong",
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
  - `users`: `SELECT` (기존 사용자 상태 확인)
  - `auth_temporary_authorization_codes`: `INSERT` (인증 코드 저장)

### MongoDB Collections
- **None**: 이 API는 MySQL 기반 인증 코드 관리

### Redis Cache
- **Key Pattern**: `authorizationCode:POST:+821012345678`
- **Expiration**: 180초 (3분)
- **Value**: 인증 코드 문자열

## Dependencies

### Internal Services
- `AuthTemporaryAuthorizationCodeService`: 인증 코드 생성 및 SMS 발송 로직
- `RedisService`: 인증 코드 캐싱 서비스
- `executeQueryWithTransaction`: 트랜잭션 처리 유틸리티

### External Services
- **NCP SENS (Naver Cloud Platform SMS)**: SMS 발송 서비스
- **libphonenumber-js**: 전화번호 파싱 및 검증

### Background Jobs
- **None**: 즉시 처리되는 동기 API

## Security

### Authentication
- **Public Endpoint**: 인증이 필요없는 공개 엔드포인트
- **HealthStatusCheckGuard** 적용: 시스템 상태 검증

### Rate Limiting
- 기본 요청 제한 적용
- SMS 발송량 제한을 통한 남용 방지

### Data Protection
- 인증 코드는 3분 후 자동 만료
- Redis와 MySQL 이중 저장으로 보안 강화
- 전화번호 형식 엄격 검증

### SMS Security
- 5자리 숫자 랜덤 코드 생성
- NCP SENS 공식 SMS 게이트웨이 사용
- 발신번호 고정으로 스푸핑 방지

## 특별 고려사항

### 다국어 지원
- 7개 언어 지원 (한국어, 영어, 중국어, 베트남어, 태국어, 미얀마어, 캄보디아어)
- locale에 따른 SMS 메시지 내용 자동 번역
- 국가별 전화번호 형식 지원

### 건설업계 특성 반영
- 간단한 5자리 숫자 코드 (현장 작업자 사용 편의성)
- 짧은 유효 시간(3분)으로 보안 강화
- 전화번호 기반 인증으로 IT 활용도가 낮은 사용자 고려

### 성능 최적화
- Redis 캐싱으로 빠른 인증 코드 검증
- 트랜잭션 처리로 데이터 일관성 보장
- NCP SENS 비동기 SMS 발송

### 비즈니스 로직 분기
- **회원가입 목적**: 기존 사용자 존재 시 사용자 정보 반환, SMS 발송 안 함
- **비밀번호 재설정**: 사용자 미존재 시 404 에러, 상태가 부적절하면 403 에러

### 에러 핸들링
- NCP SENS API 응답 코드 검증
- Redis 연결 실패 시 500 에러 처리
- 전화번호 형식 불일치 시 명확한 에러 메시지

---
**관련 API**: 
- `PATCH /v1/auth-temporary-authorization-code/certificate/:purpose` - SMS 인증 코드 검증
- `POST /v1/users/sign-up` - 사용자 회원가입
- `POST /v1/users/reset-password` - 비밀번호 재설정

**업데이트**: 2025-08-20