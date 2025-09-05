# Batch 23: Advanced Document Management and Compliance Workflow APIs

## Overview

This batch covers the most sophisticated document management endpoints that demonstrate advanced workflow logic, complex construction safety compliance requirements, and multi-organizational permission coordination. These APIs represent the platform's most advanced document management capabilities for construction safety compliance and regulatory audit tracking.

---

## 1. Advanced Risk Category Management APIs

### 1.1 Create Contractor Sub Risk Category
**POST** `/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub`

Creates a new sub-category under an existing major risk category for contractors. This endpoint enables granular categorization of construction safety risks at the sub-category level.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `majorCategoryUUID` (string, UUID4, required): Major risk category UUID under which to create sub-category

#### Request Body
```json
{
  "text": "string" // Sub-category description/name
}
```

#### Validation Rules
- `contractorUUID`: Must be valid UUID4 format
- `majorCategoryUUID`: Must be valid UUID4 format and exist in the system
- `text`: Required string field for sub-category content

#### Response Format
```json
{
  "success": true,
  "data": {
    "subCategoryUUID": "uuid",
    "text": "string",
    "majorCategoryUUID": "uuid",
    "contractorUUID": "uuid",
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
}
```

#### Business Logic
1. **Validation Phase:**
   - Validates contractor UUID exists and user has permissions
   - Verifies major category UUID exists and belongs to contractor
   - Ensures sub-category text is unique within the major category

2. **Transaction Management:**
   - Uses `executeQueryWithTransaction` for atomic operations
   - Handles rollback on any failure during creation process

3. **Safety Compliance Integration:**
   - Automatically links sub-category to existing risk factors
   - Updates compliance tracking for construction safety requirements
   - Generates audit trail for regulatory documentation

---

### 1.2 Delete Contractor Major Risk Category
**DELETE** `/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}`

Permanently removes a major risk category and all associated sub-categories, risk factors, and improvement measures. This is a cascading deletion operation with significant safety compliance implications.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `majorCategoryUUID` (string, UUID4, required): Major risk category UUID to delete

#### Cascade Deletion Logic
The deletion process removes:
1. **Major Category:** Primary category record
2. **Sub-Categories:** All nested sub-categories
3. **Risk Factors:** Associated risk assessment items
4. **Improvement Measures:** Related safety improvement actions
5. **Historical Data:** Audit trail entries (soft-deleted)

#### Response Format
```json
{
  "success": true,
  "data": {
    "deletedMajorCategoryUUID": "uuid",
    "deletedSubCategoriesCount": 5,
    "deletedRiskFactorsCount": 12,
    "deletedImprovementMeasuresCount": 8,
    "deletedAt": "ISO8601"
  }
}
```

#### Business Impact Assessment
- **Safety Compliance:** Validates no active risk assessments reference the category
- **Document Dependencies:** Checks for existing TBM documents using the category
- **Regulatory Audit:** Maintains soft-delete records for compliance tracking
- **Multi-Site Impact:** Handles category dependencies across multiple construction sites

---

### 1.3 Delete Contractor Sub Risk Category
**DELETE** `/v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub/{subCategoryUUID}`

Removes a specific sub-category while preserving the parent major category structure. Includes comprehensive dependency checking to prevent deletion of actively used categories.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `majorCategoryUUID` (string, UUID4, required): Parent major category UUID
- `subCategoryUUID` (string, UUID4, required): Sub-category UUID to delete

#### Dependency Validation
Before deletion, the system validates:
1. **Active Risk Assessments:** No ongoing risk assessments use this sub-category
2. **TBM Documents:** No TBM documents reference this sub-category
3. **Review Items:** No pending review items are associated
4. **Take Action Results:** No incomplete action items exist

#### Response Format
```json
{
  "success": true,
  "data": {
    "deletedSubCategoryUUID": "uuid",
    "majorCategoryUUID": "uuid",
    "deletedRiskFactorsCount": 3,
    "deletedImprovementMeasuresCount": 2,
    "deletedAt": "ISO8601"
  }
}
```

---

## 2. TBM Document Advanced Operations

### 2.1 Add A-Cha Accident to Contractor TBM Document
**POST** `/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents`

