# DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}

## 개요 (Overview)
- **설명**: Partner company TBM (Toolbox Meeting) assessment document deletion with comprehensive cleanup
- **도메인**: Document Management - Partner Company
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Partner company membership)
- **권한 레벨**: Partner company admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and file cleanup

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsPartnerCompaniesController`
- **Service**: `DocumentsPartnerCompaniesService`
- **Method**: `deletePartnerCompanyTBMAssessment()`
- **Route**: `DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}`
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
| documentId | string (ObjectId) | Yes | TBM assessment document ID |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related TBM notes, images, and accident records |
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
| 403 | ForbiddenException | Insufficient permissions for TBM document deletion |
| 404 | NotFoundException | TBM assessment document not found |
| 409 | ConflictException | Document is confirmed, submitted, or actively being used |
| 422 | UnprocessableEntityException | Business rules prevent deletion at this time |
| 500 | InternalServerError | Server error during deletion transaction |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. **Authentication & Authorization Check**
   - JWT token validation and user identification
   - Partner company membership verification
   - TBM document deletion permission validation
2. **Document Existence & Status Validation**
   - Verify TBM assessment document exists in MongoDB
   - Confirm document belongs to specified partner company
   - Check document is not in finalized or confirmed state
3. **Business Rule & Dependency Check**
   - Validate system emergency state allows modifications
   - Check for active TBM meeting references
   - Verify timing constraints and workflow status
4. **TBM Data Analysis**
   - Identify related TBM notes and observations
   - Map associated TBM images and attachments
   - Inventory accident records and safety incidents
   - Plan cleanup of TBM-specific data structures
5. **Comprehensive Deletion Transaction**
   - Begin MongoDB session with full transaction support
   - Update document status to deleted (soft delete approach)
   - Remove or mark related TBM notes as deleted
   - Clean up TBM images and visual documentation
   - Remove accident records and safety incident data
   - Remove file references and attachment metadata
   - Schedule S3 file cleanup operations
   - Update partner company TBM statistics
   - Commit transaction with complete rollback capability
6. **Post-Deletion Processing**
   - Create detailed audit trail with meeting context
   - Invalidate relevant TBM cache entries
   - Trigger background recalculation of safety metrics

### 주요 비즈니스 규칙
- **Permission Requirements**: Partner company admin role or TBM document creator permissions
- **Status Restrictions**: Confirmed, finalized, submitted, or actively used documents cannot be deleted
- **TBM Data Cleanup**: All related notes, images, and accident records removed comprehensively
- **Meeting Impact**: Active TBM meetings prevent document deletion until completion
- **File Management**: Complete S3 file cleanup including images and generated TBM reports
- **Audit Requirements**: Full deletion audit trail with TBM meeting context and business reasoning
- **Emergency State Handling**: Emergency mode prevents any TBM document modification operations
- **Safety Compliance**: Soft deletion ensures safety record recovery capability within retention policies

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// Soft deletion of TBM assessment document
db.tbm_documents.updateOne(
  {
    _id: ObjectId(documentId), 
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

// Mark related TBM notes as deleted
db.tbm_documents.updateOne(
  {_id: ObjectId(documentId)},
  {
    $set: {
      "notes.$[].deleted": true,
      "notes.$[].deletedAt": new Date(),
      "notes.$[].deletedBy": userId
    }
  }
);

// Clean up TBM images and visual documentation
db.tbm_documents.updateOne(
  {_id: ObjectId(documentId)},
  {
    $set: {
      "images.$[].deleted": true,
      "images.$[].deletedAt": new Date()
    }
  }
);

// Remove accident records and safety incidents
db.tbm_documents.updateOne(
  {_id: ObjectId(documentId)},
  {
    $set: {
      "aChaAccidents.$[].deleted": true,
      "aChaAccidents.$[].deletedAt": new Date()
    }
  }
);

// Clean up file references and metadata
db.document_files.deleteMany({
  documentId: documentId,
  documentType: 'tbm_assessment',
  partnerCompanyUUID: partnerCompanyUUID
});

// Update partner company TBM statistics
db.partner_company_aggregations.updateOne(
  {partnerCompanyUUID: partnerCompanyUUID},
  {
    $inc: {
      "documentCounts.tbmAssessments": -1,
      "documentCounts.totalDocuments": -1,
      "safetyMetrics.tbmMeetingsCount": -1
    },
    $set: {
      "lastUpdated": new Date()
    }
  }
);
```

