# PATCH /v1/files/{fileUUID}

## 개요
파일 메타데이터를 업데이트하고 연관된 파일 공유 권한 프로필을 동기화하는 핵심 파일 관리 API입니다. 파일의 표시 이름을 변경하고, 모든 관련된 시공사, 협력업체, 현장 권한 프로필에서 파일 공유 정보를 일괄 업데이트합니다. 프로필이나 현장 권한 프로필과 연결된 파일 관리 시 중요한 역할을 담당합니다.

## 비즈니스 로직
1. **파일 메타데이터 업데이트**: 파일명 등 기본 정보 수정
2. **권한 프로필 동기화**: 모든 관련 파일 공유 권한 프로필 일괄 업데이트
3. **멀티 엔티티 연동**: 시공사, 협력업체, 현장 권한 프로필 간 일관성 유지
4. **조건부 응답**: 요청 파라미터에 따라 다른 형태의 응답 제공
5. **트랜잭션 보장**: 모든 업데이트 작업을 안전한 트랜잭션으로 처리
6. **연관 데이터 조회**: 프로필이나 현장 정보와 함께 업데이트된 결과 반환

## 데이터 플로우
```
PATCH /v1/files/{fileUUID}
 ↓
FilesController.updateFile()
 ├─ 1. 파일 UUID로 기존 파일 검색
 ├─ 2. 파일 메타데이터 업데이트 (File Entity)
 ↓
파일 공유 권한 동기화
 ├─ 1. 시공사 파일 공유 권한 조회 및 업데이트
 ├─ 2. 협력업체 파일 공유 권한 조회 및 업데이트  
 ├─ 3. 현장 파일 공유 권한 조회 및 업데이트
 ↓
조건부 응답 처리
 ├─ profileUUID 제공 시 → Profile + 파일 목록 반환
 ├─ tongPlacePermissionProfileUUID 제공 시 → 현장 권한 프로필 + 출입 정보 반환
 └─ 기본 → 업데이트된 파일 정보만 반환
```

## Request

### Method & Path
- **Method**: `PATCH`
- **Path**: `/v1/files/{fileUUID}`
- **Authentication**: Bearer Token (JWT User Guard)

### Headers
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Path Parameters
```typescript
{
  "fileUUID": string    // 필수: 업데이트할 파일의 UUID (UUID v4 형식)
}
```

### Body Schema
```typescript
{
  "name"?: string,                              // 선택적: 파일 표시 이름 (화면에서 보여질 이름)
  "profileUUID"?: string,                       // 선택적: 프로필과 함께 반환받고 싶을 때 사용
  "tongPlacePermissionProfileUUID"?: string     // 선택적: 현장 권한 프로필과 함께 반환받고 싶을 때 사용
}
```

### Body Example
```json
{
  "name": "기초안전보건교육 수료증 - 김철수"
}
```

### Body Example - 프로필 정보와 함께 반환
```json
{
  "name": "안전보건교육 수료증",
  "profileUUID": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Body Example - 현장 권한 프로필 정보와 함께 반환
```json
{
  "name": "작업 허가증",
  "tongPlacePermissionProfileUUID": "660f9500-f30c-52e5-b827-557766550000"
}
```

### Validation Rules
```yaml
Path Parameters:
  - fileUUID: Valid UUID v4 format, must exist in database

Body Parameters (모든 필드 선택적):
  - name: Non-empty string if provided
  - profileUUID: Valid UUID v4 format if provided  
  - tongPlacePermissionProfileUUID: Valid UUID v4 format if provided

Business Rules:
  - At least one field must be provided in request body
  - File must exist and be accessible by authenticated user
  - Profile UUIDs must exist if provided
  - File sharing permissions will be updated across all related entities