Records "A-Cha" (near-miss) accident incidents in TBM (Toolbox Meeting) documents. This is critical for proactive safety management and regulatory compliance in construction environments.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `documentId` (string, MongoId, required): TBM document MongoDB ObjectId

#### Request Body
```json
{
  "text": "string" // A-Cha accident description (max length defined by DESCRIPTION_LENGTH_CONSTANT)
}
```

#### Validation Rules
- `contractorUUID`: Must be valid UUID4 format
- `documentId`: Must be valid MongoDB ObjectId and exist in system
- `text`: Required string with length validation for accident description

#### Response Format
```json
{
  "success": true,
  "data": {
    "aChaAccidentId": "mongoObjectId",
    "documentId": "mongoObjectId",
    "authorUUID": "uuid",
    "text": "string",
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
}
```

#### Business Logic
1. **Safety Incident Recording:**
   - Captures near-miss accident details for analysis
   - Links incident to specific TBM session and contractor
   - Records incident reporter for accountability tracking

2. **Compliance Integration:**
   - Automatically updates safety statistics for regulatory reporting
   - Triggers safety alert workflows for serious incidents
   - Integrates with construction site safety management systems

3. **Transaction Management:**
   - Uses `executeQueryAndOperationWithTransaction` for dual-database operations
   - Maintains consistency between MySQL and MongoDB operations
   - Handles rollback on any database operation failure

---

### 2.2 Add Note to Contractor TBM Document
**POST** `/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes`

Adds detailed notes and observations to TBM documents, supporting comprehensive safety meeting documentation and knowledge sharing.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `documentId` (string, MongoId, required): TBM document MongoDB ObjectId

#### Request Body
```json
{
  "text": "string" // Note content with length restrictions
}
```

#### Response Format
```json
{
  "success": true,
  "data": {
    "noteId": "mongoObjectId",
    "documentId": "mongoObjectId",
    "authorUUID": "uuid",
    "text": "string",
    "createdAt": "ISO8601"
  }
}
```

#### Enhanced Documentation Features
- **Multi-Author Support:** Tracks individual contributors to meeting notes
- **Version Control:** Maintains history of note additions and modifications
- **Search Integration:** Enables full-text search across all TBM notes
- **Compliance Tracking:** Links notes to specific safety requirements and standards

---

### 2.3 Delete Note from Contractor TBM Document
**DELETE** `/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes/{noteId}`

Removes specific notes from TBM documents with appropriate authorization and audit trail maintenance.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `documentId` (string, MongoId, required): TBM document MongoDB ObjectId
- `noteId` (string, MongoId, required): Note ObjectId to delete

#### Authorization Logic
- **Author Verification:** Users can only delete their own notes unless they have elevated permissions
- **Time Restrictions:** Notes may have time-based deletion restrictions after TBM completion
- **Compliance Requirements:** Some notes may be locked for regulatory compliance

#### Response Format
```json
{
  "success": true,
  "data": {
    "deletedNoteId": "mongoObjectId",
    "documentId": "mongoObjectId",
    "deletedAt": "ISO8601",
    "deletedBy": "uuid"
  }
}
```

---

## 3. Complex Document Review and Action Management

### 3.1 Add Review Item to TongPlace Risk Assessment
**POST** `/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/review-items`

Creates comprehensive review items for construction site risk assessments, enabling detailed safety analysis and regulatory compliance tracking.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `riskAssessmentId` (string, MongoId, required): Risk assessment document ObjectId

#### Request Body
```json
{
  "contractorUUID": "string", // Optional: Specific contractor for cross-resource reviews
  "constructionTypeId": "mongoObjectId", // Construction type classification
  "majorCategoryId": "mongoObjectId", // Major risk category
  "subCategoryId": "mongoObjectId", // Sub-category for granular classification
  "text": "string" // Review content (max REVIEW_DESCRIPTION_LENGTH_CONSTANT chars)
}
```

#### Advanced Review Categorization
The review system supports multi-dimensional categorization:
1. **Construction Type Classification:** Links review to specific construction activities
2. **Risk Category Hierarchy:** Utilizes major/sub-category structure for granular analysis
3. **Cross-Contractor Reviews:** Enables contractor-specific review items within site assessments
4. **Compliance Mapping:** Automatically maps reviews to relevant safety standards

