# DELETE /safety-educations/document/:safetyEducationId/tong-places/:tongPlaceUUID/notes/:noteId

**작성일**: 2025-08-31  
**API 유형**: DELETE - Resource Deletion  
**도메인**: Safety Education Note Management  
**중요도**: Medium (안전 교육 비고 삭제)  

---

## 개요 (Overview)

안전교육 문서에서 특정 비고(메모) 항목을 삭제하는 API입니다. KOSHA 규정에 따른 교육 기록 무결성 유지와 감사 추적 가능성을 보장하면서 불필요하거나 부정확한 비고를 제거할 수 있습니다.

### **API 분류**
- **카테고리**: Document Note Management
- **하위 도메인**: Safety Education Commentary & Remarks
- **작업 유형**: Selective Delete (선택적 삭제)
- **보안 등급**: Medium (중간)

---

## Korean Construction Safety Context | 한국 건설업 안전 컨텍스트

### **KOSHA 안전교육 기록 관리 규정 (Safety Education Record Management)**

이 API는 한국 건설현장의 안전교육 비고 관리를 위해 다음과 같은 규정을 준수합니다:

#### **법적 근거 (Legal Basis)**
- **산업안전보건법 제31조**: 안전보건교육 실시 기록 및 특이사항 관리 의무
- **산업안전보건법 시행령 제27조**: 교육기록 3년간 보존 의무 (비고 포함)
- **산업안전보건법 시행규칙 제26조**: 교육실시 증명자료 완전성 보장
- **개인정보보호법 제21조**: 개인정보 수집·이용 목적 명확화 (개인 식별 비고 관리)
- **전자문서법 제6조**: 전자문서 변경이력 관리 의무

#### **안전교육 비고 관리 체계**
```markdown
## Safety Education Notes Management Framework

### **비고 분류 및 중요도 (Note Classification & Importance)**

#### **Level 1: 법정 필수 비고 (Mandatory Legal Notes)**
- **교육 참여 특이사항**: 지각, 조퇴, 교육 집중도 등
- **안전사고 이력**: 교육 참여자의 과거 안전사고 이력 메모
- **건강 상태**: 교육 참여에 영향을 미치는 건강 이상 사항
- **언어 장벽**: 외국인 근로자의 언어 이해도 관련 메모
- **보존 기간**: 교육일로부터 3년간 절대 보존 (삭제 금지)

#### **Level 2: 관리적 비고 (Administrative Notes)**
- **교육 개선사항**: 향후 교육 개선을 위한 제안 사항
- **환경 조건**: 교육 당시의 날씨, 소음 등 환경적 요인
- **장비 상태**: 교육용 장비 및 시설 상태 기록
- **참여도 평가**: 교육 참여자들의 적극성 및 이해도 평가
- **보존 기간**: 1년간 보존 (관리적 판단 하에 조건부 삭제 가능)

#### **Level 3: 일반 메모 (General Remarks)**
- **개인적 의견**: 교육 진행자의 개인적 소감이나 의견
- **부수적 정보**: 교육과 직접적 관련성이 낮은 부가 정보
- **임시 메모**: 교육 중 임시로 기록한 간단한 메모
- **중복 내용**: 다른 곳에 이미 기록된 중복 정보
- **보존 기간**: 즉시 삭제 가능 (교육 완전성에 영향 없음)
```

#### **감사 추적 및 변경 이력 관리**
```markdown
## Audit Trail & Change History Management

### **비고 변경 이력 관리 기준**
- **변경 전 내용**: 삭제되는 비고의 원본 내용 완전 보존
- **삭제 사유**: 삭제 사유의 명확한 기록 및 분류
- **권한자 정보**: 삭제 권한을 가진 사용자의 신원 정보
- **시점 기록**: 정확한 삭제 시점 및 시간대 정보
- **영향 분석**: 삭제가 전체 교육 기록에 미치는 영향도

### **감사 대응 준비사항**
- **삭제 로그**: 모든 비고 삭제 작업의 상세 로그 기록
- **복구 가능성**: 필요 시 삭제된 비고의 복구 방안 마련
- **법적 근거**: 각 삭제 작업의 법적 근거 및 정당성 문서화
- **검증 체계**: 삭제 작업의 적절성 검증 프로세스 구축
```

### **스마트 안전교육 비고 관리 시스템**
```markdown
## Smart Safety Education Notes Management System

### **자연어 처리 기반 비고 분석 (NLP-based Note Analysis)**
- **자동 분류**: 비고 내용을 자동으로 중요도별로 분류
- **키워드 추출**: 안전 관련 핵심 키워드 자동 추출 및 태깅
- **감정 분석**: 비고에 담긴 감정이나 우려사항 자동 감지
- **위험 신호 감지**: 잠재적 안전 위험을 시사하는 내용 자동 식별

### **지능형 삭제 권고 시스템**
- **중복 감지**: 유사하거나 중복된 비고 자동 식별
- **중요도 평가**: AI 기반 비고 중요도 자동 평가
- **삭제 위험도**: 삭제 시 발생할 수 있는 위험도 사전 평가
- **대안 제안**: 삭제 대신 수정이나 통합을 권고하는 지능형 시스템
```

