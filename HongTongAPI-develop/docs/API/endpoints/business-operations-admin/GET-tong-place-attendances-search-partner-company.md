# Partner Company Search API

**Endpoint:** `GET /v1/tong-place-attendances/search-partner-company`
**Priority:** MEDIUM
**Category:** Business Operations - Partner Company Discovery

## Overview

This endpoint provides multi-organizational partner company search functionality for construction site attendance management systems. It enables complex business relationship discovery by finding partner companies associated with specific construction sites (TongPlace) or contractor organizations, supporting both direct site partnerships and contractor-mediated relationships.

The API is designed for operational staff who need to identify and select partner companies during attendance management workflows, enabling multi-organizational collaboration tracking across construction projects.

## Authentication & Authorization

**Authentication Required:** Yes
- **Guard Stack:** `HealthStatusCheckGuard` → `JWTUserGuard` → `EmergencySirenGuard`
- **Token Type:** Bearer JWT (User Access Token)
- **User Types:** All authenticated users with valid JWT tokens
- **Emergency Override:** Blocked during emergency siren activation

**Authorization Details:**
```typescript
// Required Headers
Authorization: Bearer <jwt_access_token>
Content-Type: application/json
```

**Access Control:**
- Standard user authentication via JWT token validation
- No specific role restrictions - accessible to all authenticated users
- Emergency siren status check prevents access during emergency situations
- Health status validation ensures system availability

## Request Specification

### HTTP Method & URL
```http
GET /v1/tong-place-attendances/search-partner-company
```

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | `string` | Conditional* | Construction site UUID for site-based partner search | UUID v4 format |
| `contractorUUID` | `string` | Conditional* | Contractor UUID for contractor-based partner search | UUID v4 format |
| `keyword` | `string` | Optional | Search keyword for partner company name filtering | Max 1000 characters |
| `page` | `number` | Optional | Page number for pagination | Default: 1, Min: 1 |
| `count` | `number` | Optional | Items per page | Default: 10, customizable |

**Conditional Requirements:**
- **Exactly one** of `tongPlaceUUID` or `contractorUUID` must be provided
- Cannot specify both parameters simultaneously
- Cannot make request without either parameter

### Search Modes

#### 1. Construction Site Mode (`tongPlaceUUID`)
```http
GET /v1/tong-place-attendances/search-partner-company?tongPlaceUUID=12345678-1234-1234-1234-123456789012&keyword=construction&page=1&count=20
```

**Business Logic:**
- Searches partner companies directly associated with the specified construction site
- Relationship: `PartnerCompany` ← `PartnerCompanyJoinToTongPlace` → `TongPlace`
- Returns companies with active site partnerships
- Includes partner company team assignments to the site

#### 2. Contractor Mode (`contractorUUID`)
```http
GET /v1/tong-place-attendances/search-partner-company?contractorUUID=87654321-4321-4321-4321-210987654321&keyword=electrical&page=1&count=15
```

**Business Logic:**
- Searches partner companies associated with the specified contractor
- Direct contractor-partner relationship: `PartnerCompany` → `Contractor`
- Returns companies under contractor management
- Used when contractor manages partner relationships

### Keyword Search Logic

**Search Behavior:**
- Case-insensitive partial matching on partner company names
- Uses SQL `LIKE %keyword%` pattern matching
- Applied to `PartnerCompany.name` field
- Combines with UUID-based filtering for precise results

## Response Specification

### Success Response (200 OK)

```json
{
  "partnerCompany": [
    {
      "id": 123,
      "uuid": "12345678-1234-1234-1234-123456789012",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-08-29T10:30:00.000Z",
      "deletedAt": null,
      "name": "Advanced Construction Partners Ltd.",
      "address": "서울특별시 강남구 테헤란로",
      "addressDetail": "123-45 테크노빌딩 15층",
      "longitude": 127.0276,
      "latitude": 37.4979,
      "email": "contact@acp-ltd.co.kr",
      "tel": "02-1234-5678",
      "phone": "010-9876-5432",
      "locale": "ko-KR",
      "businessRegisterNumber": "123-45-67890",
      "dunsNumber": "12-345-6789",
      "timeZoneLocale": "Asia/Seoul",
      "logoImg": "https://s3.aws.com/partner-logos/acp-logo.png",
      "businessRegisterNumberImg": "https://s3.aws.com/documents/business-cert.pdf",
      "ownerUUID": "owner-uuid-1234",
      "version": 1,
      "partnerCompanyTeamList": [
        {
          "id": 456,
          "uuid": "team-uuid-5678",
          "name": "전기공사팀",
          "description": "전기 설비 및 배선 전문팀",
          "createdAt": "2024-01-20T08:00:00.000Z",
          "updatedAt": "2024-08-29T09:15:00.000Z",
          "team": {
            "id": 789,
            "uuid": "base-team-uuid-9012",
            "name": "전기공사",
            "description": "건설현장 전기공사 전문 팀",
            "createdAt": "2024-01-10T07:00:00.000Z",
            "updatedAt": "2024-08-29T08:45:00.000Z"
          }
        }
      ]
    }
  ],
  "count": 25
}
```

