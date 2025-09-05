# GET /v1/partner-companies/search-tong-place/:partnerCompanyUUID

## 개요
협력업체에 소속된 전체 현장을 조회하는 API입니다. 현장 상태별 필터링, 승인 현장 구분, 시공사 소유자 정보 포함 등 다양한 검색 옵션을 제공합니다. 협력업체의 사업 영역과 참여 현장을 파악하는 데 핵심적인 역할을 합니다.

## 비즈니스 로직
1. **다중 현장 관리**: 하나의 협력업체가 여러 현장에 참여하는 구조 지원
2. **현장 상태 필터링**: 전체/진행중/종료 현장을 구분하여 조회
3. **승인 상태 관리**: 승인된 현장과 대기중인 현장 구분 조회
4. **소유자 정보 제공**: 각 현장의 시공사 소유자 정보 포함
5. **권한 기반 접근**: 협력업체 관계자만 해당 정보 조회 가능

## 데이터 플로우
```
GET /v1/partner-companies/search-tong-place/:partnerCompanyUUID
 ↓
PartnerCompaniesController.searchPartnerCompanyTongPlace()
 ├─ 1. JWT 토큰 검증 및 권한 확인
 ├─ 2. PartnerCompany 정보 조회
 ├─ 3. TongPlace 목록 검색 (필터 적용)
 ├─ 4. 각 현장의 소유자 권한 정보 조회
 ├─ 5. 응답 데이터 구성 및 민감정보 제거
 └─ 6. 최종 응답 반환
```

## Request

### Method & Path
- **Method**: `GET`
- **Path**: `/v1/partner-companies/search-tong-place/{partnerCompanyUUID}`
- **Authentication**: Bearer Token (JWT User Guard + Role Guard)

### Headers
```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Path Parameters
```typescript
{
  "partnerCompanyUUID": string  // 필수: 협력업체 UUID (UUID v4 형식)
}
```

### Query Parameters
```typescript
{
  "state"?: string | string[],     // 선택적: 현장 상태 필터
  "allowState"?: "ALL",            // 선택적: 승인 상태 (ALL=모든 승인 현장)
  "keyword"?: string,              // 선택적: 검색 키워드 (현장명 검색)
  "page"?: number,                 // 선택적: 페이지 번호 (기본값: 1)
  "count"?: number                 // 선택적: 페이지당 결과 수 (기본값: 10)
}
```

### Query Parameters Details
```yaml
state 옵션:
  - "ACTIVE": 진행중인 현장
  - "COMPLETED": 완료된 현장
  - "SUSPENDED": 중단된 현장
  - "PLANNING": 계획 단계 현장
  - Array 형태로 복수 상태 동시 조회 가능

allowState 옵션:
  - "ALL": 모든 승인된 현장 조회
  - 미지정 시: 승인 여부 관계없이 모든 현장

페이징 옵션:
  - page: 1부터 시작하는 페이지 번호
  - count: 1~100 범위의 결과 수
