# Subscribe Plans Enums Documentation

## 📋 Overview

**Component Type**: FOLDER (P2 - Supporting Functionality)  
**Path**: `./src/handler/subscribe-plans/enums`  
**Purpose**: Defines enumeration types for subscription plan management system  
**Domain**: Subscription and Quota Management  

This folder contains TypeScript enum definitions that standardize subscription plan types and billing durations within the HongTong construction site management platform.

## 🏗️ Technical Architecture

### File Structure
```
enums/
└── subscribe-plan.enum.ts     # Subscription type and duration enums
```

### Component Composition
- **Total Files**: 1
- **Enum Definitions**: 2
- **Primary Purpose**: Type safety for subscription configurations

## 📊 Core Implementation

### 1. SubscriptionType Enum

```typescript
export enum SubscriptionType {
  'PROMOTION' = 'PROMOTION',
  'FREE' = 'FREE',
  'BASIC' = 'BASIC',
  'PRO' = 'PRO',
  'PAY-AS-YOU-GO' = 'PAY-AS-YOU-GO',
}
```

**Business Logic**:
- **PROMOTION**: Special promotional pricing plans
- **FREE**: Free tier with limited features
- **BASIC**: Entry-level paid subscription
- **PRO**: Premium subscription with full features
- **PAY-AS-YOU-GO**: Usage-based billing model

### 2. SubscriptionDuration Enum

```typescript
export enum SubscriptionDuration {
  Monthly = 'Monthly',
  Annual = 'Annual',
}
```

**Business Logic**:
- **Monthly**: Month-to-month billing cycle
- **Annual**: Yearly billing cycle (typically with discount)

## 🔗 Dependencies

### Internal Dependencies
- Used by: `../entities/subscribe-plan.entity.ts`
- Used by: `../dto/` DTOs for subscription management
- Used by: `../../payments/` payment processing modules

### External Dependencies
- None (standalone enum definitions)

## 🎯 Integration Points

### 1. Entity Integration
```typescript
// In subscribe-plan.entity.ts
@Column({ type: 'enum', enum: SubscriptionType })
subscriptionType: SubscriptionType;

@Column({ type: 'enum', enum: SubscriptionDuration })
duration: SubscriptionDuration;
```

### 2. DTO Validation
```typescript
// In DTOs
@IsEnum(SubscriptionType)
subscriptionType: SubscriptionType;

@IsEnum(SubscriptionDuration)
duration: SubscriptionDuration;
```

### 3. Payment Processing
- Used in payment calculations based on subscription type
- Duration affects billing cycle processing
- Integration with Toss Payments for subscription charges

## 💼 Business Rules

### Subscription Type Hierarchy
1. **FREE** → **BASIC** → **PRO**: Upgrade path
2. **PROMOTION**: Time-limited special offers
3. **PAY-AS-YOU-GO**: Alternative billing model

### Duration Rules
- **Monthly**: More flexible, higher per-month cost
- **Annual**: Committed usage, discounted pricing

## 🔧 Technical Specifications

### Type Safety Features
- String enums for serialization compatibility
- Explicit value assignment for database consistency
- TypeScript compile-time validation

### Database Storage
- Stored as VARCHAR in MySQL tables
- Indexed for query performance
- Validated at application level

## 🚀 Reconstruction Guidelines

### Adding New Subscription Types
1. Add enum value to `SubscriptionType`
2. Update entity validation
3. Update DTO validation
4. Add business logic in service layer
5. Update payment processing logic

### Adding New Duration Types
1. Add enum value to `SubscriptionDuration`
2. Update billing calculation logic
3. Update UI components
4. Test billing cycle processing

### Best Practices
- Use descriptive enum values
- Maintain backward compatibility
- Document business rules for each type
- Consider migration strategy for enum changes

## 📈 Usage Patterns

### Common Operations
```typescript
// Type checking
if (subscription.type === SubscriptionType.PRO) {
  // Enable premium features
}

// Duration-based calculations
const billingMonths = subscription.duration === SubscriptionDuration.Annual ? 12 : 1;
```

### Validation Examples
```typescript
// DTO validation
@IsEnum(SubscriptionType, {
  message: 'Invalid subscription type'
})
subscriptionType: SubscriptionType;
```

## 🏷️ Domain Terminology

Based on the project's domain dictionary:
- **구독 (Subscribe)**: Service subscription
- **할당량 (Quota)**: Usage limitations per subscription type
- **결제 (Payment)**: Billing and payment processing

## 🔍 Code Quality

### Strengths
- Clear enum naming conventions
- Proper TypeScript typing
- Business-focused value names
- Simple and maintainable structure

### Areas for Enhancement
- Could benefit from JSDoc documentation
- Consider adding enum helper functions
- Add validation utilities for enum values

## 📊 Related Components

### Upstream Dependencies
- `../entities/subscribe-plan.entity.ts`: Entity definitions
- `../dto/`: Data transfer objects

### Downstream Dependencies
- `../../payments/`: Payment processing
- `../../atomic-quota/`: Quota management
- `../../subscribe-plan-atomic-quota/`: Quota allocation

---

**Status**: ✅ Supporting functionality for subscription management  
**Priority**: P2 (Standard analysis level)  
**Last Updated**: Current analysis  
**Integration**: Core subscription system component