# PATCH /v1/teams/tong-place-team

## 개요
현장(TongPlace) 팀의 기본 정보(이름)를 수정하는 API입니다. 팀 이름 변경 시 연관된 팀 권한 프로필의 소속 텍스트도 함께 업데이트되어 시스템 전체에서 일관성을 유지합니다. 현장 팀은 비상 상황 관리 기능이 포함되어 있어 EmergencySirenGuard가 적용됩니다.

## 기본 정보
- **URL**: `/v1/teams/tong-place-team`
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
  "name": "현장관리팀",
  "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
  "tongPlaceUUID": "660f9500-f39c-52e5-b827-557766551111"
}
```

### 요청 필드 설명
| 필드 | 타입 | 필수 | 제약사항 | 설명 |
|------|------|------|---------|------|
| name | string | 필수 | 1-50자 | 변경할 팀 이름 |
| teamUUID | string | 필수 | UUID v4 | 수정할 팀의 고유 식별자 |
| tongPlaceUUID | string | 필수 | UUID v4 | 팀이 소속된 현장의 고유 식별자 |

## 응답

### 성공 응답 (200 OK)
```json
{
  "team": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "name": "현장관리팀",
    "ownerUUID": "770g0600-g40d-63f6-c938-668877662222",
    "isDeleted": false,
    "createdAt": "2024-01-10T09:00:00.000Z",
    "updatedAt": "2024-01-15T14:30:00.000Z",
    "deletedAt": null,
    "tongPlaceTeam": {
      "uuid": "880h1700-h51e-74g7-d049-779988773333",
      "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
      "tongPlaceUUID": "660f9500-f39c-52e5-b827-557766551111",
      "createdAt": "2024-01-10T09:00:00.000Z",
      "updatedAt": "2024-01-10T09:00:00.000Z",
      "deletedAt": null
    },
    "memberCount": 25,
    "emergencyResponseCapability": true
  },
  "teamPermissionProfile": {
    "uuid": "990i2800-i62f-85h8-e15a-88aa99884444",
    "userUUID": "770g0600-g40d-63f6-c938-668877662222",
    "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
    "affiliation": "서울아파트현장 - 현장관리팀",
    "role": "OWNER",
    "state": "ALLOWED",
    "emergencyRole": "COORDINATOR",
    "createdAt": "2024-01-10T09:00:00.000Z",
    "updatedAt": "2024-01-15T14:30:00.000Z"
  }
}
```

### 응답 필드 설명

#### UpdateTongPlaceTeamInfoSuccessDefaultResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| team | TongPlaceTeamResponse | 업데이트된 현장 팀 정보 |
| teamPermissionProfile | TeamPermissionProfileResponse | 업데이트된 팀 권한 프로필 |

#### TongPlaceTeamResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| uuid | string | 팀 고유 식별자 |
| name | string | 팀 이름 |
| ownerUUID | string | 팀 소유자 UUID |
| isDeleted | boolean | 삭제 여부 |
| createdAt | string | 생성 시간 |
| updatedAt | string | 최종 수정 시간 |
| deletedAt | string \| null | 삭제 시간 |
| tongPlaceTeam | TongPlaceTeamRelationResponse | 현장 팀 관계 정보 |
| memberCount | number | 팀 멤버 수 |
| emergencyResponseCapability | boolean | 비상 대응 능력 여부 |

#### TongPlaceTeamRelationResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| uuid | string | 현장 팀 관계 고유 식별자 |
| teamUUID | string | 팀 UUID |
| tongPlaceUUID | string | 현장 UUID |
| createdAt | string | 생성 시간 |
| updatedAt | string | 최종 수정 시간 |
| deletedAt | string \| null | 삭제 시간 |

#### TeamPermissionProfileResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| uuid | string | 권한 프로필 고유 식별자 |
| userUUID | string | 사용자 UUID |
| teamUUID | string | 팀 UUID |
| affiliation | string | 소속 정보 (현장명 - 팀명 형식) |
| role | string | 사용자 역할 (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER) |
| state | string | 권한 상태 (ALLOWED, PENDING, DENIED) |
| emergencyRole | string | 비상 상황 시 역할 (COORDINATOR, RESPONDER, OBSERVER) |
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
  "message": "해당 현장 팀을 찾을 수 없습니다.",
  "error": "Not Found"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "같은 이름의 현장 팀이 이미 존재합니다.",
  "error": "Conflict"
}
```

