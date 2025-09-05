# POST /payments/test/orderId

## 개요
테스트 환경에서 결제 테스트를 위한 임시 주문 ID를 생성하는 API입니다. 실제 결제 프로세스를 테스트하기 전에 고유한 주문 식별자를 얻기 위해 사용됩니다.

## 기본 정보
- **HTTP Method**: POST
- **Endpoint**: `/v1/payments/test/orderId`
- **Content-Type**: `application/json`
- **인증**: 불필요 (테스트용)

## Request

### Headers
```
Content-Type: application/json
```

### Body
이 API는 요청 본문이 필요하지 않습니다.

### Request Example

```http
POST /v1/payments/test/orderId
Host: api.hongtong.com
Content-Type: application/json

{}
```

```javascript
// JavaScript Example
fetch('/v1/payments/test/orderId', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({})
});
```

```bash
# cURL Example
curl -X POST \
  https://api.hongtong.com/v1/payments/test/orderId \
  -H 'Content-Type: application/json' \
  -d '{}'
```

## Response

### Success Response (200 OK)

```typescript
interface TestOrderIdResponse {
  orderId: string;
}
```

### Response Example

```json
{
  "orderId": "a7b8c9d0-e1f2-4g5h-6i7j-8k9l0m1n2o3p"
}
```

### Response Fields

#### orderId
- **Type**: `string`
- **Format**: UUID v4
- **Description**: 생성된 테스트용 주문 ID
- **Example**: `"a7b8c9d0-e1f2-4g5h-6i7j-8k9l0m1n2o3p"`

## Business Logic

### 주문 ID 생성 규칙

1. **UUID v4 형식 사용**
   - 32자리 16진수 문자열
   - 하이픈으로 구분된 8-4-4-4-12 형식
   - 예: `123e4567-e89b-12d3-a456-426614174000`

2. **고유성 보장**
   - 매 호출마다 새로운 고유 ID 생성
   - 중복 가능성 극도로 낮음
   - 타임스탬프 기반이 아닌 랜덤 생성

3. **테스트 환경 전용**
   - 실제 결제 시스템과는 독립적
   - 개발/테스트 목적으로만 사용
   - 프로덕션 결제와 혼동 방지

## Usage Scenarios

### 1. 결제 플로우 테스트

```javascript
// 1. 테스트 주문 ID 생성
const orderResponse = await fetch('/v1/payments/test/orderId', {
  method: 'POST'
});
const { orderId } = await orderResponse.json();

// 2. 결제 요청에 사용
const paymentData = {
  orderId: orderId,
  amount: 10000,
  orderName: "테스트 상품"
};
```

### 2. 자동화된 테스트

```javascript
// Jest 테스트 예시
describe('Payment Flow Test', () => {
  let testOrderId;

  beforeEach(async () => {
    const response = await request(app)
      .post('/v1/payments/test/orderId')
      .expect(200);
    
    testOrderId = response.body.orderId;
    expect(testOrderId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('should process payment with generated order ID', async () => {
    // 생성된 testOrderId로 결제 테스트 진행
  });
});
```

### 3. 토스페이먼츠 연동 테스트

```javascript
// 토스페이먼츠 결제창 연동
async function initializeTossPayments() {
  // 1. 테스트 주문 ID 생성
  const { orderId } = await generateTestOrderId();
  
  // 2. 토스페이먼츠 결제창 초기화
  const tossPayments = TossPayments(clientKey);
  
  // 3. 결제 요청
  await tossPayments.requestPayment('카드', {
    amount: 10000,
    orderId: orderId,
    orderName: '테스트 결제',
    customerName: '홍길동',
    successUrl: window.location.origin + '/success',
    failUrl: window.location.origin + '/fail',
  });
}
```

## Integration Notes

### 토스페이먼츠 연동

이 API로 생성된 주문 ID는 토스페이먼츠 테스트 환경에서 사용할 수 있습니다:

- **테스트 카드번호**: 사용 가능
- **실제 결제**: 발생하지 않음
- **웹훅 테스트**: 가능

### 개발 환경 설정

```javascript
// 환경별 엔드포인트 설정
const API_ENDPOINTS = {
  development: 'http://localhost:3000',
  test: 'https://test-api.hongtong.com',
  production: 'https://api.hongtong.com'
};

const generateOrderId = async () => {
  const response = await fetch(`${API_ENDPOINTS.test}/v1/payments/test/orderId`, {
    method: 'POST'
  });
  return response.json();
};
```

## Error Handling

### 일반적인 오류는 발생하지 않음

이 API는 매우 단순한 UUID 생성 기능만 수행하므로 일반적으로 오류가 발생하지 않습니다.

### 시스템 오류 시

```json
{
  "statusCode": 500,
  "message": "Failed to generate order ID",
  "error": "Internal Server Error"
}
```

## Performance Considerations

### 응답 시간
- 일반적으로 1ms 이하
- UUID 생성은 매우 빠른 연산

### 호출 제한
- 테스트용이므로 특별한 제한 없음
- 과도한 호출 시 일반적인 API 제한 적용 가능

## Security Notes

### 보안 고려사항

1. **테스트 환경 전용**
   - 프로덕션에서는 사용하지 않음
   - 실제 결제 데이터와 분리

2. **인증 불필요**
   - 테스트 목적으로 누구나 호출 가능
   - 민감한 정보 포함하지 않음

3. **추적 가능성**
   - 생성된 ID는 로그에 기록
   - 테스트 결과 추적 용이

## Related APIs

- `POST /payments/confirm` - 실제 결제 승인
- `GET /payments/request-billing-auth/:responseStatus` - 빌링키 콜백
- `POST /payments/test/card-docs` - 테스트용 카드 정보
- `POST /payments/test/payment-docs` - 테스트용 결제 정보

## Testing

### Unit Test Example

```javascript
describe('POST /payments/test/orderId', () => {
  it('should generate a valid UUID v4', async () => {
    const response = await request(app)
      .post('/v1/payments/test/orderId')
      .expect(200);

    const { orderId } = response.body;
    
    // UUID v4 형식 검증
    const uuidV4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    expect(orderId).toMatch(uuidV4Regex);
  });

  it('should generate unique IDs on multiple calls', async () => {
    const response1 = await request(app).post('/v1/payments/test/orderId');
    const response2 = await request(app).post('/v1/payments/test/orderId');
    
    expect(response1.body.orderId).not.toBe(response2.body.orderId);
  });
});
```

## Changelog

- **v1.0.0**: 초기 테스트 주문 ID 생성 API 구현
- **v1.1.0**: UUID v4 형식 검증 추가
- **v1.2.0**: 로깅 및 모니터링 개선