# Toggle TongPlace Document Approval State

Toggles the approval state of a risk assessment document within a TongPlace. This endpoint allows authorized users to approve or unapprove documents in the approval workflow.

## Endpoint

```
PATCH /documents/tong-places/:tongPlaceUUID/risk-assessments/:documentId/approval-state
```

## Description

This endpoint toggles the approval state of a risk assessment document for a specific TongPlace. The approval process is a critical component of the safety management system, ensuring that risk assessments are reviewed and approved by authorized personnel before implementation. The toggle functionality allows approvers to approve documents and also to revoke approval if changes are needed.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Additional**: User must be part of the document's approval line
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace containing the document |
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the risk assessment document |

## Request Body

```typescript
{
  approvalState?: boolean;        // Optional: specific approval state to set
  approvalNotes?: string;         // Optional: notes regarding the approval decision
  approvalLevel?: number;         // Optional: specific approval level (for multi-level approval)
}
```

### Request Body Validation

#### Optional Fields
- `approvalState`: Boolean value to explicitly set approval state (if not provided, state is toggled)
- `approvalNotes`: Text notes explaining the approval/rejection decision
- `approvalLevel`: Specific approval level for multi-level approval workflows

#### Business Logic
- **Toggle Behavior**: If `approvalState` not provided, current state is toggled
- **Explicit Setting**: If `approvalState` provided, document is set to that specific state
- **Notes Requirement**: Some organizations may require notes for approval decisions
- **Level-Specific**: For multi-level approvals, specific levels can be targeted

## Response

### Success Response (200)

```typescript
{
  document: {
    _id: string;                          // MongoDB document ID
    documentType: string;                 // Document type (FirstRiskAssessment, Regular, etc.)
    tongPlace: {                          // TongPlace information
      _id: string;
      uuid: string;
      name: string;
      tongPlaceCoordinated: [number, number];
    };
    isApproved: boolean;                  // Overall document approval status
    approvalLine: {                       // Complete approval workflow
      _id: string;
      uuid: string;
      name: string;
      approvalItemList: Array<{           // Individual approval items
        _id: string;
        uuid: string;
        ownerUUID: string;
        sequenceNo: number;
        name: string;
        approvalState: boolean;           // Individual approval state
        approvalItemPosition: string;
        workersRepresentationStatus: boolean;
        profileUUID: string;
        signImageURL: string;
        approvalDate?: string;            // Date when this item was approved
        approvalNotes?: string;           // Notes for this approval item
        deletedAt?: string;
      }>;
      deletedAt?: string;
    };
    approvalHistory: Array<{              // Complete approval history
      _id: string;
      approverUUID: string;               // User who made the approval decision
      approverName: string;               // Name of approver
      action: string;                     // 'APPROVED' | 'UNAPPROVED' | 'REJECTED'
      previousState: boolean;             // Previous approval state
      newState: boolean;                  // New approval state
      notes?: string;                     // Approval notes
      approvalLevel?: number;             // Approval level affected
      timestamp: string;                  // When the action occurred
      ipAddress?: string;                 // IP address for audit
      userAgent?: string;                 // User agent for audit
    }>;
    workflowStatus: {                     // Current workflow status
      currentApprovalLevel: number;       // Current approval level
      totalApprovalLevels: number;        // Total approval levels required
      pendingApprovers: Array<{           // Users pending approval
        userUUID: string;
        name: string;
        position: string;
        level: number;
      }>;
      approvalProgress: {                 // Approval progress metrics
        approvedCount: number;            // Number of approvals received
        requiredCount: number;            // Total approvals required
        progressPercentage: number;       // Progress as percentage
      };
    };
    lastModified: {                       // Last modification information
      timestamp: string;                  // Last modification time
      userUUID: string;                   // User who made last change
      userName: string;                   // Name of user who made change
      action: string;                     // Type of modification
    };
    createdAt: string;                    // Document creation time
    updatedAt: string;                    // Document last update time
  };
  notificationInfo: {                     // Notification information
    notificationsSent: number;            // Number of notifications sent
    recipients: Array<{                   // Notification recipients
      userUUID: string;
      name: string;
      notificationType: string;           // Type of notification sent
      method: string;                     // Delivery method (FCM, email, etc.)
    }>;
    nextApprovers: Array<{                // Next users in approval chain
      userUUID: string;
      name: string;
      level: number;
    }>;
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid approval request",
  "error": "Bad Request",
  "details": [
    "Invalid document ID format",
    "Invalid approval state value",
    "Approval notes exceed maximum length"
  ]
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Authentication required",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for approval action",
  "error": "Forbidden",
  "details": [
    "User is not part of the document's approval line",
    "Approval level not accessible to current user",
    "Document approval workflow does not allow current action"
  ]
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Document not found",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Approval state conflict",
  "error": "Conflict",
  "details": [
    "Document is locked for editing",
    "Approval workflow sequence violation",
    "Document has been modified since last viewed"
  ]
}
```

## Business Rules

### Approval Authorization
1. **Approval Line Membership**: User must be part of the document's approval line
2. **TongPlace Permissions**: User must have appropriate TongPlace permissions
3. **Approval Sequence**: Must follow defined approval sequence (if sequential approval required)
4. **Active Document**: Document must be in active state (not deleted or archived)

