# POST /v1/tong-place-attendances/

## 개요
HyeonJangTong 시스템의 핵심 기능인 현장 출근 등록 API입니다. 건설 현장의 작업자가 현장에 출근할 때 사용되며, 중대재해처벌법 준수를 위한 출입자 관리 및 안전관리 체계의 핵심 엔드포인트입니다.

## 비즈니스 로직
1. **현장 출입 기록**: GPS 위치 기반 현장 출입 시간 및 위치 정보 기록
2. **승인 워크플로**: 최초 출근자는 관리자 승인 필요, 기존 승인자는 자동 승인
3. **중대재해법 준수**: 현장 내 작업자 현황 실시간 파악 및 안전관리
4. **다중 소속 처리**: 시공사, 협력업체, 개인사업자 등 다양한 소속 유형 지원
5. **팀 및 직종 관리**: 작업팀 배정 및 직종별 출입 권한 확인
6. **자동 퇴근 알림**: 설정된 시간에 자동 퇴근 알림 스케줄링
7. **실시간 현황 업데이트**: WebSocket을 통한 현장 관리자 대시보드 실시간 업데이트

## 데이터 플로우
```
POST /v1/tong-place-attendances/
 ↓
[JWT 인증: JWTUserGuard]
 ↓  
TongPlaceAttendancesController.createTongPlaceAttendance()
 ↓
[트랜잭션 시작]
 ├─ 1. 사용자 권한 검증
 │   ├─ TongPlace 접근 권한 확인
 │   ├─ 팀 소속 여부 확인
 │   └─ 직종별 출입 권한 확인
 ├─ 2. 출근 규칙 검증
 │   ├─ 당일 중복 출근 확인
 │   ├─ 현장 운영 시간 확인
 │   ├─ 최대 출입 인원 확인
 │   └─ 안전교육 이수 여부 확인
 ├─ 3. 출근 정보 생성
 │   ├─ TongPlaceAttendance Entity INSERT
 │   ├─ GPS 위치 정보 저장
 │   ├─ 출근 시간 기록 (KST)
 │   └─ 소속 정보 매핑
 ├─ 4. 출근 카운트 업데이트
 │   ├─ TongPlaceAttendanceCount 증가
 │   ├─ 팀별 출근 카운트 업데이트
 │   └─ 일일 현장 현황 업데이트
 ├─ 5. 승인 프로세스
 │   ├─ 최초 출근자: attendanceApproved = false
 │   ├─ 기승인자: attendanceApproved = true
 │   └─ QR코드 출근: 자동 승인
 ├─ 6. 자동 퇴근 알림 스케줄링
 │   ├─ 퇴근 알림 Job 생성 (AttendanceQueue)
 │   ├─ 환경별 알림 시간 설정
 │   └─ Job 중복 방지 처리
 ├─ 7. 실시간 알림
 │   ├─ WebSocket 현장 관리자 알림
 │   ├─ FCM 푸시 알림 발송
 │   └─ 현장 현황 대시보드 업데이트
 └─ 8. 응답 데이터 구성
[트랜잭션 커밋]
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/tong-place-attendances/`
- **Authentication**: `JWTUserGuard` (JWT 토큰 필수)

### Headers
```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "Content-Type": "application/json",
  "X-GPS-Latitude": "37.5665",       // GPS 위도 (선택사항)
  "X-GPS-Longitude": "126.9780",     // GPS 경도 (선택사항)
  "X-Device-Info": "Android/12/Galaxy-S21"
}
```

### Body Schema
```json
{
  "attendanceTime": "string",           // 필수: 출근 시간 (ISO 8601 UTC)
  "affiliatedCompany": "string",        // 필수: 소속 회사명 또는 현장명
  "attendanceApproved": boolean,        // 필수: 출근 승인 여부
  "isFirstAttendance": boolean,         // 선택: 최초 출근 여부 (서버에서 자동 판단)
  "teamUUID": "string",                 // 필수: 소속 팀 UUID
  "jobTitleUUID": "string",             // 필수: 직종/직책 UUID
  "role": "string",                     // 선택: 사용자 역할 (COMMON_MEMBER, LEADER 등)
  "tongPlaceUUID": "string",            // 필수: 출근할 현장 UUID
  "isAttendanceApprovedForceTrue": boolean  // 선택: 승인 강제 설정 (관리자 전용)
}
```

