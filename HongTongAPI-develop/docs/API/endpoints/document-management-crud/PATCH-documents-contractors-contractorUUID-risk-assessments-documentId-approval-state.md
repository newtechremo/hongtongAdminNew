# PATCH /documents/contractors/{contractorUUID}/risk-assessments/{documentId}/approval-state

**Update risk assessment approval state** - Updates risk assessment approval workflow status for compliance management.

## Endpoint Information
- **Method:** PATCH
- **Path:** `/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/approval-state`
- **Controller:** `DocumentsContractorsController.updateContractorRiskAssessmentApprovalState`
- **Business Context:** Risk assessment approval workflow management for construction safety compliance

## Korean Construction Safety Compliance
This API is **essential** for 중대재해처벌법 (Serious Accidents Punishment Act) compliance by managing:
- Document approval workflow states
- Safety management responsibility chains
- Legal compliance verification
- Construction work authorization processes

## Authentication & Authorization
- **Authentication Required:** Yes (JWT Token)
- **Guards Applied:**
  - `JWTUserGuard` - Valid JWT token required
  - `HealthStatusCheckGuard` - System health check
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based permissions
- **Required Roles:** OWNER, CO_OWNER, MANAGER, APPROVER
- **Resource Access:** Document approval permissions required

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| contractorUUID | string (UUID) | Yes | Contractor unique identifier |
| documentId | string (ObjectId) | Yes | Risk assessment document MongoDB ObjectId |

### Request Body
```typescript
interface UpdateApprovalStateRequest {
  approvalItemId: string;          // Approval item ObjectId to update
  approvalState: ApprovalState;    // New approval state
  rejectionReason?: string;        // Required if rejecting
  approverComments?: string;       // Optional approver comments
  signatureData?: {                // Digital signature data
    timestamp: string;
    deviceInfo: string;
    location?: {
      latitude: number;
      longitude: number;
    };
  };
}

enum ApprovalState {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REVISION_REQUESTED = 'REVISION_REQUESTED'
}
```

### Request Body Validation
- **approvalItemId:** Valid MongoDB ObjectId format
- **approvalState:** Must be valid ApprovalState enum value
- **rejectionReason:** Required when state is REJECTED or REVISION_REQUESTED
- **approverComments:** Maximum 1000 characters
- **signatureData:** Required for APPROVED state for legal compliance

