# POST /v1/auth-temporary-authorization-code/request-code/:purpose

## 개요
임시 인증 코드를 요청하여 SMS로 발송하는 API입니다. 회원가입 및 비밀번호 재설정 시 사용됩니다.

## 기본 정보
- **URL**: `/v1/auth-temporary-authorization-code/request-code/:purpose`
- **Method**: `POST`
- **Authentication**: Not Required (Public API)
- **Content-Type**: `application/json`

## 요청

### URL 파라미터
| 파라미터 | 타입 | 필수 | 가능한 값 | 설명 |
|---------|------|------|----------|---------|
| purpose | string | 필수 | SIGN_UP, RESET_PASSWORD | 인증 코드 용도 설명 |

### 요청 본문
```json
{
  "phone": "01012345678",
  "locale": "ko-KR"
}
```

### 요청 필드 설명
| 필드 | 타입 | 필수 | 예시값 | 설명 |
|------|------|------|---------|------|
| phone | string | 필수 | 휴대폰 번호 | 한국 형식 |
| locale | string | 선택 | 기본: ko-KR | 언어 및 지역 설정 |

## 응답

### 성공 응답 (201 Created)
```json
{
  "authorizationCode": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "phone": "01012345678",
    "isVerified": false,
    "expiresAt": "2024-01-15T16:00:00.000Z",
    "createdAt": "2024-01-15T15:30:00.000Z"
  },
  "user": null,
  "message": "인증 코드가 발송되었습니다."
}
```

### 기존 가입된 사용자 응답 (201 Created)
```json
{
  "authorizationCode": null,
  "user": {
    "uuid": "770g0600-g40d-63f6-c938-668877662222",
    "phone": "01012345678",
    "name": "홍길동",
    "state": "ACTIVE"
  },
  "message": "이미 가입된 사용자입니다."
}
```

## 오류 응답

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "phone must be a valid mobile phone number from ko-KR",
  "error": "Bad Request"
}
```

### 403 Forbidden (RESET_PASSWORD 시)
```json
{
  "statusCode": 403,
  "message": "필수 정보가 설정되지 않은 사용자입니다.",
  "error": "Forbidden"
}
```

### 404 Not Found (RESET_PASSWORD 시)
```json
{
  "statusCode": 404,
  "message": "등록된 사용자를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

## 비즈니스 로직

### 1. SIGN_UP 시
- 사용자의 기존 가입 여부 확인
- 기존 가입자인 경우 사용자 정보 반환
- 신규인 경우 인증 코드 생성 및 SMS 발송

### 2. RESET_PASSWORD 시
- 기존 가입자 필수 확인
- 필수 정보 설정 여부 검증 (이름)
- 인증 코드 생성 및 SMS 발송

### 3. SMS 발송
- 6자리 숫자 인증 코드 생성
- 30분 만료 시간 설정
- SMS 발송 (1일 최대 인증 시도 제한)

## 사용 예시

### JavaScript/TypeScript
```typescript
async function requestAuthCode(purpose: 'SIGN_UP' | 'RESET_PASSWORD', phone: string) {
  const response = await fetch(`/v1/auth-temporary-authorization-code/request-code/${purpose}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      phone: phone,
      locale: 'ko-KR'
    })
  });
  
  if (!response.ok) {
    throw new Error(`Auth code request failed: ${response.status}`);
  }
  
  return await response.json();
}

// 회원가입용 인증 코드 요청
try {
  const result = await requestAuthCode('SIGN_UP', '01012345678');
  
  if (result.authorizationCode) {
    console.log('인증 코드가 발송되었습니다.');
    console.log(`만료 시간: ${result.authorizationCode.expiresAt}`);
  } else if (result.user) {
    console.log('이미 가입된 사용자입니다.');
    console.log(`기존 사용자: ${result.user.name}`);
  }
} catch (error) {
  console.error('인증 코드 요청 실패:', error.message);
}
```

### cURL
```bash
# 회원가입 인증 코드 요청
curl -X POST \
  "https://api.hyeonjangtong.com/v1/auth-temporary-authorization-code/request-code/SIGN_UP" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "01012345678",
    "locale": "ko-KR"
  }'

# 비밀번호 재설정 인증 코드 요청
curl -X POST \
  "https://api.hyeonjangtong.com/v1/auth-temporary-authorization-code/request-code/RESET_PASSWORD" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "01087654321",
    "locale": "ko-KR"
  }'
```

## 관련 API
- [PATCH /v1/auth-temporary-authorization-code/certificate/:purpose](./PATCH-auth-temporary-authorization-code-certificate-purpose.md) - 인증 코드 확인

## 업데이트 내역
- **2024-08-27**: 초기 API 문서 생성

---
*이 문서는 HyeonJangTong API v1.0 기준으로 작성되었습니다.*