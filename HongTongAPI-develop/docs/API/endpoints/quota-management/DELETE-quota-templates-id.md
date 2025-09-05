# DELETE /v1/quota-templates/{id}

## Endpoint Overview
Safely removes a quota template from the system while preserving data integrity and maintaining existing organization quota relationships. This endpoint implements soft deletion to retain audit trails and provides options for handling dependent organization quotas within the HyeonJangTong construction site management platform.

## HTTP Method & URL
```
DELETE /v1/quota-templates/{id}
```

## Authentication & Authorization
**Required:** Yes  
**Type:** JWT Back Office Admin Authentication  
**Guard:** `JWTBackOfficeAdminGuard`

Only back office administrators can delete quota templates to ensure system stability and prevent unauthorized removal of critical resource allocation policies.

## Request Parameters

### Path Parameters
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `id` | number | Yes | Unique identifier of the quota template to delete | Must be a positive integer |

### Request Headers
```http
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `force` | boolean | No | false | Force deletion even with active organization quotas |
| `migrateToTemplate` | number | No | - | ID of template to migrate existing quotas to |
| `preserveQuotas` | boolean | No | true | Whether to preserve organization quotas after template deletion |
| `reason` | string | No | - | Reason for deletion (logged for audit) |

### Deletion Strategy Options

#### Safe Deletion (default: `force=false`)
- Prevents deletion if organizations are actively using the template
- Returns error with list of affected organizations
- Recommended for production environments

#### Forced Deletion (`force=true`)
- Deletes template regardless of active usage
- Requires migration strategy or quota preservation plan
- Should be used with caution

#### Migration Deletion (`migrateToTemplate=<id>`)
- Migrates existing organization quotas to specified template
- Validates compatibility between source and target templates
- Ensures seamless transition for affected organizations

#### Preservation Deletion (`preserveQuotas=true`)
- Soft deletes template while preserving organization quotas
- Organization quotas become orphaned but remain functional
- Quotas retain their current values and continue enforcement

## Request/Response Examples

### Basic Deletion Request
```http
DELETE /v1/quota-templates/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Forced Deletion with Reason
```http
DELETE /v1/quota-templates/1?force=true&reason=Template%20no%20longer%20needed
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Migration Deletion
```http
DELETE /v1/quota-templates/1?migrateToTemplate=5&reason=Consolidating%20similar%20templates
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response (200 OK) - Safe Deletion
```json
{
  "deleted": true,
  "templateId": 1,
  "templateUuid": "550e8400-e29b-41d4-a716-446655440000",
  "deletedAt": "2024-01-20T15:30:00.000Z",
  "deletedBy": "admin-550e8400-e29b-41d4-a716-446655440000",
  "deletionType": "soft",
  "reason": "Template no longer needed",
  "affectedOrganizations": {
    "count": 0,
    "migrated": 0,
    "preserved": 0,
    "orphaned": 0
  },
  "cleanup": {
    "relatedDataRemoved": true,
    "cacheInvalidated": true,
    "auditLogCreated": true
  }
}
```

