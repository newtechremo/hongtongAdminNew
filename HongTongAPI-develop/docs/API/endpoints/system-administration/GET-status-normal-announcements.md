# GET /v1/status/normal-announcements

## 개요
서버 일반 공지 사항 목록을 조회하는 API입니다. 시스템 점검이나 핫픽스와 관련된 운영 상태가 아닌, 사용자에게 전달해야 하는 일반적인 공지사항들을 페이지네이션을 통해 조회할 수 있습니다.

## 기본 정보
- **URL**: `/v1/status/normal-announcements`
- **Method**: `GET`
- **Authentication**: Required (JWT User Token)
- **Content-Type**: `application/json`

## 요청

### 헤더
```http
Authorization: Bearer {accessToken}
Content-Type: application/json
```

### 쿼리 파라미터
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| page | number | 선택 | 1 | 페이지 번호 (1부터 시작) |
| count | number | 선택 | 5 | 페이지당 항목 수 (최소 5개) |

#### 쿼리 파라미터 예시
```
GET /v1/status/normal-announcements?page=1&count=10
```

## 응답

### 성공 응답 (200 OK)
```json
{
  "statuses": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "authorName": "관리자",
      "title": "새로운 기능 추가 안내",
      "description": "현장통 앱에 새로운 출입 관리 기능이 추가되었습니다. 자세한 내용은 공지사항을 확인해주세요.",
      "isNormalAnnouncement": true,
      "isClosed": false,
      "healthStatus": null,
      "issuedAt": "2024-01-15T09:00:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "parentStatusUUID": null,
      "files": [
        {
          "name": "기능_안내서.pdf",
          "srcURL": "https://s3.amazonaws.com/bucket/status/files/guide.pdf",
          "distURL": "https://s3.amazonaws.com/bucket/status/files/guide.pdf"
        }
      ],
      "createdAt": "2024-01-15T08:30:00.000Z",
      "updatedAt": "2024-01-15T08:30:00.000Z",
      "deletedAt": null
    },
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "authorName": "관리자",
      "title": "설날 연휴 운영 안내",
      "description": "설날 연휴 기간 중 고객 지원 운영 시간이 변경됩니다.",
      "isNormalAnnouncement": true,
      "isClosed": false,
      "healthStatus": null,
      "issuedAt": "2024-02-01T10:00:00.000Z",
      "closedAt": null,
      "estimatedCompletionTime": null,
      "parentStatusUUID": null,
      "files": null,
      "createdAt": "2024-02-01T09:30:00.000Z",
      "updatedAt": "2024-02-01T09:30:00.000Z",
      "deletedAt": null
    }
  ],
  "totalCount": 25
}
```

### 응답 필드 설명

#### StatusBaseResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| uuid | string | 상태 고유 식별자 |
| authorName | string | 공지 작성자 이름 (백오피스 관리자명) |
| title | string \| null | 공지 제목 (선택사항) |
| description | string \| null | 공지 내용 설명 |
| isNormalAnnouncement | boolean | 일반 공지 여부 (항상 true) |
| isClosed | boolean | 공지 완료/종료 여부 |
| healthStatus | null | 시스템 상태 (일반 공지의 경우 항상 null) |
| issuedAt | string \| null | 공지 발행 시간 (ISO 8601) |
| closedAt | string \| null | 공지 종료 시간 (ISO 8601) |
| estimatedCompletionTime | string \| null | 예상 완료 시간 (일반 공지의 경우 보통 null) |
| parentStatusUUID | string \| null | 부모 상태 UUID (일반 공지의 경우 null) |
| files | StatusFileType[] \| null | 첨부파일 목록 |
| createdAt | string | 생성 시간 |
| updatedAt | string | 최종 수정 시간 |
| deletedAt | string \| null | 삭제 시간 (소프트 삭제) |

#### StatusFileType
| 필드 | 타입 | 설명 |
|------|------|------|
| name | string | 파일명 (원본 파일명) |
| srcURL | string | 파일 원본 URL (S3 Public URL) |
| distURL | string | 파일 배포 URL (현재는 srcURL과 동일) |

