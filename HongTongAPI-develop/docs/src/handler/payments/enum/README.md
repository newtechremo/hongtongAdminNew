# Payments Enum Documentation

## Component Overview

**Path**: `./src/handler/payments/enum`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)

The payments enum folder contains enumeration definitions for the payment system, primarily focused on Toss Payments integration. These enums provide type-safe constants for payment processing, card management, and subscription handling within the HongTong (현장통) platform.

## Technical Architecture

### Module Structure
```
src/handler/payments/enum/
├── order-subscribe-plan-handler.enum.ts    # Subscription order processing states
├── toss-card-code.enum.ts                  # Toss card identification codes
├── toss-card-status.enum.ts                # Toss card status lifecycle
├── toss-card-translate.enum.ts             # Card brand translations (Korean/English)
└── toss-card-type.enum.ts                  # Card type and ownership classifications
```

### Dependencies

#### External Dependencies
- No external dependencies (pure TypeScript constants)

#### Usage Context
- Used by Toss Payments client implementation
- Referenced in payment DTOs and responses
- Integrated with card management services

## Core Implementation Details

### 1. Order Subscribe Plan Handler Enum

**File**: `order-subscribe-plan-handler.enum.ts`

```typescript
export const OrderSubscribePlanHandlerResultCodeEnum = {
  'IN-PROGRESS': 'IN-PROGRESS',
  'IN-PROGRESS-REFUND': 'IN-PROGRESS-REFUND',
  SUCCESS: 'SUCCESS',
} as const;
```

**Purpose**: Tracks subscription plan order processing states

**Values**:
- `IN-PROGRESS`: Order is being processed
- `IN-PROGRESS-REFUND`: Refund operation in progress
- `SUCCESS`: Order completed successfully

**Business Context**: Used for async subscription plan changes and billing operations

### 2. Toss Card Code Enum

**File**: `toss-card-code.enum.ts`

#### Korean Card Codes
```typescript
export const TossCardKoreanCodeEnum = {
  '3K': '3K',    // 기업비씨
  '46': '46',    // 광주
  '71': '71',    // 롯데
  // ... 24 more Korean card codes
};
```

#### Foreign Card Codes
```typescript
export const TossCardForeignCodeEnum = {
  '6D': '6D',    // 다이너스
  '4M': '4M',    // 마스터
  '3C': '3C',    // 유니온페이
  // ... 3 more foreign card codes
};
```

#### Combined Card Codes
```typescript
export const TossCardCodeEnum = Object.freeze(
  Object.assign({}, TossCardKoreanCodeEnum, TossCardForeignCodeEnum),
);
```

**Purpose**: Maps Toss Payments card identification codes to internal constants

**Business Context**: 
- Identifies card issuers from Toss payment responses
- Supports both Korean domestic and international cards
- Enables card-specific business logic

### 3. Toss Card Status Enum

**File**: `toss-card-status.enum.ts`

```typescript
export const TossCardStatusEnum = {
  READY: 'READY',
  REQUEST: 'REQUEST', 
  COMPLETED: 'COMPLETED',
  CANCEL_REQUESTED: 'CANCEL_REQUESTED',
  CANCELED: 'CANCELED',
} as const;
```

**Purpose**: Tracks card registration and lifecycle states

**Status Flow**:
1. `READY` → Card ready for registration
2. `REQUEST` → Registration request submitted
3. `COMPLETED` → Card successfully registered
4. `CANCEL_REQUESTED` → Cancellation requested
5. `CANCELED` → Card registration canceled

**Business Context**: Manages stored payment method lifecycle

### 4. Toss Card Translation Enum

**File**: `toss-card-translate.enum.ts`

#### Foreign Card Translations
```typescript
export enum TossCardForeignTranslateKoreanEnum {
  '다이너스' = '다이너스',
  '마스터' = '마스터',
  '유니온페이' = '유니온페이',
  '아메리칸 익스프레스' = '아메리칸 익스프레스',
  'JCB' = 'JCB',
  '비자' = '비자',
}

export enum TossCardForeignTranslateEnglishEnum {
  'DINERS' = 'DINERS',
  'MASTER' = 'MASTER',
  'UNIONPAY' = 'UNIONPAY',
  'AMEX' = 'AMEX',
  'JCB' = 'JCB',
  'VISA' = 'VISA',
}
```

