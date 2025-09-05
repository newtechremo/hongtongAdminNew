# POST /v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID

## 개요
건설 현장에서 긴급 상황 발생 시 위급사이렌을 발동하고 대피 대상자 명단을 생성하여 FCM 푸시 알림과 WebSocket을 통해 실시간으로 알려주는 안전사고 대응 시스템의 핵심 API입니다. 중대재해처벌법에 따른 건설업 안전관리 의무를 준수하기 위한 비상 대응 체계를 구현합니다.

## 비즈니스 로직
1. **권한 검증**: 시공사 관리자(OWNER, CO_OWNER, MANAGER) 권한이 있는 사용자만 위급사이렌 발동 가능
2. **시간 제한 검증**: 위급사이렌 설정에 정의된 발동 가능 시간대 내에서만 작동
3. **중복 방지**: 이미 활성화된 위급사이렌이 있는 현장에서는 추가 발동 불가
4. **출근자 확인**: 당일 출근한 사용자가 있어야 위급사이렌 발동 가능
5. **대피 명단 자동 생성**: 당일 출근 승인된 모든 작업자를 대피 대상자로 등록
6. **다중 알림 발송**: FCM 푸시 알림(Android, iOS, Web) + WebSocket 실시간 알림 동시 발송
7. **현장 시간대 적용**: 현장별 timezone 설정에 따른 정확한 시간 관리

## 데이터 플로우
```
POST /v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID
 ↓
EmergencySirensController.createEmergencySiren()
 ↓
executeQueryAndOperationWithTransaction() [MySQL + MongoDB 트랜잭션]
 ├─ 1. 위급사이렌 설정 조회 및 검증
 ├─ 2. 기존 활성화된 사이렌 확인 (중복 방지)
 ├─ 3. 발동 시간대 검증 (현장별 timezone 적용)
 ├─ 4. 발동자 출근 여부 및 권한 확인
 ├─ 5. 발동자 권한 프로필 조회 (시공사/협력사별)
 ├─ 6. 당일 출근 승인 작업자 명단 조회
 ├─ 7. MongoDB에 위급사이렌 문서 생성
 ├─ 8. 대피 대상자 명단 생성 (escapeTarget 컬렉션)
 └─ 9. FCM 토큰 리스트 준비
 ↓
FCM 푸시 알림 발송 (Android, iOS, Web)
 ├─ Android: 높은 우선순위, 위급사이렌 사운드
 ├─ iOS: Critical 알림, 최대 음량, 사용자 인터랙션 필수  
 └─ Web: 진동 알림, 사용자 인터랙션 필수
 ↓
WebSocket 실시간 알림 발송
 ├─ TongPlacesGateway: 현장 관련 모든 사용자
 └─ TongPlacesApproveAttendancesGateway: 출근 관리 담당자
```

## Request

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID`
- **Authentication**: JWT User Guard (Bearer Token)

### Path Parameters
- `contractorUUID`: 시공사 UUID (필수)
- `tongPlaceUUID`: 건설 현장 UUID (필수)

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
  "accidentLocationDescription": "string",          // 선택: 사고 위치 설명
  "initiateMode": "string",                         // 필수: 위급사이렌 발동 모드
  "initiateModeNumber": "number"                    // 필수: 발동 모드 번호
}
```

### Body Example
```json
{
  "accidentLocationDescription": "3층 작업 구역에서 화재 발생",
  "initiateMode": "ALL_DAYS", 
  "initiateModeNumber": 1
}
```

### 위급사이렌 발동 모드 (initiateMode)
| 모드 | 값 | 번호 | 설명 |
|------|-----|------|------|
| ALL_DAYS | "ALL_DAYS" | 1 | 모든 날짜에 발동 가능 |
| WEEK_DAYS_ONLY | "WEEK_DAYS_ONLY" | 2 | 평일(공휴일 제외)에만 발동 가능 |

## Response

### Success (201 Created)
```json
{
  "emergencySiren": {
    "_id": "66c4a2f8e1b2d3a4f5c6d789",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001", 
    "tongPlaceName": "강남구 신축 빌딩 건설현장",
    "accidentState": 1,
    "accidentStateName": "Activating",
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
    "initiatedAtLocal": "2025-08-20T14:30:00.000Z",
    "initiatedAtUTC": "2025-08-20T05:30:00.000Z",
    "createdAt": "2025-08-20T05:30:00.000Z",
    "updatedAt": "2025-08-20T05:30:00.000Z"
  },
  "emergencySirenSetting": {
    "uuid": "550e8400-e29b-41d4-a716-446655440004",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
    "emergencyShelter": "현장 입구 집결지",
    "emergencyShelterCoordinates": {
      "type": "Point",
      "coordinates": [127.0276, 37.4979]
    },
    "possibleInitiateStartedAt": "2025-08-20T00:00:00.000Z",
    "possibleInitiateEndedAt": "2025-08-20T23:59:59.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "createdAt": "2025-08-20T05:30:00.000Z",
    "updatedAt": "2025-08-20T05:30:00.000Z"
  },
  "escapeTargetCount": {
    "total": 25,
    "escaped": 0,
    "notEscaped": 25
  }
}
```

### Error Cases

#### 400 Bad Request (잘못된 발동 모드)
```json
{
  "error": "Bad Request",
  "message": "Bad request. cannot create Emergency Siren. bad initiate mode",
  "statusCode": 400
}
```

