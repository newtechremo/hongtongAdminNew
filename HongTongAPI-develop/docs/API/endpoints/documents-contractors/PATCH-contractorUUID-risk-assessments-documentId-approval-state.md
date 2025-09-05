# Toggle Approval State in Risk Assessment Document

**Endpoint:** `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/approval-state`

**Description:** Toggles the approval state for a risk assessment document. This endpoint manages the approval workflow by allowing authorized personnel to approve or revoke approval for risk assessment documents, updating the approval line status and document approval state.

---

## Authentication & Authorization

- **Authentication:** JWT Bearer Token required
- **Authorization Roles:** 
  - OWNER (Contractor Owner)
  - CO_OWNER (Contractor Co-Owner)  
  - MANAGER (Contractor Manager)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard

---

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ | UUID of the contractor who owns the risk assessment document |
| `documentId` | string (MongoDB ObjectId) | ✅ | MongoDB ObjectId of the risk assessment document to update |

### Request Body
*No request body required - this endpoint toggles the current approval state*

### Request Example
```
PATCH /v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/risk-assessments/60d5ec49e8d4f73d8c8b4567/approval-state
```

---

## Response Specification

### Success Response (200 OK)
```json
{
  "approvalStateToggled": true,
  "document": {
    "_id": "60d5ec49e8d4f73d8c8b4567",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "_id": "60d5ec49e8d4f73d8c8b4560",
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "ABC Construction Co.",
      "contractorCoordinated": [126.9780, 37.5665]
    },
    "tongPlace": {
      "_id": "60d5ec49e8d4f73d8c8b4562",
      "uuid": "123e4567-e89b-12d3-a456-426614174002", 
      "name": "Seoul Construction Site",
      "tongPlaceCoordinated": [126.9780, 37.5665]
    },
    "approvalLine": {
      "_id": "60d5ec49e8d4f73d8c8b4563",
      "uuid": "123e4567-e89b-12d3-a456-426614174003",
      "name": "Construction Approval Line",
      "approvalItemList": [
        {
          "_id": "60d5ec49e8d4f73d8c8b4564",
          "uuid": "123e4567-e89b-12d3-a456-426614174004",
          "ownerUUID": "123e4567-e89b-12d3-a456-426614174005", 
          "sequenceNo": 1,
          "name": "John Doe",
          "approvalState": true, // Changed from false to true
          "approvalItemPosition": "Site Manager",
          "workersRepresentationStatus": false,
          "profileUUID": "123e4567-e89b-12d3-a456-426614174006",
          "signImageURL": "https://bucket.s3.amazonaws.com/signatures/sign1.png"
        },
        {
          "_id": "60d5ec49e8d4f73d8c8b4565",
          "uuid": "123e4567-e89b-12d3-a456-426614174007",
          "ownerUUID": "123e4567-e89b-12d3-a456-426614174008", 
          "sequenceNo": 2,
          "name": "Jane Smith",
          "approvalState": false, // Still pending approval
          "approvalItemPosition": "Safety Manager",
          "workersRepresentationStatus": false,
          "profileUUID": "123e4567-e89b-12d3-a456-426614174009",
          "signImageURL": "https://bucket.s3.amazonaws.com/signatures/sign2.png"
        }
      ]
    },
    "kind": "firstriskassessmentdocuments",
    "startedAt": "2024-01-01T00:00:00.000Z",
    "endedAt": "2024-01-31T23:59:59.000Z", 
    "isApproved": false, // Still false because not all approvers have approved
    "riskLevelMode": "RiskLevel",
    "authorName": "Mike Johnson",
    "jobTitle": "Safety Coordinator",
    "createdAt": "2024-01-01T09:00:00.000Z",
    "updatedAt": "2024-05-20T15:30:00.000Z" // Updated timestamp
  },
  "approvalStatus": {
    "totalApprovers": 2,
    "approvedCount": 1,
    "pendingCount": 1,
    "isFullyApproved": false,
    "nextApprover": {
      "name": "Jane Smith",
      "position": "Safety Manager",
      "sequenceNo": 2
    }
  }
}
```

