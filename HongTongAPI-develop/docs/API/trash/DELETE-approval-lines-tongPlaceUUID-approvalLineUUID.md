# DELETE /approval-lines/{tongPlaceUUID}/{approvalLineUUID} ⚠️ DEPRECATED

**작성일**: 2025-08-31  
**API 버전**: v1  
**문서 버전**: 1.0  
**한국 건설업 컨텍스트**: ✅ 적용됨  
**상태**: ⚠️ **DEPRECATED** - 새로운 개발에서는 사용 금지

---

## 🚨 중요 공지 (IMPORTANT NOTICE)

### **API 지원 중단 안내 (Deprecation Notice)**

이 API는 **2025년부터 지원이 중단**되었습니다. 다음과 같은 이유로 사용을 권장하지 않습니다:

#### **지원 중단 사유**
1. **보안 강화**: 시공사/협력사별 세분화된 권한 관리 필요
2. **법적 요구사항**: 건설산업기본법상 주체별 명확한 책임 구분
3. **운영 효율성**: 업무 주체별 특화된 비즈니스 로직 적용
4. **감사 추적**: 더 정확한 삭제 주체 식별 및 추적 가능

#### **대체 API (Replacement APIs)**
| 기존 API | 대체 API | 사용 대상 |
|----------|----------|-----------|
| `DELETE /approval-lines/{tongPlaceUUID}/{approvalLineUUID}` | `DELETE /approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID}` | 시공사 |
| `DELETE /approval-lines/{tongPlaceUUID}/{approvalLineUUID}` | `DELETE /approval-lines/partner-companies/{tongPlaceUUID}/{approvalLineUUID}` | 협력사 |

---

## 📋 API 기본 정보

| 항목 | 내용 |
|------|------|
| **HTTP Method** | DELETE |
| **Endpoint** | `/v1/approval-lines/{tongPlaceUUID}/{approvalLineUUID}` ⚠️ |
| **상태** | **DEPRECATED** |
| **설명** | 결재 라인 삭제 API (시공사/협력사 구분 없음) |
| **Controller** | `ApprovalLinesController.deleteApprovalLine()` |
| **Service Method** | `ApprovalLinesService.removeApprovalLine()` |

---

## Korean Construction Context | 한국 건설업 컨텍스트

### **건설업 주체별 명확한 책임 구분 원칙 (Clear Responsibility Separation)**

한국 건설업계에서는 다음과 같은 이유로 이 API의 사용이 부적절합니다:

#### **법적 근거 (Legal Basis for Deprecation)**
- **건설산업기본법 제2조**: 건설업자(시공사), 전문건설업자(협력사) 명확한 구분
- **산업안전보건법 제63조**: 도급인과 수급인의 안전보건 책임 구분
- **하도급거래 공정화에 관한 법률**: 원도급-하도급 관계의 명확한 권한 구분

#### **업무 주체별 특화 요구사항**
```markdown
### 시공사 (Main Contractor) 특화 요구사항
- 전체 공사 총괄 관리 권한
- 협력사 관리 및 조정 역할
- 발주처 대응 및 최종 책임

### 협력사 (Partner Company) 특화 요구사항  
- 전문분야별 자율적 의사결정
- 해당 공종 내 완전한 권한
- 상생협력 관계 유지
```

#### **보안 및 감사 요구사항**
- **명확한 주체 식별**: 누가 삭제했는지 정확한 추적 필요
- **권한 세분화**: 시공사/협력사별 차등 권한 적용
- **책임 추적**: 법적 분쟁시 명확한 책임 소재 확립

---

## 🔐 인증 및 권한 (현재 구현체)

### **Required Authentication**
```
Authorization: Bearer {JWT_TOKEN}
```

### **Required Roles & Permissions**
| 대상 | 허용 권한 | 권한 순위 | 문제점 |
|------|-----------|-----------|--------|
| **Contractor** | OWNER, CO_OWNER, MANAGER | 0 | ❌ 협력사 결재라인도 삭제 가능 |
| **PartnerCompany** | OWNER, CO_OWNER, MANAGER | 1 | ❌ 시공사 결재라인도 삭제 가능 |
| **TongPlace** | OWNER, CO_OWNER, MANAGER | 2 | ❌ 주체 구분 없는 광범위한 권한 |

### **⚠️ 보안 문제점 (Security Issues)**
1. **교차 권한**: 시공사가 협력사 결재라인 삭제 가능
2. **모호한 책임**: 삭제 주체의 명확한 식별 불가
3. **감사 한계**: 법적 분쟁시 책임 소재 불분명

