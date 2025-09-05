# DELETE /v1/approval-lines/:tongPlaceUUID/:approvalLineUUID

## Overview

**DEPRECATED ENDPOINT** - This endpoint has been deprecated in favor of organization-specific deletion endpoints:
- `DELETE /v1/approval-lines/contractors/:tongPlaceUUID/:approvalLineUUID` 
- `DELETE /v1/approval-lines/partner-companies/:tongPlaceUUID/:approvalLineUUID`

Removes approval lines from construction site workflows, supporting dynamic approval workflow management. This endpoint safely deletes approval lines while maintaining workflow integrity by first removing all associated approval items (personnel) before deleting the approval line itself.

**Priority**: MEDIUM  
**Category**: Approval Workflow Management  
**Deprecation Status**: DEPRECATED - Use organization-specific endpoints instead

## Endpoint Details

- **URL**: `/v1/approval-lines/:tongPlaceUUID/:approvalLineUUID`
- **Method**: `DELETE`
- **Controller**: `ApprovalLinesController`
- **Handler**: `deleteApprovalLine`

## Authentication & Authorization

### Authentication Required
- **Guard**: `JWTUserGuard`
- **Header**: `Authorization: Bearer <jwt_token>`

### Authorization Requirements
**Role-Based Access Control** (Hierarchical):
- **Contractor**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 0)
- **Partner Company**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 1)
- **TongPlace**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 2)

### Additional Guards
- `HealthStatusCheckGuard` - System health verification
- `EmergencySirenGuard` - Emergency state validation
- `RoleGuard` - Role-based access control

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | Construction site unique identifier |
| `approvalLineUUID` | UUID v4 | Yes | Approval line unique identifier to delete |

### Path Parameter Validation
- Both UUIDs must be valid UUID v4 format
- `tongPlaceUUID` must reference an existing, accessible construction site
- `approvalLineUUID` must reference an existing approval line within the specified TongPlace

## Business Rules & Validation

### Safe Deletion Criteria
1. **Pin State Validation**: Cannot delete approval lines with `pinState: true` (pinned/default approval lines)
2. **Approval Items Cascade**: All approval items (personnel assignments) are deleted before the approval line
3. **Workflow Impact**: Deletion affects only the specific approval line and its items
4. **Permission Verification**: User must have appropriate role permissions for the construction site

### Deletion Process
1. **Find Approval Line**: Retrieve the approval line with all associated approval items
2. **Pin State Check**: Verify the approval line is not pinned (`pinState: false`)
3. **Cascade Deletion**: Remove all approval items first (sequential processing)
4. **Approval Line Removal**: Soft delete the approval line
5. **Response Generation**: Return the deleted approval line data (without approval items)

## Error Scenarios

### 400 Bad Request
```json
{
  "message": "Bad Request Can't remove pin approval line"
}
```
**Cause**: Attempting to delete a pinned approval line (`pinState: true`)

### 404 Not Found
```json
{
  "message": "Not Found approval list."
}
```
**Cause**: 
- Approval line UUID not found
- Approval line not associated with the specified TongPlace
- User lacks access permissions to the approval line

### 401 Unauthorized
- Missing or invalid JWT token
- Token expired or malformed

### 403 Forbidden  
- User lacks required role permissions
- Insufficient hierarchy strength for the operation

## Response Format

### Success Response (200 OK)

```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "category": "RISK_ASSESSMENT",
  "name": "위험성 평가 결재라인 1",
  "pinState": false,
  "tongPlace": "987fcdeb-51d2-4e8f-9c3a-123456789abc",
  "contractorUUID": "456e7890-e12b-34d5-a678-901234567def",
  "partnerCompanyUUID": null,
  "approvalItemList": [],
  "createdAt": "2024-01-15T09:30:00.000Z",
  "updatedAt": "2024-01-15T14:45:00.000Z",
  "deletedAt": "2024-01-15T14:45:30.000Z"
}
```

### Response Field Details

| Field | Type | Description |
|-------|------|-------------|
| `uuid` | UUID v4 | Approval line unique identifier |
| `category` | Enum | Approval workflow category (RISK_ASSESSMENT, TBM, SAFETY_EDUCATION, WORK_PLAN, RISK_ASSESSMENT_MEETING_RECORD) |
| `name` | String | User-defined approval line name |
| `pinState` | Boolean | Pin/default state (always false for deleted items) |
| `tongPlace` | UUID v4 | Associated construction site identifier |
| `contractorUUID` | UUID v4\|null | Associated contractor (if contractor approval line) |
| `partnerCompanyUUID` | UUID v4\|null | Associated partner company (if partner company approval line) |
| `approvalItemList` | Array | Always empty array for deleted approval lines |
| `createdAt` | ISO 8601 | Original creation timestamp |
| `updatedAt` | ISO 8601 | Last modification timestamp |
| `deletedAt` | ISO 8601 | Soft deletion timestamp |

## Approval Line Categories

The system supports the following approval workflow categories:

