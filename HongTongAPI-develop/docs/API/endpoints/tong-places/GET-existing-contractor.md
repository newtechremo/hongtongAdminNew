# GET /v1/tong-places/existing-contractor - Search Existing Contractors

## Overview

Searches for existing contractors in the system using keyword-based filtering and permission state criteria. This endpoint is primarily used during TongPlace creation workflows to allow users to associate their construction sites with existing contractor organizations instead of creating new ones.

**Key Features:**
- Keyword-based search across contractor names and business details
- Permission state filtering for access control
- Paginated results for large result sets
- Basic contractor information optimized for selection workflows
- Integration with TongPlace creation process

**Business Context:**
- Essential for Korean construction industry contractor discovery
- Enables efficient contractor-site association workflows
- Supports contractor network building and collaboration
- Reduces duplicate contractor creation in the system
- Facilitates contractor verification and validation processes

## Technical Specification

**Endpoint:** `GET /v1/tong-places/existing-contractor`  
**Method:** `GET`  
**Authentication:** Bearer Token (JWTUserGuard)  
**Authorization:** Authenticated users only  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `keyword` | string | No | Search keyword for contractor names and details (0-1000 chars) |
| `allowState` | string | No | Filter by contractor permission state |
| `count` | number | No | Number of results per page (default: 20, max: 100) |
| `page` | number | No | Page number for pagination (default: 1) |

### Permission State Options

| State | Description | Usage |
|-------|-------------|-------|
| `ALLOWED` | Approved contractors | Active contractors available for association |
| `REQUESTED` | Pending approval | Contractors awaiting admin approval |
| `DISALLOWED` | Rejected contractors | Blocked or inactive contractors |

### Search Behavior

- **Keyword Search**: Searches across contractor name, business registration number, address
- **Case Insensitive**: Keyword matching is case-insensitive
- **Partial Matching**: Supports partial string matching
- **Empty Keyword**: Returns all contractors matching other criteria when keyword is empty

## Response Schema

### Success Response (200 OK)
```json
{
  "contractors": [
    {
      "uuid": "contractor-uuid-1",
      "name": "Seoul Construction Co.",
      "businessRegisterNumber": "1234567890",
      "allowState": "ALLOWED",
      "allowStateSorting": 1,
      "initializationState": "ALL_INITIALIZED",
      "phoneNumber": "02-1234-5678",
      "locale": "ko-KR",
      "address": "Seoul Business District",
      "dunsNumber": "123456789",
      "ownerUUID": "owner-uuid-1",
      "version": 3,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "uuid": "contractor-uuid-2",
      "name": "Busan Engineering Ltd.",
      "businessRegisterNumber": "0987654321",
      "allowState": "ALLOWED",
      "allowStateSorting": 1,
      "initializationState": "ALL_INITIALIZED",
      "phoneNumber": "051-9876-5432",
      "locale": "ko-KR",
      "address": "Busan Industrial Zone",
      "dunsNumber": "987654321",
      "ownerUUID": "owner-uuid-2",
      "version": 2,
      "createdAt": "2024-01-05T00:00:00.000Z",
      "updatedAt": "2024-01-20T14:45:00.000Z"
    }
  ],
  "totalCount": 25,
  "currentPage": 1,
  "totalPages": 3,
  "count": 20
}
```

### Empty Results Response
```json
{
  "contractors": [],
  "totalCount": 0,
  "currentPage": 1,
  "totalPages": 0,
  "count": 20
}
```

### Error Responses

**400 Bad Request** (Invalid Query Parameters)
```json
{
  "statusCode": 400,
  "message": "keyword must be shorter than or equal to 1000 characters",
  "error": "Bad Request"
}
```

**400 Bad Request** (Invalid Allow State)
```json
{
  "statusCode": 400,
  "message": "allowState must be one of: ALLOWED, REQUESTED, DISALLOWED",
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

## Business Logic Flow

### 1. Query Parameter Validation
- Validate keyword length (0-1000 characters)
- Validate allowState enum values
- Apply pagination parameter validation
- Set default values for optional parameters

### 2. Search Execution
- Build database query with search criteria
- Apply keyword filtering across name, business registration, address
- Apply permission state filtering if specified
- Execute paginated query with total count

### 3. Result Processing
- Transform database entities to response DTOs
- Apply basic contractor information selection
- Calculate pagination metadata
- Return structured response with search results

## Database Operations

### Primary Query Pattern
```sql
SELECT c.*
FROM contractors c
WHERE 
  (c.name ILIKE '%keyword%' OR 
   c.businessRegisterNumber ILIKE '%keyword%' OR 
   c.address ILIKE '%keyword%')
  AND (c.allowState = ? OR ? IS NULL)
