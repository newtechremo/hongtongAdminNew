# Business Approval Workflow Setup API

**POST** `/v1/approval-lines/{tongPlaceUUID}`

## Overview

**HIGH PRIORITY CORE BUSINESS OPERATIONS** - This API establishes business approval workflows at construction sites, creating structured approval processes for critical safety and operational documents including risk assessments, safety education, work plans, and TBM (Tool Box Meeting) procedures. It provides essential workflow management for regulatory compliance and operational oversight in construction environments.

## Business Context

### Business Priority Classification
- **Priority Level**: HIGH - Core Business Operations
- **Response Time**: Real-time (immediate workflow creation)
- **Impact**: Site-wide approval process establishment
- **Regulatory Compliance**: Construction industry approval workflow requirements
- **Integration**: Document management systems, safety compliance, operational workflows

### Approval Workflow Types
| Category | Description | Max Approvers | Use Case |
|----------|-------------|---------------|----------|
| **RISK_ASSESSMENT** | Risk assessment approvals | 7 | Safety risk evaluation processes |
| **TBM** | Tool Box Meeting approvals | 3 | Daily safety briefing authorizations |
| **SAFETY_EDUCATION** | Safety education approvals | 3 | Training program authorizations |
| **WORK_PLAN** | Work plan approvals | 7 | Operational planning authorizations |
| **RISK_ASSESSMENT_MEETING_RECORD** | Risk assessment meeting records | 7 | Meeting documentation workflows |

