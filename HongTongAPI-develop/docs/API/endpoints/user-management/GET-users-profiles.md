# GET /v1/profiles/me

## 개요
현재 로그인한 사용자의 프로필 정보를 조회하는 API입니다. 사용자의 개인정보, 전자서명, 첨부 파일 등 종합적인 프로필 데이터를 반환하며, 중대재해처벌법 준수를 위한 작업자 신원 확인에 활용됩니다.

## 비즈니스 로직
1. **신원 확인**: JWT 토큰을 통한 사용자 인증 및 신원 확인
2. **개인정보 조회**: 이름, 생년월일, 성별, 국적 등 기본 프로필 정보
3. **전자서명 포함**: 현장 출입 및 안전교육 확인용 전자서명 이미지
4. **파일 관리**: 프로필 이미지, 자격증, 신분증 등 첨부 파일 정보
5. **다국어 지원**: 사용자 locale에 따른 프로필 정보 현지화
6. **권한별 정보 제공**: 사용자 타입에 따른 차등 정보 제공

## 데이터 플로우
```
GET /v1/profiles/me
 ↓
[JWT 인증: JWTUserGuard]
 ↓
ProfilesController.getMyProfile()
 ↓
ProfilesService.findUserProfileWithFiles()
 ↓
[프로필 정보 조회]
 ├─ 1. 사용자 정보 조회 (User Entity)
 │   ├─ 기본 계정 정보
 │   └─ 사용자 상태 확인
 ├─ 2. 프로필 정보 조회 (Profile Entity)
 │   ├─ 개인 기본정보
 │   ├─ 전자서명 정보
 │   └─ 약관 동의 이력
 ├─ 3. 첨부 파일 정보 조회 (File Entity)
 │   ├─ 프로필 이미지
 │   ├─ 전자서명 이미지
 │   ├─ 신분증/여권 사본
 │   └─ 자격증 파일
 ├─ 4. 권한 정보 조회
 │   ├─ TongPlace 권한
 │   ├─ PartnerCompany 권한
 │   ├─ Contractor 권한
 │   └─ Team 권한
 └─ 5. 응답 데이터 구성 및 반환
```

## Request

### Method & Path
- **Method**: `GET`
- **Path**: `/v1/profiles/me`
- **Authentication**: `JWTUserGuard` (JWT 토큰 필수)

### Headers
```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "Accept": "application/json",
  "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8"
}
```

### Query Parameters
None

