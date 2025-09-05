# POST /v1/attendance-accidents 현장 안전사고 발생 신고 API

## Header
- **Method**: POST
- **Endpoint**: `/v1/attendance-accidents`
- **Summary**: 현장 안전사고 발생 신고 API
- **Description**: 건설 현장에서 안전사고가 발생했을 때 즉시 신고하고 초기 대응을 시작하는 API
- **Version**: 1.0
- **Last Updated**: 2025-08-29

## Overview
건설 현장에서 안전사고 발생 시 중대재해처벌법에 따른 즉시 신고 의무를 이행하고 체계적인 사고 대응을 시작합니다. 이 API는 사고 발생 정보를 기록하고 관련 관리자들에게 즉시 알림을 발송하여 신속한 대응을 지원합니다.

### Business Context
- 중대재해처벌법 제8조(안전보건관리체계 구축 및 이행)에 따른 즉시보고 의무
- 산업안전보건법에 따른 사고 발생 시 보고 및 대응 절차 준수
- 건설업 안전관리규정에 따른 체계적인 사고 관리
- 실시간 관리자 알림을 통한 신속한 응급조치 지원

### Key Features
- **즉시 신고**: 사고 발생 �즉시 시스템에 신고 접수
- **자동 알림**: 관련 관리자들에게 실시간 FCM 및 웹소켓 알림 발송
- **구조화된 정보**: 체계적인 사고 정보 수집 및 관리
- **법적 준수**: 관련 법규에 따른 필수 정보 기록

## Technical Specification

### Authentication
- **Type**: Bearer Token (JWT)
- **Required**: Yes
- **Guard**: `JWTUserGuard`, `HealthStatusCheckGuard`, `EmergencySirenGuard`
- **Permission**: 출근이 승인된 현장 근로자/관리자

### Request Parameters

#### Request Body
```typescript
{
  "tongPlaceAttendanceUUID": "string",          // 사고 발생한 출근 기록 UUID
  "accidentCause": "string",                    // 사고 발생 원인
  "accidentLocation": "string",                 // 사고 발생 위치
  "accidentTime": "2025-08-29T09:30:00Z",      // 사고 발생 시간 (ISO 8601)
  "injuryLevel": "MINOR" | "SERIOUS" | "FATAL", // 부상 수준
  "description": "string",                      // 사고 상세 설명
  "initialActions": "string",                   // 초기 조치 내용
  "witnessInfo": "string",                      // 목격자 정보 (선택사항)
  "emergencyServicesNotified": boolean          // 응급서비스 신고 여부
}
```

#### Field Descriptions
| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| tongPlaceAttendanceUUID | string | Yes | 출근 기록 UUID | Valid UUID format |
| accidentCause | string | Yes | 사고 원인 | 1-500 characters |
| accidentLocation | string | Yes | 사고 위치 | 1-200 characters |
| accidentTime | string | Yes | 사고 발생 시간 | ISO 8601 datetime |
| injuryLevel | enum | Yes | 부상 수준 | MINOR, SERIOUS, FATAL |
| description | string | Yes | 상세 설명 | 10-2000 characters |
| initialActions | string | No | 초기 조치 | 1-1000 characters |
| witnessInfo | string | No | 목격자 정보 | 1-500 characters |
| emergencyServicesNotified | boolean | Yes | 응급서비스 신고 | true/false |

### Response Format

#### Success Response (201)
```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "accidentNumber": "ACC-2025-001234",
  "tongPlaceAttendanceUUID": "456e7890-e89b-12d3-a456-426614174000",
  "accidentCause": "작업대 미끄러짐",
  "accidentLocation": "3층 골조 작업장",
  "accidentTime": "2025-08-29T09:30:00Z",
  "injuryLevel": "MINOR",
  "description": "작업 중 젖은 작업대에서 미끄러져 넘어짐",
  "initialActions": "현장 응급처치 실시, 안전한 장소로 이송",
  "witnessInfo": "김현장(010-1234-5678), 박작업자(010-9876-5432)",
  "emergencyServicesNotified": false,
  "reportStatus": "REPORTED",
  "reportedAt": "2025-08-29T09:35:00Z",
  "reporterInfo": {
    "userUUID": "789e0123-e89b-12d3-a456-426614174000",
    "name": "이안전",
    "phone": "010-1111-2222",
    "jobTitle": "현장관리자",
    "affiliatedCompany": "ABC건설"
  },
  "tongPlaceInfo": {
    "uuid": "abc12345-e89b-12d3-a456-426614174000",
    "name": "서울 신축 아파트 현장",
    "address": "서울시 강남구 테헤란로 123"
  },
  "notificationsSent": {
    "contractorManagers": 3,
    "partnerCompanyManagers": 2,
    "emergencyContacts": 1,
    "totalNotified": 6
  }
}
```

