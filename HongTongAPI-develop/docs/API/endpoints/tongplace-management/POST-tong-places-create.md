# POST /v1/tong-places

## 개요
건설 현장(TongPlace)을 생성하는 핵심 비즈니스 API입니다. 시공사 관리, 파일 업로드, 권한 프로필 생성, 기본 위험성 평가 카테고리 설정 등을 포함한 포괄적인 현장 생성 워크플로우를 담당합니다. 건설업계의 복잡한 요구사항을 반영하여 현장 분류, 시공사 정보, 공사 정보를 종합적으로 관리합니다.

## 비즈니스 로직
1. **현장 분류 관리**: 최초 시공사, 기존 시공사, 단독 현장 구분
2. **멀티파트 파일 업로드**: 현장 사진, 사업자등록증 이미지 처리
3. **시공사 통합 관리**: 새 시공사 생성 또는 기존 시공사 연결
4. **권한 시스템 초기화**: 소유자 권한 프로필 및 기본 권한 설정
5. **위험성 평가 준비**: 기본 위험성 평가 카테고리 자동 생성
6. **MongoDB 동기화**: 현장 위치 정보 및 메타데이터를 MongoDB에 저장
7. **트랜잭션 보장**: 전체 프로세스를 단일 트랜잭션으로 처리

## 데이터 플로우
```
POST /v1/tong-places (multipart/form-data)
 ↓
TongPlacesController.createTongPlace()
 ├─ 1. 파일 업로드 검증 (현장 사진, 사업자등록증)
 ├─ 2. 시간대 처리 (constructionStartDate/EndDate)
 ├─ 3. 매개변수 검증 (createTongPlaceParamCheck)
 ↓
executeQueryWithTransaction()
 ├─ 1. TongPlace Entity 생성 (MySQL)
 ├─ 2. S3 파일 업로드 (AWS S3)
 │   ├─ 현장 이미지 → PUBLIC 버킷
 │   └─ 사업자등록증 → PRIVATE 버킷
 ├─ 3. 시공사 처리 (생성/조회)
 ├─ 4. 권한 프로필 생성
 ├─ 5. 기본 위험성 평가 카테고리 생성
 ├─ 6. MongoDB 현장 문서 생성
 └─ 7. 응답 데이터 반환
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/tong-places/`
- **Content-Type**: `multipart/form-data`
- **Authentication**: Bearer Token (JWT User Guard)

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
  // === 기본 현장 정보 ===
  "industryClassification": "CONSTRUCTION" | "INDUSTRY",    // 필수: 산업구분
  "name": string,                                           // 필수: 현장 이름 (1~255자)
  "placeImg"?: File,                                       // 선택적: 현장 사진 (이미지 파일)
  "businessRegisterNumberImg"?: File,                      // 선택적: 사업자등록증 이미지
  
  // === 시공사 정보 ===
  "placeClassification": "INITIAL_CONTRACTOR" |           // 필수: 현장 구분
                        "EXISTING_CONTRACTOR" | 
                        "NONE",
  "contractorName"?: string,                              // 선택적: 시공사 이름
  "affiliatedCompany"?: string,                           // 선택적: 단독현장 소속명
  "contractorBusinessRegisterNumber"?: string,            // 선택적: 시공사 사업자등록번호
  "businessRegisterNumber"?: string,                      // 선택적: 현장 사업자등록번호
  "contractorDunsNumber"?: string,                        // 선택적: 시공사 DUNS 번호
  "dunsNumber"?: string,                                  // 선택적: 현장 DUNS 번호
  
  // === 공사 정보 ===
  "constructionStartDate": string,                        // 필수: 공사 시작일 (ISO 8601)
  "constructionEndDate": string,                          // 필수: 공사 종료일 (ISO 8601)
  "constructionType": "ARCHITECTURE" |                   // 필수: 공사 종류
                     "CIVIL_ENGINEERING" | 
                     "PLANT" | 
                     "ETC",
  "constructionAmount": number,                           // 필수: 공사 금액 (백만원)
  
  // === 위치 정보 ===
  "address": string,                                      // 필수: 현장 주소
  "addressDetail"?: string,                               // 선택적: 상세 주소
  "longitude"?: number,                                   // 선택적: 경도 (-180~180)
  "latitude"?: number,                                    // 선택적: 위도 (-90~90)
  
  // === 연락처 & 기타 ===
  "tongPlaceNumber": string,                              // 필수: 현장 전화번호
  "locale": string,                                       // 필수: 지역 코드 (예: "ko-KR")
  "timeZoneLocale"?: "Asia/Seoul",                       // 선택적: 시간대 (기본값: Asia/Seoul)
  "workersCompensationClaimNumber"?: string,              // 선택적: 산재 개시 번호
  "referralCode"?: string                                 // 선택적: 추천 코드 (5-20자)
}
```

### Form Data Example
```bash
curl -X POST "/v1/tong-places/" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "industryClassification=CONSTRUCTION" \
  -F "name=서울 강남 오피스텔 신축 공사" \
  -F "placeImg=@/path/to/place_image.jpg" \
  -F "businessRegisterNumberImg=@/path/to/business_cert.jpg" \
  -F "placeClassification=INITIAL_CONTRACTOR" \
  -F "contractorName=대한건설" \
  -F "contractorBusinessRegisterNumber=1234567890" \
  -F "constructionStartDate=2025-01-01T00:00:00.000Z" \
  -F "constructionEndDate=2025-12-31T23:59:59.999Z" \
  -F "constructionType=ARCHITECTURE" \
  -F "constructionAmount=5000" \
  -F "address=서울특별시 강남구 테헤란로 123" \
  -F "addressDetail=지하 1층~지상 20층" \
  -F "longitude=127.0495556" \
  -F "latitude=37.5666103" \
  -F "tongPlaceNumber=02-1234-5678" \
  -F "locale=ko-KR"
