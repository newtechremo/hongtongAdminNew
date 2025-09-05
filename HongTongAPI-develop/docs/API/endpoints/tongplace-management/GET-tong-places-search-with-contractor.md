# GET /v1/tong-places/search-with-contractor - TongPlace Search with Contractor Information

## Overview

Performs comprehensive search across TongPlaces (construction sites) with integrated contractor information. This endpoint provides powerful filtering, sorting, and pagination capabilities for discovering construction sites based on various criteria including name, state, permissions, and business attributes.

**Key Features:**
- Advanced search with keyword matching
- Multi-state filtering with array support
- Permission-based access control filtering
- Flexible sorting options (creation date, name, allow state)
- Integrated contractor information in results
- Paginated response handling
- Construction lifecycle state filtering

**Business Context:**
- Central search interface for construction site discovery
- Project management dashboard functionality
- Contractor relationship exploration
- Site selection for various business operations
- Administrative oversight and reporting

## Technical Specification

**Endpoint:** `GET /v1/tong-places/search-with-contractor`  
**Method:** `GET`  
**Authentication:** Bearer Token (JWTUserGuard)  
**Authorization:** Authenticated users with site access permissions  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `keyword` | string | No | Search keyword (0-1000 characters) |
| `allowState` | string | No | Permission state filter: `REQUESTED`, `ALLOWED`, `DISALLOWED`, `ALL` |
| `state` | string[] | No | Construction states: `NOT_STARTED`, `IN_OPERATION`, `COMPLETED`, `STOPPED`, `ALL` |
| `sortingKey` | string | No | Sort field: `createdAt`, `name`, `allowState` |
| `sortDirection` | string | No | Sort direction: `ASC`, `DESC` |
| `page` | number | No | Page number (default: 1) |
| `limit` | number | No | Items per page (default: 20, max: 100) |

#### Advanced Query Options

**Allow State Values:**
- `REQUESTED` - Sites pending approval
- `ALLOWED` - Approved and accessible sites
- `DISALLOWED` - Blocked or rejected sites
- `ALL` - All sites regardless of permission state

**Construction State Values:**
- `NOT_STARTED` - Construction not yet begun (no start/end dates set)
- `IN_OPERATION` - Active construction (within start/end date range)
- `COMPLETED` - Construction finished (past end date)
- `STOPPED` - Construction halted/suspended
- `ALL` - All construction states

**Sorting Options:**
- `createdAt` - Sort by creation timestamp
- `name` - Sort alphabetically by site name
- `allowState` - Sort by permission state (REQUESTED → ALLOWED → DISALLOWED)

