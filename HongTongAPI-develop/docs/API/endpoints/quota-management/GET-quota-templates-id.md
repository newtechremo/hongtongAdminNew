# GET /v1/quota-templates/{id}

## Endpoint Overview
Retrieves a specific quota template by its unique identifier. This endpoint provides detailed information about individual quota template configurations, enabling administrators to inspect specific resource allocation policies and their associated metadata within the HyeonJangTong construction site management platform.

## HTTP Method & URL
```
GET /v1/quota-templates/{id}
```

## Authentication & Authorization
**Required:** Yes  
**Type:** JWT Back Office Admin Authentication  
**Guard:** `JWTBackOfficeAdminGuard`

Only back office administrators can access individual quota template details to maintain system security and prevent unauthorized access to business-critical resource allocation configurations.

## Request Parameters

### Path Parameters
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `id` | number | Yes | Unique identifier of the quota template | Must be a positive integer |

### Request Headers
```http
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `includeDeleted` | boolean | No | false | Include soft-deleted templates in search |
| `includeUsageStats` | boolean | No | false | Include usage statistics for the template |
| `includeRelatedQuotas` | boolean | No | false | Include related organization quota instances |

## Request/Response Examples

### Basic Request
```http
GET /v1/quota-templates/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Request with Additional Data
```http
GET /v1/quota-templates/1?includeUsageStats=true&includeRelatedQuotas=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response (200 OK)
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
  "deletedAt": null,
  "metadata": {
    "description": "Storage size quota for TongPlace PRO plan organizations",
    "defaultValue": 10737418240,
    "defaultUnit": "B",
    "maxValue": 107374182400,
    "isEnforceable": true,
    "isVisible": true
  },
  "usageStats": {
    "activeOrganizations": 45,
    "totalUsageCount": 1250,
    "averageUsage": 7516192768,
    "peakUsage": 10200547328,
    "lastUsageAt": "2024-01-20T14:30:00.000Z"
  },
  "relatedQuotas": [
    {
      "organizationUuid": "org-550e8400-e29b-41d4-a716-446655440000",
      "organizationType": "TongPlace",
      "organizationName": "현장관리 건설현장",
      "currentValue": 8589934592,
      "maxValue": 10737418240,
      "usagePercentage": 80.0,
      "lastUpdated": "2024-01-20T14:30:00.000Z"
    },
    {
      "organizationUuid": "org-550e8400-e29b-41d4-a716-446655440001",
      "organizationType": "TongPlace",
      "organizationName": "스마트 건설현장",
      "currentValue": 5368709120,
      "maxValue": 10737418240,
      "usagePercentage": 50.0,
      "lastUpdated": "2024-01-20T12:15:00.000Z"
    }
  ]
}
```

### Minimal Response (includeUsageStats=false, includeRelatedQuotas=false)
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
| `uuid` | string | UUID of the quota template |
| `type` | string | Resource quota type identifier |
| `organization` | string | Organization type this template applies to |
| `serviceCategory` | string | Service category for quota enforcement |
| `subscribePlan` | string | Associated subscription plan |
| `atomicQuotaType` | string | Atomic quota classification |
| `createdAt` | string | Creation timestamp (ISO 8601) |
| `updatedAt` | string | Last update timestamp (ISO 8601) |
| `deletedAt` | string | Deletion timestamp (null for active templates) |
| `metadata` | object | Additional template configuration data (optional) |
| `usageStats` | object | Template usage statistics (optional) |
| `relatedQuotas` | array | Organizations using this template (optional) |

#### Metadata Object Fields (when available)
| Field | Type | Description |
|-------|------|-------------|
| `description` | string | Human-readable description of the template |
| `defaultValue` | number | Default quota value for new organizations |
| `defaultUnit` | string | Unit of measurement (B, KB, MB, GB, TB, COUNT, LENGTH) |
| `maxValue` | number | Maximum allowed quota value |
| `isEnforceable` | boolean | Whether quota enforcement is active |
| `isVisible` | boolean | Whether quota is visible to organizations |

#### Usage Statistics Object Fields (when includeUsageStats=true)
| Field | Type | Description |
|-------|------|-------------|
| `activeOrganizations` | number | Number of organizations using this template |
| `totalUsageCount` | number | Total number of quota usage events |
| `averageUsage` | number | Average quota usage across organizations |
| `peakUsage` | number | Peak quota usage recorded |
| `lastUsageAt` | string | Timestamp of most recent usage event |

#### Related Quota Object Fields (when includeRelatedQuotas=true)
| Field | Type | Description |
|-------|------|-------------|
| `organizationUuid` | string | UUID of the organization |
| `organizationType` | string | Type of organization |
| `organizationName` | string | Display name of the organization |
| `currentValue` | number | Current quota usage value |
| `maxValue` | number | Maximum quota limit |
| `usagePercentage` | number | Usage as percentage of maximum |
| `lastUpdated` | string | Timestamp of last quota update |

## Business Logic

