# PATCH /v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID/sirens/:emergencySirenId

## 개요
활성화된 위급사이렌 상황을 종료하는 안전사고 대응 완료 API입니다. 시공사 관리자가 현장의 긴급 상황이 해결되었을 때 위급사이렌을 비활성화하고, 관련된 모든 사용자에게 상황 종료 알림을 발송하여 중대재해처벌법에 따른 체계적인 안전관리 완료 절차를 수행합니다.

## 비즈니스 로직
1. **시공사 권한 검증**: OWNER, CO_OWNER, MANAGER 권한을 가진 시공사 구성원만 상황 종료 가능
2. **상황 종료자 정보 기록**: 종료 버튼을 누른 관리자의 상세 정보를 MongoDB에 기록
3. **강제 종료 옵션**: 아직 대피하지 않은 작업자가 있어도 강제로 상황을 종료할 수 있는 옵션
4. **상황 종료 시간 기록**: 현장 timezone과 UTC 시간을 모두 기록하여 정확한 대응 시간 추적
5. **실시간 알림 발송**: FCM 푸시 알림과 WebSocket을 통해 상황 종료를 실시간 알림
6. **대피자 현황 업데이트**: 대피 완료/미완료 현황과 함께 상황 종료 상태 반환

## 데이터 플로우
```
PATCH /v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID/sirens/:emergencySirenId
 ↓
EmergencySirensController.deactivateEmergencySiren()
 ↓
executeQueryAndOperationWithTransaction() [MySQL + MongoDB 트랜잭션]
 ├─ 1. 시공사 권한 프로필 조회 (상황 종료자 검증)
 ├─ 2. 상황 종료자 정보 수집 (이름, 전화번호, 직책 등)
 ├─ 3. MongoDB에서 활성 위급사이렌 조회
 ├─ 4. 대피 완료 여부 확인 (isForce=false인 경우)
 ├─ 5. 위급사이렌 상태를 'Deactivated'로 변경
 ├─ 6. 상황 종료자 정보 및 종료 시간 기록
 └─ 7. 대피 대상자 수 집계 반환
 ↓
대피 대상자 FCM 토큰 조회
 ↓
FCM 상황 종료 알림 발송
 ├─ Android: "위급사이렌 상황 종료" 높은 우선순위
 ├─ iOS: Critical 알림, "위급사이렌 상황 종료"
 └─ Web: 진동 알림, 사용자 인터랙션 필수
 ↓
WebSocket 상황 종료 알림 발송
 ├─ TongPlacesGateway: 현장 관련 모든 사용자
 └─ TongPlacesApproveAttendancesGateway: 출근 관리 담당자
```

## Request

### Method & Path
- **Method**: `PATCH`
- **Path**: `/v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID/sirens/:emergencySirenId`
- **Authentication**: JWT User Guard + Role Guard (Bearer Token)