#### Korean Card Translations
```typescript
export enum TossCardKoreanTranslateKoreanEnum {
  '기업비씨' = '기업비씨',
  '광주' = '광주',
  '롯데' = '롯데',
  // ... 22 more Korean card names
}

export enum TossCardKoreanTranslateEnglishEnum {
  'IBK_BC' = 'IBK_BC',
  'GWANGJUBANK' = 'GWANGJUBANK', 
  'LOTTE' = 'LOTTE',
  // ... 22 more English translations
}
```

**Purpose**: Provides localization for card brand names

**Business Context**:
- Supports bilingual UI (Korean/English)
- Maps Toss card codes to human-readable names
- Enables localized payment receipts and notifications

### 5. Toss Card Type Enum

**File**: `toss-card-type.enum.ts`

#### Card Type Classification
```typescript
export const TossPaymentCardTypeEnum = {
  신용: '신용',      // Credit
  체크: '체크',      // Debit
  기프트: '기프트',    // Gift
  미확인: '미확인',    // Unconfirmed
} as const;
```

#### Card Ownership Type
```typescript
export const TossPaymentCardOwnerTypeEnum = {
  개인: '개인',      // Personal
  법인: '법인',      // Corporate
  미확인: '미확인',    // Unconfirmed
} as const;
```

**Purpose**: Classifies card types and ownership for business rules

**Business Context**:
- Different fee structures for credit vs. debit cards
- Corporate card handling for B2B transactions
- Risk assessment based on card type

## Business Logic and Rules

### Card Code Mapping
- Korean cards: 25 domestic issuers supported
- Foreign cards: 6 international brands supported
- Comprehensive coverage of Korean payment ecosystem

### Status Management
- Linear progression through registration states
- Support for cancellation at any stage
- Audit trail for payment method changes

### Localization Strategy
- Korean names for Korean market
- English translations for international use
- Consistent mapping between code → Korean → English

### Card Type Business Rules
- Credit cards: Higher transaction limits, different fees
- Debit cards: Real-time fund verification
- Corporate cards: Special B2B handling
- Gift cards: Limited functionality, special validation

## Integration Points

### With Toss Payments API
- **Card Codes**: Map API responses to internal constants
- **Status Tracking**: Sync with Toss webhook events  
- **Translations**: Display localized card names

### With Payment Entities
- **Status References**: Used in payment entity status fields
- **Card Information**: Stored with payment methods
- **Audit Trail**: Status changes logged for compliance

### With UI Components
- **Dropdown Options**: Card type selection
- **Display Names**: Localized card brand names
- **Status Indicators**: Payment method status display

## Technical Specifications

### Type Safety
```typescript
// All enums use 'as const' for literal type inference
type CardCode = keyof typeof TossCardCodeEnum;
type CardStatus = keyof typeof TossCardStatusEnum;
```

### Pattern Consistency
- `as const` for object-style enums (immutable)
- `enum` for translation mappings (bidirectional)
- Consistent naming: `TossCard*Enum` pattern

### Memory Efficiency
- Object.freeze() prevents accidental mutations
- No runtime overhead for enum lookups
- Compile-time type checking

## Reconstruction Guidelines

### Enum Recreation Steps

1. **Create Basic Enums**:
   ```typescript
   // Use 'as const' for simple constant objects
   export const StatusEnum = {
     VALUE: 'VALUE',
   } as const;
   ```

2. **Create Translation Enums**:
   ```typescript
   // Use enum for bidirectional mappings
   export enum TranslateEnum {
     'Korean' = 'Korean',
     'English' = 'English',
   }
   ```

3. **Combine Related Enums**:
   ```typescript
   // Merge related enum objects
   export const CombinedEnum = Object.freeze(
     Object.assign({}, Enum1, Enum2)
   );
   ```

4. **Add Type Definitions**:
   ```typescript
   // Create type aliases for type safety
   type EnumType = keyof typeof EnumObject;
   ```

### Integration Requirements
- Must align with Toss Payments API responses
- Requires localization support (Korean/English)
- Should support card issuer identification
- Needs status lifecycle management

### Testing Considerations
- Verify enum value consistency
- Test translation mapping completeness
- Validate card code coverage
- Ensure type safety

---

## Summary

The payments enum folder provides a comprehensive set of type-safe constants for Toss Payments integration. Key features include:

- **Card Management**: 25 Korean + 6 international card issuers
- **Status Tracking**: Complete payment method lifecycle
- **Localization**: Korean/English translation support
- **Type Safety**: Compile-time type checking with TypeScript
- **Business Logic**: Card type classification for different business rules
- **Integration**: Seamless mapping with Toss Payments API

These enums form the foundation for reliable payment processing, supporting complex business scenarios while maintaining type safety and localization requirements for the Korean market.