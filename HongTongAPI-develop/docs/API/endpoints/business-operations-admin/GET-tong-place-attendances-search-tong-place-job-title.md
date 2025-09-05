# GET `/v1/tong-place-attendances/search-tong-place-job-title`

## API Overview

**Endpoint:** `GET /v1/tong-place-attendances/search-tong-place-job-title`  
**Authentication:** JWT User Token (Bearer)  
**Authorization:** User authentication required  
**Purpose:** Search and retrieve construction site-specific job titles for TongPlace attendance management and role assignment workflows

## Business Context

This endpoint provides access to TongPlace (construction site) specific job titles that are available for attendance tracking and role assignment. Unlike general contractor job titles, TongPlace job titles are site-specific roles that support construction site operations, attendance management, and organizational workflow coordination.

### Key Business Functions
- **Site-Specific Role Management**: Access job titles specific to construction site operations
- **Attendance Integration**: Job titles that integrate with TongPlace attendance tracking systems
- **Construction Workflow Support**: Roles that support site management and operational workflows
- **Partner Company Integration**: Job titles available for partner companies operating at the construction site

## Technical Implementation

### Route Definition
```typescript
@ApiQuery({
  type: GetTongPlaceJobTitleQueryDto,
})
@ApiBearerAuth('authorization')
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
@Get('/search-tong-place-job-title')
async getTongPlaceJobTitle(
  @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
  query: GetTongPlaceJobTitleQueryDto,
) {
  return await this.tongPlaceJobTitlesService.getTongPlaceJobTitle(query);
}
```

## Authentication & Authorization

### Required Guards
- **HealthStatusCheckGuard**: Ensures system health status
- **JWTUserGuard**: Validates user authentication token
- **EmergencySirenGuard**: Emergency system status check

### Token Requirements
- **Authorization Header**: `Bearer <JWT_TOKEN>`
- **Token Type**: User access token
- **Token Subject**: `ACCESS_TOKEN`
- **Required Claims**: Valid user UUID in token payload

## Request Parameters

### Query Parameters

| Parameter | Type | Required | Description | Validation Rules |
|-----------|------|----------|-------------|------------------|
| `tongPlaceUUID` | string | ✅ **Yes** | Construction site UUID for job title search | Must be valid UUID v4 format |
| `keyword` | string | ❌ No | Search keyword for filtering job titles | Max length: 1000 characters |
| `count` | number | ❌ No | Number of items per page | Default: 20, Max: configurable |
| `page` | number | ❌ No | Page number for pagination | Default: 1, Min: 1 |

### Request Query DTO Structure
```typescript
export class GetTongPlaceJobTitleQueryDto extends PageNation {
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string; // Construction site UUID (required)
  
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string; // Search keyword (optional)
  
  // Inherited from PageNation
  count?: number; // Items per page (default: 20)
  page?: number;  // Page number (default: 1)
}
```

## Business Logic & Search Algorithm

### TongPlace Job Title System
1. **Site-Specific Association**: Job titles are linked to specific construction sites (TongPlaces)
2. **Partner Company Support**: Partner companies use TongPlace job titles instead of their own organizational roles
3. **Attendance Integration**: Job titles support attendance tracking and role-based workflows
4. **Construction Industry Context**: Specialized roles for construction site operations

### Search Implementation
```typescript
async getTongPlaceJobTitle(query: GetTongPlaceJobTitleQueryDto, queryRunner?: QueryRunner) {
  const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
  const whereBuilder = new SearchTongPlaceJobTitleByKeywordConditionBuilder();
  
  // Set TongPlace constraint
  whereBuilder.setTongPlaceCondition(query.tongPlaceUUID);
  
  // Apply keyword search if provided
  if (query.keyword) {
    whereBuilder.setKeywordFilterCondition(query.keyword);
  }
  
  const where = whereBuilder.build();
  
  // Execute search with pagination and sorting
  const [jobTitle, count] = await this.findAndCount({
    select: TongPlaceJobTitleWithJobTitleSelect,
    where,
    skip: GetPageNo(query.page) * pageItemCount,
    take: pageItemCount,
    order: {
      jobTitle: {
        category: 'ASC', // Sort by job title category
      },
    },
    relations: {
      jobTitle: true, // Include related job title details
    },
  }, queryRunner);
  
  // Extract job titles for response
  const tongPlaceJobTitle = await Promise.all(
    jobTitle.map(async (item) => {
      return await item.jobTitle;
    }),
  );
  
  return { jobTitle: tongPlaceJobTitle, count };
}
```

