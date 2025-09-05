# DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/regular-risk-assessments/{riskAssessmentId}

## 개요 (Overview)
- **설명**: Partner company regular risk assessment document deletion with complete removal of related data and files
- **도메인**: Document Management - Partner Company
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Partner company membership)
- **권한 레벨**: Partner company admin or document owner permissions required
- **삭제 유형**: Soft delete with audit trail preservation

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsPartnerCompaniesController`
- **Service**: `DocumentsPartnerCompaniesService`
- **Method**: `deletePartnerCompanyRegularRiskAssessment()`
- **Route**: `DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/regular-risk-assessments/{riskAssessmentId}`
- **Guards**: 
  - `JWTUserGuard`
  - `RoleGuard` (partner company hierarchy)
  - `EmergencySirenGuard`

### 요청 (Request)

#### Headers
```typescript
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

#### Path Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| partnerCompanyUUID | string (UUID) | Yes | Partner Company ID |
| riskAssessmentId | string (ObjectId) | Yes | Risk assessment document MongoDB ID |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related review items and files |
| reason | string | No | - | Deletion reason for audit trail |

### 응답 (Response)

#### Success Response (204 No Content)
```typescript
// Successful deletion - no content returned
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | Invalid partner company UUID or risk assessment ID |
| 401 | UnauthorizedException | Invalid or expired JWT |
| 403 | ForbiddenException | Insufficient permissions for document deletion |
| 404 | NotFoundException | Risk assessment document not found or already deleted |
| 409 | ConflictException | Document is finalized or referenced by other records |
| 422 | UnprocessableEntityException | Emergency state prevents deletion |
| 500 | InternalServerError | Server error during deletion process |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. **Authentication & Authorization Check**
   - JWT token validation
   - Partner company membership verification
   - Document deletion permission check
2. **Document Existence Validation**
   - Verify risk assessment document exists in MongoDB
   - Check document belongs to specified partner company
   - Validate document is not finalized/locked
3. **Emergency State Check**
   - Verify system is not in emergency mode
   - Check if partner company has emergency restrictions
4. **Dependency Analysis**
   - Identify related review items, additional risk factors
   - Check for associated TBM documents or references
   - Plan cascading deletion operations
5. **Transactional Deletion**
   - Begin MongoDB session transaction
   - Update document status to deleted (soft delete)
   - Remove related review items and risk factors
   - Clean up associated file references
   - Delete physical files from S3
   - Update partner company document aggregations
   - Commit transaction or rollback on error
6. **Audit Trail Creation**
   - Log deletion action with user identification
   - Record deletion reason and timestamp
   - Update partner company activity log

### 주요 비즈니스 규칙
- **Permission Hierarchy**: Only partner company admins or document owners can delete
- **Status Restrictions**: Finalized, confirmed, or submitted documents cannot be deleted
- **Cascade Policy**: Related review items and additional risk factors deleted with main document
- **Audit Requirements**: All deletions logged with complete user and reason information
- **Emergency Override**: Emergency state prevents any document modifications including deletion
- **Data Retention**: Soft deletion preserves document for potential recovery

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// Soft deletion of main document
db.regular_risk_assessment_documents.updateOne(
  {_id: ObjectId(riskAssessmentId), partnerCompanyUUID: partnerCompanyUUID},
  {
    $set: {
      deleted: true,
      deletedAt: new Date(),
      deletedBy: userId,
      deletionReason: reason
    }
  }
);

// Remove related review items
db.regular_risk_assessment_documents.updateOne(
  {_id: ObjectId(riskAssessmentId)},
  {$set: {"reviewItems.$[].deleted": true}}
);

// Clean up additional risk factors
db.regular_risk_assessment_documents.updateOne(
  {_id: ObjectId(riskAssessmentId)},
  {$set: {"additionalRiskFactors.$[].deleted": true}}
);
```

#### 영향받는 컬렉션
- `regular_risk_assessment_documents`: Main document record (UPDATE for soft delete)
- `document_files`: File attachments and references (DELETE)
- `partner_company_aggregations`: Document count updates (UPDATE)
- `audit_logs`: Deletion audit trail (INSERT)