### Response Schema Details

#### PartnerCompany Object
| Field | Type | Description | Notes |
|-------|------|-------------|-------|
| `id` | `number` | Internal database ID | Auto-increment primary key |
| `uuid` | `string` | Unique partner company identifier | UUID v4 format |
| `createdAt` | `string` | Creation timestamp | ISO 8601 datetime |
| `updatedAt` | `string` | Last modification timestamp | ISO 8601 datetime |
| `deletedAt` | `string\|null` | Soft deletion timestamp | null if active |
| `name` | `string` | Partner company name | Required, max length varies |
| `address` | `string\|null` | Primary business address | Optional |
| `addressDetail` | `string\|null` | Detailed address information | Optional |
| `longitude` | `number\|null` | Geographic longitude | GPS coordinates |
| `latitude` | `number\|null` | Geographic latitude | GPS coordinates |
| `email` | `string\|null` | Contact email address | Optional |
| `tel` | `string\|null` | Primary telephone number | Optional |
| `phone` | `string\|null` | Mobile phone number | Optional |
| `locale` | `string\|null` | Language/region preference | e.g., "ko-KR" |
| `businessRegisterNumber` | `string\|null` | Business registration number | Korean business ID |
| `dunsNumber` | `string\|null` | D-U-N-S Number | International business ID |
| `timeZoneLocale` | `string\|null` | Timezone setting | e.g., "Asia/Seoul" |
| `logoImg` | `string\|null` | Company logo image URL | S3 object reference |
| `businessRegisterNumberImg` | `string\|null` | Business certificate image | S3 object reference |
| `ownerUUID` | `string` | Company owner user UUID | Reference to User entity |
| `version` | `number` | Entity version for optimistic locking | Auto-increment |
| `partnerCompanyTeamList` | `array` | Associated team structures | See PartnerCompanyTeam schema |

#### PartnerCompanyTeam Object
| Field | Type | Description | Notes |
|-------|------|-------------|-------|
| `id` | `number` | Team association ID | Auto-increment |
| `uuid` | `string` | Unique team association identifier | UUID v4 format |
| `name` | `string` | Team name for this partner | May differ from base team |
| `description` | `string\|null` | Team description | Optional |
| `createdAt` | `string` | Creation timestamp | ISO 8601 datetime |
| `updatedAt` | `string` | Last modification timestamp | ISO 8601 datetime |
| `team` | `object` | Base team information | See Team schema |

#### Base Team Object
| Field | Type | Description | Notes |
|-------|------|-------------|-------|
| `id` | `number` | Base team ID | Auto-increment |
| `uuid` | `string` | Unique team identifier | UUID v4 format |
| `name` | `string` | Standard team name | Base team designation |
| `description` | `string\|null` | Team description | Optional |
| `createdAt` | `string` | Creation timestamp | ISO 8601 datetime |
| `updatedAt` | `string` | Last modification timestamp | ISO 8601 datetime |

### Error Responses

#### Bad Request (400)
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. Invalid Query Parameter. Query Parameter must be have one of [contractorUUID, tongPlaceUUID]",
  "error": "Bad Request"
}
```

**Common 400 Error Scenarios:**
- Neither `tongPlaceUUID` nor `contractorUUID` provided
- Both `tongPlaceUUID` and `contractorUUID` provided simultaneously
- Invalid UUID format in parameters
- Invalid pagination parameters (negative page/count)

#### Unauthorized (401)
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 요청입니다.",
  "error": "Unauthorized"
}
```

**401 Error Scenarios:**
- Missing or invalid JWT token
- Expired authentication token
- Token signature validation failure

#### Service Unavailable (503)
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

**503 Error Scenarios:**
- System health check failure
- Database connectivity issues
- Emergency siren active (service temporarily blocked)

## Business Logic & Workflows

### Multi-Organizational Relationship Mapping

#### Construction Site Partnership Model
```
TongPlace (Construction Site)
    ↓ (through PartnerCompanyJoinToTongPlace)
PartnerCompany (Partner Companies)
    ↓ (has teams)
PartnerCompanyTeam (Specialized Teams)
    ↓ (based on)
Team (Base Team Templates)
```

#### Contractor Management Model
```
Contractor (Construction Company)
    ↓ (direct relationship)
PartnerCompany (Managed Partners)
    ↓ (has teams)
PartnerCompanyTeam (Specialized Teams)
```

### Search Algorithm Logic

