# Teams Constants Module

## Overview

The `teams/constants` module provides essential configuration constants and default query selections for the teams functionality in the HongTong construction management system. This P2 priority supporting module defines constraints and standard field selections for team management operations.

## Purpose

This module handles:
- **Team Size Constraints**: Business rule limits for team membership
- **Query Optimization**: Default field selections for efficient database queries
- **Configuration Management**: Centralized constants for team-related operations

## Technical Architecture

### Module Structure
```
teams/constants/
├── team-constraint.ts        # Business rule constraints
└── team.default-select.ts    # Default database query selections
```

### Components Overview

#### 1. Team Constraints (`team-constraint.ts`)
Defines business rule limits and constraints for team operations.

#### 2. Default Selections (`team.default-select.ts`)
Provides optimized field selections for TypeORM queries to improve performance and reduce data transfer.

## Core Implementation Details

### Team Constraints

#### Team Size Limitation
```typescript
export const TEAM_MAXIMUM_SIZE = 15;
```

**Business Rule**: Limits team membership to maximum 15 members per team.

**Usage Context**:
- Team member invitation validation
- Team capacity checking during user assignment
- UI constraints for team management interfaces
- Performance optimization for team-based operations

**Rationale**:
- **Management Efficiency**: Keeps teams at manageable sizes for effective leadership
- **Performance**: Limits query complexity for team-based operations
- **User Experience**: Prevents overwhelming team selection interfaces
- **Business Logic**: Aligns with construction industry best practices for work crew sizes

### Default Query Selections

#### Comprehensive Field Selection
```typescript
export const TeamDefaultSelect: FindOptionsSelect<Team> = {
  // System Fields
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  version: true,
  
  // Configuration Fields
  default: true,
  isTemplate: true,
  
  // Core Information
  name: true,
  
  // Location Information
  address: true,
  addressDetail: true,
  longitude: true,
  latitude: true,
  timeZoneLocale: true,
  
  // Contact Information
  email: true,
  tel: true,
  phone: true,
  locale: true,
  
  // Business Information
  businessRegisterNumber: true,
  dunsNumber: true,
  
  // Media Assets
  logoImg: true,
  businessRegisterNumberImg: true,
};
```

#### Field Categories

**System Metadata**
- `id`, `uuid`: Entity identification
- `createdAt`, `updatedAt`, `deletedAt`: Audit trail
- `version`: Optimistic locking support

**Configuration Flags**
- `default`: Indicates if this is the default team
- `isTemplate`: Marks teams used as templates for team creation

**Core Team Data**
- `name`: Team display name
- `timeZoneLocale`: Working timezone for the team

**Geographic Information**
- `address`, `addressDetail`: Physical location details
- `longitude`, `latitude`: GPS coordinates for mapping
- `timeZoneLocale`: Regional timezone configuration

**Communication Channels**
- `email`: Primary team email contact
- `tel`: Landline telephone number
- `phone`: Mobile phone number
- `locale`: Language/region preference

**Business Identifiers**
- `businessRegisterNumber`: Official business registration
- `dunsNumber`: D-U-N-S (Data Universal Numbering System) identifier

**Visual Assets**
- `logoImg`: Team/company logo image URL
- `businessRegisterNumberImg`: Business registration document image

## Integration Points

### With Team Entity
The constants directly support the `Team` entity structure:

```typescript
@Entity()
export class Team extends RemoBaseParanoidVersioningEntity implements ITeam {
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;
  
  @Column({ nullable: false, default: false })
  default: boolean;
  
  @Column({ nullable: false, default: false })
  isTemplate: boolean;
  
  // Geographic fields with precise decimal constraints
  @Column({
    type: 'decimal',
    precision: 11,
    scale: 8,
    nullable: true,
  })
  longitude?: number;
  
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 8,
    nullable: true,
  })
  latitude?: number;
  
  // Time zone with default value
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZoneLocale: TIME_ZONE;
  
  // Relationship with owner
  @ManyToOne(() => User, (owner) => owner.teamList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'ownerUUID' })
  owner: User;
}
```

### With Related Modules

**Team Management Services**
- Query optimization through default selections
- Validation using team size constraints
- Consistent data retrieval patterns

**Team Permission Systems**
- Size limits affect permission assignment
- Default selections include necessary fields for permission checks

**Team Attendance Systems**
- Geographic information supports location-based attendance
- Time zone settings affect attendance calculation

**UI Components**
- Team size constraints guide user interface limits
- Default selections ensure consistent data availability

## Usage Patterns

