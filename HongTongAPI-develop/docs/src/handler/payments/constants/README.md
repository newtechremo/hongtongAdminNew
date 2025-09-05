# Payments Constants

## 📋 Overview

Payments constants는 현장통 결제 시스템의 모든 상수 정의를 담당하는 컴포넌트입니다. 토스 페이먼츠 API와의 완벽한 호환성을 위한 타입 정의, 에러 코드, 국가 코드, 결제 방법 등 결제 관련 모든 정적 데이터를 관리합니다.

**위치**: `./src/handler/payments/constants`  
**타입**: TypeScript Constants Collection  
**우선순위**: P1 (핵심 비즈니스 기능)

## 🏗️ 아키텍처 구조

### 상수 계층 구조
```
RemoPaymentTypeConstants (내부 결제 상태)
    ↓
TossPaymentTypeConstants (토스 API 통합)
    ├── TossBillingConstants (자동결제)
    ├── TossCardConstants (카드 결제)
    ├── TossVirtualAccountConstants (가상계좌)
    ├── TossMobilePhoneConstants (휴대폰 결제)
    ├── TossGiftCertificateConstants (상품권)
    ├── TossTransferConstants (계좌이체)
    ├── TossEasyPayConstants (간편결제)
    ├── TossReceiptConstants (영수증)
    ├── TossCheckoutConstants (결제창)
    ├── TossDiscountConstants (할인)
    ├── TossCashReceiptConstants (현금영수증)
    ├── TossSettlementConstants (정산)
    ├── TossTransactionConstants (거래)
    ├── TossFeeConstants (수수료)
    └── TossFailureConstants (실패 처리)
        ├── TossCoreAPIErrorCodeConstants
        └── TossBrandPayAPIErrorCodeConstants
```

## 📁 파일 구조

| 파일명 | 설명 | 주요 내용 |
|--------|------|----------|
| `payments.default-select.ts` | 기본 조회 필드 | Payment 엔티티 기본 select 옵션 |
| `payments.relation-select.ts` | 관계 조회 필드 | Payment 연관 관계 select 옵션 |
| `remo-payment-type-constants.ts` | 내부 결제 상태 | 현장통 자체 결제 진행 상태 |
| **토스 API 통합 상수들** |
| `toss-payment-type-constants.ts` | 토스 결제 기본 타입 | 결제 방법, 상태, API 설정 |
| `toss-billing-constants.ts` | 자동결제 상수 | 빌링키, 고객키 관리 |
| `toss-card-constants.ts` | 카드 결제 상수 | 카드사 코드, 카드 타입 |
| `toss-card-promotion-constants.ts` | 카드 프로모션 | 할인, 무이자 할부 정보 |
| `toss-virtual-account-contants.ts` | 가상계좌 상수 | 은행 코드, 가상계좌 설정 |
| `toss-mobile-phone-constants.ts` | 휴대폰 결제 | 통신사, 결제 설정 |
| `toss-gift-certificate-constants.ts` | 상품권 결제 | 상품권 종류, 발급사 |
| `toss-transfer-constants.ts` | 계좌이체 | 은행 정보, 이체 설정 |
| `toss-easypay-constants.ts` | 간편결제 | 간편결제 제공업체 |
| `toss-receipt-constants.ts` | 영수증 관리 | 영수증 타입, 발급 설정 |
| `toss-checkout-constants.ts` | 결제창 설정 | 결제창 UI 옵션 |
| `toss-discount-constants.ts` | 할인 관리 | 할인 타입, 조건 |
| `toss-cash-receipt-constants.ts` | 현금영수증 | 현금영수증 타입, 용도 |
| `toss-settlement-constants.ts` | 정산 관리 | 정산 주기, 상태 |
| `toss-transaction-constants.ts` | 거래 관리 | 거래 상태, 키 관리 |
| `toss-fee-constants.ts` | 수수료 계산 | 수수료 타입, 계산 방법 |
| `toss-failure-constants.ts` | 실패 처리 | 실패 코드 통합 타입 |
| `toss-core-api-error-code-constants.ts` | 코어 API 에러 | 토스 기본 API 에러 코드 |
| `toss-brand-pay-api-error-code-constants.ts` | 브랜드페이 에러 | 브랜드페이 전용 에러 코드 |