#### 400 Bad Request (설정과 모드 불일치)
```json
{
  "error": "Bad Request", 
  "message": "Bad request. cannot create Emergency Siren. not equal with setting bad initiate mode",
  "statusCode": 400
}
```

#### 400 Bad Request (발동 시간 범위 밖)
```json
{
  "error": "Bad Request",
  "message": "Bad request. 14:30:00 is not between 08:00:00 and 18:00:00",
  "statusCode": 400
}
```

#### 400 Bad Request (출근자 없음)
```json
{
  "error": "Bad Request",
  "message": "Bad request. cannot create Emergency Siren. no users avaliable for create",
  "statusCode": 400
}
```

#### 400 Bad Request (위급사이렌 설정 없음)
```json
{
  "error": "Bad Request", 
  "message": "Not exist Emergency Siren Setting.",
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

#### 403 Forbidden (권한 없음)
```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions to create emergency siren",
  "statusCode": 403
}
```

#### 409 Conflict (기존 활성 사이렌 존재)
```json
{
  "error": "Conflict",
  "message": "Exist Activating Emergency Siren in TongPlace", 
  "statusCode": 409
}
```

## Database Operations

### MySQL Tables
- **Primary Operations**:
  - `emergency_siren_settings`: `SELECT` (위급사이렌 설정 조회)
  - `tong_places`: `SELECT` (현장 정보 조회, timezone 확인)
  - `tong_place_attendances`: `SELECT` (당일 출근자 명단 조회)
  - `contractor_permission_profiles` / `partner_company_permission_profiles`: `SELECT` (발동자 권한 정보 조회)

### MongoDB Collections
- **Primary Operations**:
  - `emergencySirens`: `INSERT` (위급사이렌 문서 생성)
  - `escapeTargets`: `INSERT` (대피 대상자 명단 생성)
  - `emergencySirens`: `SELECT` (중복 활성 사이렌 확인)

## Dependencies

### Internal Services
- `EmergencySirensService`: 위급사이렌 생성 및 관리 로직
- `EmergencySirenTargetUsersService`: 대피 대상자 명단 관리
- `TongPlacesService`: 현장 정보 조회 및 시간대 관리
- `TongPlaceAttendancesService`: 출근 정보 조회
- `ContractorPermissionProfilesService` / `PartnerCompanyPermissionProfilesService`: 권한 프로필 조회
- `NationalHolidaysService`: 공휴일 확인 (평일 모드에서)
- `FcmService`: FCM 푸시 알림 발송

### External Services
- **Firebase Cloud Messaging (FCM)**: 푸시 알림 발송
- **WebSocket (Socket.IO)**: 실시간 알림
- **MongoDB Transaction**: 대피자 명단 생성
- **MySQL Transaction**: 권한 및 출근 정보 조회

### Background Jobs
- **None**: 즉시 처리되는 동기 API (실시간 대응 필요)

## Security

### Authentication
- **JWTUserGuard**: JWT 기반 사용자 인증 (Bearer Token)

### Authorization  
- **시공사 관리자 전용**: 출근한 시공사 권한 소유자만 발동 가능
- **권한 프로필 검증**: 발동자의 현장 접근 권한 확인

### Rate Limiting
- 기본 요청 제한 적용 (긴급 상황이므로 제한 최소화)

### Data Protection
- **트랜잭션 보장**: MySQL + MongoDB 트랜잭션으로 데이터 일관성 확보
- **실시간 검증**: 중복 발동 방지, 시간대 제한 검증
- **권한 기반 접근**: 발동자 신원 확인 후 로깅

## 특별 고려사항

### 안전 관리 법규 준수
- **중대재해처벌법**: 건설업 안전관리 의무 준수
- **즉시 대응**: 위급 상황 시 실시간 알림 시스템
- **전체 작업자 대상**: 현장 내 모든 출근자에게 동시 알림

### 건설 현장 특성 반영
- **현장별 시간대**: timezone 설정에 따른 정확한 현지 시간 적용
- **다국어 지원**: 외국인 근로자 고려한 다국어 FCM 메시지
- **계층별 권한**: 시공사-협력사-팀 구조에 따른 권한 체계

### 성능 및 신뢰성
- **즉시 처리**: 긴급 상황 대응을 위한 동기 처리
- **이중화 알림**: FCM + WebSocket 동시 발송으로 전달률 극대화
- **Critical 알림**: iOS는 Critical 레벨, Android는 High Priority로 설정

### 실시간 통신
- **WebSocket 브로드캐스트**: 현장 관련 모든 연결된 클라이언트에 즉시 알림
- **FCM 멀티캐스트**: 다중 디바이스 토큰으로 일괄 푸시 알림 발송
- **사운드 및 진동**: 긴급 상황 특성상 강제 알림 활성화

### 대피 관리 통합
- **대피 명단 자동 생성**: 발동과 동시에 출근자 전체 대피 대상자로 등록
- **실시간 현황 추적**: 대피 진행 상황 실시간 모니터링 가능
- **위치 추적 준비**: 대피자 위치 정보 수집 준비

---
**관련 API**: 
- `PATCH /v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID/sirens/:emergencySirenId` - 위급사이렌 상황 종료
- `GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId` - 위급사이렌 상태 조회  
- `POST /v1/emergency-sirens/settings/contractors/:contractorUUID/tong-places/:tongPlaceUUID` - 위급사이렌 설정

**업데이트**: 2025-08-20