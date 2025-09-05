# POST /v1/payments/test/cash-receipt-docs

⚠️ **Needs Review** - This documentation needs technical review and validation

## 개요

**한국어**: 현금영수증 문서화를 위한 테스트 결제 생성 API입니다. Toss Payments 현금영수증 스키마 검증 및 개발 목적으로 사용되는 테스트 엔드포인트입니다.

**English**: Test payment creation API for cash receipt documentation. This is a test endpoint used for validating Toss Payments cash receipt schemas and development purposes.

## 엔드포인트 정보

- **URL**: `/v1/payments/test/cash-receipt-docs`
- **Method**: `POST`
- **Controller**: `PaymentsController.createForTossCashReceiptDocsTest`
- **Service**: Test endpoint - generates UUID after validating cash receipt DTO

## 인증 및 권한

- **인증 방식**: None (Test endpoint)
- **필요 권한**: None
- **가드**: None (Public test endpoint)

## Request

### Headers

```http
Content-Type: application/json
```

### Body Parameters

**TossCashReceiptDto** - Toss Payments 현금영수증 DTO 스키마:

```typescript
interface TossCashReceiptDto {
  receiptKey: string;          // 현금영수증 키
  orderId: string;             // 주문 ID
  orderName: string;           // 주문명
  type: '소득공제' | '지출증빙';    // 현금영수증 종류
  amount: number;              // 현금영수증 금액
  taxFreeAmount?: number;      // 비과세 금액
  issueStatus: string;         // 발급 상태
  receiptUrl?: string;         // 현금영수증 URL
  businessNumber?: string;     // 사업자번호
  transactionType: string;     // 거래 유형
  issueRequestedAt: string;    // 발급 요청 일시
}
```

### cURL Example

```bash
curl -X POST "https://api.hongtonginc.com/v1/payments/test/cash-receipt-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "receiptKey": "CR_test_receipt_20250127",
    "orderId": "ORDER_20250127_RECEIPT_001",
    "orderName": "통플레이스 프리미엄 구독",
    "type": "지출증빙",
    "amount": 100000,
    "taxFreeAmount": 10000,
    "issueStatus": "COMPLETED",
    "receiptUrl": "https://receipt.toss.im/receipt-url",
    "businessNumber": "123-45-67890",
    "transactionType": "PAYMENT",
    "issueRequestedAt": "2025-01-27T10:30:00Z"
  }'
```

## Response

### Success Response (200 OK)

```json
{
  "orderId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Response Schema

```typescript
interface TestPaymentResponse {
  orderId: string; // 생성된 테스트용 UUID
}
```

## 비즈니스 로직

### 처리 과정

1. **스키마 검증**: 현금영수증 DTO 스키마에 따른 데이터 검증
2. **타입 검증**: '소득공제' 또는 '지출증빙' 타입 유효성 확인
3. **필수 필드 검증**: receiptKey, orderId, orderName 등 필수 필드 존재 확인
4. **UUID 생성**: `generateUUID()` 함수로 테스트용 주문 ID 생성
5. **응답 반환**: 생성된 orderId 반환

### 현금영수증 유형

- **소득공제**: 개인 소득공제용 현금영수증
- **지출증빙**: 사업자 지출증빙용 현금영수증

## 사용 사례

### 1. 소득공제용 현금영수증 테스트
```bash
curl -X POST "https://api.hongtonginc.com/v1/payments/test/cash-receipt-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "receiptKey": "CR_income_deduction_001",
    "orderId": "ORDER_PERSONAL_001",
    "orderName": "개인용 안전교육 구독",
    "type": "소득공제",
    "amount": 50000,
    "issueStatus": "COMPLETED",
    "transactionType": "PAYMENT",
    "issueRequestedAt": "2025-01-27T11:00:00Z"
  }'
```

### 2. 지출증빙용 현금영수증 테스트
```bash
curl -X POST "https://api.hongtonginc.com/v1/payments/test/cash-receipt-docs" \
  -H "Content-Type: application/json" \
  -d '{
    "receiptKey": "CR_business_expense_001",
    "orderId": "ORDER_BUSINESS_001",
    "orderName": "기업용 안전관리 시스템",
    "type": "지출증빙",
    "amount": 200000,
    "taxFreeAmount": 20000,
    "issueStatus": "COMPLETED",
    "businessNumber": "123-45-67890",
    "transactionType": "PAYMENT",
    "issueRequestedAt": "2025-01-27T11:30:00Z"
  }'