ORDER BY c.allowStateSorting ASC, c.createdAt DESC
LIMIT ? OFFSET ?
```

### Performance Optimizations
- Indexed searches on name, businessRegisterNumber, allowState
- Optimized query plan for keyword searches
- Efficient pagination using LIMIT/OFFSET
- Selective field loading for basic contractor info

## Usage Examples

### Example 1: Search by Company Name
```bash
curl -X GET "https://api.tongpeople.com/v1/tong-places/existing-contractor?keyword=Seoul&count=20" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 2: Filter by Permission State
```bash
curl -X GET "https://api.tongpeople.com/v1/tong-places/existing-contractor?allowState=ALLOWED&count=50" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 3: Combined Search and Filter
```bash
curl -X GET "https://api.tongpeople.com/v1/tong-places/existing-contractor?keyword=Construction&allowState=ALLOWED&page=2&count=25" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 4: JavaScript Integration
```javascript
async function searchExistingContractors(searchParams = {}) {
  const queryString = new URLSearchParams(searchParams).toString();
  
  try {
    const response = await fetch(`/v1/tong-places/existing-contractor?${queryString}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    console.log(`Found ${data.totalCount} contractors`);
    console.log(`Showing page ${data.currentPage} of ${data.totalPages}`);
    
    return data.contractors;
  } catch (error) {
    console.error('Failed to search contractors:', error);
    throw error;
  }
}

// Usage examples
searchExistingContractors({ keyword: 'Seoul', allowState: 'ALLOWED' });
searchExistingContractors({ count: 50, page: 1 });
```

### Example 5: Contractor Selection Component
```javascript
// React component example for contractor selection
function ContractorSelector({ onSelectContractor }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const handleSearch = useCallback(
    debounce(async (keyword) => {
      setLoading(true);
      try {
        const results = await searchExistingContractors({
          keyword,
          allowState: 'ALLOWED',
          count: 20
        });
        setContractors(results);
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );
  
  useEffect(() => {
    if (searchTerm.length >= 2) {
      handleSearch(searchTerm);
    } else {
      setContractors([]);
    }
  }, [searchTerm, handleSearch]);
  
  return (
    <div className="contractor-selector">
      <input
        type="text"
        placeholder="Search contractors..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {loading && <div>Searching...</div>}
      <div className="contractor-list">
        {contractors.map(contractor => (
          <div 
            key={contractor.uuid}
            className="contractor-item"
            onClick={() => onSelectContractor(contractor)}
          >
            <h4>{contractor.name}</h4>
            <p>Business Registration: {contractor.businessRegisterNumber}</p>
            <p>Address: {contractor.address}</p>
            <p>Status: {contractor.allowState}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Integration Notes

### Related APIs
- `POST /v1/tong-places/` - Create TongPlace with selected contractor
- `POST /v1/tong-places/create-tong-place-transaction` - Create transaction with contractor
- `GET /v1/contractors/:contractorUUID` - Get detailed contractor information
- `GET /v1/contractors/` - General contractor search endpoint

### TongPlace Creation Integration
1. **Contractor Discovery**: User searches existing contractors using this endpoint
2. **Selection**: User selects appropriate contractor from search results
3. **Association**: Selected contractor UUID used in TongPlace creation
4. **Validation**: System validates contractor accessibility and permissions

### Search Optimization Strategies
- **Auto-complete**: Implement with debounced requests for better UX
- **Recent Contractors**: Cache recently used contractors for quick access
- **Favorites**: Allow users to bookmark frequently used contractors
- **Geographic Filtering**: Consider adding location-based filtering

### Permission Integration
- **Access Control**: Results filtered based on user's contractor access permissions
- **State Management**: Only appropriate permission states shown based on user role
- **Business Rules**: Integration with contractor approval workflow

This endpoint is essential for efficient contractor discovery and association workflows in the TongPlace creation process, enabling users to build on existing contractor relationships rather than duplicating organizational data.

---

**✅ Verified - 2025-08-29**

**Verification Status:** CORRECTED - Minor parameter inconsistencies fixed  
**Controller Match:** ✅ GET `/existing-contractor` endpoint confirmed in TongPlacesController  
**Guards Verified:** ✅ HealthStatusCheckGuard, JWTUserGuard applied correctly  
**DTO Alignment:** ✅ GetContractorQueryDto fields match (corrected `limit` → `count`, default: 20)  
**Query Parameters:** ✅ keyword (0-1000 chars), allowState (REQUESTED|ALLOWED|DISALLOWED), count, page  
**Service Integration:** ✅ Uses contractorsService.getContractor() with ContractorBasicSelect  
**Permission States:** ✅ PERMISSION_STATE enum values verified (REQUESTED, ALLOWED, DISALLOWED)  
**Corrections Made:** Fixed parameter names and default values to match implementation