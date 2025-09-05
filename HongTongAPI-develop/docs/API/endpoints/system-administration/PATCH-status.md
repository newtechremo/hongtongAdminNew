# PATCH /v1/status

## 개요
기존 서버 상태 정보를 수정하는 관리자 전용 API입니다. 시스템 운영 상태의 설명, 완료 여부, 예상 완료 시간 등을 업데이트할 수 있습니다. 점검이나 핫픽스 상태의 연장, 조기 종료, 내용 수정 등에 사용됩니다.

## 기본 정보
- **URL**: `/v1/status`
- **Method**: `PATCH`
- **Authentication**: Required (JWT Back Office Admin Token)
- **Content-Type**: `application/json`

## 요청

### 헤더
```http
Authorization: Bearer {backOfficeAdminAccessToken}
Content-Type: application/json
```

### 요청 본문
```json
{
  "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
  "description": "시스템 점검이 예정보다 1시간 연장됩니다. 불편을 끼쳐드려 죄송합니다.",
  "isClosed": false,
  "issuedAt": "2024-01-15T14:00:00.000Z",
  "estimatedCompletionTime": "2024-01-15T17:00:00.000Z"
}
```

### 요청 필드 설명
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| statusUUID | string | 필수 | 수정할 상태의 UUID (UUID v4 형식) |
| description | string | 선택 | 상태 설명 내용 업데이트 |
| isClosed | boolean | 선택 | 상태 완료 여부 (true: 종료, false: 진행중) |
| issuedAt | string | 선택 | 작업 시작 시간 (ISO 8601 형식) |
| estimatedCompletionTime | string | 선택 | 예상 완료 시간 (ISO 8601 형식) |

## 응답

### 성공 응답 (200 OK)
```json
{
  "status": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "authorName": "관리자",
    "title": "정기 점검 진행",
    "description": "시스템 점검이 예정보다 1시간 연장됩니다. 불편을 끼쳐드려 죄송합니다.",
    "isNormalAnnouncement": false,
    "isClosed": false,
    "healthStatus": "InMaintenanceMode",
    "issuedAt": "2024-01-15T14:00:00.000Z",
    "closedAt": null,
    "estimatedCompletionTime": "2024-01-15T17:00:00.000Z",
    "parentStatusUUID": null,
    "files": null,
    "createdAt": "2024-01-15T13:00:00.000Z",
    "updatedAt": "2024-01-15T15:30:00.000Z",
    "deletedAt": null
  }
}
```

### 응답 필드 설명

#### CreateStatusResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| status | StatusBaseResponse | 수정된 상태 정보 |

#### StatusBaseResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| uuid | string | 상태 고유 식별자 |
| authorName | string | 상태 작성자 이름 |
| title | string \| null | 상태 제목 |
| description | string \| null | 상태 설명 내용 |
| isNormalAnnouncement | boolean | 일반 공지 여부 |
| isClosed | boolean | 상태 완료 여부 |
| healthStatus | HealthStatusEnum \| null | 시스템 건강 상태 |
| issuedAt | string \| null | 상태 발행 시간 |
| closedAt | string \| null | 상태 종료 시간 |
| estimatedCompletionTime | string \| null | 예상 완료 시간 |
| parentStatusUUID | string \| null | 부모 상태 UUID |
| files | StatusFileType[] \| null | 첨부파일 목록 |
| createdAt | string | 생성 시간 |
| updatedAt | string | 최종 수정 시간 |
| deletedAt | string \| null | 삭제 시간 |

#### HealthStatusEnum
| 값 | 설명 |
|----|------|
| OperatingNormally | 정상 운영 중 |
| ApplyingHotfix | 핫픽스 적용 중 |
| InMaintenanceMode | 점검 모드 |

## 에러 응답

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "statusUUID must be a UUID",
    "issuedAt must be a valid ISO 8601 date string"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증이 필요합니다.",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "관리자 권한이 필요합니다.",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "해당 상태를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "이미 종료된 상태는 수정할 수 없습니다.",
  "error": "Conflict"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "너무 많은 요청입니다. 잠시 후 다시 시도해주세요.",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류가 발생했습니다.",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "서비스를 일시적으로 사용할 수 없습니다.",
  "error": "Service Unavailable"
}
```

## 비즈니스 로직

### 1. 수정 가능 상태 확인
- 삭제되지 않은 상태만 수정 가능
- 종료된 상태의 재열기는 제한적 허용
- 시스템 상태와 일반 공지 모두 수정 가능

### 2. 자동 필드 업데이트
- `isClosed`를 `true`로 설정 시 `closedAt` 자동 설정
- `updatedAt` 필드는 자동으로 현재 시간으로 업데이트
- `estimatedCompletionTime`이 과거 시간인 경우 경고 로그

### 3. 상태 변경 로직
```typescript
// isClosed 변경 시 자동 처리
if (updateData.isClosed === true && !status.closedAt) {
  status.closedAt = new Date();
}