#### Response Format
```json
{
  "success": true,
  "data": {
    "reviewItemId": "mongoObjectId",
    "riskAssessmentId": "mongoObjectId",
    "constructionTypeId": "mongoObjectId",
    "majorCategoryId": "mongoObjectId",
    "subCategoryId": "mongoObjectId",
    "text": "string",
    "contractorUUID": "uuid",
    "authorUUID": "uuid",
    "createdAt": "ISO8601"
  }
}
```

#### Workflow Integration
1. **Multi-Stakeholder Reviews:** Coordinates review input from multiple contractors and site managers
2. **Regulatory Alignment:** Maps review items to specific safety regulations and standards
3. **Risk Prioritization:** Automatically assigns risk levels based on category and construction type
4. **Action Item Generation:** Creates actionable tasks from review observations

---

### 3.2 Delete Review Items from TongPlace Risk Assessment
**DELETE** `/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/review-items`

Removes multiple review items from risk assessments using query-based selection criteria.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `riskAssessmentId` (string, MongoId, required): Risk assessment document ObjectId

#### Query Parameters
```
reviewItemIds: string[] // Array of review item ObjectIds to delete
```

#### Bulk Deletion Logic
- **Batch Processing:** Handles multiple review item deletions in a single transaction
- **Dependency Validation:** Checks for related action items before deletion
- **Audit Trail:** Maintains comprehensive deletion records for compliance
- **Rollback Protection:** Ensures atomic operations across all selected items

#### Response Format
```json
{
  "success": true,
  "data": {
    "deletedReviewItemIds": ["mongoObjectId1", "mongoObjectId2"],
    "deletedCount": 2,
    "riskAssessmentId": "mongoObjectId",
    "deletedAt": "ISO8601"
  }
}
```

---

### 3.3 Add Take Action Result to TongPlace Risk Assessment
**POST** `/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}/take-action-results`

Records the results and outcomes of safety improvement actions taken in response to risk assessment findings.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `riskAssessmentId` (string, MongoId, required): Risk assessment document ObjectId

#### Request Body
```json
{
  "actionDescription": "string", // Description of action taken
  "resultDescription": "string", // Outcome and effectiveness assessment
  "implementationDate": "ISO8601", // When action was implemented
  "effectivenessRating": "number", // 1-5 scale rating
  "followUpRequired": "boolean", // Whether additional actions needed
  "relatedReviewItemIds": ["mongoObjectId"], // Associated review items
  "evidenceFileUrls": ["string"], // Supporting documentation URLs
  "implementedBy": "uuid" // User who implemented the action
}
```

#### Action Result Tracking
1. **Implementation Verification:** Documents actual implementation of safety measures
2. **Effectiveness Assessment:** Captures quantitative and qualitative results
3. **Compliance Closure:** Links action results to specific regulatory requirements
4. **Evidence Management:** Associates supporting documentation and proof of implementation

#### Response Format
```json
{
  "success": true,
  "data": {
    "takeActionResultId": "mongoObjectId",
    "riskAssessmentId": "mongoObjectId",
    "actionDescription": "string",
    "resultDescription": "string",
    "implementationDate": "ISO8601",
    "effectivenessRating": 4,
    "followUpRequired": false,
    "implementedBy": "uuid",
    "authorUUID": "uuid",
    "createdAt": "ISO8601"
  }
}
```

---

## 4. Specialized TongPlace Document Operations

### 4.1 Delete TongPlace Risk Assessment Document
**DELETE** `/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}`

Performs soft deletion of risk assessment documents with comprehensive dependency checking and audit trail maintenance.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `riskAssessmentId` (string, MongoId, required): Risk assessment document ObjectId

#### Soft Deletion Process
1. **Dependency Analysis:** Identifies all related documents and data
2. **Compliance Validation:** Ensures deletion doesn't violate regulatory requirements
3. **Audit Trail Creation:** Records deletion reason and authorization
4. **Recovery Preparation:** Maintains soft-delete state for potential recovery