#### 영향받는 컬렉션
- `tbm_documents`: Main TBM assessment document (UPDATE)
- `document_files`: File attachments and TBM images (DELETE)
- `partner_company_aggregations`: TBM and safety statistics (UPDATE)
- `audit_logs`: Comprehensive TBM deletion audit trail (INSERT)
- `tbm_meeting_history`: TBM meeting context and history (UPDATE)

### MySQL Operations
```sql
-- Update partner company TBM statistics
UPDATE partner_company_stats SET 
  tbm_assessments_count = tbm_assessments_count - 1,
  total_documents_count = total_documents_count - 1,
  safety_documents_count = safety_documents_count - 1,
  last_tbm_deleted_at = NOW(),
  updated_at = NOW()
WHERE partner_company_uuid = @partner_company_uuid;

-- Clean up TBM meeting workflows
UPDATE document_approvals SET 
  deleted_at = NOW(),
  status = 'cancelled_by_deletion',
  updated_at = NOW()
WHERE document_id = @document_id
  AND document_type = 'tbm_assessment';

-- Update safety compliance tracking
UPDATE safety_compliance_tracking SET
  status = 'obsolete',
  obsolete_reason = 'document_deleted',
  updated_at = NOW()
WHERE document_id = @document_id
  AND document_type = 'tbm_assessment';
```

### 트랜잭션 범위
```javascript
// Comprehensive TBM deletion transaction management
const session = client.startSession();
const queryRunner = dataSource.createQueryRunner();

try {
  await session.withTransaction(async () => {
    await queryRunner.startTransaction();
    
    // MongoDB TBM document operations
    // MySQL statistics and compliance updates
    // S3 file cleanup scheduling
    // Audit trail creation with TBM context
    // Safety metrics recalculation
    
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
- `TBMAssessmentService`: Specialized service for TBM document management
- `FileService`: S3 file management with secure deletion capabilities  
- `AuditService`: Comprehensive audit trail and compliance logging
- `PartnerCompanyService`: Permission validation and membership verification
- `CacheService`: Distributed cache management and invalidation
- `SafetyComplianceService`: Safety metrics and compliance tracking
- `NotificationService`: Cleanup of TBM-related notifications

### 외부 서비스
- **MongoDB**: Primary document storage with transaction support
- **AWS S3**: Secure file storage with confirmed deletion capabilities
- **Redis**: High-performance caching and session management
- **MySQL**: Relational data management and statistics tracking
- **FCM (Firebase Cloud Messaging)**: TBM meeting notification cleanup

### Queue/Event Processing
- **File Cleanup Queue**: Background S3 file deletion with confirmation
- **TBM Statistics Queue**: Partner company safety metrics recalculation
- **Audit Event Queue**: TBM compliance and audit trail processing
- **Cache Invalidation Queue**: Distributed cache consistency management
- **Safety Notification Queue**: Safety-related notification and alert cleanup

## 보안 고려사항 (Security Considerations)

### 인증 및 인가
- **Multi-factor Authentication**: JWT validation with comprehensive partner company membership verification
- **Granular Authorization**: Role-based access control with TBM document owner validation
- **Document Sensitivity**: Additional security measures for safety-critical TBM assessment data
- **Activity Auditing**: Real-time monitoring and logging of all TBM deletion attempts and outcomes

### 데이터 보호
- **Complete Audit Trail**: Comprehensive user activity logging with TBM meeting context
- **Soft Deletion Strategy**: Document preservation for safety compliance and recovery needs
- **Secure File Management**: Verified S3 deletion with confirmation and complete audit trail
- **Safety Data Privacy**: TBM and safety data handled according to occupational safety regulations
- **Access Pattern Analysis**: Monitoring for unusual TBM deletion patterns or potential security threats

### 비즈니스 연속성
- **Emergency State Integration**: Comprehensive restrictions during emergency operations
- **Safety Record Recovery**: Soft deletion enables TBM document restoration within safety policy timeframes
- **Regulatory Compliance**: Deletion processes meet occupational safety and construction industry standards
- **Backup Coordination**: Integration with backup systems for comprehensive safety data protection
- **Safety Impact Assessment**: Evaluation of deletion impact on ongoing safety compliance

## 성능 고려사항 (Performance Considerations)

### 최적화 전략
- **Efficient Transaction Design**: Optimized MongoDB and MySQL transactions with minimal lock duration
- **Batch Processing**: S3 cleanup operations batched for improved throughput and reduced latency
- **Asynchronous Operations**: Background cleanup processes prevent user-facing delays
- **Selective Cache Management**: Targeted cache invalidation minimizes performance impact on TBM operations
- **Resource Optimization**: Memory and CPU usage optimization during large TBM document deletions

### 모니터링 및 성능 메트릭
- **TBM Deletion Performance**: Comprehensive monitoring of TBM-specific deletion completion times
- **Error Rate Analysis**: Statistical analysis of TBM deletion failure patterns with proactive alerting
- **Resource Usage Monitoring**: Real-time tracking of S3, MongoDB, and system resource consumption
- **User Experience Metrics**: TBM workflow response time analysis and success rate optimization
- **Safety Compliance Metrics**: Performance impact on safety reporting and compliance tracking

## 사용 예시 (Usage Examples)

### cURL
```bash
# Delete TBM assessment document
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/61f8c9d4e1b2c3d4e5f6a7b8' \
  -H 'Authorization: Bearer {JWT_TOKEN}' \
  -H 'Content-Type: application/json'

