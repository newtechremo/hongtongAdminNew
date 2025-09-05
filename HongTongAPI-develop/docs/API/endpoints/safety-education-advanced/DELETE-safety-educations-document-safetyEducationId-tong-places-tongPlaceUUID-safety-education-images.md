# DELETE /safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images

## 개요 (Overview)
- **설명**: 안전교육 문서에서 교육 이미지를 삭제하는 API. S3에서 이미지 파일을 제거하고 MongoDB에서 참조를 해제
- **도메인**: Safety Education Management
- **우선순위**: High
- **인증 필요**: Yes
- **권한 레벨**: TongPlace Admin/Manager with Role-based access

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `SafetyEducationsController`
- **Service**: `SafetyEducationsService`
- **Method**: `deleteSafetyEducationImages()`
- **Route**: `/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`

### 요청 (Request)

#### Headers
```typescript
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

#### Path Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| safetyEducationId | string | Yes | 안전교육 문서 ID |
| tongPlaceUUID | string | Yes | 작업장 UUID |

#### Request Body
```typescript
{
  "imageIds": ["string"], // 삭제할 이미지 ID 배열
  "deleteAll": boolean // 모든 이미지 삭제 여부 (선택)
}
```

### 응답 (Response)

#### Success Response (200)
```typescript
{
  "success": true,
  "message": "안전교육 이미지가 성공적으로 삭제되었습니다.",
  "data": {
    "safetyEducationId": "string",
    "tongPlaceUUID": "string",
    "deletedImages": {
      "count": number,
      "imageIds": ["string"]
    },
    "remainingImages": {
      "count": number,
      "images": [
        {
          "imageId": "string",
          "fileName": "string",
          "url": "string",
          "uploadedAt": "ISO 8601 timestamp"
        }
      ]
    },
    "updatedAt": "ISO 8601 timestamp"
  }
}
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | 잘못된 파라미터 형식 |
| 401 | UnauthorizedException | 인증 실패 |
| 403 | ForbiddenException | 이미지 삭제 권한 없음 |
| 404 | NotFoundException | 안전교육 문서 또는 이미지를 찾을 수 없음 |
| 409 | ConflictException | 이미지 삭제 불가 상태 |
| 500 | InternalServerError | S3 삭제 실패 또는 서버 오류 |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. JWT 토큰에서 사용자 정보 추출
2. 안전교육 문서 존재 여부 확인
3. 이미지 삭제 권한 확인 (역할 기반)
4. 작업장 접근 권한 검증
5. 삭제할 이미지들의 존재 여부 확인
6. S3에서 이미지 파일들을 물리적으로 삭제
7. MongoDB에서 안전교육 문서의 이미지 참조 제거
8. 업데이트된 문서 정보 반환

### 주요 비즈니스 규칙
- 작업장 관리자 또는 교육 담당자만 이미지 삭제 가능
- 물리적 삭제 (S3에서 완전 제거)
- 교육 진행 중인 경우 이미지 삭제 제한
- 필수 이미지는 삭제 불가 (정책에 따라)
- 삭제된 이미지는 복구 불가
- 이미지 삭제 시 교육 문서 상태 확인

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// 안전교육 문서에서 이미지 제거
db.safetyEducations.updateOne(
  {
    _id: ObjectId(safetyEducationId),
    tongPlaceUUID: tongPlaceUUID
  },
  {
    $pull: {
      safetyEducationImages: {
        imageId: { $in: imageIds }
      }
    },
    $set: {
      updatedAt: new Date()
    }
  }
);
```

### AWS S3 Operations
```javascript
// S3에서 이미지 삭제
const deleteObjects = {
  Bucket: bucketName,
  Delete: {
    Objects: imageIds.map(id => ({ Key: `safety-education/${tongPlaceUUID}/${id}` }))
  }
};
await s3.deleteObjects(deleteObjects).promise();
```

#### 영향받는 저장소
- `safetyEducations` (MongoDB): UPDATE (이미지 참조 제거)
- AWS S3: DELETE (이미지 파일 삭제)

### 트랜잭션 범위
- MongoDB 업데이트와 S3 삭제를 트랜잭션으로 처리
- S3 삭제 실패 시 MongoDB 업데이트 롤백

## 의존성 (Dependencies)

### 내부 서비스
- `SafetyEducationsService`: 안전교육 관리
- `FilesService`: 파일 삭제 로직
- MongoDB Driver: 데이터베이스 작업

### 외부 서비스
- AWS S3: 이미지 스토리지에서 삭제
- Redis: 교육 정보 캐시 무효화

## 보안 고려사항 (Security Considerations)
- JWT 기반 인증 필수
- 역할 기반 권한 확인 (RoleGuard)
- 작업장 접근 권한 검증
- S3 객체 삭제 권한 확인
- 감사 로그 기록 (이미지 삭제 이력)
- 교육 진행 상태 고려
- 필수 교육 자료 보호

## 사용 예시 (Usage Examples)

### cURL
```bash
curl -X DELETE \
  'https://api.example.com/safety-educations/document/507f1f77bcf86cd799439011/tong-places/123e4567-e89b-12d3-a456-426614174000/safety-education-images' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "imageIds": ["image-id-1", "image-id-2"],
    "deleteAll": false
  }'
```

### JavaScript/TypeScript
```typescript
const response = await fetch(
  '/safety-educations/document/507f1f77bcf86cd799439011/tong-places/123e4567-e89b-12d3-a456-426614174000/safety-education-images',
  {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      imageIds: ['image-id-1', 'image-id-2'],
      deleteAll: false
    })
  }
);

const result = await response.json();
```

## 관련 문서
- POST /safety-educations/document/:safetyEducationId/tong-places/:tongPlaceUUID/safety-education-images - 교육 이미지 추가
- DELETE /safety-educations/contractors/:contractorUUID/tong-places/:tongPlaceUUID/documents/:safetyEducationId - 전체 교육 문서 삭제
- GET /safety-educations/tong-places/:tongPlaceUUID/detail/:documentId - 교육 상세 조회

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review