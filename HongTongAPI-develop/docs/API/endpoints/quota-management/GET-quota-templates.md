# GET /v1/quota-templates

## Endpoint Overview
Retrieves all quota templates that define resource limits and service allocations across the HyeonJangTong platform. This endpoint provides comprehensive access to template configurations used for multi-tenant resource management, enabling administrators to review and audit quota policies across different subscription plans and organization types.

## HTTP Method & URL
```
GET /v1/quota-templates
```

## Authentication & Authorization
**Required:** Yes  
**Type:** JWT Back Office Admin Authentication  
**Guard:** `JWTBackOfficeAdminGuard`

Only back office administrators can access quota template configurations to maintain system security and prevent unauthorized access to business-critical resource allocation policies.

## Request Parameters

### Request Headers
```http
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Default | Description | Validation |
|-----------|------|----------|---------|-------------|------------|
| `page` | number | No | 1 | Page number for pagination | Minimum: 1 |
| `limit` | number | No | 20 | Number of templates per page | Range: 1-100 |
| `organization` | string | No | - | Filter by organization type | Must be valid OrganizationQuotaEnum |
| `serviceCategory` | string | No | - | Filter by service category | Must be valid ServiceQuotaEnum |
| `subscribePlan` | string | No | - | Filter by subscription plan | Must be valid SubscriptionType |
| `type` | string | No | - | Filter by resource quota type | Must be valid ResourceQuotaEnum |
| `atomicQuotaType` | string | No | - | Filter by atomic quota type | Must be valid AtomicQuotaTypeEnum |
| `sortBy` | string | No | createdAt | Sort field | Options: createdAt, updatedAt, type, organization |
| `sortOrder` | string | No | DESC | Sort direction | Options: ASC, DESC |

### Filter Value Options

#### Organization Filter (`organization`)
- `Contractor` - Individual contractor organizations
- `PartnerCompany` - Partner company organizations  
- `TongPlace` - Construction site/workplace organizations

#### Service Category Filter (`serviceCategory`)
- `Storage` - File storage and management services
- `UserRegister` - User registration and management services
- `SendSMS` - SMS notification services

#### Subscription Plan Filter (`subscribePlan`)
- `PROMOTION` - Promotional plans with special pricing
- `FREE` - Free tier with basic features
- `BASIC` - Standard plan for small organizations
- `PRO` - Advanced plan for large organizations
- `PAY-AS-YOU-GO` - Usage-based pricing model

#### Resource Type Filter (`type`)
- `UserRegisterLengthQuota` - User registration count limits
- `SendNationalSMSQuota` - National SMS sending limits
- `SendGlobalSMSQuota` - Global SMS sending limits
- `StorageSizeQuota` - Storage capacity limits
- `StorageLengthQuota` - Number of stored files limits
- `StorageDownloadQuota` - Download operation limits
- `ExcelPdfSizeQuota` - Excel/PDF file size limits
- `ExcelPdfLengthQuota` - Excel/PDF file count limits
- `ExcelPdfDownloadQuota` - Excel/PDF download limits
- `ExcelPdfCallCountQuota` - Excel/PDF API call limits

#### Atomic Quota Type Filter (`atomicQuotaType`)
- `LengthQuota` - Count-based limits
- `SizeQuota` - Size-based limits
- `DownloadQuota` - Download operation limits
- `CallCountQuota` - API call frequency limits

## Request/Response Examples

### Basic Request
```http
GET /v1/quota-templates
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Filtered Request
```http
GET /v1/quota-templates?organization=TongPlace&serviceCategory=Storage&subscribePlan=PRO&page=1&limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response (200 OK)
```json
{
  "data": [
    {
      "id": 1,
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "type": "StorageSizeQuota",
      "organization": "TongPlace",
      "serviceCategory": "Storage",
      "subscribePlan": "PRO",
      "atomicQuotaType": "SizeQuota",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "updatedAt": "2024-01-15T10:00:00.000Z",
      "deletedAt": null
    },
    {
      "id": 2,
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "type": "UserRegisterLengthQuota",
      "organization": "Contractor",
      "serviceCategory": "UserRegister",
      "subscribePlan": "BASIC",
      "atomicQuotaType": "LengthQuota",
      "createdAt": "2024-01-15T09:30:00.000Z",
      "updatedAt": "2024-01-15T09:30:00.000Z",
      "deletedAt": null
    },
    {
      "id": 3,
      "uuid": "550e8400-e29b-41d4-a716-446655440002",
      "type": "SendNationalSMSQuota",
      "organization": "PartnerCompany",
      "serviceCategory": "SendSMS",
      "subscribePlan": "PRO",
      "atomicQuotaType": "CallCountQuota",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T09:00:00.000Z",
      "deletedAt": null
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 87,
    "itemsPerPage": 20,
    "hasNextPage": true,
    "hasPreviousPage": false
  },
  "filters": {
    "organization": null,
    "serviceCategory": null,
    "subscribePlan": null,
    "type": null,
    "atomicQuotaType": null
  },
  "sorting": {
    "sortBy": "createdAt",
    "sortOrder": "DESC"
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `data` | array | Array of quota template objects |
| `pagination` | object | Pagination metadata |
| `filters` | object | Applied filter values |
| `sorting` | object | Applied sorting configuration |

#### Quota Template Object Fields
| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Unique identifier for the quota template |
| `uuid` | string | UUID of the quota template |
| `type` | string | Resource quota type identifier |
| `organization` | string | Organization type this template applies to |
| `serviceCategory` | string | Service category for quota enforcement |
| `subscribePlan` | string | Associated subscription plan |
| `atomicQuotaType` | string | Atomic quota classification |
| `createdAt` | string | Creation timestamp (ISO 8601) |
| `updatedAt` | string | Last update timestamp (ISO 8601) |
| `deletedAt` | string | Deletion timestamp (null for active templates) |

#### Pagination Object Fields
| Field | Type | Description |
|-------|------|-------------|
| `currentPage` | number | Current page number |
| `totalPages` | number | Total number of pages |
| `totalItems` | number | Total number of quota templates |
| `itemsPerPage` | number | Number of items per page |
| `hasNextPage` | boolean | Whether there are more pages |
| `hasPreviousPage` | boolean | Whether there are previous pages |

## Business Logic

### Template Retrieval Rules
1. **Administrative Access**: Only back office administrators can access complete template lists
2. **Active Templates**: By default, only non-deleted templates are returned (deletedAt is null)
3. **Pagination**: Large template sets are paginated for optimal performance
4. **Filtering**: Multiple filter criteria can be combined for precise template discovery
5. **Sorting**: Templates can be sorted by various fields for organized viewing

### Template Organization Structure
Templates are organized hierarchically to support efficient resource management:
```
Organization Type
├── Service Category
│   ├── Subscription Plan
│   │   ├── Resource Type
│   │   │   └── Atomic Quota Type
```

### Business Use Cases
1. **Quota Policy Review**: Administrators review existing quota configurations
2. **Template Auditing**: Compliance teams audit resource allocation policies
3. **Plan Comparison**: Business teams compare quotas across subscription plans
4. **Organization Analysis**: Review quota differences between organization types
5. **Service Planning**: Analyze quota coverage across different service categories

### Template Status Management
- **Active Templates**: Available for new organization quota assignments
- **Deprecated Templates**: Maintained for existing organization quotas but not used for new assignments
- **Deleted Templates**: Soft-deleted templates retained for audit purposes

## Error Handling

### 400 Bad Request - Invalid Query Parameters
```json
{
  "statusCode": 400,
  "message": [
    "page must be a positive number",
    "limit must be between 1 and 100",
    "organization must be a valid OrganizationQuotaEnum value"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized - admin access required",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - insufficient admin privileges",
  "error": "Forbidden"
}
```

### 404 Not Found - No Templates
```json
{
  "statusCode": 404,
  "message": "No quota templates found matching the specified criteria",
  "error": "Not Found"
}
```

### 422 Unprocessable Entity - Invalid Filter Combination
```json
{
  "statusCode": 422,
  "message": "Invalid filter combination: atomicQuotaType 'SizeQuota' is not compatible with serviceCategory 'SendSMS'",
  "error": "Unprocessable Entity"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while retrieving quota templates",
  "error": "Internal Server Error"
}
```

## Database Operations

### Query Optimization
- Indexed queries on frequently filtered fields (organization, serviceCategory, subscribePlan)
- Efficient pagination using offset/limit with proper indexing
- Optimized sorting with database-level ORDER BY clauses
- Join optimization for related entity data

### Filter Implementation
- WHERE clause construction based on provided query parameters
- SQL injection prevention through parameterized queries
- Proper type conversion for enum-based filters
- Null value handling for optional filters

### Performance Considerations
- Query result caching for frequently accessed template lists
- Database connection pooling for concurrent requests
- Efficient COUNT queries for pagination metadata
- Index utilization for optimal query performance

## Integration Points

### Subscription Management System
- Templates define available quotas for each subscription plan
- Plan upgrade/downgrade scenarios reference template configurations
- Billing integration uses template data for usage-based calculations

### Organization Onboarding
- New organization creation references applicable templates
- Template availability determines organization capabilities
- Organization type selection influences available templates

### Quota Enforcement Engine
- Runtime quota checks query template definitions
- Template changes trigger quota recalculation for affected organizations
- Usage tracking validates against template-defined limits

### Administrative Tools
- Admin dashboards display template information
- Template management interfaces use this endpoint for data population
- Audit tools track template access and modifications

## Performance Considerations

### Caching Strategy
- Redis caching for frequently accessed template lists
- Cache keys based on filter combinations and pagination parameters
- TTL-based cache invalidation for data freshness
- Cache warming for common filter combinations

### Database Performance
- Composite indexes on filter combinations
- Query plan optimization for complex filters
- Result set limitation to prevent excessive memory usage
- Connection pooling for database efficiency

### Response Optimization
- Minimal data transfer through selective field projection
- Compressed responses for large template lists
- Efficient JSON serialization for complex template objects
- Response streaming for very large result sets

## Security & Compliance

### Access Control
- Administrative authentication required for all template access
- Role-based access control for different admin privilege levels
- Audit logging for all template retrieval operations
- Session management for admin users

### Data Protection
- Template data considered business-sensitive information
- Secure transmission through HTTPS
- No exposure of internal template implementation details
- Controlled access to template configuration metadata

### Audit and Compliance
- All template access operations logged for audit trails
- Compliance reporting includes template access patterns
- Data retention policies applied to audit logs
- Regulatory compliance support for template management

## Usage Examples

### cURL Examples

#### Basic Template List
```bash
curl -X GET "https://api.example.com/v1/quota-templates" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Filtered Template List
```bash
curl -X GET "https://api.example.com/v1/quota-templates?organization=TongPlace&serviceCategory=Storage&subscribePlan=PRO" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Paginated Template List with Sorting
```bash
curl -X GET "https://api.example.com/v1/quota-templates?page=2&limit=10&sortBy=type&sortOrder=ASC" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### TypeScript Example
```typescript
interface QuotaTemplate {
  id: number;
  uuid: string;
  type: string;
  organization: string;
  serviceCategory: string;
  subscribePlan: string;
  atomicQuotaType: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

interface QuotaTemplateListResponse {
  data: QuotaTemplate[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  filters: Record<string, any>;
  sorting: {
    sortBy: string;
    sortOrder: string;
  };
}

interface QuotaTemplateFilters {
  organization?: string;
  serviceCategory?: string;
  subscribePlan?: string;
  type?: string;
  atomicQuotaType?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

const getQuotaTemplates = async (
  filters: QuotaTemplateFilters = {},
  adminToken: string
): Promise<QuotaTemplateListResponse> => {
  const queryParams = new URLSearchParams();
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      queryParams.append(key, value.toString());
    }
  });
  
  const response = await fetch(`/v1/quota-templates?${queryParams}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch quota templates: ${response.statusText}`);
  }
  
  return response.json();
};

// Usage examples
const allTemplates = await getQuotaTemplates({}, adminToken);

const tongPlaceStorageTemplates = await getQuotaTemplates({
  organization: 'TongPlace',
  serviceCategory: 'Storage',
  page: 1,
  limit: 20
}, adminToken);

const sortedTemplates = await getQuotaTemplates({
  sortBy: 'type',
  sortOrder: 'ASC'
}, adminToken);
```

### Python Example
```python
import requests
from typing import Dict, Optional, List, Any
from dataclasses import dataclass

@dataclass
class QuotaTemplateFilters:
    organization: Optional[str] = None
    service_category: Optional[str] = None
    subscribe_plan: Optional[str] = None
    type: Optional[str] = None
    atomic_quota_type: Optional[str] = None
    page: Optional[int] = None
    limit: Optional[int] = None
    sort_by: Optional[str] = None
    sort_order: Optional[str] = None

def get_quota_templates(
    filters: QuotaTemplateFilters = QuotaTemplateFilters(),
    admin_token: str,
    base_url: str = "https://api.example.com"
) -> Dict[str, Any]:
    """Retrieve quota templates with optional filtering and pagination"""
    
    # Build query parameters
    params = {}
    if filters.organization:
        params['organization'] = filters.organization
    if filters.service_category:
        params['serviceCategory'] = filters.service_category
    if filters.subscribe_plan:
        params['subscribePlan'] = filters.subscribe_plan
    if filters.type:
        params['type'] = filters.type
    if filters.atomic_quota_type:
        params['atomicQuotaType'] = filters.atomic_quota_type
    if filters.page:
        params['page'] = filters.page
    if filters.limit:
        params['limit'] = filters.limit
    if filters.sort_by:
        params['sortBy'] = filters.sort_by
    if filters.sort_order:
        params['sortOrder'] = filters.sort_order
    
    headers = {
        'Authorization': f'Bearer {admin_token}',
        'Content-Type': 'application/json'
    }
    
    response = requests.get(
        f'{base_url}/v1/quota-templates',
        params=params,
        headers=headers
    )
    
    response.raise_for_status()
    return response.json()

# Usage examples
all_templates = get_quota_templates(admin_token=admin_token)

# Filter templates for TongPlace storage quotas
storage_filters = QuotaTemplateFilters(
    organization='TongPlace',
    service_category='Storage',
    subscribe_plan='PRO'
)
storage_templates = get_quota_templates(storage_filters, admin_token)

# Get paginated results with sorting
paginated_filters = QuotaTemplateFilters(
    page=2,
    limit=10,
    sort_by='type',
    sort_order='ASC'
)
paginated_templates = get_quota_templates(paginated_filters, admin_token)

print(f"Found {storage_templates['pagination']['totalItems']} storage templates")
for template in storage_templates['data']:
    print(f"- {template['type']} for {template['subscribePlan']} plan")
```