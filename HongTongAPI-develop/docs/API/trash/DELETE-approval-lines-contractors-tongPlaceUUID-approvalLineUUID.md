# DELETE /approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID}

**작성일**: 2025-08-31  
**API 버전**: v1  
**문서 버전**: 1.0  
**한국 건설업 컨텍스트**: ✅ 적용됨

---

## 📋 API 기본 정보

| 항목 | 내용 |
|------|------|
| **HTTP Method** | DELETE |
| **Endpoint** | `/v1/approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID}` |
| **설명** | 시공사 결재 라인 삭제 API |
| **Controller** | `ApprovalLinesController.deleteApprovalLineByContractor()` |
| **Service Method** | `ApprovalLinesService.removeApprovalLine()` |

---

## Korean Construction Context | 한국 건설업 컨텍스트

### **건설기술진흥법 결재 워크플로우 관리 (Construction Technology Promotion Act Approval Workflow)**

이 API는 한국 건설현장의 결재 라인 관리를 위해 다음과 같은 법적 근거를 준수합니다:

#### **법적 근거 (Legal Basis)**
- **건설기술진흥법 제27조**: 건설공사 품질관리 및 결재 절차 규정
- **산업안전보건법 제36조**: 안전보건관리 조직 및 결재체계 구축
- **건설산업기본법 제30조**: 건설업체 내부 결재 시스템 관리

#### **결재 라인 삭제 규정 (Approval Line Deletion Regulations)**
1. **시공사 권한 관리**: OWNER/CO_OWNER/MANAGER 등급만 삭제 권한 보유
2. **고정(Pin) 상태 보호**: 주결재라인(pinState=true) 삭제 금지
3. **계단식 삭제**: 결재 아이템(승인자) 먼저 삭제 후 결재 라인 삭제
4. **감사 추적**: 소프트 삭제(soft delete)를 통한 데이터 보존

#### **건설현장 결재 카테고리 (Construction Site Approval Categories)**
- **RISK_ASSESSMENT**: 위험성평가 (연 1회 이상 의무 실시)
- **TBM**: Tool Box Meeting (일일 안전교육)
- **SAFETY_EDUCATION**: 안전교육 (신규 8시간, 변경시 2시간)
- **WORK_PLAN**: 작업계획서 (착공 전 제출)
- **RISK_ASSESSMENT_MEETING_RECORD**: 위험성평가 회의록

### **데이터 보존 정책 (Data Retention Policy)**
- **결재 기록 보존**: 3년간 보존 (산업안전보건법 준수)
- **소프트 삭제**: 데이터 완전 삭제 없이 삭제 플래그 설정
- **감사 로그**: 누가, 언제, 무엇을 삭제했는지 추적 가능

---

## 🔐 인증 및 권한

### **Required Authentication**
```
Authorization: Bearer {JWT_TOKEN}
```

### **Required Roles & Permissions**
| 대상 | 허용 권한 | 권한 순위 |
|------|-----------|-----------|
| **Contractor** | OWNER, CO_OWNER, MANAGER | 0 (최우선) |
| **TongPlace** | OWNER, CO_OWNER, MANAGER | 1 |

### **권한 확인 로직**
1. JWT 토큰 유효성 검증
2. 사용자 권한 계층 구조 확인
3. 현장(tongPlace) 접근 권한 검증
4. 시공사(contractor) 관리 권한 확인

---

## 📥 Request Parameters

### **Path Parameters**
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | string | ✅ | 현장 고유 식별자 | UUID v4 format |
| `approvalLineUUID` | string | ✅ | 결재 라인 고유 식별자 | UUID v4 format |

### **Request Example**
```bash
DELETE /v1/approval-lines/contractors/550e8400-e29b-41d4-a716-446655440000/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📤 Response Format

### **Success Response (200 OK)**
```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "category": "RISK_ASSESSMENT",
  "name": "안전 위험성평가 결재라인",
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

### **Response Fields**
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | 삭제된 결재 라인 고유 식별자 |
| `category` | string | 결재 라인 카테고리 (RISK_ASSESSMENT, TBM, etc.) |
| `name` | string | 결재 라인 명칭 |
| `pinState` | boolean | 고정 상태 (항상 false, 고정 상태는 삭제 불가) |
| `tongPlace` | string | 현장 UUID |
| `contractorUUID` | string | 시공사 UUID |
| `partnerCompanyUUID` | string | 협력사 UUID (시공사 결재라인에서는 null) |
| `approvalItemList` | array | 빈 배열 (아이템들은 삭제 과정에서 제거됨) |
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
**발생 원인**: 고정(pin) 상태인 결재 라인 삭제 시도

### **401 Unauthorized**
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```
**발생 원인**: JWT 토큰 누락 또는 유효하지 않음

### **403 Forbidden**
```json
{
  "message": "Forbidden resource",
  "error": "Forbidden",
  "statusCode": 403
}
```
**발생 원인**: 삭제 권한 부족 (OWNER/CO_OWNER/MANAGER 아님)

### **404 Not Found**
```json
{
  "message": "Not Found Response. approval list.",
  "error": "Not Found",
  "statusCode": 404
}
```
**발생 원인**: 존재하지 않는 결재 라인 UUID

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
**발생 원인**: 유효하지 않은 UUID 형식

### **500 Internal Server Error**
```json
{
  "message": "Internal server error",
  "statusCode": 500
}
```
**발생 원인**: 서버 내부 오류, 데이터베이스 연결 실패 등

---

## 🔄 Business Logic Flow

### **삭제 프로세스 (Deletion Process)**

```mermaid
graph TD
    A[DELETE Request] --> B{JWT Token Valid?}
    B -->|No| C[401 Unauthorized]
    B -->|Yes| D{User Permission Check}
    D -->|No| E[403 Forbidden]
    D -->|Yes| F[Find Approval Line]
    F -->|Not Found| G[404 Not Found]
    F -->|Found| H{Check Pin State}
    H -->|pinState = true| I[400 Bad Request]
    H -->|pinState = false| J[Start Transaction]
    J --> K[Delete Approval Items]
    K --> L[Soft Delete Approval Line]
    L --> M[Commit Transaction]
    M --> N[Return Deleted Data]
