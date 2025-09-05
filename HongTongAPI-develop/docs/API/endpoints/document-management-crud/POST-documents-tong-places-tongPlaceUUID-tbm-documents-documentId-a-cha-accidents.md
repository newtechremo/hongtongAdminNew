# POST /v1/documents/tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents

⚠️ **Needs Review** - This documentation needs technical review and validation

## 개요

**한국어**: 현장의 TBM(Tool Box Meeting) 문서에 아차사고 사례를 추가하는 API입니다. 실제 사고로 이어질 뻔했던 위험한 상황을 기록하여 안전 관리 및 예방 교육에 활용합니다.

**English**: API for adding near-miss accident cases to TBM (Tool Box Meeting) documents for construction sites. Used to record dangerous situations that could have led to actual accidents for safety management and preventive education.

## 엔드포인트 정보

- **URL**: `/v1/documents/tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents`
- **Method**: `POST`
- **Controller**: `DocumentsTongPlacesController.addTongPlaceTBMAChaAccident`
- **Service**: TBM 문서 관리 서비스 (MongoDB operations)

## 인증 및 권한

- **인증 방식**: Bearer Token (JWT)
- **필요 권한**: 현장 관련 관리자 권한
- **가드**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

### 역할 기반 접근 권한

```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'], 
      hierarchyStrength: 1,
    },
    TongPlace: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 2,
    },
  }),
])
```

## Request

### Headers

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string | Yes | 아차사고를 추가할 TBM 문서가 속한 현장의 UUID |
| documentId | string | Yes | 아차사고를 추가할 TBM 문서의 _id (ObjectId) |

### Body Parameters

**CreateTbmAChaAccidentBodyDto**:

```typescript
interface CreateTbmAChaAccidentBodyDto {
  title: string;                    // 아차사고 제목
  description: string;              // 상세 설명
  location: string;                 // 발생 장소
  occurredAt: string;              // 발생 일시 (ISO 8601)
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';  // 심각도
  category: string;                 // 사고 유형 카테고리
  involvedPersons: string[];        // 관련자 목록 (User UUID)
  witnesses: string[];              // 목격자 목록 (User UUID)
  equipmentInvolved: string[];      // 관련 장비/도구
  weatherConditions?: string;       // 기상 조건
  workingConditions?: string;       // 작업 조건
  preventiveMeasures: string[];     // 예방 조치 사항
  attachments?: string[];           // 첨부파일 UUID 목록
  immediateActions: string[];       // 즉시 조치 사항
  rootCause?: string;               // 근본 원인 분석
  reportedBy: string;               // 신고자 UUID
  isAnonymous: boolean;             // 익명 신고 여부
  requiresFollowUp: boolean;        // 후속 조치 필요 여부
  assignedTo?: string;              // 담당자 UUID
  tags?: string[];                  // 태그 목록
}
```

### cURL Example

```bash
curl -X POST "https://api.hongtonginc.com/v1/documents/tong-places/550e8400-e29b-41d4-a716-446655440000/tbm-documents/65f1234567890abcdef12345/a-cha-accidents" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "크레인 작업 중 와이어 로프 손상 발견",
    "description": "크레인으로 H-beam을 운반하던 중 와이어 로프에서 소리가 나서 확인한 결과, 로프의 일부 가닥이 끊어진 것을 발견했습니다. 만약 계속 사용했다면 로프 파단으로 인한 중대사고가 발생할 뻔했습니다.",
    "location": "B동 3층 크레인 작업 구역",
    "occurredAt": "2024-01-15T14:30:00.000Z",
    "severity": "HIGH",
    "category": "장비 결함",
    "involvedPersons": ["660f8400-e29b-41d4-a716-446655440001"],
    "witnesses": ["770g8400-e29b-41d4-a716-446655440002", "880h8400-e29b-41d4-a716-446655440003"],
    "equipmentInvolved": ["크레인", "와이어로프", "H-beam"],
    "weatherConditions": "맑음, 바람 약함",
    "workingConditions": "정상 작업 시간, 작업자 2명",
    "preventiveMeasures": [
      "매일 아침 와이어 로프 점검",
      "로프 교체 주기 단축",
      "크레인 작업 전 안전 점검 강화"
    ],
    "immediateActions": [
      "크레인 작업 즉시 중단",
      "와이어 로프 교체",
      "전체 크레인 안전 점검 실시"
    ],
    "rootCause": "정기 점검 시 와이어 로프 마모 상태 간과",
    "reportedBy": "660f8400-e29b-41d4-a716-446655440001",
    "isAnonymous": false,
    "requiresFollowUp": true,
    "assignedTo": "안전관리자UUID",
    "tags": ["크레인", "와이어로프", "장비점검", "예방정비"]
  }'
```

