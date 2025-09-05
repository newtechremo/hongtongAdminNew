# PATCH /v1/tong-place-attendances/approve-attendance/{purpose}

## 개요
현장 관리자가 작업자의 출근 신청을 승인 또는 거부하는 API입니다. 중대재해처벌법에 따른 현장 출입 통제 및 안전관리를 위한 핵심 관리 기능으로, 미승인 출근자의 현장 접근을 제한하고 승인된 인원만 작업에 투입되도록 보장합니다.

## 비즈니스 로직
1. **권한 기반 승인**: 현장 관리자, 시공사 관리자, 협력업체 관리자만 승인 권한
2. **계층적 승인 체계**: 역할별 승인 권한 강도 차등 적용
3. **실시간 상태 업데이트**: 승인/거부 시 즉시 현장 현황 업데이트
4. **알림 시스템**: 승인 결과를 작업자에게 실시간 푸시 알림
5. **안전관리 연계**: 승인 시 안전교육 이수 여부 재확인
6. **출근 통계 갱신**: 승인된 출근자 수 기준으로 현장 통계 업데이트
7. **감사 로그**: 모든 승인/거부 결정에 대한 상세 이력 기록

## 데이터 플로우
```
PATCH /v1/tong-place-attendances/approve-attendance/{purpose}
 ↓
[JWT 인증: JWTUserGuard]
 ↓
[역할 기반 권한 확인: RoleGuard]
 ├─ TongPlace 관리 권한 확인
 ├─ Contractor 관리 권한 확인  
 ├─ PartnerCompany 관리 권한 확인
 └─ 계층적 권한 강도 검증
 ↓
TongPlaceAttendancesController.approveTongPlaceAttendance()
 ↓
[트랜잭션 시작]
 ├─ 1. 출근 기록 조회 및 검증
 │   ├─ TongPlaceAttendance 존재 여부 확인
 │   ├─ 이미 승인된 출근인지 확인
 │   ├─ 승인 권한 보유자인지 확인
 │   └─ 승인 가능한 상태인지 검증
 ├─ 2. 승인 처리 (purpose: APPROVE)
 │   ├─ attendanceApproved = true 설정
 │   ├─ attendanceApprovedAt 시간 기록
 │   ├─ 승인자 정보 기록 (providerUUID)
 │   └─ 승인 사유 기록
 ├─ 3. 거부 처리 (purpose: REJECT)
 │   ├─ attendanceApproved = false 유지
 │   ├─ 거부 시간 및 사유 기록
 │   ├─ 거부자 정보 기록
 │   └─ 재신청 가능 여부 설정
 ├─ 4. 관련 통계 업데이트
 │   ├─ TongPlaceAttendanceCount 갱신
 │   ├─ 팀별 승인 출근 수 업데이트
 │   ├─ 일일 현장 현황 갱신
 │   └─ 사용자별 출근 승인율 갱신
 ├─ 5. 알림 발송
 │   ├─ FCM 푸시 알림 (작업자)
 │   ├─ WebSocket 실시간 알림
 │   └─ 이메일 알림 (선택사항)
 ├─ 6. 감사 로그 기록
 │   ├─ 승인/거부 결정 로그
 │   ├─ 승인자 정보 기록
 │   └─ 승인 시점 타임스탬프
 └─ 7. 응답 데이터 구성
[트랜잭션 커밋]
```

## Request

### Method & Path
- **Method**: `PATCH`
- **Path**: `/v1/tong-place-attendances/approve-attendance/{purpose}`
- **Authentication**: `JWTUserGuard` + `RoleGuard`

### Path Parameters
- `purpose`: 승인 목적
  - `APPROVE`: 출근 승인
  - `REJECT`: 출근 거부

### Headers
```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "Content-Type": "application/json"
}
```

### Body Schema
```json
{
  "tongPlaceAttendanceUUIDs": ["string"],   // 필수: 승인/거부할 출근 기록 UUID 배열
  "tongPlaceUUID": "string",                // 필수: 현장 UUID (권한 확인용)
  "approvalComment": "string",              // 선택: 승인/거부 사유
  "approverRole": "string",                 // 선택: 승인자 역할 (MANAGER, OWNER 등)
  "notifyWorker": boolean,                  // 선택: 작업자 알림 발송 여부 (기본: true)
  "batchProcess": boolean                   // 선택: 일괄 처리 여부 (기본: false)
}
```

### Body Example - 승인
```json
{
  "tongPlaceAttendanceUUIDs": [
    "550e8400-e29b-41d4-a716-446655440001",
    "550e8400-e29b-41d4-a716-446655440002"
  ],
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440003",
  "approvalComment": "안전교육 이수 확인됨. 출근 승인",
  "approverRole": "MANAGER",
  "notifyWorker": true,
  "batchProcess": true
}
```

