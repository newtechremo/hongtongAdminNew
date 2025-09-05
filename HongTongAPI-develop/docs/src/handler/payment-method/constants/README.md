# Payment Method Constants Module

## Component Overview

The `src/handler/payment-method/constants/` folder contains TypeORM query selection constants for the payment method domain. This module is part of the core Payment System domain (P1 priority) within the 현장통 (HongTong) construction site management platform, providing standardized field selection patterns for database queries.

## Technical Architecture

### Module Structure
```
src/handler/payment-method/constants/
├── payment-method.default-select.ts     # Basic field selection configurations
└── payment-method.relation-select.ts    # Relational field selection configurations
```

### Technology Stack
- **ORM**: TypeORM with FindOptionsSelect types
- **Language**: TypeScript with strict typing
- **Pattern**: Query Selection Constants Pattern
- **Dependencies**: Entity classes and cross-domain constants

## Core Implementation

### Basic Selection Constants

**File**: `payment-method.default-select.ts`

#### PaymentMethodDefaultSelect
```typescript
export const PaymentMethodDefaultSelect: FindOptionsSelect<PaymentMethod> = {
  uuid: true,
  method: true,
  billingKey: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};
```

**Purpose**: Standard field selection for payment method queries including sensitive billing information.

**Fields Included**:
- `uuid`: Unique identifier for payment method
- `method`: Payment method type (card, bank transfer, etc.)
- `billingKey`: Sensitive billing key for payment processing
- `createdAt`/`updatedAt`: Timestamp tracking
- `deletedAt`: Soft delete support

#### PaymentMethodWithOutBillingKeySelect
```typescript
export const PaymentMethodWithOutBillingKeySelect: FindOptionsSelect<
  Omit<PaymentMethod, 'billingKey'>
> = {
  uuid: true,
  method: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};
```

**Purpose**: Security-focused field selection excluding sensitive billing information for public API responses.

**Security Feature**: Omits `billingKey` field to prevent exposure of sensitive payment data.

### Relational Selection Constants

**File**: `payment-method.relation-select.ts`

#### PaymentMethodWithTongPlaceDefaultSelect
```typescript
export const PaymentMethodWithTongPlaceDefaultSelect: FindOptionsSelect<PaymentMethod> = {
  ...PaymentMethodDefaultSelect,
  tongPlace: TongPlaceDefaultSelect,
};
```

**Purpose**: Comprehensive selection including related TongPlace (construction site) information.

**Relationship**: Links payment methods to construction sites for billing context.

#### PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect
```typescript
export const PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect: FindOptionsSelect<PaymentMethod> = {
  ...PaymentMethodWithOutBillingKeySelect,
  tongPlace: TongPlaceDefaultSelect,
};
```

**Purpose**: Secure relational selection excluding billing keys while including TongPlace context.

## Dependencies

### Internal Dependencies
- `../entities/payment-method.entity` - PaymentMethod entity definition
- `../../tong-places/constants/tong-place.default-select` - TongPlace selection constants

### External Dependencies
- `typeorm` - FindOptionsSelect type definitions

### Cross-Domain Integration
- **TongPlace Domain**: Uses TongPlaceDefaultSelect for consistent field selection
- **Payment Domain**: Supports payment processing workflows
- **Security Layer**: Provides billing key protection mechanisms

## Business Logic

### Security-First Design
The module implements a security-first approach with two distinct selection patterns:

1. **Internal Operations**: Full field access including billing keys
2. **External APIs**: Restricted field access excluding sensitive data

### Query Optimization
- **Selective Loading**: Only loads required fields to improve performance
- **Relational Efficiency**: Includes related entity fields when needed
- **Consistent Patterns**: Maintains uniform field selection across the application

### Data Privacy Compliance
- **Billing Key Protection**: Separate constants for secure vs. public operations
- **Field Isolation**: Clear separation of sensitive and non-sensitive data
- **TypeScript Safety**: Compile-time enforcement of field selection rules

## Integration Points

### Service Layer Integration
These constants are used throughout payment-method services for:
- Database query optimization
- API response standardization  
- Security policy enforcement
- Performance monitoring

### Controller Layer Integration
- **Public APIs**: Use non-billing-key variants for external responses
- **Internal APIs**: Use full selection for administrative operations
- **Relational Queries**: Include TongPlace data for context-aware responses

