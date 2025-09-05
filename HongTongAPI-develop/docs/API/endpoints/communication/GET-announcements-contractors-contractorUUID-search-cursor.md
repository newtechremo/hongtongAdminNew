# GET /v1/announcements/contractors/{contractorUUID}/search/cursor

## Overview

**High Priority API**: Advanced contractor announcement search with cursor-based pagination for optimal performance and real-time data consistency. This endpoint provides full-text search capabilities across announcement titles and descriptions with efficient cursor navigation through large result sets.

**Route**: `GET /v1/announcements/contractors/{contractorUUID}/search/cursor`

**Authentication**: Requires JWT User Authentication with emergency siren guard protection

**Use Case**: Critical search functionality that allows contractors to efficiently search through announcements with cursor-based navigation for optimal performance in mobile and web applications.

## Technical Implementation

### Route Definition
```typescript
@Get('/contractors/:contractorUUID/search/cursor')
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
async searchAnnouncementsByCursor(
  @RequestParam() params: SearchAnnouncementsParamsDto,
  @RequestQuery() query: SearchAnnouncementsByCursorQueryDto,
)
```

### Security Guards
- **HealthStatusCheckGuard**: System health verification
- **JWTUserGuard**: User authentication validation
- **EmergencySirenGuard**: Emergency situation access control

## Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Unique identifier of the contractor organization |

**Validation**: Must be a valid UUID v4 format

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `tongPlaceUUID` | string (UUID v4) | No | - | Optional workplace filter for site-specific searches |
| `keyword` | string | No | "" | Search term for full-text search across titles and descriptions |
| `cursor` | string (MongoDB ObjectId) | No | - | Cursor position for pagination navigation |
| `count` | number | No | 20 | Number of results to return (max limit applied) |
| `announcementType` | enum | No | - | Filter by announcement type |

#### Announcement Types

| Value | Description |
|-------|-------------|
| `CONTRACTOR_ANNOUNCEMENT` | General contractor announcements |
| `TONG_PLACE_ANNOUNCEMENT` | Site-specific announcements (admin-only creation) |
| `HEAD_QUARTERS_ANNOUNCEMENT` | Headquarters announcements (always visible, FCM sent regardless of attendance) |

### Query Parameter Details

#### Search Functionality
- **keyword**: Case-insensitive full-text search across:
  - Announcement titles (`title` field)
  - Announcement descriptions (`description` field)
- **Empty/null keyword**: Returns all announcements (filtered by other parameters)
- **Search logic**: Uses MongoDB regex with case-insensitive flag (`/keyword/i`)

#### Cursor-Based Pagination
- **First request**: Omit `cursor` parameter (returns first page)
- **Subsequent requests**: Use `_id` of last item from previous response
- **Cursor direction**: Always searches backwards in time (`{ _id: { $lt: cursor } }`)
- **Sorting**: Results sorted by `_id` in descending order (newest first)

## Response Format

### Success Response (200 OK)

