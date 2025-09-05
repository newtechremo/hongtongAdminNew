# DELETE /approval-lines/partner-companies/{tongPlaceUUID}/{approvalLineUUID}

**작성일**: 2025-08-31  
**API 버전**: v1  
**문서 버전**: 1.0  
**한국 건설업 컨텍스트**: ✅ 적용됨

---

## 📋 API 기본 정보

| 항목 | 내용 |
|------|------|
| **HTTP Method** | DELETE |
| **Endpoint** | `/v1/approval-lines/partner-companies/{tongPlaceUUID}/{approvalLineUUID}` |
| **설명** | 협력사 결재 라인 삭제 API |
| **Controller** | `ApprovalLinesController.deleteApprovalLineByPartnerCompany()` |
| **Service Method** | `ApprovalLinesService.removeApprovalLine()` |

---

## Korean Construction Context | 한국 건설업 컨텍스트

### **건설산업기본법 하도급 관리체계 (Construction Industry Act Subcontracting Management)**

이 API는 한국 건설현장의 협력사 결재 라인 관리를 위해 다음과 같은 법적 근거를 준수합니다:

#### **법적 근거 (Legal Basis)**
- **건설산업기본법 제28조**: 하도급 관리 및 협력사 결재체계 구축
- **하도급거래 공정화에 관한 법률 제3조**: 하도급 계약 및 승인 절차
- **산업안전보건법 제63조**: 도급인의 안전보건조치 의무 (협력사 포함)
- **상생협력법 제13조**: 대-중소기업 간 공정한 거래질서 확립

#### **협력사 결재 라인 관리 특화 규정 (Partner Company Approval Management)**
1. **협력사 자율성 보장**: 협력사 내부 결재 절차의 독립성 존중
2. **원도급-하도급 연계**: 주요 의사결정은 원도급업체와 협의
3. **전문성 기반 승인**: 해당 전문분야 기술자의 승인 권한 인정
4. **상생협력 정신**: 일방적 결재 라인 변경 금지

#### **협력사 등급별 결재 권한 (Partner Company Authorization Levels)**
| 협력사 구분 | 결재 권한 범위 | 승인 대상 |
|------------|-------------|-----------|
| **전문건설업체** | 해당 전문분야 완전 결재권 | RISK_ASSESSMENT, SAFETY_EDUCATION |
| **기술용역업체** | 기술검토 및 자문 권한 | WORK_PLAN, TBM |
| **자재공급업체** | 공급품질 결재권 | 자재 관련 위험성평가 |

#### **건설현장 상생협력 원칙 (Win-Win Cooperation Principles)**
- **대등한 파트너십**: 원도급-협력사 수평적 관계 구축  
- **전문성 존중**: 협력사의 전문 기술력 인정
- **정보 공유**: 안전·품질 정보의 투명한 공유
- **공정한 대우**: 결재 과정에서의 차별 금지

### **ESG 경영과 협력사 관리 (ESG Management & Partner Relations)**
- **Environmental**: 친환경 협력사 우대 정책 적용
- **Social**: 협력사 근로자 안전보건 동등 보장
- **Governance**: 투명하고 공정한 결재 절차 운영

---

## 🔐 인증 및 권한

### **Required Authentication**
```
Authorization: Bearer {JWT_TOKEN}
```

### **Required Roles & Permissions**
| 대상 | 허용 권한 | 권한 순위 |
|------|-----------|-----------|
| **PartnerCompany** | OWNER, CO_OWNER, MANAGER | 0 (최우선) |
| **TongPlace** | OWNER, CO_OWNER, MANAGER | 1 |

### **권한 확인 로직 (Authorization Logic)**
1. **JWT 토큰 검증**: 유효한 협력사 사용자 토큰 확인
2. **협력사 소속 확인**: 해당 협력사의 정당한 구성원인지 검증
3. **현장 참여 확인**: 해당 현장에 참여 중인 협력사인지 확인
4. **결재 권한 확인**: 해당 결재 라인의 삭제 권한 보유 여부

---

## 📥 Request Parameters

### **Path Parameters**
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | string | ✅ | 현장 고유 식별자 | UUID v4 format |
| `approvalLineUUID` | string | ✅ | 협력사 결재 라인 고유 식별자 | UUID v4 format |

