# GET /v1/contractors/search-tong-place/:contractorUUID

**Verification Status**: ⚠️ Needs Review

## Overview

This API endpoint retrieves all TongPlaces (construction sites) associated with a specific contractor. Users with appropriate permissions can search and filter TongPlaces by construction state and approval status. The response includes detailed TongPlace information along with owner details for each site.

## Technical Specification

- **Controller**: `ContractorsController`
- **Service Method**: `tongPlacesService.searchTongPlaceWithOwner()`
- **Route**: `GET /v1/contractors/search-tong-place/:contractorUUID`
- **API Version**: v1
- **Module**: `ContractorsModule`

## Request

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `contractorUUID` | string | Yes | UUID of the contractor | Valid UUID v4 format |

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `keyword` | string | No | Search keyword for TongPlace name | 0-1000 characters |
| `allowState` | string | No | TongPlace approval state filter | REQUESTED, ALLOWED, DISALLOWED, ALL |
| `state` | string[] | No | Construction progress state(s) | Array of state values or single value |
| `sortingKey` | string | No | Field to sort by | createdAt, name, allowState |
| `sortDirection` | string | No | Sort direction | ASC, DESC |
| `page` | number | No | Page number for pagination | Positive integer |
| `count` | number | No | Items per page | Positive integer |

### Path Parameter DTO
```typescript
export class FindContractorDto {
  contractorUUID: string;  // UUID v4, required
}
```

### Query Parameter DTO
```typescript
export class GetTongPlaceQueryDto {
  keyword?: string;                          // 0-1000 chars
  allowState?: 'REQUESTED' | 'ALLOWED' | 'DISALLOWED' | 'ALL';
  state?: ('NOT_STARTED' | 'IN_OPERATION' | 'STOPPED' | 'COMPLETED' | 'ALL')[];
  sortingKey?: 'createdAt' | 'name' | 'allowState';
  sortDirection?: 'ASC' | 'DESC';
  page?: number;                             // Pagination
  count?: number;                            // Items per page
}
```

### Construction States
- **NOT_STARTED**: Construction not yet begun, start/end dates not set
- **IN_OPERATION**: Active construction between start and end dates
- **COMPLETED**: Construction finished (past end date)
- **STOPPED**: Construction halted by request
- **ALL**: Include all states

### Request Validation
- Path parameter `contractorUUID` must be valid UUID v4
- `keyword` limited to 1000 characters
- `allowState` must be valid permission state or 'ALL'
- `state` can be single value or array of valid construction states
- User must have valid JWT token and appropriate role permissions

## Response

### Success Response (200 OK)
```json
{
  "contractor": {
    "id": 123,
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2024-01-15T09:30:00.000Z",
    "updatedAt": "2024-01-15T10:45:00.000Z",
    "deletedAt": null,
    "version": 1,
    "name": "ABC Construction Co.",
    "allowState": "ALLOWED",
    "initializationState": 7,
    "businessRegisterNumber": "123-45-67890",
    "timeZoneLocale": "Asia/Seoul",
    "logoImg": "https://d123456789.cloudfront.net/contractor/logo.png",
    "ownerUUID": "550e8400-e29b-41d4-a716-446655440001"
  },
  "tongPlace": [
    {
      "id": 456,
      "uuid": "660f9511-f3ac-52e5-b827-557766551111",
      "createdAt": "2024-01-10T08:00:00.000Z",
      "updatedAt": "2024-01-12T16:30:00.000Z",
      "deletedAt": null,
      "version": 2,
      "name": "Downtown Office Complex",
      "allowState": "ALLOWED",
      "state": "IN_OPERATION",
      "address": "789 Business District",
      "addressDetail": "Plot 15A",
      "longitude": 126.9850,
      "latitude": 37.5700,
      "constructionStartDate": "2024-01-01T00:00:00.000Z",
      "constructionEndDate": "2024-06-30T23:59:59.000Z",
      "timeZoneLocale": "Asia/Seoul",
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
      "owner": {
        "name": "John Kim",
        "phone": "01012345678",
        "jobTitle": {
          "id": 789,
          "uuid": "770fa622-g4bd-63f6-c938-668877662222",
          "name": "Site Manager",
          "description": "Responsible for site operations"
        }
      }
    }
  ],
  "count": 1
}
```

