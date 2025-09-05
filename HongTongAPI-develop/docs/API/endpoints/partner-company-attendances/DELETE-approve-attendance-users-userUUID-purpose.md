# DELETE /partner-company-attendances/approve-attendance/users/{userUUID}/{purpose}

## 개요 (Overview)
- **설명**: 협력사 출근 승인을 취소(삭제)하는 API. 승인된 출근을 철회하고 출근 상태를 변경
- **도메인**: Partner Company Attendance Management
- **우선순위**: Critical
- **인증 필요**: Yes
- **권한 레벨**: Contractor Manager/Owner/Co-Owner with Partner Company hierarchy

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `PartnerCompanyAttendancesController`
- **Service**: `PartnerCompanyAttendancesService`
- **Method**: `removeApproveAttendance()`
- **Route**: `/partner-company-attendances/approve-attendance/users/{userUUID}/{purpose}`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`, `EmergencySirenGuard`

### 요청 (Request)

#### Headers
```typescript
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

#### Path Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| userUUID | string | Yes | 출근 승인을 취소할 사용자 UUID |
| purpose | string | Yes | 출근 목적 (WORK, INSPECTION, MEETING 등) |

#### Request Body
```typescript
{
  "partnerCompanyUUID": "string", // 협력사 UUID
  "tongPlaceUUID": "string", // 작업장 UUID
  "reason": "string", // 승인 취소 사유 (선택)
  "attendanceUUID": "string" // 취소할 출근 기록 UUID (선택)
}
```

### 응답 (Response)

#### Success Response (200)
```typescript
{
  "success": true,
  "message": "출근 승인이 성공적으로 취소되었습니다.",
  "data": {
    "userUUID": "string",
    "partnerCompanyUUID": "string",
    "tongPlaceUUID": "string",
    "purpose": "string",
    "previousStatus": "APPROVED",
    "currentStatus": "CANCELLED",
    "cancelledAt": "ISO 8601 timestamp",
    "cancelledBy": "string", // 취소한 관리자 UUID
    "reason": "string"
  }
}
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | 잘못된 UUID 형식 또는 목적 |
| 401 | UnauthorizedException | 인증 실패 |
| 403 | ForbiddenException | 승인 취소 권한 없음 |
| 404 | NotFoundException | 사용자 또는 출근 기록을 찾을 수 없음 |
| 409 | ConflictException | 이미 취소된 승인 또는 처리 불가 상태 |
| 500 | InternalServerError | 서버 오류 |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. JWT 토큰에서 관리자 정보 추출
2. 출근 승인 취소 권한 확인 (시공사 관리자)
3. 협력사와 시공사 간의 계층 구조 확인
4. 비상 사이렌 상태 확인 (EmergencySirenGuard)
5. 해당 사용자의 출근 승인 상태 확인
6. 출근 승인 취소 처리
7. 관련 시스템 상태 업데이트 (할당량, 통계 등)
8. 성공 응답 반환

### 주요 비즈니스 규칙
- 시공사의 Owner, Co-Owner, Manager만 승인 취소 가능
- 협력사 직원의 출근 승인만 취소 가능
- 이미 퇴근 처리된 경우 취소 불가
- 비상 상황 시 승인 취소 제한
- 승인 취소 시 할당량 조정
- 취소 이력은 감사 목적으로 보존

## 데이터베이스 작업 (Database Operations)

### MySQL Operations
```sql
-- 출근 승인 취소
UPDATE partner_company_attendances 
SET 
  approval_status = 'CANCELLED',
  cancelled_at = NOW(),
  cancelled_by = ?,
  cancellation_reason = ?,
  updated_at = NOW()
WHERE 
  user_uuid = ? 
  AND partner_company_uuid = ?
  AND tong_place_uuid = ?
  AND purpose = ?
  AND approval_status = 'APPROVED';

-- 할당량 조정
UPDATE tong_place_quotas 
SET current_count = current_count - 1,
    updated_at = NOW()
WHERE tong_place_uuid = ? AND quota_type = 'PARTNER_COMPANY_ATTENDANCE';
```

#### 영향받는 테이블
- `partner_company_attendances`: UPDATE (승인 취소)
- `tong_place_quotas`: UPDATE (할당량 조정)
- `attendance_audit_logs`: INSERT (감사 로그)

### 트랜잭션 범위
- 출근 승인 취소와 할당량 조정을 하나의 트랜잭션으로 처리
- 실패 시 전체 롤백

## 의존성 (Dependencies)

### 내부 서비스
- `PartnerCompanyAttendancesService`: 협력사 출근 관리
- `TongPlaceQuotasService`: 작업장 할당량 관리
- `executeQueryWithTransaction`: 트랜잭션 관리

### 외부 서비스
- Redis: 출근 상태 캐시 업데이트
- WebSocket: 실시간 상태 변경 알림
- Push Notifications: 협력사 및 사용자에게 알림

## 보안 고려사항 (Security Considerations)
- JWT 기반 인증 필수
- 역할 기반 권한 확인 (RoleGuard)
- 시공사-협력사 계층 구조 검증
- 비상 사이렌 상태 고려
- 출근 승인 취소 권한 확인
- 감사 로그 기록 (누가, 언제, 왜 취소했는지)
- 대량 취소 방지 (Rate Limiting)

## 사용 예시 (Usage Examples)

### cURL
```bash
curl -X DELETE \
  'https://api.example.com/partner-company-attendances/approve-attendance/users/123e4567-e89b-12d3-a456-426614174000/WORK' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "partnerCompanyUUID": "789e0123-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "456e7890-e89b-12d3-a456-426614174000",
    "reason": "잘못 승인된 출근",
    "attendanceUUID": "attendance-uuid"
  }'
```

### JavaScript/TypeScript
```typescript
const response = await fetch(
  '/partner-company-attendances/approve-attendance/users/123e4567-e89b-12d3-a456-426614174000/WORK',
  {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      partnerCompanyUUID: '789e0123-e89b-12d3-a456-426614174000',
      tongPlaceUUID: '456e7890-e89b-12d3-a456-426614174000',
      reason: '잘못 승인된 출근',
      attendanceUUID: 'attendance-uuid'
    })
  }
);

const result = await response.json();
```

## 관련 문서
- PATCH /partner-company-attendances/approve-attendance/users/:userUUID/:purpose - 출근 승인
- GET /partner-company-attendances/attendance-details/:tongPlaceUUID - 출근 현황 조회
- POST /partner-company-attendances - 협력사 출근 등록

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review