### Keyword Search Logic
The search algorithm supports keyword matching across multiple job title fields:

```typescript
setKeywordFilterCondition(keyword: string) {
  if (!keyword) return this;
  
  const keywordConditions = [
    { jobTitle: { position: Like(`%${keyword}%`) } },    // Search in position field
    { jobTitle: { occupation: Like(`%${keyword}%`) } },  // Search in occupation field
  ];
  
  // Combine with TongPlace filter
  const tongPlaceJobTitleWhere = keywordConditions.map((condition) => {
    return {
      ...this.where, // Include tongPlace UUID constraint
      ...condition,  // Add keyword search condition
    };
  }).flat();
  
  this.where = tongPlaceJobTitleWhere;
}
```

## Response Structure

### Success Response Format
```json
{
  "jobTitle": [
    {
      "id": 123,
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T09:00:00.000Z",
      "deletedAt": null,
      "position": "현장소장",
      "occupation": "건축",
      "category": 0,
      "default": true,
      "version": 1
    },
    {
      "id": 124,
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "createdAt": "2024-01-15T09:05:00.000Z",
      "updatedAt": "2024-01-15T09:05:00.000Z",
      "deletedAt": null,
      "position": "안전관리자",
      "occupation": "안전관리",
      "category": 0,
      "default": true,
      "version": 1
    }
  ],
  "count": 15
}
```

### Response Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `jobTitle` | Array | List of job titles available at the construction site |
| `jobTitle[].id` | number | Internal job title ID |
| `jobTitle[].uuid` | string | Unique job title identifier |
| `jobTitle[].createdAt` | datetime | Creation timestamp |
| `jobTitle[].updatedAt` | datetime | Last modification timestamp |
| `jobTitle[].deletedAt` | datetime/null | Soft deletion timestamp |
| `jobTitle[].position` | string/null | Position title (직책) |
| `jobTitle[].occupation` | string/null | Occupation type (직종) |
| `jobTitle[].category` | number | Job title category (see categories below) |
| `jobTitle[].default` | boolean | Whether this is a default system job title |
| `jobTitle[].version` | number | Excel template version reference |
| `count` | number | Total number of matching job titles |

### Job Title Categories

| Category Value | Description | Korean |
|----------------|-------------|---------|
| `0` | Position | 직책 |
| `1` | Architecture | 직종-건축 |
| `2` | Civil Engineering | 직종-토목 |
| `3` | Plant | 직종-플랜트 |

## Data Model Relationships

### Entity Relationship Structure
```typescript
// TongPlaceJobTitle Entity (Junction Table)
@Entity()
export class TongPlaceJobTitle extends RemoBaseParanoidEntity {
  @ManyToOne(() => JobTitle)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'jobTitleUUID',
  })
  jobTitle: Promise<JobTitle>;
  
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceJobTitleList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceUUID',
  })
  tongPlace: Promise<TongPlace>;
}

// JobTitle Entity (Core Job Title Data)
@Entity()
export class JobTitle extends RemoBaseParanoidEntity implements IJobTitle {
  @Column({ nullable: true })
  position: string; // Position title
  
  @Column({ nullable: true })
  occupation: string; // Occupation type
  
  @Column({ nullable: false })
  category: JOB_TITLE_CATEGORY; // Category classification
  
  @Column({ nullable: false, default: false })
  default: boolean; // System default flag
  
  @Column({ nullable: true })
  version: number; // Template version
}
```

## Integration with Construction Site Operations

### TongPlace Attendance Workflow Integration
1. **Attendance Creation**: Job titles are used when creating attendance records for construction sites
2. **Role-Based Permissions**: Different job titles may have different permission levels for site operations
3. **Partner Company Integration**: Partner companies use TongPlace job titles for their workers
4. **Reporting & Analytics**: Job title data supports attendance analytics and reporting

### Construction Industry Context
- **Site Management Roles**: Construction site specific management positions
- **Safety Roles**: Safety-related positions required at construction sites
- **Technical Roles**: Specialized technical positions for different construction types
- **Operational Roles**: Day-to-day operational positions for site work

## Error Handling

### Common Error Responses