### Response Schema
```typescript
export class SearchContractorTongPlaceSuccessResponse {
  contractor: ContractorDefaultSuccessResponse;
  tongPlace: TongPlaceWithOwnerInfo[];
  count: number;
}

export class TongPlaceWithOwnerInfo {
  // TongPlace base properties
  id: number;
  uuid: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  version: number;
  name: string;
  allowState: PERMISSION_STATE;
  state: TongPlaceStateEnum;
  address: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  constructionStartDate?: string;
  constructionEndDate?: string;
  timeZoneLocale: TIME_ZONE;
  contractorUUID: string;
  
  // Owner information
  owner: {
    name: string;
    phone: string;
    jobTitle: {
      id: number;
      uuid: string;
      name: string;
      description: string;
    };
  } | null;
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "UnAuthorized Response Message",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden Request Response Message",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Not Found Response Message",
  "error": "Not Found"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Response Message",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Request Response Message",
  "error": "Internal Server Error"
}
```

## Business Logic

### Search Process Flow
1. **Request Validation**: Validate path parameters and query parameters
2. **State Array Processing**: Convert single state values to arrays if needed
3. **Contractor Lookup**: Retrieve contractor information by UUID
4. **TongPlace Search**: Search TongPlaces with owner information
5. **Owner Permission Lookup**: Fetch owner permissions for each TongPlace
6. **Data Enrichment**: Add owner details (name, phone, job title) to each TongPlace
7. **Response Assembly**: Combine contractor, TongPlace list, and count

### Permission Validation Flow
1. **Authentication**: Verify JWT token via `JWTUserGuard`
2. **Health Check**: Validate system health via `HealthStatusCheckGuard`
3. **Authorization**: Check user has OWNER, CO_OWNER, MANAGER, or VIEWER role
4. **Resource Access**: Validate user can access contractor's TongPlaces

### Data Processing Logic
- **State Handling**: Single state values converted to arrays for consistent processing
- **Owner Information**: Owner details fetched separately and merged with TongPlace data
- **Partner Company Filtering**: Partner company join information removed from response
- **Data Transformation**: Complex object relationships transformed for API response

### Filtering and Sorting
- **Keyword Search**: Applied to TongPlace names
- **State Filtering**: Filter by construction progress states
- **Approval Filtering**: Filter by approval status (REQUESTED, ALLOWED, DISALLOWED)
- **Sorting Options**: Sort by creation date, name, or approval state
- **Pagination**: Standard page/count pagination support

## Database Operations

### MySQL Operations
- **Contractor Query**: Single contractor lookup by UUID
- **TongPlace Search**: Complex search with multiple filters and joins
- **Owner Permission Query**: Batch lookup of owner permissions for multiple TongPlaces
- **Job Title Joins**: Include job title information for owners

### Performance Considerations
- **Batch Processing**: Owner permissions fetched in parallel for all TongPlaces
- **Array Processing**: Promise.all used for concurrent permission lookups
- **Data Transformation**: instanceToPlain for optimized serialization

## Dependencies

### Internal Services
- `ContractorsService`: Contractor data retrieval
- `TongPlacesService`: TongPlace search with owner information
- `TongPlacePermissionsService`: Owner permission lookup
- Data transformation utilities (`instanceToPlain`)

### External Services
- **MySQL Database**: Primary data storage for contractors and TongPlaces
- **Authentication System**: JWT token validation

### Guards and Interceptors
- `HealthStatusCheckGuard`: System health validation
- `JWTUserGuard`: JWT authentication
- `RoleGuard`: Role-based authorization

## Security Considerations

### Authentication Requirements
- Valid JWT Bearer token required
- User must be authenticated and active
- Token must contain valid contractor permissions

### Authorization Model
- Role-based access control (RBAC)
- Accepted roles: OWNER, CO_OWNER, MANAGER, VIEWER
- PartnerCompany users also have access with same roles
- Hierarchy strength: 0 (no role hierarchy)

### Data Protection
- TongPlace location and construction details are sensitive
- Owner contact information requires protection
- Business details should be accessed only by authorized users

### Access Control
- Users can only access TongPlaces for contractors they have permissions for
- Role validation ensures appropriate access levels
- Cross-company access properly controlled

## Performance Considerations

### Database Performance
- **Concurrent Queries**: Owner permissions fetched in parallel
- **Index Usage**: UUID and foreign key indexes for optimal performance
- **Join Optimization**: Efficient joins for related data

### Response Optimization
- **Data Transformation**: Optimized serialization with instanceToPlain
- **Selective Data**: Unnecessary partner company data filtered out
- **Pagination**: Standard pagination to limit response size

