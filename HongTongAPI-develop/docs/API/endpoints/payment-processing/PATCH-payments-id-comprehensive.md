# PATCH /payments/:id

## 개요
기존 결제 정보를 수정하는 API입니다. 결제 상태, 금액, 기타 결제 관련 메타데이터를 업데이트할 때 사용됩니다. 주로 결제 후속 처리나 관리자 수정 작업에서 활용됩니다.

## 기본 정보
- **HTTP Method**: PATCH
- **Endpoint**: `/v1/payments/:id`
- **Content-Type**: `application/json`
- **인증**: 필요 (JWT Token)

## Path Parameters

### id
- **Type**: `string` | `number`
- **Required**: `true`
- **Description**: 수정할 결제 항목의 고유 식별자
- **Example**: `"12345"` 또는 `12345`

## Request Headers

```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

## Request Body

### UpdatePaymentDto

```typescript
interface UpdatePaymentDto {
  paymentKey?: string;     // 토스페이먼츠 결제 키
  orderId?: string;        // 주문 식별자
  amount?: number;         // 결제 금액
}
```

### Request Body Fields

#### paymentKey (optional)
- **Type**: `string`
- **Description**: 토스페이먼츠에서 제공하는 결제 키
- **Example**: `"tviva20241234567890123456789012"`
- **Validation**: 문자열 형식

#### orderId (optional)
- **Type**: `string`
- **Description**: 주문 식별자 (일반적으로 UUID)
- **Example**: `"a7b8c9d0-e1f2-4g5h-6i7j-8k9l0m1n2o3p"`
- **Validation**: 문자열 형식

#### amount (optional)
- **Type**: `number`
- **Description**: 결제 금액 (원화 기준, 정수)
- **Example**: `15000`
- **Minimum**: `100` (최소 결제 금액)
- **Maximum**: `10000000` (1천만원)

## Request Examples

### 결제 금액 수정

```http
PATCH /v1/payments/12345
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "amount": 25000
}
```

### 결제키와 주문ID 수정

```http
PATCH /v1/payments/12345
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "paymentKey": "tviva20241234567890123456789012",
  "orderId": "new-order-id-uuid-v4-format",
  "amount": 30000
}
```

### JavaScript Example

```javascript
const updatePayment = async (paymentId, updateData) => {
  try {
    const response = await fetch(`/v1/payments/${paymentId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Payment update failed:', error);
    throw error;
  }
};

// 사용 예시
await updatePayment(12345, {
  amount: 25000,
  orderId: "updated-order-id"
});
```

## Response

### Success Response (200 OK)

```typescript
interface UpdatePaymentResponse {
  id: number;
  paymentKey: string;
  orderId: string;
  amount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}
```

### Success Response Example

```json
{
  "id": 12345,
  "paymentKey": "tviva20241234567890123456789012",
  "orderId": "a7b8c9d0-e1f2-4g5h-6i7j-8k9l0m1n2o3p",
  "amount": 25000,
  "status": "PAID",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:45:00.000Z"
}
```

## Error Responses

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": [
    "amount must be a positive number",
    "paymentKey must be a string"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Payment not found",
  "error": "Not Found"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to update payment",
  "error": "Forbidden"
}
```

### 409 Conflict

```json
{
  "statusCode": 409,
  "message": "Payment is already processed and cannot be modified",
  "error": "Conflict"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

## Business Logic

### 수정 가능한 조건

1. **결제 상태 확인**
   - 취소된 결제는 수정 불가
   - 환불 처리된 결제는 일부 필드만 수정 가능
   - 진행 중인 결제만 완전 수정 가능

2. **권한 검증**
   - 해당 결제에 대한 수정 권한 확인
   - 관리자 권한 또는 결제 소유자 권한 필요

3. **데이터 검증**
   - 금액은 양수만 허용
   - 결제키 형식 검증
   - 주문ID 중복 검증

### 수정 프로세스

1. **인증 및 권한 확인**
2. **결제 항목 존재 여부 확인**
3. **수정 가능 상태 검증**
4. **입력 데이터 검증**
5. **데이터베이스 업데이트**
6. **응답 반환**

## Usage Scenarios

### 1. 관리자 결제 수정

```javascript
// 관리자가 결제 금액 오류 수정
const correctPaymentAmount = async (paymentId, correctAmount) => {
  return await updatePayment(paymentId, {
    amount: correctAmount
  });
};
```

### 2. 결제 상태 동기화

```javascript
// 토스페이먼츠와 동기화 후 결제키 업데이트
const syncPaymentKey = async (paymentId, newPaymentKey) => {
  return await updatePayment(paymentId, {
    paymentKey: newPaymentKey
  });
};
```

### 3. 주문 정보 갱신

```javascript
// 주문 시스템과 연동 시 주문ID 업데이트
const updateOrderReference = async (paymentId, newOrderId) => {
  return await updatePayment(paymentId, {
    orderId: newOrderId
  });
};
```

## Security Considerations

### 권한 관리

- **관리자 권한**: 모든 결제 수정 가능
- **일반 사용자**: 자신의 결제만 제한적 수정 가능
- **파트너 회사**: 소속 사용자 결제만 수정 가능

### 데이터 보호

- 민감한 결제 정보는 마스킹하여 로그 기록
- 수정 이력 추적 및 감사 로그 유지
- 중요한 변경사항은 승인 프로세스 필요

### API 보안

- JWT 토큰을 통한 인증 필수
- HTTPS 통신 강제
- Rate limiting 적용

## Integration Notes

### 토스페이먼츠 연동

결제키나 금액 수정 시 토스페이먼츠 API와 동기화가 필요할 수 있습니다:

```javascript
const syncWithTossPayments = async (paymentId, updateData) => {
  // 1. 현장통 결제 정보 업데이트
  const updatedPayment = await updatePayment(paymentId, updateData);
  
  // 2. 토스페이먼츠 API 호출하여 동기화
  if (updateData.amount) {
    await tossPaymentsClient.updatePayment({
      paymentKey: updatedPayment.paymentKey,
      amount: updateData.amount
    });
  }
  
  return updatedPayment;
};
```

### 웹훅 처리

결제 정보 수정 후 관련 시스템에 알림:

```javascript
const updatePaymentWithNotification = async (paymentId, updateData) => {
  const result = await updatePayment(paymentId, updateData);
  
  // 웹훅 발송
  await sendWebhook('payment.updated', {
    paymentId: result.id,
    changes: updateData,
    timestamp: new Date().toISOString()
  });
  
  return result;
};
```

## Performance Considerations

### 최적화 방안

- 수정 빈도가 높은 필드는 인덱스 최적화
- 대량 수정 시 배치 처리 고려
- 캐시 무효화 전략 적용

### 모니터링

- 수정 빈도 모니터링
- 응답 시간 추적
- 오류율 모니터링

## Related APIs

- `POST /payments/confirm` - 결제 승인
- `DELETE /payments/:id` - 결제 삭제
- `GET /payments/:id` - 결제 조회
- `POST /payments/test/orderId` - 테스트 주문 ID 생성

## Testing

### Unit Test Example

```javascript
describe('PATCH /payments/:id', () => {
  it('should update payment amount', async () => {
    const paymentId = 12345;
    const updateData = { amount: 25000 };

    const response = await request(app)
      .patch(`/v1/payments/${paymentId}`)
      .set('Authorization', `Bearer ${validToken}`)
      .send(updateData)
      .expect(200);

    expect(response.body.amount).toBe(25000);
    expect(response.body.id).toBe(paymentId);
  });

  it('should return 404 for non-existent payment', async () => {
    await request(app)
      .patch('/v1/payments/999999')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ amount: 10000 })
      .expect(404);
  });
});
```

## Changelog

- **v1.0.0**: 초기 결제 수정 API 구현
- **v1.1.0**: 권한 관리 시스템 추가
- **v1.2.0**: 토스페이먼츠 동기화 기능 추가
- **v1.3.0**: 감사 로그 및 이력 추적 개선