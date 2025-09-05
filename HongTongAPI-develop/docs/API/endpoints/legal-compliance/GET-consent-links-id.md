# GET /v1/consent-links/:id

## ⚠️ DEVELOPMENT ONLY - NOT PRODUCTION READY ⚠️

> **CRITICAL SECURITY WARNING**: This API endpoint is currently a development stub with NO AUTHENTICATION and NO FUNCTIONALITY. It returns only a hardcoded string and is NOT safe for production use.

## 개요
**[개발 스텁]** 특정 동의 링크의 상세 정보를 조회하는 기능의 개발 스텁입니다. 현재 실제 데이터를 반환하지 않고 하드코딩된 메시지만 반환하는 미완성 상태입니다.

### 현재 구현 상태
- ❌ 실제 데이터 조회 기능 없음
- ❌ ID 파라미터 처리 없음
- ❌ 개인정보 보호 처리 없음
- ❌ 인증 및 권한 검증
- ❌ 에러 처리 (404 Not Found 등)

### 실제 반환값
```typescript
// service 코드에서의 실제 구현
findOne(id: number) {
  return `This action returns a #${id} consentLink`;
}
```

## 기본 정보
- **URL**: `/v1/consent-links/:id`
- **Method**: `GET`
- **Authentication**: ❌ **NO AUTHENTICATION - SECURITY RISK**
- **Content-Type**: `application/json`
- **Status**: 🚧 **DEVELOPMENT STUB ONLY**

## 요청

### URL 파라미터
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| id | string | 필수 | 동의 링크 UUID (현재는 처리되지 않음) |

## 현재 응답

### 실제 응답 (200 OK)
```json
"This action returns a #123 consentLink"
```

> **현실**: 위와 같은 단순 문자열만 반환됩니다. ID 파라미터는 문자열에만 포함되고 실제 데이터 조회는 이루어지지 않습니다.

### 미래 예상 응답 (구현 완료 후)
```json
{
  "uuid": "cc0l5100-l95i-18k1-h48d-11dd22117777",
  "phone": "010****5678",
  "name": "테스트사용자",
  "affiliatedCompany": "테스트건설",
  "state": "CREATED",
  "shortURL": "https://app.hyeonjangtong.com/signup/cc0l5100-l95i-18k1-h48d-11dd22117777",
  "expiresAt": "2024-01-22T15:30:00.000Z",
  "createdAt": "2024-01-15T15:30:00.000Z",
  "updatedAt": "2024-01-15T15:30:00.000Z",
  "isRegistered": false,
  "registeredAt": null
}
```

## 개발 완료를 위한 요구사항

### 필수 구현 항목
1. **데이터 조회 로직**
   - ConsentLink 엔티티에서 ID로 데이터 조회
   - UUID 형식 검증
   - 존재하지 않는 ID에 대한 404 처리

2. **인증 및 권한**
   - JWT 기반 사용자 인증
   - 해당 동의 링크 접근 권한 확인
   - 개인정보 접근 권한 검증

3. **개인정보 보호**
   - 전화번호 마스킹 처리
   - 권한에 따른 정보 필터링
   - 접근 로그 기록

4. **에러 처리**
   - 잘못된 UUID 형식 처리
   - 존재하지 않는 리소스 처리 (404)
   - 권한 없음 처리 (403)

5. **보안 강화**
   - 접근 권한 세밀 제어
   - API 호출 제한
   - 민감 정보 노출 방지

### 보안 체크리스트
- [ ] 인증 가드 구현
- [ ] 권한 기반 접근 제어
- [ ] UUID 형식 검증
- [ ] 개인정보 마스킹 처리
- [ ] 감사 로그 구현
- [ ] Rate Limiting 적용

## 개발 및 테스트

### 현재 테스트 방법
```bash
# 현재는 하드코딩된 문자열만 반환됨
curl -X GET "https://dev-api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777"
# 응답: "This action returns a #cc0l5100-l95i-18k1-h48d-11dd22117777 consentLink"
```

### 구현 완료 후 예상 사용법
```bash
# 관리자가 특정 동의 링크 상세 조회
curl -X GET "https://api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777" \
  -H "Authorization: Bearer ADMIN_TOKEN"

# 해당 현장 관리자가 조회
curl -X GET "https://api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777" \
  -H "Authorization: Bearer USER_TOKEN"
```

## 구현 가이드

### 서비스 메서드 구현 예시
```typescript
async findOne(id: string, user: JwtUserToken): Promise<ConsentLinkDetailResponse> {
  // 1. UUID 형식 검증
  if (!this.isValidUUID(id)) {
    throw new BadRequestException('잘못된 UUID 형식입니다.');
  }
  
  // 2. 데이터 조회
  const consentLink = await this.consentLinksRepository.findOne({
    where: { uuid: id }
  });
  
  if (!consentLink) {
    throw new NotFoundException('해당 동의 링크를 찾을 수 없습니다.');
  }
  
  // 3. 권한 검증
  await this.checkPermission(user, consentLink);
  
  // 4. 개인정보 마스킹
  return {
    ...consentLink,
    phone: this.maskPhoneNumber(consentLink.phone)
  };
}

private async checkPermission(user: JwtUserToken, consentLink: ConsentLink) {
  // 관리자이거나 해당 현장/회사의 관리자인지 확인
  if (user.role !== 'ADMIN' && 
      !await this.hasAccessToConsentLink(user, consentLink)) {
    throw new ForbiddenException('접근 권한이 없습니다.');
  }
}
```

### 예상 에러 응답
```json
// 404 Not Found
{
  "statusCode": 404,
  "message": "해당 동의 링크를 찾을 수 없습니다.",
  "error": "Not Found"
}

// 400 Bad Request  
{
  "statusCode": 400,
  "message": "잘못된 UUID 형식입니다.",
  "error": "Bad Request"
}

// 403 Forbidden
{
  "statusCode": 403,
  "message": "접근 권한이 없습니다.",
  "error": "Forbidden"
}
```

## 관련 API (모두 개발 단계)
- [POST /v1/consent-links](./POST-consent-links.md) - 🚧 부분 구현 (데이터 저장만)
- [GET /v1/consent-links](./GET-consent-links.md) - 🚧 개발 스텁
- [PATCH /v1/consent-links/:id](./PATCH-consent-links-id.md) - 🚧 개발 스텁
- [DELETE /v1/consent-links/:id](./DELETE-consent-links-id.md) - 🚧 개발 스텁

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성 (인코딩 오류 및 실제 구현 상태 누락)
- **2024-08-27**: **CRITICAL CORRECTION** - 파일 복구 및 개발 스텁 상태 명시

---
*⚠️ 이 문서는 개발 스텁에 대한 것으로, 실제 기능 구현이 완료되어야 사용 가능합니다.*