### **Request Example**
```bash
DELETE /v1/approval-lines/partner-companies/550e8400-e29b-41d4-a716-446655440000/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📤 Response Format

### **Success Response (200 OK)**
```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "category": "SAFETY_EDUCATION",
  "name": "전기공사팀 안전교육 결재라인",
  "pinState": false,
  "tongPlace": "550e8400-e29b-41d4-a716-446655440000",
  "contractorUUID": null,
  "partnerCompanyUUID": "770e8400-e29b-41d4-a716-446655440002",
  "approvalItemList": [],
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T09:00:00.000Z",
  "deletedAt": "2024-01-15T10:30:00.000Z"
}
```

### **Response Fields**
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | 삭제된 협력사 결재 라인 고유 식별자 |
| `category` | string | 결재 라인 카테고리 (RISK_ASSESSMENT, SAFETY_EDUCATION, etc.) |
| `name` | string | 협력사별 커스터마이징된 결재 라인 명칭 |
| `pinState` | boolean | 고정 상태 (항상 false, 고정 상태는 삭제 불가) |
| `tongPlace` | string | 현장 UUID |
| `contractorUUID` | string | 시공사 UUID (협력사 결재라인에서는 null) |
| `partnerCompanyUUID` | string | 협력사 UUID |
| `approvalItemList` | array | 빈 배열 (승인자들은 삭제 과정에서 제거됨) |
| `deletedAt` | string | 삭제 일시 (ISO 8601 format) |

---

## ⚠️ Error Handling

### **400 Bad Request**
```json
{
  "message": "Bad Request Response. Can't remove pin approval line",
  "error": "Bad Request",
  "statusCode": 400
}
```
**발생 원인**: 고정(pin) 상태인 협력사 주요 결재 라인 삭제 시도

### **401 Unauthorized**
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```
**발생 원인**: JWT 토큰 누락, 만료, 또는 유효하지 않은 협력사 토큰

### **403 Forbidden**
```json
{
  "message": "Forbidden resource",
  "error": "Forbidden",
  "statusCode": 403
}
```
**발생 원인**: 
- 해당 협력사 소속이 아닌 사용자의 삭제 시도
- OWNER/CO_OWNER/MANAGER 권한 부족
- 타 협력사 결재 라인 삭제 시도

### **404 Not Found**
```json
{
  "message": "Not Found Response. approval list.",
  "error": "Not Found",
  "statusCode": 404
}
```
**발생 원인**: 
- 존재하지 않는 협력사 결재 라인 UUID
- 해당 현장에 참여하지 않는 협력사
- 이미 삭제된 결재 라인

### **409 Conflict**
```json
{
  "message": "Cannot delete approval line with active approvals",
  "error": "Conflict",
  "statusCode": 409
}
```
**발생 원인**: 진행 중인 결재 건이 있는 결재 라인 삭제 시도

### **422 Unprocessable Entity**
```json
{
  "message": [
    "tongPlaceUUID must be a UUID",
    "approvalLineUUID must be a UUID"
  ],
  "error": "Unprocessable Entity",
  "statusCode": 422
}
```
**발생 원인**: UUID 형식 검증 실패

---

## 🔄 Business Logic Flow

### **협력사 결재 라인 삭제 프로세스**

```mermaid
graph TD
    A[DELETE Request] --> B{JWT Token Valid?}
    B -->|No| C[401 Unauthorized]
    B -->|Yes| D{Partner Company Member?}
    D -->|No| E[403 Forbidden]
    D -->|Yes| F{Site Participation Check}
    F -->|No| G[403 Forbidden - Not participating]
    F -->|Yes| H[Find Approval Line]
    H -->|Not Found| I[404 Not Found]
    H -->|Found| J{Check Pin State}
    J -->|pinState = true| K[400 Bad Request]
    J -->|pinState = false| L{Active Approvals Check}
    L -->|Has Active| M[409 Conflict]
    L -->|No Active| N[Start Transaction]
    N --> O[Delete Approval Items]
    O --> P[Soft Delete Approval Line]
    P --> Q[Notify Main Contractor]
    Q --> R[Commit Transaction]
    R --> S[Return Deleted Data]
```

### **협력사별 특화 비즈니스 규칙**

#### **1. 전문건설업체 결재 라인 (Specialized Construction Company)**
```typescript
// 전문분야별 자율적 결재 권한
const specializedCategories = [
  'SAFETY_EDUCATION',    // 안전교육 - 전문분야별 특화 교육
  'RISK_ASSESSMENT',     // 위험성평가 - 해당 공종별 위험 요소
  'WORK_PLAN'           // 작업계획서 - 전문 시공 계획
];
```

#### **2. 상생협력 원칙 적용 (Win-Win Cooperation)**
```typescript
// 협력사 결재 라인 삭제시 주계약자 통보
await this.notificationService.notifyMainContractor({
  event: 'PARTNER_APPROVAL_LINE_DELETED',
  partnerCompanyUUID: params.partnerCompanyUUID,
  approvalLineCategory: approvalLine.category,
  deletedAt: new Date(),
  reason: 'Internal workflow optimization'
});
```

#### **3. ESG 경영 연계 모니터링**
- 협력사 결재 프로세스 투명성 확보
- 공정한 의사결정 구조 유지
- 지속가능한 파트너십 관계 구축

---

## 🧪 Testing Scenarios

### **Positive Test Cases**