## Response Schema

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Search completed successfully",
  "data": {
    "items": [
      {
        "tongPlace": {
          "uuid": "tongplace-uuid-1",
          "name": "Seoul Tower Construction Project",
          "state": "IN_OPERATION",
          "allowState": "ALLOWED",
          "allowStateSorting": 1,
          "initializationState": "ALL_INITIALIZED",
          "industryClassification": "CONSTRUCTION",
          "placeClassification": "INITIAL_CONTRACTOR",
          "placeImg": "https://s3.amazonaws.com/bucket/tongplace-1.jpg",
          "businessRegisterNumberImg": "https://s3.amazonaws.com/private/business-1.pdf",
          "contractorName": "Seoul Construction Co.",
          "businessRegisterNumber": "1234567890",
          "dunsNumber": "123456789",
          "constructionStartDate": "2024-01-15T00:00:00.000Z",
          "constructionEndDate": "2024-12-31T23:59:59.999Z",
          "address": "Seoul, Gangnam District",
          "addressDetail": "Tower Construction Site",
          "longitude": 127.0276,
          "latitude": 37.4979,
          "tongPlaceNumber": "02-1234-5678",
          "locale": "ko-KR",
          "constructionType": "ARCHITECTURE",
          "constructionAmount": 15000,
          "timeZoneLocale": "Asia/Seoul",
          "useSystemLeave": true,
          "workersCompensationClaimNumber": "WC-2024-001",
          "ownerUUID": "user-uuid-1",
          "version": 3,
          "createdAt": "2024-01-01T00:00:00.000Z",
          "updatedAt": "2024-01-15T10:30:00.000Z"
        },
        "contractor": {
          "uuid": "contractor-uuid-1",
          "name": "Seoul Construction Co.",
          "businessRegisterNumber": "1234567890",
          "allowState": "ALLOWED",
          "allowStateSorting": 1,
          "initializationState": "ALL_INITIALIZED",
          "phoneNumber": "02-1234-5678",
          "locale": "ko-KR",
          "address": "Seoul Business District",
          "addressDetail": "Main Office Building",
          "dunsNumber": "123456789",
          "ownerUUID": "user-uuid-1",
          "version": 2,
          "createdAt": "2024-01-01T00:00:00.000Z",
          "updatedAt": "2024-01-10T14:20:00.000Z"
        },
        "matchedFields": [
          "tongPlace.name",
          "contractor.name"
        ]
      },
      {
        "tongPlace": {
          "uuid": "tongplace-uuid-2",
          "name": "Busan Port Industrial Complex",
          "state": "NOT_STARTED",
          "allowState": "REQUESTED",
          "allowStateSorting": 0,
          "initializationState": "INITIALIZATION_IN_PROGRESS",
          "industryClassification": "CONSTRUCTION",
          "placeClassification": "INITIAL_CONTRACTOR",
          "placeImg": null,
          "businessRegisterNumberImg": null,
          "contractorName": "Maritime Construction Ltd.",
          "businessRegisterNumber": "2345678901",
          "dunsNumber": "234567890",
          "constructionStartDate": null,
          "constructionEndDate": null,
          "address": "Busan, Port District",
          "addressDetail": "Industrial Area 5",
          "longitude": 129.0756,
          "latitude": 35.1796,
          "tongPlaceNumber": "051-9876-5432",
          "locale": "ko-KR",
          "constructionType": "CIVIL_ENGINEERING",
          "constructionAmount": 8000,
          "timeZoneLocale": "Asia/Seoul",
          "useSystemLeave": false,
          "workersCompensationClaimNumber": null,
          "ownerUUID": "user-uuid-2",
          "version": 1,
          "createdAt": "2024-01-10T00:00:00.000Z",
          "updatedAt": "2024-01-10T00:00:00.000Z"
        },
        "contractor": {
          "uuid": "contractor-uuid-2",
          "name": "Maritime Construction Ltd.",
          "businessRegisterNumber": "2345678901",
          "allowState": "REQUESTED",
          "allowStateSorting": 0,
          "initializationState": "INITIALIZATION_IN_PROGRESS",
          "phoneNumber": "051-9876-5432",
          "locale": "ko-KR",
          "address": "Busan Maritime District",
          "addressDetail": "Headquarters Building",
          "dunsNumber": "234567890",
          "ownerUUID": "user-uuid-2",
          "version": 1,
          "createdAt": "2024-01-10T00:00:00.000Z",
          "updatedAt": "2024-01-10T00:00:00.000Z"
        },
        "matchedFields": [
          "tongPlace.address"
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 2,
      "totalPages": 1,
      "hasNext": false,
      "hasPrevious": false
    },
    "searchMetadata": {
      "keyword": "construction",
      "appliedFilters": {
        "allowState": "ALL",
        "state": ["IN_OPERATION", "NOT_STARTED"],
        "sortingKey": "createdAt",
        "sortDirection": "DESC"
      },
      "searchTime": "0.045s",
      "totalMatchingRecords": 2
    }
  }
}
```

### Empty Results Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "No sites found matching search criteria",
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 0,
      "totalPages": 0,
      "hasNext": false,
      "hasPrevious": false
    },
    "searchMetadata": {
      "keyword": "nonexistent",
      "appliedFilters": {},
      "searchTime": "0.012s",
      "totalMatchingRecords": 0
    }
  }
}
```

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": [
    "keyword must be shorter than or equal to 1000 characters",
    "state must be one of: NOT_STARTED, IN_OPERATION, COMPLETED, STOPPED, ALL",
    "sortDirection is required when sortingKey is provided"
  ],
  "error": "Bad Request"
}
```

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired JWT token",
  "error": "Unauthorized"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for search operation",
  "error": "Forbidden"
}
```

