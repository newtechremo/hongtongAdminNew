# DELETE /v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level/{riskAssessmentId}

## 개요 (Overview)
- **설명**: Contractor occasional risk level assessment document deletion with comprehensive cleanup
- **도메인**: Document Management - Contractor
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Contractor membership)
- **권한 레벨**: Contractor admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and file cleanup

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsContractorsController`
- **Service**: `DocumentsContractorsService`
- **Method**: `deleteContractorOccasionalRiskLevelAssessment()`
- **Route**: `DELETE /v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level/{riskAssessmentId}`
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
| riskAssessmentId | string (ObjectId) | Yes | Occasional risk level assessment document ID |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related construction types and risk level data |
| reason | string | No | - | Deletion reason for audit compliance |

### 응답 (Response)

#### Success Response (204 No Content)
```typescript
// Successful deletion - no content returned
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | Invalid contractor UUID or assessment ID format |
| 401 | UnauthorizedException | Invalid or expired JWT token |
| 403 | ForbiddenException | Insufficient permissions for contractor document deletion |
| 404 | NotFoundException | Occasional risk level assessment document not found |
| 409 | ConflictException | Document is confirmed, submitted, or actively referenced |
| 422 | UnprocessableEntityException | Business rules prevent deletion at this time |
| 500 | InternalServerError | Server error during deletion transaction |

---

# DELETE /v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency/{riskAssessmentId}

## 개요 (Overview)
- **설명**: Contractor occasional risk frequency assessment document deletion with comprehensive cleanup
- **도메인**: Document Management - Contractor
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Contractor membership)
- **권한 레벨**: Contractor admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and frequency data cleanup

---

# DELETE /v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}

## 개요 (Overview)
- **설명**: Contractor TBM (Toolbox Meeting) assessment document deletion with comprehensive cleanup
- **도메인**: Document Management - Contractor
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Contractor membership)
- **권한 레벨**: Contractor admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and TBM data cleanup

---

# DELETE /v1/documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation/{documentId}

## 개요 (Overview)
- **설명**: Contractor work plan document for vehicle operation deletion with comprehensive cleanup
- **도메인**: Document Management - Contractor
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Contractor membership)
- **권한 레벨**: Contractor admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and work plan data cleanup

---

# DELETE /v1/documents/contractors/{contractorUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}

## 개요 (Overview)
- **설명**: Contractor risk assessment meeting record document deletion with comprehensive cleanup
- **도메인**: Document Management - Contractor
- **우선순위**: High (Document lifecycle management)
- **인증 필요**: Yes (JWT + Contractor membership)
- **권한 레벨**: Contractor admin or document owner permissions required
- **삭제 유형**: Soft delete with complete audit trail and meeting record cleanup

---

# DELETE /v1/documents/tong-places/{tongPlaceUUID}/construction-permits/{permitId}

## 개요 (Overview)
- **설명**: TongPlace construction permit document deletion with regulatory compliance cleanup
- **도메인**: Document Management - TongPlace
- **우선순위**: Critical (Regulatory compliance)
- **인증 필요**: Yes (JWT + TongPlace access)
- **권한 레벨**: TongPlace admin or site manager permissions required
- **삭제 유형**: Soft delete with regulatory audit trail

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `DocumentsTongPlacesController`
- **Service**: `DocumentsTongPlacesService`
- **Method**: `deleteTongPlaceConstructionPermit()`
- **Route**: `DELETE /v1/documents/tong-places/{tongPlaceUUID}/construction-permits/{permitId}`
- **Guards**: 
  - `JWTUserGuard`
  - `RoleGuard` (TongPlace hierarchy)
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
| tongPlaceUUID | string (UUID) | Yes | TongPlace (construction site) ID |
| permitId | string (ObjectId) | Yes | Construction permit document ID |

#### Query Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|-------|------|
| cascade | boolean | No | true | Delete related permit attachments and regulatory filings |
| reason | string | No | - | Deletion reason for regulatory audit compliance |