```json
{
  "announcements": [
    {
      "_id": "64a7b8c9d1e2f3a4b5c6d7e8",
      "contractor": {
        "uuid": "contractor-uuid-here",
        "name": "Construction Company Ltd"
      },
      "tongPlace": {
        "uuid": "tongplace-uuid-here", 
        "name": "Seoul Construction Site"
      },
      "title": "Safety Meeting Tomorrow",
      "description": "Important safety briefing for all workers",
      "authorName": "김현수",
      "authorUUID": "author-uuid",
      "jobTitle": "현장소장",
      "announcementType": "TONG_PLACE_ANNOUNCEMENT",
      "targetAudience": "TONG_PLACE_ALL_MEMBER",
      "createdAt": "2024-01-15T09:30:00.000Z",
      "updatedAt": "2024-01-15T09:30:00.000Z"
    }
  ],
  "totalCount": 156
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `announcements` | array | Array of matching announcement documents |
| `totalCount` | number | **Important**: Dynamic count representing approximate remaining results after cursor position |

#### Important Note on totalCount
- For cursor-based searches, `totalCount` represents the **estimated remaining results** after the current cursor position
- This count changes dynamically as new announcements are created or search criteria change
- **Do not use for pagination UI indicators** - use array length instead
- Suitable for "load more" functionality but not precise page calculations

### Announcement Object Structure

```typescript
interface AnnouncementResponse {
  _id: string;                    // MongoDB ObjectId
  contractor: {
    uuid: string;
    name: string;
  };
  tongPlace: {
    uuid: string;
    name: string;
  };
  partnerCompany?: {              // Optional for partner company announcements
    uuid: string;
    name: string;
  };
  title: string;                  // Searchable field
  description: string;            // Searchable field
  authorName: string;
  authorUUID: string;
  jobTitle: string;
  announcementType: AnnouncementType;
  targetAudience: string;
  eachAgency?: object;           // Present for EACH_AGENCY type
  targetAudiencePermission: string[];
  images?: string[];             // Optional image attachments
  additionalFiles?: object[];    // Optional file attachments
  createdAt: string;            // ISO datetime
  updatedAt: string;            // ISO datetime
}
```

## Search Algorithm Details

### Search Filter Logic

#### Without tongPlaceUUID (Global Contractor Search)
```typescript
{
  $or: [
    {
      'contractor.uuid': contractorUUID,
      title: { $regex: keyword, $options: 'i' },
      _id: { $lt: cursor },
      deletedAt: { $exists: false }
    },
    {
      'contractor.uuid': contractorUUID,
      description: { $regex: keyword, $options: 'i' },
      _id: { $lt: cursor },
      deletedAt: { $exists: false }
    }
  ]
}
```

#### With tongPlaceUUID (Site-Specific Search)
```typescript
{
  $or: [
    {
      'contractor.uuid': contractorUUID,
      'tongPlace.uuid': tongPlaceUUID,
      title: { $regex: keyword, $options: 'i' },
      _id: { $lt: cursor },
      deletedAt: { $exists: false }
    },
    {
      'contractor.uuid': contractorUUID,
      'tongPlace.uuid': tongPlaceUUID,
      description: { $regex: keyword, $options: 'i' },
      _id: { $lt: cursor },
      deletedAt: { $exists: false }
    }
  ]
}
```

### Performance Optimizations

1. **MongoDB Indexes**: Compound indexes on frequently queried fields
2. **Cursor Efficiency**: ObjectId-based cursors provide consistent performance
3. **Regex Optimization**: Case-insensitive regex with proper indexing
4. **Soft Delete Filter**: Excludes deleted announcements efficiently

## Usage Examples

### 1. Initial Search Request

```bash
GET /v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/search/cursor?keyword=안전&count=20
Authorization: Bearer jwt-token-here
```

**Description**: Search for announcements containing "안전" (safety) in title or description

### 2. Paginated Search Request

```bash
GET /v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/search/cursor?keyword=안전&cursor=64a7b8c9d1e2f3a4b5c6d7e8&count=20
Authorization: Bearer jwt-token-here
```

**Description**: Continue searching from the specified cursor position

### 3. Site-Specific Search

```bash
GET /v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/search/cursor?tongPlaceUUID=660f9500-f3ac-42e5-b827-556766550001&keyword=회의
Authorization: Bearer jwt-token-here
```

**Description**: Search for "회의" (meeting) announcements within a specific workplace

### 4. Filtered Type Search

```bash
GET /v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/search/cursor?announcementType=HEAD_QUARTERS_ANNOUNCEMENT&keyword=공지
Authorization: Bearer jwt-token-here
```

**Description**: Search for headquarters announcements containing "공지" (notice)

### 5. Browse All Announcements (No Keyword)

```bash
GET /v1/announcements/contractors/550e8400-e29b-41d4-a716-446655440000/search/cursor?count=50
Authorization: Bearer jwt-token-here
```

**Description**: Retrieve all announcements for the contractor (first 50)

## Implementation Considerations

### Cursor-Based Pagination Benefits

1. **Consistent Performance**: O(log n) cursor-based queries vs O(n) offset-based
2. **Real-time Consistency**: No duplicate/missing results when data changes
3. **Memory Efficiency**: No need to track total pages or complex state
4. **Mobile Optimization**: Perfect for infinite scroll and "load more" patterns

### Search Performance Characteristics

- **MongoDB Regex Performance**: Optimized for prefix and contains searches
- **Index Utilization**: Compound indexes on contractor.uuid, tongPlace.uuid, and text fields
- **Result Consistency**: Cursor ensures stable pagination even with concurrent modifications
- **Memory Usage**: Fixed memory footprint regardless of result set size

### Error Handling Patterns

```typescript
// Invalid cursor handling
if (cursor && !ObjectId.isValid(cursor)) {
  throw new BadRequestException('Invalid cursor format');
}

