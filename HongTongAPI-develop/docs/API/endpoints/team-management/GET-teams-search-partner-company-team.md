# GET /v1/teams/search-partner-company-team

**Verification Status**: ⚠️ Needs Review

## Overview

This API endpoint allows authorized users to search and retrieve teams associated with a specific partner company. Users can filter teams using keyword searches and paginate through results. The endpoint returns detailed team information including team metadata, addresses, contact information, and file URLs. The search supports keyword filtering across team names and related data.

## Technical Specification

- **Controller**: `TeamsController`
- **Service Method**: `teamsService.getPartnerCompanyTeam()`
- **Route**: `GET /v1/teams/search-partner-company-team`
- **API Version**: v1
- **Module**: `TeamsModule`
- **Content Type**: `application/json`

## Request

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `partnerCompanyUUID` | string | Yes | UUID of the partner company to search teams for | Valid UUID v4 format |
| `keyword` | string | No | Search keyword for filtering teams | String, 0-1000 characters, optional |
| `page` | number | No | Page number for pagination | Number, default: 0 |
| `count` | number | No | Number of items per page | Number, default: DEFAULT_PAGE_ITEM_COUNT |

### Query Parameter DTO
```typescript
export class GetPartnerCompanyTeamQueryDto extends PageNation {
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID: string;  // Required partner company UUID

  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;  // Optional search keyword

  // Inherited from PageNation:
  page?: number;  // Page number (default: 0)
  count?: number;  // Items per page (default: DEFAULT_PAGE_ITEM_COUNT)
}
```

### Request Validation
- User must have valid JWT token
- `partnerCompanyUUID` must be a valid UUID v4 format
- `keyword` length must be between 0-1000 characters if provided
- Pagination parameters must be valid numbers if provided

## Response

### Success Response (200 OK)
```json
{
  "team": [
    {
      "id": 789,
      "uuid": "b2c3d4e5-f6g7-8901-bcde-f23456789012",
      "createdAt": "2024-01-15T10:15:00.000Z",
      "updatedAt": "2024-01-15T11:30:00.000Z",
      "deletedAt": null,
      "version": 2,
      "name": "Quality Assurance Team",
      "address": "456 Partner Company HQ",
      "addressDetail": "Building B, Floor 5",
      "longitude": 127.0276,
      "latitude": 37.4979,
      "email": "qa-team@partner.com",
      "tel": "0287654321",
      "phone": "01098765432",
      "locale": "ko-KR",
      "businessRegisterNumber": "654-32-10987",
      "dunsNumber": "65-432-1098",
      "timeZoneLocale": "Asia/Seoul",
      "logoImg": "https://d123456789.cloudfront.net/partner-team/logo.png",
      "businessRegisterNumberImg": "https://d123456789.cloudfront.net/partner-team/business-reg.png"
    },
    {
      "id": 1011,
      "uuid": "c3d4e5f6-g7h8-9012-cdef-345678901234",
      "createdAt": "2024-01-12T08:45:00.000Z",
      "updatedAt": "2024-01-14T14:20:00.000Z",
      "deletedAt": null,
      "version": 1,
      "name": "Technical Support Team",
      "address": "789 Support Center",
      "addressDetail": "Support Building, Level 2",
      "longitude": 126.8514,
      "latitude": 37.5194,
      "email": "support@partner.com",
      "tel": "0298765432",
      "phone": "01087651234",
      "locale": "ko-KR",
      "businessRegisterNumber": "321-65-98765",
      "dunsNumber": "32-165-9876",
      "timeZoneLocale": "Asia/Seoul",
      "logoImg": null,
      "businessRegisterNumberImg": null
    }
  ],
  "count": 2
}
```

### Response Schema
The response follows `SearchResourceTeamSuccessResponse`:
```typescript
export class SearchResourceTeamSuccessResponse {
  team: TeamDefaultSuccessResponse[];  // Array of team objects
  count: number;  // Total count of matching teams
}
```

Each team object in the array follows `TeamDefaultSuccessResponse` structure with all team entity fields.

### Error Responses

#### 400 Bad Request - Invalid Parameters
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