```

## Request Examples

### 기본 조회
```bash
curl -X GET "/v1/partner-companies/search-tong-place/770e0600-g41d-63f6-c938-668877660000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 진행중인 현장만 조회
```bash
curl -X GET "/v1/partner-companies/search-tong-place/770e0600-g41d-63f6-c938-668877660000?state=ACTIVE" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 복수 상태 + 페이징
```bash
curl -X GET "/v1/partner-companies/search-tong-place/770e0600-g41d-63f6-c938-668877660000?state=ACTIVE&state=COMPLETED&page=1&count=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 승인된 현장만 조회
```bash
curl -X GET "/v1/partner-companies/search-tong-place/770e0600-g41d-63f6-c938-668877660000?allowState=ALL" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Response

### Success (200 OK) - 현장 정보 있음
```json
{
  "partnerCompany": {
    "uuid": "770e0600-g41d-63f6-c938-668877660000",
    "name": "대한협력업체",
    "businessRegisterNumber": "2234567890",
    "address": "서울특별시 강남구 역삼로 123",
    "logoImg": "https://s3-bucket.amazonaws.com/partners/770e0600-logo.png"
  },
  "tongPlace": [
    {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "name": "서울 강남 오피스텔 신축 공사",
      "address": "서울특별시 강남구 테헤란로 152",
      "state": "ACTIVE",
      "startDate": "2025-01-15",
      "expectedEndDate": "2025-12-31",
      "owner": {
        "name": "김현장",
        "phone": "010-1234-5678",
        "jobTitle": "현장소장"
      },
      "contractorInfo": {
        "uuid": "660f9500-f30c-52e5-b827-557766550000",
        "name": "대한건설"
      }
    },
    {
      "uuid": "661e9511-g52f-74h8-e049-889977770000", 
      "name": "부산 해운대 아파트 리모델링",
      "address": "부산광역시 해운대구 해운대로 123",
      "state": "COMPLETED",
      "startDate": "2024-06-01",
      "endDate": "2025-02-28",
      "owner": {
        "name": "이관리",
        "phone": "010-9876-5432",
        "jobTitle": "공사부장"
      },
      "contractorInfo": {
        "uuid": "660f9500-f30c-52e5-b827-557766550000",
        "name": "대한건설"
      }
    }
  ],
  "count": 2,
  "pagination": {
    "currentPage": 1,
    "totalItems": 2,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### Success (200 OK) - 현장 정보 없음
```json
{
  "partnerCompany": {
    "uuid": "770e0600-g41d-63f6-c938-668877660000",
    "name": "대한협력업체",
    "businessRegisterNumber": "2234567890",
    "address": "서울특별시 강남구 역삼로 123"
  },
  "tongPlace": [],
  "count": 0
}
```

### Error Cases

#### 400 Bad Request - 잘못된 UUID 형식
```json
{
  "error": "Bad Request",
  "message": "Invalid UUID format for partnerCompanyUUID",
  "statusCode": 400,
  "details": {
    "field": "partnerCompanyUUID",
    "value": "invalid-uuid"
  }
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

#### 403 Forbidden - 권한 없음
```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions to access partner company information",
  "statusCode": 403,
  "details": {
    "requiredRole": ["OWNER", "CO_OWNER", "MANAGER"],
    "userRole": "VIEWER"
  }
}
```

#### 404 Not Found - 협력업체 미존재
```json
{
  "error": "Not Found",
  "message": "Partner company not found",
  "statusCode": 404,
  "details": {
    "partnerCompanyUUID": "770e0600-g41d-63f6-c938-668877660000"
  }
}
```

#### 408 Request Timeout
```json
{
  "error": "Request Timeout",
  "message": "Request timeout during tong place search",
  "statusCode": 408
}
```

#### 410 Gone - 삭제된 협력업체
```json
{
  "error": "Gone", 
  "message": "Partner company has been deleted",
  "statusCode": 410
}
```

#### 429 Too Many Requests
```json
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded. Please try again later",
  "statusCode": 429,
  "retryAfter": 60
}
```

#### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "Failed to retrieve tong place information", 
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
- **Primary Read Operations**:
  - `partner_companies`: `SELECT` (협력업체 기본 정보)
  - `partner_company_join_to_tong_place`: `SELECT` (협력업체-현장 연결)
  - `tong_places`: `SELECT WITH JOIN` (현장 정보 및 상태)
  - `tong_place_permissions`: `SELECT` (현장 소유자 권한)
  - `users`: `SELECT` (소유자 프로필 정보)
  - `contractors`: `SELECT` (시공사 정보)

### Query Performance
- **Index Requirements**:
  - `partner_companies(uuid)`: PRIMARY KEY
  - `partner_company_join_to_tong_place(partner_company_uuid, tong_place_uuid)`: COMPOSITE INDEX
  - `tong_places(state, created_at)`: PERFORMANCE INDEX
  - `tong_place_permissions(tong_place_uuid, role)`: COMPOSITE INDEX

## Authorization

### Role-Based Access Control
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
```

### Permission Requirements
- **Required Roles**: OWNER, CO_OWNER, MANAGER (PartnerCompany 기준)
- **Access Level**: 협력업체 관계자만 해당 협력업체의 현장 정보 조회 가능
- **Data Filtering**: 권한이 없는 현장은 응답에서 자동 제외

## Response Data Processing

