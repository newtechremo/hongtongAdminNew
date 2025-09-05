# GET /v1/tong-place-attendances/search-contractor-job-title

## Overview

**Endpoint**: `GET /v1/tong-place-attendances/search-contractor-job-title`  
**Purpose**: Search contractor job titles for attendance management  
**Priority**: MEDIUM  
**Domain**: Business Operations Admin  
**Version**: v1

### Business Context

This endpoint provides a comprehensive search functionality for contractor job titles within the construction site attendance management system. It supports the critical business workflow of role-based attendance tracking by allowing users to search and retrieve available job titles for contractors at construction sites.

The endpoint integrates with the broader attendance management ecosystem, enabling:
- **Role-Based Attendance**: Linking specific job titles to attendance records
- **Construction Site Management**: Supporting job title assignment for site-specific roles
- **Business Operations**: Facilitating contractor role management and workforce planning
- **Compliance Tracking**: Ensuring proper job title classification for construction industry requirements

## Authentication & Authorization

### Required Authentication
- **Bearer Token**: JWT authentication via `Authorization: Bearer <token>`
- **Guard Chain**: 
  - `HealthStatusCheckGuard`: System health verification
  - `JWTUserGuard`: JWT token validation and user authentication
  - `EmergencySirenGuard`: Emergency state validation

### User Permissions
- **User Type**: Regular authenticated users
- **Access Level**: Standard user access (no admin privileges required)
- **Scope**: Access to contractor job titles for attendance management purposes

## Request Specification

### HTTP Method & URL
```http
GET /v1/tong-place-attendances/search-contractor-job-title
```

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `contractorUUID` | string | **Required** | UUID of the contractor to search job titles for | Must be valid UUID v4 format |
| `keyword` | string | Optional | Search keyword to filter job titles by position or occupation | Max length: 1000 characters |
| `count` | number | Optional | Number of items per page | Default: 20, inherited from pagination |
| `page` | number | Optional | Page number for pagination | Default: 1, inherited from pagination |

#### Parameter Details

**contractorUUID**
- **Format**: UUID v4 (e.g., `550e8400-e29b-41d4-a716-446655440000`)
- **Purpose**: Identifies the specific contractor whose job titles are being searched
- **Business Logic**: Links to contractor entity in the system
- **Validation**: String validation with UUID v4 format check

**keyword**
- **Search Scope**: Searches both `position` and `occupation` fields in job titles
- **Search Type**: Partial match using SQL LIKE operator with wildcards
- **Case Sensitivity**: Case-insensitive search
- **Examples**: 
  - "관리자" (searches positions and occupations containing "관리자")
  - "건축" (searches for construction-related job titles)

### Request Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## Response Specification

### Success Response (200 OK)

#### Response Structure
```json
{
  "jobTitle": [
    {
      "uuid": "string",
      "position": "string",
      "occupation": "string", 
      "category": 0,
      "default": boolean,
      "version": number,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "deletedAt": null
    }
  ],
  "count": number
}
```

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `jobTitle` | JobTitleDefaultSuccessResponse[] | Array of job title objects matching search criteria |
| `count` | number | Total count of matching job titles |

#### JobTitle Object Fields

| Field | Type | Description | Business Context |
|-------|------|-------------|------------------|
| `uuid` | string | Unique identifier for the job title | Primary key for job title entity |
| `position` | string \| null | Job position name (e.g., "현장소장", "안전관리자") | Hierarchical role in construction site |
| `occupation` | string \| null | Job occupation/trade (e.g., "건축", "토목", "전기") | Technical specialization area |
| `category` | JOB_TITLE_CATEGORY | Job title category enum value | Classification system for job types |
| `default` | boolean | Whether this is a default/system job title | Indicates if created by system or custom |
| `version` | number | Excel template version for job title | Template versioning for data consistency |
| `createdAt` | string (ISO 8601) | Job title creation timestamp | Audit trail information |
| `updatedAt` | string (ISO 8601) | Last update timestamp | Audit trail information |
| `deletedAt` | null | Soft deletion timestamp (null if active) | Paranoid deletion pattern |

#### Job Title Categories

The `category` field uses the `JOB_TITLE_CATEGORY` enum:

| Value | Name | Description |
|-------|------|-------------|
| 0 | POSITION | 직책 (Hierarchical positions) |
| 1 | ARCHITECTURE | 직종-건축 (Architecture trades) |
| 2 | CIVIL_ENGINEERING | 직종-토목 (Civil engineering trades) |
| 3 | PLANT | 직종-플랜트 (Plant/Industrial trades) |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "error": "Invalid UUID format for contractorUUID"
}
```

#### 401 Unauthorized  
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Invalid or expired JWT token"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden", 
  "error": "Insufficient permissions"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Not Found",
  "error": "Contractor not found"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests",
  "error": "Rate limit exceeded"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error",
  "error": "An unexpected error occurred"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service Unavailable", 
  "error": "Temporary service disruption"
}
```

