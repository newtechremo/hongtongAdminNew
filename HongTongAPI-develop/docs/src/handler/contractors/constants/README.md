# Contractors Constants Module Documentation

## Overview
The contractors constants module defines TypeORM field selection patterns for the Contractor entity. This module implements the **selective field loading pattern** to optimize database queries and control which fields are exposed in different API contexts.

## Module Purpose
- Defines reusable field selection objects for Contractor entity queries
- Implements performance optimization through selective field loading
- Provides consistent field exposure patterns across the contractors domain
- Supports different data access levels (basic, default, with relations)

## Technical Architecture

### Core Pattern: TypeORM FindOptionsSelect
```typescript
FindOptionsSelect<Contractor> = {
  fieldName: true,  // Include field
  // fieldName omitted = exclude field
}
```

### Files Structure
```
constants/
├── contractor.default-select.ts    # Basic field selections
└── contractor.relation-select.ts   # Selections with user relations
```

## File Analysis

### contractor.default-select.ts
**Purpose**: Defines base field selection patterns for Contractor entity

#### Constants Defined:

1. **ContractorDefaultSelect**
   - **Scope**: Complete contractor data selection
   - **Use Case**: Full contractor information display
   - **Fields Included**: All primary contractor fields (28 fields)
   - **Notable Inclusions**:
     - Core identifiers: `id`, `uuid`, `version`
     - State fields: `allowState`, `initializationState`
     - Audit fields: `createdAt`, `updatedAt`, `deletedAt`
     - Business data: `name`, `businessRegisterNumber`, `dunsNumber`
     - Contact info: `email`, `tel`, `phone`, `address`, `addressDetail`
     - Geolocation: `longitude`, `latitude`
     - Images: `logoImg`, `businessRegisterNumberImg`
     - Owner reference: `ownerUUID`
     - Localization: `locale`, `timeZoneLocale`

2. **ContractorSetRequestBusinessRegisterNumberImgSelect**
   - **Scope**: Extended selection for business registration image requests
   - **Use Case**: Business registration document processing
   - **Additional Field**: `requestBusinessRegisterNumberImg`
   - **Pattern**: Extends `ContractorDefaultSelect` with specific field

3. **ContractorBasicSelect**
   - **Scope**: Minimal contractor data selection (13 fields)
   - **Use Case**: List views, quick lookups, performance-critical queries
   - **Fields Included**: Core identifiers, states, basic business info
   - **Excluded**: Contact details, location data, images

### contractor.relation-select.ts
**Purpose**: Defines field selections that include related User entity data

#### Dependencies:
- `UserWithoutPasswordSelect` from `../../users/constants/user.default-select`
- `UserWithProfileWithOutPasswordSelect` from `../../users/constants/user.relation-select`

#### Constants Defined:

1. **ContractorWithOwnerSelect**
   - **Scope**: Contractor with basic owner information
   - **Use Case**: Contractor listings with owner contact info
   - **Relation**: `owner: UserWithoutPasswordSelect`
   - **Security**: Explicitly excludes password field

2. **ContractorWithOwnerWithProfileSelect**
   - **Scope**: Contractor with complete owner profile information
   - **Use Case**: Detailed contractor views, admin interfaces
   - **Relation**: `owner: UserWithProfileWithOutPasswordSelect`
   - **Enhanced Data**: Includes user profile details

## Implementation Patterns

### Selection Pattern Hierarchy
```
ContractorBasicSelect (13 fields)
    ↓ extends to
ContractorDefaultSelect (28 fields)
    ↓ extends to
ContractorSetRequestBusinessRegisterNumberImgSelect (29 fields)

ContractorDefaultSelect
    ↓ adds relations
ContractorWithOwnerSelect (with User)
    ↓ enhances relations
ContractorWithOwnerWithProfileSelect (with User + Profile)
```

### Security Considerations
- **Password Exclusion**: All user-related selections explicitly exclude password fields
- **Selective Exposure**: Different selections control data visibility levels
- **Access Control Ready**: Supports different user role data access patterns

### Performance Optimization
- **Field Reduction**: `ContractorBasicSelect` reduces data transfer by ~54%
- **Join Optimization**: Relation selectors prevent N+1 query problems
- **Network Efficiency**: Smaller payloads for list operations

## Integration Points

### With Other Modules
- **Users Module**: Imports user selection constants for owner relations
- **Database Layer**: Used in TypeORM repository queries
- **Service Layer**: Applied in contractor service methods
- **Controller Layer**: Determines API response structure

