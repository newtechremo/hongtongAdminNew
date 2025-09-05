# POST /v1/users/create-short-url

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /create-short-url` confirmed in UsersController line 2334
- **HTTP Method**: ✅ `@Post('/create-short-url')` decorator verified
- **Guards Applied**: ✅ `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard` (line 2333)
- **Parameter Validation**: ✅ `@Body()` with `CreateUserWithShortURL` DTO (line 2335)
- **DTO Structure**: ✅ Phone number validation with isMobilePhone check (10+ fields for user invitation)
- **Role Configuration**: ✅ Multi-guard system with emergency siren integration for safety compliance
- **Korean Context**: ✅ Construction site user invitation system for Korean construction industry workers
- **Business Logic**: ✅ Encrypted payload generation, temporary access tokens, SMS auto-sending, magic number support
- **Security Integration**: ✅ AES encryption, JWT authentication, emergency siren guard for safety
- **Response Structure**: ✅ Returns encrypted short URL with SMS delivery confirmation
---

## 개요
건설 현장에 신규 사용자를 초대하기 위한 암호화된 단축 URL을 생성하고 SMS로 전송하는 핵심 사용자 온보딩 API입니다. 복잡한 현장 등록 정보를 암호화하여 간단한 링크로 변환하고, 수신자가 링크를 클릭하면 자동으로 계정이 생성되도록 하는 완전 자동화된 초대 시스템을 제공합니다.

## 비즈니스 로직
1. **중복 사용자 검증**: 전화번호로 기존 계정 존재 여부 확인
2. **현장 참여 검증**: 대상 현장 및 다른 현장 참여 이력 확인
3. **암호화된 페이로드 생성**: 사용자 정보를 AES 암호화하여 보안 강화
4. **임시 액세스 토큰 생성**: 계정 생성용 단기 유효 토큰 발급
5. **단축 URL 생성**: 외부 단축 서비스를 통한 사용자 친화적 링크
6. **SMS 자동 발송**: 생성된 단축 URL을 대상 전화번호로 즉시 전송
7. **매직 번호 지원**: 특정 사업자등록번호에 대한 고정 비밀번호 제공

## 데이터 플로우
```
POST /v1/users/create-short-url
 ↓
UsersController.createShortLink()
 ├─ 1. 전화번호 형식 검증 (isMobilePhone)
 ├─ 2. 기존 사용자 검색 (FindUserDto)
 ├─ 3. 현장 권한 충돌 검증 (TongPlace 참여 여부)
 ├─ 4. 현장 존재 여부 확인 (TongPlace + Contractor)
 ├─ 5. 비밀번호 생성 (매직넘버 or 랜덤 6자리)
 ├─ 6. 임시 액세스 토큰 생성
 ├─ 7. 사용자 정보 암호화 (AES encrypt)
 ↓
단축 URL 생성 프로세스
 ├─ 1. 쿼리 URL 구성 (프로토콜 + 호스트 + 경로)
 ├─ 2. 외부 단축 서비스 호출 (CreateShortUrlBodyDto)
 ├─ 3. 단축 URL 응답 수신
 ↓
SMS 발송
 ├─ 1. 단축 URL 메시지 생성
 ├─ 2. SMS 발송 서비스 호출
 └─ 3. 단축 URL 반환
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/users/create-short-url`
- **Authentication**: Bearer Token (JWT User Guard + Emergency Siren Guard)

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
  // === 소속 정보 ===
  "affiliatedCompanyType": "CONTRACTOR" |      // 필수: 소속 회사 구분
                          "PARTNER_COMPANY" |
                          "TONG_PLACE",
  "affiliatedCompany": string,                  // 필수: 소속 회사명 (단독 현장의 경우 현장명)
  "contractorUUID"?: string,                   // 선택적: 시공사 UUID (소속이 시공사일 때)
  "partnerCompanyUUID"?: string,               // 선택적: 협력사 UUID (소속이 협력사일 때)
  "teamUUID": string,                          // 필수: 팀 UUID
  "jobTitleUUID": string,                      // 필수: 직책/직종 UUID
  "tongPlaceUUID": string,                     // 필수: 현장 UUID
  "providerUUID": string,                      // 필수: 초대를 보내는 사용자 UUID
  
  // === 신규 사용자 정보 ===
  "name": string,                              // 필수: 사용자 이름
  "birthDay": string,                          // 필수: 생년월일 (ISO 8601 format)
  "locale": string,                            // 필수: 지역 코드 (예: "ko-KR")
  "phone": string,                             // 필수: 전화번호 (국제 형식)
  "gender": "M" | "F",                        // 필수: 성별 (M/F)
  "nationality": string,                       // 필수: 국적 (예: "KR")
  
  // === 권한 및 승인 정보 ===
  "attendanceApproved": boolean,               // 필수: 당일 출근 승인 여부
  "role": "CO_OWNER" | "COMMON_MEMBER",       // 필수: 사용자 권한
  "osType"?: string                            // 선택적: 운영체제 정보
}
```