### Path Parameters  
None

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
    "adminRole": null,
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-08-20T03:30:00.000Z"
  },
  "profile": {
    "uuid": "550e8400-e29b-41d4-a716-446655440001", 
    "name": "김현장",
    "birthDay": "1985-05-15T00:00:00.000Z",
    "gender": "M",
    "nationality": "KR",
    "email": "kim.worker@example.com",
    "emergencyContact": "+821098765432",
    "address": "서울특별시 강남구 테헤란로 123",
    "jobTitle": "건설기계운전원",
    "experienceYears": 15,
    "certifications": [
      "굴삭기운전면허",
      "건설기계조종사면허"
    ],
    "signatureFileUUID": "550e8400-e29b-41d4-a716-446655440002",
    "profileImageFileUUID": "550e8400-e29b-41d4-a716-446655440003",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-08-19T14:20:00.000Z"
  },
  "files": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440002",
      "originalName": "signature.png",
      "mimeType": "image/png",
      "size": 15840,
      "url": "https://s3.amazonaws.com/hongtong-files/signatures/signature.png",
      "category": "SIGNATURE",
      "isPublic": false,
      "createdAt": "2024-01-15T09:05:00.000Z"
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440003",
      "originalName": "profile.jpg",
      "mimeType": "image/jpeg", 
      "size": 245760,
      "url": "https://s3.amazonaws.com/hongtong-files/profiles/profile.jpg",
      "category": "PROFILE_IMAGE",
      "isPublic": true,
      "createdAt": "2024-01-15T09:10:00.000Z"
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440004",
      "originalName": "license.pdf",
      "mimeType": "application/pdf",
      "size": 1048576,
      "url": "https://s3.amazonaws.com/hongtong-files/licenses/license.pdf",
      "category": "CERTIFICATION", 
      "isPublic": false,
      "createdAt": "2024-02-01T10:00:00.000Z"
    }
  ],
  "permissions": {
    "tongPlaces": [
      {
        "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440005",
        "tongPlaceName": "강남 재건축 현장",
        "role": "WORKER",
        "permissions": ["ATTENDANCE", "SAFETY_REPORT", "DOCUMENT_VIEW"]
      }
    ],
    "partnerCompanies": [
      {
        "partnerCompanyUUID": "550e8400-e29b-41d4-a716-446655440006", 
        "companyName": "한국건설 협력업체",
        "role": "EMPLOYEE",
        "permissions": ["ATTENDANCE", "TASK_REPORT"]
      }
    ],
    "contractors": [
      {
        "contractorUUID": "550e8400-e29b-41d4-a716-446655440007",
        "businessName": "김현장 개인사업자",
        "role": "OWNER",
        "permissions": ["FULL_ACCESS"]
      }
    ],
    "teams": []
  },
  "agreementHistory": {
    "serviceTerms": {
      "agreedAt": "2024-01-15T09:00:00.000Z",
      "version": "v2.1",
      "ipAddress": "203.104.144.xxx"
    },
    "privacyPolicy": {
      "agreedAt": "2024-01-15T09:00:00.000Z", 
      "version": "v1.8",
      "ipAddress": "203.104.144.xxx"
    },
    "locationServices": {
      "agreedAt": "2024-01-15T09:00:00.000Z",
      "version": "v1.2", 
      "ipAddress": "203.104.144.xxx"
    }
  }
}
```

### Error Cases

#### 401 Unauthorized - Invalid Token
```json
{
  "error": "Unauthorized",
  "message": "Invalid or expired JWT token",
  "statusCode": 401
}
```

#### 403 Forbidden - Account Suspended
```json
{
  "error": "Forbidden",
  "message": "User account is suspended or pending approval",
  "statusCode": 403
}
```

#### 404 Not Found - Profile Not Found
```json
{
  "error": "Not Found", 
  "message": "User profile not found",
  "statusCode": 404
}
```

#### 429 Too Many Requests
```json
{
  "error": "Too Many Requests",
  "message": "Profile access rate limit exceeded",
  "statusCode": 429
}
```

## Database Operations

### MySQL Tables
- **Select Operations**:
  - `users`: 사용자 기본 계정 정보
    - `SELECT uuid, phone, locale, state, isAdmin, adminRole, createdAt, updatedAt`
  - `profiles`: 사용자 프로필 상세 정보
    - `SELECT *` (비밀번호 제외 전체 컬럼)
  - `files`: 첨부 파일 정보
    - `SELECT * WHERE userUUID = ? AND category IN ('PROFILE_IMAGE', 'SIGNATURE', 'CERTIFICATION', 'ID_DOCUMENT')`
  - `tong_place_permissions`: 현장 권한 정보
  - `partner_company_permissions`: 협력업체 권한 정보  
  - `contractor_permissions`: 개인사업자 권한 정보
  - `team_permissions`: 팀 권한 정보

### MongoDB Collections
- **Select Operations**:
  - `terms_agreements`: 약관 동의 이력 조회
  - `profile_access_logs`: 프로필 접근 로그 기록

## Dependencies

### Internal Services
- `ProfilesService`: 프로필 정보 관리
- `FilesService`: 첨부 파일 관리
- `PermissionsService`: 권한 정보 조회

### External Services
- **AWS S3**: 첨부 파일 URL 생성 및 접근 권한 관리
- **CloudFront CDN**: 프로필 이미지 최적화 및 배포

### Background Jobs
- **None**: 실시간 조회 API

## Security

### Authentication
- **JWTUserGuard**: JWT 토큰 기반 사용자 인증 필수

### Authorization
- 본인의 프로필만 조회 가능 (토큰의 userUUID와 일치 확인)
- 관리자는 다른 사용자 프로필 조회 가능 (`/admin/users/{uuid}/profiles`)

### Data Protection
- 민감한 개인정보 마스킹 처리 (전화번호 일부, 주소 일부)
- 파일 접근을 위한 Pre-signed URL 생성 (S3)
- HTTPS 전송 강제

### Rate Limiting
- 사용자당 분당 30회 프로필 조회 제한
- IP당 분당 100회 제한

## 특별 고려사항

### 개인정보보호
- **GDPR 준수**: 유럽 사용자의 개인정보 처리 기준
- **개인정보보호법**: 국내법 기준 개인정보 수집/이용 목적 명시
- **최소 수집 원칙**: 업무상 필요한 최소한의 정보만 제공

### 중대재해처벌법 준수
- 작업자 신원 확인용 필수 정보 포함
- 안전교육 이력과 연계 가능한 식별 정보
- 비상연락망 정보 포함

### 다국어 지원
- 사용자 locale에 따른 필드명 현지화
- 7개 언어 지원 (한국어, 영어, 중국어, 베트남어, 태국어, 미얀마어, 캄보디아어)
- 국적별 추가 필수 정보 차등 제공

### 파일 보안
- 전자서명 이미지 위조 방지를 위한 디지털 서명
- 신분증 파일의 암호화 저장
- 파일 접근 로그 상세 기록

### 성능 최적화
- 자주 조회되는 프로필 정보 Redis 캐싱
- CDN을 통한 이미지 파일 최적화
- 레이지 로딩을 통한 대용량 파일 처리

---
**관련 API**:
- `PATCH /v1/profiles` - 프로필 정보 수정
- `POST /v1/profiles/upload-profile-image` - 프로필 이미지 업로드
- `GET /v1/users/my-tong-places` - 사용자 소속 현장 조회

**업데이트**: 2025-08-20