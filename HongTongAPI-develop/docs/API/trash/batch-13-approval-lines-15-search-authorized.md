# Approval Lines API - Search Authorized Person

## API Overview
**Endpoint:** `GET /v1/approval-lines/search/authorized-person`  
**Purpose:** Searches for authorized personnel who can be assigned to approval lines based on role and permissions  
**Scope:** Approval workflow personnel discovery and assignment system  

## Authentication & Authorization
- **Type:** Bearer Token (JWT)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard
- **Entity:** TongPlace (Construction Site)
- **Roles:** OWNER, CO_OWNER, MANAGER (for all entity types)
- **Hierarchy Strength:** Contractor (0), PartnerCompany (1), TongPlace (2)

## Request Specification

### HTTP Method & URL
```http
GET /v1/approval-lines/search/authorized-person
```

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |
| `resourceType` | enum | Yes | Type of organization (CONTRACTOR, PARTNER_COMPANY) |
| `resourceUUID` | string (UUID) | Yes | Organization identifier |
| `page` | number | No | Page number for pagination (default: 1) |
| `count` | number | No | Items per page (default: 20) |
| `keyword` | string | No | Search keyword for filtering personnel |

### Resource Type Values
| Type | Description |
|------|-------------|
| `CONTRACTOR` | Search within contractor organization |
| `PARTNER_COMPANY` | Search within partner company organization |

### Request Headers
```http
Authorization: Bearer <jwt-token>
```

## Response Specification

### Success Response (200 OK)

#### For Contractor Resource Type
```json
{
  "contractorPermissionProfile": [
    {
      "uuid": "string",
      "userUUID": "string",
      "contractorUUID": "string",
      "user": {
        "uuid": "string",
        "profile": {
          "name": "John Smith",
          "phone": "+1-555-0123",
          "email": "john.smith@contractor.com"
        }
      },
      "role": "MANAGER",
      "jobTitle": "Site Manager",
      "department": "Construction Operations",
      "permissions": ["APPROVE_BUDGET", "MANAGE_PERSONNEL"],
      "isActive": true,
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ],
  "count": 15
}
```

#### For Partner Company Resource Type
```json
{
  "partnerCompanyPermissionProfile": [
    {
      "uuid": "string",
      "userUUID": "string", 
      "partnerCompanyUUID": "string",
      "user": {
        "uuid": "string",
        "profile": {
          "name": "Sarah Johnson",
          "phone": "+1-555-0456",
          "email": "sarah.johnson@partner.com"
        }
      },
      "role": "CO_OWNER",
      "jobTitle": "Electrical Supervisor",
      "department": "Electrical Services",
      "permissions": ["APPROVE_MATERIALS", "SUPERVISE_WORK"],
      "isActive": true,
      "createdAt": "2024-01-01T09:00:00.000Z",
      "updatedAt": "2024-01-01T09:00:00.000Z"
    }
  ],
  "count": 8
}
```

## Response Field Descriptions

### Common Fields
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Permission profile identifier |
| `userUUID` | string | Associated user identifier |
| `user` | object | Complete user information including contact details |
| `role` | enum | User role (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER) |
| `jobTitle` | string | Position title within organization |
| `department` | string | Organizational department |
| `permissions` | array | Specific permissions granted to user |
| `isActive` | boolean | Whether permission profile is currently active |

### Organization-Specific Fields
- **contractorUUID**: Present for contractor permission profiles
- **partnerCompanyUUID**: Present for partner company permission profiles

## Business Logic

### Search Functionality
- **Keyword Search**: Searches across user names, job titles, and departments
- **Active Users Only**: Returns only users with active permission profiles
- **Role Filtering**: Automatically filters for users with appropriate roles for approval
- **Permission Validation**: Ensures returned users have approval-related permissions

### Authorization Context
- **Site Access**: Only returns users with access to specified construction site
- **Organization Scope**: Searches within specified contractor or partner company
- **Permission Hierarchy**: Respects organizational hierarchy and role limitations