---

## 📥 Request Parameters

### **Path Parameters**
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | string | ✅ | 현장 고유 식별자 | UUID v4 format |
| `approvalLineUUID` | string | ✅ | 결재 라인 고유 식별자 | UUID v4 format |

### **Request Example (사용 권장하지 않음)**
```bash
# ⚠️ DEPRECATED - 사용하지 마세요
DELETE /v1/approval-lines/550e8400-e29b-41d4-a716-446655440000/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ✅ 대신 이렇게 사용하세요
DELETE /v1/approval-lines/contractors/550e8400-e29b-41d4-a716-446655440000/123e4567-e89b-12d3-a456-426614174000
# 또는
DELETE /v1/approval-lines/partner-companies/550e8400-e29b-41d4-a716-446655440000/123e4567-e89b-12d3-a456-426614174000
```

---

## 📤 Response Format

### **Success Response (200 OK) - 현재 동작**
```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "category": "RISK_ASSESSMENT",
  "name": "결재 라인 명칭",
  "pinState": false,
  "tongPlace": "550e8400-e29b-41d4-a716-446655440000",
  "contractorUUID": "660e8400-e29b-41d4-a716-446655440001",
  "partnerCompanyUUID": null,
  "approvalItemList": [],
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T09:00:00.000Z",
  "deletedAt": "2024-01-15T10:30:00.000Z"
}
```

### **⚠️ 문제점 (Issues with Current Response)**
- 삭제 주체 정보 누락 (시공사/협력사 구분 불가)
- 삭제 권한 검증 불충분
- 감사 로그에서 명확한 책임 추적 어려움

---

## ⚠️ Error Handling

### **현재 구현된 에러 처리**
동일한 에러 처리 로직이 적용되지만, 다음과 같은 문제점이 있습니다:

#### **400 Bad Request**
```json
{
  "message": "Bad Request Response. Can't remove pin approval line",
  "error": "Bad Request",
  "statusCode": 400
}
```

#### **403 Forbidden - 부정확한 권한 체크**
```json
{
  "message": "Forbidden resource",
  "error": "Forbidden", 
  "statusCode": 403
}
```
**⚠️ 문제**: 시공사가 협력사 결재라인을 삭제하거나 그 반대 상황에서도 성공할 수 있음

#### **추가 필요한 에러 처리 (대체 API에서 구현됨)**
```json
{
  "message": "Cannot delete other company's approval line",
  "error": "Forbidden",
  "statusCode": 403
}
```

---

## 🔄 Business Logic Flow (현재 구현)

### **문제가 있는 삭제 프로세스**

```mermaid
graph TD
    A[DELETE Request] --> B{JWT Token Valid?}
    B -->|No| C[401 Unauthorized]
    B -->|Yes| D{Basic Permission Check}
    D -->|No| E[403 Forbidden]
    D -->|Yes| F[Find Approval Line]
    F -->|Not Found| G[404 Not Found]
    F -->|Found| H{Check Pin State}
    H -->|pinState = true| I[400 Bad Request]
    H -->|pinState = false| J[❌ Insufficient Authority Check]
    J --> K[Delete Approval Items]
    K --> L[Soft Delete Approval Line]
    L --> M[❌ No Proper Audit Log]
    M --> N[Return Deleted Data]
    
    style J fill:#ffcccc
    style M fill:#ffcccc
```

### **⚠️ 주요 문제점**
1. **부정확한 권한 검증**: 교차 삭제 가능
2. **감사 추적 부족**: 삭제 주체 불명확
3. **법적 책임 모호**: 분쟁시 책임 소재 불분명

---

## 🚀 마이그레이션 가이드

### **대체 API 사용 방법**

