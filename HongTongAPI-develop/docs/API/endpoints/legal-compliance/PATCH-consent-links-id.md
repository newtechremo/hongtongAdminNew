# PATCH /v1/consent-links/:id

## ⚠️ DEVELOPMENT ONLY - NOT PRODUCTION READY ⚠️

> **CRITICAL SECURITY WARNING**: This API endpoint is currently a development stub with NO AUTHENTICATION and NO FUNCTIONALITY. It returns only a hardcoded string and is NOT safe for production use.

## 개요
**[개발 스텁]** 동의 링크의 상태를 업데이트하는 기능의 개발 스텁입니다. 현재 실제 데이터를 업데이트하지 않고 하드코딩된 메시지만 반환하는 미완성 상태입니다.

### 현재 구현 상태
- ❌ 실제 데이터 업데이트 기능 없음
- ❌ ID 파라미터 처리 없음
- ❌ 요청 본문 처리 없음
- ❌ 상태 변경 로직 없음
- ❌ 인증 및 권한 검증
- ❌ 에러 처리

### 실제 반환값
```typescript
// service 코드에서의 실제 구현
update(id: number, updateConsentLinkDto: UpdateConsentLinkDto) {
  return `This action updates a #${id} consentLink`;
}
```

## 기본 정보
- **URL**: `/v1/consent-links/:id`
- **Method**: `PATCH`
- **Authentication**: ❌ **NO AUTHENTICATION - SECURITY RISK**
- **Content-Type**: `application/json`
- **Status**: 🚧 **DEVELOPMENT STUB ONLY**

## 요청

### URL 파라미터
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| id | string | 필수 | 동의 링크 UUID (현재는 처리되지 않음) |

### 요청 본문 (현재는 무시됨)
```json
{
  "state": "EXPIRED",
  "stateIndex": 3
}
```
> **주의**: 위 요청 본문은 현재 처리되지 않습니다.

## 현재 응답

### 실제 응답 (200 OK)
```json
"This action updates a #123 consentLink"
```

> **현실**: 위와 같은 단순 문자열만 반환됩니다. ID 파라미터와 요청 본문은 무시되고 실제 데이터 업데이트는 이루어지지 않습니다.

### 미래 예상 응답 (구현 완료 후)
```json
{
  "uuid": "cc0l5100-l95i-18k1-h48d-11dd22117777",
  "state": "EXPIRED",
  "stateIndex": 3,
  "updatedAt": "2024-01-22T15:30:00.000Z"
}
```

## 개발 완료를 위한 요구사항

### 필수 구현 항목
1. **데이터 업데이트 로직**
   - ConsentLink 엔티티에서 ID로 데이터 조회 및 업데이트
   - UUID 형식 검증
   - 존재하지 않는 ID에 대한 404 처리

2. **상태 관리 로직**
   - 유효한 상태 전환 규칙 구현
   - 상태별 비즈니스 로직 처리
   - 상태 변경 이력 기록

3. **인증 및 권한**
   - JWT 기반 사용자 인증
   - 관리자 권한 확인
   - 해당 동의 링크 수정 권한 검증

4. **입력 검증**
   - 요청 본문 DTO 검증
   - 유효한 상태값 확인
   - 필수 필드 검증

5. **에러 처리**
   - 잘못된 상태 전환 처리
   - 권한 없음 처리 (403)
   - 리소스 없음 처리 (404)

### 상태 관리 설계
```typescript
enum ConsentLinkState {
  PENDING = 'PENDING',
  SENDING = 'SENDING', 
  SENT_SUCCESS = 'SENT_SUCCESS',
  SENT_FAILED = 'SENT_FAILED',
  EXPIRED = 'EXPIRED',
  COMPLETED = 'COMPLETED'
}

