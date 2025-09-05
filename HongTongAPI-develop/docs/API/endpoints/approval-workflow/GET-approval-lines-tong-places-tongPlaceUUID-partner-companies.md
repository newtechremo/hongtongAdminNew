# GET /v1/approval-lines/tong-places/:tongPlaceUUID/partner-companies

## Overview
Search partner companies available for creating approval lines in a specific construction site (TongPlace). This API enables users to find and select partner companies when setting up approval workflows for construction documentation and safety processes.

## Endpoint Details
- **URL**: `/v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies`
- **Method**: `GET`
- **Version**: `v1`
- **Content-Type**: `application/json`

## Authentication & Authorization

### Authentication
- **Type**: Bearer Token (JWT)
- **Header**: `Authorization: Bearer <token>`
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - JWT token validation
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based access control

### Authorization Roles
The API uses hierarchical role-based access control with the following permissions:

| Entity Type | Allowed Roles | Hierarchy Strength |
|-------------|---------------|-------------------|
| **Contractor** | OWNER, CO_OWNER, MANAGER | 0 (Highest Priority) |
| **Partner Company** | OWNER, CO_OWNER, MANAGER | 1 (Medium Priority) |
| **TongPlace** | OWNER, CO_OWNER, MANAGER | 2 (Lowest Priority) |

**Access Pattern**: Users must have one of the specified roles in the target TongPlace to search partner companies for approval line creation.

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ | Unique identifier of the construction site to search partner companies for |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `keyword` | string | ❌ | `""` | Search keyword for partner company name filtering (0-1000 characters) |
| `page` | number | ❌ | `1` | Page number for pagination |
| `count` | number | ❌ | `20` | Number of items per page |

### Request Example
```http
GET /v1/approval-lines/tong-places/123e4567-e89b-12d3-a456-426614174000/partner-companies?keyword=steel&page=1&count=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Response Specification

### Success Response (200 OK)
```json
{
  "partnerCompanies": [
    {
      "uuid": "987fcdeb-51a2-43d1-9c4b-123456789abc",
      "name": "Steel Construction Partners",
      "businessRegistrationNumber": "123-45-67890",
      "representativeName": "Kim Steel Manager",
      "phoneNumber": "02-1234-5678",
      "address": "Seoul, Korea",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-20T14:30:00.000Z",
      "deletedAt": null
    }
  ],
  "totalCount": 25
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `partnerCompanies` | Array | List of partner companies matching search criteria |
| `partnerCompanies[].uuid` | string (UUID) | Unique identifier of the partner company |
| `partnerCompanies[].name` | string | Official name of the partner company |
| `partnerCompanies[].businessRegistrationNumber` | string | Business registration number |
| `partnerCompanies[].representativeName` | string | Name of the company representative |
| `partnerCompanies[].phoneNumber` | string | Contact phone number |
| `partnerCompanies[].address` | string | Registered business address |
| `partnerCompanies[].createdAt` | string (ISO 8601) | Record creation timestamp |
| `partnerCompanies[].updatedAt` | string (ISO 8601) | Last update timestamp |
| `partnerCompanies[].deletedAt` | string/null | Soft delete timestamp (null if active) |
| `totalCount` | number | Total number of partner companies matching the search criteria |

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request. Invalid request parameters.",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized. Invalid or expired token.",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden. Insufficient permissions to access this resource.",
  "error": "Forbidden"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout. The request took too long to process.",
  "error": "Request Timeout"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict. Resource conflict detected.",
  "error": "Conflict"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests. Rate limit exceeded.",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error. An unexpected error occurred.",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable.",
  "error": "Service Unavailable"
}
```

## Business Logic & Validation

### Search Criteria
1. **TongPlace Association**: Only partner companies that are connected/joined to the specified TongPlace are returned
2. **Name-based Search**: The `keyword` parameter filters partner companies by name using partial matching
3. **Pagination**: Results are paginated using standard page/count parameters
4. **Active Companies Only**: Only non-deleted partner companies are included in results

### Access Control Logic
1. **Role Verification**: User must have OWNER, CO_OWNER, or MANAGER role in:
   - The contractor organization, OR
   - A partner company associated with the TongPlace, OR
   - The TongPlace itself
2. **Hierarchy Enforcement**: Role hierarchy determines access priority (Contractor > Partner Company > TongPlace)

## Use Cases

### Primary Use Case
- **Approval Line Setup**: When creating approval workflows for construction documentation (risk assessments, TBM, safety education), users need to select appropriate partner companies to include in the approval process.

### Secondary Use Cases
- **Workflow Planning**: Construction managers can view available partner companies to plan approval hierarchies
- **Partner Discovery**: Finding specific partner companies within a construction site for approval line configuration

## Integration Notes

### Related APIs
- **POST /v1/approval-lines/:tongPlaceUUID** - Uses selected partner companies to create approval lines
- **GET /v1/approval-lines/search/authorized-person** - Searches for authorized persons within selected partner companies

### Database Operations
- **Query Scope**: Searches through `PartnerCompanyJoinToTongPlace` relationships
- **Transaction**: Read-only operation with transaction wrapper for consistency
- **Performance**: Optimized for paginated results with indexed partner company names

### Data Consistency
- **Real-time Results**: Returns current state of partner company associations
- **Soft Delete Awareness**: Excludes soft-deleted partner companies from results
- **Permission Sync**: Results reflect current role assignments and permissions

## Rate Limiting
- **Standard Rate Limits Apply**: Subject to system-wide throttling mechanisms
- **Redis-based Storage**: Rate limiting state maintained in Redis for distributed scaling

## Monitoring & Logging
- **Request Logging**: All search requests are logged for audit purposes
- **Error Tracking**: Failed requests are tracked with detailed error context
- **Performance Metrics**: Response times and search patterns are monitored

## Implementation Notes

### Service Layer
```typescript
// Core service method
partnerCompanyJoinToTongPlacesService.searchPartnerCompaniesForCreateApproveLineDto(
  paramsDto,
  queryRunner
)
```

### Security Considerations
- **Input Validation**: All parameters validated using class-validator decorators
- **SQL Injection Prevention**: Using parameterized queries through TypeORM
- **Access Logging**: All access attempts logged for security monitoring

### Performance Optimization
- **Database Indexing**: Partner company names and TongPlace associations are indexed
- **Query Optimization**: Efficient joins between partner companies and TongPlace relationships
- **Caching Strategy**: Results may be cached for frequently accessed TongPlaces