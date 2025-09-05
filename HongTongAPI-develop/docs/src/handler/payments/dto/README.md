# Payments DTOs

## 📋 Overview

Payments DTO 컬렉션은 현장통 결제 시스템의 모든 데이터 전송 객체를 정의합니다. 토스 페이먼츠 API와의 완벽한 호환성을 위한 요청/응답 DTO부터 내부 결제 관리용 DTO까지, 결제 도메인의 모든 데이터 구조를 포함합니다.

**위치**: `./src/handler/payments/dto`  
**타입**: TypeScript DTO Collection  
**우선순위**: P1 (핵심 비즈니스 기능)

## 🏗️ 아키텍처 구조

### DTO 계층 구조
```
Internal Payment DTOs (현장통 내부)
├── CreatePaymentDto
├── FindPaymentDto  
├── UpdatePaymentDto
└── RequestBillingKeyDto

Toss API Integration DTOs (토스 API 통합)
├── TossPaymentDto (메인 결제 DTO)
│   ├── TossCardDto (카드 결제)
│   ├── TossVirtualAccountDto (가상계좌)
│   ├── TossMobilePhoneDto (휴대폰 결제)
│   ├── TossGiftCertificateDto (상품권)
│   ├── TossTransferDto (계좌이체)
│   ├── TossEasyPayDto (간편결제)
│   ├── TossReceiptDto (영수증)
│   ├── TossCheckoutDto (결제창)
│   ├── TossCashReceiptDto (현금영수증)
│   ├── TossDiscountDto (할인)
│   ├── TossSettlementDto (정산)
│   ├── TossTransactionDto (거래)
│   ├── TossFeeDto (수수료)
│   └── TossFailureDto (실패 처리)
├── TossBillingDto (자동결제)
└── TossCancelPaymentDto (결제 취소)
```

## 📁 파일 구조

| 파일명 | 설명 | 주요 클래스 |
|--------|------|-------------|
| **내부 관리 DTO** |
| `create-payment.dto.ts` | 결제 생성 요청 | CreatePaymentDto |
| `find-payment.dto.ts` | 결제 조회 요청 | FindLatestPaymentFromTongPlaceParamDto |
| `update-payment.dto.ts` | 결제 수정 요청 | UpdatePaymentDto |
| `request-billing-key.dto.ts` | 빌링키 요청 | RequestBillingKeyDto |
| **토스 API 통합 DTO** |
| `toss-payment.dto.ts` | **메인 결제 DTO** | TossPaymentDto, TossPayment*Dto |
| `toss-billing.dto.ts` | 자동결제 관리 | TossBillingDto, TossBilling*Dto |
| `toss-card.dto.ts` | 카드 결제 | TossCardDto, TossCardPromotion*Dto |
| `toss-virtual-account.dto.ts` | 가상계좌 | TossVirtualAccountDto |
| `toss-mobile-phone.dto.ts` | 휴대폰 결제 | TossMobilePhoneDto |
| `toss-gift-certificate.dto.ts` | 상품권 결제 | TossGiftCertificateDto |
| `toss-transfer.dto.ts` | 계좌이체 | TossTransferDto |
| `toss-easypay.dto.ts` | 간편결제 | TossEasyPayDto |
| `toss-receipt.dto.ts` | 영수증 관리 | TossReceiptDto |
| `toss-checkout.dto.ts` | 결제창 설정 | TossCheckoutDto |
| `toss-cash-receipt.dto.ts` | 현금영수증 | TossCashReceiptDto |
| `toss-discount.dto.ts` | 할인 관리 | TossDiscountDto |
| `toss-settlement.dto.ts` | 정산 관리 | TossSettlementDto |
| `toss-transaction.dto.ts` | 거래 관리 | TossTransactionDto |
| `toss-fee.dto.ts` | 수수료 계산 | TossFeeDto |
| `toss-failure.dto.ts` | 실패 처리 | TossFailureDto |
| `toss-cancel-payment.dto.ts` | 결제 취소 | TossCancelPaymentDto |

