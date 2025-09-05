# Remove Consent Link - Right to Erasure API

## Overview
**Endpoint:** `DELETE /v1/consent-links/{id}`
**Controller:** ConsentLinksController.remove
**Purpose:** Remove consent link records in compliance with GDPR Right to Erasure, data retention policies, and privacy regulatory requirements

## Business Context
This API implements critical data privacy rights for construction workforce consent management:
- **GDPR Article 17** - Right to Erasure ("Right to be Forgotten")
- **Korean PIPA** - Data deletion and retention compliance
- **Data retention policies** - Automatic cleanup of expired consent records
- **Privacy compliance** - Ensuring no unnecessary personal data retention
- **Construction industry compliance** - Managing worker data across project lifecycles

## Authentication & Authorization
- **Recommended Authentication:**
  - `JWTBackOfficeAdminGuard` - For administrative privacy management
  - `JWTUserGuard` - For workers exercising their deletion rights
  - **System processes** - For automated retention policy cleanup
- **Role-based Access:**
  - **Privacy Officers (DPO):** Full deletion authority for compliance management
  - **HR Administrators:** Limited deletion for workers under jurisdiction
  - **Workers:** Right to request deletion of their own consent records
  - **System Cleanup:** Automated deletion per retention policies
- **Legal Compliance:** Must respect legal retention requirements vs. deletion rights

## Legal Framework & Compliance

### GDPR Article 17 - Right to Erasure
Workers have the right to deletion when:
1. Personal data no longer necessary for original purposes
2. Consent is withdrawn and no other legal basis exists
3. Personal data unlawfully processed
4. Deletion required for legal compliance
5. Data was collected from a child (under 16)

### Exceptions to Right to Erasure
Deletion may be refused when data is necessary for:
- **Employment law compliance** (legitimate business interest)
- **Legal claims** (potential litigation defense)
- **Public health** (safety records for construction industry)
- **Archiving in public interest** (historical employment records)

### Korean PIPA Compliance
- **Data retention limits** - Delete when purpose fulfilled
- **Consent withdrawal** - Delete data when consent withdrawn
- **Cross-border considerations** - Deletion across international databases

## Request Specification

### HTTP Method
```http
DELETE /v1/consent-links/{id}
```

### Path Parameters
- `id` (required): Unique identifier for the consent link
  - Type: Integer (auto-increment primary key)
  - Format: Numeric ID
  - Example: `12345`

