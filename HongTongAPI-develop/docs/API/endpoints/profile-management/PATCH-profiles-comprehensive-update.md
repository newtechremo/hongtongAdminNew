# PATCH /v1/profiles

## 개요
사용자의 포괄적인 프로필 정보를 업데이트하는 핵심 개인 정보 관리 API입니다. 개인 기본 정보, 건강 정보, 비상연락처, 프로필 이미지, 전자서명, 기타 서류 등을 포함한 완전한 프로필 데이터를 멀티파트 파일 업로드와 함께 처리합니다. 건설업계의 안전관리 요구사항을 반영하여 상세한 건강 및 안전 관련 정보를 관리합니다.

## 비즈니스 로직
1. **종합적 프로필 관리**: 개인정보, 건강정보, 경력정보, 안전정보를 통합 관리
2. **멀티파일 업로드**: 프로필 사진, 전자서명, 기타 서류를 동시 처리
3. **썸네일 자동 생성**: 원본과 썸네일 버전을 각각 업로드하여 성능 최적화
4. **비상연락처 관리**: 건설 현장 안전을 위한 필수 비상연락처 정보
5. **건강정보 추적**: 혈압, 혈액형, 음주/흡연 습관, 기저질환 등 안전 관련 정보
6. **파일 버전 관리**: 기존 파일 삭제 및 새 파일 업로드를 트랜잭션으로 처리
7. **전화번호 동기화**: 프로필과 권한 프로필 간 전화번호 일관성 유지

## 데이터 플로우
```
PATCH /v1/profiles (multipart/form-data)
 ↓
ProfilesController.updateProfile()
 ├─ 1. 비상연락처 정보 검증 (updateProfileParamEmergencyCheck)
 ├─ 2. JWT 토큰에서 사용자 UUID 추출
 ├─ 3. 파일 업로드 검증 (updateProfileFileCheck)
 ↓
executeQueryWithTransaction()
 ├─ 1. 파일 업로드 처리 (S3)
 │   ├─ 프로필 이미지 → PUBLIC 버킷
 │   ├─ 전자서명 → PRIVATE 버킷  
 │   ├─ 기타 서류 → PRIVATE 버킷
 │   └─ 썸네일 처리
 ├─ 2. 기존 파일 삭제 처리 (deleteFileUUIDList)
 ├─ 3. Profile Entity 업데이트 (MySQL)
 ├─ 4. File 메타데이터 생성/업데이트
 ├─ 5. 전화번호 동기화 (Profile + PermissionProfile)
 └─ 6. 업데이트된 프로필 정보 반환
```

## Request

### Method & Path
- **Method**: `PATCH`
- **Path**: `/v1/profiles/`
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
  // === 기본 개인 정보 ===
  "name"?: string,                              // 선택적: 이름
  "birthDay"?: string,                          // 선택적: 생년월일 (ISO 8601)
  "gender"?: "M" | "F",                        // 선택적: 성별
  "nationality"?: string,                       // 선택적: 국적
  "address"?: string,                           // 선택적: 주소
  "addressDetail"?: string,                     // 선택적: 상세 주소
  "representativeIndustry"?: string,            // 선택적: 대표 업종
  "career"?: number,                            // 선택적: 경력 (년수)
  "careerDisclosureStatus"?: boolean,           // 선택적: 경력사항 공개 여부
  
  // === 비상연락처 정보 ===
  "emergencyContactName"?: string,              // 선택적: 비상연락처 이름
  "emergencyContactGender"?: "M" | "F",         // 선택적: 비상연락처 성별
  "emergencyContactRelation"?: number,          // 선택적: 비상연락처 관계 (enum)
  "emergencyContactPhone"?: string,             // 선택적: 비상연락처 전화번호
  "emergencyContactLocale"?: string,            // 선택적: 비상연락처 지역코드
  
  // === 건강 정보 ===
  "bloodType"?: number,                         // 선택적: 혈액형 (enum)
  "highestBloodPressure"?: number,              // 선택적: 최고혈압
  "lowestBloodPressure"?: number,               // 선택적: 최저혈압
  "underlyingDiseases"?: boolean,               // 선택적: 기저질환 여부
  "dailySmoking"?: number,                      // 선택적: 하루 흡연량 (enum)
  "weeklyDrinking"?: number,                    // 선택적: 1주일 음주횟수 (enum)
  "oneTimeAlcoholDrink"?: number,               // 선택적: 음주 1회 섭취량 (enum)
  
  // === 파일 업로드 ===
  "profileImg"?: File,                          // 선택적: 프로필 이미지 원본
  "profileImg_thumbnail"?: File,                // 선택적: 프로필 이미지 썸네일
  "signature"?: File,                           // 선택적: 전자서명 원본
  "signature_thumbnail"?: File,                 // 선택적: 전자서명 썸네일
  "otherFiles"?: File[],                       // 선택적: 기타 서류 파일들
  "otherFile_thumbnails"?: File[],             // 선택적: 기타 서류 썸네일들
  
  // === 파일 관리 ===
  "deleteFileUUIDList"?: string,                // 선택적: 삭제할 파일 UUID (쉼표 구분)
  
  // === 전화번호 업데이트 ===
  "phone"?: {                                   // 선택적: 전화번호 수정 정보
    "locale": string,                           // 지역 코드
    "phone": string                             // 새 전화번호
  }
}
```

### Enum Values
```yaml
Gender (M/F):
  - M: 남성
  - F: 여성