# Delete with detailed reason and cascade enabled
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/61f8c9d4e1b2c3d4e5f6a7b8?cascade=true&reason=TBM%20meeting%20cancelled%20due%20to%20weather%20conditions' \
  -H 'Authorization: Bearer {JWT_TOKEN}'
```

### JavaScript/TypeScript
```typescript
// Delete TBM assessment with comprehensive error handling
async function deleteTBMAssessment(
  partnerCompanyUUID: string, 
  documentId: string,
  options?: { cascade?: boolean; reason?: string }
): Promise<{success: boolean; message?: string}> {
  try {
    const queryParams = new URLSearchParams();
    if (options?.cascade !== undefined) queryParams.set('cascade', options.cascade.toString());
    if (options?.reason) queryParams.set('reason', options.reason);
    
    const response = await fetch(
      `${API_BASE_URL}/v1/documents/partner-companies/${partnerCompanyUUID}/tbm-assessments/${documentId}?${queryParams}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.status === 204) {
      console.log('TBM assessment document deleted successfully');
      return { 
        success: true, 
        message: 'TBM assessment and related safety data removed' 
      };
    } else if (response.status === 409) {
      throw new Error('Cannot delete active or confirmed TBM assessment');
    } else if (response.status === 422) {
      throw new Error('Business rules prevent TBM deletion - check meeting status');
    } else {
      const errorData = await response.json();
      throw new Error(`TBM deletion failed: ${errorData.message}`);
    }
  } catch (error) {
    console.error('TBM assessment deletion error:', error);
    throw error;
  }
}

// Usage with comprehensive error handling
try {
  const result = await deleteTBMAssessment(
    '123e4567-e89b-12d3-a456-426614174000',
    '61f8c9d4e1b2c3d4e5f6a7b8',
    { 
      cascade: true, 
      reason: 'TBM meeting rescheduled with updated safety protocols' 
    }
  );
  console.log('TBM assessment deletion completed:', result.message);
} catch (error) {
  console.error('Failed to delete TBM assessment:', error.message);
  // Handle specific error cases
  if (error.message.includes('active')) {
    console.log('Please complete or cancel the TBM meeting before deletion');
  } else if (error.message.includes('Business rules')) {
    console.log('Check TBM meeting status and workflow state');
  }
}
```

## 관련 문서
- [Partner Company TBM Assessment Creation API] - TBM document creation process
- [TBM Meeting Management API] - TBM meeting workflow and management
- [Safety Compliance Tracking API] - Safety metrics and compliance monitoring
- [File Management and S3 Operations API] - File handling, storage, and cleanup operations
- [Document Audit and Compliance API] - Comprehensive audit trail and compliance tracking
- [Emergency State Management API] - Emergency mode restrictions and safety protocols

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review  
**문서 유형**: DELETE Endpoint - Partner Company TBM Assessment  
**비즈니스 영향도**: High (Critical for safety management and regulatory compliance)

---

# DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/work-plan-documents/vehicle-operation/{documentId}

## 개요 (Overview)
- **설명**: Partner company work plan document for vehicle operation deletion with comprehensive cleanup
- **도메인**: Document Management - Partner Company
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Partner company membership)
- **권한 레벨**: Partner company admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and file cleanup

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsPartnerCompaniesController`
- **Service**: `DocumentsPartnerCompaniesService`
- **Method**: `deletePartnerCompanyWorkPlanForVehicleOperation()`
- **Route**: `DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/work-plan-documents/vehicle-operation/{documentId}`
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
| documentId | string (ObjectId) | Yes | Work plan document ID for vehicle operation |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related actors, safety checklists, and vehicle data |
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
| 403 | ForbiddenException | Insufficient permissions for work plan deletion |
| 404 | NotFoundException | Work plan document for vehicle operation not found |
| 409 | ConflictException | Document is confirmed, in use, or has active vehicle assignments |
| 422 | UnprocessableEntityException | Business rules prevent deletion at this time |
| 500 | InternalServerError | Server error during deletion transaction |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. **Authentication & Authorization Check**
   - JWT token validation and user identification
   - Partner company membership verification
   - Work plan document deletion permission validation
2. **Document Existence & Status Validation**
   - Verify work plan document exists in MongoDB
   - Confirm document belongs to specified partner company
   - Check document is not in approved or active state
3. **Business Rule & Dependency Check**
   - Validate system emergency state allows modifications
   - Check for active vehicle assignments and operations
   - Verify timing constraints and operational workflow status
4. **Work Plan Data Analysis**
   - Identify related work plan actors and personnel assignments
   - Map associated vehicle safety checklists and inspections
   - Inventory vehicle operation data and maintenance records
   - Plan cleanup of work plan-specific data structures
5. **Comprehensive Deletion Transaction**
   - Begin MongoDB session with full transaction support
   - Update document status to deleted (soft delete approach)
   - Remove or mark related work plan actors as deleted
   - Clean up vehicle safety checklists and inspection data
   - Remove vehicle operation records and maintenance data
   - Remove file references and attachment metadata
   - Schedule S3 file cleanup operations
   - Update partner company work plan statistics
   - Commit transaction with complete rollback capability
6. **Post-Deletion Processing**
   - Create detailed audit trail with work plan context
   - Invalidate relevant work plan cache entries
   - Trigger background recalculation of operational metrics

### 주요 비즈니스 규칙
- **Permission Requirements**: Partner company admin role or work plan document creator permissions
- **Status Restrictions**: Approved, active, or in-use documents cannot be deleted
- **Work Plan Data Cleanup**: All related actors, safety checklists, and vehicle data removed comprehensively
- **Vehicle Operation Impact**: Active vehicle operations prevent document deletion until completion
- **File Management**: Complete S3 file cleanup including vehicle images and generated work plan reports
- **Audit Requirements**: Full deletion audit trail with work plan context and business reasoning
- **Emergency State Handling**: Emergency mode prevents any work plan document modification operations
- **Operational Continuity**: Soft deletion ensures work plan recovery capability within operational policies

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// Soft deletion of work plan document for vehicle operation
db.work_plan_for_vehicle_operation_documents.updateOne(
  {
    _id: ObjectId(documentId), 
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

// Mark related work plan actors as deleted
db.work_plan_for_vehicle_operation_documents.updateOne(
  {_id: ObjectId(documentId)},
  {
    $set: {
      "actors.$[].deleted": true,
      "actors.$[].deletedAt": new Date(),
      "actors.$[].deletedBy": userId
    }
  }
);

// Clean up safety checklists and inspection data
db.work_plan_for_vehicle_operation_documents.updateOne(
  {_id: ObjectId(documentId)},
  {
    $set: {
      "safetyCheckLists.$[].deleted": true,
      "safetyCheckLists.$[].deletedAt": new Date(),
      "safetyCheckLists.$[].checkItems.$[].deleted": true
    }
  }
);

// Remove vehicle operation data
db.work_plan_for_vehicle_operation_documents.updateOne(
  {_id: ObjectId(documentId)},
  {
    $set: {
      "vehicleOperationData.deleted": true,
      "vehicleOperationData.deletedAt": new Date(),
      "maintenanceRecords.$[].deleted": true
    }
  }
);

// Clean up file references and metadata
db.document_files.deleteMany({
  documentId: documentId,
  documentType: 'work_plan_vehicle_operation',
  partnerCompanyUUID: partnerCompanyUUID
});

// Update partner company work plan statistics
db.partner_company_aggregations.updateOne(
  {partnerCompanyUUID: partnerCompanyUUID},
  {
    $inc: {
      "documentCounts.workPlanDocuments": -1,
      "documentCounts.vehicleOperationPlans": -1,
      "documentCounts.totalDocuments": -1,
      "operationalMetrics.activeWorkPlans": -1
    },
    $set: {
      "lastUpdated": new Date()
    }
  }
);
```

#### 영향받는 컬렉션
- `work_plan_for_vehicle_operation_documents`: Main work plan document (UPDATE)
- `document_files`: File attachments and vehicle images (DELETE)
- `partner_company_aggregations`: Work plan and operational statistics (UPDATE)
- `audit_logs`: Comprehensive work plan deletion audit trail (INSERT)
- `vehicle_operation_history`: Vehicle operation context and history (UPDATE)

### MySQL Operations
```sql
-- Update partner company work plan statistics
UPDATE partner_company_stats SET 
  work_plan_documents_count = work_plan_documents_count - 1,
  vehicle_operation_plans_count = vehicle_operation_plans_count - 1,
  total_documents_count = total_documents_count - 1,
  operational_documents_count = operational_documents_count - 1,
  last_work_plan_deleted_at = NOW(),
  updated_at = NOW()
WHERE partner_company_uuid = @partner_company_uuid;

-- Clean up work plan approval workflows
UPDATE document_approvals SET 
  deleted_at = NOW(),
  status = 'cancelled_by_deletion',
  updated_at = NOW()
WHERE document_id = @document_id
  AND document_type = 'work_plan_vehicle_operation';

-- Update vehicle assignment tracking
UPDATE vehicle_assignments SET
  status = 'obsolete',
  obsolete_reason = 'work_plan_deleted',
  updated_at = NOW()
WHERE work_plan_document_id = @document_id;

-- Update operational compliance tracking
UPDATE operational_compliance_tracking SET
  status = 'obsolete',
  obsolete_reason = 'document_deleted',
  updated_at = NOW()
WHERE document_id = @document_id
  AND document_type = 'work_plan_vehicle_operation';
```

### 트랜잭션 범위
```javascript
// Comprehensive work plan deletion transaction management
const session = client.startSession();
const queryRunner = dataSource.createQueryRunner();

try {
  await session.withTransaction(async () => {
    await queryRunner.startTransaction();
    
    // MongoDB work plan document operations
    // MySQL statistics and compliance updates
    // S3 file cleanup scheduling
    // Audit trail creation with work plan context
    // Operational metrics recalculation
    // Vehicle assignment cleanup
    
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
- `WorkPlanDocumentService`: Specialized service for work plan document management
- `FileService`: S3 file management with secure deletion capabilities  
- `AuditService`: Comprehensive audit trail and compliance logging
- `PartnerCompanyService`: Permission validation and membership verification
- `CacheService`: Distributed cache management and invalidation
- `VehicleOperationService`: Vehicle assignment and operation tracking
- `OperationalComplianceService`: Operational metrics and compliance tracking
- `NotificationService`: Cleanup of work plan-related notifications

### 외부 서비스
- **MongoDB**: Primary document storage with transaction support
- **AWS S3**: Secure file storage with confirmed deletion capabilities
- **Redis**: High-performance caching and session management
- **MySQL**: Relational data management and statistics tracking
- **FCM (Firebase Cloud Messaging)**: Work plan notification cleanup

### Queue/Event Processing
- **File Cleanup Queue**: Background S3 file deletion with confirmation
- **Work Plan Statistics Queue**: Partner company operational metrics recalculation
- **Audit Event Queue**: Work plan compliance and audit trail processing
- **Cache Invalidation Queue**: Distributed cache consistency management
- **Vehicle Assignment Queue**: Vehicle assignment and operational status updates
- **Operational Notification Queue**: Work plan-related notification and alert cleanup

## 보안 고려사항 (Security Considerations)

### 인증 및 인가
- **Multi-factor Authentication**: JWT validation with comprehensive partner company membership verification
- **Granular Authorization**: Role-based access control with work plan document owner validation
- **Document Sensitivity**: Additional security measures for operational work plan data
- **Activity Auditing**: Real-time monitoring and logging of all work plan deletion attempts and outcomes

### 데이터 보호
- **Complete Audit Trail**: Comprehensive user activity logging with work plan operational context
- **Soft Deletion Strategy**: Document preservation for operational continuity and recovery needs
- **Secure File Management**: Verified S3 deletion with confirmation and complete audit trail
- **Operational Data Privacy**: Work plan and vehicle data handled according to operational security regulations
- **Access Pattern Analysis**: Monitoring for unusual work plan deletion patterns or potential security threats

### 비즈니스 연속성
- **Emergency State Integration**: Comprehensive restrictions during emergency operations
- **Operational Record Recovery**: Soft deletion enables work plan document restoration within operational policy timeframes
- **Regulatory Compliance**: Deletion processes meet operational safety and vehicle management standards
- **Backup Coordination**: Integration with backup systems for comprehensive operational data protection
- **Operational Impact Assessment**: Evaluation of deletion impact on ongoing vehicle operations and assignments

## 성능 고려사항 (Performance Considerations)

### 최적화 전략
- **Efficient Transaction Design**: Optimized MongoDB and MySQL transactions with minimal lock duration
- **Batch Processing**: S3 cleanup operations batched for improved throughput and reduced latency
- **Asynchronous Operations**: Background cleanup processes prevent user-facing delays
- **Selective Cache Management**: Targeted cache invalidation minimizes performance impact on work plan operations
- **Resource Optimization**: Memory and CPU usage optimization during large work plan document deletions

### 모니터링 및 성능 메트릭
- **Work Plan Deletion Performance**: Comprehensive monitoring of work plan-specific deletion completion times
- **Error Rate Analysis**: Statistical analysis of work plan deletion failure patterns with proactive alerting
- **Resource Usage Monitoring**: Real-time tracking of S3, MongoDB, and system resource consumption
- **User Experience Metrics**: Work plan workflow response time analysis and success rate optimization
- **Operational Compliance Metrics**: Performance impact on operational reporting and compliance tracking

## 사용 예시 (Usage Examples)

### cURL
```bash
# Delete work plan document for vehicle operation
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/work-plan-documents/vehicle-operation/61f8c9d4e1b2c3d4e5f6a7b8' \
  -H 'Authorization: Bearer {JWT_TOKEN}' \
  -H 'Content-Type: application/json'

# Delete with detailed reason and cascade enabled
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/work-plan-documents/vehicle-operation/61f8c9d4e1b2c3d4e5f6a7b8?cascade=true&reason=Vehicle%20operation%20plan%20replaced%20with%20updated%20safety%20protocols' \
  -H 'Authorization: Bearer {JWT_TOKEN}'
```

### JavaScript/TypeScript
```typescript
// Delete work plan for vehicle operation with comprehensive error handling
async function deleteWorkPlanVehicleOperation(
  partnerCompanyUUID: string, 
  documentId: string,
  options?: { cascade?: boolean; reason?: string }
): Promise<{success: boolean; message?: string}> {
  try {
    const queryParams = new URLSearchParams();
    if (options?.cascade !== undefined) queryParams.set('cascade', options.cascade.toString());
    if (options?.reason) queryParams.set('reason', options.reason);
    
    const response = await fetch(
      `${API_BASE_URL}/v1/documents/partner-companies/${partnerCompanyUUID}/work-plan-documents/vehicle-operation/${documentId}?${queryParams}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.status === 204) {
      console.log('Work plan for vehicle operation deleted successfully');
      return { 
        success: true, 
        message: 'Work plan and related operational data removed' 
      };
    } else if (response.status === 409) {
      throw new Error('Cannot delete approved or active work plan');
    } else if (response.status === 422) {
      throw new Error('Business rules prevent work plan deletion - check operational status');
    } else {
      const errorData = await response.json();
      throw new Error(`Work plan deletion failed: ${errorData.message}`);
    }
  } catch (error) {
    console.error('Work plan deletion error:', error);
    throw error;
  }
}

// Usage with comprehensive error handling
try {
  const result = await deleteWorkPlanVehicleOperation(
    '123e4567-e89b-12d3-a456-426614174000',
    '61f8c9d4e1b2c3d4e5f6a7b8',
    { 
      cascade: true, 
      reason: 'Work plan updated to comply with new vehicle safety regulations' 
    }
  );
  console.log('Work plan deletion completed:', result.message);
} catch (error) {
  console.error('Failed to delete work plan:', error.message);
  // Handle specific error cases
  if (error.message.includes('approved')) {
    console.log('Please unapprove the work plan before deletion');
  } else if (error.message.includes('Business rules')) {
    console.log('Check work plan operational status and vehicle assignments');
  }
}
```

## 관련 문서
- [Partner Company Work Plan Creation API] - Work plan document creation process
- [Vehicle Operation Management API] - Vehicle assignment and operation tracking
- [Operational Compliance Tracking API] - Operational metrics and compliance monitoring
- [File Management and S3 Operations API] - File handling, storage, and cleanup operations
- [Document Audit and Compliance API] - Comprehensive audit trail and compliance tracking
- [Emergency State Management API] - Emergency mode restrictions and operational protocols

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review  
**문서 유형**: DELETE Endpoint - Partner Company Work Plan Document  
**비즈니스 영향도**: High (Critical for operational management and vehicle safety compliance)