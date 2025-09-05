# Mobile App Construction Site Search

**Endpoint:** `GET /create-tong-places-transaction/app/search`

**Description:** Provides construction site search functionality optimized for mobile applications, enabling users to discover and filter construction projects, TongPlace transactions, and project opportunities through an intuitive mobile interface.

## Business Context

This endpoint serves as the primary search interface for mobile users seeking construction site opportunities, project information, and TongPlace transactions. It supports the mobile-first approach to construction site discovery and project engagement in the Korean construction market.

**Korean Market Context:**
- Optimized for Korean construction site naming conventions and search patterns
- Supports Korean address-based location search and regional filtering
- Integrates with Korean construction industry project classification systems
- Enables discovery of construction opportunities in local Korean markets

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT User Token (`JWTUserGuard`)
- **Scope:** Any authenticated user can search for available construction sites
- **Rate Limiting:** Standard throttling to prevent search abuse

**Required Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

## Request Specification

### HTTP Method
```http
GET /create-tong-places-transaction/app/search
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | number | No | Page number for pagination (default: 1) |
| `limit` | number | No | Number of results per page (default: 10, max: 100) |
| `contractorUUID` | string | No | Filter by specific contractor UUID |
| `isAdmin` | boolean | No | Admin access flag (should be false for mobile app) |
| `state` | string[] | No | Filter by TongPlace permission states |

### Request Example
```http
GET /create-tong-places-transaction/app/search?page=1&limit=20&state=APPROVED&state=ACTIVE
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Query Parameter Details

**Pagination Parameters:**
- `page`: Page number starting from 1
- `limit`: Results per page (1-100, default: 10)

**Filter Parameters:**
- `contractorUUID`: Filter results by specific contractor
- `state`: Array of permission states (APPROVED, ACTIVE, PENDING, etc.)
- `isAdmin`: Should always be false or omitted for mobile app usage

## Response Specification

### Success Response (200 OK)

```json
{
  "data": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlace": {
        "uuid": "tong-place-uuid-123",
        "name": "서울 강남 아파트 건설현장",
        "address": "서울시 강남구 테헤란로 123",
        "latitude": 37.5665,
        "longitude": 126.9780,
        "constructionType": "아파트",
        "startDate": "2024-01-01",
        "endDate": "2024-12-31",
        "status": "ACTIVE"
      },
      "contractor": {
        "uuid": "contractor-uuid-456",
        "name": "대한건설 주식회사",
        "businessRegisterNumber": "123-45-67890",
        "logoImg": "https://hongtong.s3.amazonaws.com/logos/contractor.png"
      },
      "requesterInfo": {
        "type": "CONTRACTOR",
        "name": "김철수",
        "phone": "010-1234-5678"
      },
      "state": "APPROVED",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T12:00:00.000Z",
      "description": "강남구 대형 아파트 건설 프로젝트",
      "expectedWorkers": 50,
      "projectBudget": 5000000000,
      "requirements": [
        "건설업 면허 필수",
        "안전교육 이수 필수",
        "경력 3년 이상"
      ]
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 25,
    "totalItems": 245,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  },
  "filters": {
    "activeStates": ["APPROVED", "ACTIVE"],
    "totalActiveProjects": 245,
    "availableContractors": 89,
    "regions": [
      {
        "region": "서울시",
        "count": 67
      },
      {
        "region": "부산시", 
        "count": 34
      }
    ]
  }
}
```

### Response Schema

```typescript
interface MobileAppSearchResponse {
  data: CreateTongPlaceTransaction[];
  pagination: PaginationInfo;
  filters: SearchFilterInfo;
}

interface CreateTongPlaceTransaction {
  uuid: string;
  tongPlace: {
    uuid: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    constructionType: string;
    startDate: string;
    endDate: string;
    status: string;
  };
  contractor: {
    uuid: string;
    name: string;
    businessRegisterNumber: string;
    logoImg: string;
  };
  requesterInfo: {
    type: string;
    name: string;
    phone: string;
  };
  state: string;
  createdAt: string;
  updatedAt: string;
  description: string;
  expectedWorkers: number;
  projectBudget: number;
  requirements: string[];
}

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface SearchFilterInfo {
  activeStates: string[];
  totalActiveProjects: number;
  availableContractors: number;
  regions: {
    region: string;
    count: number;
  }[];
}
```

### Error Responses