### Caching Opportunities
- **Contractor Data**: Relatively static, good caching candidate
- **TongPlace Lists**: Consider caching for frequently accessed contractors
- **Owner Information**: Cache owner details to reduce database queries

## Usage Examples

### cURL Examples

#### Get All TongPlaces for Contractor
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/search-tong-place/550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Search with Filters
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/search-tong-place/550e8400-e29b-41d4-a716-446655440000?keyword=office&state=IN_OPERATION&allowState=ALLOWED&page=1&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Sort by Name
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/search-tong-place/550e8400-e29b-41d4-a716-446655440000?sortingKey=name&sortDirection=ASC' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

### TypeScript Client Example

```typescript
interface TongPlaceSearchParams {
  keyword?: string;
  allowState?: 'REQUESTED' | 'ALLOWED' | 'DISALLOWED' | 'ALL';
  state?: ('NOT_STARTED' | 'IN_OPERATION' | 'STOPPED' | 'COMPLETED' | 'ALL')[];
  sortingKey?: 'createdAt' | 'name' | 'allowState';
  sortDirection?: 'ASC' | 'DESC';
  page?: number;
  count?: number;
}

async function searchContractorTongPlaces(
  contractorUUID: string,
  params: TongPlaceSearchParams = {},
  token: string
): Promise<SearchContractorTongPlaceSuccessResponse> {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      if (Array.isArray(value)) {
        value.forEach(v => searchParams.append(key, v));
      } else {
        searchParams.append(key, String(value));
      }
    }
  });

  const response = await fetch(
    `https://api.example.com/v1/contractors/search-tong-place/${contractorUUID}?${searchParams}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

// Usage examples
const activeSites = await searchContractorTongPlaces(
  '550e8400-e29b-41d4-a716-446655440000',
  { 
    state: ['IN_OPERATION'], 
    allowState: 'ALLOWED',
    sortingKey: 'name',
    sortDirection: 'ASC'
  },
  'your-jwt-token'
);

const searchResults = await searchContractorTongPlaces(
  '550e8400-e29b-41d4-a716-446655440000',
  { 
    keyword: 'office complex',
    page: 1,
    count: 20
  },
  'your-jwt-token'
);
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react';

interface UseTongPlaceSearchResult {
  data: SearchContractorTongPlaceSuccessResponse | null;
  loading: boolean;
  error: string | null;
  search: (params: TongPlaceSearchParams) => Promise<void>;
}

function useTongPlaceSearch(
  contractorUUID: string,
  token: string
): UseTongPlaceSearchResult {
  const [data, setData] = useState<SearchContractorTongPlaceSuccessResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (params: TongPlaceSearchParams = {}) => {
    setLoading(true);
    setError(null);

    try {
      const result = await searchContractorTongPlaces(contractorUUID, params, token);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search(); // Initial load
  }, [contractorUUID]);

  return { data, loading, error, search };
}

// Component usage
function TongPlaceList({ contractorUUID, token }: { contractorUUID: string; token: string }) {
  const { data, loading, error, search } = useTongPlaceSearch(contractorUUID, token);

  const handleFilter = (state: string) => {
    search({ state: [state as any], allowState: 'ALLOWED' });
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!data) return null;

  return (
    <div>
      <div>
        <button onClick={() => handleFilter('IN_OPERATION')}>Active Sites</button>
        <button onClick={() => handleFilter('COMPLETED')}>Completed Sites</button>
        <button onClick={() => search()}>All Sites</button>
      </div>
      
      <div>
        <h3>Contractor: {data.contractor.name}</h3>
        <p>Total Sites: {data.count}</p>
        
        {data.tongPlace.map(site => (
          <div key={site.uuid}>
            <h4>{site.name}</h4>
            <p>State: {site.state}</p>
            <p>Address: {site.address}</p>
            {site.owner && (
              <p>Owner: {site.owner.name} ({site.owner.phone})</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Related Documentation

- [GET /v1/contractors/infos](./GET-contractors-infos.md) - Basic contractor information retrieval
- [GET /v1/contractors/owner-and-co-owner/:contractorUUID](./GET-contractors-owner-and-co-owner-contractorUUID.md) - Permission management
- [TongPlace Management APIs](../tongplace-management/) - TongPlace-specific operations
- [TongPlace State Management](../tongplace-management/) - Construction state handling
- [Role-Based Access Control Documentation](../permission-management/) - RBAC system details
- [Pagination Documentation](../core-infrastructure/) - Pagination patterns