### Body Example - 거부
```json
{
  "tongPlaceAttendanceUUIDs": [
    "550e8400-e29b-41d4-a716-446655440004"
  ],
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440003",
  "approvalComment": "안전교육 미이수로 출근 거부. 교육 완료 후 재신청 바람",
  "approverRole": "SAFETY_MANAGER",
  "notifyWorker": true,
  "batchProcess": false
}
```

## Response

### Success (200 OK) - 승인 처리
```json
{
  "processedCount": 2,
  "successCount": 2,
  "failureCount": 0,
  "approvalResults": [
    {
      "attendanceUUID": "550e8400-e29b-41d4-a716-446655440001",
      "userUUID": "550e8400-e29b-41d4-a716-446655440005",
      "userName": "김현장",
      "status": "APPROVED",
      "approvedAt": "2024-08-20T01:30:00.000Z",
      "approverUUID": "550e8400-e29b-41d4-a716-446655440006",
      "approverName": "박관리",
      "approvalComment": "안전교육 이수 확인됨. 출근 승인",
      "previousStatus": "PENDING",
      "notificationSent": true
    },
    {
      "attendanceUUID": "550e8400-e29b-41d4-a716-446655440002", 
      "userUUID": "550e8400-e29b-41d4-a716-446655440007",
      "userName": "이작업",
      "status": "APPROVED",
      "approvedAt": "2024-08-20T01:30:00.000Z",
      "approverUUID": "550e8400-e29b-41d4-a716-446655440006",
      "approverName": "박관리",
      "approvalComment": "안전교육 이수 확인됨. 출근 승인", 
      "previousStatus": "PENDING",
      "notificationSent": true
    }
  ],
  "tongPlaceStats": {
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440003",
    "totalAttendances": 25,
    "approvedAttendances": 23,
    "pendingAttendances": 2,
    "rejectedAttendances": 0,
    "approvalRate": 92.0,
    "updatedAt": "2024-08-20T01:30:00.000Z"
  },
  "notifications": {
    "fcmSent": 2,
    "webSocketNotified": true,
    "emailSent": 0
  },
  "message": "2건의 출근 승인이 완료되었습니다."
}
```

### Success (200 OK) - 거부 처리
```json
{
  "processedCount": 1,
  "successCount": 1, 
  "failureCount": 0,
  "approvalResults": [
    {
      "attendanceUUID": "550e8400-e29b-41d4-a716-446655440004",
      "userUUID": "550e8400-e29b-41d4-a716-446655440008",
      "userName": "최신입",
      "status": "REJECTED",
      "rejectedAt": "2024-08-20T01:30:00.000Z",
      "rejectorUUID": "550e8400-e29b-41d4-a716-446655440006",
      "rejectorName": "박관리",
      "approvalComment": "안전교육 미이수로 출근 거부. 교육 완료 후 재신청 바람",
      "previousStatus": "PENDING",
      "canReapply": true,
      "reapplyAfter": "2024-08-21T00:00:00.000Z",
      "notificationSent": true
    }
  ],
  "tongPlaceStats": {
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440003",
    "totalAttendances": 25,
    "approvedAttendances": 22,
    "pendingAttendances": 2,
    "rejectedAttendances": 1,
    "approvalRate": 88.0,
    "updatedAt": "2024-08-20T01:30:00.000Z"
  },
  "message": "1건의 출근 거부가 완료되었습니다."
}
```

### Error Cases

#### 403 Forbidden - Insufficient Permissions
```json
{
  "error": "Forbidden",
  "message": "You don't have permission to approve attendances for this TongPlace",
  "statusCode": 403,
  "errorCode": "APPROVAL_PERMISSION_DENIED",
  "requiredRoles": ["OWNER", "CO_OWNER", "MANAGER"],
  "userRole": "COMMON_MEMBER"
}
```

#### 400 Bad Request - Already Approved
```json
{
  "error": "Bad Request",
  "message": "Attendance is already approved",
  "statusCode": 400,
  "errorCode": "ALREADY_APPROVED",
  "attendanceDetails": {
    "uuid": "550e8400-e29b-41d4-a716-446655440001",
    "approvedAt": "2024-08-19T08:30:00.000Z",
    "approverName": "김관리"
  }
}
```

#### 404 Not Found - Attendance Not Found
```json
{
  "error": "Not Found",
  "message": "One or more attendance records not found",
  "statusCode": 404,
  "errorCode": "ATTENDANCE_NOT_FOUND", 
  "missingUUIDs": [
    "550e8400-e29b-41d4-a716-446655440001"
  ]
}
```