1. **Parameter Validation:**
   - Verify exactly one UUID parameter provided
   - Validate UUID format and parameter constraints
   - Set pagination defaults if not specified

2. **Relationship Query Building:**
   - **TongPlace Mode:** Query via `partnerCompanyJoinToTongPlaceList.tongPlace` relationship
   - **Contractor Mode:** Query via direct `contractor` relationship

3. **Keyword Filtering:**
   - Apply case-insensitive name search if keyword provided
   - Combine with relationship filtering for precise results

4. **Data Assembly:**
   - Load partner company base information
   - Eager load `partnerCompanyTeamList` with nested `team` data
   - Apply pagination and sorting (alphabetical by name)

5. **Response Processing:**
   - Transform entity data to plain objects
   - Exclude internal prefixes and sensitive fields
   - Merge team relationship data for client consumption

### Business Use Cases

#### 1. Site-Based Partner Discovery
**Scenario:** Construction site manager needs to find partner companies for attendance management

```typescript
// Frontend Usage Example
const searchSitePartners = async (siteUUID: string, searchTerm?: string) => {
  const params = new URLSearchParams({
    tongPlaceUUID: siteUUID,
    page: '1',
    count: '20'
  });
  
  if (searchTerm) {
    params.append('keyword', searchTerm);
  }
  
  return await apiClient.get(`/v1/tong-place-attendances/search-partner-company?${params}`);
};
```

#### 2. Contractor-Managed Partner Search
**Scenario:** Contractor administrator managing partner company relationships

```typescript
// Search contractor's partner companies
const searchContractorPartners = async (contractorUUID: string) => {
  return await apiClient.get('/v1/tong-place-attendances/search-partner-company', {
    params: {
      contractorUUID,
      page: 1,
      count: 50
    }
  });
};
```

#### 3. Attendance Management Integration
**Workflow Integration:**
1. User selects construction site or contractor context
2. System calls partner company search API
3. User selects appropriate partner company from results
4. Selected partner company used for attendance record creation
5. Team information enables specific work assignment tracking

### Performance Considerations

**Database Query Optimization:**
- Indexed queries on UUID relationships
- Eager loading of team relationships to minimize N+1 problems
- Alphabetical sorting for consistent user experience
- Pagination to manage large result sets

**Search Performance:**
- Keyword search uses database LIKE operations (consider full-text search for large datasets)
- Relationship joins optimized through proper indexing
- Result caching potential for frequently accessed site/contractor combinations

## Integration Examples

### Frontend Integration