```

## Response

### Success (200 OK) - 기본 파일 정보만 반환
```json
{
  "uuid": "770e0600-g41d-63f6-c938-668877660000",
  "name": "기초안전보건교육 수료증 - 김철수",
  "originalName": "safety_certificate.pdf",
  "type": "SAFETY_EDUCATION_CERTIFICATE",
  "url": "https://s3-private.amazonaws.com/documents/770e0600-safety.pdf",
  "thumbnailUrl": "https://s3-private.amazonaws.com/documents/770e0600-safety-thumb.jpg",
  "fileSize": 2048576,
  "mimeType": "application/pdf",
  "updatedAt": "2025-08-26T10:30:00.000Z",
  "createdAt": "2025-08-26T09:00:00.000Z"
}
```

### Success (200 OK) - 프로필과 파일 목록 함께 반환
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "name": "김철수",
  "birthDay": "1985-03-15T00:00:00.000Z",
  "gender": "M",
  "nationality": "KR",
  "address": "서울특별시 강남구 테헤란로 123",
  "representativeIndustry": "건설업",
  "career": 10,
  "profileImg": "https://s3-bucket.amazonaws.com/profiles/550e8400-profile.jpg",
  "signature": "https://s3-private.amazonaws.com/signatures/550e8400-signature.png",
  "files": [
    {
      "uuid": "770e0600-g41d-63f6-c938-668877660000",
      "name": "기초안전보건교육 수료증 - 김철수",
      "type": "SAFETY_EDUCATION_CERTIFICATE",
      "url": "https://s3-private.amazonaws.com/documents/770e0600-safety.pdf",
      "updatedAt": "2025-08-26T10:30:00.000Z"
    },
    {
      "uuid": "880f1700-h52e-74g7-d049-779988770000", 
      "name": "건강검진서",
      "type": "HEALTH_CERTIFICATE",
      "url": "https://s3-private.amazonaws.com/documents/880f1700-health.pdf",
      "updatedAt": "2025-08-25T14:20:00.000Z"
    }
  ],
  "updatedAt": "2025-08-26T10:30:00.000Z"
}
```

### Success (200 OK) - 현장 권한 프로필과 출입 정보 함께 반환
```json
{
  "tongPlacePermissionProfile": {
    "uuid": "660f9500-f30c-52e5-b827-557766550000",
    "userUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "990g2800-i63f-85h8-e150-880099880000",
    "role": "COMMON_MEMBER",
    "state": "ACTIVE",
    "name": "김철수",
    "phone": "+821012345678",
    "jobTitle": "안전관리사",
    "team": "안전팀",
    "fileShareTongPlacePermissionProfileList": [
      {
        "uuid": "aa0h3900-j74g-96i9-f261-991100990000",
        "fileUUID": "770e0600-g41d-63f6-c938-668877660000",
        "fileName": "기초안전보건교육 수료증 - 김철수",
        "fileType": "SAFETY_EDUCATION_CERTIFICATE",
        "fileUrl": "https://s3-private.amazonaws.com/documents/770e0600-safety.pdf",
        "updatedAt": "2025-08-26T10:30:00.000Z"
      }
    ],
    "updatedAt": "2025-08-26T10:30:00.000Z"
  },
  "tongPlaceAttendanceInfo": {
    "uuid": "bb1i4a00-k85h-a7j0-g372-aa2211aa0000",
    "userUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "990g2800-i63f-85h8-e150-880099880000",
    "totalAttendanceDays": 45,
    "thisMonthAttendanceDays": 12,
    "lastAttendanceDate": "2025-08-25T08:30:00.000Z",
    "attendanceStatus": "APPROVED",
    "updatedAt": "2025-08-26T10:30:00.000Z"
  }
}
```

### Error Cases

#### 400 Bad Request - 잘못된 UUID 형식
```json
{
  "error": "Bad Request",
  "message": "Invalid UUID format for fileUUID",
  "statusCode": 400
}
```

#### 400 Bad Request - 빈 요청 본문
```json
{
  "error": "Bad Request",
  "message": "At least one field must be provided in request body",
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
  "message": "Access denied. Insufficient permissions to update this file",
  "statusCode": 403
}
```

#### 404 Not Found - 파일 미존재
```json
{
  "error": "Not Found",
  "message": "File not found",
  "statusCode": 404
}
```

