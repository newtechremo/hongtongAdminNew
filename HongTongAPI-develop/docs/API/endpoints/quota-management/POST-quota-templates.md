# POST /v1/quota-templates

## Endpoint Overview
Creates a new quota template that defines resource limits and service allocations for different subscription plans and organization types. Quota templates serve as blueprints for configuring multi-tenant resource management, ensuring fair usage policies across the HyeonJangTong construction site management platform.

## HTTP Method & URL
```
POST /v1/quota-templates
```

## Authentication & Authorization
**Required:** Yes  
**Type:** JWT Back Office Admin Authentication  
**Guard:** `JWTBackOfficeAdminGuard`

Only back office administrators can create quota templates to maintain system integrity and prevent unauthorized resource allocation changes.

## Request Parameters

### Content Type
```
Content-Type: application/json
```

### Request Headers
```http
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Request Body Schema
```json
{
  "type": "string",
  "organization": "string",
  "serviceCategory": "string",
  "subscribePlan": "string",
  "atomicQuotaType": "string"
}
```

### Request Body Parameters
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `type` | `TResourceQuota` | Yes | Resource quota type identifier | Must be valid ResourceQuotaEnum value |
| `organization` | `TOrganizationResourceKey` | Yes | Target organization type | Must be: "Contractor", "PartnerCompany", or "TongPlace" |
| `serviceCategory` | `TServiceCategoryKeyForQuota` | Yes | Service category for quota application | Must be: "Storage", "UserRegister", or "SendSMS" |
| `subscribePlan` | `TRemoSubscribePlanType` | Yes | Associated subscription plan | Must be: "PROMOTION", "FREE", "BASIC", "PRO", or "PAY-AS-YOU-GO" |
| `atomicQuotaType` | `TAtomicQuotaType` | Yes | Atomic quota type classification | Must be: "LengthQuota", "SizeQuota", "DownloadQuota", or "CallCountQuota" |

### Valid Enum Values

#### Resource Quota Types (`type`)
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

#### Organization Types (`organization`)
- `Contractor` - Individual contractor organizations
- `PartnerCompany` - Partner company organizations
- `TongPlace` - Construction site/workplace organizations

#### Service Categories (`serviceCategory`)
- `Storage` - File storage and management services
- `UserRegister` - User registration and management services
- `SendSMS` - SMS notification services

#### Subscription Plans (`subscribePlan`)
- `PROMOTION` - Promotional plans with special pricing
- `FREE` - Free tier with basic features
- `BASIC` - Standard plan for small organizations
- `PRO` - Advanced plan for large organizations
- `PAY-AS-YOU-GO` - Usage-based pricing model

#### Atomic Quota Types (`atomicQuotaType`)
- `LengthQuota` - Count-based limits (number of items)
- `SizeQuota` - Size-based limits (storage capacity)
- `DownloadQuota` - Download operation limits
- `CallCountQuota` - API call frequency limits

## Request/Response Examples

### Example Request
```json
{
  "type": "StorageSizeQuota",
  "organization": "TongPlace",
  "serviceCategory": "Storage",
  "subscribePlan": "PRO",
  "atomicQuotaType": "SizeQuota"
}
```

### Success Response (201 Created)
```json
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
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Unique identifier for the quota template |
| `uuid` | string | UUID of the created quota template |
| `type` | string | Resource quota type |
| `organization` | string | Organization type this template applies to |
| `serviceCategory` | string | Service category for quota enforcement |
| `subscribePlan` | string | Associated subscription plan |
| `atomicQuotaType` | string | Atomic quota classification |
| `createdAt` | string | Creation timestamp (ISO 8601) |
| `updatedAt` | string | Last update timestamp (ISO 8601) |
| `deletedAt` | string | Deletion timestamp (null for active templates) |

## Business Logic

### Template Creation Rules
1. **Unique Combination**: Each combination of `type`, `organization`, `serviceCategory`, `subscribePlan`, and `atomicQuotaType` must be unique
2. **Hierarchical Structure**: Templates define the foundation for organization-specific quota enforcement
3. **Plan Association**: Templates are tightly coupled with subscription plans to enable tiered service offerings
4. **Resource Mapping**: Templates establish the relationship between abstract quota types and concrete resource limits

### Quota Template Hierarchy
```
Organization (Contractor/PartnerCompany/TongPlace)
└── Service Category (Storage/UserRegister/SendSMS)
    └── Subscription Plan (FREE/BASIC/PRO/etc.)
        └── Resource Type (StorageSizeQuota/UserRegisterLengthQuota/etc.)
            └── Atomic Quota Type (SizeQuota/LengthQuota/etc.)
```

### Template Activation Flow
1. Template creation establishes the quota structure
2. Organization quota instances are derived from templates
3. Runtime quota enforcement uses template definitions
4. Usage tracking references template configurations