### 423 Locked
```json
{
  "statusCode": 423,
  "message": "비상 상황 중에는 팀 정보를 수정할 수 없습니다.",
  "error": "Locked"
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
- 요청자가 해당 현장의 OWNER, CO_OWNER, MANAGER 권한 보유 확인
- 팀 소유자나 현장 관리자만 팀 정보 수정 가능
- hierarchyStrength 0 레벨 권한 필요

### 2. 비상 상황 확인
- EmergencySirenGuard를 통한 비상 상황 체크
- 비상 상황 중에는 팀 수정 제한 (423 Locked 응답)
- 비상 대응 팀의 경우 추가 검증 수행

### 3. 팀 정보 업데이트
- 팀 이름 중복 확인 (같은 현장 내)
- 현장 팀 특성에 맞는 validation 수행
- 트랜잭션 내에서 원자적 처리

### 4. 권한 프로필 동기화
- 팀 이름 변경 시 관련 권한 프로필의 affiliation 필드 자동 업데이트
- "현장명 - 팀명" 형식으로 소속 정보 갱신
- 비상 상황 대응 역할 정보도 함께 업데이트

## 기술적 세부사항

### 인증 및 권한
- **Guards**: 
  - `HealthStatusCheckGuard` - 시스템 상태 확인
  - `JWTUserGuard` - 사용자 인증
  - `EmergencySirenGuard` - 비상 상황 확인
- **권한 수준**: 현장 내 OWNER/CO_OWNER/MANAGER
- **토큰 유형**: User Access Token

### 데이터베이스 작업
- **주요 테이블**: `teams`, `tong_place_teams`, `team_permission_profiles`
- **트랜잭션**: 전체 작업을 단일 트랜잭션으로 처리
- **동시성 제어**: 낙관적 잠금 사용
- **인덱스**: teamUUID, tongPlaceUUID 복합 인덱스

### 비상 상황 처리
- 비상 사이렌 활성화 시 팀 수정 차단
- 비상 대응 팀의 경우 특별 권한 확인
- 비상 상황 종료 후 지연된 수정 작업 자동 처리

### 검증 규칙
- **name**: 1-50자, 한글/영문/숫자 가능
- **teamUUID**: UUID v4 형식
- **tongPlaceUUID**: UUID v4 형식, 활성 현장 확인
- **중복 검사**: 동일 현장 내 팀 이름 중복 불가

## 사용 예시

### JavaScript/TypeScript
```typescript
interface UpdateTongPlaceTeamRequest {
  name: string;
  teamUUID: string;
  tongPlaceUUID: string;
}

interface UpdateTongPlaceTeamResponse {
  team: TongPlaceTeamResponse;
  teamPermissionProfile: TeamPermissionProfileResponse;
}

async function updateTongPlaceTeam(
  token: string,
  updateData: UpdateTongPlaceTeamRequest
): Promise<UpdateTongPlaceTeamResponse> {
  const response = await fetch('/v1/teams/tong-place-team', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updateData)
  });
  
  if (!response.ok) {
    const error = await response.json();
    
    // 비상 상황 중 수정 시도 처리
    if (response.status === 423) {
      throw new Error('비상 상황 중에는 팀 정보를 수정할 수 없습니다.');
    }
    
    throw new Error(`TongPlace team update failed: ${error.message}`);
  }
  
  return await response.json();
}

