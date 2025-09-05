# Contractor Attendances Constants Documentation

## Component Overview

**Path**: `./src/handler/contractor-attendances/constants`  
**Type**: Constants/Configuration Module  
**Priority**: P1 (Core Business Functionality)  

The `contractor-attendances/constants` module defines TypeORM field selection configurations for the ContractorAttendance entity. This module provides standardized field selection patterns that ensure consistent data retrieval across the application while optimizing database queries and controlling data exposure.

## Technical Architecture

### Module Structure
```
constants/
├── contractor-attendance.default-select.ts    # Basic field selection configurations
└── contractor-attendance.relation-select.ts   # Relational field selection configurations
```

### Dependencies

#### Internal Dependencies
- `../entities/contractor-attendance.entity` - ContractorAttendance entity definition
- `../../users/constants/user.default-select` - User field selection constants
- `../../teams/constants/team.default-select` - Team field selection constants
- `../../job-titles/constants/job-title.default-select` - JobTitle field selection constants
- `../../users/constants/user.relation-select` - User relation field selection constants
- `../../contractors/constants/contractor.default-select` - Contractor field selection constants
- `../../tong-places/constants/tong-place.default-select` - TongPlace field selection constants

#### External Dependencies
- `typeorm` - TypeORM FindOptionsSelect type definitions

## Core Implementation Details

### 1. Default Field Selections (`contractor-attendance.default-select.ts`)

#### ContractorAttendanceDefaultSelect
Basic field selection configuration for ContractorAttendance entity queries. This selection includes all core attendance properties without relational data:

**Selected Fields:**
- `uuid: true` - Unique identifier
- `createdAt: true` - Record creation timestamp
- `updatedAt: true` - Record last update timestamp
- `deletedAt: true` - Soft deletion timestamp (paranoid mode)
- `attendanceDateLocal: true` - Attendance date in local timezone
- `attendanceTime: true` - Specific attendance time
- `attendanceDateUTC: true` - Attendance date in UTC
- `leaveWorkTime: true` - Work completion time
- `leaveWorkDateUTC: true` - Leave work date in UTC
- `affiliatedCompany: true` - Company affiliation information
- `note: true` - Attendance notes/remarks
- `attendanceApproved: true` - Approval status flag
- `isFirstAttendance: true` - First-time attendance flag
- `role: true` - User role for the attendance
- `timeZone: true` - Timezone information

#### ContractorAttendanceWithPKSelect
Extended selection that includes foreign key references:
- Inherits all fields from `ContractorAttendanceDefaultSelect`
- `user: true` - User entity foreign key
- `contractor: true` - Contractor entity foreign key
- `tongPlace: true` - TongPlace entity foreign key

### 2. Relational Field Selections (`contractor-attendance.relation-select.ts`)

#### ContractorAttendanceWithRelationSelect
Comprehensive selection configuration that includes full relational data:

**Base Fields**: Inherits from `ContractorAttendanceDefaultSelect`

**Relational Fields**:
- `contractor: ContractorDefaultSelect` - Full contractor information using standardized selection
- `user: UserWithProfileWithOutPasswordSelect` - User information with profile data, excluding password
- `team: TeamDefaultSelect` - Team information using standardized selection
- `jobTitle: JobTitleDefaultSelect` - Job title information using standardized selection
- `tongPlace: TongPlaceDefaultSelect` - TongPlace information using standardized selection

#### ContractorAttendanceWithUserTeamSelect
Selective relational configuration for specific use cases:
- Inherits all fields from `ContractorAttendanceWithPKSelect`
- `user: UserWithoutPasswordSelect` - User information without password or extended profile
- `team: TeamDefaultSelect` - Team information using standardized selection

## Business Logic and Rules

### Data Access Patterns
The module implements a hierarchical data access pattern:

1. **Minimal Access**: `ContractorAttendanceDefaultSelect` for basic attendance data
2. **Reference Access**: `ContractorAttendanceWithPKSelect` for foreign key access
3. **Full Relational Access**: `ContractorAttendanceWithRelationSelect` for complete data sets
4. **Selective Access**: `ContractorAttendanceWithUserTeamSelect` for specific workflows

### Security Considerations
- Password fields are explicitly excluded from all user selections
- Sensitive information is controlled through standardized selection patterns
- Soft-delete support through `deletedAt` field inclusion