### MySQL Operations (if applicable)
```sql
-- Update partner company document statistics
UPDATE partner_company_stats SET 
  regular_risk_assessments_count = regular_risk_assessments_count - 1,
  updated_at = NOW()
WHERE partner_company_uuid = @partner_company_uuid;

-- Clean up any relational references
UPDATE document_approvals SET 
  deleted_at = NOW()
WHERE document_id = @risk_assessment_id
  AND document_type = 'regular_risk_assessment';
```

### 트랜잭션 범위
```javascript
// MongoDB Transaction
session.startTransaction();
try {
  // Document soft deletion
  // Related items cleanup
  // File reference updates
  // Statistics updates
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
}
```

## 의존성 (Dependencies)

### 내부 서비스
- `DocumentsService`: Core document management and validation logic
- `FileService`: S3 file operations and cleanup coordination
- `AuditService`: Deletion audit logging and trail management
- `PartnerCompanyService`: Permission validation and membership verification
- `RiskAssessmentService`: Business rule validation for risk assessments

### 외부 서비스
- **MongoDB**: Document storage and transaction management
- **AWS S3**: Physical file deletion and cleanup
- **Redis**: Cache invalidation for partner company document lists
- **MySQL**: Statistical updates and relational data cleanup

### Queue/Event Processing
- **File Cleanup Queue**: Asynchronous S3 file deletion processing
- **Audit Event**: Document deletion notification and logging
- **Cache Invalidation Event**: Partner company document list refresh
- **Statistics Update Event**: Document count recalculation

## 보안 고려사항 (Security Considerations)

### 인증 및 인가
- **JWT Validation**: Valid user authentication with proper token verification
- **Partner Company Membership**: User must be active member of document's partner company
- **Role-Based Access**: Admin role or document owner permissions for deletion
- **Document Ownership**: Additional verification for sensitive risk assessment documents

### 데이터 보호
- **Complete Audit Trail**: Full deletion activity logging with user identification
- **Soft Deletion**: Document preserved for data recovery and compliance
- **Secure File Cleanup**: Verified S3 file removal with deletion confirmation
- **Access Pattern Monitoring**: All deletion attempts logged regardless of success/failure

### 비즈니스 연속성
- **Emergency State Handling**: Comprehensive restrictions during emergency situations
- **Backup Verification**: Automated backup confirmation before permanent operations
- **Recovery Planning**: Soft deletion allows document restoration within retention period
- **Compliance Assurance**: Deletion process meets regulatory requirements for document management

## 성능 고려사항 (Performance Considerations)

### 최적화 전략
- **Batch File Operations**: Efficient S3 cleanup through batched delete operations
- **Asynchronous Processing**: Background file cleanup prevents request timeout
- **Transaction Optimization**: Minimal transaction scope with efficient query patterns
- **Cache Management**: Proactive invalidation with selective cache updates

### 모니터링 지표
- **Deletion Success Rate**: Track completion percentage and failure patterns
- **Processing Duration**: Monitor deletion time across different document sizes
- **Error Frequency**: Alert on unusual deletion failure rates or patterns
- **Storage Cleanup**: Verify S3 cleanup completion and track storage recovery

## 사용 예시 (Usage Examples)

### cURL
```bash
# Delete partner company regular risk assessment
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments/61f8c9d4e1b2c3d4e5f6a7b8' \
  -H 'Authorization: Bearer {JWT_TOKEN}' \
  -H 'Content-Type: application/json'

# Delete with cascade disabled and reason
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments/61f8c9d4e1b2c3d4e5f6a7b8?cascade=false&reason=Document%20replaced%20with%20updated%20version' \
  -H 'Authorization: Bearer {JWT_TOKEN}'
```

### JavaScript/TypeScript
```typescript
// Delete partner company risk assessment with error handling
async function deletePartnerCompanyRiskAssessment(
  partnerCompanyUUID: string, 
  riskAssessmentId: string,
  options?: { cascade?: boolean; reason?: string }
) {
  try {
    const queryParams = new URLSearchParams();
    if (options?.cascade !== undefined) queryParams.set('cascade', options.cascade.toString());
    if (options?.reason) queryParams.set('reason', options.reason);
    
    const response = await fetch(
      `${API_BASE_URL}/v1/documents/partner-companies/${partnerCompanyUUID}/regular-risk-assessments/${riskAssessmentId}?${queryParams}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.status === 204) {
      console.log('Risk assessment document deleted successfully');
      return { success: true };
    } else {
      const errorData = await response.json();
      throw new Error(`Deletion failed: ${errorData.message}`);
    }
  } catch (error) {
    console.error('Risk assessment deletion error:', error);
    throw error;
  }
}