#### 400 Bad Request - Invalid TongPlace UUID
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message Invalid authorization",
  "type": "COMMON_MEMBER"
}
```

#### 401 Unauthorized - Invalid/Expired Token
```json
{
  "statusCode": 401,
  "message": "Un Authorized Request Description",
  "type": "COMMON_MEMBER"
}
```

#### 404 Not Found - TongPlace Not Found
```json
{
  "statusCode": 404,
  "message": "Not Found Response Message tong place.",
  "type": "COMMON_MEMBER"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error Response Message",
  "type": "COMMON_MEMBER"
}
```

## Usage Examples

### Basic Job Title Search
```bash
curl -X GET \
  "https://api.hongtong.com/v1/tong-place-attendances/search-tong-place-job-title?tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Keyword Search with Pagination
```bash
curl -X GET \
  "https://api.hongtong.com/v1/tong-place-attendances/search-tong-place-job-title?tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000&keyword=현장&count=10&page=1" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Search for Safety-Related Positions
```bash
curl -X GET \
  "https://api.hongtong.com/v1/tong-place-attendances/search-tong-place-job-title?tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000&keyword=안전" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Business Workflow Integration

### Attendance Management Integration
1. **Role Selection**: Users select from available TongPlace job titles during attendance check-in
2. **Permission Assignment**: Job titles determine what actions users can perform at the construction site
3. **Reporting Integration**: Job title data is used in attendance reports and analytics
4. **Site Organization**: Job titles help organize site personnel and management hierarchy

### Partner Company Workflow
1. **Unified Job Titles**: Partner companies use TongPlace job titles instead of their own organizational roles
2. **Site Integration**: Ensures consistent role management across all organizations at a construction site
3. **Permission Consistency**: Standardized permissions based on TongPlace job title assignments
4. **Reporting Uniformity**: Consistent reporting across different partner companies

## Performance Considerations

### Database Query Optimization
- **Indexed Search**: Searches use database indexes on `tongPlaceUUID` for fast filtering
- **Relation Loading**: Efficient loading of job title details through optimized select statements
- **Pagination**: Built-in pagination prevents large result sets from impacting performance
- **Keyword Indexing**: Position and occupation fields should be indexed for keyword search performance

### Caching Recommendations
- **Static Data**: Job title data changes infrequently and can be cached
- **Site-Specific Caching**: Consider caching job title lists per construction site
- **Cache Invalidation**: Invalidate cache when job titles are added or modified for a site

## Security Considerations

### Data Access Control
- **Site-Specific Data**: Users can only access job titles for construction sites they have permissions for
- **Authentication Required**: All requests require valid user authentication tokens
- **Emergency Override**: Emergency siren guard provides additional security layer
- **Health Checks**: System health validation before processing requests

### Input Validation
- **UUID Validation**: TongPlace UUID must be valid UUID v4 format
- **Keyword Length**: Search keyword limited to prevent abuse
- **Pagination Limits**: Page size limits prevent excessive data retrieval
- **SQL Injection Prevention**: Parameterized queries prevent SQL injection attacks

## API Rate Limiting

The endpoint is subject to standard API rate limiting policies:
- **Authenticated Users**: Standard rate limits apply based on user tier
- **Throttling**: Built-in throttling prevents abuse
- **Emergency Mode**: Rate limits may be modified during emergency situations

## Related Documentation

### Related Endpoints
- [`GET /v1/tong-place-attendances/search-contractor`](/docs/API/endpoints/business-operations-admin/GET-tong-place-attendances-search-contractor.md) - Search contractors for attendance
- [`GET /v1/tong-place-attendances/search-partner-company`](/docs/API/endpoints/business-operations-admin/GET-tong-place-attendances-search-partner-company.md) - Search partner companies for attendance
- [`POST /v1/tong-place-attendances`](/docs/API/endpoints/attendance-management/POST-tong-place-attendances.md) - Create attendance record

### System Architecture
- [TongPlace Management System](/docs/domains/DOMAIN_D23_WORKPLACE_CREATION_WORKFLOW_MANAGEMENT.md)
- [Job Title Management System](/docs/domains/DOMAIN_D30_JOB_TITLE_OCCUPATION_MANAGEMENT.md)
- [Attendance Management Core](/docs/domains/DOMAIN_D15_ATTENDANCE_MANAGEMENT_CORE.md)

---

*This documentation was generated for the HongTong API construction site management system. For additional support or questions, please contact the development team.*