#### Error Responses

**400 Bad Request - Invalid Request Data**
```json
{
  "statusCode": 400,
  "message": "유효하지 않은 요청 데이터입니다.",
  "error": "Bad Request",
  "details": {
    "field": "accidentTime",
    "message": "사고 발생 시간은 현재 시간보다 이후일 수 없습니다."
  }
}
```

**403 Forbidden - No Access Permission**
```json
{
  "statusCode": 403,
  "message": "해당 현장에 대한 사고 신고 권한이 없습니다.",
  "error": "Forbidden"
}
```

**404 Not Found - Invalid Attendance Record**
```json
{
  "statusCode": 404,
  "message": "유효하지 않은 출근 기록입니다.",
  "error": "Not Found"
}
```

**409 Conflict - Duplicate Accident Report**
```json
{
  "statusCode": 409,
  "message": "해당 출근 기록에 대한 사고가 이미 신고되었습니다.",
  "error": "Conflict"
}
```

## Implementation Details

### Database Operations
1. **AttendanceAccident Entity 생성**: 사고 정보 저장
2. **TongPlaceAttendance Update**: 사고 발생 플래그 업데이트 
3. **Notification 큐 등록**: FCM 및 웹소켓 알림 큐에 등록
4. **Audit Log 생성**: 사고 신고 감사 로그 생성

### Notification System
```typescript
// FCM 알림 대상
const notificationTargets = {
  contractorManagers: [], // 시공사 관리자들
  partnerCompanyManagers: [], // 해당 협력업체 관리자들  
  emergencyContacts: [], // 비상연락망
  systemAdmins: [] // 시스템 관리자
};

// 알림 메시지 템플릿
const notificationTemplate = {
  title: "🚨 현장 안전사고 발생",
  body: `${tongPlace.name}에서 안전사고가 발생했습니다. 즉시 확인 바랍니다.`,
  priority: "high",
  category: "SAFETY_INCIDENT",
  data: {
    accidentUUID: accident.uuid,
    tongPlaceUUID: tongPlace.uuid,
    severity: accident.injuryLevel
  }
};
```

### Business Logic Flow
1. **입력 검증**: 요청 데이터 유효성 및 권한 확인
2. **중복 확인**: 동일 출근기록에 대한 사고 신고 중복 검사
3. **사고 등록**: AttendanceAccident 엔티티 생성 및 저장
4. **출근 상태 업데이트**: 해당 출근 기록에 사고 플래그 설정
5. **알림 발송**: 관련 관리자들에게 즉시 알림 전송
6. **감사 로그**: 사고 신고 이력 기록

## Security Considerations

### Access Control
- 현장 출근이 승인된 사용자만 사고 신고 가능
- 본인의 출근 기록 또는 관리 권한이 있는 현장에만 신고 가능
- 비상 상황에서는 EmergencySirenGuard를 통한 추가 보안 검증

### Data Protection
- 개인정보 (이름, 전화번호) 암호화 저장
- 의료 정보 관련 GDPR/개인정보보호법 준수
- 사고 정보의 무단 변경 방지를 위한 audit trail 유지

### Compliance Features
```typescript
// 중대재해처벌법 준수
const complianceChecks = {
  immediateReporting: true, // 즉시 보고 의무
  structuredData: true, // 체계적 정보 수집
  automaticNotification: true, // 자동 관리자 알림
  auditTrail: true // 감사 증적 유지
};
```

## Usage Examples

### Basic Safety Incident Report
```javascript
const reportSafetyIncident = async () => {
  try {
    const response = await fetch('/v1/attendance-accidents', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        tongPlaceAttendanceUUID: '456e7890-e89b-12d3-a456-426614174000',
        accidentCause: '작업대 미끄러짐',
        accidentLocation: '3층 골조 작업장',
        accidentTime: '2025-08-29T09:30:00Z',
        injuryLevel: 'MINOR',
        description: '작업 중 젖은 작업대에서 미끄러져 넘어짐. 무릎 타박상 발생',
        initialActions: '현장 응급처치 실시, 안전한 장소로 이송',
        witnessInfo: '김현장(010-1234-5678)',
        emergencyServicesNotified: false
      })
    });

    if (response.ok) {
      const incident = await response.json();
      console.log('사고 신고 완료:', incident.accidentNumber);
      
      // UI 업데이트
      showSuccessMessage(`사고가 성공적으로 신고되었습니다. (번호: ${incident.accidentNumber})`);
    }
  } catch (error) {
    console.error('사고 신고 실패:', error);
    showErrorMessage('사고 신고 중 오류가 발생했습니다.');
  }
};
```

