# GET /users/back-office/admins/users/search/permissions

Get detailed user permissions and permission profiles.

## Summary
Retrieves comprehensive permission information for a specific user, including all permissions, permission profiles, and role-based access controls. This endpoint provides administrators with detailed visibility into user access rights across the system.

## HTTP Method and URL
```
GET /users/back-office/admins/users/search/permissions
```

## Authentication
**Required**: Back-office Admin Authentication
- **Guard**: `JWTBackOfficeAdminGuard`
- **Token Type**: Admin access token
- **Header**: `Authorization: Bearer <admin_token>`

## Request Parameters

### Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer token for admin authentication |

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userUUID` | string | Yes | UUID of the user to get permissions for |

## Request Example
```bash
curl -X GET \
  'https://api.tongpeople.com/users/back-office/admins/users/search/permissions?userUUID=123e4567-e89b-12d3-a456-426614174000' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

## Response

### Success Response (200 OK)
```json
{
  "userPermissions": {
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "role": "contractor",
    "globalPermissions": [
      {
        "permissionUUID": "perm-001",
        "name": "attendance_management",
        "description": "Can manage attendance records",
        "isActive": true
      },
      {
        "permissionUUID": "perm-002", 
        "name": "document_access",
        "description": "Can access documents",
        "isActive": true
      }
    ],
    "contractorPermissions": [
      {
        "contractorUUID": "contractor-001",
        "contractorName": "ABC건설",
        "permissions": [
          {
            "permissionUUID": "perm-003",
            "name": "contractor_admin",
            "description": "Administrator role for contractor",
            "isActive": true
          }
        ],
        "permissionProfile": {
          "profileUUID": "profile-001",
          "name": "contractor_admin_profile",
          "description": "Full administrative access for contractor"
        }
      }
    ],
    "partnerCompanyPermissions": [
      {
        "partnerCompanyUUID": "partner-001",
        "partnerCompanyName": "XYZ파트너",
        "permissions": [
          {
            "permissionUUID": "perm-004",
            "name": "partner_viewer",
            "description": "View access for partner company",
            "isActive": true
          }
        ],
        "permissionProfile": {
          "profileUUID": "profile-002",
          "name": "partner_viewer_profile",
          "description": "Read-only access for partner company"
        }
      }
    ],
    "tongPlacePermissions": [
      {
        "tongPlaceUUID": "tongplace-001",
        "tongPlaceName": "현장ABC",
        "permissions": [
          {
            "permissionUUID": "perm-005",
            "name": "tongplace_worker",
            "description": "Worker access for TongPlace",
            "isActive": true
          }
        ],
        "permissionProfile": {
          "profileUUID": "profile-003",
          "name": "tongplace_worker_profile", 
          "description": "Standard worker access for TongPlace"
        }
      }
    ]
  },
  "permissionSummary": {
    "totalPermissions": 5,
    "activePermissions": 5,
    "contractorCount": 1,
    "partnerCompanyCount": 1,
    "tongPlaceCount": 1,
    "highestRole": "contractor_admin"
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `userPermissions` | object | Complete user permission information |
| `userPermissions.userUUID` | string | User unique identifier |
| `userPermissions.role` | string | Primary user role |
| `userPermissions.globalPermissions` | array | System-wide permissions |
| `userPermissions.contractorPermissions` | array | Contractor-specific permissions |
| `userPermissions.partnerCompanyPermissions` | array | Partner company permissions |
| `userPermissions.tongPlacePermissions` | array | TongPlace-specific permissions |
| `permissionSummary` | object | Permission statistics and summary |
| `permissionSummary.totalPermissions` | number | Total number of permissions |
| `permissionSummary.activePermissions` | number | Number of active permissions |
| `permissionSummary.contractorCount` | number | Number of associated contractors |
| `permissionSummary.partnerCompanyCount` | number | Number of associated partner companies |
| `permissionSummary.tongPlaceCount` | number | Number of associated TongPlaces |
| `permissionSummary.highestRole` | string | Highest permission level |

### Permission Object Structure
| Field | Type | Description |
|-------|------|-------------|
| `permissionUUID` | string | Permission unique identifier |
| `name` | string | Permission name/code |
| `description` | string | Human-readable permission description |
| `isActive` | boolean | Whether permission is currently active |

### Permission Profile Object Structure
| Field | Type | Description |
|-------|------|-------------|
| `profileUUID` | string | Permission profile unique identifier |
| `name` | string | Profile name/code |
| `description` | string | Profile description |

## Error Responses

### 400 Bad Request
Missing or invalid userUUID parameter:
```json
{
  "statusCode": 400,
  "message": [
    "userUUID must be a valid UUID"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
Invalid or missing admin token:
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
Insufficient permissions (non-admin):
```json
{
  "statusCode": 403,
  "message": "Admin privileges required",
  "error": "Forbidden"
}
```

### 404 Not Found
User not found:
```json
{
  "statusCode": 404,
  "message": "User with UUID 123e4567-e89b-12d3-a456-426614174000 not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
Server error during permission lookup:
```json
{
  "statusCode": 500,
  "message": "Failed to retrieve user permissions",
  "error": "Internal Server Error"
}
```

## Permission Categories

### Global Permissions
System-wide permissions that apply across all contexts:
- User management permissions
- System administration permissions
- Global document access permissions
- System configuration permissions

### Contractor Permissions
Permissions specific to contractor organizations:
- Contractor administration
- Contractor team management
- Contractor-specific document access
- Contractor attendance management

### Partner Company Permissions
Permissions for partner company access:
- Partner company administration
- Partner company team management
- Partner company document access
- Partner company reporting access

### TongPlace Permissions
Site-specific permissions for construction sites:
- Site worker access
- Site supervisor access
- Site document access
- Site attendance management

## Business Logic
1. **Authentication**: Validates admin access token and permissions
2. **User Validation**: Verifies user exists in the system
3. **Permission Lookup**: Retrieves all permissions across all contexts
4. **Profile Mapping**: Maps permission profiles to permissions
5. **Context Grouping**: Groups permissions by context (contractor, partner, site)
6. **Summary Generation**: Calculates permission statistics
7. **Response Assembly**: Combines all permission data

## Permission Hierarchy
- **System Admin**: Highest level, can access all functions
- **Contractor Admin**: Can manage contractor-level resources
- **Partner Company Admin**: Can manage partner company resources
- **Site Supervisor**: Can manage site-level operations
- **Worker**: Basic access to assigned sites and functions

## Usage Notes
- Permissions are context-sensitive (global, contractor, partner, site)
- Inactive permissions are included but marked as `isActive: false`
- Permission profiles group related permissions together
- Users may have permissions in multiple contexts simultaneously
- Permission inheritance follows organizational hierarchy

## Security Considerations
- Only administrators can view detailed permission information
- Sensitive permission details are logged for audit purposes
- Permission changes require additional verification
- Access control is enforced at multiple levels

## Related Endpoints
- `PATCH /users/back-office/admins/users/permissions` - Update user permissions
- `GET /users/back-office/admins/users/search` - Search users
- `GET /users/permission` - Get current user's own permissions