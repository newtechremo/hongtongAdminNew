# Team Permissions Component - P1 Analysis

## Component Overview

The `team-permissions` component manages team-level permission assignments within the HongTong construction site management system. This component handles user permissions within teams, supporting role-based access control with attendance aggregation management.

**Priority Classification:** P1 - Core Business Functionality  
**Business Domain:** Team Management, Permission Control  
**Framework:** NestJS with TypeORM and Repository Pattern

## Architecture

### Module Structure
```
src/handler/team-permissions/
├── team-permissions.module.ts          # NestJS module with RemoLogger integration
├── team-permissions.controller.ts      # REST API controller (minimal/empty endpoints)
├── team-permissions.service.ts         # Core business logic (461 lines)
├── team-permissions.provider.ts        # Repository provider configuration
├── entities/
│   └── team-permission.entity.ts       # TeamPermission entity with composite PK
├── dto/
│   └── upsert-team-permission.dto.ts   # Extended permission DTO with attendance control
└── constants/
    └── team-permission.default-select.ts # TypeORM select configurations
```

### Core Entity: TeamPermission

**File:** `src/handler/team-permissions/entities/team-permission.entity.ts`

```typescript
@Entity({ name: 'team_permissions' })
export class TeamPermission extends HongTongPermissionEntity<TeamPermission> {
  @PrimaryColumn({ name: 'user_uuid' })
  userUUID: string;

  @PrimaryColumn({ name: 'team_uuid' })
  teamUUID: string;

  @ManyToOne(() => User, { eager: false })
  @JoinColumn({ name: 'user_uuid' })
  user: User;

  @ManyToOne(() => Team, { eager: false })
  @JoinColumn({ name: 'team_uuid' })
  team: Team;
}
```

**Key Features:**
- **Composite Primary Key:** `(userUUID, teamUUID)` for unique user-team associations
- **Inheritance:** Extends `HongTongPermissionEntity` for standard permission fields
- **Relationships:** Many-to-One with User and Team entities
- **BaseEntity Pattern:** Uses TypeORM ActiveRecord pattern with `.save()` and `.remove()`

## Business Logic Analysis

### Core Service: TeamPermissionsService

**File:** `src/handler/team-permissions/team-permissions.service.ts` (461 lines)

#### Key Business Rules

1. **Permission Limit Enforcement**
   ```typescript
   // Users can have maximum 2 team permissions (including VIEWER)
   if (teamPermissions.length === 2) {
     throw new BadRequestException(
       'cannot have more than two team permission.'
     );
   }
   ```

2. **Role Conflict Prevention**
   ```typescript
   // Cannot have multiple non-VIEWER roles
   if (teamPermissions[0].role !== USER_TYPE.VIEWER && 
       params.role !== USER_TYPE.VIEWER) {
     throw new BadRequestException(
       `already have ${teamPermissions[0].role} team permission.`
     );
   }
   ```

3. **Attendance Aggregation Control**
   ```typescript
   // VIEWER role controls attendance aggregation inclusion
   if (!params.isIncludeAttendanceAggregation) {
     // Create VIEWER permission to exclude from attendance
     await this.createTeamPermission(createViewerParam, queryRunner);
   } else {
     // Remove VIEWER permission to include in attendance
     if (teamViewerPermission) {
       await teamViewerPermission.remove();
     }
   }
   ```

### Permission Management Operations

#### 1. Create Team Permission
**Method:** `createTeamPermission(params, queryRunner?)`
- Validates permission limits (max 2 permissions per user-team)
- Prevents role conflicts (only one non-VIEWER role allowed)
- Supports both transaction and non-transaction contexts
- Validates related entities (user, team, provider, jobTitle)

#### 2. Find Operations
**Methods:** `findAllTeamPermission()`, `findOneTeamPermission()`
- Dynamic query building based on provided parameters
- Supports soft delete filtering with `withDeleted` parameter
- Uses Equal operators for UUID-based lookups
- Transaction-aware repository access

#### 3. Upsert Team Permission
**Method:** `upsertTeamPermission(teamPermission, teamViewerPermission, params, queryRunner?)`
- Handles both create and update scenarios
- Manages attendance aggregation through VIEWER role manipulation
- Updates provider and jobTitle relationships
- Supports role and state modifications

#### 4. Soft Delete Management
**Methods:** `removeTeamPermission()`, `recoverTeamPermission()`
- Implements soft delete pattern using TypeORM's built-in mechanisms
- Supports transaction contexts for data consistency
- Provides recovery functionality for deleted permissions

## Data Transfer Objects

### UpsertTeamPermissionDto

**File:** `src/handler/team-permissions/dto/upsert-team-permission.dto.ts`

```typescript
export class UpsertTeamPermissionDto extends CreateTeamPermissionDto {
  @IsOptional()
  @ValidateNested()
  phone?: CreateAccountDto;  // Profile phone number updates

  @IsOptional()
  @IsString()
  userName?: string;  // User name updates

  @IsOptional()
  @IsBoolean()
  isIncludeAttendanceAggregation?: boolean;  // Attendance inclusion control
}
```