## Business Logic & Workflow

### Search Algorithm

1. **Contractor Validation**: 
   - Validates contractor existence using `contractorUUID`
   - Throws 404 error if contractor not found

2. **Query Construction**:
   - Builds TypeORM query with contractor relationship
   - Applies keyword filtering if provided
   - Uses `SearchContractorJobTitleByKeywordConditionBuilder` for complex conditions

3. **Keyword Search Logic**:
   ```typescript
   // Searches both position and occupation fields
   const keywordConditions = [
     { jobTitle: { position: Like(`%${keyword}%`) } },
     { jobTitle: { occupation: Like(`%${keyword}%`) } }
   ];
   ```

4. **Result Processing**:
   - Orders results by job title category (ascending)
   - Applies pagination (skip/take)
   - Resolves job title relationships
   - Returns job title entities (not contractor job title entities)

### Data Transformation

The service performs a critical transformation:
- **Input**: ContractorJobTitle entities (many-to-many relationship)
- **Output**: JobTitle entities (for attendance system compatibility)
- **Reason**: Attendance system expects JobTitle UUIDs, not ContractorJobTitle UUIDs

```typescript
// Transforms contractor job titles to job titles
const contractorJobTitle = await Promise.all(
  jobTitle.map(async (item) => {
    return await item.jobTitle;
  }),
);
```

### Attendance Integration

This endpoint directly supports attendance management workflows:

1. **Attendance Creation**: Job titles from this endpoint are used when creating attendance records
2. **Role Assignment**: Enables assigning specific roles to contractors for attendance tracking
3. **Reporting**: Supports attendance analytics by job title categories
4. **Compliance**: Ensures proper job classification for construction industry regulations

## Construction Industry Context

### Job Title Classification System

The endpoint supports construction industry-specific job classification:

**Position Types (category: 0)**
- Management roles: 현장소장, 공사팀장, 작업팀장
- Supervisory roles: 감독, 반장, 조장
- Administrative roles: 안전관리자, 품질관리자

**Trade Specializations**
- **Architecture (category: 1)**: 건축, 인테리어, 마감
- **Civil Engineering (category: 2)**: 토목, 도로, 교량 
- **Plant (category: 3)**: 플랜트, 산업설비, 화학

### Compliance & Regulatory Support

- **Labor Law Compliance**: Proper job title classification for Korean labor regulations
- **Construction Industry Standards**: Adherence to construction industry job classifications
- **Safety Regulations**: Role-based safety responsibilities and requirements
- **Insurance Requirements**: Job title-based insurance and liability coverage

## Usage Examples

### Example 1: Search All Job Titles for Contractor
```http
GET /v1/tong-place-attendances/search-contractor-job-title?contractorUUID=550e8400-e29b-41d4-a716-446655440000&count=50&page=1

Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "jobTitle": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "position": "현장소장",
      "occupation": null,
      "category": 0,
      "default": true,
      "version": 1,
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z",
      "deletedAt": null
    },
    {
      "uuid": "456e7890-e89b-12d3-a456-426614174001", 
      "position": null,
      "occupation": "건축",
      "category": 1,
      "default": true,
      "version": 1,
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z",
      "deletedAt": null
    }
  ],
  "count": 2
}
```

### Example 2: Search with Keyword Filter
```http
GET /v1/tong-place-attendances/search-contractor-job-title?contractorUUID=550e8400-e29b-41d4-a716-446655440000&keyword=관리자&count=20&page=1

Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "jobTitle": [
    {
      "uuid": "789e0123-e89b-12d3-a456-426614174002",
      "position": "안전관리자", 
      "occupation": null,
      "category": 0,
      "default": true,
      "version": 1,
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z",
      "deletedAt": null
    },
    {
      "uuid": "012e3456-e89b-12d3-a456-426614174003",
      "position": "품질관리자",
      "occupation": null,
      "category": 0,
      "default": true,
      "version": 1,
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z", 
      "deletedAt": null
    }
  ],
  "count": 2
}
```

### Example 3: Empty Result Set
```http
GET /v1/tong-place-attendances/search-contractor-job-title?contractorUUID=550e8400-e29b-41d4-a716-446655440000&keyword=nonexistent&count=20&page=1

Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "jobTitle": [],
  "count": 0
}
```

## Integration Points

### Database Relationships

```
ContractorJobTitle (Many-to-Many Junction Table)
├── contractor (ManyToOne) → Contractor
└── jobTitle (ManyToOne) → JobTitle
```

### Related Endpoints

1. **Attendance Creation**:
   - `POST /v1/tong-place-attendances`: Uses job title UUIDs from this endpoint
   - `POST /v1/tong-place-attendances/qr-attendance`: QR-based attendance with job titles