### Repository Pattern
```typescript
// Usage example in service layer
async findPaymentMethod(uuid: string) {
  return this.repository.findOne({
    where: { uuid },
    select: PaymentMethodWithOutBillingKeySelect, // Security-conscious selection
  });
}

async findPaymentMethodWithSite(uuid: string) {
  return this.repository.findOne({
    where: { uuid },
    select: PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect,
    relations: ['tongPlace'],
  });
}
```

## Technical Specifications

### TypeScript Patterns
- **Generic Constraints**: Uses `FindOptionsSelect<PaymentMethod>` for type safety
- **Spread Operators**: Composes complex selections from basic ones
- **Omit Utility**: `Omit<PaymentMethod, 'billingKey'>` for compile-time field exclusion
- **Cross-Module Imports**: Maintains consistency across domain boundaries

### Security Considerations
- **Principle of Least Privilege**: Minimal field exposure by default
- **Sensitive Data Isolation**: Clear separation of secure vs. public data
- **Audit Trail**: Includes timestamp fields for security monitoring
- **Soft Delete Support**: Maintains data integrity with deletedAt tracking

### Performance Optimizations
- **Field Selection**: Reduces memory usage and network overhead
- **Lazy Loading**: Supports optional relational data loading
- **Query Planning**: Enables database query optimization
- **Caching Strategy**: Supports efficient data caching patterns

## Reconstruction Guidelines

### Adding New Selection Constants
1. **Follow Naming Convention**: Use descriptive names indicating field scope
2. **Maintain Security Patterns**: Always provide secure variants excluding sensitive data
3. **Compose from Existing**: Build complex selections using spread operators
4. **Type Safety**: Use proper TypeScript generics and utility types

### Security Best Practices
1. **Default to Secure**: Make non-sensitive variants the default choice
2. **Explicit Sensitive Access**: Require explicit intent for sensitive data access
3. **Documentation**: Comment security implications of each constant
4. **Regular Audits**: Review field selections for security compliance

### Cross-Domain Relationships
1. **Import External Selections**: Reuse selection constants from related domains
2. **Maintain Consistency**: Ensure related entity selections follow same patterns
3. **Version Compatibility**: Consider impact of field changes on related domains
4. **Documentation**: Document cross-domain dependencies

### Testing Strategies
1. **Field Validation**: Verify correct fields are selected/excluded
2. **Security Testing**: Confirm sensitive data is properly protected
3. **Performance Testing**: Validate query efficiency with large datasets
4. **Integration Testing**: Test cross-domain relational selections

## Related Components

- **Payment Method Entities**: `src/handler/payment-method/entities/`
- **Payment Method DTOs**: `src/handler/payment-method/dto/`
- **Payment Method Services**: `src/handler/payment-method/payment-method.service.ts`
- **TongPlace Constants**: `src/handler/tong-places/constants/`
- **Payment Domain**: `src/handler/payments/constants/`

## Usage Patterns

### Service Layer Usage
```typescript
// Secure public query
const paymentMethod = await this.repository.findOne({
  select: PaymentMethodWithOutBillingKeySelect,
  where: { uuid }
});

// Administrative query with full access
const paymentMethodAdmin = await this.repository.findOne({
  select: PaymentMethodDefaultSelect,
  where: { uuid }
});

// Relational query with context
const paymentMethodWithSite = await this.repository.findOne({
  select: PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect,
  relations: ['tongPlace'],
  where: { uuid }
});
```

### Controller Layer Usage
```typescript
// Public API endpoint
@Get(':uuid')
async getPaymentMethod(@Param('uuid') uuid: string) {
  return this.service.findSecure(uuid); // Uses WithOutBillingKey variant
}

// Admin API endpoint  
@Get('admin/:uuid')
@UseGuards(AdminGuard)
async getPaymentMethodAdmin(@Param('uuid') uuid: string) {
  return this.service.findFull(uuid); // Uses DefaultSelect variant
}
```

## Notes

This constants module demonstrates sophisticated query optimization and security patterns within the TypeORM ecosystem. The dual approach to field selection (secure vs. full) provides a robust foundation for building secure payment processing capabilities while maintaining performance and type safety.

The integration with TongPlace domain constants shows proper cross-domain dependency management and consistent data selection patterns across the 현장통 construction management platform.

---

**Priority**: P1 (Core Business Functionality)  
**Domain**: Payment Method Management  
**Security Level**: High (Handles sensitive billing data)  
**Last Updated**: Current analysis  
**Status**: Production-ready constants module