### Request Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json (optional, for deletion metadata)
```

### Request Body (Optional)
```json
{
  "deletionReason": "GDPR_ARTICLE_17_REQUEST",
  "requestedBy": "data-subject",
  "legalBasis": "RIGHT_TO_ERASURE",
  "retentionOverride": false,
  "cascadeDelete": true,
  "auditNote": "Worker requested deletion of all consent records"
}
```

### Deletion Reasons Enum
```typescript
enum ConsentLinkDeletionReason {
  GDPR_ARTICLE_17_REQUEST = 'GDPR Article 17 - Right to Erasure',
  CONSENT_WITHDRAWN = 'Consent withdrawn by data subject',
  RETENTION_POLICY_EXPIRED = 'Data retention policy expired',
  UNLAWFUL_PROCESSING = 'Data processing determined unlawful',
  PURPOSE_FULFILLED = 'Original processing purpose fulfilled',
  ADMINISTRATIVE_CLEANUP = 'Administrative data cleanup',
  EMPLOYMENT_TERMINATED = 'Employment relationship ended',
  REGULATORY_COMPLIANCE = 'Required by data protection regulator'
}
```

## Response Specification

### Success Response (200 OK)

**Current Implementation Note:** The service currently returns a placeholder string. Below is the expected production response format:

```json
{
  "data": {
    "consentLinkId": 12345,
    "deletionTimestamp": "2024-01-20T14:30:00.000Z",
    "deletionReason": "GDPR_ARTICLE_17_REQUEST",
    "requestedBy": "data-subject",
    "deletedRecords": {
      "consentLink": true,
      "relatedPersonalData": true,
      "auditTrail": false
    },
    "retentionExceptions": {
      "employmentRecords": {
        "retained": true,
        "reason": "Legal employment law requirements",
        "retentionPeriod": "7 years post-employment",
        "legalBasis": "Legitimate interest - Article 6(1)(f)"
      },
      "safetyRecords": {
        "retained": true,
        "reason": "Construction safety compliance",
        "retentionPeriod": "10 years post-project",
        "legalBasis": "Legal obligation - Article 6(1)(c)"
      }
    },
    "cascadeOperations": [
      {
        "entity": "User",
        "action": "PSEUDONYMIZED",
        "records": 1
      },
      {
        "entity": "TongPlaceAttendance",
        "action": "RETAINED_ANONYMIZED", 
        "records": 245,
        "reason": "Safety audit requirements"
      },
      {
        "entity": "ConsentAuditLog",
        "action": "RETAINED",
        "records": 15,
        "reason": "Legal compliance documentation"
      }
    ]
  },
  "message": "Consent link deleted successfully with compliance considerations",
  "statusCode": 200,
  "timestamp": "2024-01-20T14:30:00.000Z"
}
```

### Current Implementation Response
```json
"This action removes a #12345 consentLink"
```

### Partial Deletion Response (206 Partial Content)
When some data cannot be deleted due to legal requirements:

```json
{
  "data": {
    "consentLinkId": 12345,
    "deletionStatus": "PARTIALLY_DELETED",
    "deletedRecords": ["consent_data", "registration_data"],
    "retainedRecords": ["employment_history", "safety_certifications"],
    "retentionJustification": {
      "employmentHistory": {
        "legalBasis": "Employment law compliance - 7 year retention required",
        "retentionUntil": "2031-01-20T00:00:00.000Z",
        "regulation": "Korean Labor Standards Act"
      },
      "safetyCertifications": {
        "legalBasis": "Construction safety audit requirements",
        "retentionUntil": "2034-01-20T00:00:00.000Z", 
        "regulation": "Occupational Safety and Health Act"
      }
    }
  },
  "message": "Consent link partially deleted - some records retained for legal compliance",
  "statusCode": 206
}
```

## Error Responses

### 404 Not Found
```json
{
  "message": "Consent link with ID 12345 not found or already deleted",
  "error": "Not Found",
  "statusCode": 404
}
```

### 403 Forbidden - Legal Retention Override
```json
{
  "message": "Cannot delete consent link due to active legal retention requirements",
  "error": "Forbidden",
  "statusCode": 403,
  "details": {
    "retentionReasons": [
      {
        "category": "EMPLOYMENT_LAW",
        "description": "Korean Labor Standards Act requires 7-year retention",
        "retentionUntil": "2031-01-20T00:00:00.000Z"
      },
      {
        "category": "SAFETY_COMPLIANCE",
        "description": "Construction safety records required for audit",
        "retentionUntil": "2034-01-20T00:00:00.000Z"
      }
    ],
    "alternativeActions": [
      "Data anonymization available",
      "Contact privacy officer for manual review"
    ]
  }
}
```

### 409 Conflict - Active Processing
```json
{
  "message": "Cannot delete consent link while worker has active employment and ongoing data processing",
  "error": "Conflict",
  "statusCode": 409,
  "details": {
    "activeProcessing": [
      "Daily attendance tracking",
      "Payroll processing",
      "Safety certification management"
    ],
    "recommendedAction": "Contact HR to terminate employment before deletion"
  }
}
```

### 422 Unprocessable Entity - Compliance Violation
```json
{
  "message": "Deletion request violates data retention policies",
  "error": "Unprocessable Entity",
  "statusCode": 422,
  "details": {
    "violations": [
      "Active legal claim requires data retention",
      "Regulatory audit in progress",
      "Child data protection cooling-off period active"
    ],
    "complianceNote": "Contact Data Protection Officer for manual review"
  }
}
```

## Business Logic & Implementation

### Deletion Assessment Process
1. **Legal Review:** Check for legal retention requirements
2. **Business Impact:** Assess impact on ongoing operations
3. **Compliance Validation:** Ensure deletion complies with regulations
4. **Cascade Analysis:** Determine related data deletion scope
5. **Audit Documentation:** Record deletion rationale and scope

### Data Retention vs. Right to Erasure

#### Must Retain (Legal Exceptions)
```typescript
interface RetentionRequirements {
  employmentRecords: {
    retentionPeriod: '7 years post-employment';
    legalBasis: 'Korean Labor Standards Act';
    dataTypes: ['contract', 'payroll', 'performance'];
  };
  safetyRecords: {
    retentionPeriod: '10 years post-incident';
    legalBasis: 'Occupational Safety and Health Act';
    dataTypes: ['certifications', 'training', 'incidents'];
  };
  taxRecords: {
    retentionPeriod: '5 years';
    legalBasis: 'National Tax Service regulations';
    dataTypes: ['withholding', 'deductions'];
  };
}
```

#### Can Delete (Privacy Rights)
- Consent collection records (when consent withdrawn)
- Marketing preferences and communications
- Non-essential personal data
- Registration process temporary data
- Profile images and non-required documents

### Cascade Deletion Strategy

#### Full Deletion
- Original consent link record
- Temporary registration data
- Non-essential personal preferences
- Marketing consent records

#### Anonymization
- Attendance records (remove personal identifiers)
- Performance metrics (aggregate only)
- Site access logs (pseudonymize)
- Team assignment history (depersonalize)

#### Retention with Justification
- Employment contracts (legal requirement)
- Safety certifications (regulatory requirement)
- Incident reports (legal defense)
- Payroll history (tax compliance)

## GDPR Compliance Implementation

### Article 17 Implementation
```typescript
interface RightToErasureAssessment {
  canDelete: boolean;
  deletionScope: 'FULL' | 'PARTIAL' | 'ANONYMIZE' | 'DENY';
  legalJustification: string;
  retentionExceptions: Array<{
    dataType: string;
    retentionReason: string;
    legalBasis: string;
    retentionPeriod: string;
  }>;
  cascadeOperations: Array<{
    entity: string;
    action: 'DELETE' | 'ANONYMIZE' | 'PSEUDONYMIZE' | 'RETAIN';
    justification: string;
  }>;
}
```

### Processing Record (Article 30)
All deletions must be documented:
- **What was deleted:** Specific data categories removed
- **What was retained:** Data categories kept with justification
- **Who requested:** Data subject or administrative deletion
- **Legal basis:** Article 17 or other legal requirement
- **Verification:** Confirmation of complete deletion

## Implementation Recommendations

### Production Enhancement Required
```typescript
interface ConsentLinkDeletionService {
  async remove(
    id: number,
    currentUser: JwtPayload,
    deletionRequest?: DeletionRequest
  ): Promise<DeletionResponse> {
    
    // 1. Validate consent link exists
    const consentLink = await this.findConsentLink(id);
    
    // 2. Assess legal retention requirements
    const retentionAssessment = await this.assessRetentionRequirements(consentLink);
    
    // 3. Check user permissions for deletion
    await this.validateDeletionPermissions(consentLink, currentUser);
    
    // 4. Determine deletion scope
    const deletionPlan = await this.createDeletionPlan(
      consentLink,
      retentionAssessment,
      deletionRequest
    );
    
    // 5. Execute deletion with audit trail
    const deletionResult = await this.executeDeletion(deletionPlan);
    
    // 6. Document compliance
    await this.recordDeletionCompliance(deletionResult, currentUser);
    
    return deletionResult;
  }
  
