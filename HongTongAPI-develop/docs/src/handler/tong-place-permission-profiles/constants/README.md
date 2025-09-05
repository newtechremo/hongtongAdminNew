# TongPlace Permission Profiles Constants Documentation

## Overview
This folder contains TypeORM query selection constants for TongPlacePermissionProfile entities. These constants define field selection patterns for different query scenarios, ensuring consistent and optimized database operations while maintaining security through selective field exposure.

## Architecture

### Module Classification
- **Domain**: TongPlace Permission Management
- **Layer**: Data Access Layer (Repository Constants)
- **Priority**: P1 (Core business functionality)
- **Pattern**: TypeORM FindOptionsSelect patterns

### Dependencies
- **TypeORM**: FindOptionsSelect type definitions
- **Entity**: TongPlacePermissionProfile entity
- **Related Modules**:
  - `file-share-tong-place-permission-profiles/constants`
  - `tong-places/constants`
  - `users/constants`
  - `job-titles/constants`
  - `teams/constants`

## File Analysis

### 1. tong-place-permission-profile.default-select.ts

**Purpose**: Defines base field selections for TongPlacePermissionProfile queries.

**Key Components**:

#### TongPlacePermissionProfileDefaultSelect
- **Type**: `FindOptionsSelect<TongPlacePermissionProfile>`
- **Usage**: Standard entity field selection
- **Fields Included**:
  - **Audit Fields**: `uuid`, `createdAt`, `updatedAt`, `deletedAt`
  - **Reference Keys**: `contractorUUID`, `partnerCompanyUUID`, `userUUID`, `tongPlaceUUID`
  - **Permission State**: `state`, `affiliation`
  - **Personal Info**: `phone`, `locale`, `name`, `birthDay`, `gender`, `nationality`
  - **Address**: `address`, `addressDetail`
  - **Professional**: `representativeIndustry`, `career`, `careerDisclosureStatus`
  - **Emergency Contact**: `emergencyContactName`, `emergencyContactGender`, `emergencyContactRelation`, `emergencyContactPhone`, `emergencyContactLocale`
  - **Health Info**: `bloodType`, `dailySmoking`, `weeklyDrinking`, `oneTimeAlcoholDrink`, `highestBloodPressure`, `lowestBloodPressure`, `underlyingDiseases`
  - **Images**: `profileImg`, `profileImg_thumbnail`, `signature`, `signature_thumbnail`

#### TongPlacePermissionProfileCheckPermissionSelect
- **Type**: `FindOptionsSelect<TongPlacePermissionProfile>`
- **Usage**: Minimal selection for permission validation
- **Fields**: `uuid`, `contractorUUID`, `partnerCompanyUUID`, `user`, `deletedAt`
- **Purpose**: Optimized for authorization checks

### 2. tong-place-permission-profile.relation-select.ts

**Purpose**: Defines complex selections with entity relationships for various use cases.

**Key Components**:

#### TongPlacePermissionProfileParticipantsSelect
- **Base**: `TongPlacePermissionProfileDefaultSelect`
- **Relations**: `tongPlace`, `user`
- **Usage**: Participant listing with basic relationships

#### TongPlacePermissionProfileWithRelationSelect
- **Base**: `TongPlacePermissionProfileDefaultSelect`
- **Relations**: `team`, `jobTitle`
- **Usage**: Profile with organizational context

#### TongPlacePermissionProfileWithUserTeamJobTitleSelect
- **Base**: `TongPlacePermissionProfileDefaultSelect`
- **Relations**: `user`, `team`, `jobTitle`
- **Usage**: Complete user context with role information

#### TongPlacePermissionProfileWithOutFileRelationSelect
- **Base**: `TongPlacePermissionProfileDefaultSelect`
- **Relations**: `tongPlace`, `user`, `jobTitle`, `team`
- **Usage**: Full context excluding file sharing

#### TongPlacePermissionProfileWithAllRelationSelect
- **Base**: `TongPlacePermissionProfileDefaultSelect`
- **Relations**: All above plus `fileShareTongPlacePermissionProfileList`
- **Usage**: Complete entity with all relationships

## Business Logic

### Permission Profile Management
1. **Multi-Entity Association**: Links users to TongPlaces with specific roles
2. **Dual Organization Support**: Handles both contractors and partner companies
3. **Comprehensive Profiling**: Stores detailed personal, professional, and health information
4. **File Integration**: Supports document attachment through file sharing

### Query Optimization Patterns
1. **Selective Loading**: Different selection sets for different use cases
2. **Permission Validation**: Lightweight selection for auth checks
3. **Relationship Management**: Controlled eager loading of related entities
4. **Security**: Sensitive data exposure control through selective fields

## Integration Points

### Internal Dependencies
- **TongPlace Entity**: Current TongPlace management
- **User Entity**: User management system
- **Team/JobTitle Entities**: Organizational structure
- **File Sharing**: Document management integration

### External Systems
- **TypeORM**: Database query optimization
- **Permission System**: Role-based access control
- **File Management**: Document attachment system

## Technical Specifications

### Performance Considerations
- **Selective Loading**: Reduces database query payload
- **Index Optimization**: Primary keys and UUIDs for efficient lookups
- **Relationship Control**: Prevents N+1 query problems

### Security Features
- **Field-Level Security**: Controlled exposure of sensitive information
- **Permission Validation**: Lightweight auth checks
- **Audit Trail**: Comprehensive tracking fields

## Development Guidelines

### Adding New Selection Patterns
1. **Naming Convention**: `{Purpose}Select` or `{EntityName}{Purpose}Select`
2. **Base Extension**: Extend `TongPlacePermissionProfileDefaultSelect` when appropriate
3. **Relation Imports**: Use existing relation selectors from related modules
4. **Documentation**: Update this file with new patterns

### Performance Best Practices
1. **Minimal Selection**: Only select required fields
2. **Relation Control**: Carefully consider which relations to include
3. **Index Awareness**: Ensure selected fields are properly indexed
4. **Caching**: Consider query result caching for frequently used patterns

### Security Guidelines
1. **Sensitive Data**: Exclude sensitive fields from general selections
2. **Permission Checks**: Use minimal selections for authorization
3. **Data Exposure**: Review field exposure for each use case
4. **Audit Compliance**: Include audit fields where required

## Reconstruction Guidelines

### File Structure
```typescript
// 1. Import dependencies
import { FindOptionsSelect } from 'typeorm';
import { TongPlacePermissionProfile } from '../entities/...';

// 2. Define base selections
export const EntityDefaultSelect: FindOptionsSelect<Entity> = {
  // Base fields
};

// 3. Define specialized selections
export const EntityWithRelationSelect: FindOptionsSelect<Entity> = {
  ...EntityDefaultSelect,
  // Additional relations
};
```

### Implementation Pattern
1. **Base Selection**: Start with comprehensive field selection
2. **Specialized Variants**: Create purpose-specific selections
3. **Relation Integration**: Import and use related entity selections
4. **Type Safety**: Maintain TypeScript type safety throughout

### Testing Strategy
1. **Query Performance**: Test selection efficiency
2. **Data Integrity**: Verify correct field selection
3. **Relationship Loading**: Test eager loading behavior
4. **Security**: Validate field exposure controls

---

*This documentation covers the TongPlace Permission Profiles constants module, which provides optimized database query patterns for permission profile management in the 현장통 (HongTong) construction site management system.*