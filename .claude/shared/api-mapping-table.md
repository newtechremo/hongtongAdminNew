# API 매핑 테이블 - 인증 시스템

## 분석 결과 요약
✅ **현재 시스템이 이미 새로운 NestJS API를 사용 중**  
- `request.js`: JWT 인터셉터 완전 구현됨
- `service.js`: `/v1/users/sign-in` 엔드포인트 사용 중
- 토큰 관리 로직이 새로운 API 구조에 맞춰져 있음

## 인증 API 매핑

| 기능 | 기존 PHP API | 새로운 NestJS API | 현재 상태 | 비고 |
|------|-------------|------------------|-----------|------|
| 로그인 | `/hq/common/reactLogin.php` | `/v1/users/sign-in` | ✅ **이미 구현됨** | service.js line 40에서 사용 중 |
| 토큰 갱신 | N/A | `/v1/users/refresh-access-token` | ⚠️ **구현 필요** | 아직 service.js에 없음 |
| 로그아웃 | N/A | `/v1/users/sign-out/:platform` | ⚠️ **구현 필요** | 명시적 로그아웃 API 없음 |
| 비밀번호 변경 | N/A | `/v1/users/reset-password` | ✅ **이미 구현됨** | saveMyInfo() 함수에서 사용 |
| 사용자 정보 수정 | N/A | `/v1/profiles/` | ✅ **이미 구현됨** | saveUser() 함수에서 사용 |

## 요청/응답 구조 비교

### 로그인 API
**현재 구현 (service.js)**:
```javascript
await loadAsync('POST', '/v1/users/sign-in', {
  phone: cleanPhone,
  password: pwd,
}, false, true);
```

**새로운 API 스펙**:
```json
{
  "phone": "+821012345678",
  "password": "123456",
  "deviceToken": "fGzM8mLrRQeF...",
  "appleDeviceToken": null,
  "webDeviceToken": null
}
```

**매핑 현황**: ✅ 구조 호환 (디바이스 토큰 필드는 선택사항)

### HTTP 클라이언트 설정
**현재 request.js 설정**:
```javascript
baseURL: 'https://common-api.tongpeoples.com'
Authorization: `Bearer ${token}` // JWT 자동 삽입
401 에러 시 자동 로그아웃 처리
```

**새로운 API 요구사항**: ✅ 완전 호환

## 추가 구현 필요 항목

### 1. 토큰 갱신 API
```javascript
async function refreshAccessToken(accessToken, refreshToken) {
  return await loadAsync('POST', '/v1/users/refresh-access-token', {
    accessToken: accessToken,
    refreshToken: refreshToken,
  }, false, true);
}
```

### 2. 로그아웃 API
```javascript
async function logout(platform = 'web') {
  return await loadAsync('POST', `/v1/users/sign-out/${platform}`, {}, true);
}
```

### 3. DataMapper 유틸리티
응답 데이터 변환이 필요한 경우를 위한 매핑 클래스 (현재는 불필요)

## 결론
🎯 **Day 1 목표 재평가**: 
- 인증 시스템은 이미 완전히 마이그레이션되어 있음
- JWT 토큰 관리가 정상 작동 중
- 추가로 토큰 갱신과 로그아웃 API만 구현하면 완료

**다음 단계**: Phase 2로 넘어가서 추가 API 함수들 구현 및 테스트