  private async assessRetentionRequirements(
    consentLink: ConsentLink
  ): Promise<RetentionAssessment> {
    // Implementation of legal retention analysis
  }
}
```

### Soft Delete vs Hard Delete
```typescript
enum DeletionStrategy {
  SOFT_DELETE = 'Retain with deletion flag for audit',
  HARD_DELETE = 'Permanent removal from database',
  ANONYMIZE = 'Remove personal identifiers, retain statistics',
  PSEUDONYMIZE = 'Replace with non-identifying tokens'
}
```

## Related Endpoints
- `GET /v1/consent-links/{id}` - Verify consent link before deletion
- `PATCH /v1/consent-links/{id}` - Update consent status instead of deletion
- `GET /v1/consent-links` - List consent links for bulk deletion assessment
- `POST /v1/users/data-subject-requests` - Formal right to erasure requests

## Code Examples

### Administrative Deletion
```typescript
import { ConsentLinksService } from './consent-links.service';

const deleteConsentLink = async (
  consentLinkId: number,
  privacyOfficer: PrivacyOfficer,
  reason: string
) => {
  try {
    const deletionRequest = {
      deletionReason: 'ADMINISTRATIVE_CLEANUP',
      requestedBy: privacyOfficer.uuid,
      legalBasis: 'DATA_RETENTION_POLICY',
      auditNote: reason,
      cascadeDelete: true
    };

    const deletionResult = await consentLinksService.remove(
      consentLinkId,
      privacyOfficer,
      deletionRequest
    );

    console.log(`Consent link ${consentLinkId} deletion completed`);
    console.log(`Deletion scope: ${deletionResult.data.deletionScope}`);
    
    if (deletionResult.data.retentionExceptions) {
      console.log('Some data retained for legal compliance:');
      Object.entries(deletionResult.data.retentionExceptions).forEach(
        ([category, details]) => {
          console.log(`- ${category}: ${details.reason}`);
        }
      );
    }
    
    return deletionResult;
  } catch (error) {
    console.error('Failed to delete consent link:', error);
    throw error;
  }
};
```

### Worker Self-Deletion Request
```typescript
const requestDataDeletion = async (
  consentLinkId: number,
  worker: WorkerUser
) => {
  try {
    const deletionRequest = {
      deletionReason: 'GDPR_ARTICLE_17_REQUEST',
      requestedBy: 'data-subject',
      legalBasis: 'RIGHT_TO_ERASURE',
      auditNote: 'Worker requested deletion of personal data'
    };

    const deletionResult = await consentLinksService.remove(
      consentLinkId,
      worker,
      deletionRequest
    );

    if (deletionResult.statusCode === 206) {
      console.log('Partial deletion completed due to legal requirements');
      console.log('Retained data:', deletionResult.data.retainedRecords);
      
      // Notify worker of partial deletion
      await this.notifyPartialDeletion(worker, deletionResult);
    } else {
      console.log('Complete deletion successful');
    }
    
    return deletionResult;
  } catch (error) {
    if (error.statusCode === 403) {
      console.log('Deletion denied due to legal retention requirements');
      // Offer alternative actions (anonymization, etc.)
    }
    throw error;
  }
};
```

### Bulk Deletion (Retention Policy)
```typescript
const executeRetentionPolicyCleanup = async () => {
  try {
    // Find expired consent links
    const expiredConsentLinks = await consentLinksService.findAll({
      state: 'EXPIRED',
      expiredBefore: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) // 1 year ago
    });

    const deletionResults = [];
    
    for (const consentLink of expiredConsentLinks.data) {
      try {
        const result = await consentLinksService.remove(
          consentLink.id,
          { role: 'SYSTEM', uuid: 'retention-policy' },
          {
            deletionReason: 'RETENTION_POLICY_EXPIRED',
            requestedBy: 'system',
            legalBasis: 'DATA_MINIMIZATION'
          }
        );
        
        deletionResults.push({
          id: consentLink.id,
          status: 'SUCCESS',
          result
        });
      } catch (error) {
        deletionResults.push({
          id: consentLink.id,
          status: 'FAILED',
          error: error.message
        });
      }
    }
    
    console.log(`Retention policy cleanup completed: ${deletionResults.length} records processed`);
    return deletionResults;
  } catch (error) {
    console.error('Retention policy cleanup failed:', error);
    throw error;
  }
};
```

### cURL Examples
```bash
# Simple deletion
curl -X DELETE 'https://api.tongpeople.com/v1/consent-links/12345' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'