## Response

### Success Response (200 OK)

```json
{
  "success": true,
  "tbmDocument": {
    "_id": "65f1234567890abcdef12345",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "title": "2024년 1월 15일 TBM",
    "date": "2024-01-15T09:00:00.000Z",
    "aChaAccidents": [
      {
        "_id": "65f9876543210fedcba09876",
        "accidentId": "ACH-2024-001",
        "title": "크레인 작업 중 와이어 로프 손상 발견",
        "description": "크레인으로 H-beam을 운반하던 중 와이어 로프에서 소리가 나서 확인한 결과...",
        "location": "B동 3층 크레인 작업 구역",
        "occurredAt": "2024-01-15T14:30:00.000Z",
        "severity": "HIGH",
        "category": "장비 결함",
        "status": "REPORTED",
        "preventiveMeasures": [
          "매일 아침 와이어 로프 점검",
          "로프 교체 주기 단축",
          "크레인 작업 전 안전 점검 강화"
        ],
        "immediateActions": [
          "크레인 작업 즉시 중단",
          "와이어 로프 교체",
          "전체 크레인 안전 점검 실시"
        ],
        "reportedBy": "660f8400-e29b-41d4-a716-446655440001",
        "assignedTo": "안전관리자UUID",
        "createdAt": "2024-01-15T15:00:00.000Z",
        "requiresFollowUp": true
      }
    ],
    "updatedAt": "2024-01-15T15:00:00.000Z"
  }
}
```

### Error Responses

| HTTP Status | Error Type | Description |
|------------|------------|-------------|
| 400 | Bad Request | 잘못된 요청 데이터 또는 필수 필드 누락 |
| 401 | Unauthorized | 유효하지 않은 토큰 |
| 403 | Forbidden | 현장 접근 권한 없음 |
| 404 | Not Found | 존재하지 않는 현장 또는 TBM 문서 |
| 408 | Request Timeout | 요청 시간 초과 |
| 429 | Too Many Requests | 요청 횟수 제한 초과 |
| 500 | Internal Server Error | 서버 내부 오류 |
| 503 | Service Unavailable | 일시적 서비스 장애 |

## 비즈니스 로직

### 아차사고 등록 과정

1. **권한 검증**: 사용자의 현장 접근 권한 확인
2. **문서 존재 확인**: TBM 문서 존재 여부 및 접근 가능성 확인
3. **아차사고 ID 생성**: 고유한 아차사고 식별번호 생성 (ACH-YYYY-NNN)
4. **데이터 검증**: 필수 필드 및 데이터 유효성 검증
5. **MongoDB 저장**: TBM 문서에 아차사고 정보 추가
6. **알림 발송**: 안전 관리자 및 관련자에게 즉시 알림
7. **후속 조치 등록**: 필요시 후속 조치 작업 생성
8. **응답 반환**: 등록된 아차사고 정보 반환

### 심각도 분류

#### 심각도 수준
- **LOW**: 경미한 위험 상황, 부상 가능성 낮음
- **MEDIUM**: 중간 위험 상황, 경상 가능성 있음
- **HIGH**: 높은 위험 상황, 중상 가능성 있음
- **CRITICAL**: 매우 위험한 상황, 사망사고 가능성 있음

#### 사고 유형 카테고리
- **추락**: 고소작업 중 추락 위험
- **협착**: 기계나 구조물에 끼임
- **전기**: 감전 위험
- **화재/폭발**: 화재 또는 폭발 위험
- **장비 결함**: 장비 고장이나 결함
- **환경**: 기상 조건이나 작업 환경 관련
- **인적 오류**: 작업자 실수나 부주의