```

### 3. 스키마 검증 테스트
```typescript
// 현금영수증 DTO 스키마 검증 테스트
const testCashReceiptValidation = async () => {
  const testData = {
    receiptKey: "CR_validation_test_001",
    orderId: "ORDER_VALIDATION_001",
    orderName: "스키마 검증 테스트",
    type: "소득공제", // enum 검증
    amount: 30000,    // number 타입 검증
    issueStatus: "PENDING",
    transactionType: "PAYMENT",
    issueRequestedAt: new Date().toISOString()
  };
  
  const response = await fetch('/v1/payments/test/cash-receipt-docs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testData)
  });
  
  return response.json();
};
```

## 연관 API

### 다른 테스트 엔드포인트
- `POST /v1/payments/test/orderId` - 기본 테스트 주문 ID 생성
- `POST /v1/payments/test/payment-docs` - 일반 결제 문서용 테스트
- `POST /v1/payments/test/card-docs` - 카드 결제 문서용 테스트
- `POST /v1/payments/test/settlement-docs` - 정산 문서용 테스트

### 실제 결제 API
- `POST /v1/payments/confirm` - 실제 결제 승인
- 현금영수증 관련 실제 API들

## 검증 규칙

### DTO 검증 항목
- **receiptKey**: 문자열, 필수
- **orderId**: 문자열, 필수
- **orderName**: 문자열, 필수
- **type**: '소득공제' | '지출증빙' enum, 필수
- **amount**: 숫자, 필수, 양수
- **taxFreeAmount**: 숫자, 선택사항, 양수
- **issueStatus**: 문자열, 필수
- **receiptUrl**: 문자열, 선택사항, URL 형식
- **businessNumber**: 문자열, 선택사항 (지출증빙시 권장)
- **transactionType**: 문자열, 필수
- **issueRequestedAt**: 문자열, 필수, ISO 날짜 형식

### 비즈니스 규칙 검증
- **지출증빙용**: businessNumber 필드 권장
- **소득공제용**: 개인 정보 보호 고려
- **금액 검증**: amount > 0, taxFreeAmount >= 0
- **상태 검증**: issueStatus는 유효한 상태값

## 기술 구현

```typescript
@Post('test/cash-receipt-docs')
createForTossCashReceiptDocsTest(@Body() createPaymentDto: TossCashReceiptDto) {
  return { orderId: generateUUID() };
}
```

## 현금영수증 시스템 연동

### Toss Payments 현금영수증 API 연동
- **발급 API**: 실제 현금영수증 발급 처리
- **조회 API**: 발급된 현금영수증 조회
- **취소 API**: 현금영수증 발급 취소

### 국세청 현금영수증 시스템
- **자동 전송**: 발급된 현금영수증 국세청 자동 전송
- **소득공제**: 연말정산 소득공제 자료 제공
- **지출증빙**: 사업자 지출증빙 자료 제공

## 주의사항

- **테스트 전용**: 실제 현금영수증 발급 기능 없음
- **스키마 검증만**: Toss Payments DTO 스키마 검증만 수행
- **데이터 저장 없음**: 요청 데이터는 저장되지 않음
- **프로덕션 비활성화**: 프로덕션 환경에서는 비활성화 필요
- **개인정보 주의**: 테스트시에도 실제 개인정보 사용 금지

## 현금영수증 발급 플로우

### 일반적인 현금영수증 발급 과정
1. **결제 완료**: 실제 결제가 성공적으로 완료
2. **발급 요청**: 고객이 현금영수증 발급 요청
3. **정보 수집**: 소득공제/지출증빙 선택, 필요 정보 입력
4. **발급 처리**: Toss Payments를 통한 현금영수증 발급
5. **국세청 전송**: 자동으로 국세청 시스템에 전송
6. **발급 완료**: 고객에게 현금영수증 발급 완료 알림

---

**생성일**: 2024-01-15  
**마지막 수정**: 2024-01-15  
**작성자**: AI Assistant  
**검토 상태**: ⚠️ Needs Review