### Performance Optimization
- Different selection levels prevent over-fetching of unused data
- Standardized selections enable query plan optimization
- Lazy loading support through selective field inclusion

## Integration Points

### With TypeORM Query Builder
These constants are used throughout the application in TypeORM queries:
```typescript
// Example usage
const attendance = await repository.findOne({
  select: ContractorAttendanceDefaultSelect,
  where: { uuid: attendanceUUID }
});
```

### With Entity Relationships
The selection constants leverage the defined relationships in the ContractorAttendance entity:
- **User Relationship**: Many-to-One with User entity
- **Contractor Relationship**: Many-to-One with Contractor entity
- **TongPlace Relationship**: Many-to-One with TongPlace entity
- **Team Relationship**: Many-to-One with Team entity
- **JobTitle Relationship**: Many-to-One with JobTitle entity

### Cross-Module Dependencies
This module coordinates with other domain constants:
- Ensures consistent field selection across user management
- Maintains standardized data access patterns for contractors
- Integrates with workplace (TongPlace) data selection
- Coordinates with team and job title information access

## Technical Specifications

### Type Safety
All selection configurations use TypeORM's `FindOptionsSelect<ContractorAttendance>` type for compile-time validation:
- Ensures only valid entity fields are selected
- Prevents runtime errors from invalid field references
- Provides IDE autocomplete and refactoring support

### Field Selection Strategy
```typescript
// Hierarchical inheritance pattern
ContractorAttendanceDefaultSelect (base fields)
├── ContractorAttendanceWithPKSelect (+ foreign keys)
└── ContractorAttendanceWithRelationSelect (+ full relations)
    └── ContractorAttendanceWithUserTeamSelect (selective relations)
```

### Timezone Handling
The selection constants include dual timezone support:
- `attendanceDateLocal` - Local timezone for user interface
- `attendanceDateUTC` - UTC timezone for system processing
- `timeZone` - Timezone information for proper conversion

## Reconstruction Guidelines

### Adding New Selection Patterns
1. Follow the established naming convention: `ContractorAttendanceWith{Purpose}Select`
2. Inherit from appropriate base selection using spread operator
3. Include type annotation: `FindOptionsSelect<ContractorAttendance>`
4. Document the specific use case and included fields

### Modifying Existing Selections
1. **Breaking Changes**: Avoid removing fields from existing selections
2. **Additive Changes**: Add new fields to base selections when universally needed
3. **Deprecation**: Create new selection constants rather than modifying existing ones
4. **Documentation**: Update all dependent modules when changing selections

### Performance Considerations
1. **Minimal Selections**: Use the most restrictive selection that meets requirements
2. **Relation Loading**: Consider N+1 query implications when including relations
3. **Index Optimization**: Ensure selected fields align with database indexes
4. **Caching**: Selection patterns should support caching strategies

### Security Guidelines
1. **Password Exclusion**: Never include password fields in any selection
2. **Sensitive Data**: Use dedicated selections for sensitive information access
3. **Access Control**: Coordinate selections with role-based access patterns
4. **Audit Trail**: Maintain audit fields (createdAt, updatedAt, deletedAt) in selections

## Domain Integration

### Attendance Management Workflow
These constants support the complete attendance lifecycle:
- **Check-in Process**: Basic selections for attendance recording
- **Approval Workflow**: Full relational selections for approval decisions
- **Reporting**: Comprehensive selections for statistical analysis
- **Audit**: Complete selections for compliance and audit requirements

### User Role Integration
The selection patterns support different user role requirements:
- **OWNER/CO_OWNER**: Full access to all relational data
- **MANAGER**: Access to team and workplace information
- **COMMON_MEMBER**: Basic attendance information with limited relations

### Multi-Entity Coordination
The constants ensure consistent data access across related entities:
- **Contractor**: Individual worker attendance tracking
- **Team**: Group-based attendance management
- **TongPlace**: Site-specific attendance requirements
- **JobTitle**: Role-specific attendance rules

### Data Analytics Support
Different selection levels support various analytical needs:
- **Basic Analytics**: Default selections for simple counting and timing
- **Detailed Analytics**: Relational selections for cross-entity analysis
- **Compliance Reporting**: Comprehensive selections for regulatory requirements

This module represents a foundational component of the data access layer, ensuring consistent, secure, and performant database interactions throughout the contractor attendance management system.