### Query Optimization Example
```typescript
// Using default selection for efficient queries
const teams = await teamRepository.find({
  select: TeamDefaultSelect,
  where: { default: true }
});
```

### Validation Example
```typescript
// Using team size constraint for validation
if (currentTeamSize >= TEAM_MAXIMUM_SIZE) {
  throw new BadRequestException({
    message: `Team cannot exceed ${TEAM_MAXIMUM_SIZE} members`
  });
}
```

### Template vs Regular Teams
```typescript
// Filtering by template status using default selection
const templateTeams = await teamRepository.find({
  select: TeamDefaultSelect,
  where: { isTemplate: true }
});

const regularTeams = await teamRepository.find({
  select: TeamDefaultSelect,
  where: { isTemplate: false }
});
```

## Performance Considerations

### Query Efficiency
- **Selective Loading**: Only loads necessary fields, reducing network transfer
- **Index Optimization**: Includes commonly queried fields (uuid, name, default)
- **Relationship Optimization**: Excludes relationship fields to prevent N+1 queries

### Memory Management
- **Minimal Data Transfer**: Excludes large binary fields unless specifically needed
- **Consistent Field Set**: Predictable memory usage across team queries
- **Cache-Friendly**: Consistent structure enables effective caching strategies

### Database Impact
- **Reduced I/O**: Smaller result sets improve query performance
- **Index Utilization**: Common query patterns align with database indexes
- **Connection Efficiency**: Faster queries reduce connection pool pressure

## Configuration Management

### Environment Independence
- Constants are compile-time values, ensuring consistency across deployments
- No environment-specific variations needed for basic constraints
- Clear separation between configuration and business logic

### Maintainability
- **Single Source of Truth**: Centralized constant definitions
- **Easy Updates**: Simple numeric changes for business rule adjustments
- **Type Safety**: TypeScript ensures correct usage patterns

### Extensibility
- **New Constraints**: Easy to add additional team-related constraints
- **Field Additions**: Default selection can be extended as entity evolves
- **Backward Compatibility**: Additive changes maintain existing functionality

## Business Logic Support

### Team Size Management
The `TEAM_MAXIMUM_SIZE` constant supports:
- **Invitation Limits**: Preventing team overflow during member invitations
- **UI Constraints**: Disabling invite buttons when team is full
- **Performance Boundaries**: Keeping team-based queries manageable
- **Business Rules**: Enforcing organizational policies

### Default Team Handling
The default selection supports identifying and managing default teams:
- **Initial Setup**: Every organization gets a default team
- **Fallback Logic**: Default team serves as fallback for unassigned users
- **Template Management**: Distinguishing between templates and active teams

### Geographic Features
Location fields enable:
- **Mapping Integration**: Displaying teams on geographic maps
- **Proximity Calculations**: Finding teams near specific locations
- **Time Zone Management**: Coordinating across different regions
- **Mobile Features**: Location-based team selection

## Error Prevention

### Type Safety
```typescript
// TypeScript ensures correct field selection
const select: FindOptionsSelect<Team> = TeamDefaultSelect;
```

### Constraint Validation
```typescript
// Compile-time constant prevents magic numbers
if (memberCount > TEAM_MAXIMUM_SIZE) {
  // Handle team size overflow
}
```

### Consistent Queries
Using default selections prevents:
- **Missing Fields**: Ensures all necessary fields are loaded
- **Performance Issues**: Prevents accidental loading of expensive fields
- **Inconsistent Data**: Standardizes team data structure across the application

## Reconstruction Guidelines

### Adding New Constraints
1. **Define Constant**: Add to appropriate constant file
2. **Document Purpose**: Include business reasoning
3. **Update Validation**: Incorporate into service layer validation
4. **Test Coverage**: Add test cases for constraint enforcement

### Extending Default Selections
1. **Analyze Usage**: Determine if new fields are commonly needed
2. **Performance Impact**: Consider query performance implications
3. **Backward Compatibility**: Ensure existing code continues to work
4. **Documentation**: Update field category documentation

### Integration Steps
1. **Import Constants**: Use ES6 import syntax
2. **Apply Selections**: Use in TypeORM find operations
3. **Validate Constraints**: Check against business rules
4. **Error Handling**: Provide meaningful error messages for violations

### Best Practices
- **Single Responsibility**: Each constant serves a specific purpose
- **Clear Naming**: Descriptive names indicate usage context
- **Consistent Patterns**: Follow established naming conventions
- **Performance Awareness**: Consider query impact of field selections

This constants module provides essential foundation for team management operations, ensuring consistency, performance, and maintainability across the teams domain.