# DELETE /documents/work-plan-documents/{tongPlaceUUID}/{documentId}

**Delete work plan documents** - Safely removes work plan documents from construction site document management system with compliance audit trail preservation.

## Endpoint Information
- **Method:** DELETE
- **Path:** `/documents/work-plan-documents/{tongPlaceUUID}/{documentId}`
- **Controller:** `DocumentsController.deleteWorkPlanDocument`
- **Business Context:** Work plan document lifecycle management and compliance record keeping

## Korean Construction Safety Compliance
This API maintains compliance with 중대재해처벌법 (Serious Accidents Punishment Act) by implementing **soft deletion** with audit trails for:
- Construction work plan document history preservation
- Legal compliance documentation retention
- Safety management record keeping
- Regulatory audit trail maintenance

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health verification
  - `EmergencySirenGuard` - Emergency state check
  - `RoleGuard` - Role-based access control
- **Required Roles:** OWNER, CO_OWNER, MANAGER
- **Resource Access:** Site-specific document deletion permissions

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID) | Yes | Construction site unique identifier |
| documentId | string (ObjectId) | Yes | MongoDB document ObjectId for work plan document |

### Request Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| reason | string | No | "User requested deletion" | Deletion reason for audit trail |
| permanentDelete | boolean | No | false | Force permanent deletion (admin only) |

### Request Body
None required for standard deletion.

```json
{}
```

## Response Specification

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "작업계획서 삭제 성공",
  "data": {
    "deletedDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "VEHICLE_OPERATION_WORK_PLAN",
      "tongPlace": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 아파트 건설현장",
        "address": "서울시 강남구..."
      },
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "companyName": "대한건설"
      },
      "deletionInfo": {
        "deletedAt": "2024-08-28T14:30:00Z",
        "deletedBy": {
          "profileUUID": "550e8400-e29b-41d4-a716-446655440003",
          "name": "김관리자",
          "jobTitle": "현장소장"
        },
        "reason": "작업 계획 변경으로 인한 문서 삭제",
        "deletionType": "SOFT_DELETE"
      },
      "originalCreatedAt": "2024-08-25T09:00:00Z",
      "originalUpdatedAt": "2024-08-27T16:45:00Z",
      "approvalState": "CANCELLED"
    },
    "auditTrail": {
      "preservedForCompliance": true,
      "retentionPeriodYears": 5,
      "accessibleForAudit": true
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다",
  "error": "Bad Request",
  "details": {
    "field": "documentId",
    "reason": "올바르지 않은 MongoDB ObjectId 형식입니다"
  }
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증이 필요합니다",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "해당 작업계획서 삭제 권한이 없습니다",
  "error": "Forbidden",
  "details": {
    "requiredRole": ["OWNER", "CO_OWNER", "MANAGER"],
    "currentRole": "WORKER"
  }
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "지정된 작업계획서를 찾을 수 없습니다",
  "error": "Not Found",
  "details": {
    "documentId": "64f5b2a1234567890abcdef1",
    "possibleReasons": ["이미 삭제된 문서", "존재하지 않는 문서ID", "권한 없는 현장 접근"]
  }
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "승인된 작업계획서는 직접 삭제할 수 없습니다",
  "error": "Conflict",
  "details": {
    "currentApprovalState": "APPROVED",
    "requiredAction": "먼저 승인을 취소하거나 새로운 작업계획서를 생성하세요"
  }
}
```

## Business Logic Flow

### Pre-Deletion Validation
1. **Document Existence Check:** Verify work plan document exists and is accessible
2. **Permission Validation:** Confirm user has DELETE_DOCUMENT permission for the site
3. **Approval State Check:** Validate document approval state allows deletion
4. **Active Work Period Check:** Ensure no active work is currently using this plan
5. **Dependency Check:** Verify no related safety documents depend on this work plan

### Deletion Process
1. **Soft Deletion Mark:** Mark document as deleted without removing from database
2. **Approval State Update:** Change approval state to CANCELLED/DELETED
3. **Audit Trail Creation:** Create comprehensive deletion record
4. **Related Document Updates:** Update any dependent documents or references
5. **Cache Invalidation:** Clear related cached data
6. **Notification Dispatch:** Notify relevant stakeholders of document deletion

### Post-Deletion Actions
1. **Activity Log Creation:** Record deletion activity in system logs
2. **Compliance Record Update:** Update compliance tracking records
3. **File Archive Process:** Move associated files to archive storage
4. **Integration Notifications:** Send notifications to integrated systems

## Document State Management

### Allowed Deletion States
- **DRAFT:** Can be permanently deleted
- **PENDING:** Can be cancelled and soft deleted
- **REJECTED:** Can be permanently deleted
- **EXPIRED:** Can be archived and soft deleted

### Protected States
- **APPROVED:** Requires approval cancellation first
- **IN_PROGRESS:** Requires work completion or plan change
- **PUBLISHED:** Requires administrative override

## Compliance & Audit Features

### Audit Trail Preservation
- **Legal Retention:** 5-year retention period for compliance
- **Access Logs:** Track who accessed deleted documents
- **Restoration Capability:** Soft-deleted documents can be restored by administrators
- **Compliance Export:** Support for audit export in various formats

### Safety Record Integration
- **Risk Assessment Links:** Maintain references to related risk assessments
- **TBM Document Connections:** Preserve connections to safety meeting records
- **Incident Report Relations:** Keep links to any related incident reports

## File Management

### Associated File Handling
- **Certification Files:** Move to compliance archive storage
- **Vehicle Operation Images:** Preserve in audit storage
- **Signature Files:** Maintain for legal compliance
- **S3 Archive Process:** Automated archival to long-term storage buckets

## Integration Points

### Related Endpoints
- `POST /documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation` - Create work plan documents
- `PATCH /documents/work-plan-documents/{documentId}/approval-state` - Update approval state
- `GET /documents/work-plan-documents/{tongPlaceUUID}/detail/{documentId}` - Document details
- `GET /documents/all-work-plan-documents/{tongPlaceUUID}` - List site work plans

### Database Operations
- **MongoDB Collections:** WorkPlanForVehicleOperationsDocument, WorkPlanActorDocument
- **MySQL Tables:** tong_places, contractors, approval_lines
- **Redis Cache:** Clear document cache and related user permissions
- **S3 Storage:** Archive files to compliance storage bucket

## Usage Example

### cURL Request
```bash
curl -X DELETE \
  'https://api.hyeonjang-tong.com/documents/work-plan-documents/550e8400-e29b-41d4-a716-446655440000/64f5b2a1234567890abcdef1?reason=작업%20계획%20변경' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

