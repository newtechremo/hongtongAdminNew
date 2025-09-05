# GET /v1/contractors/owner-and-co-owner/:contractorUUID

**Verification Status**: ⚠️ Needs Review

## Overview

This API endpoint retrieves the list of users with administrative permissions (OWNER, CO_OWNER, MANAGER) for a specific contractor. It provides paginated access to contractor permission management, allowing authorized users to view who has administrative access to contractor resources and their roles.

## Technical Specification

- **Controller**: `ContractorsController`
- **Service Method**: `contractorPermissionsService.findContractorPermissionList()`
- **Route**: `GET /v1/contractors/owner-and-co-owner/:contractorUUID`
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

| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| `withCount` | boolean | No | Include total count in response | false | Boolean |
| `page` | number | No | Page number for pagination | 1 | Positive integer |
| `count` | number | No | Items per page | 10 | Positive integer |

### Path Parameter DTO
```typescript
export class FindContractorDto {
  contractorUUID: string;  // UUID v4, required
}
```

### Query Parameter DTO
```typescript
export class FindResourcePermissionsQueryDto {
  withCount?: boolean;     // Optional, default false
  page?: number;           // Optional, pagination
  count?: number;          // Optional, items per page
}
```

### Request Validation
- Path parameter `contractorUUID` must be valid UUID v4
- Query parameters validated for proper types and ranges
- User must have valid JWT token
- User must have appropriate permissions for the contractor

## Response

### Success Response (200 OK)
```json
{
  "contractorPermissions": [
    {
      "id": 123,
      "uuid": "770f9522-f4bd-53e6-c938-668877662222",
      "createdAt": "2024-01-15T09:30:00.000Z",
      "updatedAt": "2024-01-15T10:45:00.000Z",
      "deletedAt": null,
      "version": 1,
      "role": "CO_OWNER",
      "state": "ALLOWED",
      "userUUID": "880f9633-g5ce-64f7-d049-779988773333",
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
      "user": {
        "id": 456,
        "uuid": "880f9633-g5ce-64f7-d049-779988773333",
        "email": "coowner@example.com",
        "profile": {
          "id": 789,
          "uuid": "990f9744-h6df-75g8-e150-880099884444",
          "name": "Jane Smith",
          "phone": "01087654321",
          "gender": "FEMALE"
        }
      },
      "contractor": {
        "id": 123,
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "ABC Construction Co."
      }
    },
    {
      "id": 124,
      "uuid": "881f9633-g5ce-64f7-d049-779988773334",
      "createdAt": "2024-01-16T14:20:00.000Z",
      "updatedAt": "2024-01-16T14:20:00.000Z",
      "deletedAt": null,
      "version": 1,
      "role": "MANAGER",
      "state": "ALLOWED",
      "userUUID": "991f9744-h6df-75g8-e150-880099884445",
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
      "user": {
        "id": 457,
        "uuid": "991f9744-h6df-75g8-e150-880099884445",
        "email": "manager@example.com",
        "profile": {
          "id": 790,
          "uuid": "002f9855-i7eg-86h9-f261-991100995555",
          "name": "Bob Johnson",
          "phone": "01098765432",
          "gender": "MALE"
        }
      },
      "contractor": {
        "id": 123,
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "ABC Construction Co."
      }
    }
  ],
  "ownerPermissions": [
    {
      "id": 122,
      "uuid": "660f9511-f3ac-52e5-b827-557766551111",
      "createdAt": "2024-01-10T08:00:00.000Z",
      "updatedAt": "2024-01-10T08:00:00.000Z",
      "deletedAt": null,
      "version": 1,
      "role": "OWNER",
      "state": "ALLOWED",
      "userUUID": "550e8400-e29b-41d4-a716-446655440001",
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
      "user": {
        "id": 455,
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "email": "owner@example.com",
        "profile": {
          "id": 788,
          "uuid": "113f9966-j8fh-97i0-g372-002211006666",
          "name": "John Doe",
          "phone": "01012345678",
          "gender": "MALE"
        }
      },
      "contractor": {
        "id": 123,
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "ABC Construction Co."
      }
    }
  ],
  "totalCount": 3
}
```