// Usage example
await deletePartnerCompanyRiskAssessment(
  '123e4567-e89b-12d3-a456-426614174000',
  '61f8c9d4e1b2c3d4e5f6a7b8',
  { 
    cascade: true, 
    reason: 'Replaced with updated assessment' 
  }
);
```

## 관련 문서
- [Partner Company Regular Risk Assessment Creation API] - Related document creation
- [Partner Company Document Update API] - Related document modification  
- [Partner Company Management API] - Permission and membership context
- [File Management API] - S3 file handling and cleanup operations
- [Document Audit API] - Audit trail and compliance tracking

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review  
**문서 유형**: DELETE Endpoint - Partner Company Document Management  
**비즈니스 영향도**: High (Data integrity, compliance, and partner workflow continuity)

---

# DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-level/{riskAssessmentId}

## 개요 (Overview)
- **설명**: Partner company occasional risk level assessment document deletion with related data cleanup
- **도메인**: Document Management - Partner Company
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Partner company membership)
- **권한 레벨**: Partner company admin or document owner permissions required
- **삭제 유형**: Soft delete with comprehensive audit trail

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsPartnerCompaniesController`
- **Service**: `DocumentsPartnerCompaniesService`
- **Method**: `deletePartnerCompanyOccasionalRiskLevelAssessment()`
- **Route**: `DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-level/{riskAssessmentId}`
- **Guards**: 
  - `JWTUserGuard`
  - `RoleGuard` (partner company hierarchy)
  - `EmergencySirenGuard`

### 요청 (Request)

#### Headers
```typescript
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

#### Path Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| partnerCompanyUUID | string (UUID) | Yes | Partner Company ID |
| riskAssessmentId | string (ObjectId) | Yes | Occasional risk level assessment document ID |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related risk construction types and files |
| reason | string | No | - | Deletion reason for audit compliance |

### 응답 (Response)

#### Success Response (204 No Content)
```typescript
// Successful deletion - no content returned
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | Invalid partner company UUID or assessment ID |
| 401 | UnauthorizedException | Invalid or expired JWT token |
| 403 | ForbiddenException | Insufficient permissions for document deletion |
| 404 | NotFoundException | Occasional risk assessment document not found |
| 409 | ConflictException | Document is confirmed or in use by other processes |
| 422 | UnprocessableEntityException | Business rules prevent deletion |
| 500 | InternalServerError | Server error during deletion transaction |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. **Authentication & Authorization Check**
   - JWT token validation and user verification
   - Partner company membership and role validation
   - Document deletion permission verification
2. **Document Existence & Status Validation**
   - Verify occasional risk level assessment exists in MongoDB
   - Confirm document belongs to specified partner company
   - Check document status is not finalized or confirmed
3. **Business Rule Validation**
   - Validate emergency state allows document modifications
   - Check for document dependencies and references
   - Verify deletion timing constraints
4. **Dependency Analysis & Planning**
   - Identify related risk construction types
   - Map associated file attachments and images
   - Plan cascading deletion operations
5. **Transactional Deletion Process**
   - Begin MongoDB session with transaction
   - Update document status to deleted (soft delete)
   - Remove or mark related risk construction types as deleted
   - Clean up file references and attachment metadata
   - Schedule physical S3 file cleanup
   - Update partner company document statistics
   - Commit transaction with full rollback capability
6. **Post-Deletion Operations**
   - Create comprehensive audit trail entry
   - Invalidate relevant cache entries
   - Trigger document count recalculation