### Success Response - Document Fully Approved
```json
{
  "approvalStateToggled": true,
  "document": {
    "_id": "60d5ec49e8d4f73d8c8b4567",
    "isApproved": true, // Now fully approved
    "approvalLine": {
      "approvalItemList": [
        {
          "approvalState": true,
          "name": "John Doe",
          "sequenceNo": 1
        },
        {
          "approvalState": true, // All approvers have approved
          "name": "Jane Smith", 
          "sequenceNo": 2
        }
      ]
    },
    "updatedAt": "2024-05-20T15:45:00.000Z"
  },
  "approvalStatus": {
    "totalApprovers": 2,
    "approvedCount": 2,
    "pendingCount": 0,
    "isFullyApproved": true,
    "nextApprover": null
  }
}
```

### Error Responses

#### 400 Bad Request
- Invalid UUID format for contractor
- Invalid MongoDB ObjectId format for document
- Document is already in the requested state
- Approval workflow violation

#### 401 Unauthorized
- Missing or invalid JWT token
- Token expired

#### 403 Forbidden
- User lacks required role permissions
- User not authorized to approve this document
- User not in approval line for this document

#### 404 Not Found
- Contractor not found
- Risk assessment document not found
- Document does not belong to specified contractor

#### 409 Conflict
- Document approval workflow in invalid state
- Concurrent approval modification conflict

#### 429 Too Many Requests
- Rate limit exceeded

#### 500 Internal Server Error
- Database operation failure
- Approval line processing error

---

## Business Logic

### Approval Workflow
- **Sequential Approval**: Approvals typically follow sequence defined in approval line
- **Individual State**: Each approver has independent approval state that can be toggled
- **Document State**: Overall document approval depends on all required approvers
- **State Persistence**: Approval states are permanently recorded for audit purposes

### Toggle Logic
- **Current State Detection**: System determines current approval state for the user
- **State Toggle**: Flips between approved (true) and not approved (false)
- **Cascading Updates**: Document-level approval status updated based on all approvers
- **Timestamp Updates**: Document updated timestamp reflects approval changes

### Authorization Rules
- **Role-Based**: User must have appropriate contractor role permissions
- **Approval Line Membership**: User must be part of document's approval line
- **Active Document**: Document must be in active (non-deleted) state
- **Approval Window**: May have time-based restrictions on approval changes

### Document State Calculation
- **Individual Tracking**: Each approval item has its own state
- **Aggregate Calculation**: Document `isApproved` reflects all required approvals
- **Progress Tracking**: System tracks approval progress and next required approver
- **Completion Detection**: Automatically detects when all approvals are obtained

---

## Approval Workflow States

### Individual Approver States
- **true**: Approver has approved the document
- **false**: Approver has not approved (or revoked approval)

### Document Approval States
- **isApproved: false**: Not all required approvals obtained
- **isApproved: true**: All required approvers have approved

### Workflow Progression
1. **Document Created**: All approval states initially false
2. **Sequential Approval**: Approvers provide approval in sequence
3. **State Tracking**: System tracks progress through approval line
4. **Completion**: Document marked as fully approved when all approvers complete
5. **Revocation**: Approvers can revoke approval, changing document state

---

## Notification System

### FCM Notifications
- **Approval Granted**: Notifies next approver when predecessor approves
- **Document Approved**: Notifies relevant parties when fully approved
- **Approval Revoked**: Notifies when approval is withdrawn
- **Status Updates**: Keeps stakeholders informed of approval progress

### Notification Recipients
- **Next Approver**: Person who needs to provide next approval
- **Document Author**: Person who created the document
- **Approval Line Members**: Others in the approval workflow
- **Stakeholders**: Project managers and safety personnel

---

## Audit and Compliance

### Audit Trail
- **State Changes**: All approval state changes are logged
- **User Tracking**: Records who made approval decisions
- **Timestamp Recording**: When approval decisions were made
- **Reversibility**: History of approvals and revocations maintained

### Compliance Requirements
- **Regulatory Documentation**: Approval records support regulatory compliance
- **Accountability**: Clear record of who approved safety documents
- **Traceability**: Full history of approval decisions and timing
- **Validation**: Proof that proper approval processes were followed

---

## Notes

- This endpoint toggles the current user's approval state for the document
- Document-level approval status automatically updates based on all approvers
- Users can only toggle their own approval state, not others'
- Approval revocation is supported - users can withdraw previously granted approvals
- FCM notifications are sent to relevant parties when approval states change
- The system tracks approval progress and identifies next required approver

---

## Related Operations

- `POST /v1/documents/contractors/:contractorUUID` - Create risk assessment document
- `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID` - List risk assessment documents
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId` - Update document content
- `DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId` - Delete document
- `POST /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId/review-items` - Add review items