## 🔧 핵심 상수 분석

### 1. RemoPaymentTypeConstants
**목적**: 현장통 내부 결제 상태 관리

```typescript
// 결제 진행 상태
export enum RemoPaymentProgressStatusEnum {
  'READY' = 'READY',           // 결제 준비
  'CANCELED' = 'CANCELED',     // 결제 전 취소
  'IN-PROGRESS' = 'IN-PROGRESS', // 결제 진행중
  'EXPIRED' = 'EXPIRED',       // 만료
  'FAILED' = 'FAILED',         // 실패
  'IN-PROGRESS-REFUND' = 'IN-PROGRESS-REFUND', // 환불 진행중
  'REFUND' = 'REFUND',         // 환불 완료
  'DONE' = 'DONE',             // 결제 완료
}

// 플랜 변경 상태
export enum RemoPaymentPlanChangeStatusEnum {
  'MAINTAIN' = 'MAINTAIN',     // 유지
  'UP-GRADE' = 'UP-GRADE',     // 업그레이드
  'DOWN-GRADE' = 'DOWN-GRADE', // 다운그레이드
}
```

### 2. TossPaymentTypeConstants
**목적**: 토스 페이먼츠 API 통합을 위한 핵심 상수

**API 설정**:
```typescript
export const TOSS_PAYMENT_API_HOST = 'api.tosspayments.com';
export const TOSS_PAYMENT_API_VERSION = 'v1';
```

**결제 방법 타입**:
```typescript
export type TossPaymentMethodType =
  | '카드' | '가상계좌' | '간편결제' | '휴대폰' 
  | '계좌이체' | '문화상품권' | '도서문화상품권' | '게임문화상품권';
```

**결제 상태 타입**:
```typescript
export type TossPaymentStatusType =
  | 'READY' | 'IN_PROGRESS' | 'WAITING_FOR_DEPOSIT'
  | 'DONE' | 'CANCELED' | 'PARTIAL_CANCELED' | 'ABORTED' | 'EXPIRED';
```

**국가 코드**: ISO-3166 Alpha-2 전체 676개 국가 코드 지원

### 3. TossBillingConstants
**목적**: 자동결제 (정기결제) 관리

```typescript
export interface ITossBillingDto {
  mid: string;                    // 상점 ID
  customerKey: string;            // 고객 식별키 (UUID 권장)
  authenticatedAt: string;        // 인증 시간
  method: '카드';                 // 결제 수단 (카드만 지원)
  billingKey: string;             // 빌링키
  card: TossCardInBillingDto;     // 카드 정보
}
```

### 4. TossCardConstants
**목적**: 카드 결제 관련 모든 상수 및 타입 정의

**카드사 코드 매핑**:
```typescript
// 국내 카드사
export const TossCardKoreanTranslateKorean = {
  '11': '국민', '21': '하나', '51': '삼성', '41': '신한',
  '15': '카카오뱅크', '24': '토스뱅크', '3A': '케이뱅크',
  // ... 총 24개 국내 카드사
};

// 해외 카드사
export const TossCardForeignTranslateKorean = {
  '4V': '비자', '4M': '마스터', '7A': '아메리칸 익스프레스',
  '4J': 'JCB', '6D': '다이너스', '3C': '유니온페이'
};
```

**카드 타입 정의**:
```typescript
export type TTossPaymentCardType = '신용' | '체크' | '기프트' | '미확인';
export type TTossPaymentCardOwnerType = '개인' | '법인' | '미확인';
export type TTossPaymentCardAcquireStatus = 
  'READY' | 'REQUEST' | 'COMPLETED' | 'CANCEL_REQUESTED' | 'CANCELED';
```

### 5. TossFailureConstants
**목적**: 결제 실패 시 에러 코드 통합 관리

```typescript
export type TTossFailureCodeType = 
  TTossCoreAPIAllExceptionCode & TTossBrandPayAPIAllExceptionCode;

// 통합 실패 응답 구조
export interface ITossFailureDto {
  code: TTossFailureCodeType;    // 에러 코드
  message: string;               // 에러 메시지
}
```

## 🔗 통합 및 의존성

