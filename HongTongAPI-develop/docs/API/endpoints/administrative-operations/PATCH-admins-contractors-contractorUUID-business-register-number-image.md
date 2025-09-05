# PATCH /v1/admins/contractors/{contractorUUID}/business-register-number-image

## 개요 (Overview)
- **설명**: 시공사 사업자 등록번호 이미지를 변경하는 백오피스 관리자 전용 API. 기존 사업자등록증 이미지를 새로운 이미지로 교체하며, S3 Private 버킷에 업로드됩니다.
- **도메인**: Administrative Operations
- **우선순위**: High
- **인증 필요**: Yes
- **권한 레벨**: Back Office Admin (백오피스 관리자)

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `AdminsController`
- **Service**: `ContractorsService`
- **Method**: `replaceContractorBusinessRegisterNumberImg()`
- **Route**: `/v1/admins/contractors/{contractorUUID}/business-register-number-image`
- **Guards**: `JWTBackOfficeAdminGuard`

### 요청 (Request)

#### Headers
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "multipart/form-data"
}
```

#### Path Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|-----|-----|-----|
| contractorUUID | string | Yes | 이미지를 변경할 시공사의 UUID (ISO UUID 형식) |

#### Request Body (Multipart Form Data)
```typescript
{
  businessRegisterNumberImg?: Express.Multer.File; // 업로드할 사업자등록증 이미지 파일
}
```

**파일 업로드 제약사항:**
- **Field Name**: `businessRegisterNumberImg`
- **최대 파일 수**: 1개
- **지원 형식**: 이미지 파일 (JPEG, PNG, GIF 등)
- **업로드 대상**: AWS S3 Private Bucket
- **파일명 프리픽스**: `CONTRACTOR_PREFIX`

### 응답 (Response)

#### Success Response (200)
```typescript
{
  "id": number,
  "uuid": string,
  "createdAt": string,
  "updatedAt": string,
  "deletedAt": string | null,
  "name": string,
  "allowState": PERMISSION_STATE,
  "initializationState": INITIALIZATION_STATE,
  "address"?: string,
  "addressDetail"?: string,
  "longitude"?: number,
  "latitude"?: number,
  "email"?: string,
  "tel"?: string,
  "phone"?: string,
  "locale"?: string,
  "businessRegisterNumber": string,
  "dunsNumber"?: string,
  "timeZoneLocale": TIME_ZONE,
  "logoImg"?: string,
  "businessRegisterNumberImg"?: string, // 새로 업로드된 이미지 URL
  "version": number,
  "ownerUUID": string
}
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|---------|----------|-----|
| 400 | ValidationError | UUID 형식 오류 또는 파일 업로드 실패 |
| 401 | UnauthorizedException | JWT 토큰 인증 실패 |
| 403 | ForbiddenException | 백오피스 관리자 권한 부족 |
| 404 | NotFoundException | 해당 UUID의 시공사를 찾을 수 없음 |
| 408 | RequestTimeoutException | 요청 처리 시간 초과 |
| 429 | TooManyRequestsException | 요청 횟수 제한 초과 |
| 500 | InternalServerError | 서버 내부 오류 (파일 업로드 실패, DB 오류 등) |
| 503 | ServiceUnavailableException | 일시적 서비스 장애 |

## 비즈니스 로직 (Business Logic)

1. **시공사 존재 확인**
   - `contractorUUID`로 시공사 정보 조회
   - 시공사가 존재하지 않으면 404 에러 반환

2. **파일 업로드 처리** (조건부 실행)
   - `businessRegisterNumberImg` 파일이 제공된 경우에만 실행
   - AWS S3 Private Bucket에 파일 업로드
   - 파일명에 시공사 UUID를 포함한 고유 키 생성

3. **시공사 정보 업데이트**
   - 새로운 이미지 URL로 `businessRegisterNumberImg` 필드 업데이트
   - 기존 이미지는 자동으로 교체됨