2. **Job Title Management**:
   - `GET /v1/job-titles`: System-wide job title management
   - `PATCH /v1/job-titles/creator`: Job title creation management

3. **Contractor Management**:
   - `GET /v1/contractors/infos`: Contractor information
   - `GET /v1/contractors/search-tong-place/:contractorUUID`: Contractor site relationships

### Service Dependencies

- **ContractorJobTitlesService**: Core business logic for job title search
- **ContractorsService**: Contractor entity management
- **JobTitlesService**: Job title entity management
- **AttendancesService**: Integration with attendance creation workflows

## Performance Considerations

### Database Query Optimization

- **Indexing**: Ensure proper indexes on:
  - `contractor_job_titles.contractorUUID`
  - `job_titles.position` and `job_titles.occupation` (for keyword search)
  - `job_titles.category` (for ordering)

- **Query Structure**: 
  - Uses `findAndCount()` for efficient pagination
  - Includes proper `select` clauses to minimize data transfer
  - Orders by category for consistent results

### Pagination

- **Default Page Size**: 20 items per page
- **Maximum Recommendations**: Consider implementing maximum page size limits
- **Performance Impact**: Large contractors with many job titles should use pagination

### Caching Strategy

Consider implementing caching for:
- **Contractor Job Title Lists**: Cache frequently accessed contractor job titles
- **Default Job Titles**: System default job titles rarely change
- **Category Mappings**: Job title category information

## Error Handling & Monitoring

### Common Error Scenarios

1. **Invalid Contractor UUID**:
   - **Cause**: Non-existent or malformed contractor UUID
   - **Response**: 400 Bad Request or 404 Not Found
   - **Resolution**: Validate contractor existence before search

2. **Authentication Failures**:
   - **Cause**: Invalid/expired JWT tokens
   - **Response**: 401 Unauthorized
   - **Resolution**: Token refresh or re-authentication

3. **Database Connection Issues**:
   - **Cause**: Database unavailability or timeout
   - **Response**: 503 Service Unavailable
   - **Resolution**: Database reconnection and retry logic

### Monitoring Recommendations

- **Response Time Tracking**: Monitor search performance for large contractors
- **Error Rate Monitoring**: Track authentication and validation errors
- **Usage Analytics**: Monitor search keyword patterns for optimization
- **Database Performance**: Track query execution times and database load

## Security Considerations

### Data Protection

- **Access Control**: JWT-based authentication ensures proper user verification
- **Data Filtering**: Users only see job titles for authorized contractors
- **Input Validation**: Comprehensive validation of UUID format and keyword length

### Rate Limiting

- **Throttling**: Built-in rate limiting via `TooManyRequestsResponse`
- **Abuse Prevention**: Guards against excessive search requests
- **Resource Protection**: Prevents database overload from automated requests

### Audit Trail

- **Request Logging**: All search requests should be logged for audit purposes
- **Access Tracking**: Monitor who accesses which contractor job titles
- **Data Usage**: Track search patterns for compliance and optimization

## Business Value & Use Cases

### Primary Use Cases

1. **Attendance Management**:
   - Assign specific job titles to contractors during attendance check-in
   - Support role-based attendance reporting and analytics
   - Enable construction site workforce management

2. **Contractor Administration**:
   - Manage contractor job title assignments
   - Support HR and administrative workflows
   - Enable organizational structure management

3. **Compliance Reporting**:
   - Generate job title-based compliance reports
   - Support labor law and construction industry regulation adherence
   - Enable safety role assignment and tracking

### Business Benefits

- **Improved Workforce Management**: Clear job title classification and assignment
- **Enhanced Compliance**: Proper role classification for regulatory requirements  
- **Better Analytics**: Role-based attendance and performance analytics
- **Operational Efficiency**: Streamlined contractor job title management

## Version History & Changelog

### Current Version: v1.0
- **Release Date**: Initial implementation
- **Features**:
  - Contractor job title search functionality
  - Keyword-based filtering
  - Pagination support
  - JWT authentication
  - Job title category classification

### Future Enhancements (Planned)
- **Advanced Search**: Multiple keyword support and advanced filtering
- **Bulk Operations**: Batch job title assignment capabilities
- **API Versioning**: Support for multiple API versions
- **Performance Optimization**: Enhanced caching and query optimization

## Related Documentation

- [Job Title Management APIs](../job-title-management/README.md)
- [Attendance Management System](../attendance-management/README.md)
- [Contractor Management APIs](../contractor-management/README.md)
- [Authentication & Authorization Guide](../../authentication/README.md)
- [Business Operations Admin APIs](./README.md)

---

**Documentation Version**: 1.0  
**Last Updated**: 2025-08-29  
**Reviewed By**: API Documentation Team  
**Status**: Complete