#### 404 Not Found - 프로필 미존재
```json
{
  "error": "Not Found",
  "message": "Not Found tong place permission profile.",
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

#### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "Failed to update file metadata. Transaction rolled back",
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
  - `files`: `SELECT/UPDATE` (파일 메타데이터 조회/업데이트)
  - `file_share_contractor_permission_profiles`: `SELECT/UPDATE` (시공사 파일 공유 권한)
  - `file_share_partner_company_permission_profiles`: `SELECT/UPDATE` (협력업체 파일 공유 권한)
  - `file_share_tong_place_permission_profiles`: `SELECT/UPDATE` (현장 파일 공유 권한)
  - `profiles`: `SELECT` (프로필 정보 조회, profileUUID 제공 시)
  - `tong_place_permission_profiles`: `SELECT` (현장 권한 프로필 조회)
  - `tong_place_attendance_infos`: `SELECT` (출입 정보 조회)

### MongoDB Collections
- **None**: 이 API는 MySQL 기반 파일 메타데이터만 처리

## Dependencies

### Internal Services
- `FilesService`: 파일 CRUD 및 메타데이터 관리
- `FileShareContractorPermissionProfilesService`: 시공사 파일 공유 권한 관리
- `FileSharePartnerCompanyPermissionProfilesService`: 협력업체 파일 공유 권한 관리  
- `FileShareTongPlacePermissionProfilesService`: 현장 파일 공유 권한 관리
- `ProfilesService`: 사용자 프로필 조회
- `TongPlacePermissionProfilesService`: 현장 권한 프로필 관리
- `TongPlaceAttendanceInfosService`: 현장 출입 정보 관리

### External Services
- **None**: 내부 데이터베이스 작업만 수행

### Background Jobs
- **None**: 동기적 트랜잭션 처리로 즉시 완료

## Security

### Authentication
- **JWT User Authentication**: 필수 사용자 인증
- **Health Status Check**: 시스템 상태 검증

### Authorization
- 사용자는 접근 권한이 있는 파일만 수정 가능
- 파일 소유자 또는 관련 현장/조직의 권한자만 수정 가능

### Data Protection
- 트랜잭션 기반 데이터 일관성 보장
- 모든 관련 파일 공유 권한의 동기화된 업데이트
- 실패 시 모든 변경사항 롤백

## 사용 사례

### 기본 파일명 변경
```bash
curl -X PATCH "/v1/files/770e0600-g41d-63f6-c938-668877660000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "기초안전보건교육 수료증 - 김철수"
  }'
```

### 프로필 정보와 함께 파일 업데이트
```javascript
const updateFileWithProfile = async (fileUUID, newName, profileUUID) => {
  const response = await fetch(`/v1/files/${fileUUID}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: newName,
      profileUUID: profileUUID
    })
  });

  const result = await response.json();
  // result에는 업데이트된 프로필 정보와 전체 파일 목록이 포함됨
  return result;
};
```

### 현장 권한 프로필과 함께 파일 업데이트
```json
{
  "name": "작업 허가증 - 2025년 8월",
  "tongPlacePermissionProfileUUID": "660f9500-f30c-52e5-b827-557766550000"
}
```

### 파일명만 변경하는 간단한 업데이트
```javascript
const renameFile = async (fileUUID, newName) => {
  const response = await fetch(`/v1/files/${fileUUID}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: newName
    })
  });

  return response.json();
};
```

## 특별 고려사항

### 파일 공유 권한 동기화
- 파일 메타데이터 변경 시 모든 관련 파일 공유 권한도 동시 업데이트
- 시공사, 협력업체, 현장 권한 프로필 간 일관성 유지
- 대량의 권한 프로필이 있는 경우 성능 최적화 필요

### 조건부 응답 처리
- **기본**: 업데이트된 파일 정보만 반환
- **profileUUID 제공**: 프로필 정보와 전체 파일 목록 반환
- **tongPlacePermissionProfileUUID 제공**: 현장 권한 프로필과 출입 정보 반환

### 트랜잭션 보장
- 파일 업데이트와 모든 관련 권한 프로필 업데이트를 단일 트랜잭션으로 처리
- 부분 업데이트 방지로 데이터 일관성 보장
- 실패 시 모든 변경사항 롤백

### 성능 최적화
- Promise.all을 사용한 병렬 권한 프로필 조회/업데이트
- 조건부 응답으로 불필요한 데이터 로딩 방지
- 대량 권한 프로필 처리를 위한 배치 업데이트

### 사용자 경험 향상
- 파일명 변경과 함께 관련 정보를 한 번에 조회 가능
- 모바일 앱에서 화면 전환 없이 필요한 정보 획득
- 일관된 파일 정보 표시로 사용자 혼란 방지

---
**관련 API**: 
- `POST /v1/files/upload` - 파일 업로드
- `DELETE /v1/files/{fileUUID}` - 파일 삭제
- `GET /v1/profiles/me` - 프로필과 파일 목록 조회

**업데이트**: 2025-08-26