### Approval Workflow Logic
1. **Sequential Approval**: Some workflows require approvals in specific sequence
2. **Parallel Approval**: Other workflows allow parallel approvals
3. **Minimum Requirements**: Certain documents may require minimum number of approvals
4. **Role-Based Requirements**: Some approvals may require specific roles or positions

### State Management
1. **Toggle Behavior**: Without explicit state, current approval state is toggled
2. **Explicit Setting**: Specific approval states can be set directly
3. **Historical Tracking**: All approval state changes are logged
4. **Cascade Effects**: Approval changes may affect overall document approval status

## Integration Points

### Notification System
- **Approval Notifications**: Automatic notifications sent to relevant stakeholders
- **Next Approver Alerts**: Notifications sent to next approvers in sequence
- **Status Updates**: Real-time updates to connected applications and users
- **Mobile Push**: FCM push notifications for mobile users

### Workflow Management
- **Approval Sequences**: Integration with organizational approval workflows
- **Role Validation**: Validation against organizational role hierarchies
- **Escalation Procedures**: Automatic escalation for overdue approvals
- **Audit Compliance**: Complete audit trail for compliance requirements

### Document Management
- **Version Control**: Approval state changes trigger document versioning
- **Access Control**: Approval status affects document access permissions
- **Publishing**: Approved documents may be automatically published or distributed
- **Archival**: Approval workflows may trigger archival processes

## Usage Examples

### Toggle Approval State (Auto-Toggle)

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-assessments/60f5e8b8c8a5d123456789ab/approval-state" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

### Explicitly Approve Document

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-assessments/60f5e8b8c8a5d123456789ab/approval-state" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "approvalState": true,
    "approvalNotes": "Risk assessment thoroughly reviewed. All safety measures are appropriate for the identified risks."
  }'
```

### Reject Document with Notes

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-assessments/60f5e8b8c8a5d123456789ab/approval-state" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "approvalState": false,
    "approvalNotes": "Risk assessment requires additional detail on electrical safety measures. Please revise section 3.2 and resubmit."
  }'
```

### Approve Specific Level in Multi-Level Workflow

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-assessments/60f5e8b8c8a5d123456789ab/approval-state" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "approvalState": true,
    "approvalLevel": 2,
    "approvalNotes": "Approved at Level 2 - Safety Manager review completed successfully."
  }'
```

## Notes

### Approval Workflow Types

#### Sequential Approval
- **Order Dependency**: Approvals must occur in specific order
- **Blocking**: Later approvers cannot approve until earlier levels complete
- **Use Cases**: Regulatory compliance, hierarchical organizations
- **Example**: Site Manager → Safety Manager → Project Manager

#### Parallel Approval
- **Independent**: Approvers can approve in any order
- **Majority Rules**: May require majority or unanimous approval
- **Use Cases**: Peer review, committee-based decisions
- **Example**: Multiple safety engineers reviewing simultaneously

#### Hybrid Approval
- **Mixed Levels**: Some levels sequential, others parallel
- **Complex Workflows**: Sophisticated approval requirements
- **Use Cases**: Large projects with complex approval needs
- **Example**: Parallel technical review, then sequential management approval

### Best Practices for Approvers

#### Review Guidelines
1. **Thorough Review**: Carefully review all aspects of the risk assessment
2. **Context Understanding**: Understand the specific construction context
3. **Regulatory Compliance**: Ensure compliance with applicable safety regulations
4. **Practical Feasibility**: Verify that proposed counter-measures are practical

#### Approval Decision Factors
1. **Risk Identification Completeness**: All relevant risks identified
2. **Counter-Measure Appropriateness**: Mitigation strategies are suitable
3. **Implementation Feasibility**: Proposed measures can be realistically implemented
4. **Resource Requirements**: Required resources are available and allocated

### Notification and Communication

#### Automatic Notifications
- **Approval Received**: Notification when document is approved
- **Rejection Notice**: Detailed notification when document is rejected
- **Next Approver Alert**: Notification to next person in approval chain
- **Final Approval**: Notification when all required approvals are received

#### Communication Content
- **Status Updates**: Clear indication of approval status changes
- **Action Required**: Specific actions required from recipients
- **Context Information**: Relevant context for decision making
- **Contact Information**: How to reach approvers for questions

### Audit and Compliance

#### Audit Trail Requirements
- **Complete History**: Full history of all approval actions
- **User Attribution**: Clear identification of who performed each action
- **Timestamp Accuracy**: Precise timing of all approval actions
- **IP and Device Tracking**: Security information for audit purposes

#### Compliance Considerations
- **Regulatory Requirements**: Ensure approval workflows meet regulatory standards
- **Documentation Standards**: Maintain documentation standards for approvals
- **Retention Policies**: Comply with document retention requirements
- **Access Controls**: Maintain appropriate access controls throughout workflow

### Error Handling and Recovery

#### Common Error Scenarios
- **Concurrent Modifications**: Multiple users modifying approval state simultaneously
- **Network Issues**: Network failures during approval process
- **Permission Changes**: User permissions changed during approval process
- **Document Updates**: Document modified while approval in progress

#### Recovery Procedures
- **Transaction Rollback**: Database transactions ensure consistency
- **Retry Mechanisms**: Automatic retry for transient failures
- **Manual Resolution**: Procedures for resolving complex conflicts
- **Administrative Override**: Emergency procedures for critical approvals