### 주요 비즈니스 규칙
- **Permission Hierarchy**: Partner company admin or document creator permissions required
- **Status Restrictions**: Confirmed, finalized, or submitted documents cannot be deleted
- **Construction Type Cleanup**: Related risk construction types deleted with main document
- **File Cleanup**: All associated files and attachments removed from S3 storage
- **Audit Compliance**: Complete deletion trail with user identification and reasoning
- **Emergency Restrictions**: Emergency state prevents any document modifications

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// Soft deletion of occasional risk level assessment
db.occasional_risk_level_assessment_documents.updateOne(
  {
    _id: ObjectId(riskAssessmentId), 
    partnerCompanyUUID: partnerCompanyUUID,
    deleted: {$ne: true}
  },
  {
    $set: {
      deleted: true,
      deletedAt: new Date(),
      deletedBy: userId,
      deletionReason: reason
    }
  }
);

// Mark related construction types as deleted
db.occasional_risk_level_assessment_documents.updateOne(
  {_id: ObjectId(riskAssessmentId)},
  {
    $set: {
      "riskLevelConstructionTypes.$[].deleted": true,
      "riskLevelConstructionTypes.$[].deletedAt": new Date()
    }
  }
);

// Clean up file references
db.document_files.deleteMany({
  documentId: riskAssessmentId,
  documentType: 'occasional_risk_level_assessment'
});
```

#### 영향받는 컬렉션
- `occasional_risk_level_assessment_documents`: Main assessment document (UPDATE)
- `document_files`: File attachments and metadata (DELETE)
- `partner_company_aggregations`: Document statistics (UPDATE)
- `audit_logs`: Deletion audit trail (INSERT)

### MySQL Operations
```sql
-- Update partner company statistics
UPDATE partner_company_stats SET 
  occasional_risk_level_assessments_count = occasional_risk_level_assessments_count - 1,
  total_documents_count = total_documents_count - 1,
  updated_at = NOW()
WHERE partner_company_uuid = @partner_company_uuid;

-- Clean up approval workflows
UPDATE document_approvals SET 
  deleted_at = NOW(),
  status = 'cancelled'
WHERE document_id = @risk_assessment_id
  AND document_type = 'occasional_risk_level_assessment';
```

### 트랜잭션 범위
```javascript
// MongoDB Transaction Management
const session = client.startSession();
try {
  await session.withTransaction(async () => {
    // Document deletion
    // Related data cleanup
    // Statistics updates
    // Audit logging
  });
} finally {
  await session.endSession();
}
```

## 의존성 (Dependencies)

### 내부 서비스
- `DocumentsService`: Core document management and validation
- `OccasionalRiskAssessmentService`: Specific business logic for occasional assessments
- `FileService`: S3 file management and cleanup coordination
- `AuditService`: Comprehensive audit trail and compliance logging
- `PartnerCompanyService`: Permission validation and membership verification
- `CacheService`: Cache invalidation and data consistency management

### 외부 서비스
- **MongoDB**: Primary document storage with transaction support
- **AWS S3**: File storage with secure deletion capabilities
- **Redis**: Caching layer for performance optimization
- **MySQL**: Relational data and statistics management

### Queue/Event Processing
- **File Cleanup Queue**: Background S3 file deletion processing
- **Document Statistics Queue**: Partner company metrics recalculation
- **Audit Event Queue**: Compliance and audit trail processing
- **Cache Invalidation Queue**: Distributed cache updates

## 보안 고려사항 (Security Considerations)

### 인증 및 인가
- **Multi-layer Authentication**: JWT validation with partner company membership verification
- **Role-Based Authorization**: Admin or document owner permissions for deletion operations
- **Document Ownership**: Additional security for sensitive occasional assessment data
- **Activity Monitoring**: Real-time tracking of all deletion attempts and outcomes

### 데이터 보호
- **Comprehensive Audit Trail**: Complete user activity logging with reasoning capture
- **Soft Deletion Strategy**: Document preservation for recovery and compliance requirements
- **Secure File Removal**: Verified S3 deletion with confirmation and audit trail
- **Data Privacy**: Sensitive risk assessment data handled according to privacy regulations

### 비즈니스 연속성
- **Emergency State Management**: Comprehensive restrictions during emergency operations
- **Recovery Capabilities**: Soft deletion enables document restoration within policy timeframes
- **Compliance Assurance**: Deletion processes meet industry and regulatory standards
- **Backup Integration**: Coordination with backup systems for data protection

## 성능 고려사항 (Performance Considerations)

### 최적화 전략
- **Efficient Transaction Management**: Optimized MongoDB transactions with minimal lock duration
- **Batch File Operations**: S3 cleanup operations batched for improved performance
- **Asynchronous Processing**: Background cleanup prevents user-facing delays
- **Selective Cache Invalidation**: Targeted cache updates minimize performance impact

### 모니터링 및 메트릭
- **Deletion Performance Tracking**: Monitor completion times and identify bottlenecks
- **Error Rate Analysis**: Track failure patterns and implement proactive fixes
- **Resource Usage Monitoring**: S3 and MongoDB resource consumption during deletions
- **User Experience Metrics**: Response times and success rates for deletion operations

## 사용 예시 (Usage Examples)

### cURL
```bash
# Delete occasional risk level assessment
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-level/61f8c9d4e1b2c3d4e5f6a7b8' \
  -H 'Authorization: Bearer {JWT_TOKEN}' \
  -H 'Content-Type: application/json'