# Deletion with metadata
curl -X DELETE 'https://api.tongpeople.com/v1/consent-links/12345' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "deletionReason": "GDPR_ARTICLE_17_REQUEST",
    "requestedBy": "data-subject",
    "legalBasis": "RIGHT_TO_ERASURE",
    "auditNote": "Worker requested complete data deletion"
  }'

# Administrative deletion with cascade
curl -X DELETE 'https://api.tongpeople.com/v1/consent-links/12345' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "deletionReason": "EMPLOYMENT_TERMINATED",
    "requestedBy": "hr-administrator", 
    "cascadeDelete": true,
    "auditNote": "Worker employment ended - cleanup consent records"
  }'
```

## Compliance Use Cases

### Data Subject Rights Exercise
- **Individual Deletion Requests:** Workers exercising right to erasure
- **Consent Withdrawal:** Deletion following consent withdrawal
- **Data Portability:** Deletion after data export completion
- **Complaint Resolution:** Deletion ordered by data protection authority

### Construction Industry Scenarios
- **Project Completion:** Cleanup consent records for completed projects
- **Contractor Changes:** Deletion when workers change contractors
- **Site Closure:** Bulk deletion for closed construction sites
- **Regulatory Changes:** Deletion required by updated privacy laws

### Administrative Operations
- **Retention Policy Enforcement:** Automated cleanup of expired records
- **Data Minimization:** Regular deletion of unnecessary personal data
- **Audit Preparation:** Deletion of non-compliant or excessive data
- **Privacy Impact Mitigation:** Deletion to reduce privacy risks

This endpoint provides comprehensive consent record deletion capabilities while respecting both privacy rights and legal retention requirements, ensuring construction workforce data management remains compliant across multiple jurisdictions and regulatory frameworks.