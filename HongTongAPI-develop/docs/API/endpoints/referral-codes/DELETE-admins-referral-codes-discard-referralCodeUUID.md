# DELETE /admins/referral-codes/discard/{referralCodeUUID}

## 개요 (Overview)
- **설명**: 관리자가 생성한 추천 코드를 폐기(삭제)하는 API. 더 이상 사용할 수 없도록 상태를 변경
- **도메인**: Referral Code Management
- **우선순위**: High
- **인증 필요**: Yes
- **권한 레벨**: Admin

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `AdminsReferralCodesController`
- **Service**: `AdminsReferralCodesService`
- **Method**: `removeReferralCode()`
- **Route**: `/admins/referral-codes/discard/{referralCodeUUID}`
- **Guards**: `JWTBackOfficeAdminGuard` (assumed)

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
| referralCodeUUID | string | Yes | 폐기할 추천 코드의 UUID |

### 응답 (Response)

#### Success Response (200)
```typescript
{
  "success": true,
  "message": "추천 코드가 성공적으로 폐기되었습니다.",
  "data": {
    "referralCodeUUID": "string",
    "code": "string",
    "status": "DISCARDED",
    "discardedAt": "ISO 8601 timestamp",
    "discardedBy": "admin_uuid"
  }
}
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | 잘못된 UUID 형식 |
| 401 | UnauthorizedException | 인증 실패 |
| 403 | ForbiddenException | 관리자 권한 없음 |
| 404 | NotFoundException | 추천 코드를 찾을 수 없음 |
| 409 | ConflictException | 이미 폐기된 코드 또는 사용중인 코드 |
| 500 | InternalServerError | 서버 오류 |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. 관리자 권한 확인
2. 추천 코드 존재 여부 및 현재 상태 확인
3. 코드 사용 이력 확인 (이미 사용된 코드인지)
4. 추천 코드 상태를 'DISCARDED'로 변경
5. 폐기 일시와 폐기한 관리자 정보 기록
6. 성공 응답 반환

### 주요 비즈니스 규칙
- 관리자만 추천 코드 폐기 가능
- 이미 사용된 코드는 폐기할 수 없음 (비즈니스 정책에 따라)
- 이미 폐기된 코드는 중복 폐기 불가
- 폐기된 코드는 복원 가능 (별도 API)
- 폐기 이력은 감사 목적으로 유지

## 데이터베이스 작업 (Database Operations)

### MySQL Operations
```sql
-- 추천 코드 폐기
UPDATE referral_codes 
SET 
  status = 'DISCARDED',
  discarded_at = NOW(),
  discarded_by = ?,
  updated_at = NOW()
WHERE uuid = ? AND status != 'DISCARDED';

-- 사용 이력 확인
SELECT COUNT(*) FROM referral_code_usage 
WHERE referral_code_uuid = ? AND used_at IS NOT NULL;
```

#### 영향받는 테이블
- `referral_codes`: UPDATE (상태 변경)
- `referral_code_usage`: SELECT (사용 이력 확인)

### 트랜잭션 범위
- 추천 코드 상태 업데이트를 트랜잭션으로 처리
- 동시성 제어를 위한 락 적용

## 의존성 (Dependencies)

### 내부 서비스
- `AdminsReferralCodesService`: 추천 코드 관리 로직
- `executeQueryWithTransaction`: 트랜잭션 관리

### 외부 서비스
- Redis: 캐시된 추천 코드 정보 무효화
- 알림 서비스: 코드 소유자에게 폐기 알림

## 보안 고려사항 (Security Considerations)
- JWT 기반 관리자 인증 필수
- 관리자 권한 레벨 확인
- 추천 코드 폐기 권한 검증
- 감사 로그 기록 (누가, 언제, 어떤 코드를 폐기했는지)
- 대량 폐기 방지 (Rate Limiting)

## 사용 예시 (Usage Examples)

### cURL
```bash
curl -X DELETE \
  'https://api.example.com/admins/referral-codes/discard/123e4567-e89b-12d3-a456-426614174000' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript/TypeScript
```typescript
const response = await fetch('/admins/referral-codes/discard/123e4567-e89b-12d3-a456-426614174000', {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${adminToken}`
  }
});

const result = await response.json();
```

## 관련 문서
- POST /admins/referral-codes - 추천 코드 생성
- GET /admins/referral-codes/list - 추천 코드 목록 조회
- PATCH /admins/referral-codes/restore/:referralCodeUUID - 추천 코드 복원

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review