# Contractor Permissions Entity Module

## Overview

The contractor-permissions entity module defines the core database model for managing individual contractor permissions within the HongTong system. This module implements the data persistence layer for contractor access control, establishing relationships between users, contractors, teams, and permission states.

## Component Purpose

This entity module provides the foundational data model for:
- Contractor-user permission relationships
- Team-based organizational structure within contractors
- Permission state management and lifecycle
- Audit trail for permission grants and revocations
- Multi-user cascading delete behavior

## Technical Architecture

### Module Location
```
src/handler/contractor-permissions/entities/
└── contractor-permission.entity.ts    # Primary entity definition
```

### Dependencies

#### Internal Dependencies
- `../../../base/hongTongBaseEntity` - Base permission entity with common fields
- `../../users/entities/user.entity` - User entity relationships
- `../../contractors/entities/contractor.entity` - Contractor entity relationships  
- `../../teams/entities/team.entity` - Team assignment relationships

#### External Dependencies
- `typeorm` - ORM decorators and functionality
- `@nestjs/swagger` - API documentation decorators

### Core Implementation Details

#### ContractorPermission Entity

**Inheritance Structure**:
```typescript
@Entity()
export class ContractorPermission extends HongTongPermissionEntity
```

The entity extends `HongTongPermissionEntity` which provides:
- Base permission fields (state, role, jobTitle)
- Common permission lifecycle management
- Standard audit fields (created/updated timestamps)
- Paranoid deletion support

**Primary Key Strategy**:
The entity uses a composite primary key pattern:
- `userUUID` (Primary Column)
- `contractorUUID` (Primary Column)

This ensures unique permission relationships between users and contractors while preventing duplicate permissions.

**Relationship Architecture**:

1. **User Relationship** (Many-to-One):
```typescript
@ManyToOne(() => User, (user) => user.userContractorPermissionList, {
  onDelete: 'CASCADE',
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
@PrimaryColumn({ name: 'userUUID', type: 'uuid' })
user: User | (User & string) | string;
```

2. **Contractor Relationship** (Many-to-One):
```typescript
@ManyToOne(() => Contractor, (contractor) => contractor.contractorPermissionList, {
  onDelete: 'CASCADE'
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
@PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })
contractor: Contractor | (Contractor & string) | string;
```

3. **Team Assignment** (Many-to-One, Optional):
```typescript
@ManyToOne(() => Team)
@JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
team: Team;
```

4. **Permission Provider** (Many-to-One):
```typescript
@ManyToOne(() => User, (user) => user.providerContractorPermissionList)
@JoinColumn({ referencedColumnName: 'uuid', name: 'providerUUID' })
provider: User;
```

## Business Logic and Rules

### Permission Lifecycle
1. **Creation**: Permission created by provider user
2. **State Management**: REQUESTED → ALLOWED/DISALLOWED
3. **Team Assignment**: Optional team membership within contractor
4. **Role Assignment**: Job title and role specification from base entity
5. **Deletion**: Cascading delete when user or contractor is removed

### Constraint Logic
- **Unique Permissions**: One permission per user-contractor pair
- **Cascading Deletes**: Automatic cleanup when parent entities are deleted
- **Optional Teams**: Team assignment is not required for basic permissions
- **Provider Tracking**: All permissions track who granted them

### Data Integrity Rules
- User and contractor references must exist
- Provider must be a valid user entity
- Team assignment is optional but must reference valid team if provided
- Permission state controlled by base entity validation

## Integration Points

### With User Management System
- **Bidirectional Relationships**: Users maintain collections of contractor permissions
- **Permission Lists**: Both user-owned and provider-granted permission tracking
- **Cascade Behavior**: User deletion removes all associated permissions

### With Contractor Management System
- **Contractor Access Control**: Defines who can access contractor resources
- **Permission Collections**: Contractors maintain lists of user permissions
- **Resource Protection**: Enables contractor-level authorization checks

### With Team Management System
- **Optional Team Assignment**: Users can be assigned to specific teams within contractors
- **Organizational Structure**: Supports hierarchical team-based access control
- **Team-Level Permissions**: Enables team-scoped resource access