### Business Workflow Establishment
1. **Authority Validation**: Verifies management authority for workflow creation
2. **Workflow Configuration**: Sets up approval categories and organizational scope
3. **Approver Assignment**: Configures sequential approval chains with role validation
4. **Workflow Limits**: Enforces maximum approver limits per workflow category
5. **Pin State Management**: Establishes default workflow selection for efficiency
6. **Compliance Integration**: Ensures workflows meet regulatory documentation requirements

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTUserGuard`

### Authorization Requirements
- **Health Check**: Must pass `HealthStatusCheckGuard`
- **Emergency Siren Guard**: Must pass `EmergencySirenGuard`
- **Role Guard**: Management-level permissions required for workflow setup

### Permission Matrix
```typescript
TongPlace: {
  Contractor: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
    hierarchyStrength: 0    // Primary contractor authority
  },
  PartnerCompany: {
    roles: ['OWNER', 'CO_OWNER'],        // Limited partner company authority
    hierarchyStrength: 1
  },
  TongPlace: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
    hierarchyStrength: 2    // Site-level management
  }
}
```

### Access Control Validation
- Users must have management-level permissions for the construction site
- Approval workflow creation requires appropriate organizational authority
- Partner companies have limited workflow creation capabilities
- Site-level management can establish site-specific workflows

## Request Specification

### URL Parameters
```typescript
{
  tongPlaceUUID: string;     // Construction site UUID for workflow establishment
}
```

### Request Body
```typescript
{
  // Workflow Configuration
  category: ApprovalLineCategoryType;    // Workflow category type
  name: string;                          // Descriptive name for approval workflow
  pinState?: boolean;                    // Pin as default workflow (auto-set on creation)
  
  // Organizational Scope
  contractorUUID?: string;               // Contractor-specific workflow (optional)
  partnerCompanyUUID?: string;           // Partner company-specific workflow (optional)
  
  // Approval Chain Configuration
  approvalItems: Array<{
    sequenceNo: number;                  // Approval sequence order (1-based)
    approvalItemPosition: string;        // Position/role description
    workersRepresentationStatus: boolean; // Worker representative status
    userUUID: string;                    // Approver user UUID
  }>;
}
```

### Approval Category Specifications
```typescript
APPROVAL_LINE_CATEGORY = {
  RISK_ASSESSMENT: "RISK_ASSESSMENT",                    // Risk evaluation workflows
  TBM: "TBM",                                           // Tool Box Meeting workflows
  SAFETY_EDUCATION: "SAFETY_EDUCATION",                 // Safety training workflows
  WORK_PLAN: "WORK_PLAN",                              // Work planning workflows
  RISK_ASSESSMENT_MEETING_RECORD: "RISK_ASSESSMENT_MEETING_RECORD" // Meeting record workflows
}
```

### Approval Chain Requirements
- **Minimum Approvers**: 2 (for any workflow category)
- **Maximum Approvers**: 3 for TBM/Safety Education, 7 for Risk Assessment/Work Plans
- **Sequential Processing**: Approvers processed in sequence number order
- **Role Validation**: Each approver must have appropriate site permissions
- **Worker Representation**: Optional worker representative inclusion in approval chain

## Response Specification

### Success Response (201)
```typescript
{
  uuid: string;                          // Approval line UUID
  category: ApprovalLineCategoryType;     // Workflow category
  name: string;                          // Approval workflow name
  pinState: boolean;                     // Default workflow selection status
  tongPlaceUUID: string;                 // Construction site UUID
  contractorUUID?: string;               // Associated contractor UUID
  partnerCompanyUUID?: string;           // Associated partner company UUID
  
  // Approval Chain Details
  approvalItemList: Array<{
    uuid: string;                        // Approval item UUID
    sequenceNo: number;                  // Approval sequence order
    approvalItemPosition: string;        // Position/role description
    workersRepresentationStatus: boolean; // Worker representative flag
    userUUID: string;                    // Approver user UUID
    approvalLineUUID: string;            // Parent approval line UUID
    
    // User Information
    user: {
      uuid: string;                      // User UUID
      profile: {
        name: string;                    // Full name
        phone: string;                   // Contact phone
        // Additional profile fields...
      };
    };
    
    // Permission Profile (Context-Dependent)
    contractorPermissionProfile?: {       // If contractor approver
      uuid: string;                      // Permission profile UUID
      role: string;                      // Contractor role
      jobTitle: string;                  // Job title
      contractor: {
        uuid: string;                    // Contractor UUID
        name: string;                    // Contractor name
      };
    };
    
    partnerCompanyPermissionProfile?: {   // If partner company approver
      uuid: string;                      // Permission profile UUID
      role: string;                      // Partner company role
      jobTitle: string;                  // Job title
      partnerCompany: {
        uuid: string;                    // Partner company UUID
        name: string;                    // Partner company name
      };
    };
    
    tongPlacePermissionProfile?: {        // If site-level approver
      uuid: string;                      // Permission profile UUID
      role: string;                      // Site role
      jobTitle: string;                  // Job title
      tongPlace: {
        uuid: string;                    // Site UUID
        name: string;                    // Site name
      };
    };
    
    // Audit Information
    createdAt: Date;                     // Creation timestamp
    updatedAt: Date;                     // Last update timestamp
    deletedAt?: Date;                    // Soft deletion timestamp
  }>;
  
  // Audit Information
  createdAt: Date;                       // Workflow creation timestamp
  updatedAt: Date;                       // Last modification timestamp
  deletedAt?: Date;                      // Soft deletion timestamp
}
```

### Error Responses

#### 400 Bad Request - Workflow Limit Exceeded
```json
{
  "message": "BAD_REQUEST approval line can set up to 3 counts.",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Approver Count for Category
```json
{
  "message": "BAD_REQUEST invalid approval items count for TBM category (max 3)",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Organization Specification
```json
{
  "message": "BAD_REQUEST contractorUUID or partnerCompanyUUID is required",
  "statusCode": 400
}
```

#### 403 Forbidden - Insufficient Workflow Authority
```json
{
  "message": "FORBIDDEN insufficient permissions to create approval workflows",
  "statusCode": 403
}
```

## Technical Implementation

### Workflow Creation Process

1. **Category Validation and Limits**
   ```typescript
   // Check existing workflow count for category
   const existingWorkflows = await approvalLinesService.findTongPlaceApprovalLine(
     { tongPlaceUUID },
     { 
       category: body.category,
       contractorUUID: body.contractorUUID,
       partnerCompanyUUID: body.partnerCompanyUUID 
     },
     queryRunner
   );
   
   if (existingWorkflows.length >= APPROVAL_LINE_MAX_LENGTH_CONSTANT) {
     throw new BadRequestException(
       `Approval line can set up to ${APPROVAL_LINE_MAX_LENGTH_CONSTANT} counts`
     );
   }
   ```

2. **Pin State Logic**
   ```typescript
   // Auto-pin first workflow for category
   if (existingWorkflows.length === 0) {
     body.pinState = true;  // First workflow becomes default
   } else {
     body.pinState = false; // Additional workflows not pinned by default
   }
   ```

3. **Approval Chain Creation**
   ```typescript
   const approvalItemList = await Promise.all(
     body.approvalItems.map((item, index) => {
       const approvalItemParams = new CreateApprovalItemDto({
         sequenceNo: item.sequenceNo,
         approvalItemPosition: item.approvalItemPosition,
         workersRepresentationStatus: item.workersRepresentationStatus,
         userUUID: item.userUUID,
         approvalLineUUID: approvalLine.uuid
       });
       
       return approvalItemsService.createApprovalItem(approvalItemParams, queryRunner);
     })
   );
   ```

### Approval Category Validation
```typescript
// Category-specific validation rules
const validateApprovalItemCount = (category, itemCount) => {
  const limits = {
    [APPROVAL_LINE_CATEGORY.TBM]: 3,
    [APPROVAL_LINE_CATEGORY.SAFETY_EDUCATION]: 3,
    [APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT]: 7,
    [APPROVAL_LINE_CATEGORY.WORK_PLAN]: 7,
    [APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT_MEETING_RECORD]: 7
  };
  
  const maxItems = limits[category];
  if (itemCount > maxItems) {
    throw new BadRequestException(
      `Invalid approval items count for ${category} category (max ${maxItems})`
    );
  }
  
  if (itemCount < 2) {
    throw new BadRequestException(
      `Minimum 2 approvers required for any approval workflow`
    );
  }
};
```

### Workflow Body Validation
```typescript
// Comprehensive workflow validation
const createApprovalLineBodyCheck = (body) => {
  // Category-specific item count validation
  validateApprovalItemCount(body.category, body.approvalItems.length);
  
  // Organization scope validation
  if (!body.contractorUUID && !body.partnerCompanyUUID) {
    throw new BadRequestException(
      'Either contractorUUID or partnerCompanyUUID must be specified'
    );
  }
  
  // Sequence number validation
  const sequenceNumbers = body.approvalItems.map(item => item.sequenceNo);
  const uniqueSequences = new Set(sequenceNumbers);
  if (uniqueSequences.size !== sequenceNumbers.length) {
    throw new BadRequestException('Duplicate sequence numbers not allowed');
  }
  
  // Validate sequence starts from 1 and is consecutive
  const sortedSequences = [...sequenceNumbers].sort((a, b) => a - b);
  for (let i = 0; i < sortedSequences.length; i++) {
    if (sortedSequences[i] !== i + 1) {
      throw new BadRequestException(
        'Sequence numbers must start from 1 and be consecutive'
      );
    }
  }
};
```

### Permission Profile Integration
```typescript
// Enrich approval items with permission profiles
const enrichApprovalItemsWithProfiles = async (approvalItems, queryRunner) => {
  return Promise.all(
    approvalItems.map(async (item) => {
      // Find user's permission profiles for this site
      const contractorProfile = await findContractorPermissionProfile(
        item.userUUID, 
        tongPlaceUUID, 
        queryRunner
      );
      
      const partnerCompanyProfile = await findPartnerCompanyPermissionProfile(
        item.userUUID, 
        tongPlaceUUID, 
        queryRunner
      );
      
      const tongPlaceProfile = await findTongPlacePermissionProfile(
        item.userUUID, 
        tongPlaceUUID, 
        queryRunner
      );
      
      return {
        ...item,
        contractorPermissionProfile: contractorProfile,
        partnerCompanyPermissionProfile: partnerCompanyProfile,
        tongPlacePermissionProfile: tongPlaceProfile
      };
    })
  );
};
```

## Business Workflow Categories

### Risk Assessment Workflows
```typescript
// Risk assessment approval configuration
const riskAssessmentWorkflow = {
  category: "RISK_ASSESSMENT",
  name: "현장 위험성평가 승인라인",
  maxApprovers: 7,
  typicalFlow: [
    { position: "현장소장", sequence: 1 },
    { position: "안전관리자", sequence: 2 },
    { position: "기술팀장", sequence: 3 },
    { position: "현장관리자", sequence: 4 }
  ],
  regulatoryRequirement: "Construction safety risk assessment approval",
  documentTypes: ["위험성평가서", "안전관리계획서"]
};
```

### TBM (Tool Box Meeting) Workflows
```typescript
// TBM approval configuration
const tbmWorkflow = {
  category: "TBM",
  name: "TBM 승인라인",
  maxApprovers: 3,
  typicalFlow: [
    { position: "팀장", sequence: 1 },
    { position: "현장관리자", sequence: 2 },
    { position: "안전관리자", sequence: 3 }
  ],
  frequency: "Daily",
  documentTypes: ["TBM 체크리스트", "일일안전점검표"]
};
```

### Safety Education Workflows
```typescript
// Safety education approval configuration
const safetyEducationWorkflow = {
  category: "SAFETY_EDUCATION",
  name: "안전교육 승인라인",
  maxApprovers: 3,
  typicalFlow: [
    { position: "안전관리자", sequence: 1 },
    { position: "교육담당자", sequence: 2 },
    { position: "현장소장", sequence: 3 }
  ],
  frequency: "As needed",
  documentTypes: ["안전교육계획서", "교육이수증명서"]
};
```

### Work Plan Workflows
```typescript
// Work plan approval configuration
const workPlanWorkflow = {
  category: "WORK_PLAN",
  name: "작업계획서 승인라인",
  maxApprovers: 7,
  typicalFlow: [
    { position: "작업팀장", sequence: 1 },
    { position: "기술팀장", sequence: 2 },
    { position: "안전관리자", sequence: 3 },
    { position: "현장소장", sequence: 4 }
  ],
  regulatoryRequirement: "Work planning and safety coordination",
  documentTypes: ["작업계획서", "안전작업절차서"]
};
```

## Integration Requirements

### Prerequisites
1. **Site Management Authority**: Appropriate permissions for workflow establishment
2. **User Validation**: All approvers must have valid site permissions
3. **Organization Setup**: Valid contractor or partner company association
4. **Permission Profiles**: Approvers must have appropriate permission profiles
5. **Database Transactions**: Atomic workflow creation with approval item setup

### Related APIs
- **Workflow Retrieval**: `GET /v1/approval-lines/{tongPlaceUUID}`
- **Approver Search**: `GET /v1/approval-lines/search/authorized-person`
- **Partner Company Search**: `GET /v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies`
- **Pin State Management**: `PATCH /v1/approval-lines/update-pin-state`

### External Dependencies
- **MySQL Database**: Approval line and approval item storage
- **Permission System**: User permission profile validation
- **User Management**: Approver user information and validation
- **Organization Management**: Contractor and partner company validation
- **Audit Logging**: Comprehensive workflow creation audit trail

## Code Examples

### Risk Assessment Workflow Creation
```typescript
const createRiskAssessmentWorkflow = async (siteId, contractorId) => {
  const workflowData = {
    category: "RISK_ASSESSMENT",
    name: "현장 위험성평가 승인라인",
    contractorUUID: contractorId,
    approvalItems: [
      {
        sequenceNo: 1,
        approvalItemPosition: "현장소장",
        workersRepresentationStatus: false,
        userUUID: "site-manager-uuid"
      },
      {
        sequenceNo: 2,
        approvalItemPosition: "안전관리자",
        workersRepresentationStatus: false,
        userUUID: "safety-manager-uuid"
      },
      {
        sequenceNo: 3,
        approvalItemPosition: "기술팀장",
        workersRepresentationStatus: false,
        userUUID: "technical-manager-uuid"
      }
    ]
  };
  
  const response = await fetch(`/v1/approval-lines/${siteId}`, {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer your-jwt-token',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(workflowData)
  });
  
  if (response.ok) {
    const workflow = await response.json();
    console.log("RISK ASSESSMENT WORKFLOW CREATED", {
      workflowId: workflow.uuid,
      category: workflow.category,
      approvers: workflow.approvalItemList.length,
      pinned: workflow.pinState
    });
    
    return workflow;
  } else {
    const error = await response.json();
    console.error("WORKFLOW CREATION FAILED:", error.message);
    throw error;
  }
};
```

### TBM Workflow with Worker Representative
```typescript
const createTBMWorkflow = async (siteId, partnerCompanyId) => {
  const tbmWorkflow = {
    category: "TBM",
    name: "협력사 TBM 승인라인",
    partnerCompanyUUID: partnerCompanyId,
    approvalItems: [
      {
        sequenceNo: 1,
        approvalItemPosition: "팀장",
        workersRepresentationStatus: false,
        userUUID: "team-leader-uuid"
      },
      {
        sequenceNo: 2,
        approvalItemPosition: "현장관리자",
        workersRepresentationStatus: false,
        userUUID: "site-supervisor-uuid"
      },
      {
        sequenceNo: 3,
        approvalItemPosition: "근로자대표",
        workersRepresentationStatus: true,  // Worker representative
        userUUID: "worker-rep-uuid"
      }
    ]
  };
  
  try {
    const response = await fetch(`/v1/approval-lines/${siteId}`, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer your-jwt-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(tbmWorkflow)
    });
    
    const result = await response.json();
    
    if (response.ok) {
      console.log("TBM WORKFLOW CREATED", {
        workflowId: result.uuid,
        partnerCompany: partnerCompanyId,
        workerRepresentative: result.approvalItemList.find(
          item => item.workersRepresentationStatus
        )?.approvalItemPosition,
        totalApprovers: result.approvalItemList.length
      });
      
      return result;
    }
  } catch (error) {
    console.error("TBM WORKFLOW CREATION ERROR:", error);
    throw error;
  }
};
```

### Multi-Category Workflow Setup
```typescript
const setupComprehensiveWorkflows = async (siteId, organizationConfig) => {
  const workflows = [];
  
  // Define standard workflow configurations
  const workflowConfigs = [
    {
      category: "RISK_ASSESSMENT",
      name: "위험성평가 승인라인",
      approvers: organizationConfig.riskAssessmentApprovers
    },
    {
      category: "TBM", 
      name: "TBM 승인라인",
      approvers: organizationConfig.tbmApprovers
    },
    {
      category: "SAFETY_EDUCATION",
      name: "안전교육 승인라인", 
      approvers: organizationConfig.safetyEducationApprovers
    },
    {
      category: "WORK_PLAN",
      name: "작업계획서 승인라인",
      approvers: organizationConfig.workPlanApprovers
    }
  ];
  
  // Create workflows sequentially
  for (const config of workflowConfigs) {
    try {
      const workflowData = {
        category: config.category,
        name: config.name,
        contractorUUID: organizationConfig.contractorUUID,
        approvalItems: config.approvers.map((approver, index) => ({
          sequenceNo: index + 1,
          approvalItemPosition: approver.position,
          workersRepresentationStatus: approver.isWorkerRep || false,
          userUUID: approver.userUUID
        }))
      };
      
      const response = await fetch(`/v1/approval-lines/${siteId}`, {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer your-jwt-token',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(workflowData)
      });
      
      if (response.ok) {
        const workflow = await response.json();
        workflows.push(workflow);
        
        console.log(`${config.category} WORKFLOW CREATED`, {
          workflowId: workflow.uuid,
          approvers: workflow.approvalItemList.length,
          pinned: workflow.pinState
        });
      } else {
        const error = await response.json();
        console.error(`${config.category} WORKFLOW FAILED:`, error.message);
      }
      
      // Brief delay between workflow creations
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error(`Error creating ${config.category} workflow:`, error);
    }
  }
  
  console.log("COMPREHENSIVE WORKFLOW SETUP COMPLETE", {
    totalWorkflows: workflows.length,
    categories: workflows.map(w => w.category),
    site: siteId
  });
  
  return workflows;
};
```

## Security Considerations

### Access Control
- **JWT Authentication**: Valid authentication token required for workflow creation
- **Management Authorization**: Management-level permissions required for workflow establishment
- **Site Association**: Users can only create workflows for sites they manage
- **Organizational Scope**: Workflows limited to user's organizational authority

### Data Validation
- **Category Limits**: Enforced maximum approver limits per workflow category
- **Sequence Validation**: Sequential approval order validation and uniqueness
- **User Validation**: All approvers must have valid site permissions
- **Organization Validation**: Contractor or partner company association verification

### Business Logic Protection
- **Workflow Limits**: Maximum 3 workflows per category per organization
- **Pin State Management**: Automatic default workflow assignment
- **Deletion Protection**: Pinned workflows cannot be deleted
- **Audit Trail**: Complete workflow creation and modification history

This API provides essential business approval workflow establishment capabilities, enabling construction sites to implement structured approval processes for safety documentation, operational planning, and regulatory compliance requirements essential for construction industry business operations.