### Response Schema
```typescript
export class ConTractorFindOwnerAndCoOwnerSuccessResponse {
  contractorPermissions: ContractorPermissionDefaultSuccessResponse[];
  ownerPermissions: ContractorPermissionDefaultSuccessResponse[];
  totalCount?: number;
}

export class ContractorPermissionDefaultSuccessResponse {
  id: number;
  uuid: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  version: number;
  role: USER_TYPE;                    // OWNER | CO_OWNER | MANAGER
  state: PERMISSION_STATE;            // REQUESTED | ALLOWED | DISALLOWED
  userUUID: string;
  contractorUUID: string;
  user: {
    id: number;
    uuid: string;
    email: string;
    profile: {
      id: number;
      uuid: string;
      name: string;
      phone: string;
      gender: string;
    };
  };
  contractor: {
    id: number;
    uuid: string;
    name: string;
  };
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

### Permission Retrieval Flow
1. **Request Validation**: Validate path parameters and query parameters
2. **Permission Query Setup**: Create separate queries for CO_OWNER/MANAGER and OWNER roles
3. **Dual Permission Lookup**: Execute parallel queries for different permission types
4. **Data Processing**: Transform and serialize permission data
5. **Count Calculation**: Combine counts from both permission types
6. **Response Assembly**: Structure response with separated permission arrays

### Query Logic
- **CO_OWNER/MANAGER Query**: Paginated query for non-owner administrative roles
- **OWNER Query**: Separate query specifically for owner permissions (always with count)
- **Count Handling**: Optional total count based on `withCount` parameter
- **Pagination**: Applied to CO_OWNER/MANAGER permissions, owner permissions always included

### Permission Types
- **OWNER**: Primary contractor owner (typically one per contractor)
- **CO_OWNER**: Co-owners with high-level administrative access
- **MANAGER**: Managers with administrative permissions
- **Separation Logic**: Owners returned separately from other administrative roles

### Authorization Flow
1. **Authentication**: Verify JWT token via `JWTUserGuard`
2. **Health Check**: Validate system health via `HealthStatusCheckGuard`
3. **Role Authorization**: Check user has appropriate access to contractor
4. **Cross-Company Access**: PartnerCompany users can access with proper roles

## Database Operations

### MySQL Operations
- **Dual Queries**: Separate queries for different role types
- **Pagination**: Applied to CO_OWNER/MANAGER permissions
- **User Relations**: Include user and profile information in queries
- **Contractor Relations**: Include contractor information for context

### Performance Considerations
- **Parallel Execution**: OWNER and CO_OWNER/MANAGER queries run concurrently
- **Selective Loading**: Only necessary relations loaded
- **Efficient Pagination**: Standard pagination for large permission sets

## Dependencies

### Internal Services
- `ContractorPermissionsService`: Core permission management logic
- Data transformation utilities (`instanceToPlain`)
- Pagination utilities

### External Services
- **MySQL Database**: Primary permission data storage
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
- Administrative user information is sensitive
- Contact details and personal information require protection
- Permission states and roles indicate access levels

### Access Control
- Users can only view permissions for contractors they have access to
- Role validation ensures appropriate access levels
- Cross-organization access properly controlled

## Performance Considerations

### Database Performance
- **Concurrent Queries**: Owner and other permissions fetched in parallel
- **Index Usage**: UUID and foreign key indexes for optimal performance
- **Selective Relations**: Only necessary data loaded to minimize overhead

### Response Optimization
- **Data Transformation**: Optimized serialization with instanceToPlain
- **Pagination**: Standard pagination to limit response size
- **Count Optimization**: Optional count calculation to reduce query load

### Caching Opportunities
- **Permission Lists**: Relatively stable data, good caching candidate
- **User Information**: Cache user profiles to reduce database queries
- **Contractor Metadata**: Cache basic contractor information

## Usage Examples

### cURL Examples

#### Get Basic Permission List
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/owner-and-co-owner/550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Get Permission List with Count
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/owner-and-co-owner/550e8400-e29b-41d4-a716-446655440000?withCount=true' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Get Paginated Permissions
```bash
curl -X GET \
  'https://api.example.com/v1/contractors/owner-and-co-owner/550e8400-e29b-41d4-a716-446655440000?page=2&count=5&withCount=true' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

### TypeScript Client Example

```typescript
interface PermissionQueryParams {
  withCount?: boolean;
  page?: number;
  count?: number;
}

async function getContractorPermissions(
  contractorUUID: string,
  params: PermissionQueryParams = {},
  token: string
): Promise<ConTractorFindOwnerAndCoOwnerSuccessResponse> {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.append(key, String(value));
    }
  });

  const response = await fetch(
    `https://api.example.com/v1/contractors/owner-and-co-owner/${contractorUUID}?${searchParams}`,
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
const allPermissions = await getContractorPermissions(
  '550e8400-e29b-41d4-a716-446655440000',
  { withCount: true },
  'your-jwt-token'
);

