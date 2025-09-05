# DELETE /contractors/logo-img/{contractorUUID}

## 개요 (Overview)
- **설명**: 시공사의 로고 이미지를 삭제하는 API. 로고 이미지 파일을 S3에서 제거하고 DB에서 참조를 해제
- **도메인**: Contractor Management
- **우선순위**: High
- **인증 필요**: Yes
- **권한 레벨**: Contractor Owner/Co-Owner/Manager

## 기술 명세 (Technical Specification)

### 엔드포인트 정보
- **Controller**: `ContractorsController`
- **Service**: `ContractorsService`
- **Method**: `removeLogoImageToContractor()`
- **Route**: `/contractors/logo-img/{contractorUUID}`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`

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
| contractorUUID | string | Yes | 로고를 삭제할 시공사의 UUID |

#### Request Body
```typescript
{
  "contractorUUID": "string" // 추가 검증용
}
```

### 응답 (Response)

#### Success Response (200)
```typescript
{
  "success": true,
  "message": "로고 이미지가 성공적으로 삭제되었습니다.",
  "data": {
    "contractorUUID": "string",
    "logoImg": null,
    "updatedAt": "ISO 8601 timestamp"
  }
}
```

#### Error Responses
| 상태 코드 | 에러 타입 | 설명 |
|----------|----------|------|
| 400 | ValidationError | 잘못된 UUID 형식 |
| 401 | UnauthorizedException | 인증 실패 |
| 403 | ForbiddenException | 권한 부족 (Owner/Co-Owner/Manager 아님) |
| 404 | NotFoundException | 시공사를 찾을 수 없음 |
| 409 | ConflictException | 로고 이미지가 존재하지 않음 |
| 500 | InternalServerError | S3 삭제 실패 또는 서버 오류 |

## 비즈니스 로직 (Business Logic)

### 처리 흐름
1. JWT 토큰에서 사용자 정보 추출
2. 사용자의 시공사 권한 확인 (Owner/Co-Owner/Manager)
3. 시공사 존재 여부 및 현재 로고 이미지 확인
4. S3에서 기존 로고 이미지 파일 삭제
5. DB에서 logo_img 필드를 NULL로 업데이트
6. 성공 응답 반환

### 주요 비즈니스 규칙
- Owner, Co-Owner, Manager 권한만 로고 삭제 가능
- 기존 로고가 없으면 409 에러 반환
- S3 파일 삭제와 DB 업데이트를 트랜잭션으로 처리
- 로고 삭제 시 기본 로고로 자동 대체되지 않음

## 데이터베이스 작업 (Database Operations)

### MySQL Operations
```sql
-- 시공사 로고 이미지 제거
UPDATE contractors 
SET logo_img = NULL, updated_at = NOW() 
WHERE uuid = ? AND deleted_at IS NULL;
```

#### 영향받는 테이블
- `contractors`: UPDATE (logo_img 필드 NULL 처리)

### 트랜잭션 범위
- S3 파일 삭제와 DB 업데이트를 하나의 트랜잭션으로 처리
- S3 삭제 실패 시 DB 업데이트 롤백

## 의존성 (Dependencies)

### 내부 서비스
- `ContractorsService`: 로고 이미지 업데이트 로직
- `executeQueryWithTransaction`: 트랜잭션 관리

### 외부 서비스
- AWS S3: 로고 이미지 파일 삭제
- Redis: 시공사 정보 캐시 무효화

## 보안 고려사항 (Security Considerations)
- JWT 기반 인증 필수
- 역할 기반 권한 확인 (RoleGuard)
- 시공사 소유권/관리 권한 검증
- S3 객체 삭제 권한 확인
- 감사 로그 기록

## 사용 예시 (Usage Examples)

### cURL
```bash
curl -X DELETE \
  'https://api.example.com/contractors/logo-img/123e4567-e89b-12d3-a456-426614174000' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000"
  }'
```

### JavaScript/TypeScript
```typescript
const response = await fetch('/contractors/logo-img/123e4567-e89b-12d3-a456-426614174000', {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    contractorUUID: '123e4567-e89b-12d3-a456-426614174000'
  })
});

const result = await response.json();
```

## 관련 문서
- POST /contractors/logo-img/:contractorUUID - 시공사 로고 업로드
- GET /contractors/infos - 시공사 정보 조회
- PATCH /contractors/update-infos - 시공사 정보 수정

---
**작성일**: 2025-08-29  
**검수 상태**: ⚠️ Needs Review