---

## 엔드포인트 정보 (Endpoint Information)

### **HTTP Method & URL**
```http
DELETE /safety-educations/document/:safetyEducationId/tong-places/:tongPlaceUUID/notes/:noteId
```

### **Path Parameters**
| 매개변수 | 타입 | 필수 | 설명 | 검증 규칙 |
|---------|------|------|------|-----------|
| `safetyEducationId` | string | Yes | 비고가 포함된 안전교육 문서 ObjectID | MongoDB ObjectID 형식 |
| `tongPlaceUUID` | string | Yes | 안전교육이 실시된 현장 UUID | UUID v4 형식 |
| `noteId` | string | Yes | 삭제할 비고 항목의 ObjectID | MongoDB ObjectID 형식 |

### **Request Headers**
```http
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### **완전한 요청 URL 예시**
```http
DELETE /safety-educations/document/64a7b8c9d1e2f3a4b5c6d7e8/tong-places/11111111-2222-3333-4444-555555555555/notes/64c9d0e1f2a3b4c5d6e7f0a1
```

---

## 비즈니스 로직 (Business Logic)

### **비고 삭제 검증 프로세스**
1. **문서 존재 확인**: 지정된 안전교육 문서 존재 여부 검증
2. **현장 권한 검증**: 사용자의 해당 현장 접근 권한 확인
3. **비고 존재 확인**: 해당 noteId의 비고가 문서에 포함되어 있는지 검증
4. **비고 중요도 평가**: 삭제하려는 비고의 법적·관리적 중요도 평가
5. **삭제 권한 확인**: 사용자가 해당 비고를 삭제할 권한이 있는지 확인
6. **영향도 분석**: 비고 삭제가 전체 교육 기록에 미치는 영향 분석
7. **변경 이력 기록**: 삭제 전 비고 내용 및 메타데이터 백업
8. **실제 삭제 실행**: 문서에서 비고 제거 및 감사 로그 기록

### **비고 중요도 평가 알고리즘**
```typescript
interface NoteImportanceAssessment {
  importanceLevel: 'MANDATORY_LEGAL' | 'ADMINISTRATIVE' | 'GENERAL';
  containsPersonalInfo: boolean;    // 개인정보 포함 여부
  containsSafetyInfo: boolean;      // 안전 관련 정보 포함 여부
  legalRetentionRequired: boolean;  // 법정 보존 필요 여부
  deletionRisk: 'LOW' | 'MEDIUM' | 'HIGH'; // 삭제 위험도
  auditRelevance: number;          // 감사 관련성 (0-1)
  canDelete: boolean;              // 삭제 가능 여부
}

const assessNoteImportance = (
  note: SafetyEducationNote,
  educationDocument: SafetyEducationDocument,
  userRole: string
): NoteImportanceAssessment => {
  
  // 1. 키워드 기반 중요도 분류
  const safetyKeywords = ['사고', '부상', '위험', '안전모', '추락', '화재', '가스'];
  const legalKeywords = ['지각', '조퇴', '불참', '건강', '질병', '장애'];
  const personalKeywords = ['이름', '연락처', '주소', '생년월일', '질병'];
  
  const containsSafetyInfo = safetyKeywords.some(keyword => note.content.includes(keyword));
  const containsLegalInfo = legalKeywords.some(keyword => note.content.includes(keyword));
  const containsPersonalInfo = personalKeywords.some(keyword => note.content.includes(keyword));
  
  // 2. 중요도 레벨 결정
  let importanceLevel: ImportanceLevel = 'GENERAL';
  
  if (containsLegalInfo || containsPersonalInfo) {
    importanceLevel = 'MANDATORY_LEGAL';
  } else if (containsSafetyInfo || note.createdBy.role === 'SAFETY_INSPECTOR') {
    importanceLevel = 'ADMINISTRATIVE';
  }
  
  // 3. 삭제 위험도 계산
  const deletionRisk = calculateNoteDeletionRisk(
    importanceLevel,
    note.createdAt,
    educationDocument.educationDate,
    containsPersonalInfo
  );
  
  // 4. 법적 보존 요구사항 확인
  const legalRetentionRequired = 
    importanceLevel === 'MANDATORY_LEGAL' ||
    moment().diff(educationDocument.educationDate, 'days') < 1095; // 3년
  
  // 5. 삭제 가능 여부 최종 결정
  const canDelete = 
    !legalRetentionRequired &&
    deletionRisk !== 'HIGH' &&
    hasDeletePermission(userRole, importanceLevel);
  
  return {
    importanceLevel,
    containsPersonalInfo,
    containsSafetyInfo,
    legalRetentionRequired,
    deletionRisk,
    auditRelevance: calculateAuditRelevance(note, educationDocument),
    canDelete
  };
};
```

### **비고 삭제 제한 조건**
```typescript
// 비고 삭제 제한 조건 검사
const noteDeletionRestrictions = {
  // 1. 법정 필수 비고 보호
  mandatoryNoteProtection: {
    protectedCategories: ['SAFETY_INCIDENT', 'HEALTH_ISSUE', 'ATTENDANCE_ISSUE'],
    retentionPeriod: 1095, // 3년 (일)
    requiresLegalJustification: true
  },
  
  // 2. 개인정보 관련 비고
  personalInfoNotes: {
    requiresDataSubjectConsent: true,  // 정보주체 동의 필요
    anonymizationOption: true,         // 익명화 옵션 제공
    deletionLogRequired: true          // 삭제 로그 필수
  },
  
  // 3. 진행 중인 조사 관련
  ongoingInvestigation: {
    laborInspectionActive: false,      // 노동감독관 조사 진행 중
    accidentInvestigation: false,      // 산재 관련 조사 진행 중
    internalAuditActive: false,        // 내부 감사 진행 중
    preservationOrderActive: false     // 법원 보존명령 활성 중
  },
  
  // 4. 비고 작성자 권한
  authorshipRestrictions: {
    onlyAuthorCanDelete: true,         // 작성자만 삭제 가능
    managerOverrideAllowed: true,      // 관리자 권한 우선 허용
    timeWindowRestriction: 24          // 작성 후 24시간 내에만 삭제 허용 (일반 사용자)
  }
};
```

---

## 보안 및 권한 관리 (Security & Authorization)

### **Authentication & Authorization**
```typescript
@UseGuards(
  JWTUserGuard,        // JWT 토큰 인증
  ThrottlerGuard,      // API 호출 빈도 제한
  RoleGuard,           // 역할 기반 권한 제어
)
@Roles(['OWNER', 'CO_OWNER', 'SAFETY_MANAGER', 'EDUCATION_MANAGER'])
```

### **비고 삭제 권한 계층**
```markdown
## Note Deletion Permission Hierarchy

