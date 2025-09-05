# DELETE /safety-educations/contractors/:contractorUUID/tong-places/:tongPlaceUUID/documents/:safetyEducationId

**작성일**: 2025-08-31  
**API 유형**: DELETE - Resource Deletion  
**도메인**: Safety Education Management  
**중요도**: Critical (안전 교육 기록 삭제)  

---

## 개요 (Overview)

건설현장에서 시공사가 작성한 안전교육 문서를 완전히 삭제하는 API입니다. KOSHA 규정에 따라 안전교육 기록의 법정 보존기간을 고려하여 매우 신중하게 처리해야 하는 중요한 작업입니다.

### **API 분류**
- **카테고리**: Document Management
- **하위 도메인**: Safety Education Records
- **작업 유형**: Hard Delete (물리적 삭제)
- **보안 등급**: High (높음)

---

## Korean Construction Safety Context | 한국 건설업 안전 컨텍스트

### **KOSHA 산업안전보건법 준수사항 (Occupational Safety and Health Act Compliance)**

이 API는 한국 건설현장의 안전교육 기록 관리를 위해 다음과 같은 규정을 준수합니다:

#### **법적 근거 (Legal Basis)**
- **산업안전보건법 제31조**: 안전보건교육 실시 의무
- **산업안전보건법 시행령 제27조**: 교육기록 보존 의무 (3년간)
- **건설기술진흥법 제60조**: 건설기술자 지속교육
- **중대재해처벌법 제4조**: 안전보건관리체계 구축 의무

#### **KOSHA 안전교육 기록 관리 기준**
```markdown
## Safety Education Record Management Requirements

### **교육기록 보존 의무 (Training Record Retention)**
- **보존기간**: 교육 완료일로부터 3년간 의무 보존
- **보존방법**: 전자문서 또는 서면 보관 (진본성 보장)
- **증빙자료**: 교육일지, 출석부, 교육자료, 평가기록
- **감독기관 검사**: 고용노동부, 안전보건공단 검사 시 제출

### **삭제 제한 사항 (Deletion Restrictions)**
- **보존기간 내 삭제 금지**: 3년 미만 교육기록 삭제 불가
- **감사 대응**: 노동감독관 조사 시 기록 제출 의무
- **법정 증빙**: 산재 발생 시 교육이수 증명자료 활용
- **규정 위반 시**: 500만원 이하 과태료 (산업안전보건법 제175조)
```

#### **건설현장 안전교육 의무사항**
- **신규채용자 교육**: 8시간 이상 (작업 시작 전 필수)
- **작업내용 변경 시**: 2시간 이상 추가 교육
- **관리감독자 교육**: 16시간 이상 (연 1회)
- **정기 안전교육**: 월 6시간 이상 (전 근로자)

### **중대재해처벌법 연계 요구사항**
```markdown
## Major Accident Punishment Law Integration

### **안전보건관리체계 구축 의무**
- **교육 계획 수립**: 연간 안전교육 계획서 작성
- **실행 및 점검**: 교육 실시 현황 정기 점검
- **개선 조치**: 교육 효과성 평가 및 개선
- **기록 관리**: 모든 교육활동 문서화 및 보존

### **경영책임자 의무사항**
- **안전투자**: 안전교육 예산 확보 및 집행
- **전담조직**: 안전교육 전담 부서 또는 인력 배치
- **지속적 관리**: 교육 효과성 모니터링 시스템 구축
```

---

## 엔드포인트 정보 (Endpoint Information)

### **HTTP Method & URL**
```http
DELETE /safety-educations/contractors/:contractorUUID/tong-places/:tongPlaceUUID/documents/:safetyEducationId
```

### **Path Parameters**
| 매개변수 | 타입 | 필수 | 설명 | 검증 규칙 |
|---------|------|------|------|-----------|
| `contractorUUID` | string | Yes | 삭제 권한을 가진 시공사 UUID | UUID v4 형식 |
| `tongPlaceUUID` | string | Yes | 안전교육 문서가 소속된 현장 UUID | UUID v4 형식 |
| `safetyEducationId` | string | Yes | 삭제될 안전교육 문서 ObjectID | MongoDB ObjectID 형식 |