## 사용 사례

### 1. 추락 위험 아차사고 등록
```bash
curl -X POST "https://api.hongtonginc.com/v1/documents/tong-places/550e8400-e29b-41d4-a716-446655440000/tbm-documents/65f1234567890abcdef12345/a-cha-accidents" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "비계 작업 중 안전대 미착용으로 인한 추락 위험",
    "description": "3층 외벽 작업 중 작업자가 안전대를 착용하지 않고 작업하다가 발을 헛딛어 추락할 뻔했습니다.",
    "location": "A동 3층 외벽",
    "occurredAt": "2024-01-15T11:20:00.000Z",
    "severity": "CRITICAL",
    "category": "추락",
    "involvedPersons": ["작업자UUID"],
    "witnesses": ["감독자UUID"],
    "equipmentInvolved": ["비계", "안전대"],
    "preventiveMeasures": [
      "안전대 착용 의무화",
      "비계 작업 전 안전 점검",
      "추락 방지 안전망 설치"
    ],
    "immediateActions": [
      "작업 즉시 중단",
      "안전 교육 실시",
      "안전대 착용 점검 강화"
    ],
    "reportedBy": "감독자UUID",
    "isAnonymous": false,
    "requiresFollowUp": true,
    "assignedTo": "안전관리자UUID"
  }'
```

### 2. 전기 관련 아차사고 등록
```bash
curl -X POST "https://api.hongtonginc.com/v1/documents/tong-places/550e8400-e29b-41d4-a716-446655440000/tbm-documents/65f1234567890abcdef12345/a-cha-accidents" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "습한 환경에서 전기 도구 사용으로 인한 감전 위험",
    "description": "지하층 배관 작업 중 습기가 많은 환경에서 절연이 불량한 전기 드릴을 사용하여 감전될 뻔했습니다.",
    "location": "지하 1층 기계실",
    "occurredAt": "2024-01-15T13:45:00.000Z",
    "severity": "HIGH",
    "category": "전기",
    "involvedPersons": ["전기작업자UUID"],
    "equipmentInvolved": ["전기드릴", "연장케이블"],
    "weatherConditions": "습함",
    "workingConditions": "지하층, 습도 높음",
    "preventiveMeasures": [
      "전기 도구 절연 상태 점검",
      "습한 환경 작업 시 절연 장비 사용",
      "누전차단기 설치"
    ],
    "immediateActions": [
      "전기 도구 사용 중단",
      "절연 상태 점검",
      "작업 환경 개선"
    ],
    "reportedBy": "전기작업자UUID",
    "isAnonymous": false,
    "requiresFollowUp": true
  }'
```

### 3. 익명 아차사고 신고
```typescript
const reportAnonymousNearMiss = async (tongPlaceUUID: string, documentId: string) => {
  const accidentData = {
    title: "작업 지시 미준수로 인한 사고 위험",
    description: "안전 수칙을 무시하고 작업하는 동료를 목격했습니다. 사고가 발생할 가능성이 높습니다.",
    location: "C동 2층",
    occurredAt: "2024-01-15T16:00:00.000Z",
    severity: "MEDIUM",
    category: "인적 오류",
    involvedPersons: [], // 익명이므로 비움
    witnesses: [],
    preventiveMeasures: [
      "안전 교육 강화",
      "작업 지시 준수 점검",
      "안전 문화 개선"
    ],
    immediateActions: [
      "해당 작업 구역 점검",
      "전체 작업자 안전 교육"
    ],
    reportedBy: "ANONYMOUS",
    isAnonymous: true,
    requiresFollowUp: true,
    assignedTo: "안전관리자UUID"
  };

  const response = await fetch(`/v1/documents/tong-places/${tongPlaceUUID}/tbm-documents/${documentId}/a-cha-accidents`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(accidentData)
  });

  return response.json();
};
```

## 연관 API