### JavaScript/TypeScript
```typescript
const response = await fetch(
  '/documents/work-plan-documents/550e8400-e29b-41d4-a716-446655440000/64f5b2a1234567890abcdef1?reason=작업 계획 변경',
  {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  }
);

const result = await response.json();
if (response.ok) {
  console.log('Document deleted:', result.data.deletedDocument);
  console.log('Audit trail preserved:', result.data.auditTrail);
} else {
  console.error('Deletion failed:', result.message);
}
```

### Python
```python
import requests

url = "https://api.hyeonjang-tong.com/documents/work-plan-documents/550e8400-e29b-41d4-a716-446655440000/64f5b2a1234567890abcdef1"
headers = {
    "Authorization": f"Bearer {access_token}",
    "Content-Type": "application/json"
}
params = {
    "reason": "작업 계획 변경으로 인한 문서 삭제"
}

response = requests.delete(url, headers=headers, params=params)
result = response.json()

if response.status_code == 200:
    print(f"Document deleted: {result['data']['deletedDocument']['_id']}")
    print(f"Deletion preserved for compliance: {result['data']['auditTrail']['preservedForCompliance']}")
else:
    print(f"Error: {result['message']}")
```

## Safety Compliance Notes

### Legal Requirements
- **Document Retention:** All deleted construction documents must be retained for minimum 5 years
- **Audit Trail:** Complete deletion audit trail required for regulatory compliance
- **Access Control:** Only authorized personnel can delete approved work plans
- **Backup Verification:** Ensure deleted documents are preserved in compliance archive

### Best Practices
- **Deletion Reason:** Always provide clear, documented reason for document deletion
- **Approval Coordination:** Coordinate with approval line stakeholders before deletion
- **Related Document Review:** Check impact on related safety and compliance documents
- **Timing Considerations:** Avoid deleting active work plans during operational hours
- **Stakeholder Notification:** Inform relevant parties of document deletion impact

### Recovery Procedures
- **Soft Deletion Default:** Use soft deletion to allow recovery if needed
- **Administrative Recovery:** System administrators can restore accidentally deleted documents
- **Emergency Access:** Deleted documents remain accessible for emergency compliance needs
- **Legal Discovery:** Support for legal discovery processes requiring deleted document access

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active
**Compliance Notes:** Implements 중대재해처벌법 requirements for document lifecycle management