Blood Type:
  - 1: A형
  - 2: B형  
  - 3: AB형
  - 4: O형

Emergency Contact Relation:
  - 1: 배우자
  - 2: 부모
  - 3: 자녀
  - 4: 형제/자매
  - 5: 친구
  - 6: 기타

Daily Smoking:
  - 1: 비흡연
  - 2: 1개피 이하
  - 3: 2-5개피
  - 4: 6-10개피
  - 5: 11-20개피
  - 6: 21개피 이상

Weekly Drinking:
  - 1: 금주
  - 2: 1회 이하
  - 3: 2-3회
  - 4: 4-5회
  - 5: 매일

One Time Alcohol Drink:
  - 1: 1잔 이하
  - 2: 2-3잔
  - 3: 4-6잔
  - 4: 7잔 이상
```

### Form Data Example
```bash
curl -X PATCH "/v1/profiles/" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "name=김철수" \
  -F "birthDay=1985-03-15T00:00:00.000Z" \
  -F "gender=M" \
  -F "nationality=KR" \
  -F "address=서울특별시 강남구 테헤란로 123" \
  -F "addressDetail=456호" \
  -F "representativeIndustry=건설업" \
  -F "career=10" \
  -F "careerDisclosureStatus=true" \
  -F "emergencyContactName=김영희" \
  -F "emergencyContactGender=F" \
  -F "emergencyContactRelation=1" \
  -F "emergencyContactPhone=+821087654321" \
  -F "emergencyContactLocale=ko-KR" \
  -F "bloodType=1" \
  -F "highestBloodPressure=120" \
  -F "lowestBloodPressure=80" \
  -F "underlyingDiseases=false" \
  -F "dailySmoking=1" \
  -F "weeklyDrinking=2" \
  -F "oneTimeAlcoholDrink=1" \
  -F "profileImg=@/path/to/profile.jpg" \
  -F "profileImg_thumbnail=@/path/to/profile_thumb.jpg" \
  -F "signature=@/path/to/signature.png" \
  -F "signature_thumbnail=@/path/to/signature_thumb.png" \
  -F "otherFiles=@/path/to/cert1.pdf" \
  -F "otherFiles=@/path/to/cert2.pdf" \
  -F "deleteFileUUIDList=550e8400-e29b-41d4-a716-446655440000,660f9500-f30c-52e5-b827-557766550000"
```

### Validation Rules
```yaml
Optional Fields (모든 필드는 선택적):
  - name: Non-empty string if provided
  - birthDay: Valid ISO 8601 date string
  - gender: M | F
  - nationality: Non-empty string
  - career: Positive number
  - bloodType: 1-4 range
  - bloodPressure: Positive numbers
  - phoneNumbers: Valid phone format for given locale

Emergency Contact Rules:
  - If any emergency contact field is provided, all required fields must be present:
    - emergencyContactName (required)
    - emergencyContactGender (required) 
    - emergencyContactRelation (required)
    - emergencyContactPhone (required)
    - emergencyContactLocale (required)

File Constraints:
  - profileImg/signature: Image files only
  - otherFiles: PDF, image, document files
  - File size limits apply per system configuration
  - Thumbnail images must be provided with originals

