# DELETE /documents/contractors/{contractorUUID}/risk-assessments/{documentId}

**Delete contractor risk assessments** - Soft deletes contractor risk assessment documents with compliance audit trail maintenance.

## Endpoint Information
- **Method:** DELETE
- **Path:** `/documents/contractors/{contractorUUID}/risk-assessments/{documentId}`
- **Controller:** `DocumentsContractorsController.softRemoveContractorDocument`
- **Business Context:** Risk assessment document lifecycle and cleanup management with legal compliance considerations

## Korean Construction Safety Compliance
This API maintains **legal compliance** with 중대재해처벌법 (Serious Accidents Punishment Act) by:
- Preserving audit trails for deleted documents
- Maintaining regulatory compliance history
- Ensuring document lifecycle traceability
- Supporting legal discovery and inspection requirements

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER
- **Resource Access:** Document deletion permissions with approval workflow consideration

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| contractorUUID | string (UUID) | Yes | Contractor unique identifier |
| documentId | string (ObjectId) | Yes | Risk assessment document MongoDB ObjectId to delete |

### Request Headers
| Header | Required | Description |
|--------|----------|-------------|
| Authorization | Yes | Bearer JWT token |
| Content-Type | No | Not required for DELETE operation |

### Query Parameters
None required for this endpoint.

## Response Specification

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "위험성 평가 문서 삭제 성공",
  "data": {
    "deletedDocument": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "REGULAR_RISK_ASSESSMENT",
      "documentTitle": "토공사 위험성 평가 문서",
      "deletedAt": "2024-08-28T14:30:00Z",
      "deletedBy": {
        "uuid": "550e8400-e29b-41d4-a716-446655440001",
        "name": "김관리",
        "jobTitle": "현장소장"
      },
      "originalCreatedAt": "2024-08-25T09:00:00Z",
      "originalAuthor": "김철수",
      "approvalState": "PENDING",
      "deletionReason": "DOCUMENT_SUPERSEDED",
      "auditTrail": {
        "preservedForCompliance": true,
        "retentionPeriod": "7_YEARS",
        "archiveLocation": "compliance_archive_2024",
        "accessibleForAudit": true
      },
      "relatedDocuments": {
        "replacementDocument": null,
        "childDocuments": [],
        "dependentProcesses": []
      }
    },
    "impactAnalysis": {
      "affectedApprovalWorkflows": 0,
      "pendingReviewItems": 0,
      "relatedTBMDocuments": 0,
      "activeWorkPlanReferences": 0,
      "notificationsSent": [
        {
          "recipient": "approval_line_members",
          "type": "DOCUMENT_DELETED",
          "timestamp": "2024-08-28T14:30:00Z"
        }
      ]
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "문서 삭제가 불가능합니다",
  "error": "Bad Request",
  "details": {
    "reason": "ACTIVE_APPROVAL_PROCESS",
    "description": "승인 진행 중인 문서는 삭제할 수 없습니다",
    "currentApprovalState": "IN_PROGRESS",
    "requiredAction": "승인 프로세스 완료 또는 취소 후 재시도"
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
  "message": "문서 삭제 권한이 없습니다",
  "error": "Forbidden",
  "details": {
    "reason": "INSUFFICIENT_PERMISSIONS",
    "requiredRole": "OWNER, CO_OWNER, MANAGER",
    "currentRole": "WORKER"
  }
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "삭제할 문서를 찾을 수 없습니다",
  "error": "Not Found",
  "details": {
    "documentId": "64f5b2a1234567890abcdef1",
    "possibleReasons": [
      "문서가 존재하지 않음",
      "이미 삭제된 문서",
      "접근 권한이 없는 문서"
    ]
  }
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "문서 삭제 충돌",
  "error": "Conflict",
  "details": {
    "reason": "DEPENDENT_DOCUMENTS_EXIST",
    "description": "이 문서를 참조하는 다른 문서가 존재합니다",
    "dependentDocuments": [
      {
        "type": "TBM_DOCUMENT",
        "id": "64f5b2a1234567890abcdef2",
        "title": "관련 TBM 문서"
      }
    ],
    "resolution": "참조 문서를 먼저 처리하거나 참조 제거 후 재시도"
  }
}
```

## Business Logic Flow

### Soft Deletion Process
1. **Pre-deletion Validation:** Check document state and dependencies
2. **Permission Verification:** Validate user has deletion authority
3. **Impact Analysis:** Analyze effects on related documents and processes
4. **Approval State Check:** Ensure no active approval processes
5. **Dependency Resolution:** Handle or block based on dependent documents
6. **Soft Delete Execution:** Mark as deleted while preserving data
7. **Audit Trail Creation:** Log deletion action with full context
8. **Notification Dispatch:** Inform relevant stakeholders
9. **Cleanup Schedule:** Queue physical deletion for future compliance cleanup

### Deletion Rules and Restrictions

#### Cannot Delete When:
- **Active Approval Process:** Document is currently being reviewed/approved
- **Referenced by TBM:** TBM documents reference this risk assessment
- **Active Work Plan:** Work plans are based on this risk assessment
- **Legal Hold:** Document is under legal investigation or audit
- **Final Approved State:** Approved documents require special approval to delete

#### Can Delete When:
- **Draft State:** Document has not entered approval workflow
- **Rejected State:** Document was rejected and needs replacement
- **Superseded:** Newer version of document exists and is approved
- **Error Created:** Document was created in error

### Compliance-First Approach
- **Soft Delete Only:** Never permanently delete compliance documents
- **Audit Trail Preservation:** All deletion activities are logged
- **Legal Retention:** Documents retained per legal requirements (7 years)
- **Recovery Capability:** Deleted documents can be recovered if needed

## Document Lifecycle States

### Pre-Deletion States
- **DRAFT:** Can be deleted freely
- **PENDING_APPROVAL:** Requires approval workflow cancellation first
- **UNDER_REVIEW:** Requires review completion or cancellation
- **REVISION_REQUESTED:** Can be deleted after revision or replacement

### Post-Deletion States
- **SOFT_DELETED:** Marked as deleted but data preserved
- **ARCHIVED:** Moved to compliance archive storage
- **COMPLIANCE_HOLD:** Retained for legal/audit purposes
- **PENDING_PURGE:** Scheduled for eventual physical deletion

## Integration Points

### Related Endpoints
- `POST /documents/contractors/{contractorUUID}/risk-assessments` - Create replacement document
- `GET /documents/all-risk-assessment-documents/{tongPlaceUUID}` - List documents (excludes deleted)
- `POST /documents/archive/recover/{documentId}` - Recover deleted document (admin only)
- `GET /documents/audit-trail/{documentId}` - View deletion audit trail

### Database Operations
- **MongoDB Collections:** RegularRiskAssessmentDocument (soft delete flag)
- **MySQL Tables:** document_audit_trail, deletion_logs
- **Archive Storage:** Long-term compliance storage system
- **Search Indexes:** Updated to exclude soft-deleted documents

### External Services
- **Audit Service:** Legal compliance and audit trail management
- **Notification Service:** Stakeholder alerts for document deletion
- **Archive Service:** Long-term document retention management
- **Legal Hold Service:** Managing documents under legal investigation

## Usage Example

### cURL Request
```bash
curl -X DELETE \
  'https://api.hyeonjang-tong.com/documents/contractors/550e8400-e29b-41d4-a716-446655440001/risk-assessments/64f5b2a1234567890abcdef1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript/TypeScript
```typescript
const deleteRiskAssessment = async (
  contractorUUID: string,
  documentId: string
) => {
  try {
    const response = await fetch(
      `/documents/contractors/${contractorUUID}/risk-assessments/${documentId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Deletion failed: ${errorData.message}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Document deletion failed:', error);
    throw error;
  }
};

