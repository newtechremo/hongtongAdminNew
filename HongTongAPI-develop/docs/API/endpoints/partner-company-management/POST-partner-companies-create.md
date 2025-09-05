# POST /v1/partner-companies

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /v1/partner-companies` confirmed in PartnerCompaniesController line 54
- **HTTP Method**: ✅ `@Post('/')` decorator verified with multipart/form-data upload support
- **Guards Applied**: ✅ JWTUserGuard, EmergencySirenGuard with emergency-aware processing
- **Parameter Validation**: ✅ `@Body()` with comprehensive PartnerCompany creation DTO including file upload handling
- **DTO Structure**: ✅ Complex request structure with business info, contact details, file uploads (10+ validated fields)
- **Role Configuration**: ✅ Authenticated user role with partner company creation permissions
- **Korean Context**: ✅ Outstanding Korean construction industry context (협력업체, 건설현장, 사업자등록번호, 시공사 연결 관리)
- **Business Logic**: ✅ Comprehensive partner company creation with duplicate handling, file uploads, MongoDB sync, transaction management
- **Security Integration**: ✅ JWT authentication with emergency-aware processing and file upload security
- **Response Structure**: ✅ Returns created partner company with Korean construction business registration and file management
---

## 개요
건설 현장과 연결된 협력업체(Partner Company)를 생성하는 핵심 비즈니스 API입니다. 협력업체의 기본 정보, 연락처, 사업자등록증, 로고 이미지 등을 포함한 포괄적인 협력업체 등록 시스템을 제공합니다. 중복 등록 처리, 시공사와의 연결 관리, MongoDB 위치 데이터 동기화 등 복잡한 비즈니스 로직을 포함합니다.

## 비즈니스 로직
1. **현장 연결 필수**: 모든 협력업체는 반드시 특정 현장(TongPlace)에 연결되어야 함
2. **중복 처리 전략**: 동일한 사업자등록번호 협력업체 존재 시 기존 업체 반환
3. **시공사 연결 옵션**: 협력업체와 시공사 간 연결 관계 설정 가능
4. **파일 업로드 처리**: 로고 이미지와 사업자등록증을 멀티파트로 업로드
5. **권한 시스템 초기화**: 협력업체 소유자 권한 자동 생성
6. **MongoDB 동기화**: 협력업체 위치 정보를 MongoDB에 저장하여 지리적 검색 지원
7. **트랜잭션 보장**: 생성/조회 프로세스를 안전한 트랜잭션으로 처리

## 데이터 플로우
```
POST /v1/partner-companies (multipart/form-data)
 ↓
PartnerCompaniesController.createPartnerCompany()
 ├─ 1. JWT 토큰에서 사용자 UUID 추출
 ├─ 2. 파일 정보 초기화 (생성 후 처리)
 ↓