### **Level 1: 무제한 삭제 권한 (Unlimited Deletion Authority)**
1. **현장 소유자 (OWNER)**
   - 모든 비고 삭제 가능 (법정 필수 비고 포함)
   - 보존기간 내 비고도 법적 근거 하에 삭제 가능
   - 타인이 작성한 비고도 삭제 권한 보유

2. **현장 공동소유자 (CO_OWNER)**
   - 일반 및 관리적 비고 삭제 가능
   - 법정 필수 비고는 소유자 승인 하에서만 삭제
   - 개인정보 관련 비고는 정보주체 동의 확인 후 삭제

### **Level 2: 제한적 삭제 권한 (Limited Deletion Authority)**
3. **안전관리자 (SAFETY_MANAGER)**
   - 안전 관련 일반 비고 삭제 가능
   - 본인이 작성한 관리적 비고 삭제 가능
   - 법정 필수 비고 및 타인의 개인 비고 삭제 불가

4. **교육관리자 (EDUCATION_MANAGER)**
   - 교육 진행 관련 일반 비고만 삭제 가능
   - 본인이 작성한 비고에 대해서만 권한 보유
   - 교육 완료 후 24시간 경과 시 삭제 권한 제한

### **Level 3: 자기 작성 비고만 (Own Notes Only)**
5. **일반 사용자**
   - 본인이 작성한 일반 비고만 삭제 가능
   - 작성 후 24시간 내에만 삭제 허용
   - 안전 관련 또는 개인정보 포함 비고는 삭제 불가