## Response Specification

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "위험성 평가 승인 상태 업데이트 성공",
  "data": {
    "document": {
      "_id": "64f5b2a1234567890abcdef1",
      "documentType": "REGULAR_RISK_ASSESSMENT",
      "overallApprovalState": "IN_PROGRESS",
      "approvalLine": {
        "uuid": "550e8400-e29b-41d4-a716-446655440002",
        "name": "시공사 위험성평가 결재라인",
        "approvalItems": [
          {
            "_id": "64f5b2a1234567890abcdef2",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440003",
              "name": "김안전",
              "jobTitle": "안전관리책임자"
            },
            "approvalState": "APPROVED",
            "approvedAt": "2024-08-28T10:30:00Z",
            "approverComments": "위험요인 분석이 적절히 수행되었음",
            "signatureData": {
              "timestamp": "2024-08-28T10:30:00Z",
              "deviceInfo": "Mobile App v1.2.3",
              "location": {
                "latitude": 37.5665,
                "longitude": 126.9780
              }
            }
          },
          {
            "_id": "64f5b2a1234567890abcdef3",
            "approverProfile": {
              "uuid": "550e8400-e29b-41d4-a716-446655440004",
              "name": "박현장",
              "jobTitle": "현장소장"
            },
            "approvalState": "PENDING",
            "approvedAt": null,
            "approverComments": null
          }
        ]
      },
      "approvalHistory": [
        {
          "action": "APPROVAL_STATE_CHANGED",
          "timestamp": "2024-08-28T10:30:00Z",
          "approver": "김안전",
          "previousState": "PENDING",
          "newState": "APPROVED",
          "comments": "위험요인 분석이 적절히 수행되었음"
        }
      ],
      "updatedAt": "2024-08-28T10:30:00Z"
    }
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 승인 상태 변경 요청",
  "error": "Bad Request",
  "details": {
    "field": "rejectionReason",
    "reason": "반려 시 반려 사유가 필요합니다"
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
  "message": "해당 문서의 승인 권한이 없습니다",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "지정된 문서 또는 승인 항목을 찾을 수 없습니다",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "이미 처리된 승인 항목입니다",
  "error": "Conflict"
}
```

## Business Logic Flow

### Approval State Workflow
1. **Permission Validation:** Verify user has approval authority for the document
2. **State Transition Validation:** Check if state change is allowed from current state
3. **Signature Verification:** Validate digital signature for approved states
4. **Document Update:** Update approval item state and timestamp
5. **Workflow Progression:** Check if overall approval is complete
6. **Notification Dispatch:** Send notifications to relevant stakeholders
7. **Audit Trail:** Log approval action in document history

### Approval State Transitions
- **PENDING → APPROVED:** Requires signature data and approver authority
- **PENDING → REJECTED:** Requires rejection reason
- **PENDING → REVISION_REQUESTED:** Requires detailed comments
- **REJECTED → PENDING:** When document is resubmitted after revisions
- **REVISION_REQUESTED → PENDING:** When requested changes are made

## Approval Workflow Types

### Sequential Approval
- Each approver must approve in order
- Cannot skip approval levels
- Previous approver must complete before next can act

### Parallel Approval  
- Multiple approvers can act simultaneously
- All must approve for document to pass
- Any rejection stops the process

### Hierarchical Approval
- Different approval levels have different authority
- Higher levels can override lower level decisions
- Final authority rests with highest level approver

## Integration Points

### Related Endpoints
- `POST /documents/contractors/{contractorUUID}/risk-assessments` - Create document
- `GET /documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}` - View document
- `DELETE /documents/contractors/{contractorUUID}/risk-assessments/{documentId}` - Delete document
- `POST /fcm/send-approval-notification` - Send notifications

### Database Relations
- **MongoDB Collections:** RegularRiskAssessmentDocument, ApprovalItem
- **MySQL Tables:** approval_lines, profiles
- **Audit Tables:** document_approval_history

### External Services
- **FCM Service:** Push notifications for approval requests
- **Email Service:** Email notifications for approvers
- **Audit Service:** Compliance audit trail logging

## Usage Example

### cURL Request
```bash
curl -X PATCH \
  'https://api.hyeonjang-tong.com/documents/contractors/550e8400-e29b-41d4-a716-446655440001/risk-assessments/64f5b2a1234567890abcdef1/approval-state' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "approvalItemId": "64f5b2a1234567890abcdef2",
    "approvalState": "APPROVED",
    "approverComments": "위험요인 분석이 적절히 수행되었으며 안전대책이 충분합니다",
    "signatureData": {
      "timestamp": "2024-08-28T10:30:00Z",
      "deviceInfo": "Mobile App v1.2.3",
      "location": {
        "latitude": 37.5665,
        "longitude": 126.9780
      }
    }
  }'
```

### JavaScript/TypeScript
```typescript
const updateApprovalState = async (
  contractorUUID: string,
  documentId: string,
  approvalData: UpdateApprovalStateRequest
) => {
  const response = await fetch(
    `/documents/contractors/${contractorUUID}/risk-assessments/${documentId}/approval-state`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(approvalData)
    }
  );

  if (!response.ok) {
    throw new Error(`Approval update failed: ${response.statusText}`);
  }

  return await response.json();
};

// Usage example
try {
  const result = await updateApprovalState(
    '550e8400-e29b-41d4-a716-446655440001',
    '64f5b2a1234567890abcdef1',
    {
      approvalItemId: '64f5b2a1234567890abcdef2',
      approvalState: 'APPROVED',
      approverComments: '안전대책이 적절함',
      signatureData: {
        timestamp: new Date().toISOString(),
        deviceInfo: 'Web App v2.1.0'
      }
    }
  );
  
  console.log('Approval updated:', result.data.document.overallApprovalState);
} catch (error) {
  console.error('Approval update failed:', error);
}
```

## Digital Signature Requirements

### Signature Data Fields
- **timestamp:** ISO 8601 formatted timestamp of signature
- **deviceInfo:** Information about signing device/application
- **location:** Optional GPS coordinates for location verification
- **biometric:** Optional biometric verification data (future enhancement)

### Legal Compliance
- Digital signatures meet Korean Electronic Signature Act requirements
- Signatures are legally binding for construction safety documents
- Audit trail maintains signature integrity and non-repudiation
- Signature verification includes device fingerprinting

## Safety Management Integration

### Approval Authority Matrix
| Role | Regular RA | Occasional RA | TBM | Work Plan |
|------|------------|---------------|-----|-----------|
| Safety Manager | ✅ | ✅ | ✅ | ✅ |
| Site Manager | ✅ | ✅ | ✅ | ✅ |
| Project Manager | ✅ | ✅ | ❌ | ✅ |
| Safety Officer | ❌ | ❌ | ✅ | ❌ |

### Notification Rules
- **Pending Approval:** Notify assigned approver
- **Approved:** Notify document creator and next approver
- **Rejected:** Notify creator with rejection reasons
- **Final Approval:** Notify all stakeholders and activate document

---

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Document Status:** Active