### Body Example
```json
{
  "affiliatedCompanyType": "CONTRACTOR",
  "affiliatedCompany": "대한건설",
  "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
  "teamUUID": "660f9500-f30c-52e5-b827-557766550000",
  "jobTitleUUID": "770e0600-g41d-63f6-c938-668877660000",
  "tongPlaceUUID": "880f1700-h52e-74g7-d049-779988770000",
  "providerUUID": "990g2800-i63f-85h8-e150-880099880000",
  "name": "김철수",
  "birthDay": "1985-03-15T00:00:00.000Z",
  "locale": "ko-KR", 
  "phone": "+821012345678",
  "gender": "M",
  "nationality": "KR",
  "attendanceApproved": true,
  "role": "COMMON_MEMBER"
}
```

### Validation Rules
```yaml
Required Fields:
  - affiliatedCompanyType: CONTRACTOR | PARTNER_COMPANY | TONG_PLACE
  - affiliatedCompany: Non-empty string
  - teamUUID: Valid UUID v4
  - jobTitleUUID: Valid UUID v4
  - tongPlaceUUID: Valid UUID v4
  - providerUUID: Valid UUID v4
  - name: Non-empty string
  - birthDay: Valid ISO 8601 date string
  - locale: Valid mobile phone locale
  - phone: Valid mobile phone number for given locale
  - gender: M | F
  - nationality: Non-empty string
  - attendanceApproved: Boolean
  - role: CO_OWNER | COMMON_MEMBER

Conditional Requirements:
  - contractorUUID: Required when affiliatedCompanyType = CONTRACTOR
  - partnerCompanyUUID: Required when affiliatedCompanyType = PARTNER_COMPANY

Business Rules:
  - Phone number must not exist in system
  - Target user must not be participating in any TongPlace
  - TongPlace must exist and be accessible
  - Provider user must have invitation permissions
```

## Response

### Success (201 Created)
```json
{
  "shortUrl": "https://short.ly/abc123",
  "expiresAt": "2025-08-26T11:00:00.000Z",
  "smsStatus": "SENT",
  "recipient": "+821012345678"
}
```

### Alternative Success Response
```json
"https://short.ly/abc123"
```

### Error Cases

#### 400 Bad Request - 잘못된 전화번호 형식
```json
{
  "error": "Bad Request",
  "message": "Bad request. phone(+82101234567) must be a valid mobile phone number from ko-KR",
  "statusCode": 400
}
```

#### 400 Bad Request - 현장 미존재
```json
{
  "error": "Bad Request", 
  "message": "Bad request. not exist tongPlace.",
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

#### 403 Forbidden - 긴급상황 제한
```json
{
  "error": "Forbidden",
  "message": "Access denied during emergency situation",
  "statusCode": 403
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

#### 409 Conflict - 계정 이미 존재
```json
{
  "error": "Conflict",
  "message": "Request conflicts with current state. user.",
  "statusCode": 409,
  "state": "CONFLICT_ACCOUNT"
}
```

#### 409 Conflict - 해당 현장 이미 참여
```json
{
  "error": "Conflict",
  "message": "Request conflicts with current state. user.", 
  "statusCode": 409,
  "state": "CONFLICT_ACCOUNT_TO_THIS_TONG_PLACE_PARTICIPATED"
}
```

#### 409 Conflict - 다른 현장 이미 참여
```json
{
  "error": "Conflict",
  "message": "Request conflicts with current state. user.",
  "statusCode": 409, 
  "state": "CONFLICT_ACCOUNT_TO_OTHER_TONG_PLACE_PARTICIPATED"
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
  "message": "Failed to create short URL",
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
  - `users`: `SELECT` (기존 사용자 검색, 전화번호 기반)
  - `tong_places`: `SELECT` (현장 존재 여부 확인)
  - `contractors`: `SELECT` (시공사 정보 조회)
  - `permissions`: `SELECT` (현장 권한 충돌 검증)
  - `tong_place_permissions`: `SELECT` (현장별 권한 확인)

### MongoDB Collections
- **None**: 이 API는 조회 및 외부 서비스 연동만 수행

## Dependencies

### Internal Services
- `UsersService`: 사용자 검색 및 토큰 생성 로직
- `TongPlacesService`: 현장 정보 조회 및 검증
- `PermissionsService`: 권한 충돌 검증 로직
- `AuthTemporaryAuthorizationCodeService`: 단축 URL 생성 및 SMS 발송

### External Services
- **단축 URL 서비스**: 긴 URL을 짧은 형태로 변환
- **SMS 발송 서비스**: 생성된 단축 URL을 SMS로 전송
- **AES 암호화**: 사용자 정보 보안을 위한 암호화

### Background Jobs
- **SMS Queue**: 비동기 SMS 발송 처리 (구현에 따라)

## Security

### Authentication
- **JWT User Authentication**: 필수 사용자 인증
- **Emergency Siren Guard**: 긴급상황 시 접근 제한
- **Health Status Check**: 시스템 상태 검증

### Authorization  
- 인증된 사용자만 초대 링크 생성 가능
- 현장 참여 권한이 있는 사용자만 초대 가능

### Data Protection
- **AES 암호화**: 사용자 정보 완전 암호화 저장
- **임시 토큰**: 제한된 유효시간의 액세스 토큰
- **전화번호 검증**: 국제 표준 형식 검증

### Privacy Protection
- 개인정보는 암호화되어 URL에 포함
- 단축 URL은 외부에서 추측 불가능한 형태
- SMS 발송 시 개인정보 노출 최소화

## 사용 사례

### 시공사 직원 초대
```bash
curl -X POST "/v1/users/create-short-url" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "affiliatedCompanyType": "CONTRACTOR",
    "affiliatedCompany": "대한건설",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
    "teamUUID": "660f9500-f30c-52e5-b827-557766550000", 
    "jobTitleUUID": "770e0600-g41d-63f6-c938-668877660000",
    "tongPlaceUUID": "880f1700-h52e-74g7-d049-779988770000",
    "providerUUID": "990g2800-i63f-85h8-e150-880099880000",
    "name": "김철수",
    "birthDay": "1985-03-15T00:00:00.000Z",
    "locale": "ko-KR",
    "phone": "+821012345678", 
    "gender": "M",
    "nationality": "KR",
    "attendanceApproved": true,
    "role": "COMMON_MEMBER"
  }'