### Body Example
```json
{
  "attendanceTime": "2024-08-20T00:00:00.000Z",
  "affiliatedCompany": "대한건설 협력업체",
  "attendanceApproved": false,
  "teamUUID": "550e8400-e29b-41d4-a716-446655440001",
  "jobTitleUUID": "550e8400-e29b-41d4-a716-446655440002",
  "role": "COMMON_MEMBER",
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440003"
}
```

## Response

### Success (201 Created)
```json
{
  "tongPlaceAttendance": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "userUUID": "550e8400-e29b-41d4-a716-446655440004", 
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440003",
    "attendanceTime": "2024-08-20T00:00:00.000Z",
    "attendanceTimeKST": "2024-08-20T09:00:00+09:00",
    "leaveWorkTime": null,
    "affiliatedCompany": "대한건설 협력업체",
    "affiliatedCompanyType": "PARTNER_COMPANY",
    "attendanceApproved": false,
    "attendanceApprovedAt": null,
    "isFirstAttendance": true,
    "teamUUID": "550e8400-e29b-41d4-a716-446655440001",
    "jobTitleUUID": "550e8400-e29b-41d4-a716-446655440002",
    "contractorPermissionRole": null,
    "partnerCompanyPermissionRole": "EMPLOYEE",
    "tongPlacePermissionRole": "WORKER",
    "teamPermissionRole": "MEMBER",
    "gpsLatitude": "37.5665",
    "gpsLongitude": "126.9780",
    "deviceInfo": "Android/12/Galaxy-S21",
    "createdAt": "2024-08-20T00:00:00.000Z",
    "updatedAt": "2024-08-20T00:00:00.000Z"
  },
  "attendanceCount": {
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440003",
    "totalAttendanceCount": 25,
    "approvedAttendanceCount": 23,
    "pendingAttendanceCount": 2,
    "todayNewAttendanceCount": 1,
    "teamAttendanceCounts": [
      {
        "teamUUID": "550e8400-e29b-41d4-a716-446655440001",
        "teamName": "철근팀",
        "attendanceCount": 8,
        "approvedCount": 7,
        "pendingCount": 1
      }
    ]
  },
  "leaveWorkAlarm": {
    "jobId": "leave-work-alarm-550e8400-e29b-41d4-a716-446655440000",
    "scheduledAt": "2024-08-20T09:30:00.000Z",  // 18시 30분 퇴근 알림
    "alarmTime": "18:30",
    "environment": "production"
  },
  "notifications": {
    "webSocketNotified": true,
    "fcmNotified": true, 
    "adminNotified": true
  },
  "message": "출근이 성공적으로 등록되었습니다. 승인을 기다려 주세요."
}
```

### Error Cases

#### 400 Bad Request - Validation Error
```json
{
  "error": "Bad Request",
  "message": [
    "attendanceTime must be a valid ISO 8601 date string",
    "teamUUID must be a UUID",
    "tongPlaceUUID is required"
  ],
  "statusCode": 400
}
```

#### 403 Forbidden - No Permission
```json
{
  "error": "Forbidden",
  "message": "You don't have permission to access this TongPlace",
  "statusCode": 403,
  "errorCode": "TONGPLACE_ACCESS_DENIED"
}
```

#### 409 Conflict - Duplicate Attendance
```json
{
  "error": "Conflict",
  "message": "You have already checked in today",
  "statusCode": 409,
  "errorCode": "DUPLICATE_ATTENDANCE",
  "existingAttendance": {
    "uuid": "550e8400-e29b-41d4-a716-446655440005",
    "attendanceTime": "2024-08-20T00:30:00.000Z"
  }
}
```

#### 422 Unprocessable Entity - Business Rule Violation
```json
{
  "error": "Unprocessable Entity",
  "message": "Maximum attendance limit reached for this TongPlace",
  "statusCode": 422,
  "errorCode": "MAX_ATTENDANCE_EXCEEDED",
  "details": {
    "currentCount": 100,
    "maxLimit": 100
  }
}
```