### Template Retrieval Rules
1. **Identity Verification**: Template ID must exist and be accessible
2. **Soft Delete Handling**: Deleted templates are excluded unless explicitly requested
3. **Related Data Loading**: Optional inclusion of usage statistics and related quotas
4. **Performance Optimization**: Minimal data returned by default to optimize response time
5. **Access Control**: Only administrators can access template details

### Template Status Interpretation
- **Active Template** (`deletedAt: null`): Available for new quota assignments
- **Deleted Template** (`deletedAt: not null`): Soft-deleted, retained for audit purposes
- **Legacy Template**: Still referenced by existing organizations but not used for new assignments

### Usage Statistics Calculation
When `includeUsageStats=true`:
- Statistics are calculated in real-time from organization quota usage
- Aggregated data provides insights into template utilization
- Performance considerations may apply for templates with many organizations

### Related Quota Discovery
When `includeRelatedQuotas=true`:
- All organization quotas derived from this template are included
- Current usage values are retrieved from live quota enforcement data
- Limited to first 100 related quotas for performance

## Error Handling

### 400 Bad Request - Invalid ID Format
```json
{
  "statusCode": 400,
  "message": "Invalid template ID format. ID must be a positive integer.",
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

### 404 Not Found - Template Does Not Exist
```json
{
  "statusCode": 404,
  "message": "Quota template with ID 999 not found",
  "error": "Not Found"
}
```

### 404 Not Found - Template Deleted (when includeDeleted=false)
```json
{
  "statusCode": 404,
  "message": "Quota template with ID 5 has been deleted",
  "error": "Not Found"
}
```

### 410 Gone - Template Permanently Removed
```json
{
  "statusCode": 410,
  "message": "Quota template has been permanently removed from the system",
  "error": "Gone"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many requests for template details. Please try again later.",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while retrieving quota template",
  "error": "Internal Server Error"
}
```

## Database Operations

### Primary Query Operations
- Single record lookup by primary key (ID)
- Optional joins for related data (usage statistics, organization quotas)
- Efficient indexing on ID field for fast retrieval
- Soft delete filtering based on deletedAt field

### Related Data Aggregation
- Usage statistics calculated through aggregation queries
- Related quota lookup with pagination for large datasets
- Optimized joins to prevent N+1 query problems
- Cached statistics for frequently accessed templates

### Performance Optimizations
- Primary key lookup for fastest retrieval
- Selective field loading based on query parameters
- Connection pooling for database efficiency
- Query result caching for repeated requests

## Integration Points

### Template Management System
- Template details used in administrative interfaces
- Configuration data feeds template editing forms
- Usage statistics inform template optimization decisions

### Organization Quota Management
- Related quota information provides organization-specific insights
- Template changes affect all related organization quotas
- Usage patterns help identify quota adjustment needs

### Subscription Plan Management
- Template details support plan comparison features
- Plan upgrades reference template configurations
- Billing integration uses template metadata for calculations

### Audit and Compliance Systems
- Template access events logged for audit trails
- Compliance reporting includes template access patterns
- Template configuration changes tracked through version history

## Performance Considerations

### Response Time Optimization
- Minimal data returned by default for fast responses
- Optional data inclusion allows clients to control response size
- Database indexes optimized for ID-based lookups
- Connection pooling reduces database overhead

### Caching Strategy
- Frequently accessed templates cached in Redis
- Cache keys include query parameter combinations
- TTL-based cache invalidation for data freshness
- Cache warming for commonly accessed templates

### Database Performance
- Primary key indexes for optimal ID lookups
- Composite indexes for related data queries
- Query optimization for usage statistics calculation
- Efficient pagination for related quota lists

## Security & Compliance

### Access Control
- Administrative authentication required for template access
- Role-based access control for different admin levels
- Audit logging for all template detail requests
- Session validation for admin users

### Data Protection
- Template configuration data considered business-sensitive
- Secure transmission through HTTPS
- No exposure of internal implementation details
- Controlled access to usage statistics and related data

### Audit and Compliance
- All template access operations logged with user identification
- Compliance reporting includes template access frequency
- Data retention policies applied to access logs
- Regulatory compliance support for template auditing

## Usage Examples

### cURL Examples

#### Basic Template Retrieval
```bash
curl -X GET "https://api.example.com/v1/quota-templates/1" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Template with Usage Statistics
```bash
curl -X GET "https://api.example.com/v1/quota-templates/1?includeUsageStats=true" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Complete Template Information
```bash
curl -X GET "https://api.example.com/v1/quota-templates/1?includeUsageStats=true&includeRelatedQuotas=true" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Include Deleted Templates
```bash
curl -X GET "https://api.example.com/v1/quota-templates/5?includeDeleted=true" \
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
  metadata?: {
    description: string;
    defaultValue: number;
    defaultUnit: string;
    maxValue: number;
    isEnforceable: boolean;
    isVisible: boolean;
  };
  usageStats?: {
    activeOrganizations: number;
    totalUsageCount: number;
    averageUsage: number;
    peakUsage: number;
    lastUsageAt: string;
  };
  relatedQuotas?: Array<{
    organizationUuid: string;
    organizationType: string;
    organizationName: string;
    currentValue: number;
    maxValue: number;
    usagePercentage: number;
    lastUpdated: string;
  }>;
}

interface GetQuotaTemplateOptions {
  includeDeleted?: boolean;
  includeUsageStats?: boolean;
  includeRelatedQuotas?: boolean;
}

const getQuotaTemplate = async (
  templateId: number,
  options: GetQuotaTemplateOptions = {},
  adminToken: string
): Promise<QuotaTemplate> => {
  const queryParams = new URLSearchParams();
  
  if (options.includeDeleted) {
    queryParams.append('includeDeleted', 'true');
  }
  if (options.includeUsageStats) {
    queryParams.append('includeUsageStats', 'true');
  }
  if (options.includeRelatedQuotas) {
    queryParams.append('includeRelatedQuotas', 'true');
  }
  
  const url = `/v1/quota-templates/${templateId}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Quota template ${templateId} not found`);
    }
    throw new Error(`Failed to fetch quota template: ${response.statusText}`);
  }
  
  return response.json();
};

// Usage examples
const basicTemplate = await getQuotaTemplate(1, {}, adminToken);

const templateWithStats = await getQuotaTemplate(1, {
  includeUsageStats: true
}, adminToken);

const completeTemplate = await getQuotaTemplate(1, {
  includeUsageStats: true,
  includeRelatedQuotas: true
}, adminToken);

// Handle deleted templates
try {
  const deletedTemplate = await getQuotaTemplate(5, {
    includeDeleted: true
  }, adminToken);
  
  if (deletedTemplate.deletedAt) {
    console.log(`Template was deleted at: ${deletedTemplate.deletedAt}`);
  }
} catch (error) {
  console.error('Template not found or access denied');
}
```