#### 403 Forbidden - Insufficient Permissions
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

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout Response Message",
  "error": "Request Timeout"
}
```

#### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Conflict Response Message",
  "error": "Gone"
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

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

## Business Logic

### Search Process
1. **Parameter Validation**: Validate partner company UUID and optional search parameters
2. **Query Building**: Build database query with partner company filter and keyword search
3. **Pagination Application**: Apply page and count parameters for result pagination
4. **Database Query**: Execute search query with proper joins and relations
5. **Result Processing**: Process team data and extract team information from relationships
6. **Response Formation**: Format response with team array and total count

### Search Functionality
- **Partner Company Filtering**: Filter teams by specific partner company UUID
- **Keyword Search**: Search across team names and related fields
- **Pagination**: Support for page-based result navigation
- **Sorting**: Results ordered by default flag (DESC) and name (ASC)
- **Relation Loading**: Include partner company and team relationship data

### Query Optimization
- **Efficient Joins**: Use proper database joins for partner company-team relationships
- **Index Usage**: Leverage database indexes for UUID and name fields
- **Selective Fields**: Use select statements to limit returned data
- **Count Optimization**: Efficient total count calculation for pagination

## Database Operations

### MySQL Operations
- **Join Query**: Join partner_company_teams, teams, and partner_companies tables
- **Condition Building**: Use SearchTeamByKeywordConditionBuilder for flexible filtering
- **Pagination**: Apply skip/take for efficient pagination
- **Sorting**: Order by default status (DESC) and name (ASC)
- **Relation Loading**: Load team and partner company relationship data

### Search Condition Building
```typescript
const whereBuilder = new SearchTeamByKeywordConditionBuilder();
whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
if (query.keyword) {
  whereBuilder.setKeywordFilterCondition(query.keyword);
}
const where = whereBuilder.build();
```

### Query Structure
- **Primary Table**: `partner_company_teams`
- **Relations**: Include `team` and `partnerCompany` entities
- **Selection**: Use `PartnerCompanyTeamWithTeamSelect` for optimized field selection
- **Ordering**: Default teams first, then alphabetical by name

## Dependencies

### Internal Services
- `TeamsService`: Core team search and retrieval logic
- Search condition builders for flexible query construction
- Pagination utilities for consistent page handling

### External Services
- **MySQL**: Primary database for team and relationship queries
- Database connection pooling for performance

### Guards and Interceptors
- `HealthStatusCheckGuard`: System health validation
- `JWTUserGuard`: JWT authentication

## Security Considerations

### Authentication Requirements
- Valid JWT Bearer token required
- User must be authenticated and active
- No specific role requirements for searching (read-only operation)

### Data Access Control
- Teams filtered by partner company association
- Only returns teams associated with specified partner company
- No unauthorized data exposure across partner company boundaries

### Input Validation
- Partner company UUID format validation
- Keyword length limitations prevent query abuse
- Pagination parameter validation

### Performance Security
- Query optimization prevents performance attacks
- Pagination limits prevent large data dumps
- Efficient indexing reduces query complexity

## Performance Considerations

### Database Performance
- **Indexed Queries**: Use indexed UUID fields for efficient filtering
- **Optimized Joins**: Efficient join strategies for related data
- **Selective Loading**: Only load required fields and relations
- **Pagination**: Efficient skip/take implementation

### Search Performance
- **Keyword Indexing**: Leverage database indexes for text search
- **Condition Building**: Efficient query condition construction
- **Result Limiting**: Pagination prevents large result sets

### Caching Opportunities
- Consider caching frequently searched teams
- Team data is relatively stable for caching
- Cache invalidation on team updates

### Query Optimization
- **Query Planning**: Optimized execution plans for complex joins
- **Connection Pooling**: Efficient database connection management
- **Memory Usage**: Controlled memory usage with pagination

## Usage Examples

### cURL Example

```bash
# Basic search without keyword
curl -X GET \
  'https://api.example.com/v1/teams/search-partner-company-team?partnerCompanyUUID=660f9511-f3ac-42e5-b827-557766551000' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'

# Search with keyword and pagination
curl -X GET \
  'https://api.example.com/v1/teams/search-partner-company-team?partnerCompanyUUID=660f9511-f3ac-42e5-b827-557766551000&keyword=quality&page=0&count=10' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### JavaScript Fetch Example

```javascript
async function searchPartnerCompanyTeams(partnerCompanyUUID, options = {}, token) {
  const params = new URLSearchParams({
    partnerCompanyUUID,
    ...(options.keyword && { keyword: options.keyword }),
    ...(options.page !== undefined && { page: options.page.toString() }),
    ...(options.count !== undefined && { count: options.count.toString() })
  });

  const response = await fetch(
    `https://api.example.com/v1/teams/search-partner-company-team?${params}`,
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
const partnerCompanyUUID = '660f9511-f3ac-42e5-b827-557766551000';