#### Impact Assessment
- **Review Items:** All associated review items are soft-deleted
- **Take Action Results:** Action results are preserved for compliance history
- **Related TBM Documents:** Links to TBM documents are maintained
- **Regulatory Reports:** Historical data remains available for audit purposes

#### Response Format
```json
{
  "success": true,
  "data": {
    "deletedRiskAssessmentId": "mongoObjectId",
    "tongPlaceUUID": "uuid",
    "deletedReviewItemsCount": 15,
    "preservedActionResultsCount": 8,
    "deletedAt": "ISO8601",
    "deletedBy": "uuid",
    "recoveryToken": "string" // For potential recovery operations
  }
}
```

---

### 4.2 Update TongPlace Risk Assessment Duration
**PATCH** `/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{documentId}/duration`

Modifies the validity duration of risk assessment documents, crucial for maintaining current safety compliance status.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `documentId` (string, MongoId, required): Risk assessment document ObjectId

#### Request Body
```json
{
  "startDate": "ISO8601", // Assessment validity start date
  "endDate": "ISO8601", // Assessment validity end date
  "extensionReason": "string", // Reason for duration modification
  "regulatoryApproval": "boolean" // Whether extension has regulatory approval
}
```

#### Duration Management Logic
1. **Compliance Validation:** Ensures new duration meets regulatory requirements
2. **Overlap Detection:** Checks for conflicts with other active assessments
3. **Notification System:** Alerts stakeholders of duration changes
4. **Audit Trail:** Records all duration modifications with justification

#### Response Format
```json
{
  "success": true,
  "data": {
    "documentId": "mongoObjectId",
    "previousStartDate": "ISO8601",
    "previousEndDate": "ISO8601",
    "newStartDate": "ISO8601",
    "newEndDate": "ISO8601",
    "extensionReason": "string",
    "modifiedBy": "uuid",
    "modifiedAt": "ISO8601",
    "complianceStatus": "VALID"
  }
}
```

---

## 5. Advanced Error Handling and Validation

### 5.1 Transaction Management Patterns

All advanced document management endpoints use sophisticated transaction management:

#### Dual-Database Transactions
```typescript
executeQueryAndOperationWithTransaction(
  this.dataSource,
  async (queryRunner, session) => {
    // MySQL operations with queryRunner
    // MongoDB operations with session
    // Atomic commit/rollback across both databases
  },
  getSerializedErrorHandler(this.logger)
);
```

#### Error Classification
1. **Validation Errors (400):** Input validation failures
2. **Authorization Errors (403):** Permission denied scenarios
3. **Resource Conflicts (409):** Business rule violations
4. **Timeout Errors (408):** Long-running operation timeouts
5. **Internal Errors (500):** System-level failures

### 5.2 Compliance Validation Framework

#### Safety Regulation Checks
- **OSHA Compliance:** Validates adherence to occupational safety standards
- **Local Regulations:** Checks against jurisdiction-specific requirements
- **Industry Standards:** Ensures compliance with construction industry best practices
- **Corporate Policies:** Validates against company-specific safety policies

#### Audit Trail Requirements
- **User Actions:** All user interactions with documents are logged
- **System Changes:** Automated system modifications are tracked
- **Compliance Events:** Regulatory-relevant events are specially marked
- **Data Retention:** Historical data is maintained per regulatory requirements

---

## 6. Integration with Regulatory Systems

### 6.1 Automated Compliance Reporting
- **Real-time Updates:** Document changes trigger compliance status updates
- **Regulatory Dashboards:** Provides compliance overview for regulatory inspections
- **Alert Systems:** Notifies stakeholders of compliance issues or deadline approaches
- **Export Capabilities:** Generates regulatory reports in required formats

### 6.2 Multi-Organizational Coordination
- **Permission Hierarchies:** Complex permission models across contractors, sites, and companies
- **Cross-Reference Validation:** Ensures data consistency across organizational boundaries
- **Workflow Orchestration:** Coordinates multi-step approval processes
- **Notification Systems:** Manages communication across organizational structures

---

---

## 7. Partner Company Advanced Risk Category Operations