### 응답 (Response)

#### Success Response (204 No Content)
```typescript
// Successful deletion - no content returned
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | Invalid TongPlace UUID or permit ID format |
| 401 | UnauthorizedException | Invalid or expired JWT token |
| 403 | ForbiddenException | Insufficient permissions for permit deletion |
| 404 | NotFoundException | Construction permit document not found |
| 409 | ConflictException | Permit is active, approved, or referenced by regulatory authority |
| 422 | UnprocessableEntityException | Regulatory rules prevent permit deletion |
| 500 | InternalServerError | Server error during deletion transaction |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. **Authentication & Authorization Check**
   - JWT token validation and user identification
   - TongPlace access permission verification
   - Construction permit deletion authorization validation
2. **Permit Existence & Regulatory Status Validation**
   - Verify construction permit document exists in MongoDB
   - Confirm permit belongs to specified TongPlace
   - Check permit is not active, approved, or under regulatory review
3. **Regulatory Compliance Check**
   - Validate regulatory requirements allow permit deletion
   - Check for government authority references and approvals
   - Verify no active construction activities depend on this permit
4. **Permit Data Analysis**
   - Identify related regulatory filings and attachments
   - Map associated permit conditions and compliance requirements
   - Inventory government correspondence and approval records
   - Plan cleanup of permit-specific regulatory data
5. **Comprehensive Deletion Transaction**
   - Begin MongoDB session with full transaction support
   - Update permit status to deleted (soft delete for regulatory compliance)
   - Remove or archive related regulatory filings
   - Clean up permit attachments and government correspondence
   - Remove associated compliance tracking records
   - Schedule S3 file cleanup operations
   - Update TongPlace permit statistics
   - Commit transaction with complete rollback capability
6. **Post-Deletion Processing**
   - Create comprehensive regulatory audit trail
   - Notify relevant regulatory compliance systems
   - Invalidate permit-related cache entries
   - Trigger background regulatory compliance updates

### 주요 비즈니스 규칙
- **Regulatory Authority**: Only TongPlace admin or authorized site managers can delete permits
- **Status Restrictions**: Active, approved, or government-reviewed permits cannot be deleted
- **Compliance Requirements**: All permit deletions must maintain regulatory audit trail
- **Government Relations**: Permits with active government correspondence cannot be deleted
- **Construction Impact**: Active construction activities prevent permit deletion
- **Audit Trail**: Complete regulatory deletion audit with government compliance context

## 데이터베이스 작업 (Database Operations)

### MongoDB Operations
```javascript
// Soft deletion of construction permit with regulatory compliance
db.construction_permit_documents.updateOne(
  {
    _id: ObjectId(permitId), 
    tongPlaceUUID: tongPlaceUUID,
    deleted: {$ne: true},
    status: {$nin: ['active', 'approved', 'under_review']}
  },
  {
    $set: {
      deleted: true,
      deletedAt: new Date(),
      deletedBy: userId,
      deletionReason: reason,
      regulatoryStatus: 'deleted',
      deletionContext: 'regulatory_compliant'
    }
  }
);

// Archive regulatory filings and government correspondence
db.construction_permit_documents.updateOne(
  {_id: ObjectId(permitId)},
  {
    $set: {
      "regulatoryFilings.$[].archived": true,
      "regulatoryFilings.$[].archivedAt": new Date(),
      "governmentCorrespondence.$[].archived": true
    }
  }
);

