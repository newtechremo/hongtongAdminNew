# DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}

## 개요 (Overview)
- **설명**: Partner company risk assessment meeting record document deletion with comprehensive cleanup
- **도메인**: Document Management - Partner Company
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Partner company membership)
- **권한 레벨**: Partner company admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and meeting record cleanup

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsPartnerCompaniesController`
- **Service**: `DocumentsPartnerCompaniesService`
- **Method**: `deletePartnerCompanyRiskAssessmentMeetingRecord()`
- **Route**: `DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}`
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
| riskAssessmentRecordMeetingDocumentId | string (ObjectId) | Yes | Risk assessment meeting record document ID |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related meeting notes, files, and attendee records |
| reason | string | No | - | Deletion reason for audit compliance |

### 응답 (Response)

#### Success Response (204 No Content)
```typescript
// Successful deletion - no content returned
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | Invalid partner company UUID or document ID format |
| 401 | UnauthorizedException | Invalid or expired JWT token |
| 403 | ForbiddenException | Insufficient permissions for meeting record deletion |
| 404 | NotFoundException | Risk assessment meeting record document not found |
| 409 | ConflictException | Document is finalized, archived, or referenced by compliance |
| 422 | UnprocessableEntityException | Business rules prevent deletion at this time |
| 500 | InternalServerError | Server error during deletion transaction |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. **Authentication & Authorization Check**
   - JWT token validation and user identification
   - Partner company membership verification
   - Meeting record document deletion permission validation
2. **Document Existence & Status Validation**
   - Verify risk assessment meeting record exists in MongoDB
   - Confirm document belongs to specified partner company
   - Check document is not in finalized or archived state
3. **Business Rule & Dependency Check**
   - Validate system emergency state allows modifications
   - Check for compliance references and regulatory requirements
   - Verify timing constraints and meeting workflow status
4. **Meeting Record Data Analysis**
   - Identify related meeting notes and action items
   - Map associated meeting files and attachments
   - Inventory attendee records and participation data
   - Plan cleanup of meeting-specific data structures
5. **Comprehensive Deletion Transaction**
   - Begin MongoDB session with full transaction support
   - Update document status to deleted (soft delete approach)
   - Remove or mark related meeting notes as deleted
   - Clean up meeting files and visual documentation
   - Remove attendee records and participation data
   - Remove file references and attachment metadata
   - Schedule S3 file cleanup operations
   - Update partner company meeting statistics
   - Commit transaction with complete rollback capability
6. **Post-Deletion Processing**
   - Create detailed audit trail with meeting context
   - Invalidate relevant meeting record cache entries
   - Trigger background recalculation of compliance metrics

