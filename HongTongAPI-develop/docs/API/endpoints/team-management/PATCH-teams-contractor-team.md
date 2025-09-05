# PATCH /v1/teams/contractor-team

## 개요
시공사 팀의 기본 정보(이름)를 수정하는 API입니다. 팀 이름 변경 시 연관된 팀 권한 프로필의 소속 텍스트도 함께 업데이트되어 시스템 전체에서 일관성을 유지합니다. 이 API는 시공사 팀의 소유자나 관리자 권한을 가진 사용자만 사용할 수 있습니다.

## 기본 정보
- **URL**: `/v1/teams/contractor-team`
- **Method**: `PATCH`
- **Authentication**: Required (JWT User Token)
- **Content-Type**: `application/json`

## 요청

### 헤더
```http
Authorization: Bearer {accessToken}
Content-Type: application/json
```

### 요청 본문
```json
{
  "name": "건축1팀",
  "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
  "contractorUUID": "660f9500-f39c-52e5-b827-557766551111"
}
```

### 요청 필드 설명
| 필드 | 타입 | 필수 | 제약사항 | 설명 |
|------|------|------|---------|------|
| name | string | 필수 | 1-50자 | 변경할 팀 이름 |
| teamUUID | string | 필수 | UUID v4 | 수정할 팀의 고유 식별자 |
| contractorUUID | string | 필수 | UUID v4 | 팀이 소속된 시공사의 고유 식별자 |

## 응답

### 성공 응답 (200 OK)
```json
{
  "team": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "name": "건축1팀",
    "ownerUUID": "770g0600-g40d-63f6-c938-668877662222",
    "isDeleted": false,
    "createdAt": "2024-01-10T09:00:00.000Z",
    "updatedAt": "2024-01-15T14:30:00.000Z",
    "deletedAt": null,
    "contractorTeam": {
      "uuid": "880h1700-h51e-74g7-d049-779988773333",
      "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
      "contractorUUID": "660f9500-f39c-52e5-b827-557766551111",
      "createdAt": "2024-01-10T09:00:00.000Z",
      "updatedAt": "2024-01-10T09:00:00.000Z",
      "deletedAt": null
    },
    "memberCount": 15
  },
  "teamPermissionProfile": {
    "uuid": "990i2800-i62f-85h8-e15a-88aa99884444",
    "userUUID": "770g0600-g40d-63f6-c938-668877662222",
    "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
    "affiliation": "한국건설 - 건축1팀",
    "role": "OWNER",
    "state": "ALLOWED",
    "createdAt": "2024-01-10T09:00:00.000Z",
    "updatedAt": "2024-01-15T14:30:00.000Z"
  }
}
```

### 응답 필드 설명

#### UpdateContractorTeamInfoSuccessDefaultResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| team | TeamResponse | 업데이트된 팀 정보 |
| teamPermissionProfile | TeamPermissionProfileResponse | 업데이트된 팀 권한 프로필 |

#### TeamResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| uuid | string | 팀 고유 식별자 |
| name | string | 팀 이름 |
| ownerUUID | string | 팀 소유자 UUID |
| isDeleted | boolean | 삭제 여부 |
| createdAt | string | 생성 시간 |
| updatedAt | string | 최종 수정 시간 |
| deletedAt | string \| null | 삭제 시간 |
| contractorTeam | ContractorTeamResponse | 시공사 팀 관계 정보 |
| memberCount | number | 팀 멤버 수 |

#### ContractorTeamResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| uuid | string | 시공사 팀 관계 고유 식별자 |
| teamUUID | string | 팀 UUID |
| contractorUUID | string | 시공사 UUID |
| createdAt | string | 생성 시간 |
| updatedAt | string | 최종 수정 시간 |
| deletedAt | string \| null | 삭제 시간 |

#### TeamPermissionProfileResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| uuid | string | 권한 프로필 고유 식별자 |
| userUUID | string | 사용자 UUID |
| teamUUID | string | 팀 UUID |
| affiliation | string | 소속 정보 (시공사명 - 팀명 형식) |
| role | string | 사용자 역할 (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER) |
| state | string | 권한 상태 (ALLOWED, PENDING, DENIED) |
| createdAt | string | 생성 시간 |
| updatedAt | string | 최종 수정 시간 |

## 에러 응답

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "name must be longer than or equal to 1 characters",
    "teamUUID must be a UUID"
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
  "message": "팀 수정 권한이 없습니다.",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "해당 팀을 찾을 수 없습니다.",
  "error": "Not Found"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "같은 이름의 팀이 이미 존재합니다.",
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

### 1. 권한 검증
- 요청자가 해당 시공사의 OWNER, CO_OWNER, MANAGER 권한 보유 확인
- 팀 소유자나 시공사 관리자만 팀 정보 수정 가능
- hierarchyStrength 0 레벨 권한 필요

### 2. 팀 정보 업데이트
- 팀 이름 중복 확인 (같은 시공사 내)
- 팀 기본 정보 업데이트 (name, updatedAt)
- 트랜잭션 내에서 원자적 처리

### 3. 권한 프로필 동기화
- 팀 이름 변경 시 관련 권한 프로필의 affiliation 필드 자동 업데이트
- "시공사명 - 팀명" 형식으로 소속 정보 갱신
- 모든 팀 멤버의 권한 프로필에 일괄 적용

### 4. 캐시 무효화
- 팀 정보 관련 캐시 데이터 삭제
- 사용자 권한 캐시 갱신
- 팀 목록 캐시 무효화

## 기술적 세부사항

### 인증 및 권한
- **Guards**: 
  - `HealthStatusCheckGuard` - 시스템 상태 확인
  - `JWTUserGuard` - 사용자 인증
- **권한 수준**: 시공사 내 OWNER/CO_OWNER/MANAGER
- **토큰 유형**: User Access Token

### 데이터베이스 작업
- **주요 테이블**: `teams`, `contractor_teams`, `team_permission_profiles`
- **트랜잭션**: 전체 작업을 단일 트랜잭션으로 처리
- **동시성 제어**: 낙관적 잠금 사용
- **인덱스**: teamUUID, contractorUUID 복합 인덱스

### 검증 규칙
- **name**: 1-50자, 한글/영문/숫자 가능
- **teamUUID**: UUID v4 형식
- **contractorUUID**: UUID v4 형식
- **중복 검사**: 동일 시공사 내 팀 이름 중복 불가

## 사용 예시

### JavaScript/TypeScript
```typescript
interface UpdateContractorTeamRequest {
  name: string;
  teamUUID: string;
  contractorUUID: string;
}

interface UpdateContractorTeamResponse {
  team: TeamResponse;
  teamPermissionProfile: TeamPermissionProfileResponse;
}

async function updateContractorTeam(
  token: string,
  updateData: UpdateContractorTeamRequest
): Promise<UpdateContractorTeamResponse> {
  const response = await fetch('/v1/teams/contractor-team', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updateData)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Team update failed: ${error.message}`);
  }
  
  return await response.json();
}

// 사용 예시
try {
  const result = await updateContractorTeam(userToken, {
    name: "건축1팀",
    teamUUID: "550e8400-e29b-41d4-a716-446655440000",
    contractorUUID: "660f9500-f39c-52e5-b827-557766551111"
  });
  
  console.log('팀 이름 변경 완료:', result.team.name);
  console.log('권한 프로필 업데이트:', result.teamPermissionProfile.affiliation);
} catch (error) {
  console.error('팀 수정 실패:', error.message);
}
```

### cURL
```bash
# 시공사 팀 이름 수정
curl -X PATCH \
  "https://api.hyeonjangtong.com/v1/teams/contractor-team" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "건축1팀",
    "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
    "contractorUUID": "660f9500-f39c-52e5-b827-557766551111"
  }'
```

### Python
```python
import requests
from typing import Dict, Any