### Service Integration Points
- **Subscription Management**: Templates define what quotas are available per plan
- **Organization Onboarding**: New organizations inherit quotas based on their plan's templates
- **Usage Enforcement**: Runtime quota checks reference template definitions
- **Billing Integration**: Template configurations drive usage-based billing calculations

## Error Handling

### 400 Bad Request - Invalid Input
```json
{
  "statusCode": 400,
  "message": [
    "type must be a valid ResourceQuotaEnum value",
    "organization must be a valid OrganizationQuotaEnum value"
  ],
  "error": "Bad Request"
}
```

### 400 Bad Request - Duplicate Template
```json
{
  "statusCode": 400,
  "message": "Quota template with this combination already exists",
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

### 422 Unprocessable Entity - Business Rule Violation
```json
{
  "statusCode": 422,
  "message": "Invalid quota type and atomic quota type combination",
  "error": "Unprocessable Entity"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while creating quota template",
  "error": "Internal Server Error"
}
```

## Database Operations

### Entity Relationships
- **QuotaTemplate**: Main entity storing template configuration
- **OrganizationQuota**: Runtime quota instances derived from templates
- **SubscribePlan**: Associated subscription plan entity
- **AtomicQuota**: Individual quota value definitions

### Transaction Handling
- Template creation uses database transactions for consistency
- Rollback occurs if validation fails during creation
- Audit trail maintained for template lifecycle events

### Data Validation
- Foreign key constraints ensure valid organization types
- Enum validation prevents invalid quota type combinations
- Unique constraints prevent duplicate template configurations

## Integration Points

### Subscription Plan Integration
- Templates are referenced during plan activation
- Plan changes trigger quota template reassessment
- Billing calculations use template configurations

### Organization Management
- New organization creation references applicable templates
- Organization type determines available template options
- Template changes affect existing organization quotas

### Usage Tracking System
- Runtime quota enforcement queries template definitions
- Usage metrics are validated against template limits
- Threshold alerts use template-defined boundaries

### Audit and Compliance
- Template creation events are logged for compliance
- Changes require administrative approval
- Template history maintained for audit trails

## Performance Considerations

### Template Caching
- Frequently accessed templates are cached in Redis
- Cache invalidation occurs on template modifications
- Multi-level caching for optimal performance

### Database Optimization
- Indexed queries on template lookup fields
- Optimized joins for organization quota derivation
- Batch operations for bulk template management

### Scalability Factors
- Template structure supports multi-tenant scaling
- Efficient template resolution for high-volume usage checks
- Minimal database impact for quota enforcement queries

## Security & Compliance

### Access Control
- Admin-only template creation prevents unauthorized modifications
- Role-based access ensures proper template management
- Audit logs track all template creation activities

### Data Protection
- Template configurations may contain business-sensitive quota limits
- Secure storage of template metadata
- Controlled access to template configuration data

### Compliance Requirements
- Template creation follows data governance policies
- Audit trails meet compliance reporting requirements
- Template versioning supports regulatory change tracking

## Usage Examples

### cURL Example
```bash
curl -X POST "https://api.example.com/v1/quota-templates" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "type": "UserRegisterLengthQuota",
    "organization": "Contractor",
    "serviceCategory": "UserRegister",
    "subscribePlan": "BASIC",
    "atomicQuotaType": "LengthQuota"
  }'
```

### TypeScript Example
```typescript
interface CreateQuotaTemplateRequest {
  type: string;
  organization: string;
  serviceCategory: string;
  subscribePlan: string;
  atomicQuotaType: string;
}

const createQuotaTemplate = async (
  templateData: CreateQuotaTemplateRequest,
  adminToken: string
) => {
  const response = await fetch('/v1/quota-templates', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(templateData)
  });
  
  if (!response.ok) {
    throw new Error(`Failed to create quota template: ${response.statusText}`);
  }
  
  return response.json();
};

// Usage
const newTemplate = await createQuotaTemplate({
  type: 'StorageSizeQuota',
  organization: 'TongPlace',
  serviceCategory: 'Storage',
  subscribePlan: 'PRO',
  atomicQuotaType: 'SizeQuota'
}, adminJwtToken);
```

### Python Example
```python
import requests
from typing import Dict, Any

def create_quota_template(
    template_data: Dict[str, str],
    admin_token: str,
    base_url: str = "https://api.example.com"
) -> Dict[str, Any]:
    """Create a new quota template"""
    
    headers = {
        'Authorization': f'Bearer {admin_token}',
        'Content-Type': 'application/json'
    }
    
    response = requests.post(
        f'{base_url}/v1/quota-templates',
        json=template_data,
        headers=headers
    )
    
    response.raise_for_status()
    return response.json()

# Usage example
template_config = {
    "type": "SendNationalSMSQuota",
    "organization": "PartnerCompany",
    "serviceCategory": "SendSMS",
    "subscribePlan": "BASIC",
    "atomicQuotaType": "CallCountQuota"
}

result = create_quota_template(template_config, admin_token)
print(f"Created template with ID: {result['id']}")
```