### With Permission System (Base Entity)
- **State Management**: Inherits permission state lifecycle (REQUESTED/ALLOWED/DISALLOWED)
- **Role-Based Access**: Inherits role and job title assignments
- **Audit Trail**: Inherits creation and modification tracking

## Technical Specifications

### Database Schema

**Table Name**: `contractor_permissions` (auto-generated from entity name)

**Primary Key**: Composite key (`userUUID`, `contractorUUID`)

**Foreign Key Relationships**:
- `userUUID` → `users.uuid` (CASCADE DELETE)
- `contractorUUID` → `contractors.uuid` (CASCADE DELETE)
- `teamUUID` → `teams.uuid` (NULLABLE)
- `providerUUID` → `users.uuid`
- `jobTitleUUID` → `job_titles.uuid` (from base entity)

**Indexes**:
- Primary key index on (userUUID, contractorUUID)
- Foreign key indexes on all UUID columns
- Inherited indexes from base entity

### TypeORM Configuration
- **Entity Mapping**: Standard TypeORM entity with relationship decorators
- **Lazy Loading**: Relationships support Promise-based lazy loading
- **Cascade Options**: Configured cascade delete behavior
- **Join Strategies**: Explicit join column specifications

### API Serialization
- **Swagger Documentation**: Comprehensive API property documentation
- **Type Safety**: Full TypeScript type definitions
- **Nullable Fields**: Explicit nullable annotations for optional relationships
- **Korean Descriptions**: Localized field descriptions for API documentation

## Performance Considerations

### Query Optimization
- **Composite Primary Key**: Efficient lookups for user-contractor permission checks
- **Index Strategy**: Foreign key indexes for relationship traversal
- **Lazy Loading**: On-demand relationship loading to avoid N+1 queries

### Cascade Performance
- **Bulk Operations**: Cascade deletes handled efficiently by database
- **Referential Integrity**: Database-level constraint enforcement
- **Transaction Support**: All operations within transaction boundaries

### Scaling Considerations
- **Relationship Complexity**: Moderate relationship complexity with good indexing
- **Data Volume**: Scales with user and contractor growth
- **Query Patterns**: Optimized for permission check operations

## Reconstruction Guidelines

### Schema Modifications
1. **Adding Fields**: Extend entity with new columns
2. **Migration Strategy**: Use TypeORM migrations for schema changes
3. **Backward Compatibility**: Consider existing data when modifying relationships
4. **Index Management**: Update indexes for new query patterns

### Relationship Changes
1. **New Relationships**: Follow established join column patterns
2. **Cascade Behavior**: Carefully consider cascade implications
3. **Nullable Constraints**: Match business logic requirements
4. **Bidirectional Updates**: Maintain reverse relationship consistency

### Performance Tuning
1. **Index Analysis**: Monitor query performance and add indexes as needed
2. **Relationship Loading**: Optimize eager vs lazy loading strategies
3. **Query Optimization**: Use query builders for complex operations
4. **Bulk Operations**: Implement efficient bulk permission management

### Best Practices
- **Transaction Boundaries**: Wrap permission operations in transactions
- **Validation Logic**: Implement business rule validation in service layer
- **Error Handling**: Provide meaningful error messages for constraint violations
- **Audit Requirements**: Leverage base entity audit capabilities

## Domain Integration

### Within Permission Management Architecture
This entity is central to the HongTong permission system, working with:
- Partner company permissions for organization-level access
- TongPlace permissions for site-level access  
- Team permissions for group-level access
- Permission profiles for template-based permission assignment

### Cross-Domain Interactions
- **User Domain**: Core user entity relationships and lifecycle management
- **Contractor Domain**: Contractor resource access control
- **Team Domain**: Organizational structure and team-based permissions
- **Attendance Domain**: Permission-based attendance tracking inclusion/exclusion

### System-Wide Impact
This entity affects:
- **Authentication Flow**: Permission checks during API access
- **Authorization Logic**: Role-based access control implementation
- **Resource Access**: Contractor-specific resource protection
- **Audit Trail**: Permission grant and revocation tracking
- **Data Consistency**: Referential integrity across permission system

The ContractorPermission entity represents a critical component in the HongTong system's security model, providing robust, scalable permission management with comprehensive relationship support and data integrity guarantees.