```

### Validation Rules
```yaml
Required Fields:
  - industryClassification: CONSTRUCTION | INDUSTRY
  - name: 1-255 characters
  - placeClassification: INITIAL_CONTRACTOR | EXISTING_CONTRACTOR | NONE
  - constructionStartDate: Valid ISO 8601 date
  - constructionEndDate: Valid ISO 8601 date  
  - constructionType: ARCHITECTURE | CIVIL_ENGINEERING | PLANT | ETC
  - constructionAmount: Positive number
  - address: Non-empty string
  - tongPlaceNumber: Valid phone number format
  - locale: Valid mobile locale code

Conditional Requirements:
  - contractorName: Required when placeClassification = INITIAL_CONTRACTOR
  - contractorBusinessRegisterNumber: Required when placeClassification = INITIAL_CONTRACTOR
  - affiliatedCompany: Optional for NONE classification
  
File Constraints:
  - placeImg: Image files only, max size defined by system
  - businessRegisterNumberImg: Image files only, max size defined by system
  
Business Rules:
  - constructionEndDate must be after constructionStartDate
  - businessRegisterNumber: 10-digit number format
  - longitude: -180 to 180 range
  - latitude: -90 to 90 range
  - referralCode: 5-20 characters if provided
```

## Response

### Success (201 Created)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "name": "서울 강남 오피스텔 신축 공사",
  "industryClassification": "CONSTRUCTION",
  "placeClassification": "INITIAL_CONTRACTOR",
  "constructionType": "ARCHITECTURE",
  "constructionAmount": 5000,
  "constructionStartDate": "2025-01-01T00:00:00.000Z",
  "constructionEndDate": "2025-12-31T23:59:59.999Z",
  "address": "서울특별시 강남구 테헤란로 123",
  "addressDetail": "지하 1층~지상 20층",
  "longitude": 127.0495556,
  "latitude": 37.5666103,
  "tongPlaceNumber": "02-1234-5678",
  "locale": "ko-KR",
  "timeZoneLocale": "Asia/Seoul",
  "state": "APPROVAL_PENDING",
  "placeImg": "https://s3-bucket.amazonaws.com/tongplace/images/550e8400-place.jpg",
  "businessRegisterNumberImg": "https://s3-private.amazonaws.com/business/550e8400-cert.jpg",
  "contractor": {
    "uuid": "660f9500-f30c-52e5-b827-557766550000",
    "name": "대한건설",
    "businessRegisterNumber": "1234567890"
  },
  "permissions": {
    "ownerPermission": {
      "uuid": "770e0600-g41d-63f6-c938-668877660000",
      "role": "OWNER",
      "state": "ACTIVE"
    }
  },
  "createdAt": "2025-08-26T10:00:00.000Z",
  "updatedAt": "2025-08-26T10:00:00.000Z"
}
```

### Error Cases

#### 400 Bad Request - 매개변수 검증 실패
```json
{
  "error": "Bad Request",
  "message": "Validation failed. contractorName is required when placeClassification is INITIAL_CONTRACTOR",
  "statusCode": 400,
  "details": {
    "field": "contractorName",
    "constraint": "required_for_initial_contractor"
  }
}
```

