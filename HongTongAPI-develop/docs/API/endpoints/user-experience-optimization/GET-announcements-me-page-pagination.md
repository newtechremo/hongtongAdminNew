# GET /announcements/me/page - User Announcement Page Pagination

## Overview

**Category:** Medium Priority UX Improvement API  
**Priority Level:** Medium  
**UX Impact:** High - Traditional pagination with precise page control for user announcements  
**Client Type:** Web Application & Administrative Interface Optimized  

This API provides traditional page-based pagination for user-specific announcements, ideal for administrative interfaces and web applications requiring precise page navigation and total count information.

## API Details

| **Attribute** | **Details** |
|---------------|-------------|
| **Endpoint** | `GET /announcements/me/page` |
| **HTTP Method** | GET |
| **Content-Type** | application/json |
| **Authentication** | Bearer Token (JWT) |
| **Authorization** | User Authentication Required |
| **Rate Limiting** | Applied |

## Authentication & Authorization

### Required Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Guards
- **HealthStatusCheckGuard**: System health verification
- **JWTUserGuard**: User authentication verification
- **EmergencySirenGuard**: Emergency state validation

### User Permissions
- **Scope**: User-specific announcements only
- **Data Privacy**: Announcements delivered only to authenticated user
- **Access Control**: Based on user's organizational affiliations

## Request Parameters

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number to retrieve (1-based indexing) |
| `count` | number | No | 20 | Number of announcements per page |
| `keyword` | string | No | - | Search keyword for announcement title filtering |

### Query Parameter Details

#### Pagination Parameters
```typescript
interface PagePaginationQuery {
  page?: number;      // Default: 1, Min: 1
  count?: number;     // Default: 20, Range: 1-100
  keyword?: string;   // Title search functionality
}
```

#### Page Navigation Patterns
- **First Page**: `page=1` or omit parameter
- **Specific Page**: `page=N` where N is desired page number
- **Large Datasets**: Use reasonable `count` values (20-50)

## Response Format

### Success Response (200 OK)

```typescript
interface PageAnnouncementResponse {
  announcements: AnnouncementItem[];
  totalCount: number; // Exact total count for pagination calculation
}

interface AnnouncementItem {
  _id: string;                    // MongoDB ObjectId
  title: string;                  // Announcement title
  content: string;                // Announcement content
  announcementType: string;       // Type classification
  createdAt: string;              // ISO datetime
  updatedAt: string;              // ISO datetime
  isRead: boolean;                // User read status
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  targetAudience: string[];       // Target user groups
  author: {
    uuid: string;
    name: string;
    role: string;
  };
  attachments?: {
    files?: FileAttachment[];
    images?: ImageAttachment[];
  };
}
```

### Example Success Response
```json
{
  "announcements": [
    {
      "_id": "64f1234567890abcdef12345",
      "title": "현장 출입 보안 강화 안내",
      "content": "9월 1일부터 모든 현장 출입 시 신분증 및 출입증 동시 확인을 실시합니다.",
      "announcementType": "SECURITY_NOTICE",
      "createdAt": "2024-08-28T09:30:00.000Z",
      "updatedAt": "2024-08-28T09:30:00.000Z",
      "isRead": false,
      "priority": "MEDIUM",
      "targetAudience": ["ALL_USERS"],
      "author": {
        "uuid": "admin-uuid-456",
        "name": "보안관리자",
        "role": "SECURITY_MANAGER"
      }
    },
    {
      "_id": "64f1234567890abcdef12346",
      "title": "작업 일정 변경 공지",
      "content": "태풍 경보로 인해 8월 29일 야외 작업이 실내 작업으로 변경됩니다.",
      "announcementType": "SCHEDULE_CHANGE",
      "createdAt": "2024-08-28T08:15:00.000Z",
      "updatedAt": "2024-08-28T08:15:00.000Z",
      "isRead": true,
      "priority": "HIGH",
      "targetAudience": ["CONTRACTOR", "PARTNER_COMPANY"],
      "author": {
        "uuid": "manager-uuid-789",
        "name": "현장관리자",
        "role": "SITE_MANAGER"
      },
      "attachments": {
        "images": [
          {
            "uuid": "image-uuid-123",
            "originalName": "변경된_작업계획.jpg",
            "mimeType": "image/jpeg",
            "size": 1024768,
            "thumbnailUrl": "https://hongtongstorage.s3.ap-northeast-2.amazonaws.com/.../thumb",
            "fullUrl": "https://hongtongstorage.s3.ap-northeast-2.amazonaws.com/..."
          }
        ]
      }
    }
  ],
  "totalCount": 156
}
```