### Business Logic Integration
- **Contractor Management**: Full data access for CRUD operations
- **List Operations**: Optimized basic selections for performance
- **Owner Verification**: User relation selections for permission checks
- **Document Processing**: Specialized selections for business registration

## Usage Examples

### Service Layer Implementation
```typescript
// Basic contractor list
const contractors = await contractorRepository.find({
  select: ContractorBasicSelect,
  where: { allowState: PERMISSION_STATE.ALLOWED }
});

// Detailed contractor with owner
const contractor = await contractorRepository.findOne({
  select: ContractorWithOwnerSelect,
  relations: ['owner'],
  where: { uuid: contractorUUID }
});
```

### API Response Impact
```typescript
// Basic response (13 fields)
GET /contractors → ContractorBasicSelect

// Full response (28 fields)
GET /contractors/{uuid} → ContractorDefaultSelect

// With owner data (28 + user fields)
GET /contractors/{uuid}/with-owner → ContractorWithOwnerSelect
```

## Data Model Coverage

### Included Field Categories
1. **Identity**: `id`, `uuid`, `version`
2. **State Management**: `allowState`, `initializationState`
3. **Audit Trail**: `createdAt`, `updatedAt`, `deletedAt`
4. **Business Information**: `name`, `businessRegisterNumber`, `dunsNumber`
5. **Contact Details**: `email`, `tel`, `phone`
6. **Location**: `address`, `addressDetail`, `longitude`, `latitude`
7. **Media**: `logoImg`, `businessRegisterNumberImg`
8. **Relationships**: `ownerUUID`, `owner`
9. **Localization**: `locale`, `timeZoneLocale`

### Field Access Patterns
- **Public API**: Basic and default selections
- **Internal API**: All selections including relations
- **Admin Interface**: Extended selections with owner profiles
- **Mobile App**: Optimized basic selections

## Technical Specifications

### TypeScript Integration
- **Type Safety**: All selections are typed with `FindOptionsSelect<Contractor>`
- **IntelliSense Support**: IDE autocomplete for available fields
- **Compile-time Validation**: Invalid field names caught during build

### Database Query Generation
```sql
-- ContractorBasicSelect generates:
SELECT 
  c.id, c.uuid, c.allowState, c.initializationState,
  c.createdAt, c.updatedAt, c.deletedAt,
  c.name, c.businessRegisterNumber, c.dunsNumber,
  c.timeZoneLocale, c.version
FROM contractors c

-- ContractorWithOwnerSelect generates:
SELECT 
  c.*, u.id, u.uuid, u.name, u.email, u.phone
FROM contractors c
LEFT JOIN users u ON c.ownerUUID = u.uuid
```

## Reconstruction Guidelines

### Adding New Selection Constants
1. **Follow Naming Convention**: `Contractor{Purpose}Select`
2. **Extend Existing Patterns**: Build upon base selections when possible
3. **Document Use Case**: Clear purpose and application context
4. **Security Review**: Ensure no sensitive data exposure
5. **Performance Impact**: Consider query performance implications

### Modifying Existing Selections
1. **Backward Compatibility**: Avoid removing fields from existing selections
2. **Migration Strategy**: Create new selections rather than modifying existing
3. **Cross-Module Impact**: Check dependencies in other modules
4. **API Contract**: Consider breaking changes to API responses

### Best Practices
- **Principle of Least Privilege**: Include only necessary fields
- **Consistent Naming**: Follow established naming patterns
- **Relation Hygiene**: Always exclude sensitive fields in relations
- **Performance First**: Prefer basic selections for list operations
- **Security Conscious**: Regular review of exposed fields

## Dependencies

### Internal Dependencies
- `../entities/contractor.entity.ts` - Contractor entity definition
- `../../users/constants/user.default-select.ts` - User field selections
- `../../users/constants/user.relation-select.ts` - User relation selections

### External Dependencies
- `typeorm` - FindOptionsSelect type definition

### Module Integration
This constants module is consumed by:
- `contractors.service.ts` - Service layer queries
- `contractors.controller.ts` - API response formatting
- Related contractor modules - Permission profiles, teams, etc.

## Business Context

### Domain Alignment
- **Contractor Management**: Core business entity for individual workers
- **Permission System**: Supports role-based data access
- **Performance Requirements**: Optimized for high-frequency queries
- **Security Compliance**: Implements data privacy controls

### Operational Impact
- **API Performance**: Reduces unnecessary data transfer
- **Mobile Optimization**: Supports bandwidth-conscious mobile clients
- **Admin Efficiency**: Provides appropriate data depth for different use cases
- **Security Posture**: Controls sensitive information exposure

✅ **Created documentation**: ./docs/src/handler/contractors/constants/README.md