### 내부 의존성
- `src/handler/payments/dto/` - DTO 클래스에서 이 상수들 참조
- `src/handler/payments/entities/payment.entity.ts` - 엔티티에서 enum 사용
- `src/utils/StringUtil.ts` - ISO 국가 코드 유틸리티 함수

### 외부 API 의존성
- **토스 페이먼츠 API**: 모든 토스 관련 상수는 공식 API 문서 기준
- **ISO 표준**: ISO-3166 Alpha-2 국가 코드
- **카드사 표준**: 국내외 카드사 공식 코드

### 설정 파일 연동
```typescript
// 환경별 API 호스트 설정
const apiHost = process.env.NODE_ENV === 'production' 
  ? TOSS_PAYMENT_API_HOST 
  : 'sandbox-api.tosspayments.com';
```

## 📊 사용 패턴

### 1. TypeScript 타입 가드
```typescript
export const PaymentsDefaultSelect: FindOptionsSelect<Payment> = {
  uuid: true,
  remoPaymentProgressStatus: true,
  remoPaymentPlanChangeStatus: true,
  // ... 기타 필드
};
```

### 2. API 응답 검증
```typescript
// 결제 상태 검증
if (Object.keys(TossPaymentStatusTypes).includes(response.status)) {
  // 유효한 상태값 처리
}

// 카드사 코드 변환
const koreanCardCompany = TossCardKoreanTranslateKorean[issuerCode];
const englishCardCompany = TossCardKoreanTranslateEnglish[issuerCode];
```

### 3. 에러 처리 표준화
```typescript
// API 키 에러 상태 코드 매핑
export const TossPaymentAPIErrors: Record<
  TossPaymentAPIKeyErrorCodeType,
  TossPaymentAPIKeyErrorStatusCodeType
> = Object.freeze({
  INVALID_CLIENT_KEY: 400,
  INVALID_API_KEY: 400,
  UNAUTHORIZED_KEY: 401,
  INCORRECT_BASIC_AUTH_FORMAT: 401,
});
```

## ⚡ 성능 및 최적화

### 1. 메모리 최적화
- `Object.freeze()` 사용으로 불변 객체 보장
- 타입 정의는 컴파일 타임에만 존재 (런타임 오버헤드 없음)

### 2. 번들 크기 최적화
- Tree-shaking 지원을 위한 개별 export
- 사용하지 않는 상수는 번들에서 제외

### 3. 타입 안전성
- Union Type과 Record Type 조합으로 완전한 타입 안전성 확보
- Enum 대신 const assertion 패턴 활용

## 🚀 재구축 가이드

### 1. 상수 파일 재생성
```bash
# 디렉토리 구조 생성
mkdir -p src/handler/payments/constants

# 토스 API 문서에서 최신 코드 확인
# - 카드사 코드 업데이트
# - 새로운 결제 수단 추가
# - 에러 코드 변경사항 반영
```

### 2. 타입 정의 검증
```typescript
// 컴파일 타임 검증
type TestCardCode = TTossCardCode extends string ? true : false;
type TestPaymentStatus = TossPaymentStatusType extends string ? true : false;
```

### 3. API 호환성 확인
```typescript
// 토스 API 버전 호환성 체크
const supportedVersions = ['2022-06-08', '2022-07-01'];
const currentVersion = TOSS_PAYMENT_API_VERSION;
```

### 4. 환경별 설정
```typescript
// 개발/운영 환경별 API 호스트 설정
const apiConfig = {
  development: 'sandbox-api.tosspayments.com',
  production: TOSS_PAYMENT_API_HOST,
};
```

## 📝 주의사항

### 1. API 버전 관리
- 토스 페이먼츠 API 버전 업데이트 시 상수 동기화 필요
- 하위 호환성 유지를 위한 deprecated 상수 관리

### 2. 보안 고려사항
- API 키나 시크릿은 상수가 아닌 환경 변수로 관리
- 카드 번호 등 민감 정보는 상수에 포함하지 않음

### 3. 국제화 대응
- 다국어 지원을 위한 카드사명 번역 테이블 유지
- 국가별 결제 수단 차이 고려

이 constants 컬렉션은 현장통 결제 시스템의 타입 안전성과 API 호환성을 보장하는 핵심 컴포넌트입니다.