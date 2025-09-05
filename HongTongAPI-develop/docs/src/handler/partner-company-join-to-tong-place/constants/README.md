# Partner Company Join To TongPlace Constants Documentation

## Overview

This module contains constants that define TypeORM select options for the `PartnerCompanyJoinToTongPlace` entity. These constants provide standardized field selection patterns for different query scenarios, ensuring consistent data retrieval and performance optimization.

## Module Purpose

The constants module serves as a centralized configuration for database query field selection in the partner company to tong place join relationship domain. It supports two primary use cases:
1. **Default Selection**: Standard fields for general operations
2. **Permission Checking**: Minimal fields required for authorization validation

## Files Structure

```
constants/
└── partner-company-join-to-tong-place.default-select.ts
```

## Technical Architecture

### Dependencies

#### External Dependencies
- `typeorm`: Provides `FindOptionsSelect` type for TypeORM query field selection
- `../entities/partner-company-join-to-tong-place.entity`: Imports the main entity type

#### Internal Dependencies
- Follows the standard HongTong pattern for entity selection constants
- Used by service layer for consistent field selection

### Constants Definition

#### 1. PartnerCompanyJoinToTongPlaceDefaultSelect

**Purpose**: Defines standard fields for general query operations

**Fields Included**:
- `uuid`: Entity identifier (inherited from base entity)
- `tongPlace`: Related TongPlace entity
- `partnerCompany`: Related PartnerCompany entity  
- `createdAt`: Record creation timestamp
- `updatedAt`: Record modification timestamp
- `deletedAt`: Soft deletion timestamp (for paranoid entities)

**Usage Context**: 
- Standard CRUD operations
- API responses requiring full join relationship data
- Administrative interfaces

#### 2. PartnerCompanyJoinToTongPlaceForCheckPermissionSelect

**Purpose**: Defines minimal fields required for permission/authorization checks

**Fields Included**:
- `tongPlace`: Required for tong place access validation
- `partnerCompany`: Required for partner company authorization
- `deletedAt`: Required to exclude soft-deleted relationships

**Usage Context**:
- Role-based access control validation
- Permission guard implementations
- Performance-optimized authorization queries

## Implementation Details

### Type Safety
- Uses TypeORM's `FindOptionsSelect<T>` generic type for compile-time field validation
- Ensures selected fields exist on the target entity
- Prevents runtime errors from invalid field selections

### Performance Considerations
- **Default Select**: Includes all necessary audit fields for comprehensive data retrieval
- **Permission Select**: Optimized for minimal data transfer in authorization scenarios
- Excludes unnecessary fields to reduce query overhead and network payload

## Business Logic Integration

### Multi-Tenant Access Control
The permission-focused constant supports the HongTong system's multi-tenant architecture where:
- Partner companies can only access tong places they've joined
- Access validation requires checking both entities in the relationship
- Soft deletion must be respected in permission checks

### Relationship Context
- Supports the many-to-many relationship between partner companies and tong places
- Enables efficient querying of join relationships without over-fetching data
- Provides foundation for complex permission hierarchies

## Integration Points

### Service Layer Integration
```typescript
// Used in PartnerCompanyJoinToTongPlacesService
const findOption: FindOneOptions<PartnerCompanyJoinToTongPlace> = {
  select: PartnerCompanyJoinToTongPlaceDefaultSelect,
  where: { /* conditions */ }
};
```

### Permission Guard Integration
```typescript
// Used in role-based access control
const findManyOptions: FindManyOptions<PartnerCompanyJoinToTongPlace> = {
  select: PartnerCompanyJoinToTongPlaceForCheckPermissionSelect,
  where: { /* authorization conditions */ }
};
```

## Technical Specifications

### Field Selection Strategy
- **Inclusive Approach**: Default select includes all relevant fields for general use
- **Minimal Approach**: Permission select includes only authorization-critical fields
- **Audit Support**: Both selections respect soft deletion patterns

### TypeORM Compatibility
- Compatible with TypeORM v0.3.11+ query builder
- Supports both `findOne` and `findMany` operations
- Works with relation loading and complex where conditions

## Reconstruction Guidelines

### Adding New Selection Constants
1. **Identify Use Case**: Determine specific query requirements
2. **Field Analysis**: Select minimum required fields for the use case
3. **Performance Testing**: Validate query performance impact
4. **Type Safety**: Ensure TypeScript compilation passes
5. **Documentation**: Update this documentation with new constant details

### Modifying Existing Constants
1. **Impact Assessment**: Analyze existing service layer usage
2. **Backward Compatibility**: Ensure existing queries continue to work
3. **Testing**: Run full test suite to validate changes
4. **Migration Plan**: Update all consuming code simultaneously

### Best Practices
- Keep selection constants minimal but complete for their use case
- Use descriptive names that clearly indicate the selection purpose
- Follow the existing naming convention: `{Entity}{Purpose}Select`
- Include audit fields (`createdAt`, `updatedAt`, `deletedAt`) in default selections
- Exclude audit fields in performance-critical selections when safe

## Domain Terminology

- **TongPlace**: Construction site or workplace (현장)
- **PartnerCompany**: Third-party contractor organization (협력사)
- **Join**: Many-to-many relationship representing partner company participation in a tong place
- **Select**: TypeORM field selection configuration for query optimization
- **Permission Check**: Authorization validation requiring minimal data

## Related Components

- **Entity**: `../entities/partner-company-join-to-tong-place.entity.ts`
- **Service**: `../partner-company-join-to-tong-place.service.ts`
- **DTOs**: `../dto/` for request/response structure
- **Guards**: `../../../guard/` for authorization implementation

This constants module is essential for maintaining consistent query patterns and performance optimization across the partner company join to tong place domain.