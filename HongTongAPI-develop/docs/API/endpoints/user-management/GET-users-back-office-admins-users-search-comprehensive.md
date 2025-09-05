# GET /users/back-office/admins/users/search

## 개요
백오피스 관리자가 시스템에 등록된 사용자들을 키워드로 검색하는 API입니다. 사용자의 이름, 전화번호, 기타 프로필 정보를 기반으로 검색하며, 페이지네이션을 지원합니다. 관리자의 사용자 관리 업무에서 핵심적으로 사용되는 기능입니다.

## 기본 정보
- **HTTP Method**: GET
- **Endpoint**: `/v1/users/back-office/admins/users/search`
- **Content-Type**: `application/json`
- **인증**: 필요 (JWT Back Office Admin Guard)
- **권한**: 백오피스 관리자

## Query Parameters

### keyword (optional)
- **Type**: `string`
- **Required**: `false`
- **Max Length**: 1000
- **Description**: 검색에 사용할 키워드. 사용자 이름, 전화번호, 이메일 등을 대상으로 검색
- **Example**: `"김철수"`, `"010"`, `"@gmail.com"`

### page (optional)
- **Type**: `number`
- **Required**: `false`
- **Default**: `1`
- **Minimum**: `1`
- **Description**: 조회할 페이지 번호
- **Example**: `1`, `2`, `3`

### count (optional)
- **Type**: `number`
- **Required**: `false`
- **Default**: `10`
- **Minimum**: `1`
- **Maximum**: `100`
- **Description**: 페이지당 조회할 사용자 수
- **Example**: `10`, `20`, `50`

## Request Headers

```
Authorization: Bearer {accessToken}
```

## Request Examples

### 키워드 없이 전체 사용자 조회 (페이지네이션)

```http
GET /v1/users/back-office/admins/users/search?page=1&count=20
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 이름으로 사용자 검색

```http
GET /v1/users/back-office/admins/users/search?keyword=김철수&page=1&count=10
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 전화번호로 사용자 검색