# Delete with specific reason
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-level/61f8c9d4e1b2c3d4e5f6a7b8?reason=Assessment%20outdated%20after%20site%20changes' \
  -H 'Authorization: Bearer {JWT_TOKEN}'
```

### JavaScript/TypeScript
```typescript
// Delete occasional risk level assessment with comprehensive error handling
async function deleteOccasionalRiskLevelAssessment(
  partnerCompanyUUID: string, 
  riskAssessmentId: string,
  options?: { cascade?: boolean; reason?: string }
): Promise<{success: boolean}> {
  try {
    const queryParams = new URLSearchParams();
    if (options?.cascade !== undefined) queryParams.set('cascade', options.cascade.toString());
    if (options?.reason) queryParams.set('reason', options.reason);
    
    const response = await fetch(
      `${API_BASE_URL}/v1/documents/partner-companies/${partnerCompanyUUID}/occasional-risk-assessments/risk-level/${riskAssessmentId}?${queryParams}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.status === 204) {
      console.log('Occasional risk level assessment deleted successfully');
      return { success: true };
    } else if (response.status === 409) {
      throw new Error('Cannot delete confirmed or finalized assessment');
    } else {
      const errorData = await response.json();
      throw new Error(`Deletion failed: ${errorData.message}`);
    }
  } catch (error) {
    console.error('Assessment deletion error:', error);
    throw error;
  }
}

// Usage with error handling
try {
  await deleteOccasionalRiskLevelAssessment(
    '123e4567-e89b-12d3-a456-426614174000',
    '61f8c9d4e1b2c3d4e5f6a7b8',
    { 
      cascade: true, 
      reason: 'Site conditions changed significantly' 
    }
  );
  console.log('Assessment successfully removed');
} catch (error) {
  console.error('Failed to delete assessment:', error.message);
}
```

## 관련 문서
- [Partner Company Occasional Risk Assessment Creation API] - Document creation process
- [Partner Company Document Management Overview] - General document management concepts
- [Risk Assessment Workflow API] - Assessment approval and confirmation processes
- [File Management and S3 Operations API] - File handling and storage operations
- [Audit and Compliance Tracking API] - Audit trail and compliance requirements

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review  
**문서 유형**: DELETE Endpoint - Partner Company Occasional Risk Assessment  
**비즈니스 영향도**: High (Critical for risk management workflow and compliance)

---

# DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-frequency/{riskAssessmentId}

## 개요 (Overview)
- **설명**: Partner company occasional risk frequency assessment document deletion with comprehensive cleanup
- **도메인**: Document Management - Partner Company  
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Partner company membership)
- **권한 레벨**: Partner company admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and file cleanup

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsPartnerCompaniesController`
- **Service**: `DocumentsPartnerCompaniesService`
- **Method**: `deletePartnerCompanyOccasionalRiskFrequencyAssessment()`
- **Route**: `DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-frequency/{riskAssessmentId}`
- **Guards**: 
  - `JWTUserGuard`
  - `RoleGuard` (partner company hierarchy)
  - `EmergencySirenGuard`

### 요청 (Request)

#### Headers
```typescript
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

#### Path Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| partnerCompanyUUID | string (UUID) | Yes | Partner Company ID |
| riskAssessmentId | string (ObjectId) | Yes | Occasional risk frequency assessment document ID |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related frequency data and construction types |
| reason | string | No | - | Deletion reason for audit compliance |

### 응답 (Response)

#### Success Response (204 No Content)
```typescript
// Successful deletion - no content returned
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | Invalid partner company UUID or assessment ID format |
| 401 | UnauthorizedException | Invalid or expired JWT token |
| 403 | ForbiddenException | Insufficient permissions for document deletion |
| 404 | NotFoundException | Occasional risk frequency assessment not found |
| 409 | ConflictException | Document is confirmed, submitted, or locked |
| 422 | UnprocessableEntityException | Business rules prevent deletion at this time |
| 500 | InternalServerError | Server error during deletion transaction |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. **Authentication & Authorization Check**
   - JWT token validation and user identification
   - Partner company membership verification
   - Document deletion permission validation
2. **Document Existence & Status Validation**
   - Verify occasional risk frequency assessment exists in MongoDB
   - Confirm document belongs to specified partner company
   - Check document is not in finalized or confirmed state
3. **Business Rule & Dependency Check**
   - Validate system emergency state allows modifications
   - Check for document references and dependencies
   - Verify timing constraints and workflow status
4. **Risk Frequency Data Analysis**
   - Identify related construction frequency types
   - Map associated risk frequency calculations
   - Plan cleanup of frequency-specific data structures
5. **Comprehensive Deletion Transaction**
   - Begin MongoDB session with full transaction support
   - Update document status to deleted (soft delete approach)
   - Remove or mark related frequency data as deleted
   - Clean up construction frequency type associations
   - Remove file references and attachment metadata
   - Schedule S3 file cleanup operations
   - Update partner company document statistics and aggregations
   - Commit transaction with complete rollback capability
6. **Post-Deletion Processing**
   - Create detailed audit trail with user and timing information
   - Invalidate relevant cache entries for performance
   - Trigger background recalculation of document metrics

### 주요 비즈니스 규칙
- **Permission Requirements**: Partner company admin role or document creator permissions
- **Status Restrictions**: Confirmed, finalized, submitted, or locked documents cannot be deleted
- **Frequency Data Cleanup**: All related construction frequency types and calculations removed
- **File Management**: Complete S3 file cleanup including attachments and generated reports
- **Audit Requirements**: Full deletion audit trail with user identification and business reasoning
- **Emergency State Handling**: Emergency mode prevents any document modification operations
- **Data Integrity**: Soft deletion ensures data recovery capability within retention policies

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// Soft deletion of occasional risk frequency assessment
db.occasional_risk_frequency_assessment_documents.updateOne(
  {
    _id: ObjectId(riskAssessmentId), 
    partnerCompanyUUID: partnerCompanyUUID,
    deleted: {$ne: true}
  },
  {
    $set: {
      deleted: true,
      deletedAt: new Date(),
      deletedBy: userId,
      deletionReason: reason,
      deletionContext: 'user_requested'
    }
  }
);

// Mark related construction frequency types as deleted
db.occasional_risk_frequency_assessment_documents.updateOne(
  {_id: ObjectId(riskAssessmentId)},
  {
    $set: {
      "constructionFrequencyTypes.$[].deleted": true,
      "constructionFrequencyTypes.$[].deletedAt": new Date(),
      "riskFrequencyData.$[].deleted": true
    }
  }
);

// Clean up file references and metadata
db.document_files.deleteMany({
  documentId: riskAssessmentId,
  documentType: 'occasional_risk_frequency_assessment',
  partnerCompanyUUID: partnerCompanyUUID
});

// Update partner company document aggregations
db.partner_company_aggregations.updateOne(
  {partnerCompanyUUID: partnerCompanyUUID},
  {
    $inc: {
      "documentCounts.occasionalRiskFrequencyAssessments": -1,
      "documentCounts.totalDocuments": -1
    },
    $set: {
      "lastUpdated": new Date()
    }
  }
);
```

#### 영향받는 컬렉션
- `occasional_risk_frequency_assessment_documents`: Main assessment document (UPDATE)
- `document_files`: File attachments and generated reports (DELETE)
- `partner_company_aggregations`: Document statistics and metrics (UPDATE)
- `audit_logs`: Comprehensive deletion audit trail (INSERT)
- `document_workflow_history`: Workflow state cleanup (UPDATE)

### MySQL Operations
```sql
-- Update partner company statistics
UPDATE partner_company_stats SET 
  occasional_risk_frequency_assessments_count = occasional_risk_frequency_assessments_count - 1,
  total_documents_count = total_documents_count - 1,
  last_document_deleted_at = NOW(),
  updated_at = NOW()
WHERE partner_company_uuid = @partner_company_uuid;

-- Clean up approval workflows and notifications
UPDATE document_approvals SET 
  deleted_at = NOW(),
  status = 'cancelled_by_deletion',
  updated_at = NOW()
WHERE document_id = @risk_assessment_id
  AND document_type = 'occasional_risk_frequency_assessment';

-- Update notification status
UPDATE document_notifications SET
  status = 'obsolete',
  updated_at = NOW()
WHERE document_id = @risk_assessment_id;
```

### 트랜잭션 범위
```javascript
// Comprehensive transaction management
const session = client.startSession();
const queryRunner = dataSource.createQueryRunner();

try {
  await session.withTransaction(async () => {
    await queryRunner.startTransaction();
    
    // MongoDB operations
    // MySQL operations
    // File cleanup scheduling
    // Audit trail creation
    
    await queryRunner.commitTransaction();
  });
} catch (error) {
  await queryRunner.rollbackTransaction();
  throw error;
} finally {
  await session.endSession();
  await queryRunner.release();
}
```

## 의존성 (Dependencies)

### 내부 서비스
- `DocumentsService`: Core document management and business logic
- `OccasionalRiskFrequencyAssessmentService`: Specialized service for frequency assessments
- `FileService`: S3 file management with secure deletion capabilities  
- `AuditService`: Comprehensive audit trail and compliance logging
- `PartnerCompanyService`: Permission validation and membership verification
- `CacheService`: Distributed cache management and invalidation
- `NotificationService`: Cleanup of related notifications and alerts

### 외부 서비스
- **MongoDB**: Primary document storage with transaction support
- **AWS S3**: Secure file storage with confirmed deletion capabilities
- **Redis**: High-performance caching and session management
- **MySQL**: Relational data management and statistics tracking
- **FCM (Firebase Cloud Messaging)**: Push notification cleanup

### Queue/Event Processing
- **File Cleanup Queue**: Background S3 file deletion with confirmation
- **Document Statistics Queue**: Partner company metrics recalculation
- **Audit Event Queue**: Compliance and audit trail processing
- **Cache Invalidation Queue**: Distributed cache consistency management
- **Notification Cleanup Queue**: Related notification and alert removal

## 보안 고려사항 (Security Considerations)

### 인증 및 인가
- **Multi-factor Authentication**: JWT validation with comprehensive partner company membership verification
- **Granular Authorization**: Role-based access control with document owner validation
- **Document Sensitivity**: Additional security measures for risk frequency assessment data
- **Activity Auditing**: Real-time monitoring and logging of all deletion attempts and outcomes

### 데이터 보호
- **Complete Audit Trail**: Comprehensive user activity logging with detailed reasoning capture
- **Soft Deletion Strategy**: Document preservation for regulatory compliance and recovery needs
- **Secure File Management**: Verified S3 deletion with confirmation and complete audit trail
- **Privacy Compliance**: Risk frequency data handled according to data protection regulations
- **Access Pattern Analysis**: Monitoring for unusual deletion patterns or potential security threats

### 비즈니스 연속성
- **Emergency State Integration**: Comprehensive restrictions during emergency operations
- **Data Recovery Planning**: Soft deletion enables document restoration within policy timeframes
- **Regulatory Compliance**: Deletion processes meet construction industry and safety standards
- **Backup Coordination**: Integration with backup systems for comprehensive data protection
- **Business Impact Assessment**: Evaluation of deletion impact on ongoing risk assessments

## 성능 고려사항 (Performance Considerations)

### 최적화 전략
- **Efficient Transaction Design**: Optimized MongoDB and MySQL transactions with minimal lock duration
- **Batch Processing**: S3 cleanup operations batched for improved throughput and reduced latency
- **Asynchronous Operations**: Background cleanup processes prevent user-facing delays
- **Selective Cache Management**: Targeted cache invalidation minimizes performance impact
- **Resource Optimization**: Memory and CPU usage optimization during large document deletions

### 모니터링 및 성능 메트릭
- **Deletion Performance Tracking**: Comprehensive monitoring of completion times and throughput
- **Error Rate Analysis**: Statistical analysis of failure patterns with proactive alerting
- **Resource Usage Monitoring**: Real-time tracking of S3, MongoDB, and system resource consumption
- **User Experience Metrics**: Response time analysis and success rate optimization
- **Scalability Metrics**: Performance under varying load conditions and concurrent deletions

## 사용 예시 (Usage Examples)

### cURL
```bash
# Delete occasional risk frequency assessment
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-frequency/61f8c9d4e1b2c3d4e5f6a7b8' \
  -H 'Authorization: Bearer {JWT_TOKEN}' \
  -H 'Content-Type: application/json'

# Delete with detailed reason and cascade disabled
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-frequency/61f8c9d4e1b2c3d4e5f6a7b8?cascade=false&reason=Frequency%20calculation%20methodology%20updated' \
  -H 'Authorization: Bearer {JWT_TOKEN}'
```

### JavaScript/TypeScript
```typescript
// Delete occasional risk frequency assessment with comprehensive error handling
async function deleteOccasionalRiskFrequencyAssessment(
  partnerCompanyUUID: string, 
  riskAssessmentId: string,
  options?: { cascade?: boolean; reason?: string }
): Promise<{success: boolean; message?: string}> {
  try {
    const queryParams = new URLSearchParams();
    if (options?.cascade !== undefined) queryParams.set('cascade', options.cascade.toString());
    if (options?.reason) queryParams.set('reason', options.reason);
    
    const response = await fetch(
      `${API_BASE_URL}/v1/documents/partner-companies/${partnerCompanyUUID}/occasional-risk-assessments/risk-frequency/${riskAssessmentId}?${queryParams}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.status === 204) {
      console.log('Occasional risk frequency assessment deleted successfully');
      return { 
        success: true, 
        message: 'Assessment and related frequency data removed' 
      };
    } else if (response.status === 409) {
      throw new Error('Cannot delete confirmed or submitted assessment');
    } else if (response.status === 422) {
      throw new Error('Business rules prevent deletion - check document status');
    } else {
      const errorData = await response.json();
      throw new Error(`Deletion failed: ${errorData.message}`);
    }
  } catch (error) {
    console.error('Risk frequency assessment deletion error:', error);
    throw error;
  }
}