**Key Features:**
- Extends base `CreateTeamPermissionDto` with additional update fields
- Manages attendance aggregation through boolean flag
- Supports phone number and username profile updates
- Uses class-validator decorators for input validation

## Database Integration

### Repository Pattern
**File:** `src/handler/team-permissions/team-permissions.provider.ts`

```typescript
export const teamPermissionsProvider = [
  {
    provide: TEAM_PERMISSIONS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TeamPermission),
    inject: [DATA_SOURCE],
  },
];
```

### Query Optimization
**File:** `src/handler/team-permissions/constants/team-permission.default-select.ts`

```typescript
export const TeamPermissionDefaultSelect: FindOptionsSelect<TeamPermission> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  state: true,
  role: true,
};

export const TeamPermissionWithPKSelect: FindOptionsSelect<TeamPermission> = {
  ...TeamPermissionDefaultSelect,
  user: true,
  team: true,
};

export const TeamPermissionTokenSelect: FindOptionsSelect<TeamPermission> = {
  role: true,
  team: { uuid: true },
};
```

## API Interface

### Controller Structure
**File:** `src/handler/team-permissions/team-permissions.controller.ts`

```typescript
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/team-permissions'])
@Controller({ version: '1', path: RESOURCE_ENUM['/team-permissions'] })
export class TeamPermissionsController {
  constructor(
    private readonly teamPermissionsService: TeamPermissionsService,
  ) {}
  // Note: No endpoints currently defined - service-layer functionality only
}
```

**Current Status:** Controller exists but contains no endpoint definitions, suggesting this component is primarily used as a service dependency by other modules.

## Integration Points

### Dependencies
- **Users Repository:** User entity lookups and validation
- **Teams Repository:** Team entity validation and relationships
- **Job Titles Repository:** Optional job title associations
- **Permission Base Classes:** Inherits from `HongTongPermissionEntity`
- **RemoLogger:** Integrated logging functionality

### Service Integrations
- **Transaction Support:** All operations support QueryRunner for database transactions
- **Permission Validation:** Integrates with role-based access control system
- **Attendance System:** Controls attendance aggregation through VIEWER role management

## Technical Patterns

### 1. Dual Operation Support
```typescript
// Pattern: Support both transactional and non-transactional operations
if (queryRunner) {
  return await queryRunner.manager.findOne<TeamPermission>(...);
} else {
  return await this.teamPermissionsRepository.findOne(...);
}
```

### 2. Dynamic Query Building
```typescript
// Pattern: Build where clauses dynamically from DTO parameters
Object.entries(params).forEach(([key, value]) => {
  if (value !== null && value !== undefined) {
    if (key === 'userUUID') {
      where['user'] = Equal(params.userUUID);
    } else if (key === 'teamUUID') {
      where['team'] = Equal(params.teamUUID);
    } else {
      where[key] = value;
    }
  }
});
```

### 3. Entity Relationship Management
```typescript
// Pattern: Conditional relationship loading with validation
if (params.providerUUID) {
  provider = await this.usersRepository.findOne({
    select: UserWithoutPasswordSelect,
    where: { uuid: params.providerUUID },
  });
}
if (params.providerUUID && !provider) {
  throw new NotFoundException('provider not found');
}
```

## Business Value & Impact

### Core Functionalities
1. **Team Access Control:** Manages who can access team resources and at what level
2. **Attendance Integration:** Controls inclusion/exclusion from attendance tracking
3. **Role Management:** Enforces business rules around permission assignments
4. **Profile Synchronization:** Maintains user profile consistency across team contexts

### Data Integrity Features
- **Composite Key Constraints:** Prevents duplicate user-team permissions
- **Business Rule Enforcement:** Validates permission limits and role conflicts
- **Transaction Support:** Ensures data consistency during complex operations
- **Soft Delete Management:** Maintains audit trails while allowing logical deletions

### Performance Considerations
- **Selective Field Loading:** Uses optimized select configurations
- **Batch Operations:** Supports transaction-based bulk operations
- **Index-Friendly Queries:** Uses Equal operators for UUID lookups
- **Minimal Data Transfer:** Excludes provider/jobTitle from return objects

## Summary

The team-permissions component is a **P1 core business functionality** that provides essential team-level access control within the HongTong system. It implements sophisticated permission management with:

- **Business Rule Enforcement:** Maximum 2 permissions per user-team, role conflict prevention
- **Attendance Integration:** VIEWER role controls attendance aggregation inclusion
- **Transaction Safety:** Full QueryRunner support for data consistency
- **Service-Layer Focus:** No exposed REST endpoints, designed for internal service integration

This component demonstrates mature enterprise patterns including composite primary keys, soft delete management, dynamic query building, and comprehensive validation. It serves as a critical foundation for team-based access control and attendance management throughout the HongTong platform.