#### 422 Unprocessable Entity - Business Rule Violation
```json
{
  "error": "Unprocessable Entity",
  "message": "Cannot approve attendance due to safety education requirement",
  "statusCode": 422,
  "errorCode": "SAFETY_EDUCATION_REQUIRED",
  "details": {
    "userUUID": "550e8400-e29b-41d4-a716-446655440005",
    "safetyEducationStatus": "INCOMPLETE",
    "requiredEducations": ["기본안전교육", "현장별안전교육"]
  }
}
```

## Database Operations

### MySQL Tables
- **Update Operations**:
  - `tong_place_attendances`: 승인 상태 및 승인자 정보 업데이트
    - `attendanceApproved`, `attendanceApprovedAt`, `approverUUID`, `approvalComment`
  - `tong_place_attendance_counts`: 승인된 출근 카운트 업데이트
  - `tong_place_attendance_infos`: 현장 출근 통계 갱신

- **Insert Operations**:
  - `attendance_approval_logs`: 승인/거부 이력 로그
  - `audit_logs`: 관리자 승인 활동 감사 로그

- **Select Operations**:
  - `tong_place_attendances`: 승인 대상 출근 기록 조회
  - `tong_place_permissions`: 승인자 권한 확인
  - `users`: 작업자 정보 조회 (알림 발송용)

### MongoDB Collections
- **Insert Operations**:
  - `approval_activity_logs`: 승인 활동 상세 로그
  - `notification_logs`: 알림 발송 이력
  - `compliance_logs`: 중대재해법 준수 관리 로그

## Dependencies

### Internal Services
- `TongPlaceAttendancesService`: 출근 승인 처리 로직
- `TongPlaceAttendanceCountsService`: 출근 통계 업데이트
- `PermissionsService`: 승인 권한 검증
- `NotificationService`: 푸시 알림 발송
- `AuditService`: 감사 로그 기록

### External Services
- **Firebase FCM**: 작업자 승인/거부 알림
- **WebSocket**: 실시간 현장 현황 업데이트
- **AWS SES**: 이메일 알림 (선택사항)

### Background Jobs
- **알림 발송 큐**: 승인 결과 알림 비동기 처리
- **통계 업데이트 큐**: 현장 통계 데이터 갱신

## Security

### Authentication  
- **JWTUserGuard**: JWT 토큰 기반 사용자 인증 필수

### Authorization
- **RoleGuard**: 역할 기반 승인 권한 확인
  - **현장 관리자**: `TongPlace` 권한 (`OWNER`, `CO_OWNER`, `MANAGER`)
  - **시공사 관리자**: `Contractor` 권한 (`OWNER`, `CO_OWNER`, `MANAGER`) 
  - **협력업체 관리자**: `PartnerCompany` 권한 (`OWNER`, `CO_OWNER`, `MANAGER`)
  - **계층적 권한**: 권한 강도에 따른 차등 승인 범위

### Data Protection
- 승인자 정보 로깅으로 책임 추적
- 승인 사유 필수 기록으로 투명성 보장
- 민감한 개인정보 마스킹 처리

### Audit Trail
- 모든 승인/거부 결정 상세 기록
- 승인자의 IP 주소 및 디바이스 정보 로깅
- 승인 패턴 분석을 통한 비정상 행위 감지

## 특별 고려사항

### 중대재해처벌법 준수
- **안전관리 체계**: 미승인자 현장 출입 차단
- **책임자 지정**: 승인자별 안전관리 책임 명확화  
- **교육 이수 확인**: 안전교육 미이수자 승인 방지
- **비상상황 대응**: 승인된 인원 기준 대피 계획 수립

### 승인 권한 관리
- **계층적 권한 체계**: 역할별 승인 범위 차등화
- **권한 위임**: 부재 시 권한 임시 위임 시스템
- **권한 감사**: 정기적인 승인 권한 검토 및 갱신

### 실시간 처리
- **즉시 반영**: 승인 결과 실시간 현장 현황 반영
- **알림 시스템**: 다채널 알림으로 신속한 정보 전달
- **WebSocket 활용**: 관리자 대시보드 실시간 업데이트

### 성능 최적화
- **배치 처리**: 다중 출근 승인 일괄 처리 지원
- **비동기 처리**: 알림 발송 등 후처리 작업 큐 활용
- **캐시 활용**: 권한 정보 캐싱으로 응답 속도 향상

### 사용자 경험
- **명확한 피드백**: 승인/거부 사유 명시로 투명성 제고
- **재신청 안내**: 거부 시 재신청 조건 및 절차 안내
- **다국어 지원**: 7개 언어 승인 알림 메시지 지원

---
**관련 API**:
- `POST /v1/tong-place-attendances/` - 출근 신청
- `GET /v1/tong-place-attendances/list` - 승인 대기 출근 목록 조회
- `POST /v1/tong-place-attendances/bulk-approve` - 일괄 승인 처리
- `GET /v1/tong-place-attendances/statistics` - 현장 출근 통계

**업데이트**: 2025-08-20