```http
GET /v1/users/back-office/admins/users/search?keyword=010&page=1&count=15
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### JavaScript Example

```javascript
const searchUsers = async (searchParams = {}) => {
  const { keyword, page = 1, count = 10 } = searchParams;
  
  const queryParams = new URLSearchParams({
    page: page.toString(),
    count: count.toString()
  });
  
  if (keyword) {
    queryParams.append('keyword', keyword);
  }

  try {
    const response = await fetch(`/v1/users/back-office/admins/users/search?${queryParams}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('User search failed:', error);
    throw error;
  }
};

// 사용 예시
const users = await searchUsers({
  keyword: "김",
  page: 1,
  count: 20
});
```

### React Hook Example

```javascript
const useUserSearch = () => {
  const [users, setUsers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const searchUsers = async (keyword, page = 1, count = 10) => {
    setLoading(true);
    try {
      const result = await searchUsers({ keyword, page, count });
      setUsers(result.userProfiles);
      setTotalCount(result.totalCount);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return { users, totalCount, loading, searchUsers };
};
```

## Response

### Success Response (200 OK)

```typescript
interface UserSearchResponse {
  userProfiles: UserProfile[];
  totalCount: number;
}

interface UserProfile {
  uuid: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  addressDetail?: string;
  birthDay?: string;
  gender?: string;
  nationality?: string;
  state: string;
  userType: string;
  createdAt: string;
  updatedAt: string;
  user: {
    uuid: string;
    phone: string;
    locale: string;
    state: string;
    userType: string;
    createdAt: string;
    updatedAt: string;
  };
}
```

### Success Response Example

```json
{
  "userProfiles": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "김철수",
      "phone": "01012345678",
      "email": "kim@example.com",
      "address": "서울특별시 강남구",
      "addressDetail": "테헤란로 123",
      "birthDay": "1985-03-15",
      "gender": "MALE",
      "nationality": "한국",
      "state": "ACTIVE",
      "userType": "CONTRACTOR",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T11:45:00.000Z",
      "user": {
        "uuid": "123e4567-e89b-12d3-a456-426614174000",
        "phone": "01012345678",
        "locale": "ko-KR",
        "state": "ACTIVE",
        "userType": "CONTRACTOR",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T11:45:00.000Z"
      }
    },
    {
      "uuid": "987f6543-e89b-12d3-a456-426614174111",
      "name": "이영희",
      "phone": "01087654321",
      "email": "lee@example.com",
      "address": "서울특별시 서초구",
      "addressDetail": "서초대로 456",
      "birthDay": "1990-07-22",
      "gender": "FEMALE",
      "nationality": "한국",
      "state": "ACTIVE",
      "userType": "PARTNER_COMPANY",
      "createdAt": "2024-01-10T09:15:00.000Z",
      "updatedAt": "2024-01-14T16:20:00.000Z",
      "user": {
        "uuid": "987f6543-e89b-12d3-a456-426614174111",
        "phone": "01087654321",
        "locale": "ko-KR",
        "state": "ACTIVE",
        "userType": "PARTNER_COMPANY",
        "createdAt": "2024-01-10T09:15:00.000Z",
        "updatedAt": "2024-01-14T16:20:00.000Z"
      }
    }
  ],
  "totalCount": 145
}
```

## Error Responses

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": [
    "keyword must be shorter than or equal to 1000 characters",
    "page must be a positive number",
    "count must not be greater than 100"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to search users",
  "error": "Forbidden"
}
```

### 408 Request Timeout

```json
{
  "statusCode": 408,
  "message": "Request timeout. Search took too long",
  "error": "Request Timeout"
}
```

### 409 Conflict

```json
{
  "statusCode": 409,
  "message": "Search service is currently unavailable",
  "error": "Conflict"
}
```

### 429 Too Many Requests

```json
{
  "statusCode": 429,
  "message": "Too many search requests. Please try again later",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable

```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

## Business Logic

### 검색 알고리즘

1. **키워드 매칭**
   - 사용자 이름에서 부분 일치 검색
   - 전화번호에서 부분 일치 검색
   - 이메일 주소에서 부분 일치 검색
   - 주소 정보에서 부분 일치 검색

2. **검색 우선순위**
   - 완전 일치 > 시작 문자 일치 > 부분 일치
   - 이름 일치 > 전화번호 일치 > 기타 필드 일치

3. **필터링 및 정렬**
   - 활성 사용자 우선 표시
   - 최근 가입자 우선 정렬
   - 사용자 타입별 그룹화 옵션

### 페이지네이션 로직

```typescript
const calculatePagination = (page: number, count: number, totalCount: number) => {
  const totalPages = Math.ceil(totalCount / count);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;
  const offset = (page - 1) * count;
  
  return {
    currentPage: page,
    totalPages,
    totalCount,
    hasNextPage,
    hasPrevPage,
    offset,
    limit: count
  };
};
```

### 권한 기반 필터링

관리자별로 조회 가능한 사용자 범위가 다를 수 있습니다:

- **슈퍼 관리자**: 모든 사용자 조회
- **지역 관리자**: 특정 지역 사용자만 조회
- **부서 관리자**: 특정 부서 사용자만 조회

## Usage Scenarios

### 1. 실시간 검색 (Debouncing)

```javascript
const useRealTimeSearch = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Debounce 함수
  const debouncedSearch = useMemo(
    () =>
      debounce(async (keyword) => {
        if (!keyword.trim()) {
          setSearchResults([]);
          return;
        }

        setIsSearching(true);
        try {
          const results = await searchUsers({ keyword, page: 1, count: 10 });
          setSearchResults(results.userProfiles);
        } catch (error) {
          console.error('Search failed:', error);
        } finally {
          setIsSearching(false);
        }
      }, 300),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

  return {
    searchTerm,
    setSearchTerm,
    searchResults,
    isSearching
  };
};
```

### 2. 고급 검색 필터

```javascript
const advancedUserSearch = async (filters) => {
  const searchQueries = [];
  
  // 기본 키워드 검색
  if (filters.keyword) {
    searchQueries.push(filters.keyword);
  }
  
  // 사용자 타입별 검색
  if (filters.userType) {
    searchQueries.push(`type:${filters.userType}`);
  }
  
  // 상태별 검색
  if (filters.state) {
    searchQueries.push(`state:${filters.state}`);
  }
  
  // 가입 날짜 범위 검색
  if (filters.dateRange) {
    searchQueries.push(`date:${filters.dateRange.start}-${filters.dateRange.end}`);
  }
  
  const combinedKeyword = searchQueries.join(' ');
  
  return await searchUsers({
    keyword: combinedKeyword,
    page: filters.page || 1,
    count: filters.count || 20
  });
};
```

### 3. 검색 결과 내보내기

```javascript
const exportSearchResults = async (searchParams) => {
  const allUsers = [];
  let page = 1;
  const count = 100; // 한 번에 많이 가져오기
  
  try {
    while (true) {
      const result = await searchUsers({
        ...searchParams,
        page,
        count
      });
      
      allUsers.push(...result.userProfiles);
      
      if (result.userProfiles.length < count) {
        break; // 마지막 페이지
      }
      
      page++;
    }
    
    // CSV 형태로 내보내기
    const csvData = convertToCSV(allUsers);
    downloadCSV(csvData, 'user_search_results.csv');
    
  } catch (error) {
    console.error('Export failed:', error);
  }
};
```

## Security Considerations

### 데이터 보호

- **개인정보 마스킹**: 민감한 정보는 부분적으로 마스킹
- **접근 로그**: 모든 검색 활동 로깅
- **권한 분리**: 관리자별 접근 권한 차등 적용

### 검색 보안

```javascript
const sanitizeSearchKeyword = (keyword) => {
  // SQL Injection 방지
  const sanitized = keyword
    .replace(/['";\\]/g, '') // 위험한 문자 제거
    .replace(/\s+/g, ' ')    // 다중 공백 정규화
    .trim()                  // 앞뒤 공백 제거
    .substring(0, 1000);     // 길이 제한
    
  return sanitized;
};

const validateSearchPermissions = (adminUser, searchParams) => {
  // 관리자 권한별 검색 범위 제한
  if (adminUser.role === 'REGIONAL_ADMIN') {
    if (!searchParams.keyword.includes(adminUser.region)) {
      throw new ForbiddenException('Regional access only');
    }
  }
};
```

### Rate Limiting

```javascript
// Redis 기반 Rate Limiting
const checkRateLimit = async (adminId) => {
  const key = `search_rate_limit:${adminId}`;
  const current = await redis.incr(key);
  
  if (current === 1) {
    await redis.expire(key, 60); // 1분 윈도우
  }
  
  if (current > 30) { // 분당 30회 제한
    throw new TooManyRequestsException('Search rate limit exceeded');
  }
};
```

## Performance Considerations

### 검색 최적화

1. **인덱스 활용**
   - 이름, 전화번호, 이메일에 대한 복합 인덱스
   - Full-text search 인덱스 활용

2. **쿼리 최적화**
   - 불필요한 JOIN 제거
   - 선택적 필드 로딩
   - 쿼리 결과 캐싱

3. **페이지네이션 최적화**
   - Cursor-based pagination 고려
   - 총 개수 계산 최적화

### 캐싱 전략

```javascript
const getCachedSearchResults = async (searchKey, searchParams) => {
  const cacheKey = `user_search:${searchKey}:${JSON.stringify(searchParams)}`;
  
  // Redis 캐시 확인
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // 캐시 미스 시 DB 조회
  const results = await performUserSearch(searchParams);
  
  // 5분간 캐싱
  await redis.setex(cacheKey, 300, JSON.stringify(results));
  
  return results;
};
```

## Integration Notes

### 검색 분석 및 로깅

```javascript
const logSearchActivity = async (adminId, searchParams, resultCount) => {
  await searchAnalytics.record({
    adminId,
    keyword: searchParams.keyword,
    filters: searchParams,
    resultCount,
    timestamp: new Date().toISOString(),
    ip: request.ip,
    userAgent: request.headers['user-agent']
  });
};
```

### 알림 시스템 연동

관리자가 특정 사용자를 검색했을 때의 알림:

```javascript
const notifyUserAccess = async (adminId, accessedUsers) => {
  // 민감한 사용자 정보 접근 시 알림
  const sensitiveUsers = accessedUsers.filter(user => 
    user.userType === 'VIP' || user.privacyLevel === 'HIGH'
  );
  
  if (sensitiveUsers.length > 0) {
    await sendNotification({
      type: 'SENSITIVE_DATA_ACCESS',
      adminId,
      affectedUsers: sensitiveUsers.map(u => u.uuid),
      timestamp: new Date().toISOString()
    });
  }
};
```

## Related APIs

- `GET /users/back-office/admins/sales-managers/search` - 세일즈 매니저 검색
- `GET /users/back-office/admins/users/search/permissions` - 권한 기반 사용자 검색
- `PATCH /users/back-office/admins/users/permissions` - 사용자 권한 수정
- `GET /users/back-office/admins/users/:userUUID/detail` - 사용자 상세 조회

## Testing

### Unit Test Example

```javascript
describe('GET /users/back-office/admins/users/search', () => {
  it('should return paginated user list', async () => {
    const response = await request(app)
      .get('/v1/users/back-office/admins/users/search')
      .set('Authorization', `Bearer ${adminToken}`)
      .query({ page: 1, count: 10 })
      .expect(200);

    expect(response.body.userProfiles).toBeInstanceOf(Array);
    expect(response.body.totalCount).toBeGreaterThanOrEqual(0);
    expect(response.body.userProfiles.length).toBeLessThanOrEqualTo(10);
  });

  it('should search users by keyword', async () => {
    const response = await request(app)
      .get('/v1/users/back-office/admins/users/search')
      .set('Authorization', `Bearer ${adminToken}`)
      .query({ keyword: '김', page: 1, count: 5 })
      .expect(200);

    // 검색 결과는 키워드를 포함해야 함
    response.body.userProfiles.forEach(user => {
      expect(user.name).toContain('김');
    });
  });

  it('should return 403 for non-admin user', async () => {
    await request(app)
      .get('/v1/users/back-office/admins/users/search')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);
  });
});
```

## Changelog

- **v1.0.0**: 초기 사용자 검색 API 구현
- **v1.1.0**: 키워드 검색 알고리즘 개선
- **v1.2.0**: 페이지네이션 성능 최적화
- **v1.3.0**: 권한 기반 접근 제어 강화
- **v1.4.0**: 검색 캐싱 및 Rate Limiting 추가
- **v1.5.0**: 고급 검색 필터 및 분석 기능 추가