### Owner Information Enrichment
```typescript
// 각 현장의 소유자 정보 조회 및 추가
const ownerPermission = await Promise.all(
  Array.from({ length: tongPlace.length }, (k, v) => {
    return this.tongPlacePermissionsService.findOneTongPlaceOwnerPermission(
      { tongPlaceUUID: tongPlace[v].uuid }
    );
  })
);

// 소유자 정보를 현장 데이터에 병합
const tongPlaceWithInfo = tongPlace.map((item, idx) => {
  const tongPlace = instanceToPlain(item, { excludePrefixes: ['__'] });
  const tongPlaceAddedOwnerInfo = Object.assign(tongPlace, 
    ownerPermission[idx] ? {
      owner: {
        name: (ownerPermission[idx].user as User).profile.name,
        phone: (ownerPermission[idx].user as User).profile.phone,
        jobTitle: ownerPermission[idx].jobTitle
      }
    } : { owner: null }
  );
  return tongPlaceAddedOwnerInfo;
});
```

## 사용 사례

### 협력업체 대시보드
```javascript
const getPartnerCompanyProjects = async (partnerCompanyUUID) => {
  // 진행중인 현장 조회
  const activeProjects = await fetch(`/v1/partner-companies/search-tong-place/${partnerCompanyUUID}?state=ACTIVE`);
  
  // 완료된 현장 조회  
  const completedProjects = await fetch(`/v1/partner-companies/search-tong-place/${partnerCompanyUUID}?state=COMPLETED`);
  
  return {
    active: await activeProjects.json(),
    completed: await completedProjects.json()
  };
};
```

### 현장별 성과 분석
```javascript
const analyzePartnerPerformance = async (partnerCompanyUUID) => {
  const response = await fetch(`/v1/partner-companies/search-tong-place/${partnerCompanyUUID}?allowState=ALL`, {
    headers: {
      'Authorization': `Bearer ${userToken}`
    }
  });
  
  const data = await response.json();
  
  return {
    totalProjects: data.count,
    activeProjects: data.tongPlace.filter(tp => tp.state === 'ACTIVE').length,
    completedProjects: data.tongPlace.filter(tp => tp.state === 'COMPLETED').length,
    projectLocations: data.tongPlace.map(tp => ({
      name: tp.name,
      address: tp.address,
      owner: tp.owner
    }))
  };
};
```

### 페이징 처리
```javascript
const getAllPartnerProjects = async (partnerCompanyUUID) => {
  let allProjects = [];
  let page = 1;
  const pageSize = 20;
  let hasMore = true;
  
  while (hasMore) {
    const response = await fetch(
      `/v1/partner-companies/search-tong-place/${partnerCompanyUUID}?page=${page}&count=${pageSize}`,
      { headers: { 'Authorization': `Bearer ${userToken}` }}
    );
    
    const data = await response.json();
    allProjects.push(...data.tongPlace);
    
    hasMore = data.tongPlace.length === pageSize;
    page++;
  }
  
  return allProjects;
};
```

## 특별 고려사항

### 데이터 보안 및 필터링
- **민감정보 제거**: `partnerCompanyJoinToTongPlaceList` 자동 제거
- **접두어 필터링**: 내부 속성(`__` 접두어) 응답에서 제외
- **권한 기반 필터링**: 접근 권한이 없는 현장 자동 제외

### 성능 최적화
- **병렬 처리**: 소유자 정보 조회 시 Promise.all 사용
- **지연 로딩**: 필요한 관계 데이터만 조회
- **인덱스 활용**: 현장 상태 및 협력업체 연결 인덱스 활용

### 에러 핸들링
- **빈 결과 처리**: 현장이 없는 경우도 정상 응답으로 처리
- **부분 실패 처리**: 소유자 정보 조회 실패 시 null 처리
- **트랜잭션 관리**: 읽기 전용 작업으로 트랜잭션 최적화

### 비즈니스 규칙
- **현장 상태 검증**: 요청된 상태 값이 유효한지 검증
- **페이징 제한**: 한 번에 최대 100개 결과만 반환
- **권한 상속**: 협력업체의 상위 권한자는 하위 권한자 정보도 조회 가능

---
**관련 API**: 
- `POST /v1/partner-companies/` - 협력업체 생성
- `GET /v1/partner-companies/infos` - 협력업체 기본 정보 조회
- `PATCH /v1/partner-companies/update-infos` - 협력업체 정보 수정

**업데이트**: 2025-08-28