### Pagination Metadata Calculation
```typescript
interface PaginationInfo {
  currentPage: number;        // Current page number
  totalPages: number;         // Total number of pages
  totalCount: number;         // Total number of items
  itemsPerPage: number;       // Items per page
  hasNextPage: boolean;       // Whether next page exists
  hasPreviousPage: boolean;   // Whether previous page exists
}

// Client-side calculation example
const calculatePagination = (response, currentPage, itemsPerPage) => ({
  currentPage,
  totalPages: Math.ceil(response.totalCount / itemsPerPage),
  totalCount: response.totalCount,
  itemsPerPage,
  hasNextPage: currentPage * itemsPerPage < response.totalCount,
  hasPreviousPage: currentPage > 1
});
```

### Error Responses

#### 400 Bad Request - Invalid Page
```json
{
  "statusCode": 400,
  "message": "Page number must be greater than 0",
  "error": "Bad Request",
  "details": {
    "field": "page",
    "provided": 0,
    "expected": "positive integer"
  }
}
```

#### 404 Not Found - Page Out of Range
```json
{
  "statusCode": 404,
  "message": "Page not found - exceeds available data",
  "error": "Not Found",
  "details": {
    "requestedPage": 25,
    "maxPage": 8,
    "totalCount": 156
  }
}
```

## UX Optimization Features

### Web Application Benefits
1. **Precise Navigation**: Jump to specific pages directly
2. **Total Count Display**: Show "Showing X-Y of Z results"
3. **Page Size Control**: Flexible items per page settings
4. **Bookmarkable URLs**: Page state can be saved in URL parameters

### Administrative Interface Features
1. **Bulk Operations**: Select items across known page boundaries
2. **Export Planning**: Calculate export scope based on total count
3. **Performance Predictability**: Consistent query performance for administrative tools
4. **Progress Indicators**: Show exact progress through large datasets

## Implementation Recommendations

### Web Client Best Practices

#### Basic Pagination Implementation
```typescript
interface PaginationState {
  currentPage: number;
  itemsPerPage: number;
  totalCount: number;
  announcements: AnnouncementItem[];
}

const loadPage = async (page: number, itemsPerPage: number = 20) => {
  const response = await fetch(
    `/announcements/me/page?page=${page}&count=${itemsPerPage}`
  );
  
  const { announcements, totalCount } = await response.json();
  
  return {
    announcements,
    totalCount,
    totalPages: Math.ceil(totalCount / itemsPerPage),
    currentPage: page
  };
};
```

#### Advanced Pagination Component
```typescript
const PaginationComponent = ({ 
  currentPage, 
  totalPages, 
  onPageChange 
}) => {
  const generatePageNumbers = () => {
    const delta = 2; // Show 2 pages before and after current
    const pages = [];
    
    for (let i = Math.max(1, currentPage - delta); 
         i <= Math.min(totalPages, currentPage + delta); 
         i++) {
      pages.push(i);
    }
    
    return pages;
  };

  return (
    <div className="pagination">
      <button 
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </button>
      
      {generatePageNumbers().map(page => (
        <button
          key={page}
          className={page === currentPage ? 'active' : ''}
          onClick={() => onPageChange(page)}
        >
          {page}
        </button>
      ))}
      
      <button 
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </button>
    </div>
  );
};
```

#### Search with Pagination
```typescript
const searchWithPagination = async (
  keyword: string, 
  page: number = 1, 
  itemsPerPage: number = 20
) => {
  const params = new URLSearchParams({
    page: page.toString(),
    count: itemsPerPage.toString()
  });
  
  if (keyword) params.append('keyword', keyword);
  
  const response = await fetch(`/announcements/me/page?${params}`);
  return await response.json();
};
```

### Performance Considerations
- **Recommended Page Size**: 20-50 items for web interfaces
- **Large Dataset Handling**: Consider cursor-based for datasets > 10,000 items
- **Caching Strategy**: Cache recent pages for better UX
- **Loading States**: Show loading indicators during page transitions