## 🔧 핵심 DTO 분석

### 1. 내부 관리 DTO

#### CreatePaymentDto
**목적**: 현장통 내부 결제 생성 요청
```typescript
export class CreatePaymentDto {
  @IsString()
  paymentKey: string;    // 토스 결제 키
  
  @IsString()
  orderId: string;       // 주문 ID
  
  amount: number;        // 결제 금액
}
```

#### FindLatestPaymentFromTongPlaceParamDto
**목적**: 현장별 최신 결제 정보 조회
```typescript
export class FindLatestPaymentFromTongPlaceParamDto {
  @IsUUID(4)
  tongPlaceUUID: string;     // 현장 식별자
  
  @IsOptional()
  @IsBoolean()
  withAllState?: boolean;    // 모든 상태 포함 여부
}
```

### 2. TossPaymentDto - 메인 결제 DTO

**목적**: 토스 페이먼츠 결제 응답의 완전한 TypeScript 매핑

**핵심 구조**:
```typescript
export class TossPaymentDto implements ITossPaymentDto {
  // 기본 결제 정보
  @ApiProperty({...})
  @IsString()
  @MinLength(10)
  @MaxLength(200)
  paymentKey: string;        // 결제 키 (10-200자)
  
  @IsString()
  @MinLength(6)
  @MaxLength(64)
  orderId: string;           // 주문 ID (6-64자)
  
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  orderName: string;         // 주문명 (1-100자)
  
  @IsNumber()
  @Min(1000)
  totalAmount: number;       // 총 결제 금액 (최소 1000원)
  
  // 결제 상태 및 시간
  @IsString()
  @IsIn(Object.keys(TossPaymentStatusTypes))
  status: TossPaymentStatusType;  // 결제 상태
  
  @IsDateString()
  requestedAt: string;       // 결제 요청 시간
  
  @IsDateString()
  approvedAt: string;        // 결제 승인 시간
  
  // 결제 수단별 정보
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  card: TossCardDto | null;
  
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  virtualAccount: TossVirtualAccountDto | null;
  
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  mobilePhone: TossMobilePhoneDto | null;
  
  // 기타 부가 정보
  @ValidateNested({ each: true })
  @ValidateIf((object, value) => value !== null)
  cancels: Array<TossCancelPaymentDto> | null;
  
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  failure: TossFailureDto | null;
}
```

### 3. TossCardDto - 카드 결제 DTO

**목적**: 카드 결제 관련 모든 정보 관리

**주요 필드**:
```typescript
export class TossCardDto implements ITossCardDto {
  // 카드 기본 정보
  @IsString()
  @IsIn(TossCardIssuerCodes)
  issuerCode: TTossCardCode;        // 발급사 코드
  
  @IsString()
  @IsIn(TossCardIssuerCodes)
  @ValidateIf((object, value) => value !== null)
  acquirerCode: TTossCardCode | null;  // 매입사 코드
  
  @IsString()
  @MaxLength(20)
  number: string;                   // 마스킹된 카드 번호
  
  // 카드 타입 및 소유자
  @IsString()
  @IsIn(Object.keys(TossPaymentCardTypes))
  cardType: TTossPaymentCardType;   // 신용/체크/기프트/미확인
  
  @IsString()
  @IsIn(Object.keys(TossPaymentCardOwnerTypes))
  ownerType: TTossPaymentCardOwnerType;  // 개인/법인/미확인
  
  // 할부 및 결제 정보
  @IsInt()
  @Min(0)
  installmentPlanMonths: number;    // 할부 개월 (0=일시불)
  
  @IsBoolean()
  isInterestFree: boolean;          // 무이자 할부 여부
  
  @IsString()
  @IsIn(Object.keys(TossPaymentInterestPayer))
  @ValidateIf((object, value) => value !== null)
  interestPayer: TTossPaymentInterestPayer | null;  // 할부 수수료 부담자
  
  // 매입 및 승인 정보
  @IsString()
  @IsIn(Object.keys(TossPaymentCardAcquireStatus))
  acquireStatus: TTossPaymentCardAcquireStatus;  // 매입 상태
  
  @IsString()
  @MaxLength(8)
  approveNo: string;                // 승인 번호
  
  @IsNumber()
  @Min(0)
  amount: number;                   // 카드사 요청 금액
  
  @IsBoolean()
  useCardPoint: boolean;            // 카드사 포인트 사용 여부
}
```

