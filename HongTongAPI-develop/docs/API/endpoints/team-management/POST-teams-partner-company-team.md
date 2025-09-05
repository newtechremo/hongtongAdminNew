# POST /v1/teams/partner-company-team

**Verification Status**: ⚠️ Needs Review

## Overview

This API endpoint allows authorized users to create teams for partner companies. Users with OWNER, CO_OWNER, or MANAGER roles can create custom teams for their partner companies to organize workers and manage organizational structure. The endpoint also automatically creates team permissions and permission profiles for the team creator. Teams are limited to a maximum of 15 per partner company.

## Technical Specification

- **Controller**: `TeamsController`
- **Service Method**: `teamsService.createTeam()`, `partnerCompanyTeamsService.createPartnerCompanyTeam()`
- **Route**: `POST /v1/teams/partner-company-team`
- **API Version**: v1
- **Module**: `TeamsModule`
- **Content Type**: `application/json`

## Request

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Request Body

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `name` | string | Yes | Team name | Min length: 1, Max length: NAME_LENGTH_CONSTANT |
| `partnerCompanyUUID` | string | Yes | UUID of the partner company | Valid UUID v4 format |
| `default` | boolean | No | Whether this is a default team | Boolean, optional |
| `isTemplate` | boolean | No | Whether this team is a template | Boolean, optional |
| `address` | string | No | Team address | String, optional |
| `addressDetail` | string | No | Detailed team address | String, optional |
| `longitude` | number | No | Address longitude | Number, -180 to 180, optional |
| `latitude` | number | No | Address latitude | Number, -90 to 90, optional |
| `email` | string | No | Team email | Valid email format, optional |
| `tel` | string | No | Team landline number | String without hyphens, optional |
| `phone` | string | No | Team mobile phone | String without hyphens, optional |
| `locale` | string | No | Phone locale code | Valid mobile phone locale, optional |
| `businessRegisterNumber` | string | No | Business registration number | Valid business registration number, optional |
| `dunsNumber` | string | No | DUNS number | String without hyphens, optional |
| `timeZoneLocale` | string | No | Time zone | Valid IANA timezone, default: 'Asia/Seoul' |
| `logoImg` | string | No | Team logo image URL | String, optional |
| `businessRegisterNumberImg` | string | No | Business registration image URL | String, optional |

### Request Body DTO
```typescript
export class CreatePartnerCompanyTeamBodyDto extends CreateTeamBodyDto {
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;  // Required partner company UUID

  // Inherits all fields from CreateTeamBodyDto:
  name: string;  // Required team name
  default?: boolean;  // Optional default flag
  isTemplate?: boolean;  // Optional template flag
  address?: string;  // Optional address
  addressDetail?: string;  // Optional address detail
  longitude?: number;  // Optional longitude (-180 to 180)
  latitude?: number;  // Optional latitude (-90 to 90)
  email?: string;  // Optional email
  tel?: string;  // Optional landline
  phone?: string;  // Optional mobile phone
  locale?: ValidatorJS.MobilePhoneLocale;  // Optional phone locale
  businessRegisterNumber?: string;  // Optional business reg number
  dunsNumber?: string;  // Optional DUNS number
  timeZoneLocale: TIME_ZONE;  // Timezone (default: Asia/Seoul)
  logoImg?: string;  // Optional logo image
  businessRegisterNumberImg?: string;  // Optional business reg image
}
```

### Request Validation
- User must have valid JWT token
- User must have OWNER, CO_OWNER, or MANAGER role for the specified partner company
- Partner company must not exceed maximum team limit (15 teams)
- All optional fields must pass their respective validation if provided

## Response