### Pagination Support
- **Standard Pagination**: Page-based navigation through personnel lists
- **Result Counting**: Provides total count for pagination controls
- **Performance Optimization**: Efficient querying for large organizations

## Usage Examples

### Search Contractor Personnel
```bash
curl -X GET \
  'https://api.hongtong.com/v1/approval-lines/search/authorized-person?tongPlaceUUID=987fcdeb-51a2-43d1-9c4f-123456789abc&resourceType=CONTRACTOR&resourceUUID=123e4567-e89b-12d3-a456-426614174000&page=1&count=10' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### Search Partner Company Personnel with Keyword
```bash
curl -X GET \
  'https://api.hongtong.com/v1/approval-lines/search/authorized-person?tongPlaceUUID=987fcdeb-51a2-43d1-9c4f-123456789abc&resourceType=PARTNER_COMPANY&resourceUUID=456e7890-e12b-34c5-a678-901234567def&keyword=supervisor&page=1&count=20' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript Implementation
```javascript
async function searchAuthorizedPersonnel(searchParams) {
  const params = new URLSearchParams({
    tongPlaceUUID: searchParams.tongPlaceUUID,
    resourceType: searchParams.resourceType,
    resourceUUID: searchParams.resourceUUID,
    page: searchParams.page || 1,
    count: searchParams.count || 20
  });
  
  if (searchParams.keyword) {
    params.append('keyword', searchParams.keyword);
  }
  
  try {
    const response = await fetch(
      `/v1/approval-lines/search/authorized-person?${params}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      const isContractor = searchParams.resourceType === 'CONTRACTOR';
      
      return {
        personnel: isContractor 
          ? result.contractorPermissionProfile 
          : result.partnerCompanyPermissionProfile,
        totalCount: result.count,
        hasMore: (searchParams.page || 1) * (searchParams.count || 20) < result.count
      };
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  } catch (error) {
    console.error('Failed to search authorized personnel:', error);
    throw error;
  }
}

// Usage examples
const contractorPersonnel = await searchAuthorizedPersonnel({
  tongPlaceUUID: 'site-uuid',
  resourceType: 'CONTRACTOR',
  resourceUUID: 'contractor-uuid',
  keyword: 'manager'
});

const partnerPersonnel = await searchAuthorizedPersonnel({
  tongPlaceUUID: 'site-uuid',
  resourceType: 'PARTNER_COMPANY', 
  resourceUUID: 'partner-uuid',
  page: 1,
  count: 15
});
```

## Error Responses
- **400 Bad Request**: Missing required query parameters or invalid resource type
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Insufficient permissions to search personnel
- **404 Not Found**: Specified organization or construction site not found

## Integration with Approval Lines
- **Personnel Selection**: Results used for selecting approvers in approval line creation
- **Role Validation**: Ensures selected personnel have appropriate approval authority
- **Organizational Context**: Maintains proper organizational boundaries in approval workflows
- **Permission Verification**: Cross-references user permissions with approval requirements

## Performance Considerations
- **Indexed Searches**: Database indexes optimize keyword and role-based searches
- **Permission Caching**: Frequently accessed permission data cached for performance
- **Pagination Efficiency**: Optimized queries for large organizational personnel lists
- **Role Filtering**: Pre-filtered results reduce client-side processing

## Related APIs
- **Create Approval Line**: `POST /v1/approval-lines/{tongPlaceUUID}`
- **Get Permission Profiles**: `GET /v1/permissions/contractor-permission-profiles`
- **Update Permission Profile**: `PATCH /v1/permissions/{profileUUID}`

## Administrative Use Cases
- **Approval Line Setup**: Discover qualified personnel for approval workflows
- **Permission Management**: Identify users with specific approval authorities
- **Organizational Planning**: Review personnel distribution across projects
- **Workflow Design**: Select appropriate approvers for different categories