## Comparison with Cursor-Based Pagination

| Feature | Page-Based | Cursor-Based |
|---------|------------|--------------|
| **Total Count** | ✅ Accurate total count | ⚠️ Estimated count |
| **Random Access** | ✅ Jump to any page | ❌ Sequential only |
| **URL Bookmarking** | ✅ Page state in URL | ❌ Complex state management |
| **Real-time Updates** | ⚠️ Page shifts with new data | ✅ Stable positioning |
| **Large Dataset Performance** | ❌ Slower with large offsets | ✅ Consistent performance |
| **Administrative Tools** | ✅ Perfect for admin interfaces | ❌ Limited admin utility |

## Business Context

### Use Cases
1. **Administrative Dashboards**: Announcement management interfaces
2. **Audit and Compliance**: Review specific pages of announcement history
3. **Reporting Systems**: Generate reports with known page boundaries
4. **Data Export**: Calculate and manage large data exports
5. **Desktop Applications**: Traditional desktop application pagination patterns

### User Experience Benefits
- **Familiar Navigation**: Users expect traditional pagination in admin tools
- **Progress Indication**: Clear sense of position in dataset
- **Batch Processing**: Easier to process announcements in known batches
- **Search Results**: Better suited for filtered result navigation

## Integration Points

### Frontend Framework Integration
- **React**: Integrates with popular pagination libraries
- **Vue.js**: Compatible with Vue pagination components  
- **Angular**: Works with Angular Material pagination
- **Admin Templates**: Standard pagination pattern for admin dashboards

### State Management
- **URL State**: Page parameters can be stored in browser URL
- **Local Storage**: Cache recent pages for offline viewing
- **Session Storage**: Maintain pagination state during session
- **Redux/Vuex**: Centralized pagination state management

## Related Endpoints

- **GET /announcements/me/cursor** - Cursor-based pagination alternative
- **GET /announcements/search** - Global announcement search with pagination
- **POST /announcements/bulk-read** - Mark multiple announcements as read
- **GET /announcements/statistics** - Announcement analytics and insights

## Security Considerations

1. **Input Validation**: Page numbers and limits validated
2. **Rate Limiting**: Prevents pagination endpoint abuse
3. **User Isolation**: Only user-specific announcements returned
4. **Large Request Prevention**: Maximum page size limits enforced

## Testing Examples

### cURL Examples

#### First Page Request
```bash
curl -X GET \
  'https://api.hongtong.kr/announcements/me/page?page=1&count=20' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Specific Page Request
```bash
curl -X GET \
  'https://api.hongtong.kr/announcements/me/page?page=5&count=25' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Search with Pagination
```bash
curl -X GET \
  'https://api.hongtong.kr/announcements/me/page?keyword=안전&page=2&count=15' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

## Service Integration

### Backend Service Method
```typescript
// Service: AnnouncementsService.getMyAnnouncementsByPageNation()
async getMyAnnouncementsByPageNation(
  dto: FindMyAnnouncementsByPageNationDto,
  queryRunner: QueryRunner,
  session: ClientSession
): Promise<{ announcements: Announcement[]; totalCount: number }>;
```

### Controller Implementation
```typescript
@Get('/me/page')
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
async getProvidedMyAnnouncementsByPageNation(
  @RequestQuery() query: FindMyAnnouncementsByPageNationQueryDto,
  @Req() req: Request
) {
  const requester = req.decodedToken.user.user;
  const paramsDto = new FindMyAnnouncementsByPageNationDto();
  // ... parameter mapping
  
  return await this.announcementsService.getMyAnnouncementsByPageNation(
    paramsDto, queryRunner, session
  );
}
```

## Best Practices Summary

### When to Use Page-Based Pagination
- ✅ Administrative interfaces and dashboards
- ✅ Desktop web applications
- ✅ Reports and analytics interfaces  
- ✅ Data export and bulk operations
- ✅ Search results with filtering

### When to Use Cursor-Based Alternative
- ✅ Mobile applications
- ✅ Real-time data feeds
- ✅ Infinite scroll interfaces
- ✅ Large datasets (>10,000 items)
- ✅ Social media style feeds

---

**Documentation Status:** ✅ Complete  
**Last Updated:** 2024-08-28  
**Review Status:** Technical Review Required  
**Version:** 1.0.0  