// 유효한 상태 전환 규칙
const VALID_STATE_TRANSITIONS = {
  PENDING: ['SENDING'],
  SENDING: ['SENT_SUCCESS', 'SENT_FAILED'],
  SENT_SUCCESS: ['EXPIRED', 'COMPLETED'],
  SENT_FAILED: ['SENDING'],
  EXPIRED: [],
  COMPLETED: []
};
```

### 보안 체크리스트
- [ ] 관리자 인증 가드 구현
- [ ] 권한 기반 접근 제어
- [ ] UUID 형식 검증
- [ ] 입력 데이터 검증 및 살균
- [ ] 상태 전환 권한 검증
- [ ] 감사 로그 구현

## 개발 및 테스트

### 현재 테스트 방법
```bash
# 현재는 하드코딩된 문자열만 반환됨
curl -X PATCH "https://dev-api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777" \
  -H "Content-Type: application/json" \
  -d '{
    "state": "EXPIRED",
    "stateIndex": 3
  }'
# 응답: "This action updates a #cc0l5100-l95i-18k1-h48d-11dd22117777 consentLink"
```

### 구현 완료 후 예상 사용법
```bash
# 관리자가 동의 링크 상태를 만료로 변경
curl -X PATCH "https://api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "state": "EXPIRED",
    "stateIndex": 3
  }'

# SMS 전송 실패로 상태 변경
curl -X PATCH "https://api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "state": "SENT_FAILED",
    "stateIndex": 2,
    "failureReason": "전화번호 오류"
  }'
```

## 구현 가이드

### 서비스 메서드 구현 예시
```typescript
async update(
  id: string, 
  updateConsentLinkDto: UpdateConsentLinkDto, 
  user: JwtUserToken
): Promise<ConsentLinkUpdateResponse> {
  // 1. UUID 형식 검증
  if (!this.isValidUUID(id)) {
    throw new BadRequestException('잘못된 UUID 형식입니다.');
  }
  
  // 2. 권한 검증
  if (user.role !== 'ADMIN') {
    throw new ForbiddenException('관리자 권한이 필요합니다.');
  }
  
  // 3. 데이터 조회
  const consentLink = await this.consentLinksRepository.findOne({
    where: { uuid: id }
  });
  
  if (!consentLink) {
    throw new NotFoundException('해당 동의 링크를 찾을 수 없습니다.');
  }
  
  // 4. 상태 전환 검증
  if (!this.isValidStateTransition(consentLink.state, updateConsentLinkDto.state)) {
    throw new BadRequestException('잘못된 상태 전환입니다.');
  }
  
  // 5. 데이터 업데이트
  const updatedConsentLink = await this.consentLinksRepository.save({
    ...consentLink,
    ...updateConsentLinkDto,
    updatedAt: new Date()
  });
  
  // 6. 감사 로그 기록
  await this.auditLogService.log({
    action: 'CONSENT_LINK_UPDATED',
    resource: id,
    userId: user.uuid,
    changes: updateConsentLinkDto
  });
  
  return updatedConsentLink;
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
  "message": "잘못된 상태 전환입니다. COMPLETED 상태에서 PENDING 상태로 변경할 수 없습니다.",
  "error": "Bad Request"
}

// 403 Forbidden
{
  "statusCode": 403,
  "message": "관리자 권한이 필요합니다.",
  "error": "Forbidden"
}
```

## 비즈니스 로직 설계

### 상태별 처리 로직
1. **EXPIRED 변경 시**
   - 링크 만료 처리
   - 관련 알림 발송
   - 재전송 옵션 제공

2. **COMPLETED 변경 시**
   - 사용자 등록 완료 처리
   - 관련 시스템 연동
   - 완료 알림 발송

3. **SENT_FAILED 변경 시**
   - 실패 사유 기록
   - 재전송 대기열 추가
   - 관리자 알림

## 관련 API (모두 개발 단계)
- [POST /v1/consent-links](./POST-consent-links.md) - 🚧 부분 구현 (데이터 저장만)
- [GET /v1/consent-links](./GET-consent-links.md) - 🚧 개발 스텁
- [GET /v1/consent-links/:id](./GET-consent-links-id.md) - 🚧 개발 스텁
- [DELETE /v1/consent-links/:id](./DELETE-consent-links-id.md) - 🚧 개발 스텁

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성 (인코딩 오류 및 실제 구현 상태 누락)
- **2024-08-27**: **CRITICAL CORRECTION** - 파일 복구 및 개발 스텁 상태 명시

---
*⚠️ 이 문서는 개발 스텁에 대한 것으로, 실제 기능 구현이 완료되어야 사용 가능합니다.*