### Success Response (200 OK) - Migration Deletion
```json
{
  "deleted": true,
  "templateId": 1,
  "templateUuid": "550e8400-e29b-41d4-a716-446655440000",
  "deletedAt": "2024-01-20T15:30:00.000Z",
  "deletedBy": "admin-550e8400-e29b-41d4-a716-446655440000",
  "deletionType": "soft",
  "reason": "Consolidating similar templates",
  "migrationDetails": {
    "targetTemplateId": 5,
    "targetTemplateUuid": "550e8400-e29b-41d4-a716-446655440005",
    "migrationStarted": "2024-01-20T15:30:00.000Z",
    "estimatedCompletion": "2024-01-20T15:35:00.000Z"
  },
  "affectedOrganizations": {
    "count": 25,
    "migrated": 25,
    "preserved": 0,
    "orphaned": 0
  },
  "cleanup": {
    "relatedDataRemoved": false,
    "cacheInvalidated": true,
    "auditLogCreated": true,
    "migrationJobScheduled": true
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `deleted` | boolean | Confirmation of successful deletion |
| `templateId` | number | ID of the deleted template |
| `templateUuid` | string | UUID of the deleted template |
| `deletedAt` | string | Timestamp when deletion occurred |
| `deletedBy` | string | UUID of admin who performed deletion |
| `deletionType` | string | Type of deletion: "soft" or "hard" |
| `reason` | string | Provided reason for deletion |
| `migrationDetails` | object | Details about quota migration (if applicable) |
| `affectedOrganizations` | object | Summary of impacted organizations |
| `cleanup` | object | Status of cleanup operations |

#### Migration Details Object Fields (when migrateToTemplate is used)
| Field | Type | Description |
|-------|------|-------------|
| `targetTemplateId` | number | ID of the target template for migration |
| `targetTemplateUuid` | string | UUID of the target template |
| `migrationStarted` | string | Timestamp when migration process began |
| `estimatedCompletion` | string | Expected completion time for migration |

#### Affected Organizations Object Fields
| Field | Type | Description |
|-------|------|-------------|
| `count` | number | Total number of organizations affected |
| `migrated` | number | Number of quotas migrated to another template |
| `preserved` | number | Number of quotas preserved as orphaned |
| `orphaned` | number | Number of quotas left without template reference |

#### Cleanup Object Fields
| Field | Type | Description |
|-------|------|-------------|
| `relatedDataRemoved` | boolean | Whether related template data was cleaned up |
| `cacheInvalidated` | boolean | Whether template caches were invalidated |
| `auditLogCreated` | boolean | Whether audit log entry was created |
| `migrationJobScheduled` | boolean | Whether migration background job was scheduled |

## Business Logic

### Deletion Safety Rules
1. **Active Usage Check**: Templates with active organization quotas cannot be deleted without explicit strategy
2. **Migration Validation**: Target template must be compatible with source template configuration
3. **Orphan Prevention**: Clear strategy required for handling existing organization quotas
4. **Audit Trail**: All deletions logged with administrator identification and reason
5. **Rollback Capability**: Soft deletion enables recovery if needed

### Template Deletion Impact Assessment
Before deletion, the system evaluates:
- Number of organizations currently using the template
- Compatibility of alternative templates for migration
- Impact on quota enforcement for affected organizations
- Required cleanup operations and timeline

### Deletion Strategies

#### 1. Safe Deletion (Recommended)
- Checks for active organization quotas
- Prevents deletion if dependencies exist
- Provides list of affected organizations for review
- Safest option for production environments

#### 2. Migration Deletion
- Automatically migrates organization quotas to compatible template
- Validates template compatibility before proceeding
- Schedules background jobs for quota migration
- Ensures seamless transition for organizations

#### 3. Preservation Deletion
- Soft deletes template while preserving organization quotas
- Quotas become orphaned but remain functional
- Useful when quotas need custom handling
- Requires manual quota management afterward

#### 4. Forced Deletion (Use with Caution)
- Deletes template regardless of dependencies
- May leave orphaned organization quotas
- Should only be used in emergency situations
- Requires careful post-deletion cleanup

### Quota Migration Process
When migration is specified:
1. **Compatibility Check**: Verify target template can accommodate source quotas
2. **Migration Planning**: Calculate required quota adjustments
3. **Batch Processing**: Update organization quotas in background jobs
4. **Validation**: Ensure all quotas migrated successfully
5. **Cleanup**: Remove references to deleted template

## Error Handling

### 400 Bad Request - Invalid Parameters
```json
{
  "statusCode": 400,
  "message": [
    "Template ID must be a positive integer",
    "migrateToTemplate must be a valid template ID"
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
  "message": "Forbidden - insufficient admin privileges for template deletion",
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

### 409 Conflict - Active Organization Quotas (Safe Deletion)
```json
{
  "statusCode": 409,
  "message": "Cannot delete template: 25 organizations are actively using this template",
  "error": "Conflict",
  "activeOrganizations": [
    {
      "uuid": "org-550e8400-e29b-41d4-a716-446655440000",
      "name": "현장관리 건설현장",
      "type": "TongPlace",
      "quotaUsage": 75.5,
      "lastActivity": "2024-01-20T14:30:00.000Z"
    },
    {
      "uuid": "org-550e8400-e29b-41d4-a716-446655440001", 
      "name": "스마트 건설현장",
      "type": "TongPlace",
      "quotaUsage": 45.2,
      "lastActivity": "2024-01-20T12:15:00.000Z"
    }
  ],
  "recommendedActions": [
    "Use migrateToTemplate parameter to migrate quotas",
    "Use force=true with preserveQuotas=true to preserve existing quotas",
    "Manually migrate organizations to different templates first"
  ]
}
```

### 422 Unprocessable Entity - Incompatible Migration Template
```json
{
  "statusCode": 422,
  "message": "Target template is incompatible with source template",
  "error": "Unprocessable Entity",
  "incompatibilityReasons": [
    "Different organization types: TongPlace vs Contractor",
    "Different service categories: Storage vs SendSMS",
    "Different atomic quota types: SizeQuota vs LengthQuota"
  ],
  "sourceTemplate": {
    "id": 1,
    "organization": "TongPlace",
    "serviceCategory": "Storage",
    "atomicQuotaType": "SizeQuota"
  },
  "targetTemplate": {
    "id": 5,
    "organization": "Contractor", 
    "serviceCategory": "SendSMS",
    "atomicQuotaType": "LengthQuota"
  }
}
```

### 423 Locked - Template Currently In Use
```json
{
  "statusCode": 423,
  "message": "Template is currently being updated and cannot be deleted",
  "error": "Locked",
  "lockDetails": {
    "lockedBy": "background-quota-recalculation-job",
    "lockedAt": "2024-01-20T15:25:00.000Z",
    "estimatedUnlockTime": "2024-01-20T15:35:00.000Z"
  }
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while deleting quota template",
  "error": "Internal Server Error"
}
```

## Database Operations

### Soft Deletion Implementation
- Sets `deletedAt` timestamp instead of physical record removal
- Preserves template data for audit trails and recovery
- Excludes deleted templates from normal queries
- Maintains referential integrity for related organization quotas

### Transaction Management
- Template deletion uses database transactions for consistency
- Rollback capabilities for failed deletion operations
- Atomic operations for migration scenarios
- Cleanup operations within transaction boundaries

### Cascade Handling
- Organization quota migration scheduled as background jobs
- Graceful handling of quota updates during template deletion
- Minimal impact on active organization operations
- Recovery mechanisms for failed migration operations

### Data Integrity
- Foreign key constraints prevent orphaned references
- Validation checks ensure quota migration compatibility
- Audit trail maintenance within deletion transaction
- Cleanup verification before transaction commit

## Integration Points

### Organization Quota System
- Quota migration ensures seamless transition for organizations
- Background job processing prevents service interruption
- Notification system alerts organizations of template changes
- Orphaned quota handling for special cases

### Template Management Interface
- Administrative dashboards reflect template deletion status
- Template selection interfaces filter out deleted templates
- Migration tools use compatible template suggestions
- Audit interfaces display deletion history

### Background Job Processing
- Migration operations processed asynchronously
- Job queuing and prioritization for large organization sets
- Progress tracking and status reporting
- Error handling and retry mechanisms

### Audit and Compliance
- Complete deletion audit trail maintained
- Administrative action logging with user identification
- Template deletion approval workflows (if required)
- Compliance reporting for template lifecycle events

## Performance Considerations

### Deletion Optimization
- Soft deletion for immediate response while preserving data
- Background processing for organization quota migrations
- Efficient cleanup operations without system impact
- Batch processing for large organization quota sets

### Migration Performance
- Asynchronous migration processing prevents request timeouts
- Optimized batch updates for organization quotas
- Progress monitoring and status reporting
- Resource usage optimization for background jobs

### Cache Management
- Template cache invalidation on deletion
- Organization quota cache updates during migration
- Efficient cache key management for deleted templates
- Preemptive cache warming for migration targets

## Security & Compliance

### Access Control
- Administrative authentication required for all template deletions
- Role-based access control for different deletion scenarios
- Audit logging for all deletion attempts and completions
- Session validation and timeout enforcement

### Deletion Authorization
- Administrative approval workflows for significant deletions
- Risk assessment for high-impact template removals
- Automated validation of business rule compliance
- Emergency deletion capabilities with enhanced logging

### Data Protection
- Secure handling of template deletion operations
- Preservation of sensitive quota configuration data
- Controlled access to deletion capabilities
- Compliance with data retention policies

### Audit and Compliance
- Complete audit trail for all template deletions
- Regulatory compliance reporting for quota policy changes
- Data retention policies for deleted template information
- Administrative action tracking for compliance reviews

## Usage Examples

### cURL Examples

#### Safe Deletion Check
```bash
curl -X DELETE "https://api.example.com/v1/quota-templates/1" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Forced Deletion with Reason
```bash
curl -X DELETE "https://api.example.com/v1/quota-templates/1?force=true&reason=Emergency%20cleanup" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Migration Deletion
```bash
curl -X DELETE "https://api.example.com/v1/quota-templates/1?migrateToTemplate=5&reason=Template%20consolidation" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Deletion with Quota Preservation
```bash
curl -X DELETE "https://api.example.com/v1/quota-templates/1?force=true&preserveQuotas=true&reason=Template%20deprecation" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### TypeScript Example
```typescript
interface DeleteQuotaTemplateOptions {
  force?: boolean;
  migrateToTemplate?: number;
  preserveQuotas?: boolean;
  reason?: string;
}

interface QuotaTemplateDeletionResponse {
  deleted: boolean;
  templateId: number;
  templateUuid: string;
  deletedAt: string;
  deletedBy: string;
  deletionType: string;
  reason?: string;
  migrationDetails?: {
    targetTemplateId: number;
    targetTemplateUuid: string;
    migrationStarted: string;
    estimatedCompletion: string;
  };
  affectedOrganizations: {
    count: number;
    migrated: number;
    preserved: number;
    orphaned: number;
  };
  cleanup: {
    relatedDataRemoved: boolean;
    cacheInvalidated: boolean;
    auditLogCreated: boolean;
    migrationJobScheduled?: boolean;
  };
}

interface DeletionConflictError {
  statusCode: 409;
  message: string;
  activeOrganizations: Array<{
    uuid: string;
    name: string;
    type: string;
    quotaUsage: number;
    lastActivity: string;
  }>;
  recommendedActions: string[];
}

const deleteQuotaTemplate = async (
  templateId: number,
  options: DeleteQuotaTemplateOptions = {},
  adminToken: string
): Promise<QuotaTemplateDeletionResponse> => {
  const queryParams = new URLSearchParams();
  
  if (options.force) {
    queryParams.append('force', 'true');
  }
  if (options.migrateToTemplate) {
    queryParams.append('migrateToTemplate', options.migrateToTemplate.toString());
  }
  if (options.preserveQuotas !== undefined) {
    queryParams.append('preserveQuotas', options.preserveQuotas.toString());
  }
  if (options.reason) {
    queryParams.append('reason', options.reason);
  }
  
  const url = `/v1/quota-templates/${templateId}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
  
  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Quota template ${templateId} not found`);
    }
    if (response.status === 409) {
      const conflictData: DeletionConflictError = await response.json();
      throw new Error(`Cannot delete template: ${conflictData.message}`);
    }
    if (response.status === 422) {
      const errorData = await response.json();
      throw new Error(`Migration incompatible: ${errorData.message}`);
    }
    throw new Error(`Failed to delete quota template: ${response.statusText}`);
  }
  
  return response.json();
};

// Usage examples
const safeDeleteTemplate = async (templateId: number, adminToken: string) => {
  try {
    const result = await deleteQuotaTemplate(templateId, {
      reason: 'Template no longer needed'
    }, adminToken);
    
    console.log(`Template ${templateId} deleted successfully`);
    console.log(`Affected organizations: ${result.affectedOrganizations.count}`);
    
    return result;
  } catch (error) {
    if (error.message.includes('Cannot delete template')) {
      console.log('Template has active organizations. Consider migration or forced deletion.');
    } else {
      console.error('Deletion failed:', error.message);
    }
    throw error;
  }
};

const migrateAndDeleteTemplate = async (
  sourceTemplateId: number,
  targetTemplateId: number,
  adminToken: string
) => {
  try {
    const result = await deleteQuotaTemplate(sourceTemplateId, {
      migrateToTemplate: targetTemplateId,
      reason: 'Consolidating similar templates'
    }, adminToken);
    
    console.log(`Template ${sourceTemplateId} deleted with migration to ${targetTemplateId}`);
    console.log(`Migration started: ${result.migrationDetails?.migrationStarted}`);
    console.log(`Estimated completion: ${result.migrationDetails?.estimatedCompletion}`);
    console.log(`Organizations migrated: ${result.affectedOrganizations.migrated}`);
    
    return result;
  } catch (error) {
    console.error('Migration deletion failed:', error.message);
    throw error;
  }
};

const forceDeleteWithPreservation = async (
  templateId: number,
  adminToken: string
) => {
  try {
    const result = await deleteQuotaTemplate(templateId, {
      force: true,
      preserveQuotas: true,
      reason: 'Emergency template cleanup'
    }, adminToken);
    
    console.log(`Template ${templateId} force deleted`);
    console.log(`Quotas preserved: ${result.affectedOrganizations.preserved}`);
    
    return result;
  } catch (error) {
    console.error('Force deletion failed:', error.message);
    throw error;
  }
};

// Example usage
safeDeleteTemplate(1, adminToken);
migrateAndDeleteTemplate(2, 5, adminToken);
forceDeleteWithPreservation(3, adminToken);
```

### Python Example
```python
import requests
from typing import Dict, Optional, Any, List
from dataclasses import dataclass
from enum import Enum

class DeletionStrategy(Enum):
    SAFE = "safe"
    FORCED = "forced"
    MIGRATION = "migration"
    PRESERVATION = "preservation"

@dataclass
class DeleteQuotaTemplateOptions:
    force: bool = False
    migrate_to_template: Optional[int] = None
    preserve_quotas: bool = True
    reason: Optional[str] = None

def delete_quota_template(
    template_id: int,
    options: DeleteQuotaTemplateOptions = DeleteQuotaTemplateOptions(),
    admin_token: str,
    base_url: str = "https://api.example.com"
) -> Dict[str, Any]:
    """Delete a quota template with specified strategy"""
    
    # Build query parameters
    params = {}
    if options.force:
        params['force'] = 'true'
    if options.migrate_to_template:
        params['migrateToTemplate'] = str(options.migrate_to_template)
    if not options.preserve_quotas:
        params['preserveQuotas'] = 'false'
    if options.reason:
        params['reason'] = options.reason
    
    headers = {
        'Authorization': f'Bearer {admin_token}',
        'Content-Type': 'application/json'
    }
    
    response = requests.delete(
        f'{base_url}/v1/quota-templates/{template_id}',
        params=params,
        headers=headers
    )
    
    if response.status_code == 404:
        raise ValueError(f"Quota template {template_id} not found")
    elif response.status_code == 409:
        conflict_data = response.json()
        active_orgs = len(conflict_data.get('activeOrganizations', []))
        raise ValueError(f"Cannot delete template: {active_orgs} organizations actively using it")
    elif response.status_code == 422:
        error_data = response.json()
        raise ValueError(f"Migration incompatible: {error_data['message']}")
    
    response.raise_for_status()
    return response.json()

def safe_delete_template(template_id: int, admin_token: str, reason: str = None) -> Dict[str, Any]:
    """Safely delete template, checking for active usage first"""
    
    options = DeleteQuotaTemplateOptions(reason=reason)
    return delete_quota_template(template_id, options, admin_token)

def migrate_and_delete_template(
    source_template_id: int,
    target_template_id: int,
    admin_token: str,
    reason: str = "Template migration"
) -> Dict[str, Any]:
    """Delete template and migrate existing quotas to target template"""
    
    options = DeleteQuotaTemplateOptions(
        migrate_to_template=target_template_id,
        reason=reason
    )
    return delete_quota_template(source_template_id, options, admin_token)

def force_delete_with_preservation(
    template_id: int,
    admin_token: str,
    reason: str = "Forced deletion"
) -> Dict[str, Any]:
    """Force delete template while preserving existing quotas"""
    
    options = DeleteQuotaTemplateOptions(
        force=True,
        preserve_quotas=True,
        reason=reason
    )
    return delete_quota_template(template_id, options, admin_token)

def force_delete_with_cleanup(
    template_id: int,
    admin_token: str,
    reason: str = "Complete cleanup"
) -> Dict[str, Any]:
    """Force delete template and remove all related quotas"""
    
    options = DeleteQuotaTemplateOptions(
        force=True,
        preserve_quotas=False,
        reason=reason
    )
    return delete_quota_template(template_id, options, admin_token)

def batch_delete_templates(
    template_deletions: List[tuple[int, DeleteQuotaTemplateOptions]],
    admin_token: str
) -> List[Dict[str, Any]]:
    """Delete multiple templates with different strategies"""
    
    results = []
    failed_deletions = []
    
    for template_id, options in template_deletions:
        try:
            result = delete_quota_template(template_id, options, admin_token)
            results.append(result)
            
            strategy = "migration" if options.migrate_to_template else ("forced" if options.force else "safe")
            print(f"✓ Template {template_id} deleted successfully ({strategy})")
            
            if result.get('migrationDetails'):
                migration = result['migrationDetails']
                print(f"  Migration to template {migration['targetTemplateId']} scheduled")
                print(f"  Estimated completion: {migration['estimatedCompletion']}")
                
        except Exception as e:
            failed_deletions.append((template_id, str(e)))
            print(f"✗ Template {template_id} deletion failed: {e}")
    
    if failed_deletions:
        print(f"\nFailed deletions ({len(failed_deletions)}):")
        for template_id, error in failed_deletions:
            print(f"  Template {template_id}: {error}")
    
    return results

def analyze_template_dependencies(template_id: int, admin_token: str) -> Dict[str, Any]:
    """Analyze template dependencies before deletion"""
    
    try:
        # Try safe deletion to get dependency information
        delete_quota_template(template_id, DeleteQuotaTemplateOptions(), admin_token)
        return {"canSafeDelete": True, "activeOrganizations": []}
    except ValueError as e:
        if "organizations actively using it" in str(e):
            # Template has dependencies, need to get details
            print(f"Template {template_id} has active dependencies")
            return {"canSafeDelete": False, "requiresStrategy": True}
        else:
            raise e

# Usage examples
try:
    # Safe deletion
    result = safe_delete_template(
        1,
        admin_token,
        reason="Template deprecated"
    )
    print(f"Template deleted: {result['templateUuid']}")
    
    # Migration deletion
    migration_result = migrate_and_delete_template(
        2, 5, admin_token,
        reason="Consolidating storage templates"
    )
    print(f"Migration scheduled: {migration_result['migrationDetails']['estimatedCompletion']}")
    
    # Force deletion with preservation
    force_result = force_delete_with_preservation(
        3, admin_token,
        reason="Emergency cleanup"
    )
    print(f"Quotas preserved: {force_result['affectedOrganizations']['preserved']}")
    
    # Batch deletions with different strategies
    batch_operations = [
        (4, DeleteQuotaTemplateOptions(reason="Safe cleanup")),
        (5, DeleteQuotaTemplateOptions(migrate_to_template=6, reason="Migration")),
        (7, DeleteQuotaTemplateOptions(force=True, preserve_quotas=True, reason="Force with preservation"))
    ]
    
    batch_results = batch_delete_templates(batch_operations, admin_token)
    print(f"Batch operation completed: {len(batch_results)} successful deletions")
    
    # Analyze dependencies before deletion
    dependencies = analyze_template_dependencies(8, admin_token)
    if dependencies['canSafeDelete']:
        print("Template can be safely deleted")
    else:
        print("Template requires migration or forced deletion strategy")
        
except ValueError as e:
    print(f"Deletion error: {e}")
except requests.RequestException as e:
    print(f"Request failed: {e}")
```