Business Rules:
  - Profile and permission profile phone numbers are synchronized
  - File deletions are processed before new uploads
  - Original files require corresponding thumbnails
```

## Response

### Success (200 OK)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "name": "김철수",
  "birthDay": "1985-03-15T00:00:00.000Z",
  "gender": "M",
  "nationality": "KR",
  "address": "서울특별시 강남구 테헤란로 123",
  "addressDetail": "456호",
  "representativeIndustry": "건설업",
  "career": 10,
  "careerDisclosureStatus": true,
  "emergencyContact": {
    "name": "김영희",
    "gender": "F",
    "relation": 1,
    "phone": "+821087654321",
    "locale": "ko-KR"
  },
  "healthInfo": {
    "bloodType": 1,
    "highestBloodPressure": 120,
    "lowestBloodPressure": 80,
    "underlyingDiseases": false,
    "dailySmoking": 1,
    "weeklyDrinking": 2,
    "oneTimeAlcoholDrink": 1
  },
  "files": {
    "profileImg": "https://s3-bucket.amazonaws.com/profiles/550e8400-profile.jpg",
    "profileImgThumbnail": "https://s3-bucket.amazonaws.com/profiles/550e8400-profile-thumb.jpg",
    "signature": "https://s3-private.amazonaws.com/signatures/550e8400-signature.png",
    "signatureThumbnail": "https://s3-private.amazonaws.com/signatures/550e8400-signature-thumb.png",
    "otherFiles": [
      {
        "uuid": "770e0600-g41d-63f6-c938-668877660000",
        "fileName": "cert1.pdf",
        "fileUrl": "https://s3-private.amazonaws.com/documents/770e0600-cert1.pdf",
        "fileType": "application/pdf",
        "uploadedAt": "2025-08-26T10:00:00.000Z"
      }
    ]
  },
  "updatedAt": "2025-08-26T10:00:00.000Z"
}
```

### Error Cases

#### 400 Bad Request - 비상연락처 정보 불완전
```json
{
  "error": "Bad Request",
  "message": "Emergency contact information is incomplete. All emergency contact fields are required when any is provided",
  "statusCode": 400,
  "missingFields": ["emergencyContactName", "emergencyContactPhone"]
}
```

#### 400 Bad Request - 파일 형식 오류
```json
{
  "error": "Bad Request",
  "message": "Invalid file format. Only image files are allowed for profileImg",
  "statusCode": 400
}
```