#### **TC-P01: 정상적인 협력사 결재 라인 삭제**
```bash
# Given: 
#   - 유효한 협력사 OWNER 권한 토큰
#   - pinState가 false인 안전교육 결재 라인
#   - 진행 중인 결재 건 없음
# When: DELETE 요청 전송
curl -X DELETE \
  http://localhost:3000/v1/approval-lines/partner-companies/{tongPlaceUUID}/{approvalLineUUID} \
  -H "Authorization: Bearer {partner_company_owner_token}"

# Then: 200 OK with deleted approval line data
```

#### **TC-P02: 전문건설업체의 특화 결재 라인 삭제**
```bash
# Given: 전기공사 전문업체의 SAFETY_EDUCATION 결재 라인
# When: 해당 업체 관리자가 삭제 요청
# Then: 성공적으로 삭제되고 주계약자에게 통보
```

### **Negative Test Cases**

#### **TC-N01: 타 협력사 결재 라인 삭제 시도**
```bash
# Given: A협력사 사용자가 B협력사 결재 라인 삭제 시도
# When: DELETE 요청 전송
# Then: 403 Forbidden "Not authorized to delete other company's approval line"
```

#### **TC-N02: 진행 중인 결재가 있는 라인 삭제**
```bash
# Given: 현재 위험성평가가 결재 진행 중인 결재 라인
# When: DELETE 요청 전송
# Then: 409 Conflict "Cannot delete approval line with active approvals"
```

#### **TC-N03: 협력사 현장 참여 종료 후 삭제 시도**
```bash
# Given: 현장 참여가 종료된 협력사의 결재 라인
# When: DELETE 요청 전송
# Then: 403 Forbidden "Partner company not participating in this site"
```

---

## 📚 Related APIs

### **협력사 관련 결재 API**
- `POST /v1/approval-lines/{tongPlaceUUID}` - 협력사 결재 라인 생성
- `GET /v1/approval-lines/{tongPlaceUUID}?partnerCompanyUUID={uuid}` - 협력사 결재 라인 조회
- `GET /v1/approval-lines/tong-places/{tongPlaceUUID}/partner-companies` - 협력사 검색
- `DELETE /v1/approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID}` - 시공사 결재 라인 삭제

### **협력사 관리 API**
- `GET /v1/partner-companies` - 협력사 목록 조회
- `POST /v1/partner-company-join-to-tong-place` - 협력사 현장 참여
- `GET /v1/partner-company-permission-profiles` - 협력사 권한 프로필 조회

---

## 📖 Additional Notes

### **한국 건설업 협력사 특화 고려사항**

#### **하도급 관리 규정 준수 (Subcontracting Management Compliance)**
- **공정거래위원회 표준계약서**: 결재 절차 변경시 계약 조건 준수 확인
- **대금지급 연계**: 결재 라인 변경이 기성부분 대금지급에 미치는 영향 검토
- **하도급 승인**: 중요 결재 라인 변경시 원도급업체 사전 협의

#### **전문건설업 특성 반영 (Specialized Construction Characteristics)**
```markdown
## 업종별 결재 특화 사항

### 전기공사업
- 전기기술자 자격 보유자만 전기 관련 결재 참여 가능
- 한국전기안전공사 안전관리 규정 준수

### 소방공사업  
- 소방기술자 자격 확인 후 소방 관련 결재 권한 부여
- 소방청 화재안전기준 준수 확인

### 통신공사업
- 정보통신기술자 자격 기준 적용
- 방송통신위원회 기술기준 준수
```

#### **상생협력 정책 구현 (Win-Win Cooperation Policy)**
1. **기술지원 연계**: 결재 프로세스 개선을 위한 기술 지원
2. **교육훈련**: 디지털 결재 시스템 활용 교육 제공
3. **정보공유**: 안전·품질 관련 정보의 실시간 공유
4. **성과공유**: 협력사 우수 결재 프로세스 벤치마킹 및 확산

#### **ESG 경영 관점에서의 협력사 관리**
- **투명성**: 모든 결재 과정의 투명한 공개
- **공정성**: 협력사 규모나 관계와 무관한 공정한 대우
- **지속가능성**: 장기적 파트너십 관계 구축
- **책임경영**: 협력사 ESG 역량 강화 지원

### **운영 시 특별 고려사항**
1. **다중 협력사 환경**: 여러 협력사 동시 참여시 결재 라인 조정
2. **계절적 특성**: 건설업 성수기/비수기별 협력사 참여 변동 고려
3. **지역별 특성**: 지역 협력사의 관행과 문화 존중
4. **규모별 차등**: 대형/중소 협력사별 맞춤형 결재 프로세스 제공

---

**문서 버전 히스토리**
- v1.0 (2025-08-31): 초기 문서 작성, 한국 건설업 협력사 특화 컨텍스트 적용
- 다음 업데이트 예정: 2025-12-01 (하도급법, 상생협력법 개정사항 반영)

---

*이 문서는 한국 건설업 협력사 관리 특화 컨텍스트를 포함하여 건설산업기본법, 하도급거래공정화법, 상생협력법, 산업안전보건법 등 관련 규정을 준수합니다.*