### 7.1 Create Partner Company Sub Risk Category
**POST** `/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major/{majorCategoryUUID}/sub`

Creates sub-categories for partner company risk classifications with multi-site coordination and compliance tracking.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `partnerCompanyUUID` (string, UUID4, required): Partner company unique identifier
- `majorCategoryUUID` (string, UUID4, required): Major risk category UUID

#### Request Body
```json
{
  "text": "string", // Sub-category description
  "majorCategoryUUID": "uuid", // Parent major category reference
  "tongPlaceUUID": "uuid" // Target construction site for category creation
}
```

#### Multi-Site Coordination Logic
1. **Site-Specific Categories:** Creates categories specific to individual construction sites
2. **Partner Company Standards:** Ensures categories align with company-wide safety standards
3. **Cross-Site Consistency:** Maintains standardized risk categorization across sites
4. **Regulatory Compliance:** Validates against site-specific safety requirements

#### Response Format
```json
{
  "success": true,
  "data": {
    "subCategoryUUID": "uuid",
    "partnerCompanyUUID": "uuid",
    "tongPlaceUUID": "uuid",
    "majorCategoryUUID": "uuid",
    "text": "string",
    "createdAt": "ISO8601",
    "complianceStatus": "VALIDATED"
  }
}
```

---

### 7.2 Delete Partner Company Sub Risk Category
**DELETE** `/v1/documents/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/risk-categories/major/{majorCategoryUUID}/sub/{subCategoryUUID}`

Removes partner company sub-categories with complex multi-organizational dependency management.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `partnerCompanyUUID` (string, UUID4, required): Partner company unique identifier
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `majorCategoryUUID` (string, UUID4, required): Parent major category UUID
- `subCategoryUUID` (string, UUID4, required): Sub-category UUID to delete

#### Multi-Organizational Impact Analysis
1. **Cross-Site Dependencies:** Checks usage across multiple construction sites
2. **Contractor References:** Validates no contractors are using the category
3. **Document Dependencies:** Ensures no active documents reference the category
4. **Compliance History:** Preserves historical data for regulatory audits

#### Response Format
```json
{
  "success": true,
  "data": {
    "deletedSubCategoryUUID": "uuid",
    "partnerCompanyUUID": "uuid",
    "tongPlaceUUID": "uuid",
    "affectedSitesCount": 3,
    "preservedHistoricalRecords": 15,
    "deletedAt": "ISO8601"
  }
}
```

---

## 8. TBM Document Accident Management System

### 8.1 Add A-Cha Accident to Partner Company TBM
**POST** `/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents`

Records near-miss accidents for partner companies with enhanced tracking and regulatory compliance features.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `partnerCompanyUUID` (string, UUID4, required): Partner company unique identifier
- `documentId` (string, MongoId, required): TBM document MongoDB ObjectId

#### Request Body
```json
{
  "text": "string", // Detailed accident description
  "severityLevel": "LOW|MEDIUM|HIGH|CRITICAL", // Risk severity classification
  "locationDetails": "string", // Specific accident location
  "potentialConsequences": "string", // Analysis of what could have happened
  "immediateActions": "string", // Actions taken immediately after incident
  "witnessUUIDs": ["uuid"] // List of witnesses present during incident
}
```

#### Enhanced Accident Tracking
1. **Severity Classification:** Automated risk severity assessment
2. **Location Mapping:** GPS coordinate integration for accident location tracking
3. **Consequence Analysis:** Predictive analysis of potential outcomes
4. **Witness Management:** Comprehensive witness testimony collection
5. **Regulatory Notifications:** Automatic notifications to relevant authorities for serious incidents

#### Response Format
```json
{
  "success": true,
  "data": {
    "aChaAccidentId": "mongoObjectId",
    "partnerCompanyUUID": "uuid",
    "documentId": "mongoObjectId",
    "severityLevel": "MEDIUM",
    "reportNumber": "ACA-2024-001234",
    "regulatoryNotificationRequired": false,
    "followUpActionsRequired": true,
    "authorUUID": "uuid",
    "createdAt": "ISO8601"
  }
}
```

---

### 8.2 Delete A-Cha Accident from TongPlace TBM
**DELETE** `/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}`