### 4. TossBillingDto - 자동결제 DTO

**목적**: 정기결제를 위한 빌링키 관리

```typescript
export class TossBillingDto implements ITossBillingDto {
  @IsString()
  @MaxLength(15)  // 실제로는 15자까지 나옴
  mid: TTossBillingMId;              // 상점 ID
  
  @IsString()
  @MaxLength(300)
  customerKey: TTossBillingCustomerKey;  // 고객 식별키 (UUID 권장)
  
  @IsString()
  @IsDateString()
  authenticatedAt: TTossBillingAuthenticatedAt;  // 인증 시간
  
  @IsString()
  method: TTossBillingMethod;        // '카드'로 고정
  
  @IsString()
  @MaxLength(200)
  billingKey: TTossBillingBillingKey;    // 빌링키
  
  @ValidateNested()
  card: TossCardInBillingDto;        // 연결된 카드 정보
}
```

### 5. TossFailureDto - 실패 처리 DTO

**목적**: 결제 실패 시 에러 정보 표준화

```typescript
export class TossFailureDto implements ITossFailureDto {
  @IsString()
  code: TTossFailureCodeType;       // 에러 코드 (Core API + BrandPay API)
  
  @IsString()
  message: TTossFailureMessageType; // 에러 메시지
}
```

## 🔧 고급 기능 및 패턴

### 1. 조건부 검증 (ValidateIf)
```typescript
@ValidateNested()
@ValidateIf((object, value) => value !== null)
card: TossCardDto | null;
```
- null 허용 필드에 대한 조건부 검증
- 선택적 결제 수단 지원

### 2. 배열 검증
```typescript
@ValidateNested({ each: true })
@ValidateIf((object, value) => value !== null)
cancels: Array<TossCancelPaymentDto> | null;
```
- 배열 내 각 요소 개별 검증
- 결제 취소 이력 관리

### 3. Swagger 문서화 자동화
```typescript
@ApiProperty({
  description: `결제 처리 상태입니다. 아래와 같은 상태 값을 가질 수 있습니다.
  - READY: 결제 생성 초기 상태
  - IN_PROGRESS: 인증 완료 상태
  - DONE: 결제 승인 완료`,
  required: true,
  nullable: false,
  enum: Object.keys(TossPaymentStatusTypes),
})
```
- 자동 API 문서 생성
- 실제 토스 API 문서와 동일한 설명

### 4. 카드사 코드 변환 테이블
```typescript
// TossCardDto에서 카드사명 표시
${generateGFMTable([
  ['코드', '카드사(한국어)', '카드사(영어)'],
  ...Object.values(TossCardIssuerCodes).map((code) => {
    if (TossCardKoreanTranslateKorean[code])
      return [code, TossCardKoreanTranslateKorean[code], TossCardKoreanTranslateEnglish[code]];
    else
      return [code, TossCardForeignTranslateKorean[code], TossCardForeignTranslateEnglish[code]];
  }),
])}
```
- 자동 테이블 생성으로 문서화 일관성 확보

## 🔗 의존성 및 통합

### 내부 의존성
- `src/handler/payments/constants/` - 모든 상수 및 타입 정의 import
- `src/utils/MarkDownUtils` - API 문서 링크 및 테이블 자동 생성
- `class-validator` - 모든 검증 로직
- `@nestjs/swagger` - API 문서 자동 생성

### 외부 API 의존성
- **토스 페이먼츠 API**: 1:1 매핑되는 완전한 호환성
- **ISO 표준**: 국가 코드, 통화 코드 등