if (updateData.isClosed === false) {
  status.closedAt = null; // 재열기
}
```

### 4. 알림 처리
- 중요한 상태 변경 시 FCM 푸시 알림 발송
- WebSocket을 통한 실시간 상태 업데이트
- 이메일 알림 (설정된 경우)

## 기술적 세부사항

### 인증 및 권한
- **Guard**: `JWTBackOfficeAdminGuard`
- **권한 수준**: 백오피스 관리자
- **토큰 유형**: Back Office Admin Access Token

### 데이터베이스 작업
- **테이블**: `Status`
- **작업 유형**: UPDATE 쿼리
- **트랜잭션**: 단일 트랜잭션으로 처리
- **낙관적 잠금**: 동시 수정 방지

### 검증 규칙
- `statusUUID`: UUID v4 형식 필수
- `issuedAt`, `estimatedCompletionTime`: ISO 8601 형식
- `description`: 최대 길이 제한 (VARCHAR 제한)
- 논리적 일관성 검증 (시작 시간 < 종료 예정 시간)

## 사용 예시

### JavaScript/TypeScript
```typescript
interface UpdateStatusRequest {
  statusUUID: string;
  description?: string;
  isClosed?: boolean;
  issuedAt?: string;
  estimatedCompletionTime?: string;
}

interface UpdateStatusResponse {
  status: StatusBaseResponse;
}

