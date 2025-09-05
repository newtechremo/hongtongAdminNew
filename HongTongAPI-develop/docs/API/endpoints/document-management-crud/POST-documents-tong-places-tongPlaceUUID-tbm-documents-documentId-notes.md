# POST /v1/documents/tong-places/:tongPlaceUUID/tbm-documents/:documentId/notes

⚠️ **Needs Review** - This documentation needs technical review and validation

## 개요

**한국어**: 현장의 TBM(Tool Box Meeting) 문서에 비고 사항을 추가하는 API입니다. TBM 진행 중 특이사항, 주의사항, 개선사항 등을 문서화할 때 사용합니다.

**English**: API for adding notes to TBM (Tool Box Meeting) documents for construction sites. Used to document special observations, precautions, and improvement suggestions during TBM sessions.

## 엔드포인트 정보

- **URL**: `/v1/documents/tong-places/:tongPlaceUUID/tbm-documents/:documentId/notes`
- **Method**: `POST`
- **Controller**: `DocumentsTongPlacesController.addTongPlaceTBMNote`
- **Service**: TBM 문서 관리 서비스 (MongoDB operations)

## 인증 및 권한

- **인증 방식**: Bearer Token (JWT)
- **필요 권한**: 현장 관련 관리자 권한
- **가드**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

### 역할 기반 접근 권한

```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'], 
      hierarchyStrength: 1,
    },
    TongPlace: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 2,
    },
  }),
])
```

## Request

### Headers

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string | Yes | 비고를 추가할 TBM 문서가 속한 현장의 UUID |
| documentId | string | Yes | 비고를 추가할 TBM 문서의 _id (ObjectId) |

### Body Parameters

**CreateTbmAChaNoteBodyDto**:

```typescript
interface CreateTbmAChaNoteBodyDto {
  note: string;           // 비고 내용
  category?: string;      // 비고 카테고리 (선택사항)
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';  // 우선순위
  attachments?: string[]; // 첨부파일 UUID 목록
  tags?: string[];        // 태그 목록
  assignedTo?: string;    // 담당자 UUID (후속 조치 필요시)
  dueDate?: string;       // 조치 예정일 (ISO 8601 형식)
}
```

### cURL Example

```bash
curl -X POST "https://api.hongtonginc.com/v1/documents/tong-places/550e8400-e29b-41d4-a716-446655440000/tbm-documents/65f1234567890abcdef12345/notes" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "note": "오늘 TBM에서 안전모 착용 상태가 전반적으로 양호했으나, 3명의 작업자가 턱끈을 제대로 고정하지 않은 것을 확인했습니다. 내일부터 매일 점검하겠습니다.",
    "category": "안전관리",
    "priority": "MEDIUM",
    "tags": ["안전모", "점검사항", "개선필요"],
    "assignedTo": "660f8400-e29b-41d4-a716-446655440001",
    "dueDate": "2024-01-20T09:00:00.000Z"
  }'
```

## Response

### Success Response (200 OK)

```json
{
  "success": true,
  "tbmDocument": {
    "_id": "65f1234567890abcdef12345",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "title": "2024년 1월 15일 TBM",
    "date": "2024-01-15T09:00:00.000Z",
    "notes": [
      {
        "_id": "65f9876543210fedcba09876",
        "note": "오늘 TBM에서 안전모 착용 상태가 전반적으로 양호했으나, 3명의 작업자가 턱끈을 제대로 고정하지 않은 것을 확인했습니다. 내일부터 매일 점검하겠습니다.",
        "category": "안전관리",
        "priority": "MEDIUM",
        "tags": ["안전모", "점검사항", "개선필요"],
        "assignedTo": "660f8400-e29b-41d4-a716-446655440001",
        "dueDate": "2024-01-20T09:00:00.000Z",
        "createdBy": "770g8400-e29b-41d4-a716-446655440002",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "status": "PENDING"
      }
    ],
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Error Responses

| HTTP Status | Error Type | Description |
|------------|------------|-------------|
| 400 | Bad Request | 잘못된 요청 데이터 또는 파라미터 |
| 401 | Unauthorized | 유효하지 않은 토큰 |
| 403 | Forbidden | 현장 접근 권한 없음 |
| 404 | Not Found | 존재하지 않는 현장 또는 TBM 문서 |
| 408 | Request Timeout | 요청 시간 초과 |
| 429 | Too Many Requests | 요청 횟수 제한 초과 |
| 500 | Internal Server Error | 서버 내부 오류 |
| 503 | Service Unavailable | 일시적 서비스 장애 |

## 비즈니스 로직

### TBM 비고 관리 과정

1. **권한 검증**: 사용자의 현장 접근 권한 확인
2. **문서 존재 확인**: TBM 문서 존재 여부 및 접근 가능성 확인
3. **비고 데이터 검증**: 비고 내용 및 메타데이터 유효성 검증
4. **MongoDB 저장**: TBM 문서에 비고 정보 추가
5. **알림 발송**: 담당자 지정 시 알림 발송
6. **응답 반환**: 업데이트된 TBM 문서 정보 반환

### 비고 분류 체계

#### 카테고리 유형
- **안전관리**: 안전 관련 사항
- **품질관리**: 품질 관련 사항
- **진행사항**: 작업 진행 관련 사항
- **개선제안**: 프로세스 개선 제안
- **특이사항**: 기타 특이사항

#### 우선순위 수준
- **LOW**: 일반적인 관찰 사항
- **MEDIUM**: 주의 필요한 사항
- **HIGH**: 즉시 조치 필요한 사항

## 사용 사례

### 1. 안전 관련 비고 추가
```bash
curl -X POST "https://api.hongtonginc.com/v1/documents/tong-places/550e8400-e29b-41d4-a716-446655440000/tbm-documents/65f1234567890abcdef12345/notes" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "note": "크레인 작업 시 신호수와의 의사소통이 미흡했습니다. 수신호 교육 필요.",
    "category": "안전관리",
    "priority": "HIGH",
    "tags": ["크레인", "신호수", "의사소통", "교육필요"],
    "assignedTo": "안전관리자UUID",
    "dueDate": "2024-01-17T09:00:00.000Z"
  }'