**503 Service Unavailable**
```json
{
  "statusCode": 503,
  "message": "Search service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

### 1. Request Validation & Authentication
- JWT token validation and user context extraction
- Query parameter validation and transformation
- Permission-based access control verification
- Health status and emergency siren checks

### 2. Search Query Construction
- **Keyword Processing**: Full-text search across multiple fields
- **State Filtering**: Array-based state filtering with logical OR
- **Permission Filtering**: User-scoped permission state filtering
- **Sorting Logic**: Multi-field sorting with direction control

### 3. Database Query Execution
- **Optimized Joins**: Efficient TongPlace-Contractor relationships
- **Index Usage**: Leverages search and sorting indexes
- **Pagination**: Offset-based pagination with count optimization
- **Field Matching**: Tracks which fields matched search criteria

### 4. Result Processing & Response Assembly
- **Data Transformation**: Entity to DTO conversion
- **Permission Filtering**: Apply user-specific access controls
- **Metadata Generation**: Search performance and filter information
- **Pagination Metadata**: Navigation and count information

## Database Operations

### Primary Search Query Pattern
```sql
-- 1. Build base query with joins
SELECT 
  tp.*,
  c.*,
  tpp.role as userRole,
  tpp.state as permissionState
FROM tong_places tp
LEFT JOIN contractors c ON tp.contractorUUID = c.uuid
JOIN tong_place_permissions tpp ON tp.uuid = tpp.tongPlaceUUID
WHERE tpp.userUUID = ?

-- 2. Apply keyword search
AND (
  tp.name LIKE ? OR
  tp.address LIKE ? OR
  tp.contractorName LIKE ? OR
  c.name LIKE ?
)

-- 3. Apply state filters
AND tp.state IN (?, ?, ?)
AND tpp.state = ? (if allowState specified)

-- 4. Apply sorting and pagination
ORDER BY 
  CASE WHEN ? = 'createdAt' THEN tp.createdAt END DESC,
  CASE WHEN ? = 'name' THEN tp.name END ASC,
  CASE WHEN ? = 'allowState' THEN tpp.allowStateSorting END ASC
LIMIT ? OFFSET ?

-- 5. Get total count for pagination
SELECT COUNT(DISTINCT tp.uuid)
FROM tong_places tp
LEFT JOIN contractors c ON tp.contractorUUID = c.uuid
JOIN tong_place_permissions tpp ON tp.uuid = tpp.tongPlaceUUID
WHERE [same WHERE conditions as above]
```

### Search Optimization Strategies
- **Full-Text Indexing**: Keyword search fields indexed
- **Composite Indexes**: Multi-field sorting optimization
- **Permission Pre-filtering**: Early permission-based filtering
- **Count Query Optimization**: Separate optimized count query

## Search Algorithm

### Keyword Matching Logic
```typescript
// Multi-field keyword search with relevance scoring
const searchFields = [
  'tongPlace.name',           // Weight: 1.0
  'tongPlace.address',        // Weight: 0.8
  'tongPlace.contractorName', // Weight: 0.9
  'contractor.name',          // Weight: 0.9
  'contractor.address'        // Weight: 0.6
];

// Search with partial matching and relevance scoring
const matchingLogic = {
  exact: 'field = keyword',           // Highest priority
  startsWith: 'field LIKE keyword%',  // High priority
  contains: 'field LIKE %keyword%',   // Medium priority
  fuzzy: 'SOUNDEX comparison'         // Lowest priority
};
```

### State Filtering Logic
```typescript
// Construction state calculation based on dates
const calculateTongPlaceState = (startDate, endDate, stopFlag) => {
  const now = new Date();
  
  if (stopFlag) return 'STOPPED';
  if (!startDate || !endDate) return 'NOT_STARTED';
  if (now < startDate) return 'NOT_STARTED';
  if (now > endDate) return 'COMPLETED';
  return 'IN_OPERATION';
};

// Multi-state filtering with OR logic
const stateFilter = states.includes('ALL') 
  ? null 
  : `state IN (${states.join(',')})`;