// Usage with comprehensive error handling
try {
  const result = await deleteOccasionalRiskFrequencyAssessment(
    '123e4567-e89b-12d3-a456-426614174000',
    '61f8c9d4e1b2c3d4e5f6a7b8',
    { 
      cascade: true, 
      reason: 'Risk frequency methodology updated based on new regulations' 
    }
  );
  console.log('Assessment deletion completed:', result.message);
} catch (error) {
  console.error('Failed to delete risk frequency assessment:', error.message);
  // Handle specific error cases
  if (error.message.includes('confirmed')) {
    console.log('Please unconfirm the assessment before deletion');
  } else if (error.message.includes('Business rules')) {
    console.log('Check document workflow status and try again');
  }
}
```

## 관련 문서
- [Partner Company Occasional Risk Frequency Assessment Creation API] - Document creation process
- [Risk Frequency Calculation Methods API] - Frequency calculation and methodology
- [Partner Company Document Workflow API] - Assessment approval and confirmation processes
- [File Management and S3 Operations API] - File handling, storage, and cleanup operations
- [Document Audit and Compliance API] - Comprehensive audit trail and compliance tracking
- [Emergency State Management API] - Emergency mode restrictions and handling

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review  
**문서 유형**: DELETE Endpoint - Partner Company Occasional Risk Frequency Assessment  
**비즈니스 영향도**: High (Critical for construction risk management and regulatory compliance)