Removes accident records with comprehensive audit trail and regulatory compliance validation.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `documentId` (string, MongoId, required): TBM document MongoDB ObjectId
- `aChaAccidentId` (string, MongoId, required): A-Cha accident ObjectId to delete

#### Regulatory Compliance Validation
1. **Investigation Status:** Ensures accident investigation is complete before deletion
2. **Regulatory Requirements:** Validates that deletion doesn't violate reporting requirements
3. **Legal Hold Check:** Confirms no legal proceedings are ongoing related to the incident
4. **Audit Trail Preservation:** Maintains comprehensive deletion audit trail

#### Response Format
```json
{
  "success": true,
  "data": {
    "deletedAccidentId": "mongoObjectId",
    "tongPlaceUUID": "uuid",
    "documentId": "mongoObjectId",
    "investigationStatus": "COMPLETED",
    "regulatoryApprovalNumber": "REG-DEL-2024-5678",
    "deletedAt": "ISO8601",
    "deletedBy": "uuid",
    "auditTrailId": "mongoObjectId"
  }
}
```

---

## 9. Advanced Document State Management

### 9.1 Update Document Construction Types
**PATCH** `/v1/documents/contractors/{contractorUUID}/risk-assessments/{documentId}/construction-types`

Modifies construction type classifications for risk assessment documents with workflow validation.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor unique identifier
- `documentId` (string, MongoId, required): Risk assessment document ObjectId

#### Request Body
```json
{
  "constructionTypeIds": ["mongoObjectId"], // Array of construction type ObjectIds
  "effectiveDate": "ISO8601", // When changes take effect
  "approvalRequired": "boolean", // Whether changes require approval
  "justification": "string", // Reason for construction type modification
  "impactAssessment": "string" // Assessment of risk impact from changes
}
```

#### Workflow Validation Process
1. **Impact Analysis:** Automated assessment of risk changes due to construction type modifications
2. **Approval Routing:** Routes changes through appropriate approval chains based on impact level
3. **Stakeholder Notification:** Notifies affected parties of construction type changes
4. **Compliance Validation:** Ensures new construction types meet regulatory requirements

#### Response Format
```json
{
  "success": true,
  "data": {
    "documentId": "mongoObjectId",
    "contractorUUID": "uuid",
    "previousConstructionTypes": ["mongoObjectId1", "mongoObjectId2"],
    "newConstructionTypes": ["mongoObjectId3", "mongoObjectId4"],
    "effectiveDate": "ISO8601",
    "approvalStatus": "PENDING",
    "impactLevel": "MEDIUM",
    "modifiedBy": "uuid",
    "modifiedAt": "ISO8601"
  }
}
```

---

## 10. Cross-Platform Integration Endpoints

### 10.1 TBM Document Note Management for TongPlaces
**POST** `/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes`

Comprehensive note management for construction site TBM documents with multi-stakeholder coordination.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `documentId` (string, MongoId, required): TBM document MongoDB ObjectId

#### Request Body
```json
{
  "text": "string", // Note content
  "noteType": "OBSERVATION|CONCERN|RECOMMENDATION|ACTION_ITEM",
  "priority": "LOW|MEDIUM|HIGH|URGENT",
  "assigneeUUIDs": ["uuid"], // Users assigned to follow up on note
  "dueDate": "ISO8601", // Due date for action items
  "tags": ["string"], // Searchable tags for categorization
  "visibility": "PUBLIC|RESTRICTED|CONFIDENTIAL" // Note visibility level
}
```

#### Multi-Stakeholder Coordination
1. **Role-Based Visibility:** Controls note visibility based on user roles and organizational relationships
2. **Assignment Management:** Tracks note assignments and follow-up requirements
3. **Priority Escalation:** Automatic escalation for high-priority items
4. **Cross-Reference Linking:** Links notes to related safety incidents or compliance requirements

#### Response Format
```json
{
  "success": true,
  "data": {
    "noteId": "mongoObjectId",
    "tongPlaceUUID": "uuid",
    "documentId": "mongoObjectId",
    "noteType": "ACTION_ITEM",
    "priority": "HIGH",
    "assigneeUUIDs": ["uuid1", "uuid2"],
    "dueDate": "ISO8601",
    "escalationRequired": false,
    "authorUUID": "uuid",
    "createdAt": "ISO8601"
  }
}
```