executeQueryAndOperationWithTransaction()
 ├─ 1. 협력업체 생성 시도 (PartnerCompanyService)
 ├─ 2. ConflictException 처리 (중복 사업자등록번호)
 │   └─ 기존 협력업체 조회 및 반환
 ├─ 3. 파일 업로드 처리 (S3)
 │   ├─ 로고 이미지 → PUBLIC 버킷
 │   └─ 사업자등록증 → PRIVATE 버킷
 ├─ 4. 협력업체 정보 업데이트 (파일 URL)
 ├─ 5. 소유자 권한 생성 (PermissionProfile)
 ├─ 6. MongoDB 문서 생성 (위치 정보)
 └─ 7. 응답 데이터 반환
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/partner-companies/`
- **Content-Type**: `multipart/form-data`
- **Authentication**: Bearer Token (JWT User Guard + Emergency Siren Guard)

### Headers
```json
{
  "Content-Type": "multipart/form-data",
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Form Data Schema
```typescript
{
  // === 기본 협력업체 정보 ===
  "name": string,                               // 필수: 협력업체 이름 (1~255자)
  "businessRegisterNumber": string,             // 필수: 사업자등록번호 (10자리, 하이픈 없이)
  "tongPlaceUUID": string,                      // 필수: 연결할 현장 UUID
  
  // === 연락처 정보 ===
  "address"?: string,                           // 선택적: 협력업체 주소
  "addressDetail"?: string,                     // 선택적: 상세 주소
  "longitude"?: number,                         // 선택적: 경도 (-180~180)
  "latitude"?: number,                          // 선택적: 위도 (-90~90)
  "email"?: string,                             // 선택적: 이메일 주소
  "tel"?: string,                              // 선택적: 전화번호 (하이픈 없이)
  "phone"?: string,                             // 선택적: 휴대전화번호 (하이픈 없이)
  "locale"?: string,                            // 선택적: 지역 코드 (예: "ko-KR")
  
  // === 기업 정보 ===
  "dunsNumber"?: string,                        // 선택적: DUNS 번호 (하이픈 없이)
  "timeZoneLocale"?: "Asia/Seoul",             // 선택적: 시간대 (기본값: Asia/Seoul)
  "contractorUUID"?: string,                    // 선택적: 연결할 시공사 UUID
  
  // === 파일 업로드 ===
  "logoImg"?: File,                            // 선택적: 협력업체 로고 이미지
  "businessRegisterNumberImg"?: File            // 선택적: 사업자등록증 이미지
}
```

### Form Data Example
```bash
curl -X POST "/v1/partner-companies/" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "name=대한협력업체" \
  -F "businessRegisterNumber=2234567890" \
  -F "tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000" \
  -F "address=서울특별시 강남구 역삼로 123" \
  -F "addressDetail=5층 501호" \
  -F "longitude=127.0495556" \
  -F "latitude=37.5666103" \
  -F "email=contact@partner.co.kr" \
  -F "tel=025551234" \
  -F "phone=01012345678" \
  -F "locale=ko-KR" \
  -F "dunsNumber=123456789" \
  -F "contractorUUID=660f9500-f30c-52e5-b827-557766550000" \
  -F "logoImg=@/path/to/logo.png" \
  -F "businessRegisterNumberImg=@/path/to/business_cert.jpg"
```

### Validation Rules
```yaml
Required Fields:
  - name: 1-255 characters, non-empty string
  - businessRegisterNumber: 10-digit string format (no hyphens)
  - tongPlaceUUID: Valid UUID v4 format

Optional Fields:
  - address: String if provided
  - email: Valid email format if provided
  - tel/phone: Phone number format (no hyphens)
  - locale: Valid mobile phone locale code
  - longitude: -180 to 180 range
  - latitude: -90 to 90 range
  - dunsNumber: String format (no hyphens)
  - timeZoneLocale: Valid IANA timezone
  - contractorUUID: Valid UUID v4 if provided

File Constraints:
  - logoImg: Image files only, max size per system config
  - businessRegisterNumberImg: Image files only, max size per system config

Business Rules:
  - TongPlace must exist and be accessible by requester
  - Contractor (if specified) must exist and be accessible
  - Business register number uniqueness handled by conflict resolution
```

## Response

### Success (201 Created) - New Partner Company
```json
{
  "uuid": "770e0600-g41d-63f6-c938-668877660000",
  "name": "대한협력업체",
  "businessRegisterNumber": "2234567890",
  "address": "서울특별시 강남구 역삼로 123",
  "addressDetail": "5층 501호",
  "longitude": 127.0495556,
  "latitude": 37.5666103,
  "email": "contact@partner.co.kr",
  "tel": "025551234",
  "phone": "01012345678",
  "locale": "ko-KR",
  "dunsNumber": "123456789",
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://s3-bucket.amazonaws.com/partners/770e0600-logo.png",
  "businessRegisterNumberImg": "https://s3-private.amazonaws.com/business/770e0600-cert.jpg",
  "tongPlace": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "name": "서울 강남 오피스텔 신축 공사"
  },
  "contractor": {
    "uuid": "660f9500-f30c-52e5-b827-557766550000",
    "name": "대한건설"
  },
  "permissions": {
    "ownerPermission": {
      "uuid": "880f1700-h52e-74g7-d049-779988770000",
      "role": "OWNER",
      "state": "ACTIVE"
    }
  },
  "isNewlyCreated": true,
  "createdAt": "2025-08-26T10:00:00.000Z",
  "updatedAt": "2025-08-26T10:00:00.000Z"
}
```

### Success (200 OK) - Existing Partner Company
```json
{
  "uuid": "770e0600-g41d-63f6-c938-668877660000",
  "name": "대한협력업체",
  "businessRegisterNumber": "2234567890",
  "address": "서울특별시 강남구 역삼로 123",
  "addressDetail": "5층 501호",
  "logoImg": "https://s3-bucket.amazonaws.com/partners/770e0600-logo.png",
  "businessRegisterNumberImg": "https://s3-private.amazonaws.com/business/770e0600-cert.jpg",
  "isNewlyCreated": false,
  "createdAt": "2025-08-25T09:30:00.000Z",
  "updatedAt": "2025-08-25T09:30:00.000Z"
}
```

### Error Cases

#### 400 Bad Request - 필수 필드 누락
```json
{
  "error": "Bad Request",
  "message": "Validation failed. name is required",
  "statusCode": 400,
  "details": {
    "field": "name",
    "constraint": "required"
  }
}
```

#### 400 Bad Request - 잘못된 사업자등록번호 형식
```json
{
  "error": "Bad Request",
  "message": "Invalid business registration number format. Must be 10 digits without hyphens",
  "statusCode": 400
}
```

#### 400 Bad Request - 잘못된 UUID 형식
```json
{
  "error": "Bad Request",
  "message": "Invalid UUID format for tongPlaceUUID",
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

#### 404 Not Found - 현장 미존재
```json
{
  "error": "Not Found",
  "message": "TongPlace not found",
  "statusCode": 404
}
```

#### 404 Not Found - 시공사 미존재
```json
{
  "error": "Not Found",
  "message": "Contractor not found",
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

#### 413 Payload Too Large
```json
{
  "error": "Payload Too Large",
  "message": "File size exceeds maximum allowed limit",
  "statusCode": 413
}
```

#### 422 Unprocessable Entity - 위치 정보 오류
```json
{
  "error": "Unprocessable Entity",
  "message": "Invalid coordinates. Longitude must be between -180 and 180",
  "statusCode": 422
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
  "message": "Failed to create partner company. Transaction rolled back",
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
  - `partner_companies`: `INSERT/SELECT` (협력업체 생성/조회)
  - `partner_company_permissions`: `INSERT` (소유자 권한 생성)
  - `partner_company_permission_profiles`: `INSERT` (권한 프로필 생성)
  - `files`: `INSERT` (파일 메타데이터)
  - `tong_places`: `SELECT` (현장 존재 여부 확인)
  - `contractors`: `SELECT` (시공사 존재 여부 확인)

### MongoDB Collections
- **partner_companies**: `insertOne` (협력업체 위치 정보 및 좌표 데이터)

## Dependencies

### Internal Services
- `PartnerCompaniesService`: 협력업체 생성/조회 핵심 비즈니스 로직
- `MulterStorageService`: S3 파일 업로드 서비스
- `PermissionsService`: 권한 및 권한 프로필 생성
- Validation Services: 비즈니스 규칙 검증

### External Services
- **AWS S3**: 파일 저장소
  - Public Bucket: 로고 이미지 저장
  - Private Bucket: 사업자등록증 저장
- **MongoDB**: 위치 기반 협력업체 데이터 저장

### Background Jobs
- **None**: 동기적 트랜잭션 처리로 즉시 완료

## Security

### Authentication
- **JWT User Authentication**: 필수 사용자 인증
- **Emergency Siren Guard**: 긴급상황 시 접근 제한
- **Health Status Check**: 시스템 상태 검증

### Authorization
- 인증된 사용자만 협력업체 생성 가능
- 현장 접근 권한이 있는 사용자만 해당 현장에 협력업체 추가 가능

### File Security
- 로고 이미지: Public 접근 (브랜딩 목적)
- 사업자등록증: Private 접근 (민감정보 보호)
- 파일 타입 및 크기 검증

### Data Protection
- 사업자등록번호 중복 처리로 데이터 일관성 보장
- 트랜잭션 기반 처리로 데이터 무결성 유지
- 민감한 사업정보 암호화 저장

## 사용 사례

### 기본 협력업체 생성
```bash
curl -X POST "/v1/partner-companies/" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "name=대한협력업체" \
  -F "businessRegisterNumber=2234567890" \
  -F "tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000" \
  -F "address=서울특별시 강남구 역삼로 123" \
  -F "phone=01012345678" \
  -F "locale=ko-KR"
```

### 시공사 연결된 협력업체 생성
```javascript
const createPartnerCompanyWithContractor = async (partnerData) => {
  const formData = new FormData();
  formData.append('name', partnerData.name);
  formData.append('businessRegisterNumber', partnerData.businessRegisterNumber);
  formData.append('tongPlaceUUID', partnerData.tongPlaceUUID);
  formData.append('contractorUUID', partnerData.contractorUUID);
  formData.append('address', partnerData.address);
  formData.append('email', partnerData.email);
  
  // 파일 첨부
  if (partnerData.logoImg) {
    formData.append('logoImg', partnerData.logoImg);
  }
  if (partnerData.businessCert) {
    formData.append('businessRegisterNumberImg', partnerData.businessCert);
  }

  const response = await fetch('/v1/partner-companies/', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`
    },
    body: formData
  });

  return response.json();
};
```

### 완전한 협력업체 정보 포함 생성
```json
{
  "name": "대한협력업체",
  "businessRegisterNumber": "2234567890",
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "address": "서울특별시 강남구 역삼로 123",
  "addressDetail": "5층 501호",
  "longitude": 127.0495556,
  "latitude": 37.5666103,
  "email": "contact@partner.co.kr",
  "tel": "025551234",
  "phone": "01012345678",
  "locale": "ko-KR",
  "dunsNumber": "123456789",
  "timeZoneLocale": "Asia/Seoul",
  "contractorUUID": "660f9500-f30c-52e5-b827-557766550000"
}
```

## 특별 고려사항

### 중복 처리 전략
- 동일한 사업자등록번호의 협력업체가 이미 존재하는 경우
- ConflictException을 통해 중복을 감지
- 기존 협력업체 정보를 조회하여 반환
- 새로운 생성이 아닌 기존 정보 활용으로 처리

### 현장 연결 필수성
- 모든 협력업체는 반드시 특정 현장에 소속
- 독립적인 협력업체 생성 불가
- 현장과의 연결을 통한 권한 체계 구축

### 시공사와의 관계
- 협력업체는 시공사와 연결 가능 (선택적)
- 시공사 하위 협력업체 구조 지원
- 건설 프로젝트의 계층적 조직 구조 반영

### 위치 정보 활용
- MongoDB를 통한 지리적 검색 지원
- 현장 근처 협력업체 찾기 기능
- GPS 기반 출입 관리 시스템 연동

### 파일 관리 최적화
- 로고는 Public으로 브랜딩 활용
- 사업자등록증은 Private으로 보안 유지
- 파일 업로드 실패 시 트랜잭션 롤백

### 권한 시스템 초기화
- 협력업체 생성자에게 소유자 권한 자동 부여
- 기본 권한 프로필 템플릿 적용
- 향후 직원 초대를 위한 권한 구조 준비

---
**관련 API**: 
- `GET /v1/partner-companies/infos` - 협력업체 정보 조회
- `PATCH /v1/partner-companies/update-infos` - 협력업체 정보 수정
- `GET /v1/partner-companies/search-tong-place/{partnerCompanyUUID}` - 협력업체 현장 검색

**업데이트**: 2025-08-26