#### 400 Bad Request - Outside Operating Hours
```json
{
  "error": "Bad Request", 
  "message": "Attendance outside operating hours",
  "statusCode": 400,
  "errorCode": "OUTSIDE_OPERATING_HOURS",
  "operatingHours": {
    "start": "06:00",
    "end": "20:00"
  }
}
```

## Database Operations

### MySQL Tables
- **Insert Operations**:
  - `tong_place_attendances`: 출근 기록 생성
  - `attendance_audit_logs`: 출근 감사 로그

- **Update Operations**:
  - `tong_place_attendance_counts`: 현장별 출근 카운트 증가
  - `team_attendance_counts`: 팀별 출근 카운트 증가
  - `users`: 마지막 출근 시간 업데이트

- **Select Operations**:
  - `tong_place_permissions`: 현장 접근 권한 확인
  - `teams`: 팀 정보 조회 및 소속 확인
  - `job_titles`: 직종 정보 확인
  - `tong_places`: 현장 운영 정보 확인
  - `tong_place_attendances`: 당일 중복 출근 확인

### MongoDB Collections
- **Insert Operations**:
  - `attendance_gps_logs`: GPS 위치 정보 로그
  - `attendance_device_logs`: 디바이스 정보 로그
  - `safety_compliance_logs`: 중대재해법 준수 로그

## Dependencies

### Internal Services
- `TongPlaceAttendancesService`: 출근 관리 핵심 로직
- `TongPlaceAttendanceCountsService`: 출근 카운트 관리
- `TongPlacesService`: 현장 정보 관리
- `UsersService`: 사용자 권한 확인
- `TeamsService`: 팀 소속 관리
- `PermissionsService`: 접근 권한 검증

### External Services
- **BullMQ**: 자동 퇴근 알림 스케줄링
- **Firebase FCM**: 푸시 알림 발송
- **WebSocket**: 실시간 현장 현황 업데이트

### Background Jobs
- **AttendanceQueue**: 자동 퇴근 알림 처리
  - Job Name: `system-leave-alarm-{attendanceUUID}`
  - 스케줄링: 환경별 퇴근 시간에 실행
  - 자동 정리: 24시간 후 Job 제거

## Security

### Authentication
- **JWTUserGuard**: JWT 토큰 기반 사용자 인증 필수

### Authorization  
- 현장 접근 권한 필수 (`TongPlacePermission`)
- 팀 소속 확인 필수
- 직종별 출입 권한 확인

### Data Protection
- GPS 위치 정보 암호화 저장
- 출근 시간 위변조 방지 (서버 타임스탬프 기준)
- 중복 출근 방지 체크

### Rate Limiting
- 사용자당 분당 3회 출근 시도 제한
- IP당 분당 100회 제한

## 특별 고려사항

### 중대재해처벌법 준수
- **실시간 현장 인원 파악**: 출입자 현황 실시간 모니터링
- **안전교육 연계**: 미이수자 출입 제한
- **비상상황 대응**: 현장 내 인원 위치 추적 가능

### GPS 위치 정확도
- 현장 경계 내 출근 인증 (Geofencing)
- GPS 신호 약한 지역 대응 (실내 현장 등)
- 위치 스푸핑 방지 대책

### 운영 시간 관리
- 환경별 차등 퇴근 알림
  - **개발환경**: 17시 30분 알림
  - **운영환경**: 18시 30분 알림
- 야간 작업 및 교대 근무 지원
- 공휴일 및 휴일 근무 처리

### 성능 최적화
- 트랜잭션 최적화로 출근 처리 시간 단축
- Redis 캐싱으로 권한 조회 성능 향상
- WebSocket 연결 관리 최적화

### 다중 디바이스 지원
- 동일 사용자 다중 디바이스 출근 방지
- 디바이스별 출근 이력 추적
- 분실/도난 디바이스 출근 차단

---
**관련 API**:
- `GET /v1/tong-place-attendances/list` - 출근 이력 조회
- `PATCH /v1/tong-place-attendances/{uuid}` - 출근 정보 수정
- `POST /v1/tong-place-attendances/qr-attendance` - QR코드 출근
- `POST /v1/tong-place-attendances/approve` - 출근 승인 처리

**업데이트**: 2025-08-20