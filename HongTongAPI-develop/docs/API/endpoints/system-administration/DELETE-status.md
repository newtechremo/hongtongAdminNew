# DELETE /v1/status

## 개요
서버 상태를 삭제하는 관리자 전용 API입니다. 시스템 운영 상태 및 일반 공지사항을 소프트 삭제 방식으로 제거할 수 있습니다. 이 작업은 시스템 관리자만 수행할 수 있으며, 실제로는 데이터를 완전히 삭제하지 않고 `deletedAt` 필드를 설정합니다.

## 기본 정보
- **URL**: `/v1/status`
- **Method**: `DELETE`
- **Authentication**: Required (JWT Back Office Admin Token)
- **Content-Type**: `application/json`

## 요청

### 헤더
```http
Authorization: Bearer {backOfficeAdminAccessToken}
Content-Type: application/json
```

### 쿼리 파라미터
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| statusUUID | string | 필수 | 삭제할 상태의 UUID (UUID v4 형식) |

#### 쿼리 파라미터 예시
```
DELETE /v1/status?statusUUID=550e8400-e29b-41d4-a716-446655440000
```

### 요청 본문
이 API는 요청 본문이 필요하지 않습니다.

## 응답

### 성공 응답 (200 OK)
```json
{
  "isSuccess": true
}
```

### 응답 필드 설명
| 필드 | 타입 | 설명 |
|------|------|------|
| isSuccess | boolean | 삭제 작업 성공 여부 |

## 에러 응답

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "statusUUID must be a UUID"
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
  "message": "진행 중인 시스템 상태는 삭제할 수 없습니다.",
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

### 1. 삭제 가능 상태 확인
- **일반 공지사항**: 언제든 삭제 가능
- **시스템 운영 상태**: 종료된 상태(isClosed = true)만 삭제 가능
- **진행 중인 점검/핫픽스**: 삭제 불가 (409 Conflict 반환)

### 2. 소프트 삭제 처리
- 실제 데이터 삭제가 아닌 `deletedAt` 필드에 현재 시간 설정
- 삭제된 상태는 일반 조회에서 제외됨
- 관계된 자식 상태들도 함께 처리 (cascade 규칙 적용)

### 3. 권한 검증
- 백오피스 관리자 권한 필수
- 일반 사용자나 현장 관리자는 접근 불가

### 4. 연관 데이터 처리
- 부모-자식 관계가 있는 상태의 경우 관계 정리
- 첨부파일은 S3에서 즉시 삭제되지 않음 (별도 정리 작업)

## 기술적 세부사항

### 인증 및 권한
- **Guard**: `JWTBackOfficeAdminGuard`
- **권한 수준**: 백오피스 관리자
- **토큰 유형**: Back Office Admin Access Token

### 데이터베이스 작업
- **테이블**: `Status`
- **작업 유형**: Soft Delete (UPDATE 쿼리)
- **트랜잭션**: 단일 트랜잭션으로 처리
- **인덱스 활용**: UUID 기본 키 인덱스 사용

### 검증 규칙
- `statusUUID`: UUID v4 형식 검증
- 존재하는 상태 확인
- 삭제 가능한 상태 확인

## 사용 예시

### JavaScript/TypeScript
```typescript
interface DeleteStatusParams {
  statusUUID: string;
}

interface DeleteStatusResponse {
  isSuccess: boolean;
}

async function deleteStatus(
  adminToken: string,
  params: DeleteStatusParams
): Promise<DeleteStatusResponse> {
  const queryParams = new URLSearchParams({
    statusUUID: params.statusUUID
  });
  
  const url = `/v1/status?${queryParams.toString()}`;
  
  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Delete failed: ${error.message}`);
  }
  
  return await response.json();
}

// 사용 예시
try {
  const result = await deleteStatus(adminToken, {
    statusUUID: '550e8400-e29b-41d4-a716-446655440000'
  });
  
  if (result.isSuccess) {
    console.log('상태가 성공적으로 삭제되었습니다.');
  }
} catch (error) {
  console.error('삭제 실패:', error.message);
}
```

### cURL
```bash
# 상태 삭제
curl -X DELETE \
  "https://api.hyeonjangtong.com/v1/status?statusUUID=550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

### Python
```python
import requests
from typing import Dict, Any

def delete_status(admin_token: str, status_uuid: str) -> Dict[str, Any]:
    """서버 상태를 삭제합니다."""
    url = "https://api.hyeonjangtong.com/v1/status"
    params = {"statusUUID": status_uuid}
    headers = {
        "Authorization": f"Bearer {admin_token}",
        "Content-Type": "application/json"
    }
    
    response = requests.delete(url, params=params, headers=headers)
    response.raise_for_status()
    
    return response.json()

# 사용 예시
try:
    result = delete_status(admin_token, "550e8400-e29b-41d4-a716-446655440000")
    if result["isSuccess"]:
        print("상태 삭제 완료")
except requests.exceptions.RequestException as e:
    print(f"삭제 실패: {e}")
```

## 보안 고려사항

### 1. 권한 제어
- 백오피스 관리자만 삭제 가능
- JWT 토큰의 유효성 및 권한 레벨 검증
- 관리자 세션 만료 시 자동 차단

### 2. 감사 로그
- 모든 삭제 작업 로그 기록 권장
- 삭제 수행자, 시간, 대상 상태 정보 저장
- 복구를 위한 원본 데이터 백업 보관

### 3. 복구 방안
- 소프트 삭제로 인한 데이터 복구 가능성
- 관리자 도구를 통한 복구 기능 제공
- 중요 상태의 경우 추가 확인 절차 권장

## 성능 고려사항

### 응답 시간
- UUID 인덱스를 통한 빠른 검색
- 단순 UPDATE 쿼리로 높은 성능
- 평균 응답 시간: 100ms 이하

### 동시성 제어
- 여러 관리자가 동시 삭제 시도 시 락 메커니즘
- 낙관적 잠금을 통한 동시성 문제 방지

### 모니터링 지표
- 삭제 작업 빈도
- 실패한 삭제 요청 분석
- 관리자별 삭제 패턴 모니터링

## 주의사항

### 1. 삭제 제한사항
- 진행 중인 시스템 점검/핫픽스 상태는 삭제 불가
- 부모 상태가 있는 자식 상태 삭제 시 관계 확인 필요
- 중요한 공지사항은 신중하게 삭제 검토

### 2. 데이터 일관성
- 관련된 첨부파일 정리는 별도 배치 작업
- 캐시된 데이터의 즉시 무효화 필요
- 클라이언트 앱의 캐시 갱신 고려

### 3. 복구 절차
- 삭제된 데이터는 관리자 도구로만 복구 가능
- 복구 시 관련 메타데이터 일관성 확인
- 파일 링크의 유효성 재검증 필요

## 관련 API
- [GET /v1/status](./GET-status-system-list.md) - 시스템 상태 조회
- [GET /v1/status/normal-announcements](./GET-status-normal-announcements.md) - 일반 공지 조회
- [POST /v1/status](./POST-status-create-comprehensive.md) - 상태 생성
- [PATCH /v1/status](./PATCH-status-comprehensive.md) - 상태 수정

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성
- **2024-08-27**: 소프트 삭제 로직 및 보안 고려사항 추가

---
*이 문서는 HyeonJangTong API v1.0 기준으로 작성되었습니다.*