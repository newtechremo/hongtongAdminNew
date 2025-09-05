# Team Permissions Constants Module

## Component Overview

This module defines reusable TypeORM select options for TeamPermission entity queries. As a P1 priority component, it provides core business functionality for team permission management by standardizing database field selection patterns across the application.

## Technical Architecture

### Module Structure
```
constants/
└── team-permission.default-select.ts    # TypeORM select option constants
```

### Dependencies

#### Internal Dependencies
- `../entities/team-permission.entity` - TeamPermission entity definition

#### External Dependencies
- `typeorm` - FindOptionsSelect type definition

## Core Implementation Details

### 1. TeamPermissionDefaultSelect

**Purpose**: Defines the standard field selection for basic TeamPermission queries.

**Selected Fields**:
- `uuid: true` - Unique identifier (primary key for external references)
- `createdAt: true` - Entity creation timestamp
- `updatedAt: true` - Last modification timestamp  
- `deletedAt: true` - Soft deletion timestamp (paranoid entity support)
- `state: true` - Permission state (from PermissionStateType)
- `role: true` - User role within the team (from TRole type)

**Usage Pattern**:
```typescript
// Standard query with basic fields
const teamPermission = await repository.findOne({
  select: TeamPermissionDefaultSelect,
  where: { uuid: permissionUUID }
});
```

### 2. TeamPermissionWithPKSelect

**Purpose**: Extended field selection that includes related entity primary keys for join operations.

**Additional Fields**:
- `user: true` - Related User entity (includes all user fields)
- `team: true` - Related Team entity (includes all team fields)

**Implementation**:
```typescript
export const TeamPermissionWithPKSelect: FindOptionsSelect<TeamPermission> = {
  ...TeamPermissionDefaultSelect,  // Inherits base fields
  user: true,                      // Adds user relation
  team: true,                      // Adds team relation
};
```

**Usage Pattern**:
```typescript
// Query with related entities
const teamPermissionWithRelations = await repository.findOne({
  select: TeamPermissionWithPKSelect,
  relations: ['user', 'team'],
  where: { uuid: permissionUUID }
});
```

### 3. TeamPermissionTokenSelect

**Purpose**: Minimal field selection optimized for JWT token generation and authentication contexts.

**Selected Fields**:
- `role: true` - User's role within the team (essential for authorization)
- `team.uuid: true` - Team identifier (for scope validation)

**Security-Focused Design**:
```typescript
export const TeamPermissionTokenSelect: FindOptionsSelect<TeamPermission> = {
  role: true,          // Required for role-based access control
  team: {              // Nested selection for related team
    uuid: true,        // Only team UUID needed for token claims
  },
};
```

**Usage Pattern**:
```typescript
// Optimized query for authentication
const tokenData = await repository.findOne({
  select: TeamPermissionTokenSelect,
  relations: ['team'],
  where: { userUUID, teamUUID }
});
```

## Business Logic and Rules

### Field Selection Strategy
1. **Default Fields**: Always include entity metadata (UUID, timestamps, state, role)
2. **Relation Loading**: Explicitly control which related entities are loaded
3. **Performance Optimization**: Token queries load minimal fields for faster authentication
4. **Paranoid Entity Support**: Include deletedAt for soft deletion awareness

### Security Considerations
1. **Token Minimization**: TokenSelect exposes only necessary fields for JWT claims
2. **Role-Based Access**: Role field is critical for authorization decisions
3. **Scope Validation**: Team UUID enables proper permission scope checking

## Integration Points

### Database Layer Integration
- **TypeORM Select Options**: Seamlessly integrates with TypeORM's FindOptions API
- **Query Optimization**: Reduces database load by selecting only required fields
- **Relation Management**: Supports both eager and lazy loading patterns

### Authentication System Integration
- **JWT Token Generation**: TokenSelect provides minimal data for token claims
- **Permission Validation**: Role and team information enables access control
- **Session Management**: Optimized queries improve authentication performance

### Service Layer Integration
- **Repository Pattern**: Used by TeamPermissionsService and related services
- **Standardization**: Ensures consistent field selection across different query contexts
- **Maintainability**: Centralized select options simplify field management

## Technical Specifications

### Performance Characteristics
- **Query Optimization**: Reduces network overhead by selecting specific fields
- **Memory Efficiency**: Minimal token selection reduces memory usage in auth contexts
- **Database Load**: Targeted field selection decreases database query overhead

### Type Safety
- **TypeScript Integration**: Full type checking with FindOptionsSelect<TeamPermission>
- **Compile-time Validation**: Invalid field selections caught at build time
- **IntelliSense Support**: IDE autocompletion for available fields

### Extensibility Pattern
```typescript
// Adding new select patterns
export const TeamPermissionCustomSelect: FindOptionsSelect<TeamPermission> = {
  ...TeamPermissionDefaultSelect,
  customField: true,
  relatedEntity: {
    specificField: true,
  },
};
```

## Reconstruction Guidelines

### Adding New Select Patterns
1. **Follow Naming Convention**: Use descriptive suffix (DefaultSelect, WithPKSelect, TokenSelect)
2. **Extend Base Patterns**: Use spread operator to inherit from TeamPermissionDefaultSelect
3. **Document Purpose**: Clearly specify the use case for each select pattern
4. **Optimize for Use Case**: Include only fields necessary for the specific scenario

### Field Selection Best Practices
1. **Always Include UUID**: Required for entity identification and references
2. **Include Timestamps**: Useful for auditing and caching strategies
3. **Consider Paranoid Fields**: Include deletedAt for soft deletion support
4. **Minimal Token Data**: Keep authentication queries as lean as possible

### Performance Considerations
1. **Avoid Select All**: Explicitly define required fields rather than loading everything
2. **Relation Optimization**: Use nested selection for related entities when possible
3. **Index Alignment**: Ensure selected fields align with database indexes
4. **Caching Strategy**: Consider field selection impact on cache key generation

## Domain Context

Within the team permission management system, this constants module serves as:
- **Query Standardization Layer**: Ensures consistent field selection across services
- **Performance Optimization Tool**: Reduces database and network overhead
- **Security Foundation**: Provides minimal data exposure for authentication
- **Maintainability Enhancement**: Centralizes field selection logic for easier updates

The module follows the established patterns from PATTERNS.md for constants organization and uses terminology consistent with TERMS.md, particularly around team permissions, roles, and entity relationships. It exemplifies the NestJS pattern of separating concerns and promoting reusability through well-defined constants.

## Related Components

This constants module is typically used in conjunction with:
- `TeamPermissionsService` - Utilizes these select patterns in repository operations
- `TeamPermissionsController` - Indirectly benefits from optimized queries
- `team-permission.entity.ts` - The entity these selections apply to
- Authentication guards - Use TokenSelect for efficient permission checks