### Path Parameters
- `contractorUUID`: 시공사 UUID (필수)
- `tongPlaceUUID`: 건설 현장 UUID (필수) 
- `emergencySirenId`: 종료할 위급사이렌 MongoDB ObjectID (필수)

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
  "isForce": "boolean"                              // 필수: 강제 종료 여부
}
```

### Body Example

#### 일반 종료 (모든 대피자가 대피 완료된 경우)
```json
{
  "isForce": false
}
```

#### 강제 종료 (대피 미완료자가 있어도 종료)
```json
{
  "isForce": true
}
```

## Response

### Success (201 Created)
```json
{
  "emergencySiren": {
    "_id": "66c4a2f8e1b2d3a4f5c6d789",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
    "tongPlaceName": "강남구 신축 빌딩 건설현장", 
    "accidentState": 2,
    "accidentStateName": "Deactivated",
    "accidentLocationDescription": "3층 작업 구역에서 화재 발생",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "initiatorUUID": "550e8400-e29b-41d4-a716-446655440002",
    "initiatorName": "김현장",
    "initiatorPhone": "+821012345678",
    "initiatorJobTitle": "현장소장", 
    "initiatorAffiliatedCompany": "대한건설",
    "initiatorPermissionProfileUUID": "550e8400-e29b-41d4-a716-446655440003",
    "initiatorPermissionProfileType": "ContractorPermissionProfile",
    "situationTerminatorUUID": "550e8400-e29b-41d4-a716-446655440005",
    "situationTerminatorName": "박팀장",
    "situationTerminatorPhone": "+821087654321",
    "situationTerminatorJobTitle": "안전팀장",
    "situationTerminatorAffiliatedCompany": "대한건설",
    "situationTerminatorPermissionProfileUUID": "550e8400-e29b-41d4-a716-446655440006",
    "situationTerminatorPermissionProfileType": "ContractorPermissionProfile",
    "initiatedAtLocal": "2025-08-20T14:30:00.000Z",
    "initiatedAtUTC": "2025-08-20T05:30:00.000Z",
    "terminatedAtLocal": "2025-08-20T15:45:00.000Z", 
    "terminatedAtUTC": "2025-08-20T06:45:00.000Z",
    "createdAt": "2025-08-20T05:30:00.000Z",
    "updatedAt": "2025-08-20T06:45:00.000Z"
  },
  "escapeTargetCount": {
    "total": 25,
    "escaped": 23,
    "notEscaped": 2
  }
}
```

### Success - 이미 종료된 경우
```json
{
  "emergencySiren": null,
  "escapeTargetCount": null
}
```

### Error Cases

#### 400 Bad Request (시공사 권한 프로필 없음)
```json
{
  "error": "Bad Request",
  "message": "Bad request. invalid contractor user. not exist contractorPermissionProfile",
  "statusCode": 400
}
```

#### 400 Bad Request (위급사이렌 미존재)  
```json
{
  "error": "Bad Request",
  "message": "Emergency siren not found or already deactivated",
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
  "message": "Insufficient permissions. Only contractor OWNER, CO_OWNER, MANAGER can terminate emergency siren",
  "statusCode": 403  
}
```

#### 404 Not Found (MongoDB 문서 없음)
```json
{
  "error": "Not Found",
  "message": "Emergency siren document not found",
  "statusCode": 404
}
```

#### 409 Conflict (대피 미완료자 존재, isForce=false)
```json
{
  "error": "Conflict", 
  "message": "Cannot terminate emergency siren. 2 people have not escaped yet. Set isForce=true to force termination.",
  "statusCode": 409
}
```

## Database Operations

### MySQL Tables
- **Primary Operations**:
  - `contractor_permission_profiles`: `SELECT` (상황 종료자 권한 정보 조회)

### MongoDB Collections  
- **Primary Operations**:
  - `emergencySirens`: `SELECT` (활성 위급사이렌 조회)
  - `emergencySirens`: `UPDATE` (상황 종료 정보 업데이트)
  - `escapeTargets`: `SELECT` (대피 대상자 현황 조회)
  - `escapeTargets`: `AGGREGATE` (대피 완료/미완료 수 집계)

## Dependencies

### Internal Services
- `EmergencySirensService`: 위급사이렌 비활성화 로직
- `EmergencySirenTargetUsersService`: 대피 대상자 조회
- `ContractorPermissionProfilesService`: 시공사 권한 프로필 조회
- `UsersService`: FCM 토큰 조회
- `FcmService`: FCM 푸시 알림 발송
- `TongPlacesGateway` / `TongPlacesApproveAttendancesGateway`: WebSocket 알림

### External Services
- **Firebase Cloud Messaging (FCM)**: 상황 종료 푸시 알림
- **WebSocket (Socket.IO)**: 실시간 종료 알림
- **MongoDB Transaction**: 위급사이렌 상태 업데이트

### Background Jobs
- **None**: 즉시 처리되는 동기 API (실시간 대응 필요)

## Security

### Authentication
- **JWTUserGuard**: JWT 기반 사용자 인증 (Bearer Token)

### Authorization
- **RoleGuard**: 시공사 권한 기반 접근 제어
  - **허용 권한**: Contractor OWNER, CO_OWNER, MANAGER
  - **계층 강도**: 0 (최고 권한)

### Rate Limiting  
- 기본 요청 제한 적용

### Data Protection
- **트랜잭션 보장**: MySQL + MongoDB 트랜잭션으로 데이터 일관성
- **상황 종료자 추적**: 종료 버튼을 누른 관리자 정보 완전 기록
- **이력 관리**: 발동부터 종료까지 전체 이력 보존

## 특별 고려사항

### 안전 관리 완료 절차
- **체계적 종료**: 발동자와 종료자 정보를 모두 기록하여 책임 추적
- **강제 종료 옵션**: 긴급 상황에서 유연한 대응을 위한 강제 종료 기능
- **정확한 시간 기록**: 현장별 timezone과 UTC 시간을 동시 기록

### 실시간 알림 체계
- **상황 종료 알림**: 위급사이렌 발동과 동일한 수준의 Critical 알림
- **다중 채널 알림**: FCM + WebSocket 동시 발송으로 전달률 보장
- **대피자 대상 알림**: 실제 대피 대상자들에게만 종료 알림 발송

### 권한 및 보안
- **시공사 관리자 전용**: 현장 책임자급 권한자만 상황 종료 가능
- **권한 프로필 검증**: 실제 현장 접근 권한이 있는 사용자만 허용
- **감사 추적**: 상황 종료자의 상세 정보 기록으로 사후 감사 지원

### 대피 현황 관리
- **실시간 집계**: 대피 완료/미완료 현황을 실시간으로 계산
- **강제 종료 판단**: isForce=false일 때 미대피자 존재 시 종료 방지
- **상황별 대응**: 완전 대피 완료 vs 강제 종료 상황별 적절한 응답

### 에러 처리
- **명확한 에러 메시지**: 종료 불가 사유를 구체적으로 안내
- **권한 부족 안내**: 시공사 관리자 권한 필요성 명시
- **대피 현황 안내**: 미대피자 수와 강제 종료 옵션 가이드

---
**관련 API**: 
- `POST /v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID` - 위급사이렌 발동
- `GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId` - 위급사이렌 상태 조회
- `GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/escape-target-users` - 대피 대상자 조회

**업데이트**: 2025-08-20