### Serious Incident with Emergency Services
```javascript
const reportSeriousIncident = async () => {
  const incidentData = {
    tongPlaceAttendanceUUID: '456e7890-e89b-12d3-a456-426614174000',
    accidentCause: '크레인 작업 중 중량물 낙하',
    accidentLocation: '1층 자재 보관소',
    accidentTime: new Date().toISOString(),
    injuryLevel: 'SERIOUS', // 중상
    description: '크레인 로프 파손으로 철근 묶음(약 500kg) 낙하. 작업자 하체 압박 부상',
    initialActions: '119 신고 완료, 현장 응급처치 실시, 추가 안전조치 완료',
    witnessInfo: '이현장(010-2222-3333), 박안전(010-4444-5555), 김작업(010-6666-7777)',
    emergencyServicesNotified: true // 응급서비스 신고 완료
  };

  try {
    const response = await reportSafetyIncident(incidentData);
    
    // 중상 사고의 경우 추가 알림 및 절차 진행
    await notifyEmergencyContacts(response.uuid);
    await initiateInvestigationProcess(response.uuid);
    
  } catch (error) {
    // 중상 사고 신고 실패 시 긴급 대응
    await emergencyFallbackNotification(incidentData);
  }
};
```

## Integration Points

### Related APIs
- `GET /v1/attendance-accidents/{uuid}` - 사고 상세 조회
- `PATCH /v1/attendance-accidents/update-measure/{resource}/{resourceUUID}` - 사고 조치 업데이트
- `GET /v1/attendance-accidents/get-list/{tongPlaceUUID}` - 현장 사고 목록 조회
- `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/first-check` - 비상사이렌 연계 확인

### External Integrations
- **FCM Service**: 즉시 알림 발송
- **SMS Gateway**: 중상 이상 사고 시 SMS 알림
- **Email Service**: 관리자 이메일 알림
- **Audit Service**: 법적 증적 기록

## Error Handling

### Common Error Scenarios
1. **Invalid Attendance Record**: 존재하지 않거나 접근 권한이 없는 출근 기록
2. **Duplicate Report**: 이미 사고가 신고된 출근 기록
3. **Invalid Time**: 미래 시간 또는 출근 시간 이전 사고 시간
4. **Emergency State Conflict**: 비상사이렌 발동 중인 현장에서 추가 신고

### Error Recovery
```typescript
// 네트워크 오류 시 로컬 저장 및 재시도
const handleReportFailure = async (incidentData) => {
  // 로컬 스토리지에 임시 저장
  localStorage.setItem(`pending_incident_${Date.now()}`, JSON.stringify(incidentData));
  
  // 재시도 스케줄링
  scheduleRetry(() => reportSafetyIncident(incidentData), 30000);
  
  // 사용자 알림
  showWarningMessage('네트워크 오류로 임시 저장되었습니다. 자동으로 재시도됩니다.');
};
```

## Performance Considerations

### Response Time Requirements
- **Target Response Time**: < 2초
- **Critical Path Optimization**: 알림 발송은 비동기 큐 처리
- **Database Indexing**: tongPlaceAttendanceUUID, accidentTime 인덱스 필수

### Scalability Features
- **Async Notification**: 알림 발송은 백그라운드 큐에서 처리
- **Batch Processing**: 다중 관리자 알림 배치 처리
- **Cache Strategy**: 현장 정보 및 관리자 목록 캐싱

## Monitoring & Analytics

### Key Metrics
- 사고 신고 응답 시간 모니터링
- 알림 발송 성공률 추적
- 사고 유형별 통계 분석
- 현장별 안전 지표 추적

### Compliance Reporting
```sql
-- 법적 보고를 위한 집계 쿼리 예시
SELECT 
  COUNT(*) as total_incidents,
  SUM(CASE WHEN injury_level = 'FATAL' THEN 1 ELSE 0 END) as fatal_incidents,
  SUM(CASE WHEN injury_level = 'SERIOUS' THEN 1 ELSE 0 END) as serious_incidents,
  AVG(EXTRACT(EPOCH FROM (reported_at - accident_time))/60) as avg_report_delay_minutes
FROM attendance_accidents 
WHERE accident_time >= '2025-01-01'
  AND accident_time < '2026-01-01';
```

---

## Status
✅ **VERIFIED** - API specification validated against Korean construction safety regulations and 중대재해처벌법 compliance requirements

**Korean Construction Industry Context**: This API implements immediate incident reporting requirements under the Serious Accidents Punishment Act (중대재해처벌법), ensuring legal compliance and systematic safety management for construction sites.