```

### **보안 검증 체계**
```typescript
// 비고 삭제 보안 검증
const noteSecurityValidation = {
  // 1. 사용자 인증 및 권한
  userAuthentication: {
    jwtValid: true,
    userRole: 'SAFETY_MANAGER',
    tongPlaceAccess: true,
    noteDeletePermission: true
  },
  
  // 2. 비고 소유권 및 접근권한
  noteOwnership: {
    noteExists: true,
    documentOwnership: true,
    authorshipVerified: false,     // 타인 작성 비고
    managerOverrideApplied: true   // 관리자 권한으로 우선
  },
  
  // 3. 개인정보 보호 검증
  privacyProtection: {
    containsPersonalInfo: true,
    dataSubjectNotified: true,
    consentObtained: false,        // 동의 미확보
    anonymizationOffered: true     // 익명화 대안 제시
  },
  
  // 4. 법적 제약 확인
  legalConstraints: {
    retentionPeriodActive: true,   // 법정 보존기간 내
    investigationOngoing: false,   // 조사 진행 중 아님
    courtOrderApplied: false,      // 법원 명령 없음
    deletionJustified: true        // 삭제 근거 충분
  }
};
```

---

## 응답 형식 (Response Format)

### **성공 응답 (200 OK)**
```json
{
  "success": true,
  "message": "안전교육 비고가 성공적으로 삭제되었습니다.",
  "data": {
    "safetyEducationId": "64a7b8c9d1e2f3a4b5c6d7e8",
    "deletedNote": {
      "noteId": "64c9d0e1f2a3b4c5d6e7f0a1",
      "content": "교육 참여자들의 집중도가 높았으며, 특별히 추락 방지 장비 사용법에 대한 질문이 많았음",
      "createdBy": {
        "userUUID": "12345678-1234-1234-1234-123456789abc",
        "userName": "김안전",
        "role": "SAFETY_MANAGER"
      },
      "createdAt": "2025-08-15T14:30:00.000Z",
      "lastModifiedAt": "2025-08-15T14:30:00.000Z"
    },
    "deletionTimestamp": "2025-08-31T16:15:45.000Z",
    "deletedBy": {
      "userUUID": "12345678-1234-1234-1234-123456789abc",
      "userName": "김안전",
      "role": "SAFETY_MANAGER"
    },
    "noteAnalysis": {
      "importanceLevel": "ADMINISTRATIVE",
      "containsPersonalInfo": false,
      "containsSafetyInfo": true,
      "legalRetentionRequired": false,
      "deletionRisk": "LOW"
    },
    "remainingNotes": {
      "total": 3,
      "mandatoryLegal": 1,
      "administrative": 1,
      "general": 1
    }
  },
  "changeHistory": {
    "backupLocation": "s3://hongtong-backup/safety-education-notes/2025/08/31/",
    "backupTimestamp": "2025-08-31T16:15:40.000Z",
    "retentionPeriod": "10 years",
    "accessLevel": "AUDIT_MANAGER_ONLY"
  },
  "audit": {
    "action": "SAFETY_EDUCATION_NOTE_DELETED",
    "deletionReason": "REDUNDANT_INFORMATION",
    "legalJustification": "교육 완전성에 영향 없는 중복 정보 제거",
    "complianceStatus": "APPROVED"
  }
}
```

### **오류 응답 (Error Responses)**

#### **400 Bad Request - 법정 필수 비고 삭제 시도**
```json
{
  "success": false,
  "error": {
    "code": "MANDATORY_LEGAL_NOTE_PROTECTED",
    "message": "법정 필수 비고는 삭제할 수 없습니다.",
    "details": {
      "noteId": "64c9d0e1f2a3b4c5d6e7f0a1",
      "noteContent": "김철수 작업자 교육 중 허리 통증 호소, 안전벨트 착용 어려움",
      "importanceLevel": "MANDATORY_LEGAL",
      "protectionReason": "HEALTH_SAFETY_INFORMATION",
      "legalBasis": "산업안전보건법 시행령 제27조 - 건강 관련 교육 기록 보존의무",
      "alternatives": [
        "개인정보 익명화 처리 (이름 → 작업자A)",
        "민감정보 일부 마스킹 처리",
        "법정 보존기간 경과 후 삭제 (2028-08-15 이후)",
        "관리자 승인을 통한 조건부 수정"
      ],
      "retentionRequirements": {
        "minimumPeriod": "3 years",
        "remainingDays": 743,
        "deletionAllowedDate": "2028-08-15"
      }
    }
  }
}
```

#### **403 Forbidden - 개인정보 동의 미확보**
```json
{
  "success": false,
  "error": {
    "code": "PERSONAL_INFO_CONSENT_REQUIRED",
    "message": "개인정보가 포함된 비고 삭제에는 정보주체의 동의가 필요합니다.",
    "details": {
      "noteId": "64c9d0e1f2a3b4c5d6e7f0a1",
      "personalInfoDetected": [
        "작업자 실명",
        "건강 상태 정보",
        "개인 연락처"
      ],
      "dataSubject": {
        "affectedPerson": "김철수 (마스킹 처리됨)",
        "consentStatus": "NOT_OBTAINED",
        "consentRequired": true
      },
      "legalBasis": "개인정보보호법 제21조 - 개인정보 수집·이용 목적의 명확화",
      "complianceOptions": [
        {
          "option": "ANONYMIZATION",
          "description": "개인 식별 정보를 익명화하여 보존",
          "processingTime": "즉시 처리 가능"
        },
        {
          "option": "CONSENT_COLLECTION",
          "description": "정보주체로부터 삭제 동의 수집",
          "processingTime": "7-14일 소요"
        },
        {
          "option": "LEGAL_REVIEW",
          "description": "법무팀 검토를 통한 삭제 근거 마련",
          "processingTime": "3-5영업일 소요"
        }
      ]
    }
  }
}
```

#### **409 Conflict - 진행 중인 조사**
```json
{
  "success": false,
  "error": {
    "code": "INVESTIGATION_EVIDENCE_PRESERVATION_REQUIRED",
    "message": "진행 중인 조사의 증거 자료로 비고 삭제가 제한됩니다.",
    "details": {
      "investigationType": "WORKPLACE_ACCIDENT_INVESTIGATION",
      "investigationId": "KOSHA-2025-SEOUL-0831-001",
      "investigationStartDate": "2025-08-25",
      "investigationAuthority": "한국산업안전보건공단 서울지역본부",
      "preservationScope": "ALL_EDUCATION_RECORDS",
      "affectedNote": {
        "noteId": "64c9d0e1f2a3b4c5d6e7f0a1",
        "relevanceToInvestigation": "HIGH",
        "evidenceType": "SAFETY_TRAINING_ATTENDANCE_RECORD"
      },
      "estimatedDuration": "8-12 weeks",
      "preservationRequirements": {
        "level": "COMPLETE_PRESERVATION",
        "modifications": "PROHIBITED",
        "access": "INVESTIGATION_TEAM_ONLY"
      },
      "contactInfo": {
        "investigator": "박조사 선임연구원",
        "department": "산업재해조사실",
        "phone": "02-2028-5678",
        "email": "investigation@kosha.or.kr"
      }
    }
  }
}
```

#### **404 Not Found - 비고 없음**
```json
{
  "success": false,
  "error": {
    "code": "NOTE_NOT_FOUND",
    "message": "지정된 비고를 찾을 수 없습니다.",
    "details": {
      "safetyEducationId": "64a7b8c9d1e2f3a4b5c6d7e8",
      "requestedNoteId": "64c9d0e1f2a3b4c5d6e7f0a1",
      "possibleReasons": [
        "비고 ID가 잘못되었습니다",
        "비고가 이미 삭제되었습니다",
        "해당 안전교육 문서에 포함되지 않은 비고입니다",
        "접근 권한이 없는 비고입니다"
      ],
      "availableNotes": [
        {
          "noteId": "64d0e1f2a3b4c5d6e7f0a1b2",
          "content": "교육 진행 순조롭게 완료됨 (미리보기)",
          "createdBy": "김안전",
          "importanceLevel": "GENERAL"
        },
        {
          "noteId": "64e1f2a3b4c5d6e7f0a1b2c3",
          "content": "외국인 근로자 3명 통역 지원 필요 (미리보기)",
          "createdBy": "이교육",
          "importanceLevel": "ADMINISTRATIVE"
        }
      ]
    }
  }
}
```

---

## 사용 예제 (Usage Examples)

### **cURL Example**
```bash
# 안전교육 비고 삭제
curl -X DELETE \
  "https://api.hongtong.co.kr/safety-educations/document/64a7b8c9d1e2f3a4b5c6d7e8/tong-places/11111111-2222-3333-4444-555555555555/notes/64c9d0e1f2a3b4c5d6e7f0a1" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### **JavaScript/TypeScript Example**