// Usage with error handling
try {
  const deletionResult = await deleteRiskAssessment(
    '550e8400-e29b-41d4-a716-446655440001',
    '64f5b2a1234567890abcdef1'
  );
  
  console.log('Document deleted successfully:', deletionResult.data.deletedDocument);
  console.log('Impact analysis:', deletionResult.data.impactAnalysis);
  
  // Handle any affected processes
  if (deletionResult.data.impactAnalysis.affectedApprovalWorkflows > 0) {
    console.warn('Approval workflows were affected by this deletion');
  }
  
} catch (error) {
  if (error.message.includes('ACTIVE_APPROVAL_PROCESS')) {
    console.error('Cannot delete: Document is currently being approved');
    // Show user message about canceling approval first
  } else if (error.message.includes('DEPENDENT_DOCUMENTS_EXIST')) {
    console.error('Cannot delete: Other documents depend on this one');
    // Show user list of dependent documents
  } else {
    console.error('Unexpected deletion error:', error);
  }
}
```

### Advanced Deletion with Pre-check
```typescript
const safeDeleteRiskAssessment = async (
  contractorUUID: string,
  documentId: string
) => {
  // First, check if deletion is possible
  const preCheckResponse = await fetch(
    `/documents/contractors/${contractorUUID}/risk-assessments/${documentId}/deletion-feasibility`,
    {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${accessToken}` }
    }
  );
  
  const feasibility = await preCheckResponse.json();
  
  if (!feasibility.data.canDelete) {
    throw new Error(`Cannot delete: ${feasibility.data.blockingReasons.join(', ')}`);
  }
  
  // If pre-check passes, proceed with deletion
  return await deleteRiskAssessment(contractorUUID, documentId);
};
```

## Legal and Compliance Considerations

### Korean Legal Requirements
- **문서보존법:** Document retention requirements for construction industry
- **중대재해처벌법:** Safety document maintenance for accident prevention
- **건설기술 진흥법:** Technical documentation standards
- **개인정보보호법:** Personal data protection in document management

### Audit and Investigation Support
- **Legal Discovery:** Documents remain accessible for legal proceedings
- **Regulatory Inspection:** Compliance officers can access deleted document history
- **Insurance Claims:** Historical documents available for claim processing
- **Accident Investigation:** Complete document timeline preserved

### Data Retention Policy
- **Active Period:** 2 years of immediate access
- **Archive Period:** 5 years in compliance archive
- **Legal Retention:** Total 7 years minimum retention
- **Special Cases:** Extended retention for legal holds or investigations

## Recovery Procedures

### Document Recovery Process
1. **Recovery Request:** Authorized personnel submit recovery request
2. **Justification Review:** Business or legal justification evaluated
3. **Data Integrity Check:** Verify document hasn't been compromised
4. **State Restoration:** Restore to appropriate pre-deletion state
5. **Stakeholder Notification:** Inform affected parties of recovery
6. **Audit Log Update:** Log recovery action and reasoning

### Recovery Authorization
- **Business Recovery:** Manager level approval required
- **Legal Recovery:** Legal department approval required
- **Audit Recovery:** Internal audit or compliance officer approval
- **Emergency Recovery:** Emergency protocols with post-action review

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active