class ContractorTeamManager:
    def __init__(self, access_token: str):
        self.access_token = access_token
        self.base_url = "https://api.hyeonjangtong.com"
    
    def update_team_name(
        self,
        team_uuid: str,
        contractor_uuid: str,
        new_name: str
    ) -> Dict[str, Any]:
        """시공사 팀 이름을 수정합니다."""
        
        payload = {
            "name": new_name,
            "teamUUID": team_uuid,
            "contractorUUID": contractor_uuid
        }
        
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }
        
        response = requests.patch(
            f"{self.base_url}/v1/teams/contractor-team",
            json=payload,
            headers=headers
        )
        response.raise_for_status()
        
        return response.json()

# 사용 예시
team_manager = ContractorTeamManager(access_token)

try:
    result = team_manager.update_team_name(
        team_uuid="550e8400-e29b-41d4-a716-446655440000",
        contractor_uuid="660f9500-f39c-52e5-b827-557766551111",
        new_name="신규건축팀"
    )
    
    print(f"팀 이름 변경: {result['team']['name']}")
    print(f"소속 정보: {result['teamPermissionProfile']['affiliation']}")
    
except requests.exceptions.HTTPError as e:
    print(f"팀 수정 실패: {e.response.json()}")
```

## 권한 프로필 동기화 프로세스

### 1. 팀 이름 변경 감지
```typescript
// 팀 이름이 변경되었는지 확인
const isNameChanged = existingTeam.name !== updateData.name;

if (isNameChanged) {
  // 권한 프로필 업데이트 트리거
  await updateTeamPermissionProfileAffiliation(teamUUID, newName);
}
```

### 2. 소속 정보 업데이트
```sql
-- 팀에 속한 모든 사용자의 권한 프로필 업데이트
UPDATE team_permission_profiles 
SET affiliation = CONCAT(contractor_name, ' - ', new_team_name),
    updated_at = NOW()
WHERE team_uuid = ?
```

### 3. 캐시 갱신
- 팀 정보 캐시 무효화
- 사용자별 권한 캐시 갱신
- 팀 멤버 목록 캐시 삭제

## 성능 고려사항

### 응답 시간 최적화
- 인덱스 활용으로 빠른 팀 조회
- 트랜잭션 최적화로 락 시간 최소화
- 권한 프로필 일괄 업데이트로 효율성 확보

### 동시성 처리
- 여러 사용자가 동시에 팀 수정 시도 시 충돌 방지
- 낙관적 잠금을 통한 데이터 일관성 보장
- 재시도 로직으로 일시적 충돌 해결

### 모니터링 지표
- 팀 수정 요청 빈도
- 권한 프로필 동기화 성공률
- 평균 응답 시간 추적

## 주의사항

### 1. 데이터 일관성
- 팀 이름 변경 시 권한 프로필 동기화 필수
- 트랜잭션 실패 시 전체 롤백 처리
- 캐시와 데이터베이스 간 일관성 유지

### 2. 권한 체크
- 팀 소유자나 관리자만 수정 가능
- 시공사 소속 확인 필수
- 삭제된 팀이나 비활성 사용자 접근 차단

### 3. 네이밍 규칙
- 팀 이름은 한글, 영문, 숫자 조합 권장
- 특수문자 사용 제한
- 동일 시공사 내 중복 이름 방지

## 관련 API
- [POST /v1/teams/contractor-team](./POST-teams-contractor-team.md) - 시공사 팀 생성
- [GET /v1/teams/search-contractor-team](./GET-teams-search-contractor-team.md) - 시공사 팀 검색
- [PATCH /v1/teams/partner-company-team](./PATCH-teams-partner-company-team.md) - 협력사 팀 수정
- [PATCH /v1/teams/tong-place-team](./PATCH-teams-tong-place-team.md) - 현장 팀 수정

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성
- **2024-08-27**: 권한 프로필 동기화 로직 및 성능 최적화 방안 추가

---
*이 문서는 HyeonJangTong API v1.0 기준으로 작성되었습니다.*