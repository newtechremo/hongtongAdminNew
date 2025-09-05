# GET /v1/partner-companies/search-tong-place/:partnerCompanyUUID

## Overview
Retrieves all TongPlaces (construction sites) associated with a specific partner company. The endpoint supports filtering by construction site state and approval status, providing comprehensive information about each site including owner details.

## Endpoint Information
- **Method**: GET
- **URL**: `/v1/partner-companies/search-tong-place/:partnerCompanyUUID`
- **Controller**: `PartnerCompaniesController.searchPartnerCompanyTongPlace`
- **Authentication**: Required (Bearer Token)

## Authentication & Authorization
- **Guard**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Permission**: Role-based access control
- **Bearer Token**: Required in Authorization header

### Role Requirements
- **PartnerCompany**: OWNER, CO_OWNER, MANAGER (hierarchy strength: 0)

## Request Specification

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `partnerCompanyUUID` | string | Yes | Partner company UUID | Valid UUID v4 |

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `keyword` | string | No | Search keyword for filtering TongPlaces | 0-1000 characters |
| `allowState` | string | No | Approval state filter | One of: REQUESTED, ALLOWED, DISALLOWED, ALL |
| `state` | string\|string[] | No | Construction state filter | One or more of: NOT_STARTED, IN_OPERATION, COMPLETED, STOPPED, ALL |
| `sortingKey` | string | No | Sorting field | One of: createdAt, name, allowState |
| `sortDirection` | string | No | Sort direction | ASC or DESC |
| `page` | number | No | Page number for pagination | Positive integer |
| `count` | number | No | Items per page | Positive integer |
| `withCount` | boolean | No | Include total count in response | Boolean |

### Query Parameter Details

#### allowState Values
- `REQUESTED`: Pending approval TongPlaces
- `ALLOWED`: Approved TongPlaces
- `DISALLOWED`: Rejected TongPlaces
- `ALL`: All TongPlaces regardless of approval state

#### state Values
- `NOT_STARTED`: Construction has not started (no start/end dates set)
- `IN_OPERATION`: Construction is ongoing (between start and end dates)
- `COMPLETED`: Construction is finished (past end date)
- `STOPPED`: Construction was halted
- `ALL`: All construction states

#### Sorting Options
- `createdAt`: Sort by creation date
- `name`: Sort alphabetically by TongPlace name
- `allowState`: Sort by approval status (REQUESTED → ALLOWED → DISALLOWED)

### Example Requests
```
GET /v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000
GET /v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000?state=IN_OPERATION
GET /v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000?allowState=ALLOWED&keyword=건설현장
GET /v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000?state=IN_OPERATION,COMPLETED&page=1&count=10
```

## Response Specification

### Success Response (200 OK)
```json
{
  "partnerCompany": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "name": "ABC 협력사",
    "address": "서울시 강남구 테헤란로 123",
    "businessRegisterNumber": "1234567890",
    "email": "info@abc-partner.com",
    "phone": "01012345678",
    "logoImg": "https://public-bucket.s3.amazonaws.com/partner-company/logo.jpg",
    "ownerUUID": "user-uuid-here",
    "createdAt": "2024-01-15T09:30:00Z",
    "updatedAt": "2024-01-15T09:30:00Z"
  },
  "tongPlace": [
    {
      "uuid": "tong-place-uuid-1",
      "name": "강남 빌딩 건설 현장",
      "address": "서울시 강남구 역삼동 123-45",
      "state": "IN_OPERATION",
      "allowState": "ALLOWED",
      "constructionStartDate": "2024-01-01T00:00:00Z",
      "constructionEndDate": "2024-12-31T23:59:59Z",
      "description": "신축 오피스 빌딩 건설",
      "owner": {
        "name": "김현장",
        "phone": "01098765432",
        "jobTitle": "현장소장"
      },
      "createdAt": "2024-01-10T09:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    },
    {
      "uuid": "tong-place-uuid-2", 
      "name": "서초 아파트 건설 현장",
      "address": "서울시 서초구 서초동 567-89",
      "state": "COMPLETED",
      "allowState": "ALLOWED",
      "constructionStartDate": "2023-06-01T00:00:00Z",
      "constructionEndDate": "2023-12-31T23:59:59Z",
      "description": "고급 주거용 아파트 건설",
      "owner": {
        "name": "이관리",
        "phone": "01087654321",
        "jobTitle": "프로젝트 매니저"
      },
      "createdAt": "2023-05-20T14:20:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "count": 2
}
```

### Response Fields

#### partnerCompany Object
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Partner company unique identifier |
| `name` | string | Partner company name |
| `address` | string | Company address |
| `businessRegisterNumber` | string | Business registration number |
| `email` | string | Company email |
| `phone` | string | Company phone |
| `logoImg` | string | Company logo URL |
| `ownerUUID` | string | Owner user UUID |
| `createdAt` | string | Creation timestamp |
| `updatedAt` | string | Last update timestamp |

#### tongPlace Array Objects
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | TongPlace unique identifier |
| `name` | string | Construction site name |
| `address` | string | Site address |
| `state` | string | Construction state |
| `allowState` | string | Approval status |
| `constructionStartDate` | string | Construction start date |
| `constructionEndDate` | string | Construction end date |
| `description` | string | Site description |
| `owner` | object | Site owner information |
| `owner.name` | string | Owner name |
| `owner.phone` | string | Owner phone |
| `owner.jobTitle` | string | Owner job title |
| `createdAt` | string | Site creation timestamp |
| `updatedAt` | string | Site last update timestamp |

