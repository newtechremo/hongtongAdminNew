# PATCH /v1/quota-templates/{id}

## Endpoint Overview
Updates an existing quota template's configuration while maintaining system integrity and preserving existing organization quota relationships. This endpoint enables administrators to modify template properties, adjust resource allocation policies, and fine-tune multi-tenant quota management within the HyeonJangTong construction site management platform.

## HTTP Method & URL
```
PATCH /v1/quota-templates/{id}
```

## Authentication & Authorization
**Required:** Yes  
**Type:** JWT Back Office Admin Authentication  
**Guard:** `JWTBackOfficeAdminGuard`

Only back office administrators can update quota templates to ensure system stability and prevent unauthorized modifications to critical resource allocation policies.

## Request Parameters

### Path Parameters
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `id` | number | Yes | Unique identifier of the quota template to update | Must be a positive integer |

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
All fields are optional for PATCH operations. Only provided fields will be updated.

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
| `type` | `TResourceQuota` | No | Resource quota type identifier | Must be valid ResourceQuotaEnum value |
| `organization` | `TOrganizationResourceKey` | No | Target organization type | Must be: "Contractor", "PartnerCompany", or "TongPlace" |
| `serviceCategory` | `TServiceCategoryKeyForQuota` | No | Service category for quota application | Must be: "Storage", "UserRegister", or "SendSMS" |
| `subscribePlan` | `TRemoSubscribePlanType` | No | Associated subscription plan | Must be: "PROMOTION", "FREE", "BASIC", "PRO", or "PAY-AS-YOU-GO" |
| `atomicQuotaType` | `TAtomicQuotaType` | No | Atomic quota type classification | Must be: "LengthQuota", "SizeQuota", "DownloadQuota", or "CallCountQuota" |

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

### Partial Update Example - Change Subscription Plan
```json
{
  "subscribePlan": "PRO"
}
```

### Multiple Field Update Example
```json
{
  "organization": "PartnerCompany",
  "subscribePlan": "BASIC",
  "atomicQuotaType": "CallCountQuota"
}
```

