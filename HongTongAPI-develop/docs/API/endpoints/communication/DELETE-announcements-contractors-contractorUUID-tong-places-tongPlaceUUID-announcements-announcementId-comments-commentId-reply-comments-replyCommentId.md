# DELETE /announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}

## 개요 (Overview)
- **설명**: 시공사 현장 공지사항의 대댓글을 소프트 삭제하는 API. 대댓글을 논리적으로 삭제하여 내용을 숨기지만 데이터는 보존
- **도메인**: Communication/Announcements
- **우선순위**: High
- **인증 필요**: Yes
- **권한 레벨**: User (대댓글 작성자 또는 관리자)

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `AnnouncementsController`
- **Service**: `AnnouncementsService`
- **Method**: `softDeleteAnnouncementReplyComment()`
- **Route**: `/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}/comments/{commentId}/reply-comments/{replyCommentId}`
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
| commentId | string | Yes | 부모 댓글 ID |
| replyCommentId | string | Yes | 삭제할 대댓글 ID |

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
  "comments": [
    {
      "_id": "commentId",
      "content": "string",
      "author": {
        "userUUID": "string",
        "name": "string"
      },
      "replyComments": [
        {
          "_id": "replyCommentId",
          "content": "[삭제된 댓글입니다]",
          "author": {
            "userUUID": "string",
            "name": "[삭제됨]"
          },
          "deletedAt": "ISO 8601 timestamp",
          "deleted": true
        }
      ]
    }
  ],
  "tongPlaceUUID": "string",
  "contractorUUID": "string",
  "createdAt": "ISO 8601 timestamp",
  "updatedAt": "ISO 8601 timestamp"
}
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | 잘못된 UUID 또는 ID 형식 |
| 401 | UnauthorizedException | 인증 실패 |
| 403 | ForbiddenException | 대댓글 삭제 권한 없음 |
| 404 | NotFoundException | 공지사항, 댓글 또는 대댓글을 찾을 수 없음 |
| 409 | ConflictException | 이미 삭제된 대댓글 |
| 500 | InternalServerError | 서버 오류 |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. JWT 토큰에서 사용자 정보 추출
2. 공지사항 존재 여부 확인
3. 부모 댓글 존재 여부 확인
4. 대댓글 존재 여부 및 삭제 권한 확인
5. 대댓글 작성자 또는 관리자 권한 검증
6. 비상 사이렌 상태 확인 (EmergencySirenGuard)
7. MongoDB에서 대댓글을 소프트 삭제
8. 업데이트된 공지사항 문서 반환

### 주요 비즈니스 규칙
- 대댓글 작성자만 자신의 대댓글 삭제 가능
- 관리자는 모든 대댓글 삭제 가능
- 소프트 삭제로 데이터 보존 (감사 목적)
- 이미 삭제된 대댓글은 중복 삭제 불가
- 비상 상황 시 삭제 제한 가능
- 대댓글 구조의 무결성 유지

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// 대댓글 소프트 삭제
db.announcements.updateOne(
  {
    _id: ObjectId(announcementId),
    contractorUUID: contractorUUID,
    tongPlaceUUID: tongPlaceUUID,
    "comments._id": ObjectId(commentId),
    "comments.replyComments._id": ObjectId(replyCommentId)
  },
  {
    $set: {
      "comments.$[comment].replyComments.$[reply].deleted": true,
      "comments.$[comment].replyComments.$[reply].deletedAt": new Date(),
      "comments.$[comment].replyComments.$[reply].content": "[삭제된 댓글입니다]",
      "updatedAt": new Date()
    }
  },
  {
    arrayFilters: [
      { "comment._id": ObjectId(commentId) },
      { "reply._id": ObjectId(replyCommentId) }
    ]
  }
);
```

#### 영향받는 컬렉션
- `announcements`: UPDATE (대댓글 소프트 삭제)

### 트랜잭션 범위
- MongoDB 단일 문서 업데이트 (원자성 보장)
- Array filters를 사용한 중첩 배열 업데이트

## 의존성 (Dependencies)

### 내부 서비스
- `AnnouncementsService`: 공지사항 및 댓글 관리
- MongoDB Driver: 데이터베이스 작업

### 외부 서비스
- WebSocket: 실시간 대댓글 삭제 알림
- Push Notifications: 관련 사용자에게 알림

## 보안 고려사항 (Security Considerations)
- JWT 기반 인증 필수
- 대댓글 작성자 또는 관리자 권한 확인
- 작업장 접근 권한 검증
- 비상 사이렌 상태 고려
- 감사 로그 기록 (삭제 이력)
- 대댓글 내용 보존 (법적 요구사항)
- 중첩된 댓글 구조에 대한 권한 체계

## 사용 예시 (Usage Examples)

### cURL
```bash
curl -X DELETE \
  'https://api.example.com/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/789e0123-e89b-12d3-a456-426614174000/announcements/507f1f77bcf86cd799439011/comments/507f1f77bcf86cd799439012/reply-comments/507f1f77bcf86cd799439013' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript/TypeScript
```typescript
const response = await fetch(
  '/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/789e0123-e89b-12d3-a456-426614174000/announcements/507f1f77bcf86cd799439011/comments/507f1f77bcf86cd799439012/reply-comments/507f1f77bcf86cd799439013',
  {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  }
);

const updatedAnnouncement = await response.json();
```

## 관련 문서
- DELETE /announcements/contractors/.../announcements/:announcementId - 공지사항 삭제
- DELETE /announcements/contractors/.../comments/:commentId - 부모 댓글 삭제
- POST /announcements/contractors/.../comments/:commentId/reply-comments - 대댓글 생성
- GET /announcements/contractors/.../announcements/:announcementId - 공지사항 조회

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review