#### 400 Bad Request - Invalid Parameters
```json
{
  "statusCode": 400,
  "message": "Bad Request Invalid pagination parameters",
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid JWT
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Access Denied
```json
{
  "statusCode": 403,
  "message": "Forbidden Insufficient permissions for mobile search",
  "error": "Forbidden"
}
```

#### 503 Service Unavailable - System Maintenance
```json
{
  "statusCode": 503,
  "message": "Search service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

1. **Authentication & Authorization**
   - Validates JWT token authenticity and expiration
   - Verifies user has basic access permissions
   - Checks system health status before processing search

2. **Search Parameter Processing**
   - Processes pagination parameters (page, limit)
   - Handles state filtering (converts single state to array if needed)
   - Validates contractor UUID if provided
   - Sets mobile app defaults (isAdmin = false)

3. **Search Query Execution**
   - Executes transactional search query for data consistency
   - Applies filtering based on provided parameters
   - Implements pagination for mobile performance
   - Sorts results by relevance and recency

4. **Result Enhancement**
   - Enriches TongPlace data with location and project details
   - Adds contractor information with branding
   - Includes project requirements and worker expectations
   - Calculates regional distribution for filter suggestions

5. **Mobile-Optimized Response**
   - Formats data for mobile UI consumption
   - Includes pagination metadata for infinite scroll
   - Provides filter suggestions for enhanced user experience
   - Optimizes image URLs for mobile bandwidth

## Mobile App Integration

### Android Search Implementation

```kotlin
class ConstructionSiteSearchService {
    suspend fun searchSites(
        page: Int = 1,
        limit: Int = 20,
        states: List<String>? = null,
        contractorUUID: String? = null
    ): MobileAppSearchResponse {
        
        val queryParams = buildMap {
            put("page", page.toString())
            put("limit", limit.toString())
            states?.forEach { state ->
                put("state", state)
            }
            contractorUUID?.let { put("contractorUUID", it) }
        }
        
        return apiService.searchConstructionSites(queryParams)
    }
}

// Usage in Activity/Fragment
searchService.searchSites(
    page = 1,
    limit = 20,
    states = listOf("APPROVED", "ACTIVE")
).collect { result ->
    updateUI(result.data)
    setupPagination(result.pagination)
    updateFilters(result.filters)
}
```

### iOS Search Implementation

```swift
class ConstructionSiteSearchManager {
    func searchSites(
        page: Int = 1,
        limit: Int = 20,
        states: [String]? = nil,
        contractorUUID: String? = nil,
        completion: @escaping (Result<MobileAppSearchResponse, Error>) -> Void
    ) {
        
        var queryItems = [URLQueryItem]()
        queryItems.append(URLQueryItem(name: "page", value: "\(page)"))
        queryItems.append(URLQueryItem(name: "limit", value: "\(limit)"))
        
        states?.forEach { state in
            queryItems.append(URLQueryItem(name: "state", value: state))
        }
        
        if let contractorUUID = contractorUUID {
            queryItems.append(URLQueryItem(name: "contractorUUID", value: contractorUUID))
        }
        
        // Execute API request
        networkService.performRequest(endpoint: searchEndpoint, queryItems: queryItems, completion: completion)
    }
}
```

## Mobile UX Optimization

### Search Interface Design

```typescript
// Mobile search interface components
interface MobileSearchInterface {
  searchBar: {
    placeholder: "건설현장, 지역, 업체명 검색";
    autoComplete: boolean;
    voiceSearch: boolean;
  };
  
  filterChips: {
    states: ["승인됨", "활성", "모집중"];
    regions: ["서울", "부산", "대구", "인천"];
    constructionTypes: ["아파트", "오피스", "상가", "공장"];
  };
  
  resultCards: {
    imageOptimization: "webp_mobile";
    loadingStrategy: "lazy";
    caching: "aggressive";
  };
  
  pagination: {
    type: "infinite_scroll";
    preload: 3; // preload next 3 pages
    threshold: 0.8; // trigger when 80% scrolled
  };
}
```

### Performance Optimization

- **Image Optimization**: WebP format with mobile-specific compression
- **Lazy Loading**: Results loaded as user scrolls
- **Caching Strategy**: Aggressive caching for frequently accessed searches
- **Network Optimization**: Reduced payload size for mobile networks

## Regional Search Features

### Korean Address Integration

```typescript
// Korean address search functionality
interface KoreanAddressSearch {
  addressLevels: {
    province: "도/시"; // 서울시, 부산시, 경기도
    city: "시/군/구"; // 강남구, 해운대구, 수원시
    district: "동/면"; // 역삼동, 우동, 영통동
  };
  
  searchPatterns: {
    fullAddress: "서울시 강남구 역삼동";
    partialAddress: "강남구 역삼";
    landmark: "강남역 인근";
    subway: "2호선 강남역";
  };
}
```

## Performance Considerations

- **Database Indexing**: Optimized indexes for state, location, and contractor searches
- **Query Optimization**: Efficient SQL queries with proper joins and filtering
- **Caching Layer**: Redis caching for frequently searched results
- **Mobile Network**: Compressed responses optimized for Korean mobile networks

## Analytics & Monitoring

- **Search Metrics**: Track popular search terms and filters
- **Performance Monitoring**: Response time and error rate tracking
- **User Behavior**: Mobile search patterns and conversion tracking
- **Regional Analytics**: Construction site discovery patterns by region

---

**Related Endpoints:**
- `GET /create-tong-places-transaction/user/search` - User-specific site search
- `GET /create-tong-places-transaction/contractor/search` - Contractor site search
- `GET /create-tong-places-transaction/back-office/search` - Administrative search

**Mobile App Features:**
- Map-based search visualization
- Offline search result caching
- Push notification for new matching sites
- Favorite sites and search alerts

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Mobile Compatibility:** Android 6.0+, iOS 12.0+