### 주요 비즈니스 규칙
- **Permission Requirements**: Partner company admin role or meeting record creator permissions
- **Status Restrictions**: Finalized, archived, or compliance-referenced documents cannot be deleted
- **Meeting Data Cleanup**: All related notes, files, and attendee records removed comprehensively
- **Compliance Impact**: Compliance-referenced meeting records prevent deletion until clearance
- **File Management**: Complete S3 file cleanup including meeting images and generated reports
- **Audit Requirements**: Full deletion audit trail with meeting context and business reasoning
- **Emergency State Handling**: Emergency mode prevents any meeting record modification operations
- **Regulatory Compliance**: Soft deletion ensures meeting record recovery capability within regulatory policies

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// Soft deletion of risk assessment meeting record document
db.risk_assessment_meeting_record_documents.updateOne(
  {
    _id: ObjectId(riskAssessmentRecordMeetingDocumentId), 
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

// Mark related meeting notes as deleted
db.risk_assessment_meeting_record_documents.updateOne(
  {_id: ObjectId(riskAssessmentRecordMeetingDocumentId)},
  {
    $set: {
      "meetingNotes.$[].deleted": true,
      "meetingNotes.$[].deletedAt": new Date(),
      "meetingNotes.$[].deletedBy": userId
    }
  }
);

// Clean up attendee records and participation data
db.risk_assessment_meeting_record_documents.updateOne(
  {_id: ObjectId(riskAssessmentRecordMeetingDocumentId)},
  {
    $set: {
      "attendees.$[].deleted": true,
      "attendees.$[].deletedAt": new Date(),
      "participationRecords.$[].deleted": true
    }
  }
);

// Remove action items and follow-up tasks
db.risk_assessment_meeting_record_documents.updateOne(
  {_id: ObjectId(riskAssessmentRecordMeetingDocumentId)},
  {
    $set: {
      "actionItems.$[].deleted": true,
      "actionItems.$[].deletedAt": new Date(),
      "followUpTasks.$[].deleted": true
    }
  }
);

// Clean up file references and metadata
db.document_files.deleteMany({
  documentId: riskAssessmentRecordMeetingDocumentId,
  documentType: 'risk_assessment_meeting_record',
  partnerCompanyUUID: partnerCompanyUUID
});

// Update partner company meeting statistics
db.partner_company_aggregations.updateOne(
  {partnerCompanyUUID: partnerCompanyUUID},
  {
    $inc: {
      "documentCounts.riskAssessmentMeetingRecords": -1,
      "documentCounts.totalDocuments": -1,
      "meetingMetrics.totalMeetings": -1
    },
    $set: {
      "lastUpdated": new Date()
    }
  }
);
```

#### 영향받는 컬렉션
- `risk_assessment_meeting_record_documents`: Main meeting record document (UPDATE)
- `document_files`: File attachments and meeting materials (DELETE)
- `partner_company_aggregations`: Meeting and compliance statistics (UPDATE)
- `audit_logs`: Comprehensive meeting deletion audit trail (INSERT)
- `meeting_history`: Meeting context and historical records (UPDATE)
- `compliance_tracking`: Regulatory compliance references (UPDATE)

### MySQL Operations
```sql
-- Update partner company meeting statistics
UPDATE partner_company_stats SET 
  risk_assessment_meeting_records_count = risk_assessment_meeting_records_count - 1,
  total_documents_count = total_documents_count - 1,
  compliance_documents_count = compliance_documents_count - 1,
  total_meetings_count = total_meetings_count - 1,
  last_meeting_deleted_at = NOW(),
  updated_at = NOW()
WHERE partner_company_uuid = @partner_company_uuid;

-- Clean up meeting approval workflows
UPDATE document_approvals SET 
  deleted_at = NOW(),
  status = 'cancelled_by_deletion',
  updated_at = NOW()
WHERE document_id = @document_id
  AND document_type = 'risk_assessment_meeting_record';

-- Update compliance tracking references
UPDATE compliance_tracking SET
  status = 'obsolete',
  obsolete_reason = 'meeting_record_deleted',
  updated_at = NOW()
WHERE document_id = @document_id
  AND document_type = 'risk_assessment_meeting_record';

-- Clean up meeting notifications
UPDATE meeting_notifications SET
  status = 'obsolete',
  updated_at = NOW()
WHERE meeting_document_id = @document_id;
```

### 트랜잭션 범위
```javascript
// Comprehensive meeting record deletion transaction management
const session = client.startSession();
const queryRunner = dataSource.createQueryRunner();

try {
  await session.withTransaction(async () => {
    await queryRunner.startTransaction();
    
    // MongoDB meeting record document operations
    // MySQL statistics and compliance updates
    // S3 file cleanup scheduling
    // Audit trail creation with meeting context
    // Compliance metrics recalculation
    // Meeting notification cleanup
    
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
- `RiskAssessmentMeetingRecordService`: Specialized service for meeting record management
- `FileService`: S3 file management with secure deletion capabilities  
- `AuditService`: Comprehensive audit trail and compliance logging
- `PartnerCompanyService`: Permission validation and membership verification
- `CacheService`: Distributed cache management and invalidation
- `ComplianceTrackingService`: Compliance metrics and regulatory tracking
- `MeetingManagementService`: Meeting workflow and attendee management
- `NotificationService`: Cleanup of meeting-related notifications

### 외부 서비스
- **MongoDB**: Primary document storage with transaction support
- **AWS S3**: Secure file storage with confirmed deletion capabilities
- **Redis**: High-performance caching and session management
- **MySQL**: Relational data management and statistics tracking
- **FCM (Firebase Cloud Messaging)**: Meeting notification cleanup

### Queue/Event Processing
- **File Cleanup Queue**: Background S3 file deletion with confirmation
- **Meeting Statistics Queue**: Partner company meeting metrics recalculation
- **Audit Event Queue**: Meeting compliance and audit trail processing
- **Cache Invalidation Queue**: Distributed cache consistency management
- **Compliance Update Queue**: Regulatory compliance status updates
- **Meeting Notification Queue**: Meeting-related notification and alert cleanup

## 보안 고려사항 (Security Considerations)

### 인증 및 인가
- **Multi-factor Authentication**: JWT validation with comprehensive partner company membership verification
- **Granular Authorization**: Role-based access control with meeting record document owner validation
- **Document Sensitivity**: Additional security measures for compliance-critical meeting record data
- **Activity Auditing**: Real-time monitoring and logging of all meeting record deletion attempts and outcomes

### 데이터 보호
- **Complete Audit Trail**: Comprehensive user activity logging with meeting context and regulatory implications
- **Soft Deletion Strategy**: Document preservation for compliance continuity and recovery needs
- **Secure File Management**: Verified S3 deletion with confirmation and complete audit trail
- **Compliance Data Privacy**: Meeting record and compliance data handled according to regulatory requirements
- **Access Pattern Analysis**: Monitoring for unusual meeting record deletion patterns or potential compliance violations

### 비즈니스 연속성
- **Emergency State Integration**: Comprehensive restrictions during emergency operations
- **Compliance Record Recovery**: Soft deletion enables meeting record restoration within regulatory policy timeframes
- **Regulatory Compliance**: Deletion processes meet construction industry and safety compliance standards
- **Backup Coordination**: Integration with backup systems for comprehensive compliance data protection
- **Regulatory Impact Assessment**: Evaluation of deletion impact on ongoing compliance requirements

## 성능 고려사항 (Performance Considerations)

### 최적화 전략
- **Efficient Transaction Design**: Optimized MongoDB and MySQL transactions with minimal lock duration
- **Batch Processing**: S3 cleanup operations batched for improved throughput and reduced latency
- **Asynchronous Operations**: Background cleanup processes prevent user-facing delays
- **Selective Cache Management**: Targeted cache invalidation minimizes performance impact on meeting operations
- **Resource Optimization**: Memory and CPU usage optimization during large meeting record deletions

### 모니터링 및 성능 메트릭
- **Meeting Record Deletion Performance**: Comprehensive monitoring of meeting-specific deletion completion times
- **Error Rate Analysis**: Statistical analysis of meeting record deletion failure patterns with proactive alerting
- **Resource Usage Monitoring**: Real-time tracking of S3, MongoDB, and system resource consumption
- **User Experience Metrics**: Meeting workflow response time analysis and success rate optimization
- **Compliance Metrics**: Performance impact on compliance reporting and regulatory tracking

## 사용 예시 (Usage Examples)

### cURL
```bash
# Delete risk assessment meeting record document
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/risk-assessment-meeting-record-documents/61f8c9d4e1b2c3d4e5f6a7b8' \
  -H 'Authorization: Bearer {JWT_TOKEN}' \
  -H 'Content-Type: application/json'

# Delete with detailed reason and cascade enabled
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/risk-assessment-meeting-record-documents/61f8c9d4e1b2c3d4e5f6a7b8?cascade=true&reason=Meeting%20record%20superseded%20by%20updated%20assessment' \
  -H 'Authorization: Bearer {JWT_TOKEN}'
```

### JavaScript/TypeScript
```typescript
// Delete risk assessment meeting record with comprehensive error handling
async function deleteRiskAssessmentMeetingRecord(
  partnerCompanyUUID: string, 
  riskAssessmentRecordMeetingDocumentId: string,
  options?: { cascade?: boolean; reason?: string }
): Promise<{success: boolean; message?: string}> {
  try {
    const queryParams = new URLSearchParams();
    if (options?.cascade !== undefined) queryParams.set('cascade', options.cascade.toString());
    if (options?.reason) queryParams.set('reason', options.reason);
    
    const response = await fetch(
      `${API_BASE_URL}/v1/documents/partner-companies/${partnerCompanyUUID}/risk-assessment-meeting-record-documents/${riskAssessmentRecordMeetingDocumentId}?${queryParams}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.status === 204) {
      console.log('Risk assessment meeting record deleted successfully');
      return { 
        success: true, 
        message: 'Meeting record and related data removed' 
      };
    } else if (response.status === 409) {
      throw new Error('Cannot delete finalized or compliance-referenced meeting record');
    } else if (response.status === 422) {
      throw new Error('Business rules prevent meeting record deletion - check compliance status');
    } else {
      const errorData = await response.json();
      throw new Error(`Meeting record deletion failed: ${errorData.message}`);
    }
  } catch (error) {
    console.error('Meeting record deletion error:', error);
    throw error;
  }
}

// Usage with comprehensive error handling
try {
  const result = await deleteRiskAssessmentMeetingRecord(
    '123e4567-e89b-12d3-a456-426614174000',
    '61f8c9d4e1b2c3d4e5f6a7b8',
    { 
      cascade: true, 
      reason: 'Meeting record updated to reflect new risk assessment findings' 
    }
  );
  console.log('Meeting record deletion completed:', result.message);
} catch (error) {
  console.error('Failed to delete meeting record:', error.message);
  // Handle specific error cases
  if (error.message.includes('finalized')) {
    console.log('Please unfinalize the meeting record before deletion');
  } else if (error.message.includes('compliance')) {
    console.log('Check compliance references and regulatory requirements');
  }
}
```

## 관련 문서
- [Partner Company Risk Assessment Meeting Record Creation API] - Meeting record creation process
- [Meeting Management and Workflow API] - Meeting workflow and attendee management
- [Compliance Tracking and Regulatory API] - Compliance metrics and regulatory monitoring
- [File Management and S3 Operations API] - File handling, storage, and cleanup operations
- [Document Audit and Compliance API] - Comprehensive audit trail and compliance tracking
- [Emergency State Management API] - Emergency mode restrictions and compliance protocols

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review  
**문서 유형**: DELETE Endpoint - Partner Company Meeting Record Document  
**비즈니스 영향도**: High (Critical for compliance management and regulatory requirements)

---

# DELETE /v1/documents/contractors/{contractorUUID}/regular-risk-assessments/{riskAssessmentId}

## 개요 (Overview)
- **설명**: Contractor regular risk assessment document deletion with comprehensive cleanup
- **도메인**: Document Management - Contractor
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Contractor membership)
- **권한 레벨**: Contractor admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and file cleanup

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsContractorsController`
- **Service**: `DocumentsContractorsService`
- **Method**: `deleteContractorRegularRiskAssessment()`
- **Route**: `DELETE /v1/documents/contractors/{contractorUUID}/regular-risk-assessments/{riskAssessmentId}`
- **Guards**: 
  - `JWTUserGuard`
  - `RoleGuard` (contractor hierarchy)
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
| contractorUUID | string (UUID) | Yes | Contractor ID |
| riskAssessmentId | string (ObjectId) | Yes | Regular risk assessment document ID |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related review items, risk factors, and files |
| reason | string | No | - | Deletion reason for audit compliance |

### 응답 (Response)

#### Success Response (204 No Content)
```typescript
// Successful deletion - no content returned
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | Invalid contractor UUID or risk assessment ID format |
| 401 | UnauthorizedException | Invalid or expired JWT token |
| 403 | ForbiddenException | Insufficient permissions for contractor document deletion |
| 404 | NotFoundException | Regular risk assessment document not found |
| 409 | ConflictException | Document is confirmed, submitted, or actively referenced |
| 422 | UnprocessableEntityException | Business rules prevent deletion at this time |
| 500 | InternalServerError | Server error during deletion transaction |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. **Authentication & Authorization Check**
   - JWT token validation and user identification
   - Contractor membership verification
   - Risk assessment document deletion permission validation
2. **Document Existence & Status Validation**
   - Verify regular risk assessment document exists in MongoDB
   - Confirm document belongs to specified contractor
   - Check document is not in confirmed or submitted state
3. **Business Rule & Dependency Check**
   - Validate system emergency state allows modifications
   - Check for active project references and dependencies
   - Verify timing constraints and workflow status
4. **Risk Assessment Data Analysis**
   - Identify related review items and assessment findings
   - Map associated additional risk factors and mitigations
   - Inventory take action results and follow-up items
   - Plan cleanup of risk assessment-specific data structures
5. **Comprehensive Deletion Transaction**
   - Begin MongoDB session with full transaction support
   - Update document status to deleted (soft delete approach)
   - Remove or mark related review items as deleted
   - Clean up additional risk factors and mitigation plans
   - Remove take action results and follow-up data
   - Remove file references and attachment metadata
   - Schedule S3 file cleanup operations
   - Update contractor risk assessment statistics
   - Commit transaction with complete rollback capability
6. **Post-Deletion Processing**
   - Create detailed audit trail with risk assessment context
   - Invalidate relevant risk assessment cache entries
   - Trigger background recalculation of safety metrics

### 주요 비즈니스 규칙
- **Permission Requirements**: Contractor admin role or risk assessment creator permissions
- **Status Restrictions**: Confirmed, submitted, or project-referenced documents cannot be deleted
- **Risk Data Cleanup**: All related review items, risk factors, and action results removed comprehensively
- **Project Impact**: Active project references prevent document deletion until clearance
- **File Management**: Complete S3 file cleanup including assessment images and generated reports
- **Audit Requirements**: Full deletion audit trail with risk assessment context and business reasoning
- **Emergency State Handling**: Emergency mode prevents any risk assessment modification operations
- **Safety Compliance**: Soft deletion ensures risk assessment recovery capability within safety policies

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// Soft deletion of regular risk assessment document
db.regular_risk_assessment_documents.updateOne(
  {
    _id: ObjectId(riskAssessmentId), 
    contractorUUID: contractorUUID,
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

// Mark related review items as deleted
db.regular_risk_assessment_documents.updateOne(
  {_id: ObjectId(riskAssessmentId)},
  {
    $set: {
      "reviewItems.$[].deleted": true,
      "reviewItems.$[].deletedAt": new Date(),
      "reviewItems.$[].deletedBy": userId
    }
  }
);

// Clean up additional risk factors
db.regular_risk_assessment_documents.updateOne(
  {_id: ObjectId(riskAssessmentId)},
  {
    $set: {
      "additionalRiskFactors.$[].deleted": true,
      "additionalRiskFactors.$[].deletedAt": new Date(),
      "riskMitigationPlans.$[].deleted": true
    }
  }
);

// Remove take action results and follow-up items
db.regular_risk_assessment_documents.updateOne(
  {_id: ObjectId(riskAssessmentId)},
  {
    $set: {
      "takeActionResults.$[].deleted": true,
      "takeActionResults.$[].deletedAt": new Date(),
      "followUpActions.$[].deleted": true
    }
  }
);

// Clean up file references and metadata
db.document_files.deleteMany({
  documentId: riskAssessmentId,
  documentType: 'regular_risk_assessment',
  contractorUUID: contractorUUID
});

// Update contractor risk assessment statistics
db.contractor_aggregations.updateOne(
  {contractorUUID: contractorUUID},
  {
    $inc: {
      "documentCounts.regularRiskAssessments": -1,
      "documentCounts.totalDocuments": -1,
      "safetyMetrics.riskAssessmentsCount": -1
    },
    $set: {
      "lastUpdated": new Date()
    }
  }
);
```

#### 영향받는 컬렉션
- `regular_risk_assessment_documents`: Main risk assessment document (UPDATE)
- `document_files`: File attachments and assessment materials (DELETE)
- `contractor_aggregations`: Risk assessment and safety statistics (UPDATE)
- `audit_logs`: Comprehensive risk assessment deletion audit trail (INSERT)
- `risk_assessment_history`: Risk assessment context and historical records (UPDATE)
- `project_safety_tracking`: Project safety references and compliance (UPDATE)

### MySQL Operations
```sql
-- Update contractor risk assessment statistics
UPDATE contractor_stats SET 
  regular_risk_assessments_count = regular_risk_assessments_count - 1,
  total_documents_count = total_documents_count - 1,
  safety_documents_count = safety_documents_count - 1,
  total_risk_assessments_count = total_risk_assessments_count - 1,
  last_assessment_deleted_at = NOW(),
  updated_at = NOW()
WHERE contractor_uuid = @contractor_uuid;

-- Clean up risk assessment approval workflows
UPDATE document_approvals SET 
  deleted_at = NOW(),
  status = 'cancelled_by_deletion',
  updated_at = NOW()
WHERE document_id = @risk_assessment_id
  AND document_type = 'regular_risk_assessment';

-- Update project safety tracking
UPDATE project_safety_tracking SET
  status = 'obsolete',
  obsolete_reason = 'risk_assessment_deleted',
  updated_at = NOW()
WHERE document_id = @risk_assessment_id
  AND document_type = 'regular_risk_assessment';

-- Clean up safety compliance references
UPDATE safety_compliance_tracking SET
  status = 'obsolete',
  obsolete_reason = 'document_deleted',
  updated_at = NOW()
WHERE document_id = @risk_assessment_id
  AND contractor_uuid = @contractor_uuid;
```

### 트랜잭션 범위
```javascript
// Comprehensive risk assessment deletion transaction management
const session = client.startSession();
const queryRunner = dataSource.createQueryRunner();

try {
  await session.withTransaction(async () => {
    await queryRunner.startTransaction();
    
    // MongoDB risk assessment document operations
    // MySQL statistics and compliance updates
    // S3 file cleanup scheduling
    // Audit trail creation with risk assessment context
    // Safety metrics recalculation
    // Project safety tracking updates
    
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
- `RegularRiskAssessmentService`: Specialized service for risk assessment management
- `FileService`: S3 file management with secure deletion capabilities  
- `AuditService`: Comprehensive audit trail and compliance logging
- `ContractorService`: Permission validation and membership verification
- `CacheService`: Distributed cache management and invalidation
- `ProjectSafetyTrackingService`: Project safety metrics and compliance tracking
- `SafetyComplianceService`: Safety compliance monitoring and reporting
- `NotificationService`: Cleanup of risk assessment-related notifications

### 외부 서비스
- **MongoDB**: Primary document storage with transaction support
- **AWS S3**: Secure file storage with confirmed deletion capabilities
- **Redis**: High-performance caching and session management
- **MySQL**: Relational data management and statistics tracking
- **FCM (Firebase Cloud Messaging)**: Risk assessment notification cleanup

### Queue/Event Processing
- **File Cleanup Queue**: Background S3 file deletion with confirmation
- **Risk Assessment Statistics Queue**: Contractor safety metrics recalculation
- **Audit Event Queue**: Risk assessment compliance and audit trail processing
- **Cache Invalidation Queue**: Distributed cache consistency management
- **Safety Compliance Queue**: Safety compliance status updates and tracking
- **Project Safety Notification Queue**: Project safety-related notification cleanup

## 보안 고려사항 (Security Considerations)

### 인증 및 인가
- **Multi-factor Authentication**: JWT validation with comprehensive contractor membership verification
- **Granular Authorization**: Role-based access control with risk assessment document owner validation
- **Document Sensitivity**: Additional security measures for safety-critical risk assessment data
- **Activity Auditing**: Real-time monitoring and logging of all risk assessment deletion attempts and outcomes

### 데이터 보호
- **Complete Audit Trail**: Comprehensive user activity logging with risk assessment context and safety implications
- **Soft Deletion Strategy**: Document preservation for safety compliance continuity and recovery needs
- **Secure File Management**: Verified S3 deletion with confirmation and complete audit trail
- **Safety Data Privacy**: Risk assessment and safety data handled according to occupational safety regulations
- **Access Pattern Analysis**: Monitoring for unusual risk assessment deletion patterns or potential safety violations

### 비즈니스 연속성
- **Emergency State Integration**: Comprehensive restrictions during emergency operations
- **Safety Record Recovery**: Soft deletion enables risk assessment restoration within safety policy timeframes
- **Regulatory Compliance**: Deletion processes meet construction industry and occupational safety standards
- **Backup Coordination**: Integration with backup systems for comprehensive safety data protection
- **Safety Impact Assessment**: Evaluation of deletion impact on ongoing project safety requirements

## 성능 고려사항 (Performance Considerations)

### 최적화 전략
- **Efficient Transaction Design**: Optimized MongoDB and MySQL transactions with minimal lock duration
- **Batch Processing**: S3 cleanup operations batched for improved throughput and reduced latency
- **Asynchronous Operations**: Background cleanup processes prevent user-facing delays
- **Selective Cache Management**: Targeted cache invalidation minimizes performance impact on risk assessment operations
- **Resource Optimization**: Memory and CPU usage optimization during large risk assessment deletions

### 모니터링 및 성능 메트릭
- **Risk Assessment Deletion Performance**: Comprehensive monitoring of assessment-specific deletion completion times
- **Error Rate Analysis**: Statistical analysis of risk assessment deletion failure patterns with proactive alerting
- **Resource Usage Monitoring**: Real-time tracking of S3, MongoDB, and system resource consumption
- **User Experience Metrics**: Risk assessment workflow response time analysis and success rate optimization
- **Safety Compliance Metrics**: Performance impact on safety reporting and compliance tracking

## 사용 예시 (Usage Examples)

### cURL
```bash
# Delete contractor regular risk assessment
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments/61f8c9d4e1b2c3d4e5f6a7b8' \
  -H 'Authorization: Bearer {JWT_TOKEN}' \
  -H 'Content-Type: application/json'

# Delete with detailed reason and cascade enabled
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments/61f8c9d4e1b2c3d4e5f6a7b8?cascade=true&reason=Risk%20assessment%20superseded%20by%20updated%20safety%20protocols' \
  -H 'Authorization: Bearer {JWT_TOKEN}'
```

### JavaScript/TypeScript
```typescript
// Delete contractor regular risk assessment with comprehensive error handling
async function deleteContractorRegularRiskAssessment(
  contractorUUID: string, 
  riskAssessmentId: string,
  options?: { cascade?: boolean; reason?: string }
): Promise<{success: boolean; message?: string}> {
  try {
    const queryParams = new URLSearchParams();
    if (options?.cascade !== undefined) queryParams.set('cascade', options.cascade.toString());
    if (options?.reason) queryParams.set('reason', options.reason);
    
    const response = await fetch(
      `${API_BASE_URL}/v1/documents/contractors/${contractorUUID}/regular-risk-assessments/${riskAssessmentId}?${queryParams}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.status === 204) {
      console.log('Contractor regular risk assessment deleted successfully');
      return { 
        success: true, 
        message: 'Risk assessment and related safety data removed' 
      };
    } else if (response.status === 409) {
      throw new Error('Cannot delete confirmed or project-referenced risk assessment');
    } else if (response.status === 422) {
      throw new Error('Business rules prevent risk assessment deletion - check project status');
    } else {
      const errorData = await response.json();
      throw new Error(`Risk assessment deletion failed: ${errorData.message}`);
    }
  } catch (error) {
    console.error('Risk assessment deletion error:', error);
    throw error;
  }
}

// Usage with comprehensive error handling
try {
  const result = await deleteContractorRegularRiskAssessment(
    '123e4567-e89b-12d3-a456-426614174000',
    '61f8c9d4e1b2c3d4e5f6a7b8',
    { 
      cascade: true, 
      reason: 'Risk assessment updated to comply with new safety regulations' 
    }
  );
  console.log('Risk assessment deletion completed:', result.message);
} catch (error) {
  console.error('Failed to delete risk assessment:', error.message);
  // Handle specific error cases
  if (error.message.includes('confirmed')) {
    console.log('Please unconfirm the risk assessment before deletion');
  } else if (error.message.includes('project-referenced')) {
    console.log('Check project references and remove dependencies first');
  }
}
```

## 관련 문서
- [Contractor Regular Risk Assessment Creation API] - Risk assessment creation process
- [Risk Assessment Management and Workflow API] - Assessment workflow and approval processes
- [Project Safety Tracking API] - Project safety metrics and compliance monitoring
- [File Management and S3 Operations API] - File handling, storage, and cleanup operations
- [Document Audit and Compliance API] - Comprehensive audit trail and compliance tracking
- [Emergency State Management API] - Emergency mode restrictions and safety protocols

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review  
**문서 유형**: DELETE Endpoint - Contractor Regular Risk Assessment  
**비즈니스 영향도**: High (Critical for contractor safety management and regulatory compliance)