### 변환 및 매핑
```typescript
// 토스 API 응답을 DTO로 변환
const paymentDto = plainToClass(TossPaymentDto, tossApiResponse);

// DTO 검증
const errors = await validate(paymentDto);
if (errors.length > 0) {
  throw new BadRequestException(errors);
}
```

## ⚡ 성능 및 최적화

### 1. 선택적 로딩
```typescript
// 기본 정보만 조회
export const PaymentsDefaultSelect: FindOptionsSelect<Payment> = {
  uuid: true,
  remoPaymentProgressStatus: true,
  createdAt: true,
  updatedAt: true,
};

// 관계 정보 포함 조회  
export const PaymentsRelationSelect = {
  ...PaymentsDefaultSelect,
  tongPlace: true,
  user: true,
};
```

### 2. 메모리 효율성
- 큰 객체는 조건부 로딩 (`ValidateIf`)
- 사용하지 않는 필드는 DTO에서 제외

### 3. 검증 최적화
- 최소 길이/최대 길이 제한으로 조기 검증
- Enum 검증으로 잘못된 값 필터링

## 📊 사용 패턴

### 1. 결제 생성 플로우
```typescript
// 1. 현장통 내부 결제 생성
const createDto = new CreatePaymentDto();
createDto.paymentKey = tossPaymentKey;
createDto.orderId = uniqueOrderId;
createDto.amount = subscriptionAmount;

// 2. 토스 API 응답 처리
const tossResponse = await tossPaymentService.confirm(createDto);
const paymentDto = plainToClass(TossPaymentDto, tossResponse);
```

### 2. 자동결제 설정
```typescript
// 빌링키 요청
const billingRequest = new RequestBillingKeyDto();
billingRequest.customerKey = generateUUID();

// 빌링 정보 저장
const billingDto = plainToClass(TossBillingDto, tossResponse);
```

### 3. 결제 실패 처리
```typescript
if (tossResponse.failure) {
  const failureDto = plainToClass(TossFailureDto, tossResponse.failure);
  // 에러 코드별 후속 처리
}
```

## 🚀 재구축 가이드

### 1. DTO 클래스 재생성
```bash
# 디렉토리 구조 생성
mkdir -p src/handler/payments/dto

# 토스 API 문서 확인 후 DTO 업데이트
# - 새로운 필드 추가
# - 검증 규칙 변경
# - 응답 구조 변경
```

### 2. 검증 규칙 업데이트
```typescript
// class-validator 최신 버전 적용
npm install class-validator@latest class-transformer@latest

// 새로운 검증 데코레이터 적용
@IsPhoneNumber('KR')  // 한국 전화번호 검증
@IsCurrency()         // 통화 형식 검증
```

### 3. Swagger 문서 동기화
```typescript
// API 문서 자동 업데이트
@ApiProperty({
  description: '토스 API 문서 v2022-07-01 기준',
  example: 'example_value',
  format: 'uuid',
})
```

### 4. 타입 안전성 검증
```typescript
// 컴파일 타임 타입 체크
type PaymentDtoKeys = keyof TossPaymentDto;
type RequiredFields = Exclude<PaymentDtoKeys, 'card' | 'virtualAccount'>;
```

## 📝 주의사항

### 1. API 버전 호환성
- 토스 API 버전 업데이트 시 DTO 구조 동기화 필요
- 하위 호환성 유지를 위한 Optional 필드 관리

### 2. 검증 성능
- 대용량 배열 검증 시 성능 고려
- 복잡한 중첩 객체는 단계별 검증

### 3. 보안 고려사항
- 민감한 정보 (카드번호, 인증키 등)는 마스킹 처리
- 검증 실패 시 상세한 에러 정보 노출 주의

이 DTO 컬렉션은 현장통과 토스 페이먼츠 간의 완벽한 데이터 호환성과 타입 안전성을 보장하는 핵심 컴포넌트입니다.