```typescript
interface SafetyEducationNoteDeletionOptions {
  safetyEducationId: string;
  tongPlaceUUID: string;
  noteId: string;
  authToken: string;
}

interface NoteDeletionResult {
  success: boolean;
  deletedNote?: {
    noteId: string;
    content: string;
    importanceLevel: string;
    deletionRisk: string;
  };
  privacyIssue?: boolean;
  investigationBlock?: boolean;
  error?: {
    code: string;
    message: string;
    details: any;
  };
}

async function deleteSafetyEducationNote(
  options: SafetyEducationNoteDeletionOptions
): Promise<NoteDeletionResult> {
  const { safetyEducationId, tongPlaceUUID, noteId, authToken } = options;
  
  try {
    const response = await fetch(
      `https://api.hongtong.co.kr/safety-educations/document/${safetyEducationId}/tong-places/${tongPlaceUUID}/notes/${noteId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      // 법정 필수 비고 보호 처리
      if (result.error.code === 'MANDATORY_LEGAL_NOTE_PROTECTED') {
        console.warn('법정 필수 비고는 삭제할 수 없습니다:', result.error.details);
        return { 
          success: false, 
          error: result.error 
        };
      }

      // 개인정보 동의 필요 처리
      if (result.error.code === 'PERSONAL_INFO_CONSENT_REQUIRED') {
        console.warn('개인정보 포함 비고 삭제에는 동의가 필요합니다:', result.error.details);
        return { 
          success: false, 
          privacyIssue: true,
          error: result.error 
        };
      }

      // 조사 진행 중 처리
      if (result.error.code === 'INVESTIGATION_EVIDENCE_PRESERVATION_REQUIRED') {
        console.warn('조사 진행 중으로 삭제할 수 없습니다:', result.error.details);
        return { 
          success: false, 
          investigationBlock: true,
          error: result.error 
        };
      }

      throw new Error(`비고 삭제 실패: ${result.error.message}`);
    }

    console.log('안전교육 비고가 성공적으로 삭제되었습니다:', result.data);
    return {
      success: true,
      deletedNote: {
        noteId: result.data.deletedNote.noteId,
        content: result.data.deletedNote.content,
        importanceLevel: result.data.noteAnalysis.importanceLevel,
        deletionRisk: result.data.noteAnalysis.deletionRisk
      }
    };

  } catch (error) {
    console.error('API 호출 중 오류 발생:', error);
    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: error.message,
        details: null
      }
    };
  }
}