### Success Response (200 OK)
```json
{
  "id": 1,
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "type": "StorageSizeQuota",
  "organization": "PartnerCompany",
  "serviceCategory": "Storage", 
  "subscribePlan": "BASIC",
  "atomicQuotaType": "CallCountQuota",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-20T14:30:00.000Z",
  "deletedAt": null,
  "changeHistory": [
    {
      "field": "organization",
      "oldValue": "TongPlace",
      "newValue": "PartnerCompany",
      "changedAt": "2024-01-20T14:30:00.000Z",
      "changedBy": "admin-550e8400-e29b-41d4-a716-446655440000"
    },
    {
      "field": "subscribePlan", 
      "oldValue": "PRO",
      "newValue": "BASIC",
      "changedAt": "2024-01-20T14:30:00.000Z",
      "changedBy": "admin-550e8400-e29b-41d4-a716-446655440000"
    },
    {
      "field": "atomicQuotaType",
      "oldValue": "SizeQuota", 
      "newValue": "CallCountQuota",
      "changedAt": "2024-01-20T14:30:00.000Z",
      "changedBy": "admin-550e8400-e29b-41d4-a716-446655440000"
    }
  ],
  "affectedOrganizations": {
    "count": 15,
    "requiresQuotaRecalculation": true,
    "estimatedRecalculationTime": "2024-01-20T14:35:00.000Z"
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Unique identifier for the quota template |
| `uuid` | string | UUID of the updated quota template |
| `type` | string | Resource quota type |
| `organization` | string | Organization type this template applies to |
| `serviceCategory` | string | Service category for quota enforcement |
| `subscribePlan` | string | Associated subscription plan |
| `atomicQuotaType` | string | Atomic quota classification |
| `createdAt` | string | Creation timestamp (ISO 8601) |
| `updatedAt` | string | Last update timestamp (ISO 8601) |
| `deletedAt` | string | Deletion timestamp (null for active templates) |
| `changeHistory` | array | Record of changes made in this update |
| `affectedOrganizations` | object | Information about organizations affected by changes |

#### Change History Object Fields
| Field | Type | Description |
|-------|------|-------------|
| `field` | string | Name of the field that was changed |
| `oldValue` | string | Previous value before update |
| `newValue` | string | New value after update |
| `changedAt` | string | Timestamp when change was made |
| `changedBy` | string | UUID of the admin who made the change |

#### Affected Organizations Object Fields
| Field | Type | Description |
|-------|------|-------------|
| `count` | number | Number of organizations using this template |
| `requiresQuotaRecalculation` | boolean | Whether quota recalculation is needed |
| `estimatedRecalculationTime` | string | Expected completion time for recalculation |

## Business Logic

### Update Rules and Constraints
1. **Template Uniqueness**: Updated combination of fields must remain unique across all templates
2. **Active Organization Impact**: Changes affect all organizations currently using this template
3. **Backward Compatibility**: Updates preserve existing organization quota relationships where possible
4. **Cascade Updates**: Template changes trigger quota recalculation for affected organizations
5. **Audit Trail**: All changes are logged with administrator identification and timestamps

### Template Update Impact Assessment
Before applying updates, the system evaluates:
- Number of organizations currently using the template
- Compatibility of new configuration with existing quota usage
- Required recalculation scope for affected organization quotas
- Potential service disruption during quota updates

### Change Propagation Flow
1. **Validation**: Verify update request against business rules
2. **Impact Analysis**: Assess affected organizations and quota instances
3. **Template Update**: Apply changes to template configuration
4. **Quota Synchronization**: Update related organization quotas asynchronously
5. **Audit Logging**: Record change history and affected systems

### Quota Recalculation Process
When template changes affect organization quotas:
- Background jobs process quota updates for affected organizations
- Graceful handling of quota changes to prevent service interruption
- Notification system alerts organizations of quota modifications
- Rollback capabilities for problematic updates

## Error Handling

### 400 Bad Request - Invalid Input
```json
{
  "statusCode": 400,
  "message": [
    "type must be a valid ResourceQuotaEnum value",
    "subscribePlan must be a valid SubscriptionType value"
  ],
  "error": "Bad Request"
}
```

### 400 Bad Request - No Changes Provided
```json
{
  "statusCode": 400,
  "message": "No valid fields provided for update",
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
  "message": "Forbidden - insufficient admin privileges for template modification",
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

### 409 Conflict - Duplicate Template Configuration
```json
{
  "statusCode": 409,
  "message": "Template with this configuration already exists",
  "error": "Conflict",
  "conflictingTemplate": {
    "id": 5,
    "uuid": "550e8400-e29b-41d4-a716-446655440005"
  }
}
```

### 422 Unprocessable Entity - Business Rule Violation
```json
{
  "statusCode": 422,
  "message": "Cannot change template: 45 organizations actively using this configuration",
  "error": "Unprocessable Entity",
  "details": {
    "activeOrganizations": 45,
    "recommendedAction": "Create new template instead of modifying existing"
  }
}
```

### 423 Locked - Template Currently Being Updated
```json
{
  "statusCode": 423,
  "message": "Template is currently being updated by another process",
  "error": "Locked",
  "retryAfter": 30
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while updating quota template",
  "error": "Internal Server Error"
}
```

## Database Operations

### Transaction Management
- Template updates use database transactions for consistency
- Rollback mechanisms for failed updates
- Optimistic locking to prevent concurrent modification conflicts
- Change history tracking within the same transaction

### Cascade Operations
- Related organization quota updates scheduled as background jobs
- Efficient bulk update operations for large organization sets
- Minimal impact on system performance during propagation
- Recovery mechanisms for failed cascade operations

### Data Integrity
- Foreign key constraints prevent invalid references
- Unique constraints enforce template configuration uniqueness
- Validation triggers ensure data consistency
- Audit trail maintenance for compliance

## Integration Points

### Organization Quota System
- Template changes trigger quota recalculation for affected organizations
- Graceful quota updates without service interruption
- Notification system alerts organizations of quota changes
- Historical quota data preserved for audit purposes

### Subscription Management
- Template updates may affect subscription plan capabilities
- Billing system integration for plan-based quota changes
- Customer notification for quota modifications
- Support for subscription plan migrations

### Background Job Processing
- Asynchronous quota recalculation for affected organizations
- Job queuing and prioritization for large update sets
- Progress tracking and status reporting for long-running updates
- Error handling and retry mechanisms for failed jobs

### Audit and Compliance
- Complete change history maintained for regulatory compliance
- Administrative action logging with user identification
- Template modification approval workflows (if required)
- Compliance reporting for quota policy changes

## Performance Considerations

### Update Optimization
- Selective field updates reduce database overhead
- Efficient change detection minimizes unnecessary operations
- Batch processing for organization quota updates
- Background job processing prevents request timeouts

### Concurrency Control
- Optimistic locking prevents conflicting simultaneous updates
- Lock timeouts prevent indefinite blocking
- Retry mechanisms for lock conflicts
- Graceful handling of concurrent update attempts

### Impact Minimization
- Asynchronous processing for organization quota updates
- Staged rollout for large-scale template changes
- Performance monitoring during update operations
- Resource usage optimization for background jobs

## Security & Compliance

### Access Control
- Administrative authentication required for all template updates
- Role-based access control for different modification levels
- Audit logging for all template modification attempts
- Session validation and timeout enforcement

### Change Authorization
- Administrative approval workflows for significant changes
- Risk assessment for high-impact template modifications
- Automated validation of business rule compliance
- Emergency rollback capabilities for problematic changes

### Data Protection
- Secure handling of template configuration changes
- Encryption in transit for sensitive template data
- Controlled access to template modification capabilities
- Compliance with data governance policies

### Audit and Compliance
- Complete audit trail for all template modifications
- Regulatory compliance reporting for quota policy changes
- Data retention policies for change history
- Administrative action tracking for compliance reviews

## Usage Examples

### cURL Examples

#### Simple Field Update
```bash
curl -X PATCH "https://api.example.com/v1/quota-templates/1" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "subscribePlan": "PRO"
  }'
```

#### Multiple Field Update
```bash
curl -X PATCH "https://api.example.com/v1/quota-templates/1" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "organization": "PartnerCompany",
    "subscribePlan": "BASIC",
    "atomicQuotaType": "CallCountQuota"
  }'
```

#### Organization Type Change
```bash
curl -X PATCH "https://api.example.com/v1/quota-templates/1" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "organization": "TongPlace",
    "type": "StorageLengthQuota"
  }'
```

### TypeScript Example
```typescript
interface UpdateQuotaTemplateRequest {
  type?: string;
  organization?: string;
  serviceCategory?: string;
  subscribePlan?: string;
  atomicQuotaType?: string;
}

interface QuotaTemplateUpdateResponse {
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
  changeHistory: Array<{
    field: string;
    oldValue: string;
    newValue: string;
    changedAt: string;
    changedBy: string;
  }>;
  affectedOrganizations: {
    count: number;
    requiresQuotaRecalculation: boolean;
    estimatedRecalculationTime: string;
  };
}

const updateQuotaTemplate = async (
  templateId: number,
  updates: UpdateQuotaTemplateRequest,
  adminToken: string
): Promise<QuotaTemplateUpdateResponse> => {
  // Validate that at least one field is provided
  if (Object.keys(updates).length === 0) {
    throw new Error('At least one field must be provided for update');
  }
  
  const response = await fetch(`/v1/quota-templates/${templateId}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  });
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Quota template ${templateId} not found`);
    }
    if (response.status === 409) {
      const errorData = await response.json();
      throw new Error(`Conflict: ${errorData.message}`);
    }
    if (response.status === 422) {
      const errorData = await response.json();
      throw new Error(`Business rule violation: ${errorData.message}`);
    }
    throw new Error(`Failed to update quota template: ${response.statusText}`);
  }
  
  return response.json();
};

// Usage examples
const upgradeTemplatePlan = async (templateId: number, adminToken: string) => {
  try {
    const result = await updateQuotaTemplate(templateId, {
      subscribePlan: 'PRO'
    }, adminToken);
    
    console.log(`Template ${templateId} upgraded to PRO plan`);
    console.log(`Affected organizations: ${result.affectedOrganizations.count}`);
    
    if (result.affectedOrganizations.requiresQuotaRecalculation) {
      console.log(`Quota recalculation scheduled for: ${result.affectedOrganizations.estimatedRecalculationTime}`);
    }
    
    return result;
  } catch (error) {
    console.error('Failed to upgrade template plan:', error.message);
    throw error;
  }
};

const migrateTemplateConfiguration = async (
  templateId: number,
  newConfig: UpdateQuotaTemplateRequest,
  adminToken: string
) => {
  try {
    const result = await updateQuotaTemplate(templateId, newConfig, adminToken);
    
    console.log('Template migration completed:');
    result.changeHistory.forEach(change => {
      console.log(`  ${change.field}: ${change.oldValue} → ${change.newValue}`);
    });
    
    return result;
  } catch (error) {
    console.error('Template migration failed:', error.message);
    throw error;
  }
};

// Example usage
upgradeTemplatePlan(1, adminToken);

migrateTemplateConfiguration(2, {
  organization: 'PartnerCompany',
  serviceCategory: 'SendSMS',
  atomicQuotaType: 'CallCountQuota'
}, adminToken);
```

