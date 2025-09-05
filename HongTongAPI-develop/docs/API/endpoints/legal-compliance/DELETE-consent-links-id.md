# DELETE /v1/consent-links/:id

## ⚠️ DEVELOPMENT ONLY - NOT PRODUCTION READY ⚠️

> **CRITICAL SECURITY WARNING**: This API endpoint is currently a development stub with NO AUTHENTICATION and NO FUNCTIONALITY. It returns only a hardcoded string and is NOT safe for production use.

## 개요
**[개발 스텁]** 동의 링크를 삭제하는 기능의 개발 스텁입니다. 현재 실제 데이터를 삭제하지 않고 하드코딩된 메시지만 반환하는 미완성 상태입니다.

### 현재 구현 상태
- ❌ 실제 데이터 삭제 기능 없음
- ❌ ID 파라미터 처리 없음
- ❌ 논리적 삭제/물리적 삭제 로직 없음
- ❌ 관련 데이터 정리 없음
- ❌ 인증 및 권한 검증
- ❌ 에러 처리

### 실제 반환값
```typescript
// service 코드에서의 실제 구현
remove(id: number) {
  return `This action removes a #${id} consentLink`;
}
```

## 기본 정보
- **URL**: `/v1/consent-links/:id`
- **Method**: `DELETE`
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
"This action removes a #123 consentLink"
```

> **현실**: 위와 같은 단순 문자열만 반환됩니다. ID 파라미터는 문자열에만 포함되고 실제 데이터 삭제는 이루어지지 않습니다.

### 미래 예상 응답 (구현 완료 후)
```json
{
  "isSuccess": true,
  "message": "동의 링크가 성공적으로 삭제되었습니다.",
  "deletedAt": "2024-01-22T15:30:00.000Z"
}
```

## 개발 완료를 위한 요구사항

### 필수 구현 항목
1. **삭제 로직 설계**
   - 논리적 삭제 vs 물리적 삭제 결정
   - ConsentLink 엔티티에서 ID로 데이터 조회 및 삭제
   - UUID 형식 검증
   - 존재하지 않는 ID에 대한 404 처리

2. **비즈니스 규칙**
   - 삭제 가능한 상태 확인 (예: COMPLETED 상태는 삭제 불가)
   - 관련 데이터 정리 (개인정보 완전 삭제)
   - 삭제 전 확인 절차

3. **인증 및 권한**
   - JWT 기반 사용자 인증
   - 관리자 권한 확인 (매우 제한적 권한 필요)
   - 해당 동의 링크 삭제 권한 검증

4. **개인정보 보호**
   - GDPR/개인정보보호법 준수
   - 관련 모든 개인정보 완전 삭제
   - 삭제 로그 기록 (개인정보 제외)

5. **에러 처리**
   - 삭제 불가능한 상태 처리
   - 권한 없음 처리 (403)
   - 리소스 없음 처리 (404)

### 삭제 정책 설계
```typescript
enum DeletionPolicy {
  SOFT_DELETE = 'SOFT_DELETE',  // 논리적 삭제 (복구 가능)
  HARD_DELETE = 'HARD_DELETE'   // 물리적 삭제 (완전 삭제)
}

// 상태별 삭제 정책
const DELETION_POLICIES = {
  PENDING: DeletionPolicy.HARD_DELETE,
  SENDING: DeletionPolicy.SOFT_DELETE,
  SENT_SUCCESS: DeletionPolicy.SOFT_DELETE,
  SENT_FAILED: DeletionPolicy.HARD_DELETE,
  EXPIRED: DeletionPolicy.HARD_DELETE,
  COMPLETED: 'DELETION_PROHIBITED' // 삭제 금지
};
```

### 보안 체크리스트
- [ ] 최고 관리자 권한 필요
- [ ] 삭제 권한 이중 확인
- [ ] UUID 형식 검증
- [ ] 개인정보 완전 삭제 확인
- [ ] 감사 로그 기록 (개인정보 제외)
- [ ] 삭제 불가 상태 체크

## 개발 및 테스트

### 현재 테스트 방법
```bash
# 현재는 하드코딩된 문자열만 반환됨
curl -X DELETE "https://dev-api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777"
# 응답: "This action removes a #cc0l5100-l95i-18k1-h48d-11dd22117777 consentLink"
```

### 구현 완료 후 예상 사용법
```bash
# 최고 관리자가 실패한 동의 링크 삭제
curl -X DELETE "https://api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777" \
  -H "Authorization: Bearer SUPER_ADMIN_TOKEN"

# 만료된 동의 링크 정리
curl -X DELETE "https://api.hyeonjangtong.com/v1/consent-links/cc0l5100-l95i-18k1-h48d-11dd22117777" \
  -H "Authorization: Bearer SUPER_ADMIN_TOKEN" \
  -H "X-Confirm-Deletion: true"
```

## 구현 가이드