| Category | Description | Korean Name |
|----------|-------------|-------------|
| `RISK_ASSESSMENT` | Risk Assessment Approval | 위험성 평가 |
| `TBM` | Tool Box Meeting Approval | TBM |
| `SAFETY_EDUCATION` | Safety Education Approval | 안전교육 |
| `WORK_PLAN` | Work Plan Approval | 작업계획서 |
| `RISK_ASSESSMENT_MEETING_RECORD` | Risk Assessment Meeting Record | 위험성 평가 회의록 |

## Workflow Impact Analysis

### Process Impact Assessment
1. **Active Approvals**: Deletion removes approval line from active workflow processes
2. **Pending Approvals**: Any pending approvals using this line are affected
3. **Workflow Continuity**: Other approval lines in the same category remain unaffected
4. **Default Line Protection**: Pinned approval lines cannot be deleted to maintain workflow continuity

### Administrative Oversight
- **Audit Trail**: Soft deletion maintains historical records
- **Permission Validation**: Role-based deletion ensures proper authorization
- **Cascade Safety**: Sequential deletion prevents orphaned approval items

## Integration Points

### Related Systems
- **Approval Items Service**: Manages personnel assignments within approval lines
- **TongPlace Service**: Validates construction site access and permissions
- **Permission Profile Services**: Verifies user authorization levels
- **Audit System**: Tracks approval workflow modifications

### Workflow Dependencies
- **Document Approval Processes**: May be impacted by approval line removal
- **Notification Systems**: Affected stakeholders may need notifications
- **Analytics Systems**: Approval workflow metrics may be affected

## Usage Examples

### cURL Example
```bash
curl -X DELETE \
  https://api.hongtong.com/v1/approval-lines/987fcdeb-51d2-4e8f-9c3a-123456789abc/123e4567-e89b-12d3-a456-426614174000 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### TypeScript/JavaScript Example
```typescript
import axios from 'axios';

const deleteApprovalLine = async (
  tongPlaceUUID: string, 
  approvalLineUUID: string,
  authToken: string
) => {
  try {
    const response = await axios.delete(
      `/v1/approval-lines/${tongPlaceUUID}/${approvalLineUUID}`,
      {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('Approval line deleted:', response.data);
    return response.data;
  } catch (error) {
    if (error.response?.status === 400) {
      console.error('Cannot delete pinned approval line');
    } else if (error.response?.status === 404) {
      console.error('Approval line not found');
    } else if (error.response?.status === 403) {
      console.error('Insufficient permissions');
    }
    throw error;
  }
};
```

## Migration to New Endpoints

### Recommended Migration Path

**Instead of using this deprecated endpoint, use the organization-specific endpoints:**

#### For Contractor Approval Lines
```bash
DELETE /v1/approval-lines/contractors/:tongPlaceUUID/:approvalLineUUID
```

#### For Partner Company Approval Lines  
```bash
DELETE /v1/approval-lines/partner-companies/:tongPlaceUUID/:approvalLineUUID
```

### Migration Benefits
1. **Enhanced Security**: Organization-specific role validation
2. **Improved Clarity**: Clear separation of contractor vs partner company workflows
3. **Better Audit Trails**: Explicit organization context in API calls
4. **Future Compatibility**: Aligned with system architecture evolution

## Best Practices

### Workflow Management
1. **Pre-deletion Validation**: Always verify approval line is not pinned
2. **Impact Assessment**: Review active processes using the approval line
3. **Stakeholder Communication**: Notify relevant parties before deletion
4. **Backup Procedures**: Ensure audit trails are preserved

### Security Considerations
1. **Permission Verification**: Validate user has appropriate role levels
2. **Cross-organization Access**: Respect hierarchical permission boundaries
3. **Audit Logging**: Maintain comprehensive deletion logs
4. **Emergency Procedures**: Establish recovery processes for accidental deletions

### Performance Optimization
1. **Transaction Management**: Deletion uses database transactions for consistency
2. **Cascade Handling**: Sequential approval item deletion for data integrity
3. **Error Recovery**: Proper rollback mechanisms for failed operations
4. **Resource Cleanup**: Efficient cleanup of associated resources

## Related API Endpoints

- `GET /v1/approval-lines/:tongPlaceUUID` - List approval lines
- `POST /v1/approval-lines/:tongPlaceUUID` - Create approval line
- `PATCH /v1/approval-lines/update-pin-state` - Update pin state
- `DELETE /v1/approval-lines/contractors/:tongPlaceUUID/:approvalLineUUID` - Delete contractor approval line (recommended)
- `DELETE /v1/approval-lines/partner-companies/:tongPlaceUUID/:approvalLineUUID` - Delete partner company approval line (recommended)

## Technical Implementation Notes

### Database Operations
- **Soft Deletion**: Uses TypeORM soft delete functionality
- **Transaction Safety**: Wrapped in database transactions
- **Cascade Logic**: Manual cascade to approval items before line deletion
- **Query Optimization**: Efficient lookup with UUID-based indexing

### Service Layer Architecture  
- **Approval Lines Service**: Core business logic for approval line management
- **Approval Items Service**: Handles approval item cascade deletion
- **Permission Services**: Manages role-based access control validation
- **Transaction Utilities**: Provides database transaction management

---

**Note**: This endpoint is deprecated. Please migrate to organization-specific deletion endpoints for better security and clarity. The functionality remains the same but with enhanced permission validation and clearer API semantics.