// 사용 예시
try {
  const result = await updateTongPlaceTeam(userToken, {
    name: "현장관리팀",
    teamUUID: "550e8400-e29b-41d4-a716-446655440000",
    tongPlaceUUID: "660f9500-f39c-52e5-b827-557766551111"
  });
  
  console.log('현장 팀 이름 변경 완료:', result.team.name);
  console.log('소속 정보 업데이트:', result.teamPermissionProfile.affiliation);
  console.log('비상 대응 역할:', result.teamPermissionProfile.emergencyRole);
} catch (error) {
  console.error('현장 팀 수정 실패:', error.message);
}
```

### cURL
```bash
# 현장 팀 이름 수정
curl -X PATCH \
  "https://api.hyeonjangtong.com/v1/teams/tong-place-team" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "현장관리팀",
    "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "660f9500-f39c-52e5-b827-557766551111"
  }'
```

### Python
```python
import requests
from typing import Dict, Any

class TongPlaceTeamManager:
    def __init__(self, access_token: str):
        self.access_token = access_token
        self.base_url = "https://api.hyeonjangtong.com"
    
    def update_team_name(
        self,
        team_uuid: str,
        tong_place_uuid: str,
        new_name: str
    ) -> Dict[str, Any]:
        """현장 팀 이름을 수정합니다."""
        
        payload = {
            "name": new_name,
            "teamUUID": team_uuid,
            "tongPlaceUUID": tong_place_uuid
        }
        
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }
        
        try:
            response = requests.patch(
                f"{self.base_url}/v1/teams/tong-place-team",
                json=payload,
                headers=headers
            )
            response.raise_for_status()
            
            return response.json()
            
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 423:
                raise Exception("비상 상황 중에는 팀 정보를 수정할 수 없습니다.")
            raise e

# 사용 예시
team_manager = TongPlaceTeamManager(access_token)

try:
    result = team_manager.update_team_name(
        team_uuid="550e8400-e29b-41d4-a716-446655440000",
        tong_place_uuid="660f9500-f39c-52e5-b827-557766551111",
        new_name="통합관리팀"
    )
    
    print(f"현장 팀 이름 변경: {result['team']['name']}")
    print(f"소속 정보: {result['teamPermissionProfile']['affiliation']}")
    print(f"비상 대응 능력: {result['team']['emergencyResponseCapability']}")
    
except Exception as e:
    print(f"현장 팀 수정 실패: {e}")
```

## 현장 팀 관리 특성

### 1. 현장별 전문 팀 구성
- **현장관리팀**: 전반적인 현장 운영 관리
- **안전관리팀**: 현장 안전 및 사고 예방
- **품질관리팀**: 시공 품질 관리 및 검사
- **기술관리팀**: 기술 지원 및 문제 해결

### 2. 비상 대응 체계
```json
{
  "emergencyResponseTeams": [
    {
      "teamName": "현장관리팀",
      "emergencyRole": "COORDINATOR",
      "responsibilities": ["상황총괄", "대외연락", "의사결정"],
      "contactPriority": 1
    },
    {
      "teamName": "안전관리팀",
      "emergencyRole": "RESPONDER", 
      "responsibilities": ["현장대응", "안전조치", "응급처치"],
      "contactPriority": 2
    }
  ]
}
```

### 3. 현장 특화 기능
- 출입 관리 시스템과 연동
- 장비 및 자재 관리
- 일일 작업 계획 수립 및 관리
- 품질 검사 및 안전 점검

## 비상 상황 처리 로직

### 1. EmergencySirenGuard 검증
```typescript
// 비상 상황 확인
const isEmergencyActive = await this.emergencySirenService.checkActiveEmergency(tongPlaceUUID);

