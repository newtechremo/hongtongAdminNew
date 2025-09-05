# GET /v1/consent-links

## ⚠️ DEVELOPMENT ONLY - NOT PRODUCTION READY ⚠️

> **CRITICAL SECURITY WARNING**: This API endpoint is currently a development stub with NO AUTHENTICATION and NO FUNCTIONALITY. It returns only a hardcoded string and is NOT safe for production use.

## 개요
**[개발 스텁]** 동의 링크 목록 조회 기능의 개발 스텁입니다. 현재 실제 데이터를 반환하지 않고 하드코딩된 메시지만 반환하는 미완성 상태입니다.

### 현재 구현 상태
- ❌ 실제 데이터 조회 기능 없음
- ❌ 페이지네이션 기능 없음
- ❌ 필터링 기능 없음
- ❌ 인증 및 권한 검증
- ❌ 보안 검증
- ❌ 에러 처리

### 실제 반환값
```typescript
// service 코드에서의 실제 구현
findAll() {
  return "This action returns all consentLinks";
}
```

## 기본 정보
- **URL**: `/v1/consent-links`
- **Method**: `GET`
- **Authentication**: ❌ **NO AUTHENTICATION - SECURITY RISK**
- **Content-Type**: `application/json`
- **Status**: 🚧 **DEVELOPMENT STUB ONLY**

## 현재 응답

### 실제 응답 (200 OK)
```json
"This action returns all consentLinks"
```

> **현실**: 위와 같은 단순 문자열만 반환됩니다. 실제 동의 링크 데이터나 JSON 구조는 구현되지 않았습니다.

### 미래 예상 응답 (구현 완료 후)
```json
{
  "consentLinks": [
    {
      "uuid": "cc0l5100-l95i-18k1-h48d-11dd22117777",
      "phone": "010****5678",
      "name": "테스트사용자",
      "affiliatedCompany": "테스트건설",
      "state": "CREATED",
      "expiresAt": "2024-01-22T15:30:00.000Z",
      "createdAt": "2024-01-15T15:30:00.000Z",
      "isRegistered": false
    }
  ],
  "totalCount": 1,
  "currentPage": 1,
  "totalPages": 1
}
```

## 개발 완료를 위한 요구사항

### 필수 구현 항목
1. **데이터 조회 로직**
   - ConsentLink 엔티티에서 실제 데이터 조회
   - 페이지네이션 구현 (page, limit)
   - 정렬 기능 (생성일시 기준)

2. **필터링 기능**
   - 전송 상태별 필터링 (state)
   - 현장별 필터링 (tongPlaceUUID)
   - 일괄 전송 건별 필터링 (transactionUUID)
   - 날짜 범위 필터링 (생성일, 만료일)

3. **인증 및 권한**
   - JWT 기반 사용자 인증
   - 관리자 또는 해당 현장 권한 확인
   - 개인정보 접근 권한 검증

4. **개인정보 보호**
   - 전화번호 마스킹 처리
   - 민감 정보 필터링
   - 접근 로그 기록

5. **에러 처리**
   - 잘못된 파라미터 검증
   - 권한 없음 에러 처리
   - 시스템 오류 처리

### 보안 체크리스트
- [ ] 인증 가드 구현 (JWTUserGuard 또는 JWTBackOfficeAdminGuard)
- [ ] 권한 기반 접근 제어
- [ ] 개인정보 마스킹 처리
- [ ] API 호출 제한 (Rate Limiting)
- [ ] 감사 로그 구현
- [ ] 입력 검증 및 살균

## 개발 및 테스트

### 현재 테스트 방법
```bash
# 현재는 하드코딩된 문자열만 반환됨
curl -X GET "https://dev-api.hyeonjangtong.com/v1/consent-links"
# 응답: "This action returns all consentLinks"
```

### 구현 완료 후 예상 사용법
```bash
# 관리자 토큰으로 모든 동의 링크 조회
curl -X GET "https://api.hyeonjangtong.com/v1/consent-links?page=1&limit=20" \
  -H "Authorization: Bearer ADMIN_TOKEN"

# 특정 현장의 동의 링크만 조회
curl -X GET "https://api.hyeonjangtong.com/v1/consent-links?tongPlaceUUID=880h1700-h51e-74g7-d049-779988773333" \
  -H "Authorization: Bearer USER_TOKEN"

# 전송 실패한 링크만 조회
curl -X GET "https://api.hyeonjangtong.com/v1/consent-links?state=FAILED" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 구현 가이드

### 서비스 메서드 구현 예시
```typescript
async findAll(query: GetConsentLinksQueryDto, user: JwtUserToken): Promise<ConsentLinksResponse> {
  // 1. 권한 검증
  await this.checkPermission(user, query.tongPlaceUUID);
  
  // 2. 쿼리 빌더 생성
  const queryBuilder = this.consentLinksRepository
    .createQueryBuilder('consentLink')
    .where('1=1');
  
  // 3. 필터링 적용
  if (query.state) {
    queryBuilder.andWhere('consentLink.state = :state', { state: query.state });
  }
  
  if (query.tongPlaceUUID) {
    queryBuilder.andWhere('consentLink.tongPlaceUUID = :tongPlaceUUID', 
      { tongPlaceUUID: query.tongPlaceUUID });
  }
  
  // 4. 페이지네이션
  const [items, total] = await queryBuilder
    .skip((query.page - 1) * query.limit)
    .take(query.limit)
    .orderBy('consentLink.createdAt', 'DESC')
    .getManyAndCount();
  
  // 5. 개인정보 마스킹
  const maskedItems = items.map(item => ({
    ...item,
    phone: this.maskPhoneNumber(item.phone)
  }));
  
  return {
    consentLinks: maskedItems,
    totalCount: total,
    currentPage: query.page,
    totalPages: Math.ceil(total / query.limit)
  };
}
```

## 관련 API (모두 개발 단계)
- [POST /v1/consent-links](./POST-consent-links.md) - 🚧 부분 구현 (데이터 저장만)
- [GET /v1/consent-links/:id](./GET-consent-links-id.md) - 🚧 개발 스텁
- [PATCH /v1/consent-links/:id](./PATCH-consent-links-id.md) - 🚧 개발 스텁  
- [DELETE /v1/consent-links/:id](./DELETE-consent-links-id.md) - 🚧 개발 스텁

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성 (실제 구현 상태 누락)
- **2024-08-27**: **CRITICAL CORRECTION** - 개발 스텁 상태 및 실제 동작 방식 명시

---
*⚠️ 이 문서는 개발 스텁에 대한 것으로, 실제 기능 구현이 완료되어야 사용 가능합니다.*