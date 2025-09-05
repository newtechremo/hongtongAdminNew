# Referral Codes Constants Documentation

## Overview

The `/src/handler/referral-codes/constants` folder contains configuration constants and TypeORM select objects for the referral codes system. This P2 priority supporting functionality provides essential configuration values and query optimization patterns for referral code operations.

## Architecture

### Component Structure
```
constants/
├── referral-code-constranints.ts    # Validation constraints
├── referral-code.default-select.ts  # Default TypeORM select objects
└── referral-code.relation-select.ts # Relation-based select objects
```

### Priority Classification
- **Priority Level**: P2 (Supporting functionality)
- **Domain**: Referral Code Management
- **Business Context**: User acquisition and marketing tools

## Technical Implementation

### 1. Validation Constraints (referral-code-constranints.ts)

#### Purpose
Defines validation rules for referral code string length to ensure data integrity and prevent abuse.

#### Key Constants
```typescript
export const REFERRAL_CODE_MAX_LENGTH = 768;
export const REFERRAL_CODE_MIN_LENGTH = 2;
```

#### Business Rules
- **Maximum Length**: 768 characters (generous limit for complex codes)
- **Minimum Length**: 2 characters (prevents trivial codes)
- **Purpose**: Prevents database overflow and ensures meaningful codes

### 2. Default Select Objects (referral-code.default-select.ts)

#### Purpose
Provides optimized TypeORM field selection patterns to improve query performance by selecting only necessary fields.

#### Key Select Objects

##### ReferralCodeDefaultSelect
```typescript
export const ReferralCodeDefaultSelect: FindOptionsSelect<ReferralCodeEntity> = {
  uuid: true,
  code: true,
  isDiscarded: true,
  isRegister: true,
  expiredAt: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  issuerUUID: true,
  ownerUUID: true,
};
```

##### ReferralCodeExpiredSelect
```typescript
export const ReferralCodeExpiredSelect: FindOptionsSelect<ReferralCodeEntity> = {
  uuid: true,
  code: true,
  expiredAt: true,
  deletedAt: true,
};
```

##### Associated Entity Selects
- **ReferralCodeRegisterTongPlaceDefaultSelect**: Core fields for TongPlace registrations
- **ReferralCodeRegisterContractorDefaultSelect**: Core fields for Contractor registrations

#### Performance Optimization
- Excludes heavy fields when not needed
- Specialized selects for specific use cases (e.g., expiration checks)
- Reduces database payload and improves response times

### 3. Relation Select Objects (referral-code.relation-select.ts)

#### Purpose
Provides TypeORM select objects that include related entities, enabling efficient eager loading while maintaining performance.

#### Key Relation Selects

##### ReferralCodeAllRelationSelect
```typescript
export const ReferralCodeAllRelationSelect: FindOptionsSelect<ReferralCodeEntity> = {
  ...ReferralCodeDefaultSelect,
  issuer: UserWithoutPasswordSelect,
  owner: UserWithoutPasswordSelect,
  registerTongPlaceList: true,
  registerContractorList: true,
};
```

##### Specialized Relation Selects
- **ReferralCodeIssuerRelationSelect**: Only includes issuer relation
- **ReferralCodeTongPlaceRelationSelect**: Only includes TongPlace registrations
- **ReferralCodeContractorRelationSelect**: Only includes Contractor registrations

#### Cross-Module Dependencies
- **Users Module**: `UserWithoutPasswordSelect` for secure user data
- **TongPlaces Module**: `TongPlaceWithOwnerAndProfileSelect` for complete TongPlace context
- **Contractors Module**: `ContractorWithOwnerWithProfileSelect` for complete Contractor context

## Dependencies

### Internal Dependencies
- `../entities/referral-code.entity` - Core entity definition
- `../entities/referral-code-register-tong-place.entity` - TongPlace registration entity
- `../entities/referral-code-register-contractor.entity` - Contractor registration entity

### External Dependencies
- `typeorm` - FindOptionsSelect type for query optimization
- `../../users/constants/user.default-select` - User select patterns
- `../../tong-places/constants/tong-place.relation-select` - TongPlace select patterns  
- `../../contractors/constants/contractor.relation-select` - Contractor select patterns

## Business Logic

### Referral Code Lifecycle
1. **Creation**: Uses default constraints for validation
2. **Querying**: Leverages optimized select objects
3. **Registration**: Links to TongPlaces or Contractors using relation selects
4. **Expiration**: Uses specialized expired select for cleanup operations

### Performance Considerations
- **Query Optimization**: Select objects reduce database load
- **Relation Management**: Eager loading patterns prevent N+1 queries
- **Memory Efficiency**: Minimal field selection reduces memory footprint

## Integration Points

### With Other Components
- **DTOs**: Validation constants used in DTO decorators
- **Services**: Select objects used in repository queries
- **Controllers**: Relation selects used for API responses

### Database Integration
- **TypeORM**: Heavily integrated with TypeORM select patterns
- **MySQL**: Optimized for relational database queries
- **Performance**: Reduces query complexity and execution time

## Technical Specifications

### Data Constraints
- **Code Length**: 2-768 characters
- **Character Set**: Supports Unicode with NFC normalization
- **Uniqueness**: Enforced at database level

### Query Patterns
- **Default Queries**: Use `ReferralCodeDefaultSelect`
- **Expiration Checks**: Use `ReferralCodeExpiredSelect`
- **Full Context**: Use `ReferralCodeAllRelationSelect`
- **Specific Relations**: Use targeted relation selects

### Memory Management
- **Field Selection**: Only loads required fields
- **Relation Loading**: Configurable eager loading
- **Cache Friendly**: Consistent select patterns enable caching

## Reconstruction Guidelines

### Adding New Constants
1. Follow existing naming conventions (`REFERRAL_CODE_*`)
2. Add to appropriate file based on purpose
3. Update related DTOs and validators
4. Document business reasoning

### Modifying Select Objects
1. **Performance Impact**: Test query performance changes
2. **Compatibility**: Ensure existing code still works
3. **Relations**: Update both default and relation selects
4. **Documentation**: Update this documentation

### Best Practices
1. **Consistency**: Use established patterns across the module
2. **Performance**: Always consider query performance implications
3. **Security**: Never expose sensitive fields in select objects
4. **Maintainability**: Keep select objects DRY and modular

## Related Documentation
- [Referral Codes DTO Documentation](../dto/README.md)
- [Referral Codes Entities Documentation](../entities/README.md)
- [System Architecture](../../../../../0. SYSTEM_ARCHITECTURE.md)
- [Technical Patterns](../../../../../2. PATTERNS.md)

---

*This documentation follows the P2 analysis level for supporting functionality, focusing on main interfaces and key logic for the referral codes constants system.*