### TBM 문서 관리 API
- `POST /v1/documents/tong-places/:tongPlaceUUID/tbm-assessments` - TBM 문서 생성
- `POST /v1/documents/tong-places/:tongPlaceUUID/tbm-documents/:documentId/notes` - TBM 비고 추가
- `PATCH /v1/documents/tong-places/:tongPlaceUUID/tbm-assessments/:documentId` - TBM 문서 수정

### 안전 관리 API
- `POST /v1/attendance-accidents/create-safety-incident` - 실제 안전사고 등록
- `PATCH /v1/attendance-accidents/update-measure/resource/:resourceUUID` - 안전 조치 업데이트
- `GET /v1/attendance-accidents/active-alerts` - 활성 안전 경고 조회

### 알림 및 보고 API
- `POST /v1/notifications/safety-alert` - 긴급 안전 알림 발송
- `GET /v1/reports/safety-statistics` - 안전 통계 보고서
- `GET /v1/reports/near-miss-trends` - 아차사고 동향 분석

## 아차사고 관리 체계

### 1. 즉시 대응 체계
- **긴급 알림**: 심각도 HIGH 이상 즉시 알림
- **작업 중단**: 필요시 관련 작업 즉시 중단
- **응급 조치**: 즉시 안전 조치 실시

### 2. 분석 및 개선
- **원인 분석**: 근본 원인 분석 실시
- **예방 대책**: 재발 방지 대책 수립
- **교육 자료**: 안전 교육 자료로 활용

### 3. 지속적 모니터링
- **동향 분석**: 아차사고 패턴 분석
- **예방 효과**: 예방 조치 효과 모니터링
- **개선 사항**: 지속적인 안전 시스템 개선

## MongoDB 데이터 구조

### A-Cha Accident 스키마
```javascript
{
  _id: ObjectId,
  accidentId: String,          // 고유 사고 번호 (ACH-YYYY-NNN)
  title: String,               // 아차사고 제목
  description: String,         // 상세 설명
  location: String,            // 발생 장소
  occurredAt: Date,           // 발생 일시
  severity: String,           // 심각도
  category: String,           // 사고 유형
  status: String,             // 처리 상태
  involvedPersons: [String],  // 관련자 UUID 배열
  witnesses: [String],        // 목격자 UUID 배열
  equipmentInvolved: [String], // 관련 장비
  preventiveMeasures: [String], // 예방 조치
  immediateActions: [String],  // 즉시 조치
  rootCause: String,          // 근본 원인
  reportedBy: String,         // 신고자 UUID
  assignedTo: String,         // 담당자 UUID
  isAnonymous: Boolean,       // 익명 여부
  requiresFollowUp: Boolean,  // 후속 조치 필요 여부
  followUpActions: [{         // 후속 조치 내역
    action: String,
    assignedTo: String,
    dueDate: Date,
    status: String,
    completedAt: Date
  }],
  attachments: [String],      // 첨부파일 UUID
  tags: [String],            // 태그
  createdAt: Date,           // 등록일시
  updatedAt: Date            // 수정일시
}
```

## 법적 요구사항 및 컴플라이언스

### 산업안전보건법 준수
- **아차사고 보고**: 법정 보고 의무 준수
- **안전 교육**: 아차사고 사례 기반 안전 교육 실시
- **예방 조치**: 의무적 예방 조치 이행

### 안전보건관리체계
- **위험성 평가**: 아차사고 기반 위험성 재평가
- **안전 점검**: 정기 안전 점검 강화
- **개선 조치**: 지속적인 안전 개선 활동

## 주의사항

- **즉시 신고**: 아차사고 발생 시 즉시 신고 필요
- **정확한 기록**: 사실에 기반한 정확한 기록 작성
- **익명 보장**: 익명 신고자의 신원 보호
- **후속 조치**: 등록된 아차사고에 대한 후속 조치 필수
- **교육 활용**: 아차사고 사례를 안전 교육에 적극 활용
- **개인정보**: 관련자 정보 처리 시 개인정보보호법 준수

---

**생성일**: 2024-01-15  
**마지막 수정**: 2024-01-15  
**작성자**: AI Assistant  
**검토 상태**: ⚠️ Needs Review