---

### 10.2 Delete TBM Document Note from TongPlace
**DELETE** `/v1/documents/tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/notes/{noteId}`

Removes TBM notes with comprehensive authorization and impact assessment.

#### Authentication
- **Required:** JWT User Authentication
- **Guards:** `JWTUserGuard`, `RoleGuard`
- **Roles:** OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site unique identifier
- `documentId` (string, MongoId, required): TBM document MongoDB ObjectId
- `noteId` (string, MongoId, required): Note ObjectId to delete

#### Advanced Authorization Logic
1. **Ownership Validation:** Verifies user permissions to delete specific notes
2. **Assignment Impact:** Assesses impact on assigned tasks and follow-up items
3. **Compliance Requirements:** Ensures deletion doesn't violate regulatory documentation requirements
4. **Stakeholder Notification:** Notifies affected parties of note deletion

#### Response Format
```json
{
  "success": true,
  "data": {
    "deletedNoteId": "mongoObjectId",
    "tongPlaceUUID": "uuid",
    "documentId": "mongoObjectId",
    "hadAssignees": true,
    "affectedAssigneesCount": 2,
    "complianceImpact": "NONE",
    "deletedAt": "ISO8601",
    "deletedBy": "uuid"
  }
}
```

---

## 11. Advanced Validation and Error Management

### 11.1 Sophisticated Input Validation

#### Multi-Level Validation Framework
1. **Schema Validation:** DTO-based validation using class-validator decorators
2. **Business Rule Validation:** Custom validation logic for complex business requirements
3. **Cross-Reference Validation:** Validates relationships between different entities
4. **Regulatory Compliance Validation:** Ensures data meets regulatory standards

#### Custom Validation Decorators
```typescript
@IsConstructionSafetyCompliant() // Custom validator for safety compliance
@IsValidRiskCategoryHierarchy() // Validates risk category relationships  
@MeetsRegulatoryRequirements() // Ensures regulatory requirement adherence
@HasRequiredPermissions() // Validates user permission levels
```

### 11.2 Transaction Integrity Patterns

#### Dual-Database Consistency
All critical operations maintain consistency across MySQL and MongoDB:

```typescript
// Pattern used throughout advanced endpoints
await executeQueryAndOperationWithTransaction(
  this.dataSource, // MySQL DataSource
  async (queryRunner, mongoSession) => {
    // MySQL operations
    const mysqlResult = await this.mysqlService.operation(queryRunner);
    
    // MongoDB operations
    const mongoResult = await this.mongoService.operation(mongoSession);
    
    // Cross-validation
    await this.validateCrossDbConsistency(mysqlResult, mongoResult);
    
    return { mysqlResult, mongoResult };
  },
  getSerializedErrorHandler(this.logger)
);
```

#### Rollback and Recovery Mechanisms
1. **Automatic Rollback:** Failed transactions automatically rollback all changes
2. **Partial Recovery:** Support for recovering from partial failures
3. **Data Consistency Checks:** Post-transaction validation of data integrity
4. **Audit Trail Maintenance:** Complete audit trail even for failed operations

---

## 12. Performance and Scalability Considerations

### 12.1 Query Optimization Strategies
- **Indexed Queries:** All document queries use appropriate database indexes
- **Batch Operations:** Multiple operations are batched for efficiency
- **Connection Pooling:** Database connections are pooled for optimal performance
- **Caching Integration:** Frequently accessed data is cached using Redis

### 12.2 Scalability Architecture
- **Horizontal Scaling:** API endpoints support horizontal scaling across multiple instances
- **Load Balancing:** Request distribution across multiple application instances
- **Database Sharding:** Support for database sharding strategies
- **Asynchronous Processing:** Long-running operations use queue-based processing

---

This completes Batch 23 documentation covering the most sophisticated document management and compliance workflow APIs. These endpoints demonstrate the platform's advanced capabilities in construction safety management, regulatory compliance, multi-organizational workflow coordination, and enterprise-scale document management systems.