### Success Response (201 Created)
```json
{
  "id": 789,
  "uuid": "b2c3d4e5-f6g7-8901-bcde-f23456789012",
  "createdAt": "2024-01-15T10:15:00.000Z",
  "updatedAt": "2024-01-15T10:15:00.000Z",
  "deletedAt": null,
  "version": 1,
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
  "businessRegisterNumberImg": "https://d123456789.cloudfront.net/partner-team/business-reg.png",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Response Schema
The response follows `CreateTeamWithTokenSuccessResponse` which extends `TeamDefaultSuccessResponse` and includes:
- All team entity fields
- New `accessToken` for updated user session
- New `refreshToken` for session renewal

### Error Responses

#### 400 Bad Request - Invalid Input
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

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout Response Message",
  "error": "Request Timeout"
}
```

#### 409 Conflict - Duplicate Team Name
```json
{
  "statusCode": 409,
  "message": "Conflict Response Message",
  "error": "Conflict"
}
```

#### 429 Too Many Requests - Team Limit Exceeded
```json
{
  "statusCode": 429,
  "message": "Too Many Response Message allowed Partner Company Team size is 15",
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

### Team Creation Process
1. **Request Validation**: Validate partner company UUID and team data
2. **Team Limit Check**: Verify partner company hasn't exceeded maximum team limit (15)
3. **Team Creation**: Create base team entity with owner relationship
4. **Partner Company Team Link**: Create partner_company_teams relationship record
5. **Permission Setup**: Create team permission with OWNER role for creator
6. **Permission Profile**: Create team permission profile for organizational hierarchy
7. **Token Refresh**: Generate new access and refresh tokens
8. **Transaction Commit**: Complete all operations within database transaction

### Permission Management Flow
1. **Authentication**: Verify JWT token via `JWTUserGuard`
2. **Health Check**: Validate system health via `HealthStatusCheckGuard`
3. **Authorization**: Check user has OWNER, CO_OWNER, or MANAGER role for partner company
4. **Team Permission**: Grant OWNER role to team creator
5. **Permission Profile**: Create permission profile for team hierarchy
6. **Token Refresh**: Provide updated tokens with new team permissions

### Team Constraint Enforcement
- **Maximum Teams**: Each partner company limited to 15 teams total
- **Unique Naming**: Team names must be unique (enforced at database level)
- **Owner Assignment**: Team creator automatically becomes team owner
- **Template Support**: Support for template-based team creation

## Database Operations

### MySQL Operations (Transaction Wrapped)
- **Team Creation**: Insert new team record with owner relationship
- **Partner Company Team Link**: Create partner_company_teams relationship record
- **Permission Creation**: Insert team permission for creator
- **Permission Profile**: Create team permission profile record
- **Version Control**: Entity versioning for conflict resolution

### Permission Integration
- **Team Permission**: Creator granted OWNER role with ALLOWED state
- **Permission Profile**: Organizational hierarchy profile creation
- **Access Control**: Role-based access control integration

## Dependencies

### Internal Services
- `TeamsService`: Core team management business logic
- `PartnerCompanyTeamsService`: Partner company-specific team operations
- `PermissionsService`: Permission and permission profile management
- `TokenInterceptor`: JWT token refresh and management

### External Services
- **MySQL**: Primary database for team and relationship storage
- **JWT Service**: Token generation and validation
- **Permission System**: Role-based access control

### Guards and Interceptors
- `HealthStatusCheckGuard`: System health validation
- `JWTUserGuard`: JWT authentication
- `RoleGuard`: Role-based authorization
- `TokenInterceptor`: Automatic token refresh

## Security Considerations

### Authentication Requirements
- Valid JWT Bearer token required
- User must be authenticated and active
- Token must contain valid partner company permissions

### Authorization Model
- Role-based access control (RBAC)
- Required roles: OWNER, CO_OWNER, or MANAGER for partner company
- Permissions validated against specific partner company resource
- Hierarchy strength: 0 (no role hierarchy)

### Team Security
- Team creator automatically becomes team owner
- Permission profiles ensure proper organizational hierarchy
- Team access controlled through permission system
- Maximum team limit prevents resource abuse

### Data Protection
- All team data stored securely in MySQL
- Transaction wrapping ensures data consistency
- Soft delete support for data recovery
- Version control prevents concurrent update conflicts

## Performance Considerations

### Database Performance
- Transaction-wrapped operations ensure ACID compliance
- Entity versioning prevents concurrent update issues
- Indexed UUID fields for efficient lookups
- Connection pooling for high load scenarios

### Team Limit Enforcement
- Efficient team count checking before creation
- Maximum limit prevents resource exhaustion
- Clear error messaging for limit violations

### Token Management
- Automatic token refresh on successful creation
- Updated tokens include new team permissions
- Secure token generation and validation

## Usage Examples

### cURL Example

```bash
curl -X POST \
  'https://api.example.com/v1/teams/partner-company-team' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Quality Assurance Team",
    "partnerCompanyUUID": "660f9511-f3ac-42e5-b827-557766551000",
    "address": "456 Partner Company HQ",
    "addressDetail": "Building B, Floor 5",
    "longitude": 127.0276,
    "latitude": 37.4979,
    "email": "qa-team@partner.com",
    "tel": "0287654321",
    "phone": "01098765432",
    "timeZoneLocale": "Asia/Seoul"
  }'