```

### **중요 비즈니스 규칙 (Important Business Rules)**

1. **계단식 삭제 (Cascade Deletion)**
   ```typescript
   // 1단계: 결재 아이템들 먼저 삭제
   const removeApprovalItems = await Promise.all(
     approvalLine.approvalItemList.map(item => 
       this.approvalItemsService.removeApproveItem(item.uuid, queryRunner)
     )
   );
   
   // 2단계: 결재 라인 삭제
   const afterRemoved = await this.approvalLinesService.removeApprovalLine(
     params, queryRunner
   );
   ```

2. **고정 상태 보호 (Pin State Protection)**
   - pinState가 true인 결재 라인은 삭제 불가
   - 주결재라인 보호로 업무 연속성 보장

3. **소프트 삭제 (Soft Delete)**
   - 물리적 삭제 대신 deletedAt 필드 설정
   - 감사 추적 및 데이터 복구 가능

4. **트랜잭션 보장 (Transaction Guarantee)**
   - 모든 삭제 작업이 하나의 트랜잭션 내에서 실행
   - 실패시 전체 작업 롤백

---

## 🧪 Testing Scenarios

### **Positive Test Cases**

#### **TC-001: 정상적인 결재 라인 삭제**
```bash
# Given: pinState가 false인 시공사 결재 라인 존재
# When: DELETE 요청 전송
curl -X DELETE \
  http://localhost:3000/v1/approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID} \
  -H "Authorization: Bearer {valid_token}"

# Then: 200 OK with deleted approval line data
```

#### **TC-002: 권한 있는 사용자의 삭제 요청**
```bash
# Given: OWNER 권한을 가진 사용자
# When: 해당 시공사의 결재 라인 삭제 요청
# Then: 성공적으로 삭제 완료
```

### **Negative Test Cases**

#### **TC-003: 고정 상태 결재 라인 삭제 시도**
```bash
# Given: pinState가 true인 결재 라인
# When: DELETE 요청 전송
# Then: 400 Bad Request "Can't remove pin approval line"
```

#### **TC-004: 권한 없는 사용자 삭제 시도**
```bash
# Given: 일반 작업자 권한의 사용자
# When: DELETE 요청 전송  
# Then: 403 Forbidden
```

#### **TC-005: 존재하지 않는 결재 라인 삭제**
```bash
# Given: 존재하지 않는 approvalLineUUID
# When: DELETE 요청 전송
# Then: 404 Not Found
```

#### **TC-006: 잘못된 UUID 형식**
```bash
# Given: 유효하지 않은 UUID 형식
# When: DELETE 요청 전송
# Then: 422 Unprocessable Entity
```

---

## 📚 Related APIs

### **관련 결재 라인 API**
- `POST /v1/approval-lines/{tongPlaceUUID}` - 결재 라인 생성
- `GET /v1/approval-lines/{tongPlaceUUID}` - 결재 라인 조회
- `PATCH /v1/approval-lines/update-pin-state` - 고정 상태 변경
- `DELETE /v1/approval-lines/partner-companies/{tongPlaceUUID}/{approvalLineUUID}` - 협력사 결재 라인 삭제

### **관련 결재 아이템 API**
- `POST /v1/approval-items` - 결재 아이템 생성
- `GET /v1/approval-items` - 결재 아이템 조회
- `DELETE /v1/approval-items` - 결재 아이템 삭제

---

## 📖 Additional Notes

### **한국 건설업 특화 고려사항**

#### **KOSHA 규정 준수 (KOSHA Compliance)**
- 위험성평가 결재 라인 삭제시 대체 승인 경로 필수 확보
- 안전교육 결재 기록은 법정 보존기간(3년) 준수
- 삭제된 결재 라인도 감사 목적으로 복구 가능

#### **건설기술진흥법 연계 (Construction Technology Act Integration)**
- 품질관리 결재 라인 변경시 건설기술자 자격 재검증
- 시공계획서 승인 경로 삭제시 발주처 승인 필요
- 준공검사 결재 라인 보호를 위한 추가 권한 확인

#### **디지털 트랜스포메이션 (Digital Transformation)**
- 모바일 앱에서의 결재 라인 관리 지원
- 실시간 알림을 통한 결재 라인 변경 통보
- 블록체인 기반 결재 이력 무결성 보장

### **운영상 주의사항**
1. **삭제 전 확인**: 해당 결재 라인을 사용하는 진행 중인 결재 건 확인
2. **대체 결재 라인**: 삭제 전 대체 결재 라인 구성 완료
3. **이해관계자 통보**: 결재 라인 변경사항을 관련자들에게 사전 통보
4. **복구 계획**: 잘못 삭제된 경우의 복구 절차 수립

---

**문서 버전 히스토리**
- v1.0 (2025-08-31): 초기 문서 작성 및 한국 건설업 컨텍스트 적용
- 다음 업데이트 예정: 2025-12-01 (관련 법령 개정사항 반영)

---

*이 문서는 한국 건설업 특화 컨텍스트를 포함하여 KOSHA 산업안전보건법, 건설기술진흥법, 건설산업기본법, 개인정보보호법 등 관련 규정을 준수합니다.*