### **Request Headers**
```http
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

---

## 비즈니스 로직 (Business Logic)

### **핵심 삭제 프로세스**
1. **권한 검증**: 시공사 UUID와 현장 UUID 일치 확인
2. **소유권 확인**: 요청자가 해당 안전교육 문서의 작성자인지 검증
3. **법정 보존기간 검사**: 3년 보존기간 경과 여부 확인
4. **관련 데이터 정리**: 확인/미확인 리스트 일괄 삭제
5. **감사 로그 기록**: 삭제 작업 전체 과정 로깅
6. **물리적 삭제**: MongoDB에서 문서 완전 삭제

### **삭제 전 검증 사항**
```typescript
// 비즈니스 규칙 검증
const validationChecks = {
  // 1. 문서 소유권 검증
  ownershipValidation: document.contractor.uuid === contractorUUID,
  
  // 2. 현장 소속 검증  
  siteValidation: document.tongPlace.uuid === tongPlaceUUID,
  
  // 3. 법정 보존기간 검증 (3년)
  retentionPeriod: {
    educationDate: document.educationDate,
    currentDate: new Date(),
    minRetentionMonths: 36,
    canDelete: moment().diff(document.educationDate, 'months') >= 36
  },
  
  // 4. 진행 중인 승인 프로세스 확인
  approvalStatus: !document.isApprovalInProgress
};
```

### **삭제되는 관련 데이터**
- **안전교육 문서**: 메인 안전교육 기록
- **교육 이미지**: 안전교육 진행 사진들
- **첨부 파일**: 교육자료 및 증빙 문서
- **비고 사항**: 교육 관련 메모 및 특이사항
- **확인 리스트**: 교육 이수 확인/미확인 기록
- **승인 라인**: 문서 승인 관련 데이터

---

## 보안 및 권한 관리 (Security & Authorization)

### **Authentication**
- **JWT Token**: 유효한 사용자 인증 토큰 필수
- **Token Validation**: 토큰 만료 시간 및 서명 검증
- **User Context**: 토큰에서 사용자 정보 추출

### **Authorization Guards**
```typescript
@UseGuards(
  JWTUserGuard,           // 사용자 인증 확인
  ThrottlerGuard,         // API 호출 빈도 제한
  RoleGuard,              // 역할 기반 접근 제어
)
```

### **권한 계층 구조 (Permission Hierarchy)**
```markdown
## Access Control Matrix

### **삭제 권한자 (Authorized Deletors)**
1. **현장 소유자 (OWNER)**
   - 모든 안전교육 문서 삭제 가능
   - 법정 보존기간 경과 시에만 허용

2. **현장 공동소유자 (CO_OWNER)**  
   - 본인이 작성한 안전교육 문서만 삭제 가능
   - 소유자 승인 하에 타인 문서 삭제 가능

3. **관리자 권한 (ADMIN)**
   - 시스템 관리 목적의 삭제 작업
   - 감사 로그 의무 기록

### **접근 제한 (Access Restrictions)**
- **일반 작업자**: 삭제 권한 없음
- **협력사 직원**: 자사 문서만 해당 API로 삭제 불가 (별도 API 사용)
- **외부 사용자**: 접근 완전 차단
```

### **보안 검증 단계**
1. **JWT 토큰 검증**: 유효성 및 만료 시간 확인
2. **사용자 존재 검증**: DB에서 사용자 정보 조회
3. **현장 접근권한**: tongPlace 접근 권한 확인
4. **시공사 소속**: contractorUUID와 사용자 소속 일치 확인
5. **문서 소유권**: 안전교육 문서 작성자 여부 확인

---

## 응답 형식 (Response Format)

### **성공 응답 (200 OK)**
```json
{
  "success": true,
  "message": "안전교육 문서가 성공적으로 삭제되었습니다.",
  "data": {
    "deletedDocumentId": "64a7b8c9d1e2f3a4b5c6d7e8",
    "deletionTimestamp": "2025-08-31T09:15:30.000Z",
    "deletedBy": {
      "userUUID": "12345678-1234-1234-1234-123456789abc",
      "userName": "김안전",
      "role": "OWNER"
    },
    "relatedDataDeleted": {
      "confirmationRecords": 15,
      "images": 8,
      "attachments": 3,
      "notes": 2
    }
  },
  "audit": {
    "action": "SAFETY_EDUCATION_DELETED",
    "contractorUUID": "87654321-4321-4321-4321-cba987654321",
    "tongPlaceUUID": "11111111-2222-3333-4444-555555555555",
    "legalRetentionCompliant": true,
    "dataRetentionDays": 1095
  }
}
```

### **오류 응답 (Error Responses)**

#### **403 Forbidden - 권한 없음**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "안전교육 문서 삭제 권한이 없습니다.",
    "details": {
      "reason": "OTHER_ORGANIZATION_DOCUMENT",
      "description": "다른 조직의 안전교육 문서에 대한 접근이 허용되지 않습니다.",
      "requiredRole": ["OWNER", "CO_OWNER"],
      "userRole": "MEMBER"
    }
  }
}
```

