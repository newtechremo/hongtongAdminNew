# POST /v1/consent-links

## ⚠️ DEVELOPMENT ONLY - NOT PRODUCTION READY ⚠️

> **CRITICAL SECURITY WARNING**: This API endpoint is currently a development stub with NO AUTHENTICATION and minimal functionality. It is NOT safe for production use and should only be used for development and testing purposes.

## 개요
**[개발 단계]** 동의 링크 생성 기능의 기본적인 데이터 저장 기능만 구현된 개발용 API입니다. 현재 상태에서는 SMS 전송, 실제 동의 처리, 보안 검증 등의 핵심 기능이 구현되지 않았습니다.

### 현재 구현 상태
- ✅ 기본 데이터 저장 (ConsentLink 엔티티에 저장)
- ❌ SMS 전송 기능
- ❌ 실제 동의 링크 생성
- ❌ 인증 및 권한 검증
- ❌ 입력 데이터 보안 검증
- ❌ 비즈니스 로직 검증

## 기본 정보
- **URL**: `/v1/consent-links`
- **Method**: `POST`
- **Authentication**: ❌ **NO AUTHENTICATION - SECURITY RISK**
- **Content-Type**: `application/json`
- **Status**: 🚧 **DEVELOPMENT STUB ONLY**

## 요청

### 헤더
```http
Content-Type: application/json
```
> **보안 주의**: 인증 헤더가 필요하지 않으나 이는 보안 취약점입니다.

### 요청 본문
```json
{
  "createUserWithShortURLList": [
    {
      "phone": "01000000000",
      "locale": "ko-KR",
      "name": "테스트사용자",
      "birthDay": "1990-01-01",
      "gender": "MALE",
      "nationality": "대한민국",
      "affiliatedCompanyType": "CONTRACTOR",
      "affiliatedCompany": "테스트건설",
      "role": "CO_OWNER",
      "teamUUID": "550e8400-e29b-41d4-a716-446655440000",
      "jobTitleUUID": "660f9500-f39c-52e5-b827-557766551111",
      "contractorUUID": "770g0600-g40d-63f6-c938-668877662222",
      "tongPlaceUUID": "880h1700-h51e-74g7-d049-779988773333"
    }
  ],
  "state": "SENDING",
  "stateIndex": 0
}
```
> **개발용 데이터만 사용**: 실제 개인정보나 전화번호 사용 금지

### 요청 필드 설명
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| createUserWithShortURLList | CreateUserWithShortURL[] | 필수 | 동의 링크를 생성할 사용자 목록 (개발용 더미 데이터만) |
| state | ConsentLinkStateEnum | 필수 | 메시지 전송 상태 (현재는 저장만 됨) |
| stateIndex | ConsentLinkStateEnumIndex | 필수 | 메시지 전송 상태 인덱스 (현재는 의미 없음) |

## 응답

### 성공 응답 (201 Created)
**개발 단계 응답 - 실제 기능 없음**
```json
{
  "consentLinks": [
    {
      "uuid": "cc0l5100-l95i-18k1-h48d-11dd22117777",
      "phone": "01000000000", 
      "state": "CREATED",
      "note": "Development stub - No SMS sent, no actual consent link generated"
    }
  ]
}
```

> **주의**: 위 응답의 `state: "SENT_SUCCESS"`나 `shortURL` 필드는 현재 구현되지 않았습니다. 실제로는 데이터베이스에 저장만 되고 SMS 전송이나 URL 생성은 이루어지지 않습니다.

### 에러 응답

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request invalid parameter",
  "error": "Bad Request",
  "errors": [
    {
      "property": "createUserWithShortURLList",
      "constraints": {
        "arrayMinSize": "createUserWithShortURLList must contain at least 1 elements"
      }
    }
  ]
}
```

## 개발 완료를 위한 요구사항

### 필수 구현 항목
1. **인증 시스템**
   - JWT 기반 사용자 인증 구현
   - 관리자 권한 검증 추가
   - API 접근 권한 제어

2. **SMS 전송 기능**
   - SMS 서비스 프로바이더 연동
   - 전송 상태 추적 및 재시도 로직
   - 전송 실패 처리 메커니즘

3. **동의 링크 생성**
   - 실제 접근 가능한 동의 페이지 URL 생성
   - 링크 만료 시간 관리
   - 보안 토큰 기반 링크 검증

4. **데이터 검증**
   - 전화번호 중복 확인
   - 개인정보 유효성 검사
   - 현장/회사 존재 여부 확인

5. **보안 강화**
   - 개인정보 암호화 저장
   - API 호출 빈도 제한
   - 로그 및 감사 추적

### 보안 체크리스트
- [ ] 인증 가드 구현
- [ ] 입력 데이터 검증 및 살균
- [ ] 개인정보 암호화
- [ ] API 호출 제한 (Rate Limiting)
- [ ] 감사 로그 구현
- [ ] HTTPS 강제
- [ ] CORS 정책 설정

## 개발 및 테스트 사용법

### 테스트 시 주의사항
1. **실제 전화번호 사용 금지** - 개발용 더미 번호만 사용
2. **개인정보 입력 금지** - 테스트용 가짜 데이터만 사용
3. **프로덕션 환경 사용 금지** - 개발/테스트 환경에서만 사용

### 현재 동작
```bash
# 현재는 단순히 데이터베이스에 저장만 됨
curl -X POST "https://dev-api.hyeonjangtong.com/v1/consent-links" \
  -H "Content-Type: application/json" \
  -d '{
    "createUserWithShortURLList": [{
      "phone": "01000000000",
      "name": "테스트사용자",
      "locale": "ko-KR"
      // ... 기타 필드
    }],
    "state": "SENDING",
    "stateIndex": 0
  }'
```

## 관련 API (모두 개발 단계)
- [GET /v1/consent-links](./GET-consent-links.md) - 🚧 개발 스텁
- [GET /v1/consent-links/:id](./GET-consent-links-id.md) - 🚧 개발 스텁  
- [PATCH /v1/consent-links/:id](./PATCH-consent-links-id.md) - 🚧 개발 스텁
- [DELETE /v1/consent-links/:id](./DELETE-consent-links-id.md) - 🚧 개발 스텁

## 업데이트 이력
- **2024-08-27**: 초기 API 문서 작성 (개발 단계 표기 누락)
- **2024-08-27**: **CRITICAL CORRECTION** - 개발 스텁 상태 및 보안 경고 추가

---
*⚠️ 이 문서는 개발 중인 기능에 대한 것으로, 프로덕션 사용을 위해서는 추가 개발이 필요합니다.*