async function updateStatus(
  adminToken: string,
  updateData: UpdateStatusRequest
): Promise<UpdateStatusResponse> {
  const response = await fetch('/v1/status', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updateData)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Update failed: ${error.message}`);
  }
  
  return await response.json();
}

// 사용 예시 1: 점검 연장
const extendMaintenance = await updateStatus(adminToken, {
  statusUUID: '550e8400-e29b-41d4-a716-446655440000',
  description: '점검이 1시간 연장됩니다.',
  estimatedCompletionTime: '2024-01-15T17:00:00.000Z'
});

// 사용 예시 2: 점검 조기 종료
const completeMaintenance = await updateStatus(adminToken, {
  statusUUID: '550e8400-e29b-41d4-a716-446655440000',
  isClosed: true,
  description: '점검이 완료되었습니다. 정상 서비스를 재개합니다.'
});
```

### cURL
```bash
# 점검 상태 연장
curl -X PATCH \
  "https://api.hyeonjangtong.com/v1/status" \
  -H "Authorization: Bearer YOUR_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
    "description": "시스템 점검이 예정보다 1시간 연장됩니다.",
    "estimatedCompletionTime": "2024-01-15T17:00:00.000Z"
  }'

# 점검 완료 처리
curl -X PATCH \
  "https://api.hyeonjangtong.com/v1/status" \
  -H "Authorization: Bearer YOUR_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
    "isClosed": true,
    "description": "점검이 완료되었습니다. 정상 서비스를 재개합니다."
  }'
```

### Python
```python
import requests
from typing import Dict, Any, Optional
from datetime import datetime

class StatusUpdater:
    def __init__(self, admin_token: str):
        self.admin_token = admin_token
        self.base_url = "https://api.hyeonjangtong.com"
    
    def update_status(
        self,
        status_uuid: str,
        description: Optional[str] = None,
        is_closed: Optional[bool] = None,
        issued_at: Optional[str] = None,
        estimated_completion_time: Optional[str] = None
    ) -> Dict[str, Any]:
        """서버 상태를 업데이트합니다."""
        
        payload = {"statusUUID": status_uuid}
        
        if description is not None:
            payload["description"] = description
        if is_closed is not None:
            payload["isClosed"] = is_closed
        if issued_at is not None:
            payload["issuedAt"] = issued_at
        if estimated_completion_time is not None:
            payload["estimatedCompletionTime"] = estimated_completion_time
        
        headers = {
            "Authorization": f"Bearer {self.admin_token}",
            "Content-Type": "application/json"
        }
        
        response = requests.patch(
            f"{self.base_url}/v1/status",
            json=payload,
            headers=headers
        )
        response.raise_for_status()
        
        return response.json()
    
    def extend_maintenance(
        self, 
        status_uuid: str, 
        new_completion_time: str, 
        reason: str
    ) -> Dict[str, Any]:
        """점검을 연장합니다."""
        return self.update_status(
            status_uuid=status_uuid,
            description=f"점검이 연장됩니다. 사유: {reason}",
            estimated_completion_time=new_completion_time
        )
    
    def complete_maintenance(self, status_uuid: str) -> Dict[str, Any]:
        """점검을 완료 처리합니다."""
        return self.update_status(
            status_uuid=status_uuid,
            is_closed=True,
            description="점검이 완료되었습니다. 정상 서비스를 재개합니다."
        )

# 사용 예시
updater = StatusUpdater(admin_token)

# 점검 연장
result = updater.extend_maintenance(
    status_uuid="550e8400-e29b-41d4-a716-446655440000",
    new_completion_time="2024-01-15T17:00:00.000Z",
    reason="예상보다 복잡한 데이터베이스 마이그레이션"
)

print(f"점검 상태 업데이트 완료: {result['status']['description']}")
```

## 상태 수정 시나리오

### 1. 점검 연장 시나리오
```json
{
  "statusUUID": "maintenance-uuid",
  "description": "데이터베이스 마이그레이션 작업으로 인해 점검이 2시간 연장됩니다.",
  "estimatedCompletionTime": "2024-01-15T19:00:00.000Z"
}
```

### 2. 핫픽스 완료 시나리오
```json
{
  "statusUUID": "hotfix-uuid",
  "isClosed": true,
  "description": "보안 패치가 성공적으로 적용되었습니다. 서비스를 재개합니다."
}
```

### 3. 공지사항 내용 수정 시나리오
```json
{
  "statusUUID": "announcement-uuid",
  "description": "새로운 기능 출시일이 2024년 2월 1일로 변경되었습니다."
}
```

## 성능 고려사항

### 응답 시간
- UUID 인덱스를 통한 빠른 검색
- 단순 UPDATE 쿼리로 높은 성능 보장
- 평균 응답 시간: 150ms 이하

### 동시성 제어
- 낙관적 잠금을 통한 동시 수정 방지
- 버전 필드 또는 타임스탬프 기반 충돌 감지
- 재시도 로직 권장

### 캐싱 전략
- 상태 수정 시 관련 캐시 즉시 무효화
- WebSocket을 통한 실시간 업데이트
- CDN 캐시 갱신 고려

## 알림 및 통합

### 실시간 알림
- WebSocket을 통한 클라이언트 실시간 업데이트
- FCM 푸시 알림 (중요 상태 변경 시)
- 슬랙 채널 알림 (내부 운영팀)

### 감사 로그
- 모든 상태 수정 기록 저장
- 수정자, 수정 시간, 변경 내용 추적
- 복구를 위한 이전 버전 보관

## 보안 고려사항

### 1. 권한 검증
- 백오피스 관리자 권한 필수
- 토큰 유효성 및 만료 시간 확인
- 세션 기반 추가 검증 (선택사항)

### 2. 입력 검증
- SQL 인젝션 방지
- XSS 공격 방지를 위한 HTML 이스케이핑
- 입력 크기 제한 및 형식 검증

### 3. 감사 추적
- 모든 수정 작업 로그 기록
- IP 주소 및 사용자 에이전트 저장
- 의심스러운 패턴 모니터링

## 주의사항

### 1. 상태 일관성
- `isClosed`와 `closedAt` 필드의 일관성 유지
- 시간 필드의 논리적 순서 확인
- 부모-자식 상태 관계 고려

### 2. 사용자 영향도 고려
- 중요한 상태 변경 시 사전 공지
- 점검 시간 연장 시 충분한 사유 제공
- 긴급 상황 시 즉시 알림 발송

### 3. 롤백 준비
- 수정 전 상태 백업
- 문제 발생 시 이전 상태로 신속 복구
- 의존 시스템과의 동기화 확인

## 관련 API
- [GET /v1/status](./GET-status-system-list.md) - 시스템 상태 조회
- [GET /v1/status/normal-announcements](./GET-status-normal-announcements.md) - 일반 공지 조회
- [POST /v1/status](./POST-status-create-comprehensive.md) - 상태 생성
- [DELETE /v1/status](./DELETE-status.md) - 상태 삭제

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성
- **2024-08-27**: 상태 수정 로직 및 시나리오 예시 추가

---
*이 문서는 HyeonJangTong API v1.0 기준으로 작성되었습니다.*