### 서비스 메서드 구현 예시
```typescript
async remove(
  id: string, 
  user: JwtUserToken,
  confirmDeletion?: boolean
): Promise<ConsentLinkDeletionResponse> {
  // 1. UUID 형식 검증
  if (!this.isValidUUID(id)) {
    throw new BadRequestException('잘못된 UUID 형식입니다.');
  }
  
  // 2. 최고 권한 검증
  if (user.role !== 'SUPER_ADMIN') {
    throw new ForbiddenException('최고 관리자 권한이 필요합니다.');
  }
  
  // 3. 데이터 조회
  const consentLink = await this.consentLinksRepository.findOne({
    where: { uuid: id }
  });
  
  if (!consentLink) {
    throw new NotFoundException('해당 동의 링크를 찾을 수 없습니다.');
  }
  
  // 4. 삭제 가능성 확인
  if (consentLink.state === 'COMPLETED') {
    throw new BadRequestException('완료된 동의 링크는 삭제할 수 없습니다.');
  }
  
  // 5. 삭제 확인
  if (!confirmDeletion) {
    throw new BadRequestException('삭제 확인이 필요합니다. X-Confirm-Deletion 헤더를 true로 설정하세요.');
  }
  
  // 6. 개인정보 완전 삭제
  const deletionResult = await this.executeSecureDeletion(consentLink);
  
  // 7. 감사 로그 기록 (개인정보 제외)
  await this.auditLogService.log({
    action: 'CONSENT_LINK_DELETED',
    resource: id,
    userId: user.uuid,
    deletionType: deletionResult.deletionType,
    timestamp: new Date()
  });
  
  return {
    isSuccess: true,
    message: '동의 링크가 성공적으로 삭제되었습니다.',
    deletedAt: deletionResult.deletedAt,
    deletionType: deletionResult.deletionType
  };
}

private async executeSecureDeletion(consentLink: ConsentLink) {
  const policy = DELETION_POLICIES[consentLink.state];
  
  if (policy === DeletionPolicy.HARD_DELETE) {
    // 물리적 삭제 - 데이터베이스에서 완전 제거
    await this.consentLinksRepository.remove(consentLink);
    return { deletionType: 'HARD_DELETE', deletedAt: new Date() };
  } else {
    // 논리적 삭제 - 개인정보만 마스킹, 레코드는 유지
    await this.consentLinksRepository.save({
      ...consentLink,
      phone: 'DELETED',
      name: 'DELETED',
      isDeleted: true,
      deletedAt: new Date()
    });
    return { deletionType: 'SOFT_DELETE', deletedAt: new Date() };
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
  "message": "완료된 동의 링크는 삭제할 수 없습니다.",
  "error": "Bad Request"
}

// 403 Forbidden
{
  "statusCode": 403,
  "message": "최고 관리자 권한이 필요합니다.",
  "error": "Forbidden"
}

// 400 Bad Request (확인 필요)
{
  "statusCode": 400,
  "message": "삭제 확인이 필요합니다. X-Confirm-Deletion 헤더를 true로 설정하세요.",
  "error": "Bad Request"
}
```

## 개인정보 보호 고려사항

### 법적 요구사항
1. **개인정보보호법 준수**
   - 개인정보 처리 목적 달성 시 즉시 삭제
   - 삭제 요청 시 지체 없이 삭제
   - 삭제 사실 통지

2. **GDPR 준수** (해외 사용자 대상 시)
   - Right to be forgotten (잊혀질 권리)
   - 완전하고 복구 불가능한 삭제
   - 삭제 증명 제공

### 삭제 범위
- 동의 링크 데이터
- 관련 개인 식별 정보
- 로그 및 백업에서도 완전 삭제
- 제3자 연동 시스템의 데이터도 삭제 요청

## 비즈니스 로직 설계

### 삭제 전 확인사항
1. **상태 확인**: 완료된 등록은 법적 보존 의무 확인
2. **연관 데이터**: 사용자 등록과 연결된 경우 처리 방법 결정
3. **백업 정책**: 백업에서도 완전 삭제 보장

### 삭제 후 처리
1. **알림 발송**: 관련 당사자에게 삭제 완료 알림
2. **시스템 동기화**: 연동된 시스템에 삭제 전파
3. **감사 추적**: 삭제 기록 유지 (개인정보 제외)

## 관련 API (모두 개발 단계)
- [POST /v1/consent-links](./POST-consent-links.md) - 🚧 부분 구현 (데이터 저장만)
- [GET /v1/consent-links](./GET-consent-links.md) - 🚧 개발 스텁
- [GET /v1/consent-links/:id](./GET-consent-links-id.md) - 🚧 개발 스텁
- [PATCH /v1/consent-links/:id](./PATCH-consent-links-id.md) - 🚧 개발 스텁

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성 (인코딩 오류 및 실제 구현 상태 누락)
- **2024-08-27**: **CRITICAL CORRECTION** - 파일 복구 및 개발 스텁 상태, 개인정보 보호 고려사항 추가

---
*⚠️ 이 문서는 개발 스텁에 대한 것으로, 특히 개인정보 삭제와 관련된 민감한 기능이므로 법적 검토 후 신중하게 구현해야 합니다.*