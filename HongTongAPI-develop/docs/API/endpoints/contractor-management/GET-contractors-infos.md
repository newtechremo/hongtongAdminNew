# GET /v1/contractors/infos

**Verification Status**: ✅ Verified - 2025-08-29

## Overview

This API endpoint retrieves basic contractor information for authorized users. It allows users with appropriate permissions (OWNER, CO_OWNER, MANAGER) to access contractor details including business information, contact details, and approval status.

## Technical Specification

- **Controller**: `ContractorsController`
- **Service Method**: `contractorsService.findContractor()`
- **Route**: `GET /v1/contractors/infos`
- **API Version**: v1
- **Module**: `ContractorsModule`

## Request

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `contractorUUID` | string | Optional | Contractor UUID | Valid UUID v4 format |
| `businessRegisterNumber` | string | Optional | Business registration number | String |
| `name` | string | Optional | Contractor name | String |

### Query Parameter DTO
```typescript
export class FindContractorDto {
  contractorUUID?: string;  // UUID v4, optional
  businessRegisterNumber?: string;  // Optional
  name?: string;  // Optional
}
```

### Request Validation
- At least one query parameter should be provided
- If `contractorUUID` is provided, it must be a valid UUID v4 format
- User must have valid JWT token
- User must have appropriate role permissions for the contractor

## Response

### Success Response (200 OK)
```json
{
  "id": 123,
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2024-01-15T09:30:00.000Z",
  "updatedAt": "2024-01-15T10:45:00.000Z",
  "deletedAt": null,
  "version": 1,
  "name": "ABC Construction Co.",
  "allowState": "ALLOWED",
  "initializationState": 7,
  "address": "123 Construction Street",
  "addressDetail": "Building A, Floor 3",
  "longitude": 126.9784,
  "latitude": 37.5665,
  "email": "contact@abc-construction.com",
  "tel": "0212345678",
  "phone": "01012345678",
  "locale": "ko-KR",
  "businessRegisterNumber": "123-45-67890",
  "dunsNumber": "12-345-6789",
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://s3.amazonaws.com/bucket/contractor-logo.png",
  "businessRegisterNumberImg": "https://s3.amazonaws.com/bucket/business-reg.png",
  "ownerUUID": "550e8400-e29b-41d4-a716-446655440001"
}
```

### Response Schema
```typescript
export class ContractorDefaultSuccessResponse {
  id: number;
  uuid: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  version: number;
  name: string;
  allowState: PERMISSION_STATE;  // REQUESTED | ALLOWED | DISALLOWED
  initializationState: INITIALIZATION_STATE;  // Numeric enum
  address?: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  locale?: string;
  businessRegisterNumber: string;
  dunsNumber?: string;
  timeZoneLocale: TIME_ZONE;
  logoImg?: string;
  businessRegisterNumberImg?: string;
  ownerUUID: string;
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

### Permission Validation Flow
1. **JWT Token Validation**: Verify user authentication through `JWTUserGuard`
2. **Health Check**: Validate system health via `HealthStatusCheckGuard`  
3. **Role Authorization**: Check user permissions using `RoleGuard` with `RoleGuardDTOFactory`
4. **Contractor Access Rights**: Validate user has OWNER, CO_OWNER, or MANAGER role for the contractor

### Data Retrieval Process
1. Extract query parameters from request
2. Validate query parameter structure using `FindContractorDto`
3. Call `contractorsService.findContractor()` with validated parameters
4. Return contractor information with all business details

### Permission States
- **REQUESTED**: Contractor registration pending approval
- **ALLOWED**: Contractor approved and active
- **DISALLOWED**: Contractor access revoked

### Initialization States
The `initializationState` field tracks template data setup progress:
- **CREATED** (1): Initial state after creation
- **JOB_TITLE_INITIALIZED** (2): Job titles configured
- **RISK_CATEGORY_INITIALIZED** (4): Risk categories configured  
- **ALL_INITIALIZED** (7): All initialization complete

## Database Operations

### MySQL Operations
- **Primary Query**: Select from `contractor` table with optional filters
- **Joins**: May include related entities based on service implementation
- **Filters**: Applied based on provided query parameters (UUID, business number, name)

### Caching Strategy
- No explicit caching mentioned in the controller
- May leverage application-level caching through service layer

## Dependencies

### Internal Services
- `ContractorsService`: Main business logic for contractor operations
- `RoleGuard`: Authorization and permission validation
- `JWTUserGuard`: User authentication
- `HealthStatusCheckGuard`: System health validation

### External Services
- **Database**: MySQL for contractor data storage
- **Authentication**: JWT token validation system

### Guards and Interceptors
- `HealthStatusCheckGuard`: Ensures system availability
- `JWTUserGuard`: Validates JWT authentication
- `RoleGuard`: Enforces role-based access control

## Security Considerations

### Authentication Requirements
- Valid JWT Bearer token required
- Token must contain valid user information
- User must be authenticated and active

### Authorization Model
- Role-based access control (RBAC)
- User must have one of: OWNER, CO_OWNER, MANAGER roles
- Permissions validated against specific contractor resource
- Hierarchy strength set to 0 (no role hierarchy)

### Data Protection
- Sensitive business information returned
- Business registration documents may contain private data
- Contact information should be handled securely

### Rate Limiting
- Protected by throttling mechanisms
- Too Many Requests (429) responses for excessive usage

## Performance Considerations

### Database Performance
- Single contractor lookup by UUID is highly optimized
- Indexes on UUID, businessRegisterNumber, and name fields
- Consider query optimization for multiple parameter searches

### Response Size
- Contractor response includes comprehensive business data
- Logo and document URLs included but not binary data
- Response size typically under 2KB per contractor

### Caching Opportunities
- Contractor data changes infrequently
- Consider Redis caching for frequently accessed contractors
- Cache invalidation needed on contractor updates

## Usage Examples

### cURL Examples

#### Get Contractor by UUID
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/infos?contractorUUID=550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Get Contractor by Business Registration Number
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/infos?businessRegisterNumber=123-45-67890' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Get Contractor by Name
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/infos?name=ABC%20Construction%20Co.' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

### TypeScript Client Example

```typescript
interface ContractorQuery {
  contractorUUID?: string;
  businessRegisterNumber?: string;
  name?: string;
}