### Python Example
```python
import requests
from typing import Dict, Optional, Any, List
from dataclasses import dataclass

@dataclass
class QuotaTemplateUpdate:
    type: Optional[str] = None
    organization: Optional[str] = None
    service_category: Optional[str] = None
    subscribe_plan: Optional[str] = None
    atomic_quota_type: Optional[str] = None
    
    def to_dict(self) -> Dict[str, str]:
        """Convert to dictionary excluding None values"""
        result = {}
        if self.type is not None:
            result['type'] = self.type
        if self.organization is not None:
            result['organization'] = self.organization
        if self.service_category is not None:
            result['serviceCategory'] = self.service_category
        if self.subscribe_plan is not None:
            result['subscribePlan'] = self.subscribe_plan
        if self.atomic_quota_type is not None:
            result['atomicQuotaType'] = self.atomic_quota_type
        return result

def update_quota_template(
    template_id: int,
    updates: QuotaTemplateUpdate,
    admin_token: str,
    base_url: str = "https://api.example.com"
) -> Dict[str, Any]:
    """Update a quota template with partial data"""
    
    update_data = updates.to_dict()
    
    if not update_data:
        raise ValueError("At least one field must be provided for update")
    
    headers = {
        'Authorization': f'Bearer {admin_token}',
        'Content-Type': 'application/json'
    }
    
    response = requests.patch(
        f'{base_url}/v1/quota-templates/{template_id}',
        json=update_data,
        headers=headers
    )
    
    if response.status_code == 404:
        raise ValueError(f"Quota template {template_id} not found")
    elif response.status_code == 409:
        error_data = response.json()
        raise ValueError(f"Conflict: {error_data['message']}")
    elif response.status_code == 422:
        error_data = response.json()
        raise ValueError(f"Business rule violation: {error_data['message']}")
    
    response.raise_for_status()
    return response.json()

def upgrade_template_to_pro(template_id: int, admin_token: str) -> Dict[str, Any]:
    """Upgrade a template to PRO subscription plan"""
    
    updates = QuotaTemplateUpdate(subscribe_plan='PRO')
    result = update_quota_template(template_id, updates, admin_token)
    
    print(f"Template {template_id} upgraded to PRO plan")
    print(f"Affected organizations: {result['affectedOrganizations']['count']}")
    
    if result['affectedOrganizations']['requiresQuotaRecalculation']:
        estimated_time = result['affectedOrganizations']['estimatedRecalculationTime']
        print(f"Quota recalculation scheduled for: {estimated_time}")
    
    return result

def migrate_template_organization(
    template_id: int,
    new_organization: str,
    admin_token: str
) -> Dict[str, Any]:
    """Migrate template to different organization type"""
    
    updates = QuotaTemplateUpdate(organization=new_organization)
    result = update_quota_template(template_id, updates, admin_token)
    
    print(f"Template {template_id} migrated to {new_organization} organization")
    
    # Display change history
    for change in result['changeHistory']:
        print(f"Changed {change['field']}: {change['oldValue']} → {change['newValue']}")
    
    return result

def batch_update_templates(
    template_updates: List[tuple[int, QuotaTemplateUpdate]],
    admin_token: str
) -> List[Dict[str, Any]]:
    """Update multiple templates in batch"""
    
    results = []
    failed_updates = []
    
    for template_id, updates in template_updates:
        try:
            result = update_quota_template(template_id, updates, admin_token)
            results.append(result)
            print(f"✓ Template {template_id} updated successfully")
        except Exception as e:
            failed_updates.append((template_id, str(e)))
            print(f"✗ Template {template_id} update failed: {e}")
    
    if failed_updates:
        print(f"\nFailed updates ({len(failed_updates)}):")
        for template_id, error in failed_updates:
            print(f"  Template {template_id}: {error}")
    
    return results

# Usage examples
try:
    # Single field update
    result = update_quota_template(
        1,
        QuotaTemplateUpdate(subscribe_plan='PRO'),
        admin_token
    )
    
    # Multiple field update
    multi_update = QuotaTemplateUpdate(
        organization='PartnerCompany',
        service_category='Storage',
        atomic_quota_type='SizeQuota'
    )
    result = update_quota_template(2, multi_update, admin_token)
    
    # Convenience functions
    upgrade_template_to_pro(3, admin_token)
    migrate_template_organization(4, 'TongPlace', admin_token)
    
    # Batch updates
    batch_updates = [
        (5, QuotaTemplateUpdate(subscribe_plan='BASIC')),
        (6, QuotaTemplateUpdate(organization='Contractor')),
        (7, QuotaTemplateUpdate(atomic_quota_type='LengthQuota'))
    ]
    batch_update_templates(batch_updates, admin_token)
    
except ValueError as e:
    print(f"Update error: {e}")
except requests.RequestException as e:
    print(f"Request failed: {e}")
```