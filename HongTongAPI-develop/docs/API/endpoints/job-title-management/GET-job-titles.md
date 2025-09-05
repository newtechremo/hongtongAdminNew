# GET /v1/job-titles

## Overview | 개요

**공통 직책/직종 템플릿 조회 API** - Retrieves standardized job title and occupation templates for Korean construction industry workforce management. This public API provides the foundation for consistent HR management across all construction sites, contractors, and partner companies.

**시스템에서 관리하는 기본 직책/직종 템플릿 목록을 조회하는 API입니다.** 건설 현장에서 사용하는 표준화된 직책 및 직종 정보를 제공하여 일관성 있는 인사 관리를 지원합니다.

## Technical Specification

- **Controller**: `JobTitlesController`
- **Route**: `GET /v1/job-titles`
- **Method**: `GET`
- **Authentication**: ❌ Not Required (Public API)
- **Authorization**: ❌ None Required
- **Guards**: None
- **Content-Type**: `application/json`

## Business Logic | 비즈니스 로직

### Core Functionality
This endpoint retrieves default job title templates from the database that serve as standardized templates for:

- **Construction Management Positions** (시공관리직): Site managers, project coordinators, safety officers
- **Architecture Occupations** (건축직종): Architects, structural engineers, building specialists
- **Civil Engineering Occupations** (토목직종): Civil engineers, infrastructure specialists, earthwork experts
- **Plant Engineering Occupations** (플랜트직종): Industrial plant engineers, mechanical specialists, process engineers

### Korean Construction Industry Context
이 API는 한국 건설 산업의 표준화된 직책 체계를 반영합니다:
- **직책 (Position)**: Management and supervisory roles within construction hierarchy
- **건축 직종 (Architecture)**: Building construction specialized occupations
- **토목 직종 (Civil Engineering)**: Infrastructure and earthwork specialized occupations  
- **플랜트 직종 (Plant Engineering)**: Industrial facility specialized occupations

### Database Operations

#### Primary Query
```typescript
// From job-title-default-templates.provider.ts
const DefaultJobTitles = await dataSource
  .getRepository(JobTitle)
  .find({ where: { default: true } });
```

#### Entity Structure
The API returns JobTitle entities with the following structure:
- `position`: 직책 (Management position name)
- `occupation`: 직종 (Specialized occupation name)  
- `category`: Category enum (POSITION=0, ARCHITECTURE=1, CIVIL_ENGINEERING=2, PLANT=3)
- `default`: Boolean flag indicating template status
- `version`: Excel template version number

## Request Specification

### HTTP Request
```http
GET /v1/job-titles HTTP/1.1
Host: api.hongtong.com
Content-Type: application/json
```

### Query Parameters
**None** - This endpoint accepts no query parameters.

### Request Headers
```http
Content-Type: application/json
Accept: application/json
```

## Response Specification

### Success Response (200 OK)
```typescript
interface JobTitleTemplate {
  uuid: string;
  position: string | null;        // 직책 (예: "현장소장", "안전관리자")
  occupation: string | null;      // 직종 (예: "건축기사", "토목기사")  
  category: JOB_TITLE_CATEGORY;   // 0: 직책, 1: 건축, 2: 토목, 3: 플랜트
  default: boolean;               // true for template entries
  version: number;                // Template version number
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

interface JobTitleResponse {
  // Array of default job title templates
  [index: number]: JobTitleTemplate;
}
```

### Real Response Example
```json
[
  {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "position": "현장소장",
    "occupation": null,
    "category": 0,
    "default": true,
    "version": 1,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z",
    "deletedAt": null
  },
  {
    "uuid": "550e8400-e29b-41d4-a716-446655440001", 
    "position": null,
    "occupation": "건축기사",
    "category": 1,
    "default": true,
    "version": 1,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z", 
    "deletedAt": null
  }
]
```

### Category Mappings
| Category Value | Enum | Korean Name | Description |
|---|---|---|---|
| 0 | POSITION | 직책 | Management and supervisory positions |
| 1 | ARCHITECTURE | 건축 | Building construction occupations |  
| 2 | CIVIL_ENGINEERING | 토목 | Infrastructure and earthwork occupations |
| 3 | PLANT | 플랜트 | Industrial facility occupations |

## Error Responses

### Internal Server Error (500)
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

### Service Unavailable (503)
```json
{
  "statusCode": 503, 
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Usage Examples

### Basic Request
```bash
curl -X GET \
  "https://api.hongtong.com/v1/job-titles" \
  -H "Content-Type: application/json"
```

### JavaScript/TypeScript Example
```typescript
interface JobTitleTemplate {
  uuid: string;
  position: string | null;
  occupation: string | null;
  category: number;
  default: boolean;
  version: number;
}

async function getJobTitleTemplates(): Promise<JobTitleTemplate[]> {
  const response = await fetch('https://api.hongtong.com/v1/job-titles', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

// Usage
getJobTitleTemplates()
  .then(templates => {
    console.log('Available job title templates:', templates);
    // Process templates for UI dropdown or form options
  })
  .catch(error => {
    console.error('Failed to fetch job title templates:', error);
  });
```

### Integration Workflow
1. **Frontend Form Population**: Use templates to populate dropdown menus in user registration forms
2. **Validation**: Validate user-provided job titles against available templates  
3. **Standardization**: Ensure consistent job title naming across the platform
4. **Analytics**: Generate reports based on standardized job categories

## Related APIs

### Job Title Creation
- **[PATCH /v1/job-titles/:creator](./PATCH-job-titles-creator.md)** - Create custom job titles for contractors or TongPlaces
- Parameters: `:creator` can be `CONTRACTOR` or `TONG_PLACE`

### Contractor Job Title Management  
- **GET /v1/contractors/:contractorUUID/job-titles** - Get contractor-specific job titles
- **POST /v1/contractors/:contractorUUID/job-titles** - Create contractor job title

### TongPlace Job Title Management
- **GET /v1/tong-places/:tongPlaceUUID/job-titles** - Get site-specific job titles
- **POST /v1/tong-places/:tongPlaceUUID/job-titles** - Create site job title

## Business Rules

### Template Usage
- Templates serve as the foundation for all job title management
- Custom job titles must align with template categories  
- Templates cannot be modified through this API (read-only)
- Templates are maintained through database migrations

### Category Classification
- **직책 (Position)**: Management roles with supervisory responsibilities
- **건축 직종 (Architecture)**: Building construction specialized roles
- **토목 직종 (Civil Engineering)**: Infrastructure specialized roles  
- **플랜트 직종 (Plant)**: Industrial facility specialized roles

## Implementation Notes

### Performance Considerations
- Templates are loaded at application startup via provider pattern
- Results are cached in memory for optimal performance
- No database query per request after initial load
- Suitable for high-frequency public API access

### Data Consistency
- Templates are synchronized across all application instances
- Version numbers track template evolution over time
- Default flag ensures only active templates are returned

### Migration Management
- New templates added through TypeORM migrations
- Template versioning supports backward compatibility
- Soft deletion preserves historical data integrity

---

**Status**: ✅ Verified  
**Priority**: High - Core HR Functionality  
**Last Updated**: 2024-08-29  
**API Version**: v1

*이 문서는 HongTong API v1.0 기준으로 작성되었습니다.*