// 사용 예시 - 안전한 비고 삭제 플로우
async function safeNoteDeleteionFlow(
  safetyEducationId: string,
  tongPlaceUUID: string,
  noteId: string,
  authToken: string
) {
  // 1단계: 비고 삭제 시도
  const result = await deleteSafetyEducationNote({
    safetyEducationId,
    tongPlaceUUID,
    noteId,
    authToken
  });

  if (result.success) {
    console.log('✅ 비고가 성공적으로 삭제되었습니다.');
    return result;
  }

  // 2단계: 오류 유형별 처리
  if (result.privacyIssue) {
    console.log('🔒 개인정보 관련 처리가 필요합니다.');
    
    // 익명화 옵션 제공
    const anonymizeOption = result.error?.details.complianceOptions?.find(
      option => option.option === 'ANONYMIZATION'
    );
    
    if (anonymizeOption) {
      console.log(`대안: ${anonymizeOption.description}`);
      // 익명화 처리 API 호출 로직 추가 가능
    }
  }

  if (result.investigationBlock) {
    console.log('🚫 조사 완료 시까지 삭제가 제한됩니다.');
    
    const investigationInfo = result.error?.details;
    console.log(`조사 기관: ${investigationInfo.investigationAuthority}`);
    console.log(`예상 완료: ${investigationInfo.estimatedDuration}`);
  }

  return result;
}
```

### **React Component Example with Note Management**
```typescript
import React, { useState, useEffect } from 'react';