try {
  // Basic search
  const allTeams = await searchPartnerCompanyTeams(partnerCompanyUUID, {}, 'your-jwt-token');
  console.log('All partner company teams:', allTeams);

  // Search with keyword
  const qualityTeams = await searchPartnerCompanyTeams(
    partnerCompanyUUID, 
    { keyword: 'quality', page: 0, count: 5 }, 
    'your-jwt-token'
  );
  console.log('Quality teams:', qualityTeams);

  // Pagination example
  const secondPage = await searchPartnerCompanyTeams(
    partnerCompanyUUID, 
    { page: 1, count: 10 }, 
    'your-jwt-token'
  );
  console.log('Second page of teams:', secondPage);
} catch (error) {
  console.error('Search failed:', error);
}
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react';

interface TeamSearchOptions {
  keyword?: string;
  page?: number;
  count?: number;
}

interface Team {
  id: number;
  uuid: string;
  name: string;
  address?: string;
  email?: string;
  phone?: string;
  [key: string]: any;
}

interface TeamSearchResult {
  team: Team[];
  count: number;
}

interface UsePartnerCompanyTeamSearchResult {
  teams: Team[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  searchTeams: (options?: TeamSearchOptions) => Promise<void>;
  refetch: () => Promise<void>;
}

function usePartnerCompanyTeamSearch(
  partnerCompanyUUID: string,
  token: string,
  initialOptions: TeamSearchOptions = {}
): UsePartnerCompanyTeamSearchResult {
  const [teams, setTeams] = useState<Team[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentOptions, setCurrentOptions] = useState(initialOptions);

  const searchTeams = async (options: TeamSearchOptions = {}) => {
    setLoading(true);
    setError(null);

    try {
      const searchOptions = { ...currentOptions, ...options };
      setCurrentOptions(searchOptions);

      const params = new URLSearchParams({
        partnerCompanyUUID,
        ...(searchOptions.keyword && { keyword: searchOptions.keyword }),
        ...(searchOptions.page !== undefined && { 
          page: searchOptions.page.toString() 
        }),
        ...(searchOptions.count !== undefined && { 
          count: searchOptions.count.toString() 
        })
      });

      const response = await fetch(
        `/v1/teams/search-partner-company-team?${params}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Search failed: ${response.status}`);
      }

      const result: TeamSearchResult = await response.json();
      setTeams(result.team);
      setTotalCount(result.count);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Search failed';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => searchTeams(currentOptions);

  // Initial search on mount
  useEffect(() => {
    if (partnerCompanyUUID && token) {
      searchTeams();
    }
  }, [partnerCompanyUUID, token]);

  return {
    teams,
    totalCount,
    loading,
    error,
    searchTeams,
    refetch,
  };
}

// Component usage example
function PartnerCompanyTeamList({ 
  partnerCompanyUUID, 
  token 
}: { 
  partnerCompanyUUID: string; 
  token: string; 
}) {
  const {
    teams,
    totalCount,
    loading,
    error,
    searchTeams,
  } = usePartnerCompanyTeamSearch(partnerCompanyUUID, token, { count: 10 });

  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(0);

  const handleSearch = () => {
    searchTeams({ keyword: searchKeyword, page: 0 });
    setCurrentPage(0);
  };

  const handlePageChange = (newPage: number) => {
    searchTeams({ page: newPage });
    setCurrentPage(newPage);
  };

  if (loading) return <div>Loading teams...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <div>
        <input
          type="text"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          placeholder="Search partner company teams..."
        />
        <button onClick={handleSearch}>Search</button>
      </div>
      
      <div>
        <h3>Partner Company Teams ({totalCount} total)</h3>
        {teams.map((team) => (
          <div key={team.uuid}>
            <h4>{team.name}</h4>
            <p>Address: {team.address || 'Not specified'}</p>
            <p>Email: {team.email || 'Not specified'}</p>
            <p>Phone: {team.phone || 'Not specified'}</p>
            {team.logoImg && (
              <img 
                src={team.logoImg} 
                alt={`${team.name} logo`} 
                style={{ maxWidth: '100px', maxHeight: '100px' }}
              />
            )}
          </div>
        ))}
      </div>
      
      <div>
        <button 
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 0}
        >
          Previous
        </button>
        <span> Page {currentPage + 1} </span>
        <button 
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={(currentPage + 1) * 10 >= totalCount}
        >
          Next
        </button>
      </div>
    </div>
  );
}
```

## Related Documentation

- [POST /v1/teams/partner-company-team](./POST-teams-partner-company-team.md) - Create partner company team
- [GET /v1/teams/search-contractor-team](./GET-teams-search-contractor-team.md) - Search contractor teams
- [GET /v1/teams/search-tong-place-team](./GET-teams-search-tong-place-team.md) - Search TongPlace teams
- [Partner Company Management Documentation](../partner-company-management/) - Partner company operations
- [Permission Management Documentation](../permission-management/) - RBAC system details
- [Pagination Documentation](../../README.md#pagination) - Pagination patterns