#### React/TypeScript Example
```typescript
interface PartnerCompanySearchResult {
  partnerCompany: PartnerCompany[];
  count: number;
}

interface PartnerCompany {
  uuid: string;
  name: string;
  address?: string;
  email?: string;
  phone?: string;
  partnerCompanyTeamList: PartnerCompanyTeam[];
}

interface PartnerCompanyTeam {
  uuid: string;
  name: string;
  description?: string;
  team: {
    uuid: string;
    name: string;
    description?: string;
  };
}

const PartnerCompanySelector: React.FC = () => {
  const [partners, setPartners] = useState<PartnerCompany[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const searchPartners = async (siteUUID: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/v1/tong-place-attendances/search-partner-company?tongPlaceUUID=${siteUUID}&keyword=${searchTerm}&page=1&count=20`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to search partner companies');
      }
      
      const data: PartnerCompanySearchResult = await response.json();
      setPartners(data.partnerCompany);
    } catch (error) {
      console.error('Partner company search error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="partner-search">
      <input
        type="text"
        placeholder="협력사 검색..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      
      {loading ? (
        <div>검색 중...</div>
      ) : (
        <div className="partner-list">
          {partners.map(partner => (
            <div key={partner.uuid} className="partner-item">
              <h3>{partner.name}</h3>
              <p>{partner.address}</p>
              <div className="teams">
                {partner.partnerCompanyTeamList.map(team => (
                  <span key={team.uuid} className="team-badge">
                    {team.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
```

#### Mobile App Integration
```typescript
// React Native / Expo example
import { useQuery } from '@tanstack/react-query';

const usePartnerCompanySearch = (params: {
  tongPlaceUUID?: string;
  contractorUUID?: string;
  keyword?: string;
  page?: number;
  count?: number;
}) => {
  return useQuery({
    queryKey: ['partnerCompanies', params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      Object.entries(params).forEach(([key, value]) => {
        if (value) {
          searchParams.append(key, String(value));
        }
      });

      const response = await fetch(
        `/v1/tong-place-attendances/search-partner-company?${searchParams}`,
        {
          headers: {
            'Authorization': `Bearer ${await getStoredToken()}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Partner search failed');
      }

      return response.json();
    },
    enabled: !!(params.tongPlaceUUID || params.contractorUUID)
  });
};
```

### Backend Integration

#### Service Layer Integration Example
```typescript
// Attendance service integration
@Injectable()
export class AttendanceWorkflowService {
  constructor(
    private readonly partnerCompaniesService: PartnerCompaniesService
  ) {}

  async getAvailablePartnersForSite(tongPlaceUUID: string, keyword?: string) {
    const searchQuery = new GetPartnerCompanyQueryDto();
    searchQuery.tongPlaceUUID = tongPlaceUUID;
    searchQuery.keyword = keyword;
    searchQuery.page = 1;
    searchQuery.count = 50;

    const result = await this.partnerCompaniesService
      .getPartnerCompanyWithTongPlaceUUIDWithContractorUUID(searchQuery);

    return {
      partners: result.partnerCompany.map(partner => ({
        uuid: partner.uuid,
        name: partner.name,
        teams: partner.partnerCompanyTeamList.map(team => ({
          uuid: team.uuid,
          name: team.name,
          baseTeamName: team.team.name
        }))
      })),
      totalCount: result.count
    };
  }

  async createAttendanceWithPartner(attendanceData: {
    userUUID: string;
    tongPlaceUUID: string;
    partnerCompanyUUID: string;
    teamUUID?: string;
  }) {
    // Validate partner company exists and is associated with site
    const partnerSearch = await this.getAvailablePartnersForSite(
      attendanceData.tongPlaceUUID
    );
    
    const validPartner = partnerSearch.partners.find(
      p => p.uuid === attendanceData.partnerCompanyUUID
    );
    
    if (!validPartner) {
      throw new BadRequestException('Invalid partner company for this site');
    }

    // Proceed with attendance creation...
  }
}
```

## Error Handling & Troubleshooting

### Common Integration Issues

#### 1. Parameter Validation Errors
**Problem:** API returns 400 Bad Request
**Solutions:**
- Ensure exactly one of `tongPlaceUUID` or `contractorUUID` is provided
- Validate UUID format (36-character UUID v4)
- Check pagination parameters are positive integers

#### 2. Empty Results
**Problem:** API returns empty partner company array
**Potential Causes:**
- No partner companies associated with specified UUID
- Search keyword too restrictive
- Partner companies soft-deleted or inactive

**Debug Steps:**
```typescript
// Debug empty results
const debugPartnerSearch = async (params: SearchParams) => {
  // 1. Try without keyword filter
  const withoutKeyword = await searchPartners({
    ...params,
    keyword: undefined
  });
  
  console.log('Results without keyword:', withoutKeyword.count);
  
  // 2. Check if UUID exists in system
  const relationshipCheck = await validateRelationships(params);
  
  // 3. Verify user has access to the specified resources
  const accessCheck = await checkUserAccess(params);
};
```

#### 3. Authentication Issues
**Problem:** 401 Unauthorized responses
**Solutions:**
- Verify JWT token is valid and not expired
- Ensure proper Bearer token format in Authorization header
- Check token has appropriate user permissions

#### 4. Performance Issues
**Problem:** Slow response times with large datasets
**Optimizations:**
- Implement result pagination with appropriate page sizes
- Use keyword filtering to narrow results
- Consider caching for frequently accessed partner lists
- Implement client-side debouncing for search inputs

### Monitoring & Alerting

**Key Metrics to Monitor:**
- Response time percentiles (p50, p95, p99)
- Error rate by response code
- Search result count distributions
- Popular search keywords and patterns

**Alert Conditions:**
- Error rate exceeding 5% over 5-minute period
- Response time p95 exceeding 2000ms
- Unusual empty result patterns indicating data issues

## Related APIs & Workflows

### Prerequisite APIs
- **User Authentication:** `POST /auth/login` - Required for JWT token
- **Site/Contractor Validation:** Various APIs to verify UUID parameters exist and user has access

### Downstream APIs
- **Attendance Creation:** `POST /v1/tong-place-attendances` - Uses selected partner company for attendance records
- **Team Management:** Partner company team APIs for detailed team operations
- **Permission Management:** APIs for managing partner company access and permissions

### Workflow Integration Points

#### 1. Attendance Management Workflow
```
1. User selects construction site → 2. Search partner companies (THIS API) → 
3. Select partner & team → 4. Create attendance record → 5. Track work progress
```

#### 2. Partnership Management Workflow
```
1. Contractor admin login → 2. Search managed partners (THIS API) → 
3. Review partnership details → 4. Manage permissions → 5. Update relationships
```

#### 3. Site Operations Workflow
```
1. Site manager access → 2. Discover site partners (THIS API) → 
3. Coordinate work assignments → 4. Monitor team activities → 5. Generate reports
```

---

**API Version:** v1
**Last Updated:** 2024-08-29
**Documentation Version:** 1.0
**Endpoint Status:** ✅ Active & Stable