```

### JavaScript Fetch Example

```javascript
async function createPartnerCompanyTeam(teamData, token) {
  const response = await fetch(
    'https://api.example.com/v1/teams/partner-company-team',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: teamData.name,
        partnerCompanyUUID: teamData.partnerCompanyUUID,
        address: teamData.address,
        email: teamData.email,
        phone: teamData.phone,
        timeZoneLocale: 'Asia/Seoul',
        ...teamData
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  
  // Store updated tokens
  localStorage.setItem('accessToken', result.accessToken);
  localStorage.setItem('refreshToken', result.refreshToken);
  
  return result;
}

// Usage example
const teamData = {
  name: "Quality Assurance Team",
  partnerCompanyUUID: "660f9511-f3ac-42e5-b827-557766551000",
  address: "456 Partner Company HQ",
  email: "qa-team@partner.com",
  phone: "01098765432"
};

try {
  const newTeam = await createPartnerCompanyTeam(teamData, 'your-jwt-token');
  console.log('Partner company team created successfully:', newTeam);
} catch (error) {
  console.error('Team creation failed:', error);
}
```

### React Hook Example

```typescript
import { useState } from 'react';

interface PartnerTeamCreationData {
  name: string;
  partnerCompanyUUID: string;
  address?: string;
  email?: string;
  phone?: string;
  [key: string]: any;
}

interface UsePartnerTeamCreationResult {
  creating: boolean;
  createTeam: (teamData: PartnerTeamCreationData) => Promise<any>;
  error: string | null;
}

function usePartnerCompanyTeamCreation(token: string): UsePartnerTeamCreationResult {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTeam = async (teamData: PartnerTeamCreationData) => {
    setCreating(true);
    setError(null);

    try {
      const response = await fetch('/v1/teams/partner-company-team', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...teamData,
          timeZoneLocale: teamData.timeZoneLocale || 'Asia/Seoul'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Creation failed: ${response.status}`);
      }

      const result = await response.json();
      
      // Handle token refresh
      if (result.accessToken) {
        localStorage.setItem('accessToken', result.accessToken);
      }
      if (result.refreshToken) {
        localStorage.setItem('refreshToken', result.refreshToken);
      }
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Team creation failed';
      setError(errorMessage);
      throw err;
    } finally {
      setCreating(false);
    }
  };

  return { creating, createTeam, error };
}
```

## Related Documentation

- [GET /v1/teams/search-partner-company-team](./GET-teams-search-partner-company-team.md) - Search partner company teams
- [POST /v1/teams/contractor-team](./POST-teams-contractor-team.md) - Create contractor team
- [POST /v1/teams/tong-place-team](./POST-teams-tong-place-team.md) - Create TongPlace team
- [Permission Management Documentation](../permission-management/) - RBAC system details
- [Partner Company Management Documentation](../partner-company-management/) - Partner company operations
- [Role-Based Access Control Documentation](../permission-management/) - Authorization details