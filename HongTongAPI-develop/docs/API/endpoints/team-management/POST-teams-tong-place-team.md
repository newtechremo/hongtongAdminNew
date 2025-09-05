# POST /v1/teams/tong-place-team

**Verification Status**: ⚠️ Needs Review

## Overview

This API endpoint allows authorized users to create teams for TongPlaces (construction sites). Users with OWNER, CO_OWNER, or MANAGER roles can create custom teams for their TongPlaces to organize workers and manage organizational structure. The endpoint supports file uploads for logo and business registration images, automatically creates team permissions and permission profiles for the team creator, and includes emergency siren validation. Teams are limited to a maximum of 15 per TongPlace.

## Technical Specification

- **Controller**: `TeamsController`
- **Service Method**: `teamsService.createTeam()`, `tongPlaceTeamsService.createTongPlaceTeam()`
- **Route**: `POST /v1/teams/tong-place-team`
- **API Version**: v1
- **Module**: `TeamsModule`
- **Content Type**: `multipart/form-data`

## Request

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: multipart/form-data
```

### Request Body (Multipart Form Data)

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `name` | string | Yes | Team name | Min length: 1, Max length: NAME_LENGTH_CONSTANT |
| `tongPlaceUUID` | string | Yes | UUID of the TongPlace | Valid UUID v4 format |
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
| `logoImg` | file | No | Team logo image file | Image file (PNG, JPG, etc.), max 1 file |
| `businessRegisterNumberImg` | file | No | Business registration image file | Image file (PNG, JPG, etc.), max 1 file |

### Request Body DTO
```typescript
export class CreateTongPlaceTeamBodyDto extends CreateTeamBodyDto {
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;  // Required TongPlace UUID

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
  logoImg?: string;  // Optional logo image (file upload)
  businessRegisterNumberImg?: string;  // Optional business reg image (file upload)
}
```

### File Upload Specifications
- **Maximum File Count**: 1 file per field
- **Logo Image Field**: `logoImg`
- **Business Registration Field**: `businessRegisterNumberImg`
- **Storage Location**: AWS S3 with CloudFront distribution
- **File Organization**: Files organized by team UUID

### Request Validation
- User must have valid JWT token
- User must have OWNER, CO_OWNER, or MANAGER role for the specified TongPlace
- Emergency siren status must be validated (no active emergency)
- TongPlace must not exceed maximum team limit (15 teams)
- All optional fields must pass their respective validation if provided
- File uploads must be valid image formats (if provided)

## Response

### Success Response (201 Created)
```json
{
  "id": 1012,
  "uuid": "c3d4e5f6-g7h8-9012-cdef-345678901234",
  "createdAt": "2024-01-15T11:00:00.000Z",
  "updatedAt": "2024-01-15T11:00:00.000Z",
  "deletedAt": null,
  "version": 1,
  "name": "Site Safety Team",
  "address": "789 Construction Site Road",
  "addressDetail": "Main Building, Ground Floor",
  "longitude": 126.8514,
  "latitude": 37.5194,
  "email": "safety@tongplace.com",
  "tel": "0298765432",
  "phone": "01087651234",
  "locale": "ko-KR",
  "businessRegisterNumber": "321-65-98765",
  "dunsNumber": "32-165-9876",
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://d123456789.cloudfront.net/tongplace-team/c3d4e5f6-g7h8-9012-cdef-345678901234/logo-img-20240115.png",
  "businessRegisterNumberImg": "https://d123456789.cloudfront.net/tongplace-team/c3d4e5f6-g7h8-9012-cdef-345678901234/business-reg-20240115.png",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Response Schema
The response follows `CreateTeamWithTokenSuccessResponse` which extends `TeamDefaultSuccessResponse` and includes:
- All team entity fields with uploaded file URLs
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

#### 403 Forbidden - Insufficient Permissions or Emergency Siren Active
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
  "message": "Too Many Response Message allowed TongPlace Team size is 15",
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
1. **Request Validation**: Validate TongPlace UUID and team data
2. **Emergency Siren Check**: Verify no active emergency sirens for TongPlace
3. **Team Limit Check**: Verify TongPlace hasn't exceeded maximum team limit (15)
4. **File Upload**: Process logo and business registration image files (if provided)
5. **Team Creation**: Create base team entity with owner relationship and file URLs
6. **TongPlace Team Link**: Create tong_place_teams relationship record
7. **Permission Setup**: Create team permission with OWNER role for creator
8. **Permission Profile**: Create team permission profile for organizational hierarchy
9. **Token Refresh**: Generate new access and refresh tokens
10. **Transaction Commit**: Complete all operations within database transaction

### Permission Management Flow
1. **Authentication**: Verify JWT token via `JWTUserGuard`
2. **Health Check**: Validate system health via `HealthStatusCheckGuard`
3. **Emergency Validation**: Check no active emergency sirens via `EmergencySirenGuard`
4. **Authorization**: Check user has OWNER, CO_OWNER, or MANAGER role for TongPlace
5. **Team Permission**: Grant OWNER role to team creator
6. **Permission Profile**: Create permission profile for team hierarchy
7. **Token Refresh**: Provide updated tokens with new team permissions

### File Processing Flow
1. **File Validation**: Validate uploaded image files (if provided)
2. **File Upload**: Upload files to AWS S3 with proper organization
3. **URL Generation**: Generate CloudFront URLs for uploaded files
4. **Database Storage**: Store file URLs in team entity

### Team Constraint Enforcement
- **Maximum Teams**: Each TongPlace limited to 15 teams total
- **Emergency Safety**: No team creation during active emergency sirens
- **Unique Naming**: Team names must be unique (enforced at database level)
- **Owner Assignment**: Team creator automatically becomes team owner
- **Template Support**: Support for template-based team creation

## Database Operations

### MySQL Operations (Transaction Wrapped)
- **Team Creation**: Insert new team record with owner relationship and file URLs
- **TongPlace Team Link**: Create tong_place_teams relationship record
- **Permission Creation**: Insert team permission for creator
- **Permission Profile**: Create team permission profile record
- **Version Control**: Entity versioning for conflict resolution

### File Storage Operations
- **S3 Upload**: Store files in organized S3 structure
- **CloudFront URLs**: Generate CDN URLs for file access
- **File Organization**: Use team UUID for logical file grouping

### Permission Integration
- **Team Permission**: Creator granted OWNER role with ALLOWED state
- **Permission Profile**: Organizational hierarchy profile creation
- **Access Control**: Role-based access control integration

## Dependencies

### Internal Services
- `TeamsService`: Core team management business logic
- `TongPlaceTeamsService`: TongPlace-specific team operations
- `PermissionsService`: Permission and permission profile management
- `MulterService`: File upload and S3 operations
- `TokenInterceptor`: JWT token refresh and management

### External Services
- **MySQL**: Primary database for team and relationship storage
- **AWS S3**: File storage with CloudFront distribution
- **JWT Service**: Token generation and validation
- **Permission System**: Role-based access control

### Guards and Interceptors
- `HealthStatusCheckGuard`: System health validation
- `JWTUserGuard`: JWT authentication
- `EmergencySirenGuard`: Emergency situation validation
- `RoleGuard`: Role-based authorization
- `FileFieldsInterceptor`: Multipart file handling
- `TokenInterceptor`: Automatic token refresh

## Security Considerations

### Authentication Requirements
- Valid JWT Bearer token required
- User must be authenticated and active
- Token must contain valid TongPlace permissions

### Authorization Model
- Role-based access control (RBAC)
- Required roles: OWNER, CO_OWNER, or MANAGER for TongPlace
- Permissions validated against specific TongPlace resource
- Hierarchy strength: 0 (no role hierarchy)

### Emergency Safety
- Emergency siren guard prevents team operations during safety incidents
- Ensures worker safety during critical situations
- Automated safety validation before any team changes

### Team Security
- Team creator automatically becomes team owner
- Permission profiles ensure proper organizational hierarchy
- Team access controlled through permission system
- Maximum team limit prevents resource abuse

### File Security
- Files stored in AWS S3 with proper organization
- CloudFront CDN for secure and efficient file delivery
- File organization by team UUID prevents conflicts
- File type validation at upload (implementation dependent)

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

### File Upload Performance
- Direct S3 upload for optimal performance
- CloudFront CDN for global content delivery
- Proper file organization for efficient access
- Consider file size limits for performance

### Team Limit Enforcement
- Efficient team count checking before creation
- Maximum limit prevents resource exhaustion
- Clear error messaging for limit violations

### Emergency Response
- Fast emergency siren validation
- Immediate blocking during safety incidents
- Efficient safety status checking

### Token Management
- Automatic token refresh on successful creation
- Updated tokens include new team permissions
- Secure token generation and validation

## Usage Examples

### cURL Example

```bash
curl -X POST \
  'https://api.example.com/v1/teams/tong-place-team' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -F 'name=Site Safety Team' \
  -F 'tongPlaceUUID=770fa622-04bd-43f6-c938-668877662000' \
  -F 'address=789 Construction Site Road' \
  -F 'addressDetail=Main Building, Ground Floor' \
  -F 'longitude=126.8514' \
  -F 'latitude=37.5194' \
  -F 'email=safety@tongplace.com' \
  -F 'tel=0298765432' \
  -F 'phone=01087651234' \
  -F 'timeZoneLocale=Asia/Seoul' \
  -F 'logoImg=@/path/to/logo.png' \
  -F 'businessRegisterNumberImg=@/path/to/business-reg.png'
```

### JavaScript FormData Example

```javascript
async function createTongPlaceTeam(teamData, logoFile, businessRegFile, token) {
  const formData = new FormData();
  
  // Add text fields
  formData.append('name', teamData.name);
  formData.append('tongPlaceUUID', teamData.tongPlaceUUID);
  formData.append('address', teamData.address || '');
  formData.append('email', teamData.email || '');
  formData.append('phone', teamData.phone || '');
  formData.append('timeZoneLocale', teamData.timeZoneLocale || 'Asia/Seoul');
  
  // Add optional coordinates
  if (teamData.longitude) formData.append('longitude', teamData.longitude.toString());
  if (teamData.latitude) formData.append('latitude', teamData.latitude.toString());
  
  // Add file uploads
  if (logoFile) formData.append('logoImg', logoFile);
  if (businessRegFile) formData.append('businessRegisterNumberImg', businessRegFile);

  const response = await fetch(
    'https://api.example.com/v1/teams/tong-place-team',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type header - let browser set it for multipart
      },
      body: formData,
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
  name: "Site Safety Team",
  tongPlaceUUID: "770fa622-04bd-43f6-c938-668877662000",
  address: "789 Construction Site Road",
  email: "safety@tongplace.com",
  phone: "01087651234",
  longitude: 126.8514,
  latitude: 37.5194
};

const logoFile = document.getElementById('logoInput').files[0];
const businessRegFile = document.getElementById('businessRegInput').files[0];

try {
  const newTeam = await createTongPlaceTeam(
    teamData, 
    logoFile, 
    businessRegFile, 
    'your-jwt-token'
  );
  console.log('TongPlace team created successfully:', newTeam);
} catch (error) {
  console.error('Team creation failed:', error);
}
```

### React Hook Example

```typescript
import { useState } from 'react';

interface TongPlaceTeamCreationData {
  name: string;
  tongPlaceUUID: string;
  address?: string;
  email?: string;
  phone?: string;
  longitude?: number;
  latitude?: number;
  [key: string]: any;
}

interface UseTongPlaceTeamCreationResult {
  creating: boolean;
  createTeam: (
    teamData: TongPlaceTeamCreationData,
    logoFile?: File,
    businessRegFile?: File
  ) => Promise<any>;
  error: string | null;
}

function useTongPlaceTeamCreation(token: string): UseTongPlaceTeamCreationResult {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTeam = async (
    teamData: TongPlaceTeamCreationData,
    logoFile?: File,
    businessRegFile?: File
  ) => {
    setCreating(true);
    setError(null);

    try {
      const formData = new FormData();
      
      // Add required fields
      formData.append('name', teamData.name);
      formData.append('tongPlaceUUID', teamData.tongPlaceUUID);
      formData.append('timeZoneLocale', teamData.timeZoneLocale || 'Asia/Seoul');
      
      // Add optional text fields
      Object.entries(teamData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && 
            key !== 'name' && key !== 'tongPlaceUUID' && key !== 'timeZoneLocale') {
          formData.append(key, value.toString());
        }
      });
      
      // Add file uploads
      if (logoFile) {
        formData.append('logoImg', logoFile);
      }
      if (businessRegFile) {
        formData.append('businessRegisterNumberImg', businessRegFile);
      }

      const response = await fetch('/v1/teams/tong-place-team', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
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

- [GET /v1/teams/search-tong-place-team](./GET-teams-search-tong-place-team.md) - Search TongPlace teams
- [POST /v1/teams/contractor-team](./POST-teams-contractor-team.md) - Create contractor team
- [POST /v1/teams/partner-company-team](./POST-teams-partner-company-team.md) - Create partner company team
- [Permission Management Documentation](../permission-management/) - RBAC system details
- [TongPlace Management Documentation](../tongplace-management/) - TongPlace operations
- [File Sharing Documentation](../file-sharing/) - File upload patterns
- [Emergency Management Documentation](../safety-incident/) - Emergency siren system
- [Role-Based Access Control Documentation](../permission-management/) - Authorization details