#### Root Level
| Field | Type | Description |
|-------|------|-------------|
| `count` | number | Total number of TongPlaces found |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다.",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 요청입니다.",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "접근 권한이 없습니다.",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "해당 리소스를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "요청 시간이 초과되었습니다.",
  "error": "Request Timeout"
}
```

#### 410 Gone
```json
{
  "statusCode": 410,
  "message": "중복된 리소스입니다.",
  "error": "Gone"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "너무 많은 요청입니다.",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류입니다.",
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

## Example Usage

### cURL Example
```bash
# Get all TongPlaces for a partner company
curl -X GET "https://api.example.com/v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Filter by construction state
curl -X GET "https://api.example.com/v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000?state=IN_OPERATION" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Search with keyword and pagination
curl -X GET "https://api.example.com/v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000?keyword=아파트&page=1&count=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Multiple states with sorting
curl -X GET "https://api.example.com/v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000?state=IN_OPERATION,COMPLETED&sortingKey=name&sortDirection=ASC" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### JavaScript Example
```javascript
// Basic fetch
const response = await fetch('/v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  }
});

const result = await response.json();

// With query parameters
const params = new URLSearchParams({
  state: 'IN_OPERATION',
  allowState: 'ALLOWED',
  keyword: '건설',
  page: '1',
  count: '10',
  sortingKey: 'createdAt',
  sortDirection: 'DESC'
});

const responseFiltered = await fetch(`/v1/partner-companies/search-tong-place/550e8400-e29b-41d4-a716-446655440000?${params}`, {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  }
});

const filteredResult = await responseFiltered.json();
```

### TypeScript Interface
```typescript
interface TongPlaceOwner {
  name: string;
  phone: string;
  jobTitle: string;
}

interface TongPlaceInfo {
  uuid: string;
  name: string;
  address: string;
  state: 'NOT_STARTED' | 'IN_OPERATION' | 'COMPLETED' | 'STOPPED';
  allowState: 'REQUESTED' | 'ALLOWED' | 'DISALLOWED';
  constructionStartDate?: string;
  constructionEndDate?: string;
  description?: string;
  owner?: TongPlaceOwner;
  createdAt: string;
  updatedAt: string;
}

interface PartnerCompanyInfo {
  uuid: string;
  name: string;
  address?: string;
  businessRegisterNumber: string;
  email?: string;
  phone?: string;
  logoImg?: string;
  ownerUUID: string;
  createdAt: string;
  updatedAt: string;
}

interface SearchPartnerCompanyTongPlaceResponse {
  partnerCompany: PartnerCompanyInfo;
  tongPlace: TongPlaceInfo[];
  count: number;
}
```

## Implementation Details

### Data Retrieval Process
1. Validates partner company existence and user permissions
2. Retrieves TongPlaces with owner information in parallel
3. Processes state filtering (supports array of states)
4. Applies keyword search across relevant fields
5. Sorts results according to specified criteria
6. Returns enriched data with owner details

### Owner Information Enrichment
- Fetches TongPlace owner permission for each site
- Includes owner's name, phone, and job title
- Gracefully handles cases where owner information is unavailable

### Performance Optimizations
- Uses Promise.all for parallel owner data retrieval
- Implements efficient database queries with proper indexing
- Supports pagination to handle large result sets
- Excludes unnecessary relations from responses

### State Handling
- Supports single or multiple state filtering
- Automatically converts single state to array format
- Handles 'ALL' state to bypass filtering
- Maintains backward compatibility

## Business Rules

### Access Control
1. **Partner Company Users**: Can only view TongPlaces associated with their own company
2. **Role Requirements**: OWNER, CO_OWNER, or MANAGER roles required
3. **Data Privacy**: Only shows TongPlaces the partner company has joined

### Construction State Logic
- `NOT_STARTED`: No construction dates set
- `IN_OPERATION`: Current date between start and end dates
- `COMPLETED`: Current date past end date
- `STOPPED`: Manually marked as stopped

### Approval State Logic
- `REQUESTED`: Partner company requested to join but not yet approved
- `ALLOWED`: Partner company approved to work on site
- `DISALLOWED`: Partner company access denied

### Data Filtering
- Keyword search applies to TongPlace name and address
- State filtering supports multiple simultaneous states
- Approval state filtering helps manage partnership status
- Pagination supports large datasets

## Related APIs
- [POST /v1/partner-companies/](./POST-partner-companies.md) - Create new partner company
- [GET /v1/partner-companies/infos](./GET-partner-companies-infos.md) - Retrieve partner company information
- [PATCH /v1/partner-companies/update-infos](./PATCH-partner-companies-update-infos.md) - Update partner company information

## Notes
- The endpoint returns both active and completed TongPlaces by default
- Owner information is fetched separately and may be null for some TongPlaces
- State arrays are automatically converted from single values for convenience
- The count field represents the total number of TongPlaces found, not the paginated result count
- Soft-deleted TongPlaces are excluded from results