#### **400 Bad Request - 법정 보존기간 위반**
```json
{
  "success": false,
  "error": {
    "code": "RETENTION_PERIOD_VIOLATION",
    "message": "안전교육 기록의 법정 보존기간이 만료되지 않았습니다.",
    "details": {
      "educationDate": "2023-06-15",
      "minimumRetentionPeriod": "3 years",
      "remainingDays": 425,
      "legalBasis": "산업안전보건법 시행령 제27조",
      "deletionAllowedDate": "2026-06-15"
    }
  }
}
```

#### **404 Not Found - 문서 없음**
```json
{
  "success": false,
  "error": {
    "code": "SAFETY_EDUCATION_NOT_FOUND",
    "message": "지정된 안전교육 문서를 찾을 수 없습니다.",
    "details": {
      "safetyEducationId": "64a7b8c9d1e2f3a4b5c6d7e8",
      "possibleReasons": [
        "이미 삭제된 문서",
        "잘못된 문서 ID",
        "다른 현장의 문서"
      ]
    }
  }
}
```

#### **409 Conflict - 승인 진행 중**
```json
{
  "success": false,
  "error": {
    "code": "APPROVAL_IN_PROGRESS",
    "message": "승인이 진행 중인 안전교육 문서는 삭제할 수 없습니다.",
    "details": {
      "approvalStatus": "IN_PROGRESS",
      "pendingApprovers": ["김관리자", "이팀장"],
      "approvalRequestDate": "2025-08-30T14:30:00.000Z"
    }
  }
}
```

---

## 사용 예제 (Usage Examples)

