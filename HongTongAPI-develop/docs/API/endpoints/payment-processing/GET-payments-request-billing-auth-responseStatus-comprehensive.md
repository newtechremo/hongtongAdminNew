# GET /payments/request-billing-auth/:responseStatus

## 개요
토스페이먼츠 빌링키 인증 콜백을 처리하는 API입니다. 사용자가 카드 등록 과정에서 인증을 완료한 후 토스페이먼츠에서 리디렉션하는 콜백 URL로 사용됩니다.

## 기본 정보
- **HTTP Method**: GET
- **Endpoint**: `/v1/payments/request-billing-auth/:responseStatus`
- **Content-Type**: `application/json`
- **인증**: 토스페이먼츠 콜백으로 인증 불필요

## Path Parameters

### responseStatus
- **Type**: `string`
- **Required**: `true`
- **Enum**: `'success' | 'fail'`
- **Description**: 토스페이먼츠 빌링키 인증 결과
  - `success`: 인증 성공
  - `fail`: 인증 실패

## Query Parameters

### customerKey
- **Type**: `string`
- **Required**: `true`
- **Format**: UUID v4
- **Description**: 고객 식별자. 토스페이먼츠에서 빌링키와 연결하는 고유 식별자

### authKey
- **Type**: `string`
- **Required**: `true`
- **Max Length**: 300
- **Description**: 토스페이먼츠에서 제공하는 인증 키

### message (optional)
- **Type**: `string`
- **Required**: `false`
- **Description**: 토스페이먼츠에서 제공하는 추가 메시지 (주로 실패 시)

### code (optional)
- **Type**: `string`
- **Required**: `false`
- **Description**: 토스페이먼츠에서 제공하는 오류 코드 (주로 실패 시)

## Request Example

```http
GET /v1/payments/request-billing-auth/success?customerKey=12345678-1234-1234-1234-123456789abc&authKey=AUTH_KEY_FROM_TOSS&message=success&code=SUCCESS
Host: api.hongtong.com
```

## Response

### Success Response (200 OK)

```typescript
interface BillingKeyResponse {
  orderId: string;
  data: TossBillingKeyData;
}

interface TossBillingKeyData {
  billingKey: string;
  customerKey: string;
  authenticatedAt: string;
  card: {
    company: string;
    number: string;
    cardType: string;
    ownerType: string;
  };
}
```

### Success Response Example

```json
{
  "orderId": "12345678-1234-1234-1234-123456789abc",
  "data": {
    "billingKey": "BK_ePeqZ8L0KVgaRD4mQWYVgejaj6wn7eMQdR7o_dDa9l7y8vA",
    "customerKey": "12345678-1234-1234-1234-123456789abc",
    "authenticatedAt": "2024-01-15T09:30:00+09:00",
    "card": {
      "company": "현대카드",
      "number": "433012******1234",
      "cardType": "신용",
      "ownerType": "개인"
    }
  }
}
```

### Error Responses

#### 400 Bad Request
잘못된 요청 파라미터

```json
{
  "statusCode": 400,
  "message": "Invalid customerKey format",
  "error": "Bad Request"
}
```

#### 500 Internal Server Error
토스페이먼츠 API 호출 실패

```json
{
  "statusCode": 500,
  "message": "Failed to process billing key request",
  "error": "Internal Server Error"
}
```

## Business Logic

### 처리 흐름

1. **파라미터 검증**
   - `responseStatus`가 'success' 또는 'fail'인지 확인
   - `customerKey`가 유효한 UUID 형식인지 확인
   - `authKey`가 300자 이하인지 확인

2. **토스페이먼츠 API 호출**
   - 제공된 `authKey`와 `customerKey`로 토스페이먼츠 빌링키 API 호출
   - 빌링키 정보와 카드 정보 조회

3. **응답 생성**
   - 새로운 `orderId` 생성 (UUID)
   - 토스페이먼츠 응답 데이터와 함께 반환

### 인증 처리

- `responseStatus`가 'success'인 경우: 정상 빌링키 등록 처리
- `responseStatus`가 'fail'인 경우: 실패 상태로 처리하지만 동일한 로직 수행

## Integration Notes

### 토스페이먼츠 연동

이 API는 토스페이먼츠의 빌링키 등록 프로세스의 콜백 URL로 사용됩니다:

1. **클라이언트에서 빌링키 등록 요청**
2. **토스페이먼츠 인증 페이지로 리디렉션**
3. **사용자 카드 정보 입력 및 인증**
4. **토스페이먼츠에서 이 API로 콜백**
5. **빌링키 정보 조회 및 저장**

### 보안 고려사항

- 토스페이먼츠에서만 호출되어야 하는 콜백 URL
- IP 화이트리스트 설정 권장
- HTTPS 필수
- 민감한 카드 정보는 마스킹되어 제공

### 테스트 환경

테스트 목적으로 `/test/request-billing-auth/:responseStatus` 엔드포인트도 제공되며, 동일한 로직을 수행합니다.

## Error Handling

### 공통 오류 처리

- 잘못된 UUID 형식: 400 Bad Request
- 토스페이먼츠 API 오류: 500 Internal Server Error
- 네트워크 타임아웃: 408 Request Timeout

### 로깅

모든 요청과 응답은 보안을 위해 로깅되며, 민감한 정보는 마스킹됩니다.

## Related APIs

- `POST /payments/confirm` - 결제 승인
- `POST /payments/test/orderId` - 테스트용 주문 ID 생성
- `GET /payments/test/request-billing-auth/:responseStatus` - 테스트용 빌링키 콜백

## Changelog

- **v1.0.0**: 초기 빌링키 콜백 API 구현
- **v1.1.0**: 테스트 환경 지원 추가
- **v1.2.0**: 오류 처리 및 로깅 개선