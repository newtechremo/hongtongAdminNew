# Team Permissions Entities Documentation

## Overview

The `./src/handler/team-permissions/entities` folder contains the core entity definition for team-based permission management within the HongTong construction site management system. This module is classified as **P1 (Core Business Functionality)** and implements the permission framework for team-level access control.

## Component Information

- **Path**: `./src/handler/team-permissions/entities`
- **Type**: Entity Definitions (TypeORM)
- **Priority**: P1 - Core business functionality
- **Files**: 1 entity file

## Entity Structure

### TeamPermission Entity

**File**: `team-permission.entity.ts`

The `TeamPermission` entity represents the many-to-many relationship between users and teams with role-based permissions. It extends the `HongTongPermissionEntity` base class, inheriting comprehensive permission management capabilities.

#### Core Properties

```typescript
@Entity()
export class TeamPermission extends HongTongPermissionEntity {
  // Inherited from HongTongPermissionEntity:
  // - state: PERMISSION_STATE (REQUESTED, APPROVED, REJECTED, etc.)
  // - role: TRole (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER)
  // - jobTitle: JobTitle (optional job title association)
  
  // Primary composite key relationships
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | string;
  
  @PrimaryColumn({ name: 'teamUUID', type: 'uuid' })
  team: Team | string;
  
  // Permission provider tracking
  provider: User;
}
```

#### Relationship Structure

1. **User Relationship** (`user`):
   - **Type**: Many-to-One with User entity
   - **Cascade**: ON DELETE CASCADE
   - **Primary Key**: userUUID
   - **Description**: The user who receives the team permission
   - **Bidirectional**: Links to `user.userTeamPermissionList`

2. **Team Relationship** (`team`):
   - **Type**: Many-to-One with Team entity
   - **Cascade**: ON DELETE CASCADE
   - **Primary Key**: teamUUID
   - **Description**: The team for which permission is granted

3. **Provider Relationship** (`provider`):
   - **Type**: Many-to-One with User entity
   - **Optional**: Required=true, Nullable=true (contradictory - needs review)
   - **Description**: The user who granted the permission
   - **Bidirectional**: Links to `user.providerTeamPermissionList`

#### Inherited Capabilities

From `HongTongPermissionEntity` base class:

- **Permission State Management**: REQUESTED → APPROVED → ACTIVE workflow
- **Role-Based Access Control**: Supports OWNER, CO_OWNER, MANAGER, COMMON_MEMBER
- **Job Title Association**: Optional linking to job titles
- **Audit Trail**: Created/updated timestamps, soft deletion support
- **API Documentation**: Comprehensive Swagger annotations

## Technical Architecture

### Database Design

- **Table Name**: `team_permissions` (auto-generated from entity name)
- **Primary Key**: Composite key (userUUID, teamUUID, role)
- **Indexes**: Automatic indexes on foreign key relationships
- **Constraints**: 
  - Foreign key constraints to users and teams tables
  - Cascade deletion when user or team is deleted

### Permission Inheritance Pattern

The entity follows the established permission pattern used throughout the system:

```typescript
// Base permission structure inherited by all permission entities
HongTongPermissionEntity {
  state: PERMISSION_STATE;     // Permission workflow state
  role: TRole;                 // User role in this context
  jobTitle: JobTitle;          // Optional job classification
}
```

### Type Safety

The entity supports flexible typing for relationships:
- `User | (User & string) | string` - Allows for both entity objects and UUID strings
- Enables optimal querying and lazy loading scenarios

## Integration Points

### Internal Dependencies

1. **User Entity** (`../../users/entities/user.entity`):
   - Bidirectional many-to-many relationship
   - Supports both permission receiving and granting

2. **Team Entity** (`../../teams/entities/team.entity`):
   - Defines team organizational structure
   - Cascade deletion propagates team removal

3. **JobTitle Entity** (via HongTongPermissionEntity):
   - Optional job classification
   - Inherited from base permission entity

4. **Base Entities** (`../../../base/hongTongBaseEntity`):
   - `HongTongPermissionEntity`: Permission-specific base class
   - `RemoBaseWIthOutPKParanoidEntity`: Audit and soft delete capabilities

### External System Integration

- **Permission System**: Integrates with role-based access control
- **Audit Logging**: Inherits comprehensive audit trail capabilities
- **API Layer**: Full Swagger documentation for REST API exposure

## Business Logic

### Permission Workflow

1. **Request Phase**: 
   - Initial state: `PERMISSION_STATE.REQUESTED`
   - User requests team membership with specific role

2. **Approval Phase**:
   - Permission provider (admin) reviews request
   - State transitions to APPROVED/REJECTED
   - Provider relationship tracks who made the decision

3. **Active Phase**:
   - Approved permissions enable team access
   - Role determines specific capabilities within team

### Role Hierarchy