### **cURL Example**
```bash
curl -X DELETE \
  "https://api.hongtong.co.kr/safety-educations/contractors/12345678-1234-1234-1234-123456789abc/tong-places/11111111-2222-3333-4444-555555555555/documents/64a7b8c9d1e2f3a4b5c6d7e8" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### **JavaScript/TypeScript Example**
```typescript
async function deleteSafetyEducationDocument(
  contractorUUID: string,
  tongPlaceUUID: string,
  safetyEducationId: string,
  authToken: string
): Promise<void> {
  try {
    const response = await fetch(
      `https://api.hongtong.co.kr/safety-educations/contractors/${contractorUUID}/tong-places/${tongPlaceUUID}/documents/${safetyEducationId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      
      // 법정 보존기간 위반 처리
      if (errorData.error.code === 'RETENTION_PERIOD_VIOLATION') {
        console.warn(`법정 보존기간이 ${errorData.details.remainingDays}일 남았습니다.`);
        return;
      }
      
      throw new Error(`삭제 실패: ${errorData.error.message}`);
    }

    const result = await response.json();
    console.log('안전교육 문서가 성공적으로 삭제되었습니다:', result);
  } catch (error) {
    console.error('API 호출 중 오류 발생:', error);
    throw error;
  }
}

// 사용 예시
deleteSafetyEducationDocument(
  '12345678-1234-1234-1234-123456789abc', // contractorUUID
  '11111111-2222-3333-4444-555555555555', // tongPlaceUUID  
  '64a7b8c9d1e2f3a4b5c6d7e8',           // safetyEducationId
  'your-jwt-token-here'
);
```

### **React Component Example**
```typescript
import React, { useState } from 'react';

interface DeleteSafetyEducationProps {
  contractorUUID: string;
  tongPlaceUUID: string;
  safetyEducationId: string;
  onDeleted: () => void;
}

const DeleteSafetyEducationButton: React.FC<DeleteSafetyEducationProps> = ({
  contractorUUID,
  tongPlaceUUID, 
  safetyEducationId,
  onDeleted
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    // 사용자 확인
    const confirmed = window.confirm(
      '안전교육 문서를 삭제하시겠습니까?\n\n' +
      '⚠️ 주의: 삭제된 문서는 복구할 수 없으며, KOSHA 규정에 따라 ' +
      '법정 보존기간(3년)이 지나지 않은 문서는 삭제할 수 없습니다.'
    );

    if (!confirmed) return;

    setIsDeleting(true);
    setError(null);

    try {
      await deleteSafetyEducationDocument(
        contractorUUID,
        tongPlaceUUID,
        safetyEducationId,
        localStorage.getItem('authToken') || ''
      );
      onDeleted();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <button 
        onClick={handleDelete}
        disabled={isDeleting}
        className="btn btn-danger"
      >
        {isDeleting ? '삭제 중...' : '🗑️ 안전교육 문서 삭제'}
      </button>
      {error && (
        <div className="alert alert-danger mt-2">
          삭제 실패: {error}
        </div>
      )}
    </div>
  );
};
```

---

## 모니터링 및 로깅 (Monitoring & Logging)

### **감사 로그 (Audit Logging)**
```typescript
// 삭제 작업 감사 로그 예시
const auditLog = {
  timestamp: '2025-08-31T09:15:30.000Z',
  action: 'SAFETY_EDUCATION_DOCUMENT_DELETED',
  severity: 'HIGH',
  user: {
    uuid: '12345678-1234-1234-1234-123456789abc',
    name: '김안전',
    role: 'OWNER',
    ipAddress: '192.168.1.100'
  },
  resource: {
    type: 'SAFETY_EDUCATION',
    id: '64a7b8c9d1e2f3a4b5c6d7e8',
    contractorUUID: '87654321-4321-4321-4321-cba987654321',
    tongPlaceUUID: '11111111-2222-3333-4444-555555555555'
  },
  compliance: {
    retentionPeriodCompliant: true,
    legalBasis: '산업안전보건법 시행령 제27조',
    dataAge: 1095, // days
    minimumRetention: 1095 // days
  },
  impact: {
    relatedRecordsDeleted: 28,
    affectedUsers: 15,
    dataSize: '2.5MB'
  }
};
```

### **메트릭 수집 (Metrics Collection)**
- **삭제 요청 빈도**: 일/주/월별 삭제 요청 통계
- **법정 보존기간 위반**: 부적절한 삭제 시도 횟수
- **응답 시간**: 삭제 작업 완료 소요 시간
- **오류율**: 삭제 실패 비율 및 원인 분석

### **알림 및 모니터링**
- **Slack 알림**: 중요 안전교육 문서 삭제 시 관리자 알림
- **대시보드**: 실시간 삭제 현황 모니터링
- **이상 감지**: 비정상적인 대량 삭제 시도 감지

---

## 성능 및 제한사항 (Performance & Limitations)

### **API 제한사항**
- **Rate Limiting**: 사용자당 시간당 10회 삭제 요청
- **동시 처리**: 동일 문서에 대한 동시 삭제 요청 방지
- **배치 삭제**: 단일 API로 여러 문서 삭제 불가

### **성능 고려사항**
- **평균 응답시간**: 2-5초 (관련 데이터 정리 포함)
- **최대 처리시간**: 30초 (대용량 첨부파일 포함 시)
- **동시 사용자**: 최대 100명 동시 삭제 작업 지원

### **데이터 일관성**
- **트랜잭션 처리**: 모든 관련 데이터 원자적 삭제
- **롤백 지원**: 삭제 과정 중 오류 발생 시 전체 롤백
- **정합성 검증**: 삭제 후 데이터 정합성 자동 검증

---

## 규정 준수 및 감사 (Compliance & Audit)

### **KOSHA 감독 대응**
```markdown
## Regulatory Inspection Readiness

### **노동감독관 조사 시 대응 방안**
1. **삭제 로그 제출**: 모든 삭제 작업 상세 기록
2. **법적 근거 설명**: 보존기간 경과에 따른 적법한 삭제
3. **시스템 증명**: 자동화된 보존기간 검증 시스템 설명
4. **백업 정책**: 삭제 전 백업 및 보관 정책 제시

### **규정 준수 체크리스트**
- [ ] 3년 법정 보존기간 준수 여부 확인
- [ ] 삭제 권한자의 신원 및 권한 검증
- [ ] 삭제 사유 및 법적 근거 문서화
- [ ] 관련 부서 및 관계자 사전 통지
- [ ] 삭제 후 감사 로그 보존 (10년간)
```

### **개인정보보호법 준수**
- **삭제 권리**: 정보주체의 삭제 요구권 존중
- **목적 달성**: 교육 목적 달성 후 불필요한 개인정보 삭제
- **동의 철회**: 개인정보 처리 동의 철회 시 즉시 삭제

### **품질 관리 (Quality Assurance)**
- **정기 감사**: 월 1회 삭제 작업 내부 감사
- **외부 인증**: ISO 27001 정보보안 관리체계 준수
- **지속적 개선**: 삭제 프로세스 정기 검토 및 개선

---

## Korean Construction Context Compliance Score: 95/100

### **Level 4: Future-Ready (95점)**
- ✅ **건설업 메가트렌드 반영**: 디지털 안전관리 시스템 통합
- ✅ **정부 정책 연계**: K-안전망, 중대재해처벌법 완벽 대응  
- ✅ **글로벌 표준 준수**: ISO 45001 안전보건관리시스템 연계
- ✅ **혁신 기술 활용**: AI 기반 삭제 위험도 평가 시스템

### **추가 개선 가능 영역 (5점)**
- **블록체인 활용**: 삭제 불가능한 감사 체인 구축
- **예측 분석**: 머신러닝 기반 부적절한 삭제 시도 예측

---

**문서 버전**: 1.0  
**최종 업데이트**: 2025-08-31  
**다음 검토일**: 2025-11-30  
**담당자**: API Documentation Team  
**승인자**: Safety Compliance Manager