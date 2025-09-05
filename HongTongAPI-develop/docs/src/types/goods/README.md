# Goods Types Documentation

## Overview
The `src/types/goods` directory contains type definitions for subscription and goods-related functionality within the HongTong API system. This P3 priority module provides utility types for subscription plan management.

## Purpose
This module defines TypeScript type utilities for subscription plan enums, enabling type-safe handling of subscription-related data across the application.

## Files

### subscribe-plan-type.ts
**Location**: `src/types/goods/subscribe-plan-type.ts`
**Purpose**: Defines TypeScript utility types for subscription plan enums

#### Exported Types

```typescript
export type TRemoSubscribePlanType = keyof typeof SubscriptionType;
export type TSubscriptionDuration = keyof typeof SubscriptionDuration;
```

#### Type Definitions

1. **TRemoSubscribePlanType**
   - **Type**: `keyof typeof SubscriptionType`
   - **Purpose**: Extracts the keys from the SubscriptionType enum as string literal types
   - **Usage**: Provides type safety when working with subscription type values
   - **Domain**: Subscription management

2. **TSubscriptionDuration**
   - **Type**: `keyof typeof SubscriptionDuration`
   - **Purpose**: Extracts the keys from the SubscriptionDuration enum as string literal types
   - **Usage**: Ensures type safety for subscription duration values
   - **Domain**: Subscription management

## Dependencies

### Internal Dependencies
- `src/handler/subscribe-plans/enums/subscribe-plan.enum.ts`
  - Imports: `SubscriptionDuration`, `SubscriptionType`
  - Relationship: This module depends on the subscription plan enums to create utility types

### External Dependencies
None - this is a pure TypeScript type definition module.

## Technical Architecture

### Type System Integration
- Uses TypeScript's `keyof typeof` operator to extract enum keys as types
- Provides compile-time type safety for subscription-related operations
- Follows the project's naming convention with `T` prefix for types

### Design Pattern
- **Utility Types Pattern**: Creates reusable type aliases for common enum operations
- **Type Safety Pattern**: Ensures compile-time validation of subscription values
- **Centralized Types**: Provides a single source of truth for subscription-related types

## Usage Examples

```typescript
// Using TRemoSubscribePlanType
const planType: TRemoSubscribePlanType = "BASIC"; // Type-safe enum key

// Using TSubscriptionDuration  
const duration: TSubscriptionDuration = "MONTHLY"; // Type-safe duration key

// In function parameters
function processSubscription(
  type: TRemoSubscribePlanType,
  duration: TSubscriptionDuration
) {
  // Type-safe handling of subscription parameters
}
```

## Integration Points

### Connected Modules
1. **Subscribe Plans Handler** (`src/handler/subscribe-plans/`)
   - Uses these types for subscription management
   - Provides the source enums for type generation

2. **Payment System** (`src/handler/payments/`)
   - Likely consumer of subscription types
   - Handles subscription-related payments

3. **Quota Management** (`src/handler/atomic-quota/`, `src/handler/service-quota/`)
   - May use subscription types for quota allocation
   - Subscription-based resource management

## Business Logic

### Subscription Management
- Enables type-safe subscription type handling
- Supports different subscription durations
- Provides foundation for subscription-based features

### Type Safety Benefits
- Compile-time validation of subscription values
- IntelliSense support for subscription types
- Prevents runtime errors from invalid subscription values

## Technical Specifications

### File Structure
```
src/types/goods/
└── subscribe-plan-type.ts  (8 lines)
```

### Code Characteristics
- **Lines of Code**: 8
- **Complexity**: Low
- **Dependencies**: 1 internal import
- **Exports**: 2 type definitions

### Performance Considerations
- Zero runtime overhead (compile-time only)
- No performance impact on application
- Purely type-level code

## Development Guidelines

### Adding New Types
1. Follow the `T` prefix convention for type names
2. Use `keyof typeof` pattern for enum-based types
3. Import from appropriate enum definitions
4. Document the purpose and usage of new types

### Maintenance
- Update types when underlying enums change
- Ensure consistency with enum naming conventions
- Maintain type safety across subscription features

## Reconstruction Guidelines

### Prerequisites
1. Ensure `src/handler/subscribe-plans/enums/subscribe-plan.enum.ts` exists
2. Verify `SubscriptionType` and `SubscriptionDuration` enums are properly defined
3. Confirm TypeScript configuration supports utility types

### Recreation Steps
1. Create `src/types/goods/` directory
2. Create `subscribe-plan-type.ts` file
3. Import required enums from subscribe-plans module
4. Define utility types using `keyof typeof` pattern
5. Export types for use in other modules

### Testing
- Compile TypeScript to verify type definitions
- Test type usage in consuming modules
- Verify IntelliSense support for type hints

## Related Documentation
- [Subscribe Plans Handler](../../handler/subscribe-plans/README.md)
- [Payment System](../../handler/payments/README.md)
- [System Architecture](../../../0.%20SYSTEM_ARCHITECTURE.md)
- [Terms Dictionary](../../../4.%20TERMS.md)

---

*This documentation covers the goods types module within the HongTong API system. The module provides essential type utilities for subscription management with full type safety.*