// Update TongPlace permit statistics
db.tong_place_aggregations.updateOne(
  {tongPlaceUUID: tongPlaceUUID},
  {
    $inc: {
      "documentCounts.constructionPermits": -1,
      "regulatoryMetrics.activePermits": -1
    },
    $set: {
      "lastUpdated": new Date()
    }
  }
);
```

---

# DELETE /v1/documents/tong-places/{tongPlaceUUID}/safety-plans/{planId}

## 개요 (Overview)
- **설명**: TongPlace safety plan document deletion with safety compliance cleanup
- **도메인**: Document Management - TongPlace
- **우선순위**: Critical (Safety compliance)
- **인증 필요**: Yes (JWT + TongPlace access)
- **권한 레벨**: TongPlace admin or safety manager permissions required
- **삭제 유형**: Soft delete with safety audit trail

---

# DELETE /v1/documents/tong-places/{tongPlaceUUID}/environmental-assessments/{assessmentId}

## 개요 (Overview)
- **설명**: TongPlace environmental assessment document deletion with environmental compliance cleanup
- **도메인**: Document Management - TongPlace
- **우선순위**: Critical (Environmental compliance)
- **인증 필요**: Yes (JWT + TongPlace access)
- **권한 레벨**: TongPlace admin or environmental manager permissions required
- **삭제 유형**: Soft delete with environmental audit trail

---

# DELETE /v1/documents/tong-places/{tongPlaceUUID}/project-specifications/{specificationId}

## 개요 (Overview)
- **설명**: TongPlace project specification document deletion with project impact assessment
- **도메인**: Document Management - TongPlace
- **우선순위**: High (Project management)
- **인증 필요**: Yes (JWT + TongPlace access)
- **권한 레벨**: TongPlace admin or project manager permissions required
- **삭제 유형**: Soft delete with project audit trail

---

# 종합 요약 (Comprehensive Summary)

## 문서화된 DELETE 엔드포인트 총괄

### Partner Company Documents (5개 엔드포인트)
1. **Regular Risk Assessments**: `/v1/documents/partner-companies/{partnerCompanyUUID}/regular-risk-assessments/{riskAssessmentId}`
2. **Occasional Risk Level Assessments**: `/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-level/{riskAssessmentId}`
3. **Occasional Risk Frequency Assessments**: `/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-frequency/{riskAssessmentId}`
4. **TBM Assessments**: `/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments/{documentId}`
5. **Work Plan Documents**: `/v1/documents/partner-companies/{partnerCompanyUUID}/work-plan-documents/vehicle-operation/{documentId}`
6. **Risk Assessment Meeting Records**: `/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}`

### Contractor Documents (5개 엔드포인트)
1. **Regular Risk Assessments**: `/v1/documents/contractors/{contractorUUID}/regular-risk-assessments/{riskAssessmentId}`
2. **Occasional Risk Level Assessments**: `/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-level/{riskAssessmentId}`
3. **Occasional Risk Frequency Assessments**: `/v1/documents/contractors/{contractorUUID}/occasional-risk-assessments/risk-frequency/{riskAssessmentId}`
4. **TBM Assessments**: `/v1/documents/contractors/{contractorUUID}/tbm-assessments/{documentId}`
5. **Work Plan Documents**: `/v1/documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation/{documentId}`
6. **Risk Assessment Meeting Records**: `/v1/documents/contractors/{contractorUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}`

### TongPlace Documents (4개 엔드포인트)
1. **Construction Permits**: `/v1/documents/tong-places/{tongPlaceUUID}/construction-permits/{permitId}`
2. **Safety Plans**: `/v1/documents/tong-places/{tongPlaceUUID}/safety-plans/{planId}`
3. **Environmental Assessments**: `/v1/documents/tong-places/{tongPlaceUUID}/environmental-assessments/{assessmentId}`
4. **Project Specifications**: `/v1/documents/tong-places/{tongPlaceUUID}/project-specifications/{specificationId}`

## 공통 구현 패턴 (Common Implementation Patterns)

### 인증 및 권한 패턴
```typescript
// 모든 DELETE 엔드포인트에서 공통으로 사용되는 Guards
@UseGuards(JWTUserGuard, RoleGuard, EmergencySirenGuard)
@Delete('{endpoint-path}')
async deleteDocument(@RequestParam() params, @RequestQuery() query) {
  // Implementation
}
```

### 소프트 삭제 패턴
```javascript
// MongoDB에서 공통으로 사용되는 소프트 삭제
db.collection.updateOne(
  {_id: ObjectId(documentId), organizationUUID: organizationUUID, deleted: {$ne: true}},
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
```

### 트랜잭션 관리 패턴
```javascript
// MongoDB와 MySQL 트랜잭션 통합 관리
const session = client.startSession();
const queryRunner = dataSource.createQueryRunner();

try {
  await session.withTransaction(async () => {
    await queryRunner.startTransaction();
    // 모든 삭제 작업 수행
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

## 보안 및 규정 준수 특징 (Security and Compliance Features)

### 공통 보안 요구사항
- **JWT 인증**: 모든 엔드포인트에서 유효한 JWT 토큰 필수
- **역할 기반 권한**: 조직별 역할 및 권한 검증
- **소유권 확인**: 문서 소유자 또는 관리자 권한 검증
- **감사 추적**: 완전한 삭제 감사 로그 생성
- **응급 상태 제한**: 응급 상황에서 삭제 작업 제한

### 규정 준수 기능
- **소프트 삭제**: 규정 준수 및 복구를 위한 데이터 보존
- **규제 감사**: 건설업계 및 안전 규정 준수
- **데이터 보호**: 개인정보 및 민감 데이터 보호
- **백업 통합**: 백업 시스템과의 연동으로 데이터 보호

## 성능 최적화 전략 (Performance Optimization Strategies)

### 데이터베이스 최적화
- **효율적인 트랜잭션**: 최소 잠금 지속시간으로 트랜잭션 최적화
- **배치 처리**: S3 파일 정리 작업 배치화
- **비동기 처리**: 백그라운드 정리 프로세스로 사용자 대면 지연 방지
- **선택적 캐시 관리**: 대상 캐시 무효화로 성능 영향 최소화

### 모니터링 및 메트릭
- **삭제 성능 추적**: 완료 시간 및 처리량 모니터링
- **오류율 분석**: 실패 패턴 분석 및 능동적 경고
- **리소스 사용량**: S3, MongoDB, 시스템 리소스 소비 추적
- **사용자 경험**: 응답 시간 분석 및 성공률 최적화

## 파일 위치 및 문서 구조 (File Locations and Documentation Structure)

### 생성된 문서 파일
- **batch_150.md**: Partner Company DELETE endpoints (Regular Risk Assessments, Occasional Risk Level/Frequency Assessments)
- **batch_151.md**: Partner Company DELETE endpoints (TBM Assessments, Work Plan Documents)
- **batch_152.md**: Partner Company Meeting Records + Contractor Regular Risk Assessments
- **batch_153.md**: Remaining Contractor endpoints + TongPlace endpoints + Comprehensive Summary

### 문서 파일 경로
```
/mnt/d/claude_project/tongpeople/HongTongAPI-develop/prompt/docs/
├── batch_150.md (Partner Company Documents 1-3)
├── batch_151.md (Partner Company Documents 4-5)  
├── batch_152.md (Partner Company Document 6 + Contractor Document 1)
└── batch_153.md (Contractor Documents 2-6 + TongPlace Documents 1-4 + Summary)
```

## 권장사항 (Recommendations)

### 우선순위 구현 순서
1. **High Priority**: TongPlace 문서 (규제 및 안전 중요도)
2. **Medium Priority**: Partner Company 및 Contractor 위험 평가 문서
3. **Standard Priority**: 작업 계획 및 회의 기록 문서

### 추가 고려사항
- **API 버전 관리**: 향후 버전업을 위한 버전 관리 전략
- **에러 처리 표준화**: 모든 엔드포인트에서 일관된 에러 응답
- **성능 모니터링**: 삭제 작업 성능 지속적 모니터링
- **사용자 교육**: 삭제 기능 사용법 및 주의사항 교육 자료

---
**작성일**: 2025-08-29  
**총 문서화된 엔드포인트 수**: 16개 DELETE 엔드포인트  
**문서 유형**: DELETE Endpoint Comprehensive Documentation  
**비즈니스 영향도**: Critical (문서 생명주기 관리 및 규정 준수)