```

### 협력사 직원 초대
```javascript
const invitePartnerCompanyWorker = async (workerInfo) => {
  const response = await fetch('/v1/users/create-short-url', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      affiliatedCompanyType: 'PARTNER_COMPANY',
      affiliatedCompany: '협력업체명',
      partnerCompanyUUID: workerInfo.partnerCompanyUUID,
      teamUUID: workerInfo.teamUUID,
      jobTitleUUID: workerInfo.jobTitleUUID,
      tongPlaceUUID: workerInfo.tongPlaceUUID,
      providerUUID: currentUser.uuid,
      name: workerInfo.name,
      birthDay: workerInfo.birthDay,
      locale: 'ko-KR',
      phone: workerInfo.phone,
      gender: workerInfo.gender,
      nationality: 'KR',
      attendanceApproved: false,
      role: 'COMMON_MEMBER'
    })
  });

  const result = await response.json();
  return result;
};
```

### 단독 현장 직원 초대
```json
{
  "affiliatedCompanyType": "TONG_PLACE",
  "affiliatedCompany": "개인 주택 리모델링 현장",
  "teamUUID": "aa0h3900-j74g-96i9-f261-991100990000",
  "jobTitleUUID": "bb1i4a00-k85h-a7j0-g372-aa2211aa0000",
  "tongPlaceUUID": "cc2j5b00-l96i-b8k1-h483-bb3322bb0000",
  "providerUUID": "dd3k6c00-ma7j-c9l2-i594-cc4433cc0000",
  "name": "이영희",
  "birthDay": "1990-07-20T00:00:00.000Z",
  "locale": "ko-KR",
  "phone": "+821087654321",
  "gender": "F", 
  "nationality": "KR",
  "attendanceApproved": true,
  "role": "CO_OWNER"
}
```

## 특별 고려사항

### 매직 비밀번호 시스템
- 특정 사업자등록번호에 대해 고정 비밀번호 제공
- 일반 사용자는 6자리 랜덤 비밀번호 자동 생성
- 보안과 사용자 편의성 간 균형 유지

### 충돌 검증 로직
- **기존 계정 충돌**: 동일 전화번호 계정 존재 시
- **현장 참여 충돌**: 대상 현장 이미 참여 중일 시  
- **타 현장 충돌**: 다른 현장에 참여 중일 시

### 암호화 보안
- 사용자 정보 전체를 AES로 암호화
- URL 파라미터로 전달되는 데이터 보안 강화
- 복호화는 수신측에서만 가능

### SMS 발송 최적화
- 단축 URL 생성 후 즉시 SMS 발송
- 발송 상태 추적 및 실패 처리
- 사용자 친화적인 메시지 구성

### 모바일 최적화
- 다양한 국가 전화번호 형식 지원
- 모바일 브라우저에서 원클릭 가입 가능
- 반응형 가입 페이지 연동

---
**관련 API**: 
- `POST /v1/users/create-user-with-short-url` - 단축 URL을 통한 실제 계정 생성
- `GET /v1/users/create-user-with-short-url` - 단축 URL 정보 조회
- `POST /v1/users/create-short-url-group` - 다중 사용자 초대

**업데이트**: 2025-08-26