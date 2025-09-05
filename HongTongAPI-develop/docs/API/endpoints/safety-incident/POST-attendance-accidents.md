# POST /v1/attendance-accidents/

## 개요
건설 현장에서 발생한 출근자 안전사고를 즉시 보고하는 사고신고 API입니다. 중대재해처벌법에 따른 신속한 사고신고 의무를 준수하고, 현장 안전관리자가 사고 발생 즉시 시스템에 등록하여 체계적인 사고 대응과 관리가 가능하도록 지원합니다.

**참고**: 현재 구현에서는 이 API가 독립적으로 존재하지 않고, 퇴근 처리(`POST /v1/tong-place-attendances/`)나 출근 관리 프로세스의 일부로 사고 정보가 등록됩니다.

## 비즈니스 로직
1. **즉시 신고**: 사고 발생 시 현장에서 즉시 시스템에 등록 가능
2. **출근 기록 연계**: 기존 출근 기록(TongPlaceAttendance)과 연결하여 사고자 정보 관리
3. **시간 정확성**: 현장 timezone을 고려한 정확한 사고 발생 시간 기록
4. **사고 유형 분류**: 사고 발생 사유별 체계적 분류 및 관리
5. **후속 조치 준비**: 사고 등록 후 관리자 조치 대기 상태로 설정
6. **출근 상태 연계**: 관련 출근 기록의 note를 사고 발생으로 업데이트

## 데이터 플로우
```
POST /v1/attendance-accidents/
 ↓
AttendanceAccidentsController.createAttendanceAccident()
 ↓ 
executeQueryWithTransaction() [MySQL 트랜잭션]
 ├─ 1. 출근 기록 검증 (tongPlaceAttendanceUUID 유효성)
 ├─ 2. 사용자 권한 확인 (현장 접근 권한)
 ├─ 3. 중복 사고 기록 확인
 ├─ 4. 사고 정보 저장 (attendance_accidents 테이블)
 ├─ 5. 출근 기록 note 업데이트 (ACCIDENT_OCCURRED)
 ├─ 6. 시공사/협력사 출근 기록 연계 업데이트
 └─ 7. 사고 등록 완료 반환
 ↓
사고 대응 워크플로우 시작
 ├─ 관리자 알림 (선택사항)
 └─ 조치 대기 상태 설정
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/attendance-accidents/`
- **Authentication**: JWT User Guard + Emergency Siren Guard (Bearer Token)

### Headers
```json
{
  "Content-Type": "application/json", 
  "Authorization": "Bearer <JWT_ACCESS_TOKEN>"
}
```

### Body Schema
```json
{
  "tongPlaceAttendanceUUID": "string",          // 필수: 사고 발생자의 출근 기록 UUID
  "accidentOccurTime": "string",                // 필수: 사고 발생 시간 (ISO 8601 형식)
  "accidentReason": "string"                    // 필수: 사고 발생 사유
}
```

### Body Example
```json
{
  "tongPlaceAttendanceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "accidentOccurTime": "2025-08-20T14:30:00.000Z",
  "accidentReason": "3층 작업 중 사다리에서 추락. 좌측 발목 부상 추정."
}
```

### 사고 발생 사유 예시
- 추락 사고 (사다리, 비계, 고소작업)
- 끼임 사고 (중장비, 구조물)
- 부딪힘 사고 (자재, 장비)
- 화재/폭발 사고
- 전기 감전 사고
- 질식 사고 (밀폐공간 작업)
- 기타 안전사고

## Response

### Success (201 Created)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440001",
  "tongPlaceAttendanceUUID": "550e8400-e29b-41d4-a716-446655440000", 
  "accidentOccurTime": "2025-08-20T14:30:00.000Z",
  "accidentReason": "3층 작업 중 사다리에서 추락. 좌측 발목 부상 추정.",
  "accidentMeasure": null,
  "accidentMeasureTime": null,
  "responderContractorPermissionProfileUUID": null,
  "responderPartnerCompanyPermissionProfileUUID": null,
  "responderTongPlacePermissionProfileUUID": null,
  "createdAt": "2025-08-20T05:30:00.000Z",
  "updatedAt": "2025-08-20T05:30:00.000Z",
  "register": {
    "name": "김작업자",
    "phone": "+821012345678",
    "affiliatedCompany": "대한건설",
    "affiliatedCompanyType": "CONTRACTOR", 
    "jobTitle": "일반작업자"
  },
  "responder": {
    "contractorResponder": null,
    "partnerCompanyResponder": null,
    "tongPlaceResponder": null
  }
}
```

### Error Cases

#### 400 Bad Request (잘못된 출근 기록 UUID)
```json
{
  "error": "Bad Request",
  "message": "Invalid tongPlaceAttendanceUUID or attendance record not found",
  "statusCode": 400
}
```

#### 400 Bad Request (중복 사고 등록)
```json
{
  "error": "Bad Request", 
  "message": "Accident already registered for this attendance record",
  "statusCode": 400
}
```

#### 400 Bad Request (잘못된 사고 발생 시간)
```json
{
  "error": "Bad Request",
  "message": "Accident occur time cannot be in the future or before attendance start time", 
  "statusCode": 400
}
```

#### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Invalid or expired access token",
  "statusCode": 401
}
```