// Empty results handling
if (announcements.length === 0) {
  return {
    announcements: [],
    totalCount: 0
  };
}
```

## API Integration Best Practices

### Frontend Implementation

```typescript
class AnnouncementSearchService {
  private cursor: string | null = null;
  private hasMore: boolean = true;

  async searchAnnouncements(keyword: string, loadMore: boolean = false) {
    const params = new URLSearchParams({
      keyword,
      count: '20'
    });
    
    if (loadMore && this.cursor) {
      params.append('cursor', this.cursor);
    } else {
      this.cursor = null;
    }

    const response = await fetch(`/v1/announcements/contractors/${contractorUUID}/search/cursor?${params}`);
    const data = await response.json();
    
    // Update cursor for next page
    if (data.announcements.length > 0) {
      this.cursor = data.announcements[data.announcements.length - 1]._id;
      this.hasMore = data.announcements.length === 20; // Full page indicates more data
    } else {
      this.hasMore = false;
    }

    return data;
  }
}
```

### Mobile App Integration

```typescript
// React Native infinite scroll example
const useAnnouncementSearch = (contractorUUID: string) => {
  const [announcements, setAnnouncements] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const searchAnnouncements = async (keyword: string, append: boolean = false) => {
    if (loading) return;
    
    setLoading(true);
    try {
      const response = await searchAPI({
        keyword,
        cursor: append ? cursor : null,
        count: 20
      });
      
      const newAnnouncements = append 
        ? [...announcements, ...response.announcements]
        : response.announcements;
        
      setAnnouncements(newAnnouncements);
      
      if (response.announcements.length > 0) {
        setCursor(response.announcements[response.announcements.length - 1]._id);
        setHasMore(response.announcements.length === 20);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return { announcements, searchAnnouncements, hasMore, loading };
};
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid contractor UUID format",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired JWT token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Access denied during emergency situation",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found",
  "error": "Not Found"
}
```

## Performance Benchmarks

| Scenario | Expected Response Time | Notes |
|----------|----------------------|-------|
| First page (no cursor) | < 200ms | With proper indexing |
| Cursor-based navigation | < 150ms | Consistent performance |
| Full-text search (short keyword) | < 300ms | Depends on index coverage |
| Full-text search (long keyword) | < 500ms | Regex complexity impact |
| Large result sets (1000+ items) | < 200ms | Cursor maintains performance |

## Security Considerations

1. **Access Control**: User must belong to the contractor organization
2. **Data Isolation**: Results filtered by contractor UUID automatically
3. **Emergency Override**: EmergencySirenGuard can restrict access during emergencies
4. **Soft Delete Protection**: Deleted announcements are never returned
5. **Input Sanitization**: Keywords are properly escaped for regex queries

## Related Endpoints

- `GET /v1/announcements/contractors/{contractorUUID}/search/page` - Page-based search (legacy)
- `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/cursor` - Single announcement with comments
- `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` - Create announcement

## Testing Scenarios

### Functional Tests
1. Search with various keywords (Korean, English, special characters)
2. Cursor pagination through large result sets
3. Site-specific filtering functionality
4. Announcement type filtering
5. Empty search results handling

### Performance Tests
1. Large keyword searches (1000+ character keywords)
2. Deep pagination (50+ pages via cursor)
3. Concurrent search requests
4. Search during high announcement creation activity

### Security Tests
1. Invalid contractor UUID access attempts
2. Cross-contractor data access attempts
3. Malicious keyword injection attempts
4. Emergency siren activation during search

---

**Last Updated**: 2025-08-29  
**API Version**: v1  
**Documentation Version**: 1.0