```

### 2. 품질 관리 비고 추가
```bash
curl -X POST "https://api.hongtonginc.com/v1/documents/tong-places/550e8400-e29b-41d4-a716-446655440000/tbm-documents/65f1234567890abcdef12345/notes" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "note": "콘크리트 양생 상태 양호. 예상보다 조기에 거푸집 해체 가능할 것으로 판단됨.",
    "category": "품질관리",
    "priority": "LOW",
    "tags": ["콘크리트", "양생", "거푸집"],
    "assignedTo": "품질관리자UUID"
  }'
```

### 3. 진행사항 기록
```typescript
const addProgressNote = async (tongPlaceUUID: string, documentId: string) => {
  const noteData = {
    note: "B동 3층 철근 배근 완료. 내일 콘크리트 타설 예정.",
    category: "진행사항",
    priority: "MEDIUM",
    tags: ["B동", "3층", "철근배근", "콘크리트타설"],
    attachments: ["photo1_uuid", "photo2_uuid"]
  };

  const response = await fetch(`/v1/documents/tong-places/${tongPlaceUUID}/tbm-documents/${documentId}/notes`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(noteData)
  });

  return response.json();
};
```

## 연관 API

### TBM 문서 관리 API
- `POST /v1/documents/tong-places/:tongPlaceUUID/tbm-assessments` - TBM 문서 생성
- `POST /v1/documents/tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents` - 아차사고 추가
- `PATCH /v1/documents/tong-places/:tongPlaceUUID/tbm-assessments/:documentId` - TBM 문서 수정
- `GET /v1/documents/tbm-documents/:tongPlaceUUID` - TBM 문서 목록 조회

### 첨부파일 관리 API
- `POST /v1/files/upload` - 첨부파일 업로드
- `GET /v1/files/:fileUUID` - 첨부파일 다운로드

### 알림 및 할당 API
- `GET /v1/users/:userUUID/notifications` - 담당자 알림 조회
- `PATCH /v1/notifications/:notificationId/read` - 알림 읽음 처리

## TBM 비고 활용 방안

### 1. 안전 관리 강화
- **실시간 안전 이슈 추적**: 발견 즉시 기록 및 공유
- **안전 교육 자료**: 반복되는 문제점 패턴 분석
- **예방 활동**: 과거 비고를 통한 사전 예방 조치

### 2. 품질 관리 개선
- **품질 이력 추적**: 각 공정별 품질 상태 기록
- **불량 원인 분석**: 품질 문제 발생 패턴 분석
- **개선 조치**: 지속적인 품질 개선 활동

### 3. 의사소통 강화
- **정보 공유**: 현장 상황 실시간 공유
- **협업 증진**: 부서간 협업 내용 기록
- **의사결정 지원**: 과거 사례 기반 의사결정

## MongoDB 데이터 구조

### TBM Notes 스키마
```javascript
{
  _id: ObjectId,
  note: String,           // 비고 내용
  category: String,       // 비고 카테고리
  priority: String,       // 우선순위 (LOW/MEDIUM/HIGH)
  tags: [String],         // 태그 배열
  attachments: [String],  // 첨부파일 UUID 배열
  assignedTo: String,     // 담당자 UUID
  dueDate: Date,          // 조치 예정일
  createdBy: String,      // 작성자 UUID
  createdAt: Date,        // 작성일시
  updatedAt: Date,        // 수정일시
  status: String          // 상태 (PENDING/IN_PROGRESS/COMPLETED)
}
```

## 주의사항

- **권한 확인**: 현장 관련 관리자 권한 필수
- **문서 상태**: 승인된 TBM 문서에만 비고 추가 가능
- **비고 길이**: 과도하게 긴 비고는 성능에 영향
- **첨부파일**: 첨부파일은 사전에 업로드 완료되어야 함
- **담당자 지정**: 유효한 사용자 UUID 확인 필요
- **응급상황**: 응급상황 발생 시 접근 제한됨

---

**생성일**: 2024-01-15  
**마지막 수정**: 2024-01-15  
**작성자**: AI Assistant  
**검토 상태**: ⚠️ Needs Review