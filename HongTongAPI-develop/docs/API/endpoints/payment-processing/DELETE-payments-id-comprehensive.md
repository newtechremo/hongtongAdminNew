# DELETE /payments/:id

## 개요
기존 결제 정보를 삭제하는 API입니다. 결제 취소, 테스트 결제 정리, 또는 관리자가 잘못된 결제 데이터를 제거할 때 사용됩니다. 실제 운영환경에서는 감사 목적으로 논리적 삭제를 수행합니다.

## 기본 정보
- **HTTP Method**: DELETE
- **Endpoint**: `/v1/payments/:id`
- **Content-Type**: `application/json`
- **인증**: 필요 (JWT Token)
- **권한**: 관리자 또는 결제 소유자

## Path Parameters

### id
- **Type**: `string` | `number`
- **Required**: `true`
- **Description**: 삭제할 결제 항목의 고유 식별자
- **Example**: `"12345"` 또는 `12345`

## Request Headers

```
Authorization: Bearer {accessToken}
```

## Request Example

```http
DELETE /v1/payments/12345
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```javascript
// JavaScript Example
const deletePayment = async (paymentId) => {
  try {
    const response = await fetch(`/v1/payments/${paymentId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Payment deletion failed:', error);
    throw error;
  }
};
```

```bash
# cURL Example
curl -X DELETE \
  https://api.hongtong.com/v1/payments/12345 \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

## Response

### Success Response (200 OK)

```typescript
interface DeletePaymentResponse {
  id: number;
  message: string;
  deletedAt: string;
  status: 'DELETED' | 'CANCELLED';
}
```

### Success Response Example

```json
{
  "id": 12345,
  "message": "Payment successfully deleted",
  "deletedAt": "2024-01-15T11:45:00.000Z",
  "status": "DELETED"
}
```

### Alternative Success Response (204 No Content)
삭제가 성공했지만 반환할 내용이 없는 경우:
```
HTTP/1.1 204 No Content
```

## Error Responses

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to delete payment",
  "error": "Forbidden"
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

### 409 Conflict

```json
{
  "statusCode": 409,
  "message": "Payment cannot be deleted due to current status",
  "error": "Conflict"
}
```

### 422 Unprocessable Entity

```json
{
  "statusCode": 422,
  "message": "Payment has associated transactions that prevent deletion",
  "error": "Unprocessable Entity"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Failed to delete payment",
  "error": "Internal Server Error"
}
```

## Business Logic

### 삭제 가능한 조건

1. **결제 상태 확인**
   - `PENDING`: 삭제 가능
   - `FAILED`: 삭제 가능
   - `TESTING`: 삭제 가능
   - `PAID`: 관리자만 삭제 가능 (논리적 삭제)
   - `CANCELLED`: 이미 취소됨, 삭제 불가
   - `REFUNDED`: 환불 완료, 삭제 불가

2. **권한 검증**
   - **일반 사용자**: 자신의 미완료 결제만 삭제 가능
   - **관리자**: 모든 결제 삭제 가능
   - **파트너 회사 관리자**: 소속 사용자의 결제 삭제 가능

3. **연관 데이터 검증**
   - 환불 기록이 있는 경우 삭제 제한
   - 정산 완료된 결제는 삭제 불가
   - 감사 목적으로 보존이 필요한 결제는 논리적 삭제만 가능

### 삭제 처리 방식

#### 1. 물리적 삭제 (Hard Delete)
테스트 환경이나 실패한 결제에 대해서만 수행:
```sql
DELETE FROM payments WHERE id = :id;
```

#### 2. 논리적 삭제 (Soft Delete)
운영환경에서 감사 목적으로 수행:
```sql
UPDATE payments 
SET deleted_at = NOW(), status = 'DELETED' 
WHERE id = :id;
```

### 삭제 프로세스

1. **인증 및 권한 확인**
2. **결제 항목 존재 여부 확인**
3. **삭제 가능 상태 검증**
4. **연관 데이터 확인**
5. **삭제 방식 결정 (물리적/논리적)**
6. **삭제 실행**
7. **관련 서비스 알림**
8. **응답 반환**

## Usage Scenarios

### 1. 테스트 결제 정리

```javascript
// 개발자가 테스트 결제 데이터 정리
const cleanupTestPayments = async (testPaymentIds) => {
  const results = [];
  for (const paymentId of testPaymentIds) {
    try {
      const result = await deletePayment(paymentId);
      results.push({ paymentId, success: true, result });
    } catch (error) {
      results.push({ paymentId, success: false, error: error.message });
    }
  }
  return results;
};
```

### 2. 실패한 결제 제거

```javascript
// 시스템이 실패한 결제들을 자동으로 정리
const cleanupFailedPayments = async () => {
  const failedPayments = await getPaymentsByStatus('FAILED');
  const oldFailedPayments = failedPayments.filter(
    payment => isOlderThan(payment.createdAt, '24hours')
  );
  
  for (const payment of oldFailedPayments) {
    await deletePayment(payment.id);
  }
};
```

### 3. 관리자 데이터 정리

```javascript
// 관리자가 잘못 생성된 결제 삭제
const adminDeletePayment = async (paymentId, reason) => {
  try {
    const result = await deletePayment(paymentId);
    
    // 감사 로그 기록
    await logAdminAction({
      action: 'DELETE_PAYMENT',
      paymentId: paymentId,
      reason: reason,
      timestamp: new Date().toISOString()
    });
    
    return result;
  } catch (error) {
    throw new Error(`Failed to delete payment: ${error.message}`);
  }
};
```

## Security Considerations

### 권한 관리

```javascript
// 삭제 권한 검증 로직
const canDeletePayment = (user, payment) => {
  // 관리자는 모든 결제 삭제 가능
  if (user.role === 'ADMIN') return true;
  
  // 사용자는 자신의 미완료 결제만 삭제 가능
  if (user.id === payment.userId && 
      ['PENDING', 'FAILED'].includes(payment.status)) {
    return true;
  }
  
  return false;
};
```

### 감사 로그

모든 삭제 작업은 감사 로그에 기록됩니다:

```javascript
const auditLog = {
  action: 'DELETE_PAYMENT',
  userId: user.id,
  paymentId: payment.id,
  paymentAmount: payment.amount,
  deletionType: 'SOFT', // 'HARD' or 'SOFT'
  reason: 'USER_REQUEST', // 'ADMIN_ACTION', 'SYSTEM_CLEANUP', etc.
  timestamp: new Date().toISOString(),
  ipAddress: request.ip,
  userAgent: request.headers['user-agent']
};
```

### 데이터 보호

- 중요한 결제 정보는 완전 삭제하지 않고 논리적 삭제만 수행
- 개인정보는 별도의 보존 정책에 따라 처리
- 삭제된 데이터의 백업 및 복구 정책 수립

## Integration Notes

### 토스페이먼츠 연동

결제 삭제 시 토스페이먼츠 시스템과의 동기화가 필요할 수 있습니다:

```javascript
const deletePaymentWithTossSync = async (paymentId) => {
  const payment = await getPayment(paymentId);
  
  // 토스페이먼츠에서 결제 취소 (가능한 경우)
  if (payment.status === 'PAID' && payment.paymentKey) {
    try {
      await tossPaymentsClient.cancelPayment({
        paymentKey: payment.paymentKey,
        cancelReason: '관리자 요청에 의한 삭제'
      });
    } catch (error) {
      console.warn('Toss payments cancellation failed:', error);
    }
  }
  
  // 현장통에서 결제 삭제
  return await deletePayment(paymentId);
};
```

### 웹훅 처리

결제 삭제 후 관련 시스템에 알림:

```javascript
const deletePaymentWithNotification = async (paymentId) => {
  const payment = await getPayment(paymentId);
  const result = await deletePayment(paymentId);
  
  // 웹훅 발송
  await sendWebhook('payment.deleted', {
    paymentId: payment.id,
    orderId: payment.orderId,
    amount: payment.amount,
    deletedAt: result.deletedAt,
    timestamp: new Date().toISOString()
  });
  
  return result;
};
```

## Performance Considerations

### 대량 삭제 처리

```javascript
// 배치로 여러 결제 동시 삭제
const batchDeletePayments = async (paymentIds, batchSize = 10) => {
  const results = [];
  
  for (let i = 0; i < paymentIds.length; i += batchSize) {
    const batch = paymentIds.slice(i, i + batchSize);
    const batchPromises = batch.map(id => deletePayment(id));
    
    try {
      const batchResults = await Promise.allSettled(batchPromises);
      results.push(...batchResults);
    } catch (error) {
      console.error(`Batch ${i / batchSize + 1} failed:`, error);
    }
  }
  
  return results;
};
```

### 캐시 무효화

삭제된 결제는 관련 캐시에서 제거:

```javascript
const deletePaymentWithCacheInvalidation = async (paymentId) => {
  const result = await deletePayment(paymentId);
  
  // 관련 캐시 키들 무효화
  await cache.del([
    `payment:${paymentId}`,
    `user:payments:${result.userId}`,
    `order:payment:${result.orderId}`
  ]);
  
  return result;
};
```

## Error Handling

### 복구 가능한 오류

```javascript
const deletePaymentWithRetry = async (paymentId, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await deletePayment(paymentId);
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      // 일시적 오류인 경우 재시도
      if (error.status >= 500) {
        await new Promise(resolve => 
          setTimeout(resolve, attempt * 1000)
        );
        continue;
      }
      
      // 비즈니스 로직 오류는 즉시 실패
      throw error;
    }
  }
};
```

## Related APIs

- `PATCH /payments/:id` - 결제 수정
- `GET /payments/:id` - 결제 조회
- `POST /payments/confirm` - 결제 승인
- `POST /payments/cancel/:id` - 결제 취소

## Testing

### Unit Test Example

```javascript
describe('DELETE /payments/:id', () => {
  it('should delete payment successfully', async () => {
    const paymentId = 12345;

    const response = await request(app)
      .delete(`/v1/payments/${paymentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(response.body.id).toBe(paymentId);
    expect(response.body.message).toBe('Payment successfully deleted');
  });

  it('should return 404 for non-existent payment', async () => {
    await request(app)
      .delete('/v1/payments/999999')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
  });

  it('should return 403 for insufficient permissions', async () => {
    const paymentId = 12345;
    
    await request(app)
      .delete(`/v1/payments/${paymentId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);
  });
});
```

## Changelog

- **v1.0.0**: 초기 결제 삭제 API 구현
- **v1.1.0**: 논리적 삭제 기능 추가
- **v1.2.0**: 권한 관리 시스템 강화
- **v1.3.0**: 감사 로그 및 웹훅 연동 추가
- **v1.4.0**: 토스페이먼츠 동기화 기능 추가