#### 400 Bad Request - 썸네일 누락
```json
{
  "error": "Bad Request",
  "message": "Thumbnail image is required when uploading original image",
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

#### 413 Payload Too Large
```json
{
  "error": "Payload Too Large",
  "message": "File size exceeds maximum allowed limit",
  "statusCode": 413
}
```

#### 422 Unprocessable Entity - 혈압 값 오류
```json
{
  "error": "Unprocessable Entity",
  "message": "Invalid blood pressure values. Highest must be greater than lowest",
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
  "message": "Failed to update profile. Transaction rolled back",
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
  - `profiles`: `UPDATE` (프로필 정보 업데이트)
  - `files`: `INSERT/DELETE` (파일 메타데이터 관리)
  - `tong_place_permission_profiles`: `UPDATE` (전화번호 동기화)
  - `contractor_permission_profiles`: `UPDATE` (전화번호 동기화)
  - `partner_company_permission_profiles`: `UPDATE` (전화번호 동기화)

### MongoDB Collections
- **None**: 이 API는 MySQL 기반 프로필 정보만 처리

## Dependencies

### Internal Services
- `ProfilesService`: 프로필 업데이트 핵심 비즈니스 로직
- `MulterStorageService`: S3 파일 업로드 및 삭제 서비스
- `ProfileFilesService`: 프로필 파일 관리 로직
- Profile Validation Utilities: 파라미터 검증 유틸리티

### External Services
- **AWS S3**: 파일 저장소
  - Public Bucket: 프로필 이미지 저장
  - Private Bucket: 전자서명, 기타 서류 저장

### Background Jobs
- **Thumbnail Generation**: 업로드된 이미지의 썸네일 생성 (선택적)
- **File Cleanup**: 삭제 요청된 파일들의 물리적 삭제

## Security

### Authentication
- **JWT User Authentication**: 필수 사용자 인증
- **Health Status Check**: 시스템 상태 검증

### Authorization
- 사용자는 본인의 프로필만 수정 가능
- 관리자 권한 불필요 (개인 정보 수정)

### File Security
- 프로필 이미지: Public 접근 (CDN 최적화)
- 전자서명/기타서류: Private 접근 (인증 필요)
- 파일 타입 및 크기 검증
- 업로드된 파일 바이러스 스캔 (구성에 따라)

### Data Protection
- 개인 민감정보 (건강정보, 비상연락처) 암호화 저장
- 트랜잭션 기반 데이터 일관성 보장
- 파일 업로드 실패 시 롤백 처리

## 사용 사례

### 기본 프로필 정보 업데이트
```javascript
const updateBasicProfile = async () => {
  const formData = new FormData();
  formData.append('name', '김철수');
  formData.append('address', '서울특별시 강남구 테헤란로 123');
  formData.append('representativeIndustry', '건설업');
  formData.append('career', '10');

  const response = await fetch('/v1/profiles/', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userToken}`
    },
    body: formData
  });
  
  return response.json();
};
```

### 프로필 이미지 및 전자서명 업데이트
```javascript
const updateProfileFiles = async (profileImage, signature) => {
  const formData = new FormData();
  formData.append('profileImg', profileImage.original);
  formData.append('profileImg_thumbnail', profileImage.thumbnail);
  formData.append('signature', signature.original);
  formData.append('signature_thumbnail', signature.thumbnail);

  const response = await fetch('/v1/profiles/', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userToken}`
    },
    body: formData
  });

  return response.json();
};
```

### 건강 정보 및 비상연락처 업데이트
```bash
curl -X PATCH "/v1/profiles/" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "bloodType=1" \
  -F "highestBloodPressure=120" \
  -F "lowestBloodPressure=80" \
  -F "dailySmoking=1" \
  -F "weeklyDrinking=2" \
  -F "emergencyContactName=김영희" \
  -F "emergencyContactGender=F" \
  -F "emergencyContactRelation=1" \
  -F "emergencyContactPhone=+821087654321" \
  -F "emergencyContactLocale=ko-KR"
```

### 파일 삭제 및 새 파일 업로드
```javascript
const replaceDocuments = async (newFiles, deleteFileIds) => {
  const formData = new FormData();
  
  // 삭제할 파일들
  formData.append('deleteFileUUIDList', deleteFileIds.join(','));
  
  // 새 파일들
  newFiles.forEach((file, index) => {
    formData.append('otherFiles', file.original);
    formData.append('otherFile_thumbnails', file.thumbnail);
  });

  const response = await fetch('/v1/profiles/', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userToken}`
    },
    body: formData
  });

  return response.json();
};
```

## 특별 고려사항

### 건설업계 특화 정보
- 건강 정보는 현장 안전관리에 필수
- 혈압, 기저질환 정보로 작업 배치 결정
- 음주/흡연 습관으로 건강 위험도 평가

### 파일 관리 전략
- 원본과 썸네일 분리 저장으로 성능 최적화
- 프로필 이미지는 Public, 서명/서류는 Private 보안
- 파일 교체 시 원자적 처리 (삭제 → 업로드)

### 비상연락처 필수 관리
- 현장 사고 시 즉시 연락 가능한 체계
- 관계 정보로 연락 우선순위 결정
- 국제 전화번호 형식 지원

### 전화번호 동기화
- Profile과 모든 PermissionProfile 간 일관성 유지
- 권한 시스템에서 사용되는 연락처 정보 통합 관리
- 다중 현장 참여 시에도 일관된 연락처 유지

### 트랜잭션 보장
- 모든 프로필 업데이트를 단일 트랜잭션으로 처리
- 파일 업로드 실패 시 데이터베이스 변경사항 롤백
- 부분 업데이트 방지로 데이터 일관성 보장

---
**관련 API**: 
- `GET /v1/profiles/me` - 본인 프로필 조회
- `DELETE /v1/profiles/remove-profile-img` - 프로필 이미지 삭제
- `POST /v1/profiles/basic-safety-and-health-training-certificate` - 안전보건교육 수료증 업로드

**업데이트**: 2025-08-26