# DELETE /announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/files

## 개요 (Overview)
- **설명**: 시공사 현장 공지사항에 첨부된 파일을 삭제하는 API. S3에서 파일을 제거하고 공지사항에서 파일 참조를 해제
- **도메인**: Communication/Announcements
- **우선순위**: High
- **인증 필요**: Yes
- **권한 레벨**: User (공지사항 작성자 또는 관리자)

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `AnnouncementsController`
- **Service**: `AnnouncementsService`
- **Method**: `removeFileToAnnouncement()`
- **Route**: `/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/files`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`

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
| contractorUUID | string | Yes | 시공사 UUID |
| tongPlaceUUID | string | Yes | 작업장 UUID |
| announcementId | string | Yes | 공지사항 ID |

#### Request Body
```typescript
{
  "fileUUIDs": ["string"] // 삭제할 파일들의 UUID 배열
}
```

### 응답 (Response)

#### Success Response (200)
```typescript
{
  "_id": "string",
  "title": "string",
  "content": "string",
  "author": {
    "userUUID": "string",
    "name": "string",
    "role": "string"
  },
  "attachments": [
    // 삭제되지 않은 파일들만 남음
    {
      "fileUUID": "string",
      "fileName": "string",
      "fileSize": "number",
      "mimeType": "string",
      "url": "string"
    }
  ],
  "tongPlaceUUID": "string",
  "contractorUUID": "string",
  "createdAt": "ISO 8601 timestamp",
  "updatedAt": "ISO 8601 timestamp",
  "deletedFiles": {
    "count": "number",
    "deletedFileUUIDs": ["string"],
    "deletedAt": "ISO 8601 timestamp"
  }
}
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | 잘못된 UUID 또는 ID 형식 |
| 401 | UnauthorizedException | 인증 실패 |
| 403 | ForbiddenException | 파일 삭제 권한 없음 |
| 404 | NotFoundException | 공지사항 또는 파일을 찾을 수 없음 |
| 409 | ConflictException | 이미 삭제된 파일들 |
| 500 | InternalServerError | S3 삭제 실패 또는 서버 오류 |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. JWT 토큰에서 사용자 정보 추출
2. 공지사항 존재 여부 확인
3. 파일 삭제 권한 확인 (작성자 또는 관리자)
4. 비상 사이렌 상태 확인 (EmergencySirenGuard)
5. 삭제할 파일들의 존재 여부 확인
6. S3에서 파일들을 물리적으로 삭제
7. MongoDB에서 공지사항의 첨부파일 목록 업데이트
8. 업데이트된 공지사항 문서 반환

### 주요 비즈니스 규칙
- 공지사항 작성자만 파일 삭제 가능
- 관리자는 모든 공지사항의 파일 삭제 가능
- 물리적 삭제 (S3에서 완전 제거)
- 파일 삭제 시 즉시 접근 불가
- 비상 상황 시 파일 삭제 제한 가능
- 삭제된 파일은 복구 불가

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// 공지사항에서 첨부파일 제거
db.announcements.updateOne(
  {
    _id: ObjectId(announcementId),
    contractorUUID: contractorUUID,
    tongPlaceUUID: tongPlaceUUID
  },
  {
    $pull: {
      attachments: {
        fileUUID: { $in: fileUUIDs }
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
// S3에서 파일 삭제
const deleteObjects = {
  Bucket: bucketName,
  Delete: {
    Objects: fileUUIDs.map(uuid => ({ Key: `announcements/${uuid}` }))
  }
};
await s3.deleteObjects(deleteObjects).promise();
```

#### 영향받는 저장소
- `announcements` (MongoDB): UPDATE (첨부파일 목록 수정)
- AWS S3: DELETE (파일 객체 삭제)

### 트랜잭션 범위
- MongoDB 업데이트와 S3 삭제를 트랜잭션으로 처리
- S3 삭제 실패 시 MongoDB 업데이트 롤백

## 의존성 (Dependencies)

### 내부 서비스
- `AnnouncementsService`: 공지사항 및 파일 관리
- `FilesService`: 파일 삭제 로직

### 외부 서비스
- AWS S3: 파일 스토리지에서 삭제
- WebSocket: 실시간 파일 삭제 알림

## 보안 고려사항 (Security Considerations)
- JWT 기반 인증 필수
- 공지사항 작성자 또는 관리자 권한 확인
- 작업장 접근 권한 검증
- 비상 사이렌 상태 고려
- S3 객체 삭제 권한 확인
- 감사 로그 기록 (파일 삭제 이력)
- 파일 스캔 이력 보존 (보안 목적)

## 사용 예시 (Usage Examples)

### cURL
```bash
curl -X DELETE \
  'https://api.example.com/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/789e0123-e89b-12d3-a456-426614174000/announcements/507f1f77bcf86cd799439011/files' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "fileUUIDs": ["file-uuid-1", "file-uuid-2"]
  }'
```

### JavaScript/TypeScript
```typescript
const response = await fetch(
  '/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/789e0123-e89b-12d3-a456-426614174000/announcements/507f1f77bcf86cd799439011/files',
  {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      fileUUIDs: ['file-uuid-1', 'file-uuid-2']
    })
  }
);

const updatedAnnouncement = await response.json();
```

## 관련 문서
- POST /announcements/contractors/.../announcements/:announcementId/files - 파일 첨부
- DELETE /announcements/contractors/.../announcements/:announcementId - 공지사항 삭제
- GET /announcements/contractors/.../announcements/:announcementId - 공지사항 조회

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review