#### 403 Forbidden (권한 부족)
```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions to register accident for this attendance",
  "statusCode": 403
}
```

#### 404 Not Found (출근 기록 없음)
```json
{
  "error": "Not Found", 
  "message": "Attendance record not found with provided UUID",
  "statusCode": 404
}
```

#### 409 Conflict (위급사이렌 활성 중)
```json
{
  "error": "Conflict",
  "message": "Cannot register accident during active emergency siren", 
  "statusCode": 409
}
```

## Database Operations

### MySQL Tables
- **Primary Operations**:
  - `attendance_accidents`: `INSERT` (사고 정보 등록)
  - `tong_place_attendances`: `SELECT` (출근 기록 조회), `UPDATE` (note 업데이트)
  - `contractor_attendances`: `UPDATE` (시공사 출근 기록 note 업데이트)  
  - `partner_company_attendances`: `UPDATE` (협력사 출근 기록 note 업데이트)

### MongoDB Collections
- **None**: 이 API는 MySQL 기반 사고 관리

## Dependencies

### Internal Services
- `AttendanceAccidentsService`: 사고 등록 및 관리 로직
- `TongPlaceAttendancesService`: 출근 기록 조회 및 상태 업데이트
- `ContractorAttendancesService`: 시공사 출근 기록 관리
- `PartnerCompanyAttendancesService`: 협력사 출근 기록 관리
- `executeQueryWithTransaction`: 트랜잭션 처리 유틸리티

### External Services
- **None**: 순수 내부 데이터베이스 처리

### Background Jobs
- **Optional**: 사고 알림 발송 (관리자에게 푸시 알림 등)

## Security

### Authentication
- **JWTUserGuard**: JWT 기반 사용자 인증 (Bearer Token)

### Authorization
- **권한 기반 접근**: 해당 출근 기록에 대한 접근 권한이 있는 사용자만 사고 등록 가능
- **현장 연계 검증**: 출근 기록의 현장과 사용자 권한 일치 확인

### Additional Guards
- **EmergencySirenGuard**: 위급사이렌 활성 중 사고 등록 제한 (중복 대응 방지)
- **HealthStatusCheckGuard**: 시스템 상태 검증

### Data Protection
- **트랜잭션 보장**: MySQL 트랜잭션으로 데이터 일관성 확보
- **중복 방지**: 동일 출근 기록에 대한 중복 사고 등록 방지
- **시간 검증**: 사고 발생 시간의 유효성 검증

## 특별 고려사항

### 안전 관리 법규 준수
- **중대재해처벌법**: 사고 발생 즉시 신고 의무 준수
- **산업안전보건법**: 체계적 사고 기록 및 관리
- **건설업 특성**: 다양한 사고 유형에 대한 상세 기록

### 건설 현장 특성 반영
- **즉시 신고**: 현장에서 모바일을 통한 즉시 신고 가능
- **출근자 연계**: 정확한 사고자 신원 확인 및 관리
- **시간대 정확성**: 현장 timezone 기반 정확한 사고 시간 기록

### 사고 대응 워크플로우
- **조치 대기 상태**: 등록 후 관리자 조치 대기로 자동 설정
- **출근 상태 연계**: 관련 모든 출근 기록에 사고 발생 표시
- **후속 처리 준비**: 조치 내역 업데이트를 위한 워크플로우 준비

### 시스템 연계
- **출근 관리 시스템**: 기존 출근 기록과의 완벽한 연계
- **권한 관리 시스템**: 사용자별 적절한 접근 권한 확인
- **위급사이렌 시스템**: 중복 대응 상황 방지

### 데이터 품질 관리
- **필수 정보 검증**: 사고 발생 시간, 사유 등 핵심 정보 필수 입력
- **시간 유효성**: 출근 시간 이후, 현재 시간 이전의 합리적 시간대 검증
- **사고 사유 상세화**: 구체적이고 명확한 사고 사유 기록 유도

---
**관련 API**: 
- `GET /v1/attendance-accidents/:tongPlaceAttendanceUUID` - 사고 내역 조회
- `PATCH /v1/attendance-accidents/update-measure/:resource/:resourceUUID` - 사고 조치 내역 업데이트
- `GET /v1/attendance-accidents/get-list/:tongPlaceUUID` - 현장별 사고자 목록 조회

**현재 구현 상태**: 
이 API는 독립적으로 구현되지 않았으며, 출근/퇴근 처리 과정에서 사고 정보를 함께 등록하는 방식으로 구현되어 있습니다.

**업데이트**: 2025-08-20