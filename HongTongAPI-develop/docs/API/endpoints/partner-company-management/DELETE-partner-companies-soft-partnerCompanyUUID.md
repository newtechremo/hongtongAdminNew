# DELETE /partner-companies/soft/{partnerCompanyUUID}

## 개요 (Overview)
- **설명**: 협력사를 소프트 삭제(비활성화)하는 API. 실제 데이터 삭제가 아닌 deleted_at 필드를 설정하여 논리적 삭제를 수행
- **도메인**: Partner Company Management
- **우선순위**: Critical
- **인증 필요**: Yes
- **권한 레벨**: User (Owner of Partner Company)

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `PartnerCompaniesController`
- **Service**: `PartnerCompaniesService`
- **Method**: `softRemovePartnerCompany()`
- **Route**: `/partner-companies/soft/{partnerCompanyUUID}`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`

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
| partnerCompanyUUID | string | Yes | 삭제할 협력사의 UUID |

### 응답 (Response)

#### Success Response (200)
```typescript
{
  "success": true,
  "message": "협력사가 성공적으로 삭제되었습니다.",
  "data": {
    "partnerCompanyUUID": "string",
    "deletedAt": "ISO 8601 timestamp"
  }
}
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | 잘못된 UUID 형식 |
| 401 | UnauthorizedException | 인증 실패 |
| 403 | ForbiddenException | 협력사 소유자가 아님 |
| 404 | NotFoundException | 협력사를 찾을 수 없음 |
| 409 | ConflictException | 활성 프로젝트가 있어 삭제 불가 |
| 500 | InternalServerError | 서버 오류 |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. JWT 토큰에서 사용자 UUID 추출
2. 사용자가 해당 협력사의 소유자인지 확인
3. 협력사에 연결된 활성 프로젝트 또는 작업장이 있는지 확인
4. 소프트 삭제 수행 (deleted_at 필드 설정)
5. 관련된 사용자 권한 및 멤버십 비활성화
6. 삭제 완료 응답

### 주요 비즈니스 규칙
- 협력사 소유자만 삭제 가능
- 활성 TongPlace나 프로젝트가 있으면 삭제 불가
- 소프트 삭제만 수행 (하드 삭제 불가)
- 관련 데이터는 참조 무결성을 위해 유지

## 데이터베이스 작업 (Database Operations)

### MySQL Operations
```sql
-- 협력사 소프트 삭제
UPDATE partner_companies 
SET deleted_at = NOW(), updated_at = NOW() 
WHERE uuid = ? AND deleted_at IS NULL;

-- 관련 멤버십 비활성화
UPDATE partner_company_memberships 
SET deleted_at = NOW(), updated_at = NOW() 
WHERE partner_company_uuid = ? AND deleted_at IS NULL;
```

#### 영향받는 테이블
- `partner_companies`: UPDATE (소프트 삭제)
- `partner_company_memberships`: UPDATE (비활성화)
- `partner_company_permissions`: 관련 권한 체크

### 트랜잭션 범위
- 협력사 삭제와 관련 멤버십 비활성화를 하나의 트랜잭션으로 처리
- 실패 시 전체 롤백

## 의존성 (Dependencies)

### 내부 서비스
- `PartnerCompaniesService`: 협력사 삭제 로직
- `executeQueryWithTransaction`: 트랜잭션 관리

### 외부 서비스
- Redis: 세션 및 권한 캐시 무효화

## 보안 고려사항 (Security Considerations)
- JWT 기반 인증 필수
- 협력사 소유권 검증
- 삭제 권한 확인
- 감사 로그 기록
- 개인정보 보호를 위한 소프트 삭제

## 사용 예시 (Usage Examples)

### cURL
```bash
curl -X DELETE \
  'https://api.example.com/partner-companies/soft/123e4567-e89b-12d3-a456-426614174000' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### JavaScript/TypeScript
```typescript
const response = await fetch('/partner-companies/soft/123e4567-e89b-12d3-a456-426614174000', {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const result = await response.json();
```

## 관련 문서
- POST /partner-companies - 협력사 생성
- GET /partner-companies/infos - 협력사 정보 조회
- PATCH /partner-companies/update-infos - 협력사 정보 수정

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review