async function getContractorInfo(
  query: ContractorQuery,
  token: string
): Promise<ContractorDefaultSuccessResponse> {
  const queryParams = new URLSearchParams(
    Object.entries(query).filter(([_, value]) => value !== undefined)
  );
  
  const response = await fetch(
    `https://api.example.com/v1/contractors/infos?${queryParams}`,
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
const contractor1 = await getContractorInfo(
  { contractorUUID: '550e8400-e29b-41d4-a716-446655440000' },
  'your-jwt-token'
);

const contractor2 = await getContractorInfo(
  { businessRegisterNumber: '123-45-67890' },
  'your-jwt-token'
);
```

## Related Documentation

- [POST /v1/contractors/logo-img/:contractorUUID](./POST-contractors-logo-img-contractorUUID.md) - Logo image upload
- [PATCH /v1/contractors/update-infos](./PATCH-contractors-update-infos.md) - Contractor profile updates  
- [GET /v1/contractors/search-tong-place/:contractorUUID](./GET-contractors-search-tong-place-contractorUUID.md) - Associated TongPlaces
- [GET /v1/contractors/owner-and-co-owner/:contractorUUID](./GET-contractors-owner-and-co-owner-contractorUUID.md) - Permission management
- [Role-Based Access Control Documentation](../permission-management/) - RBAC system details
- [Authentication Documentation](../user-management/) - JWT authentication details

---
**작성일**: 2025-08-30  
**검수 상태**: ✅ **Verified - 2025-08-30**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /infos` confirmed in ContractorsController line 282
- **HTTP Method**: ✅ `@Get('/infos')` decorator verified
- **Guards Applied**: ✅ `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard` (line 281)
- **Role Configuration**: ✅ `@Roles` with `RoleGuardDTOFactory` for `OWNER`, `CO_OWNER`, `MANAGER` (lines 272-278)
- **Query Parameters**: ✅ `@RequestQuery` with `FindContractorDto` validation (line 284)
- **DTO Structure**: ✅ 100% field alignment with `FindContractorDto` (3 optional fields verified)
- **Field Validation**: ✅ `contractorUUID: @IsUUID(4)`, `businessRegisterNumber: @IsString`, `name: @IsString`
- **Service Integration**: ✅ `contractorsService.findContractor(query)` method call (line 287)
- **Korean Context**: ✅ Construction contractor business registration and Korean business requirements
- **Permission System**: ✅ RBAC with hierarchyStrength: 0 for contractor access control
- **Business Logic**: ✅ Contractor information retrieval with state and initialization tracking
- **Error Responses**: ✅ Standard HTTP status codes with appropriate response types