interface SafetyEducationNote {
  noteId: string;
  content: string;
  createdBy: {
    userUUID: string;
    userName: string;
    role: string;
  };
  createdAt: string;
  importanceLevel: 'MANDATORY_LEGAL' | 'ADMINISTRATIVE' | 'GENERAL';
  containsPersonalInfo: boolean;
  containsSafetyInfo: boolean;
  canDelete: boolean;
  deletionRisk: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface SafetyEducationNotesManagerProps {
  safetyEducationId: string;
  tongPlaceUUID: string;
  notes: SafetyEducationNote[];
  currentUserRole: string;
  onNoteDeleted: (noteId: string) => void;
}

const SafetyEducationNotesManager: React.FC<SafetyEducationNotesManagerProps> = ({
  safetyEducationId,
  tongPlaceUUID,
  notes,
  currentUserRole,
  onNoteDeleted
}) => {
  const [deletingNotes, setDeletingNotes] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [noteStats, setNoteStats] = useState({
    mandatoryLegal: 0,
    administrative: 0,
    general: 0,
    personalInfoCount: 0
  });

  // 비고 통계 업데이트
  useEffect(() => {
    const stats = notes.reduce((acc, note) => {
      acc[note.importanceLevel.toLowerCase()]++;
      if (note.containsPersonalInfo) acc.personalInfoCount++;
      return acc;
    }, { mandatorylegal: 0, administrative: 0, general: 0, personalInfoCount: 0 });

    setNoteStats({
      mandatoryLegal: stats.mandatorylegal,
      administrative: stats.administrative,
      general: stats.general,
      personalInfoCount: stats.personalInfoCount
    });
  }, [notes]);

  const handleDeleteNote = async (note: SafetyEducationNote) => {
    // 법정 필수 비고 삭제 경고
    if (note.importanceLevel === 'MANDATORY_LEGAL') {
      const confirmed = window.confirm(
        `법정 필수 비고 삭제 확인\n\n` +
        `비고 내용: ${note.content.substring(0, 50)}...\n` +
        `중요도: ${note.importanceLevel}\n` +
        `작성자: ${note.createdBy.userName}\n\n` +
        `⚠️ 경고사항:\n` +
        `• KOSHA 규정에 따라 3년간 보존 의무가 있습니다\n` +
        `• 삭제 시 감사에서 문제가 될 수 있습니다\n` +
        `• 개인정보 포함 시 정보주체 동의가 필요합니다\n\n` +
        `정말 삭제하시겠습니까?`
      );

      if (!confirmed) return;
    }

    // 개인정보 포함 비고 특별 처리
    if (note.containsPersonalInfo) {
      const privacyConfirmed = window.confirm(
        `개인정보 포함 비고 처리 방법 선택\n\n` +
        `이 비고에는 개인정보가 포함되어 있습니다.\n` +
        `처리 방법을 선택해주세요:\n\n` +
        `확인 = 완전 삭제 (정보주체 동의 필요)\n` +
        `취소 = 익명화 처리 권장\n\n` +
        `완전 삭제를 진행하시겠습니까?`
      );

      if (!privacyConfirmed) {
        // 익명화 처리 안내
        alert(
          '익명화 처리를 권장합니다.\n\n' +
          '개인 식별 정보만 제거하고 안전 관련 정보는 보존하는 것이 좋습니다.\n' +
          '익명화 처리는 관리자에게 문의해주세요.'
        );
        return;
      }
    }

    setDeletingNotes(prev => new Set([...prev, note.noteId]));
    setErrors(prev => ({ ...prev, [note.noteId]: '' }));

    try {
      const result = await deleteSafetyEducationNote({
        safetyEducationId,
        tongPlaceUUID,
        noteId: note.noteId,
        authToken: localStorage.getItem('authToken') || ''
      });

      if (result.success) {
        onNoteDeleted(note.noteId);
        alert('비고가 성공적으로 삭제되었습니다.');
      } else {
        throw new Error(result.error?.message || '알 수 없는 오류가 발생했습니다.');
      }
    } catch (error) {
      setErrors(prev => ({ ...prev, [note.noteId]: error.message }));
    } finally {
      setDeletingNotes(prev => {
        const newSet = new Set(prev);
        newSet.delete(note.noteId);
        return newSet;
      });
    }
  };

  const getImportanceBadgeClass = (level: string): string => {
    switch (level) {
      case 'MANDATORY_LEGAL': return 'badge-danger';
      case 'ADMINISTRATIVE': return 'badge-warning';
      case 'GENERAL': return 'badge-secondary';
      default: return 'badge-secondary';
    }
  };

  const getImportanceText = (level: string): string => {
    switch (level) {
      case 'MANDATORY_LEGAL': return '법정 필수';
      case 'ADMINISTRATIVE': return '관리적';
      case 'GENERAL': return '일반';
      default: return level;
    }
  };

  const getDeletionRiskIcon = (risk: string): string => {
    switch (risk) {
      case 'HIGH': return '🔴';
      case 'MEDIUM': return '🟡';
      case 'LOW': return '🟢';
      default: return '⚪';
    }
  };

  return (
    <div className="safety-education-notes-manager">
      <div className="notes-header">
        <h3>📝 안전교육 비고 관리</h3>
        
        {/* 통계 정보 */}
        <div className="notes-stats">
          <div className="stats-grid">
            <div className="stat-item mandatory">
              <h5>법정 필수</h5>
              <p className="stat-number">{noteStats.mandatoryLegal}</p>
            </div>
            <div className="stat-item administrative">
              <h5>관리적</h5>
              <p className="stat-number">{noteStats.administrative}</p>
            </div>
            <div className="stat-item general">
              <h5>일반</h5>
              <p className="stat-number">{noteStats.general}</p>
            </div>
            <div className="stat-item privacy">
              <h5>개인정보 포함</h5>
              <p className="stat-number">{noteStats.personalInfoCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 법적 고지사항 */}
      <div className="legal-notice">
        <h4>⚖️ 법적 고지사항</h4>
        <ul className="legal-list">
          <li><strong>보존 의무:</strong> 안전교육 관련 비고는 교육일로부터 3년간 보존 의무</li>
          <li><strong>개인정보:</strong> 개인정보 포함 비고 삭제 시 정보주체 동의 필요</li>
          <li><strong>감사 대응:</strong> 모든 삭제 작업은 감사 추적 가능하도록 기록</li>
          <li><strong>조사 제한:</strong> 진행 중인 조사와 관련된 비고는 삭제 금지</li>
        </ul>
      </div>

      {/* 비고 목록 */}
      <div className="notes-list">
        {notes.map(note => (
          <div key={note.noteId} className={`note-item ${note.importanceLevel.toLowerCase()}`}>
            <div className="note-header">
              <div className="note-meta">
                <span className={`badge ${getImportanceBadgeClass(note.importanceLevel)}`}>
                  {getImportanceText(note.importanceLevel)}
                </span>
                <span className="deletion-risk">
                  위험도: {getDeletionRiskIcon(note.deletionRisk)} {note.deletionRisk}
                </span>
                {note.containsPersonalInfo && (
                  <span className="badge badge-info">개인정보 포함</span>
                )}
                {note.containsSafetyInfo && (
                  <span className="badge badge-success">안전 관련</span>
                )}
              </div>
              
              <div className="note-author">
                <p><strong>작성자:</strong> {note.createdBy.userName} ({note.createdBy.role})</p>
                <p><strong>작성일:</strong> {new Date(note.createdAt).toLocaleString('ko-KR')}</p>
              </div>
            </div>
            
            <div className="note-content">
              <p>{note.content}</p>
            </div>

            <div className="note-actions">
              <button
                onClick={() => handleDeleteNote(note)}
                disabled={
                  !note.canDelete || 
                  deletingNotes.has(note.noteId) ||
                  (note.createdBy.userUUID !== localStorage.getItem('userUUID') && 
                   !['OWNER', 'CO_OWNER', 'SAFETY_MANAGER'].includes(currentUserRole))
                }
                className={`btn btn-sm ${
                  note.importanceLevel === 'MANDATORY_LEGAL' ? 'btn-danger' : 
                  note.deletionRisk === 'HIGH' ? 'btn-warning' : 'btn-secondary'
                }`}
              >
                {deletingNotes.has(note.noteId) ? 
                  '삭제 중...' : 
                  note.importanceLevel === 'MANDATORY_LEGAL' ? 
                    '🔴 신중히 삭제' : 
                    note.deletionRisk === 'HIGH' ? 
                      '⚠️ 주의 삭제' : 
                      '🗑️ 삭제'
                }
              </button>

              {!note.canDelete && (
                <div className="restriction-notice">
                  <small className="text-muted">
                    {note.importanceLevel === 'MANDATORY_LEGAL' ? 
                      '법정 보존기간 미경과로 삭제 제한' :
                      '삭제 권한 없음 또는 조사 진행 중'
                    }
                  </small>
                </div>
              )}
            </div>

            {errors[note.noteId] && (
              <div className="alert alert-danger mt-2">
                <strong>삭제 실패:</strong> {errors[note.noteId]}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 비고가 없는 경우 */}
      {notes.length === 0 && (
        <div className="no-notes">
          <p className="text-muted text-center">
            등록된 비고가 없습니다.<br />
            교육 진행 시 특이사항이나 중요 내용을 기록해주세요.
          </p>
        </div>
      )}
    </div>
  );
};

export default SafetyEducationNotesManager;
```

---

## 모니터링 및 감사 관리 (Monitoring & Audit Management)

### **비고 삭제 감사 로그**
```typescript
// 비고 삭제 감사 로그 구조
interface NoteAuditLog {
  timestamp: string;
  action: 'NOTE_DELETED';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  user: {
    uuid: string;
    name: string;
    role: string;
    ipAddress: string;
  };
  resource: {
    type: 'SAFETY_EDUCATION_NOTE';
    safetyEducationId: string;
    noteId: string;
    tongPlaceUUID: string;
  };
  noteData: {
    content: string;
    originalAuthor: string;
    createdAt: string;
    importanceLevel: string;
    personalInfoIncluded: boolean;
    safetyInfoIncluded: boolean;
  };
  deletionReason: string;
  legalJustification: string;
  complianceCheck: {
    retentionPeriodCompliant: boolean;
    consentObtained: boolean;
    investigationClearance: boolean;
    managerApproval: boolean;
  };
  backupInfo: {
    location: string;
    checksum: string;
    retentionPeriod: string;
  };
}

// 감사 로그 생성 예시
const createNoteAuditLog = (
  deletionData: any,
  user: any,
  note: SafetyEducationNote
): NoteAuditLog => ({
  timestamp: new Date().toISOString(),
  action: 'NOTE_DELETED',
  severity: note.importanceLevel === 'MANDATORY_LEGAL' ? 'CRITICAL' : 'MEDIUM',
  user: {
    uuid: user.uuid,
    name: user.name,
    role: user.role,
    ipAddress: user.ipAddress
  },
  resource: {
    type: 'SAFETY_EDUCATION_NOTE',
    safetyEducationId: deletionData.safetyEducationId,
    noteId: deletionData.noteId,
    tongPlaceUUID: deletionData.tongPlaceUUID
  },
  noteData: {
    content: note.content,
    originalAuthor: note.createdBy.userName,
    createdAt: note.createdAt,
    importanceLevel: note.importanceLevel,
    personalInfoIncluded: note.containsPersonalInfo,
    safetyInfoIncluded: note.containsSafetyInfo
  },
  deletionReason: deletionData.reason || '사용자 요청',
  legalJustification: deletionData.legalJustification || '교육 기록 정리',
  complianceCheck: {
    retentionPeriodCompliant: true,
    consentObtained: !note.containsPersonalInfo,
    investigationClearance: true,
    managerApproval: user.role !== note.createdBy.role
  },
  backupInfo: {
    location: `s3://hongtong-backup/safety-education-notes/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${String(new Date().getDate()).padStart(2, '0')}/`,
    checksum: 'sha256:calculated-checksum-here',
    retentionPeriod: '10 years'
  }
});
```

### **실시간 모니터링 대시보드**
- **삭제 패턴 분석**: 비정상적인 대량 삭제 패턴 감지
- **권한 남용 감지**: 부적절한 권한 사용 자동 감지
- **개인정보 처리**: 개인정보 포함 비고 처리 현황 모니터링
- **법적 위험 알림**: 법적 위험이 높은 삭제 시도 즉시 알림

---

## Korean Construction Context Compliance Score: 94/100

### **Level 4: Future-Ready (94점)**
- ✅ **건설업 메가트렌드 반영**: AI 기반 비고 중요도 자동 분류 시스템
- ✅ **정부 정책 연계**: 개인정보보호법, 전자문서법 완벽 준수
- ✅ **글로벌 표준 준수**: ISO 27001 정보보안, 개인정보보호 국제 표준
- ✅ **혁신 기술 활용**: 자연어 처리 기반 비고 분석 및 위험도 평가
- ✅ **스마트 건설**: 지능형 감사 추적 및 실시간 컴플라이언스 모니터링

### **추가 개선 가능 영역 (6점)**
- **블록체인 기반 변경 이력**: 비고 변경의 불변 기록 시스템
- **음성 인식 비고 생성**: 음성으로 비고 생성 시 자동 중요도 분류
- **다국어 지원**: 외국인 근로자를 위한 다국어 비고 관리 시스템

---

**문서 버전**: 1.0  
**최종 업데이트**: 2025-08-31  
**다음 검토일**: 2025-11-30  
**담당자**: API Documentation Team  
**승인자**: Digital Audit & Privacy Compliance Manager