#### 400 Bad Request - 파일 업로드 실패
```json
{
  "error": "Bad Request", 
  "message": "Invalid file format. Only image files are allowed for placeImg",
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

#### 408 Request Timeout
```json
{
  "error": "Request Timeout",
  "message": "Request timeout",
  "statusCode": 408
}
```

#### 409 Conflict - 중복 현장
```json
{
  "error": "Conflict",
  "message": "TongPlace with same name and address already exists",
  "statusCode": 409
}
```

#### 422 Unprocessable Entity - 비즈니스 로직 위반
```json
{
  "error": "Unprocessable Entity",
  "message": "Construction end date must be after start date",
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
  "message": "Failed to create TongPlace. Transaction rolled back",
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
  - `tong_places`: `INSERT` (새 현장 생성)
  - `contractors`: `INSERT/SELECT` (시공사 생성/조회)
  - `tong_place_permissions`: `INSERT` (소유자 권한 생성)
  - `tong_place_permission_profiles`: `INSERT` (권한 프로필 생성)
  - `risk_categories`: `INSERT` (기본 위험성 평가 카테고리)
  - `files`: `INSERT` (업로드된 파일 메타데이터)

### MongoDB Collections
- **tongplaces**: `insertOne` (현장 위치 정보 및 좌표 데이터)

## Dependencies

### Internal Services
- `TongPlacesService`: 현장 생성 핵심 비즈니스 로직
- `ContractorsService`: 시공사 생성/조회 로직  
- `PermissionsService`: 권한 및 권한 프로필 생성
- `RiskCategoriesService`: 기본 위험성 평가 카테고리 생성
- `MulterStorageService`: S3 파일 업로드 서비스

### External Services
- **AWS S3**: 파일 저장 (현장 사진, 사업자등록증)
  - Public Bucket: 현장 이미지
  - Private Bucket: 사업자등록증 이미지
- **MongoDB**: 위치 기반 현장 데이터 저장

### Background Jobs
- **None**: 동기적 트랜잭션 처리로 즉시 완료

## Security

### Authentication
- **JWT User Authentication**: 필수 사용자 인증
- **Health Status Check**: 시스템 상태 검증

### Authorization
- 인증된 사용자만 현장 생성 가능
- 생성된 현장의 소유자 권한 자동 부여

### File Security
- Public 이미지: CDN을 통한 공개 접근
- 사업자등록증: Private 버킷으로 보안 저장
- 파일 타입 검증 및 크기 제한

### Data Protection
- 트랜잭션 기반 데이터 일관성 보장
- 민감한 사업자 정보 암호화 저장
- 위치 정보 정확성 검증

## 사용 사례

### 최초 시공사 현장 생성
```javascript
const createTongPlace = async () => {
  const formData = new FormData();
  formData.append('industryClassification', 'CONSTRUCTION');
  formData.append('name', '서울 강남 오피스텔 신축 공사');
  formData.append('placeClassification', 'INITIAL_CONTRACTOR');
  formData.append('contractorName', '대한건설');
  formData.append('contractorBusinessRegisterNumber', '1234567890');
  formData.append('constructionType', 'ARCHITECTURE');
  formData.append('constructionAmount', '5000');
  formData.append('constructionStartDate', '2025-01-01T00:00:00.000Z');
  formData.append('constructionEndDate', '2025-12-31T23:59:59.999Z');
  formData.append('address', '서울특별시 강남구 테헤란로 123');
  formData.append('tongPlaceNumber', '02-1234-5678');
  formData.append('locale', 'ko-KR');
  
  // 파일 첨부
  formData.append('placeImg', placeImageFile);
  formData.append('businessRegisterNumberImg', businessCertFile);

  const response = await fetch('/v1/tong-places/', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`
    },
    body: formData
  });
  
  return response.json();
};
```

### 단독 현장 생성
```bash
curl -X POST "/v1/tong-places/" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "industryClassification=CONSTRUCTION" \
  -F "name=개인 주택 리모델링" \
  -F "placeClassification=NONE" \
  -F "affiliatedCompany=개인사업자" \
  -F "constructionType=ARCHITECTURE" \
  -F "constructionAmount=200" \
  -F "constructionStartDate=2025-03-01T00:00:00.000Z" \
  -F "constructionEndDate=2025-06-30T23:59:59.999Z" \
  -F "address=서울특별시 마포구 홍대로 100" \
  -F "tongPlaceNumber=02-9876-5432" \
  -F "locale=ko-KR"
```

## 특별 고려사항

### 트랜잭션 처리
- 전체 현장 생성 프로세스를 단일 트랜잭션으로 관리
- 실패 시 모든 변경사항 롤백 (파일 업로드 포함)
- MySQL과 MongoDB 간 데이터 일관성 보장

### 시공사 관리 전략
- **INITIAL_CONTRACTOR**: 새로운 시공사 생성
- **EXISTING_CONTRACTOR**: 기존 시공사와 연결 
- **NONE**: 단독 현장 (시공사 없음)

### 파일 업로드 최적화
- 멀티파트 업로드로 대용량 이미지 처리
- S3 버킷별 접근 권한 차별화
- 업로드 실패 시 트랜잭션 롤백

### 권한 시스템 초기화
- 현장 생성자에게 OWNER 권한 자동 부여
- 기본 권한 프로필 템플릿 적용
- 향후 사용자 초대를 위한 권한 구조 준비

### 위험성 평가 준비
- 건설업 표준 위험성 평가 카테고리 자동 생성
- 현장 특성에 맞는 기본 위험 요소 분류
- 후속 위험성 평가 문서 작성 기반 마련

---
**관련 API**: 
- `GET /v1/tong-places/find-one/{tongPlaceUUID}` - 현장 상세 조회
- `PATCH /v1/tong-places/manage/{tongPlaceUUID}/info` - 현장 정보 수정
- `POST /v1/tong-places/create-tong-place-transaction` - 현장 생성 트랜잭션 조회

**업데이트**: 2025-08-26