```

## Performance Considerations

### Search Performance
- **Index Utilization**: Full-text search indexes on name and address fields
- **Query Optimization**: Efficient joins and filtering order
- **Caching Strategy**: Search results cached for common queries
- **Pagination Efficiency**: Cursor-based pagination for large datasets

### Memory Management
- **Result Streaming**: Large result sets streamed to avoid memory issues
- **Connection Pooling**: Database connection optimization
- **Query Timeout**: Prevents long-running search queries
- **Resource Limits**: Maximum search result limitations

### Scalability Features
- **Database Sharding**: Horizontal scaling support for large datasets
- **Search Service**: External search engine integration capability
- **Caching Layers**: Multi-level caching for frequently accessed data
- **Load Balancing**: Search query distribution across read replicas

## Usage Examples

### Example 1: Basic Keyword Search
```bash
curl -X GET "https://api.tongpeople.com/v1/tong-places/search-with-contractor?keyword=tower&limit=10" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 2: Advanced Filtering
```bash
curl -X GET "https://api.tongpeople.com/v1/tong-places/search-with-contractor?allowState=ALLOWED&state=IN_OPERATION&state=COMPLETED&sortingKey=name&sortDirection=ASC" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 3: Paginated Search
```bash
curl -X GET "https://api.tongpeople.com/v1/tong-places/search-with-contractor?keyword=construction&page=2&limit=15" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 4: JavaScript Implementation
```javascript
class TongPlaceSearchService {
  constructor(apiBaseUrl, authToken) {
    this.apiBaseUrl = apiBaseUrl;
    this.authToken = authToken;
  }
  
  async searchTongPlaces(searchOptions = {}) {
    const {
      keyword = '',
      allowState = 'ALL',
      states = ['ALL'],
      sortingKey = 'createdAt',
      sortDirection = 'DESC',
      page = 1,
      limit = 20
    } = searchOptions;
    
    // Build query parameters
    const queryParams = new URLSearchParams();
    
    if (keyword) queryParams.append('keyword', keyword);
    if (allowState !== 'ALL') queryParams.append('allowState', allowState);
    
    states.forEach(state => {
      if (state !== 'ALL') queryParams.append('state', state);
    });
    
    if (sortingKey) {
      queryParams.append('sortingKey', sortingKey);
      queryParams.append('sortDirection', sortDirection);
    }
    
    queryParams.append('page', page.toString());
    queryParams.append('limit', limit.toString());
    
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/v1/tong-places/search-with-contractor?${queryParams}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.authToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Search failed: ${response.status} ${response.statusText}`);
      }
      
      const result = await response.json();
      
      return {
        sites: result.data.items,
        pagination: result.data.pagination,
        searchMetadata: result.data.searchMetadata
      };
      
    } catch (error) {
      console.error('TongPlace search error:', error);
      throw error;
    }
  }
  
  // Convenience methods for common searches
  async searchActiveProjects(keyword = '') {
    return this.searchTongPlaces({
      keyword,
      allowState: 'ALLOWED',
      states: ['IN_OPERATION'],
      sortingKey: 'createdAt',
      sortDirection: 'DESC'
    });
  }
  
  async searchByContractor(contractorName) {
    return this.searchTongPlaces({
      keyword: contractorName,
      sortingKey: 'name',
      sortDirection: 'ASC'
    });
  }
  
  async searchPendingApproval() {
    return this.searchTongPlaces({
      allowState: 'REQUESTED',
      sortingKey: 'createdAt',
      sortDirection: 'ASC'
    });
  }
}

// Usage examples
const searchService = new TongPlaceSearchService('https://api.tongpeople.com', 'jwt_token');

// Search for active construction projects
const activeProjects = await searchService.searchActiveProjects('tower');
console.log(`Found ${activeProjects.sites.length} active projects`);

// Search by contractor name
const contractorSites = await searchService.searchByContractor('Seoul Construction');
contractorSites.sites.forEach(site => {
  console.log(`Site: ${site.tongPlace.name}, Contractor: ${site.contractor.name}`);
});

// Search pending approvals
const pendingSites = await searchService.searchPendingApproval();
console.log(`${pendingSites.pagination.total} sites pending approval`);
```

## Integration Notes

### Related APIs
- `GET /v1/tong-places/find-one/{tongPlaceUUID}` - Get specific site details
- `GET /v1/tong-places/accessible-with-infos` - Get user's accessible sites
- `POST /v1/tong-places/` - Create new TongPlace
- `GET /v1/contractors/search-tong-place/{contractorUUID}` - Search by contractor

### Frontend Integration
- **Search Interface**: Powers search bars and filter interfaces
- **Dashboard Views**: Provides data for various dashboard components
- **Site Selection**: Used in dropdowns and selection interfaces
- **Reporting**: Supports administrative and analytical reporting features

### Mobile Application Integration
- **Site Discovery**: Enables mobile site search and discovery
- **Project Selection**: Supports mobile project selection workflows
- **Offline Caching**: Search results suitable for offline caching
- **Performance**: Optimized for mobile network conditions

### Business Intelligence Integration
- **Analytics**: Search patterns support business analytics
- **Reporting**: Filtered results feed into business reports
- **KPI Tracking**: Search metadata supports performance tracking
- **Data Export**: Search results exportable for external analysis

This endpoint serves as the primary discovery mechanism for TongPlaces, providing flexible and powerful search capabilities that support various business workflows and user interfaces.