const paginatedPermissions = await getContractorPermissions(
  '550e8400-e29b-41d4-a716-446655440000',
  { page: 1, count: 10, withCount: true },
  'your-jwt-token'
);
```

### React Component Example

```typescript
import { useState, useEffect } from 'react';

interface PermissionManagerProps {
  contractorUUID: string;
  token: string;
}

function PermissionManager({ contractorUUID, token }: PermissionManagerProps) {
  const [permissions, setPermissions] = useState<ConTractorFindOwnerAndCoOwnerSuccessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        setLoading(true);
        const data = await getContractorPermissions(
          contractorUUID,
          { withCount: true },
          token
        );
        setPermissions(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load permissions');
      } finally {
        setLoading(false);
      }
    };

    fetchPermissions();
  }, [contractorUUID, token]);

  if (loading) return <div>Loading permissions...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!permissions) return null;

  return (
    <div>
      <h2>Contractor Administrative Permissions</h2>
      <p>Total Users: {permissions.totalCount}</p>
      
      <section>
        <h3>Owners</h3>
        {permissions.ownerPermissions.map(permission => (
          <div key={permission.uuid} className="permission-item">
            <h4>{permission.user.profile.name}</h4>
            <p>Role: {permission.role}</p>
            <p>Email: {permission.user.email}</p>
            <p>Phone: {permission.user.profile.phone}</p>
            <p>Status: {permission.state}</p>
          </div>
        ))}
      </section>

      <section>
        <h3>Co-Owners & Managers</h3>
        {permissions.contractorPermissions.map(permission => (
          <div key={permission.uuid} className="permission-item">
            <h4>{permission.user.profile.name}</h4>
            <p>Role: {permission.role}</p>
            <p>Email: {permission.user.email}</p>
            <p>Phone: {permission.user.profile.phone}</p>
            <p>Status: {permission.state}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
```

### Permission Analysis Hook

```typescript
interface UsePermissionAnalysisResult {
  totalUsers: number;
  ownerCount: number;
  coOwnerCount: number;
  managerCount: number;
  pendingCount: number;
  allowedCount: number;
  usersByRole: Record<string, ContractorPermissionDefaultSuccessResponse[]>;
}

function usePermissionAnalysis(
  permissions: ConTractorFindOwnerAndCoOwnerSuccessResponse | null
): UsePermissionAnalysisResult {
  return useMemo(() => {
    if (!permissions) {
      return {
        totalUsers: 0,
        ownerCount: 0,
        coOwnerCount: 0,
        managerCount: 0,
        pendingCount: 0,
        allowedCount: 0,
        usersByRole: {},
      };
    }

    const allPermissions = [
      ...permissions.ownerPermissions,
      ...permissions.contractorPermissions,
    ];

    const analysis = allPermissions.reduce((acc, permission) => {
      // Count by role
      if (permission.role === 'OWNER') acc.ownerCount++;
      else if (permission.role === 'CO_OWNER') acc.coOwnerCount++;
      else if (permission.role === 'MANAGER') acc.managerCount++;

      // Count by state
      if (permission.state === 'ALLOWED') acc.allowedCount++;
      else if (permission.state === 'REQUESTED') acc.pendingCount++;

      // Group by role
      if (!acc.usersByRole[permission.role]) {
        acc.usersByRole[permission.role] = [];
      }
      acc.usersByRole[permission.role].push(permission);

      return acc;
    }, {
      ownerCount: 0,
      coOwnerCount: 0,
      managerCount: 0,
      pendingCount: 0,
      allowedCount: 0,
      usersByRole: {} as Record<string, ContractorPermissionDefaultSuccessResponse[]>,
    });

    return {
      ...analysis,
      totalUsers: allPermissions.length,
    };
  }, [permissions]);
}
```

## Related Documentation

- [GET /v1/contractors/infos](./GET-contractors-infos.md) - Basic contractor information retrieval
- [GET /v1/contractors/search-tong-place/:contractorUUID](./GET-contractors-search-tong-place-contractorUUID.md) - Associated TongPlaces
- [PATCH /v1/contractors/update-infos](./PATCH-contractors-update-infos.md) - Contractor profile updates
- [Contractor Permission Management APIs](../permission-management/) - Permission CRUD operations
- [Role-Based Access Control Documentation](../permission-management/) - RBAC system details
- [User Management APIs](../user-management/) - User profile and authentication
- [Pagination Documentation](../core-infrastructure/) - Pagination patterns