4. **응답 반환**
   - 업데이트된 시공사 정보 전체 반환
   - 파일이 제공되지 않은 경우 기존 시공사 정보 그대로 반환

## 데이터베이스 작업 (Database Operations)

### 트랜잭션 관리
- `executeQueryWithTransaction` 유틸리티 사용
- 모든 DB 작업이 단일 트랜잭션 내에서 실행
- 에러 발생 시 자동 롤백 처리

### 조회 작업
- `ContractorsService.findContractor()` - 시공사 정보 조회
- `ContractorDefaultSelect` 기본 필드 선택

### 업데이트 작업
- `ContractorsService.updateContractor()` - 시공사 정보 업데이트
- 버전 관리 및 업데이트 시간 자동 갱신

## 의존성 (Dependencies)

### 주요 서비스
- **ContractorsService**: 시공사 정보 관리
- **MulterService**: 파일 업로드 처리
- **ConfigService**: S3 버킷 설정 관리

### AWS 통합
- **S3 Private Bucket**: 사업자등록증 이미지 보안 저장
- **파일 권한**: Private 접근 제어로 보안성 확보

### 유틸리티
- **executeQueryWithTransaction**: 트랜잭션 관리
- **getSerializedErrorHandler**: 에러 로깅 및 직렬화

## 보안 고려사항 (Security Considerations)

### 인증 및 권한 관리
- **JWT 인증**: Bearer 토큰 기반 인증 필수
- **백오피스 전용**: `JWTBackOfficeAdminGuard`로 관리자만 접근 허용
- **권한 검증**: 관리자 계정 토큰 검증

### 파일 보안
- **Private S3 Bucket**: 일반 사용자 직접 접근 불가
- **파일 타입 검증**: 이미지 파일만 허용
- **파일 크기 제한**: 업로드 용량 제한 적용

### 데이터 보호
- **트랜잭션 보장**: 데이터 일관성 유지
- **에러 로깅**: 보안 감사를 위한 상세 로그 기록

## 사용 예시 (Usage Examples)

### cURL 예시
```bash
curl -X PATCH \
  "https://api.example.com/v1/admins/contractors/550e8400-e29b-41d4-a716-446655440000/business-register-number-image" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: multipart/form-data" \
  -F "businessRegisterNumberImg=@/path/to/business-register.jpg"
```

### JavaScript/TypeScript 예시
```typescript
const formData = new FormData();
formData.append('businessRegisterNumberImg', file);

const response = await fetch(
  '/v1/admins/contractors/550e8400-e29b-41d4-a716-446655440000/business-register-number-image',
  {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${jwtToken}`,
    },
    body: formData,
  }
);

const updatedContractor = await response.json();
```

### HTTP Request 예시
```http
PATCH /v1/admins/contractors/550e8400-e29b-41d4-a716-446655440000/business-register-number-image HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="businessRegisterNumberImg"; filename="business-register.jpg"
Content-Type: image/jpeg

[바이너리 데이터]
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

## 관련 문서

### 연관 API 엔드포인트
- [GET /v1/contractors/infos](/docs/API/endpoints/contractor-management/GET-contractors-infos.md) - 시공사 정보 조회
- [PATCH /v1/contractors/update-infos](/docs/API/endpoints/contractor-management/PATCH-contractors-update-infos.md) - 시공사 정보 수정
- [POST /v1/contractors/logo-img/{contractorUUID}](/docs/API/endpoints/contractor-management/POST-contractors-logo-img-contractorUUID.md) - 시공사 로고 업로드

### 관련 시스템 문서
- [파일 업로드 가이드](/docs/API/file-upload-guide.md)
- [백오피스 관리자 권한 관리](/docs/API/admin-permissions.md)
- [AWS S3 통합 가이드](/docs/API/aws-s3-integration.md)

---
작성일: 2025-08-29  
검수 상태: ✅ Verified  
API 버전: v1  
권한 레벨: Back Office Admin Only