if (isEmergencyActive) {
  throw new HttpException({
    statusCode: 423,
    message: '비상 상황 중에는 팀 정보를 수정할 수 없습니다.',
    error: 'Locked'
  }, 423);
}
```

### 2. 비상 대응 팀 특별 처리
- 비상 대응 능력을 가진 팀의 경우 추가 검증
- 비상 상황 시 필수 유지되어야 할 팀 구성 확인
- 대피 계획과 연동된 팀 역할 검증

### 3. 지연 처리 메커니즘
```typescript
// 비상 상황 종료 후 지연된 수정 작업 처리
const delayedUpdates = await this.getDelayedTeamUpdates(tongPlaceUUID);
if (delayedUpdates.length > 0) {
  await this.processDelayedUpdates(delayedUpdates);
}
```

## 권한 프로필 동기화 프로세스

### 1. 현장 팀 이름 변경 감지
```typescript
// 현장 팀 이름이 변경되었는지 확인
const isNameChanged = existingTeam.name !== updateData.name;

if (isNameChanged) {
  // 권한 프로필 업데이트 (비상 역할 포함)
  await updateTongPlaceTeamPermissionProfile(teamUUID, newName, emergencyRole);
}
```

### 2. 소속 정보 및 비상 역할 업데이트
```sql
-- 현장 팀에 속한 모든 사용자의 권한 프로필 업데이트
UPDATE team_permission_profiles 
SET affiliation = CONCAT(tong_place_name, ' - ', new_team_name),
    emergency_role = CASE 
      WHEN role IN ('OWNER', 'MANAGER') THEN 'COORDINATOR'
      ELSE 'RESPONDER'
    END,
    updated_at = NOW()
WHERE team_uuid = ?
```

### 3. 비상 연락망 업데이트
- 팀 이름 변경 시 비상 연락망 정보 동기화
- 대피 계획서의 팀 정보 업데이트
- 외부 기관 신고 시 사용되는 팀 정보 갱신

## 성능 고려사항

### 응답 시간 최적화
- 현장-팀 관계 테이블 인덱스 최적화
- 비상 상황 확인 API 캐싱 적용
- 권한 프로필 일괄 업데이트로 DB 부하 최소화

### 비상 상황 대응
- 비상 상황 확인은 Redis 캐시 우선 조회
- 비상 대응 팀 정보는 메모리 캐시 유지
- WebSocket을 통한 실시간 팀 정보 동기화

### 모니터링 지표
- 현장별 팀 수정 빈도
- 비상 상황 중 수정 시도 횟수
- 권한 동기화 성공률 및 지연 시간

## 주의사항

### 1. 비상 상황 고려
- 비상 사이렌 활성화 시 팀 수정 불가
- 비상 대응 팀의 핵심 역할 변경 시 추가 승인 필요
- 대피 계획과 연동된 팀 구성 변경 시 안전 검토 수행

### 2. 현장 특성 반영
- 현장별 작업 특성에 맞는 팀 구성 유지
- 법적 요구사항 (안전관리자 배치 등) 준수
- 현장 규모에 따른 적정 팀 크기 관리

### 3. 데이터 일관성
- 출입 관리 시스템과의 팀 정보 동기화
- 작업 일지 및 보고서의 팀 정보 업데이트
- 외부 시스템 (관공서 신고) 연동 데이터 갱신

## 관련 API
- [POST /v1/teams/tong-place-team](./POST-teams-tong-place-team.md) - 현장 팀 생성
- [GET /v1/teams/search-tong-place-team](./GET-teams-search-tong-place-team.md) - 현장 팀 검색
- [PATCH /v1/teams/contractor-team](./PATCH-teams-contractor-team.md) - 시공사 팀 수정
- [PATCH /v1/teams/partner-company-team](./PATCH-teams-partner-company-team.md) - 협력사 팀 수정

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성
- **2024-08-27**: 비상 상황 처리 로직 및 현장 특화 기능 추가

---
*이 문서는 HyeonJangTong API v1.0 기준으로 작성되었습니다.*