Team permissions support hierarchical roles:
- **OWNER**: Full team control and management
- **CO_OWNER**: Shared administrative privileges
- **MANAGER**: Operational management capabilities
- **COMMON_MEMBER**: Basic team participation

### Data Integrity

- **Composite Primary Key**: Ensures unique user-team-role combinations
- **Cascade Deletion**: Maintains referential integrity
- **Soft Deletion**: Preserves historical permission data
- **Audit Trail**: Tracks all permission changes

## Performance Considerations

### Database Optimization

- **Composite Indexes**: Efficient querying on user-team combinations
- **Foreign Key Indexes**: Optimized join operations
- **Soft Delete Handling**: Excludes deleted records by default

### Query Patterns

Common query scenarios:
1. Find all teams for a user: `user.userTeamPermissionList`
2. Find all users in a team: Query by teamUUID
3. Check specific permission: Query by (userUUID, teamUUID, role)
4. Audit permission grants: Query by providerUUID

## Security Model

### Access Control

- **Role-Based Permissions**: Granular role assignment per team
- **Provider Tracking**: Audit trail of who granted permissions
- **State Management**: Workflow prevents unauthorized access

### Data Protection

- **UUID Primary Keys**: Non-sequential, non-guessable identifiers
- **Soft Deletion**: Preserves audit trail while hiding data
- **Cascade Protection**: Prevents orphaned permission records

## API Integration

### Swagger Documentation

The entity provides comprehensive API documentation through decorators:
- Property descriptions in Korean and English
- Required/optional field specifications
- Relationship type definitions
- Enum value explanations with generated markdown tables

### REST API Patterns

Typical API operations:
- `GET /teams/{teamUUID}/permissions` - List team members
- `POST /teams/{teamUUID}/permissions` - Grant team permission
- `PUT /permissions/{permissionId}/state` - Approve/reject permission
- `DELETE /teams/{teamUUID}/permissions/{userUUID}` - Revoke permission

## Reconstruction Guidelines

### Entity Recreation Steps

1. **Base Setup**:
   ```typescript
   @Entity()
   export class TeamPermission extends HongTongPermissionEntity {
   ```

2. **Primary Key Relationships**:
   ```typescript
   @ManyToOne(() => User, (user) => user.userTeamPermissionList, { onDelete: 'CASCADE' })
   @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
   @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
   user: User | string;
   ```

3. **Provider Tracking**:
   ```typescript
   @ManyToOne(() => User, (user) => user.providerTeamPermissionList)
   @JoinColumn({ referencedColumnName: 'uuid', name: 'providerUUID' })
   provider: User;
   ```

### Required Dependencies

- TypeORM entity decorators
- Swagger API documentation decorators
- User and Team entity imports
- HongTongPermissionEntity base class

### Database Migration

When recreating the table:
1. Ensure foreign key constraints to users and teams
2. Create composite primary key (userUUID, teamUUID, role)
3. Set up cascade deletion rules
4. Add appropriate indexes for query optimization

## Usage Examples

### Creating Team Permission

```typescript
const teamPermission = new TeamPermission();
teamPermission.user = userEntity;
teamPermission.team = teamEntity;
teamPermission.role = USER_TYPE.MANAGER;
teamPermission.state = PERMISSION_STATE.REQUESTED;
teamPermission.provider = adminUser;
```

### Querying Team Members

```typescript
// Find all users in a team
const teamMembers = await teamPermissionRepository.find({
  where: { 
    team: { uuid: teamUUID },
    state: PERMISSION_STATE.APPROVED 
  },
  relations: ['user', 'jobTitle']
});
```

### Permission Approval

```typescript
// Approve team membership
await teamPermissionRepository.update(
  { user: { uuid: userUUID }, team: { uuid: teamUUID } },
  { 
    state: PERMISSION_STATE.APPROVED,
    provider: adminUser 
  }
);
```

## Compliance and Standards

### Domain Terminology

- **팀 권한** (Team Permission): Korean term for team-based access rights
- **권한 상태** (Permission State): Permission workflow status
- **권한 제공자** (Permission Provider): User who grants access
- **역할** (Role): User's role within the team context

### Code Quality

- **Type Safety**: Full TypeScript support with proper type definitions
- **Documentation**: Comprehensive Swagger annotations
- **Naming Conventions**: Consistent with project standards
- **Error Handling**: Inherits robust error handling from base classes

## Summary

The Team Permissions entities module provides a robust foundation for team-based access control within the HongTong system. It implements a sophisticated permission model with workflow management, audit trails, and hierarchical role support. The entity design ensures data integrity while providing flexibility for complex team structures and permission scenarios.

Key strengths:
- Comprehensive permission workflow management
- Strong type safety and relationship integrity
- Full audit trail and provider tracking
- Seamless integration with existing permission framework
- Optimized for common query patterns

This implementation supports the core business requirement of managing team memberships and roles within construction site management workflows.