#### StatusesWithCountResponse
| 필드 | 타입 | 설명 |
|------|------|------|
| statuses | StatusBaseResponse[] | 상태 목록 |
| totalCount | number | 전체 공지 개수 |

## 에러 응답

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다.",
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
  "message": "접근 권한이 없습니다.",
  "error": "Forbidden"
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

### 1. 일반 공지 분류
- `isNormalAnnouncement`가 `true`인 상태만 조회
- 시스템 운영 상태 (점검, 핫픽스)와는 별도로 관리
- 사용자에게 전달해야 하는 정보성 공지사항 포함

### 2. 페이지네이션
- 기본 페이지 크기: 5개 항목
- 최소 페이지 크기: 5개 (요청한 count가 5 미만이면 5로 설정)
- 페이지 번호는 1부터 시작

### 3. 정렬 순서
- 최신 공지가 먼저 표시되도록 정렬
- `issuedAt` 또는 `createdAt` 기준 내림차순

## 기술적 세부사항

### 인증 및 권한
- **Guard**: `JWTUserGuard`
- **권한 수준**: 일반 사용자 이상
- **토큰 유형**: User Access Token

### 데이터베이스 쿼리 특성
- **테이블**: `Status`
- **필터 조건**: `isNormalAnnouncement = true AND deletedAt IS NULL`
- **인덱스**: `issuedAt`, `createdAt` 컬럼에 인덱스 존재
- **소프트 삭제**: TypeORM Paranoid Entity 사용

### 파일 처리
- S3 Public Bucket 사용
- 파일 URL은 공개 접근 가능
- 파일명은 UTF-8 인코딩 처리

## 사용 예시

### JavaScript/TypeScript
```typescript
interface GetNormalAnnouncementsParams {
  page?: number;
  count?: number;
}

interface StatusResponse {
  statuses: StatusBaseResponse[];
  totalCount: number;
}

async function getNormalAnnouncements(
  token: string, 
  params: GetNormalAnnouncementsParams = {}
): Promise<StatusResponse> {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.count) queryParams.append('count', params.count.toString());
  
  const url = `/v1/status/normal-announcements?${queryParams.toString()}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

// 사용 예시
const announcements = await getNormalAnnouncements(userToken, {
  page: 1,
  count: 10
});

console.log(`총 ${announcements.totalCount}개의 공지사항 중 ${announcements.statuses.length}개 조회`);
announcements.statuses.forEach(status => {
  console.log(`${status.title}: ${status.description}`);
});
```

### cURL
```bash
# 기본 조회 (첫 페이지, 5개 항목)
curl -X GET \
  "https://api.hyeonjangtong.com/v1/status/normal-announcements" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"

# 페이지네이션 적용 조회
curl -X GET \
  "https://api.hyeonjangtong.com/v1/status/normal-announcements?page=2&count=15" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"
```

## 성능 고려사항

### 응답 시간 최적화
- 데이터베이스 인덱스 활용으로 빠른 조회
- 페이지네이션을 통한 응답 크기 제한
- 파일 URL은 미리 생성된 Public URL 사용

### 캐싱 전략
- Redis 캐싱 가능 (변경 빈도가 낮은 공지사항 특성상)
- 캐시 TTL: 5-10분 권장
- 새 공지 작성 시 캐시 무효화 필요

### 모니터링 지표
- API 응답 시간
- 페이지별 조회 패턴
- 첨부파일 다운로드 빈도

## 관련 API
- [POST /v1/status](./POST-status-create-comprehensive.md) - 공지 생성
- [PATCH /v1/status](./PATCH-status-comprehensive.md) - 공지 수정  
- [DELETE /v1/status](./DELETE-status-comprehensive.md) - 공지 삭제
- [GET /v1/status](./GET-status-system-list.md) - 시스템 상태 조회

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성
- **2024-08-27**: 페이지네이션 로직 및 파일 첨부 기능 명세 추가

---
*이 문서는 HyeonJangTong API v1.0 기준으로 작성되었습니다.*