#### **Step 1: 현재 사용 중인 코드 식별**
```javascript
// ❌ DEPRECATED - 사용 중단
const deleteApprovalLine = async (tongPlaceUUID, approvalLineUUID) => {
  return await fetch(`/v1/approval-lines/${tongPlaceUUID}/${approvalLineUUID}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
};
```

#### **Step 2: 업무 주체 식별**
```javascript
// 시공사/협력사 구분 로직 추가
const getApprovalLineOwnerType = async (approvalLineUUID) => {
  const approvalLine = await getApprovalLineDetail(approvalLineUUID);
  return approvalLine.contractorUUID ? 'contractor' : 'partner-company';
};
```

#### **Step 3: 대체 API로 변경**
```javascript
// ✅ 권장되는 새로운 방식
const deleteApprovalLine = async (tongPlaceUUID, approvalLineUUID) => {
  const ownerType = await getApprovalLineOwnerType(approvalLineUUID);
  const endpoint = `/v1/approval-lines/${ownerType}/${tongPlaceUUID}/${approvalLineUUID}`;
  
  return await fetch(endpoint, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
};
```

#### **Step 4: 프론트엔드 UI 개선**
```typescript
// 사용자에게 명확한 구분 제공
interface ApprovalLineDeletionProps {
  approvalLine: ApprovalLine;
  userCompanyType: 'contractor' | 'partner-company';
}

const ApprovalLineDeletion: React.FC<ApprovalLineDeletionProps> = ({
  approvalLine,
  userCompanyType
}) => {
  const canDelete = () => {
    if (userCompanyType === 'contractor' && approvalLine.contractorUUID) return true;
    if (userCompanyType === 'partner-company' && approvalLine.partnerCompanyUUID) return true;
    return false;
  };

  return (
    <Button 
      disabled={!canDelete()}
      onClick={() => deleteWithProperEndpoint()}
    >
      결재라인 삭제
    </Button>
  );
};
```

---

## 📚 Related APIs

### **현재 API와의 관계**
- ❌ `DELETE /v1/approval-lines/{tongPlaceUUID}/{approvalLineUUID}` - **DEPRECATED**

### **대체 권장 API**
- ✅ `DELETE /v1/approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID}` - 시공사 전용
- ✅ `DELETE /v1/approval-lines/partner-companies/{tongPlaceUUID}/{approvalLineUUID}` - 협력사 전용

### **관련 조회 API**
- `GET /v1/approval-lines/{tongPlaceUUID}` - 결재 라인 목록 조회
- `POST /v1/approval-lines/{tongPlaceUUID}` - 결재 라인 생성

---

## 📖 Additional Notes

### **한국 건설업 관점에서의 지원 중단 배경**

#### **건설산업기본법 준수 강화**
```markdown
### 법적 요구사항 변화
- **제2조 (정의)**: 건설업자와 전문건설업자의 명확한 구분 강화
- **제30조 (건설업의 관리)**: 각 주체별 고유 권한과 책임 명확화
- **제63조 (안전보건관리)**: 도급인-수급인 안전보건 책임 세분화
```

#### **디지털 전환 시대의 요구사항**
- **투명성**: 모든 의사결정 과정의 명확한 주체 식별
- **추적가능성**: 블록체인, AI 기반 감사 시스템 연동 준비
- **자동화**: 주체별 특화된 자동화 프로세스 구현

#### **ESG 경영 관점**
- **Governance**: 명확한 권한 구조와 의사결정 체계
- **Accountability**: 각 주체별 명확한 책임과 권한
- **Transparency**: 모든 승인 과정의 투명한 공개

### **기술적 마이그레이션 계획**

#### **Phase 1: 경고 단계 (2024년 하반기)**
- API 응답 헤더에 deprecation warning 추가
- 로그에 사용 중단 경고 메시지 기록
- 개발자 문서에 중단 예정 안내

#### **Phase 2: 제한 단계 (2025년 상반기)**
- 새로운 API 키에서는 접근 차단
- 기존 사용자에게 마이그레이션 가이드 제공
- 대체 API 사용률 모니터링

#### **Phase 3: 완전 중단 (2025년 하반기)**
- API 완전 제거
- 404 Not Found 응답으로 변경
- 마이그레이션 완료 확인

### **운영팀을 위한 모니터링 지표**
1. **사용률 추적**: deprecated API 호출 빈도 모니터링
2. **에러율 분석**: 권한 관련 에러 발생 패턴 분석
3. **마이그레이션 진행률**: 대체 API 사용률 증가 추이
4. **사용자 피드백**: 마이그레이션 과정에서 발생하는 이슈

---

**문서 버전 히스토리**
- v1.0 (2025-08-31): DEPRECATED API 문서 작성, 마이그레이션 가이드 포함
- 다음 업데이트 예정: API 완전 제거시까지 유지

---

*이 문서는 지원 중단 예정인 API에 대한 안내와 한국 건설업 법규 준수를 위한 대체 방안을 제시합니다. 새로운 개발에서는 반드시 대체 API를 사용하시기 바랍니다.*