### Python Example
```python
import requests
from typing import Dict, Optional, Any
from dataclasses import dataclass

@dataclass
class GetQuotaTemplateOptions:
    include_deleted: bool = False
    include_usage_stats: bool = False
    include_related_quotas: bool = False

def get_quota_template(
    template_id: int,
    options: GetQuotaTemplateOptions = GetQuotaTemplateOptions(),
    admin_token: str,
    base_url: str = "https://api.example.com"
) -> Dict[str, Any]:
    """Retrieve a specific quota template by ID"""
    
    # Build query parameters
    params = {}
    if options.include_deleted:
        params['includeDeleted'] = 'true'
    if options.include_usage_stats:
        params['includeUsageStats'] = 'true'
    if options.include_related_quotas:
        params['includeRelatedQuotas'] = 'true'
    
    headers = {
        'Authorization': f'Bearer {admin_token}',
        'Content-Type': 'application/json'
    }
    
    response = requests.get(
        f'{base_url}/v1/quota-templates/{template_id}',
        params=params,
        headers=headers
    )
    
    if response.status_code == 404:
        raise ValueError(f"Quota template {template_id} not found")
    
    response.raise_for_status()
    return response.json()

def analyze_template_usage(template_id: int, admin_token: str) -> None:
    """Analyze template usage and related quotas"""
    
    options = GetQuotaTemplateOptions(
        include_usage_stats=True,
        include_related_quotas=True
    )
    
    template = get_quota_template(template_id, options, admin_token)
    
    print(f"Template: {template['type']} for {template['organization']}")
    print(f"Plan: {template['subscribePlan']}")
    
    if 'usageStats' in template:
        stats = template['usageStats']
        print(f"Active Organizations: {stats['activeOrganizations']}")
        print(f"Average Usage: {stats['averageUsage']:,} bytes")
        print(f"Peak Usage: {stats['peakUsage']:,} bytes")
    
    if 'relatedQuotas' in template:
        quotas = template['relatedQuotas']
        print(f"Related Quotas: {len(quotas)}")
        
        high_usage = [q for q in quotas if q['usagePercentage'] > 80]
        if high_usage:
            print(f"High Usage Organizations ({len(high_usage)}):")
            for quota in high_usage:
                print(f"  - {quota['organizationName']}: {quota['usagePercentage']:.1f}%")

# Usage examples
try:
    # Basic template retrieval
    template = get_quota_template(1, admin_token=admin_token)
    print(f"Retrieved template: {template['uuid']}")
    
    # Template with comprehensive data
    detailed_template = get_quota_template(
        1,
        GetQuotaTemplateOptions(
            include_usage_stats=True,
            include_related_quotas=True
        ),
        admin_token
    )
    
    # Analyze template usage patterns
    analyze_template_usage(1, admin_token)
    
    # Check deleted template
    deleted_template = get_quota_template(
        5,
        GetQuotaTemplateOptions(include_deleted=True),
        admin_token
    )
    
    if deleted_template.get('deletedAt'):
        print(f"Template was deleted: {deleted_template['deletedAt']}")
        
except ValueError as e:
    print(f"Template error: {e}")
except requests.RequestException as e:
    print(f"Request failed: {e}")
```