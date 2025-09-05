# Contractor Permissions Module Documentation

## Overview

The Contractor Permissions module manages access control for individual contractors (construction workers) within the HongTong system. It provides comprehensive permission management including role assignment, attendance integration, and profile management for contractor-level access control.

## Architecture

### Module Structure
```
contractor-permissions/
├── contractor-permissions.module.ts          # NestJS module definition
├── contractor-permissions.controller.ts      # REST API endpoints
├── contractor-permissions.service.ts         # Core business logic
├── contractor-permissions.provider.ts        # Database providers
├── contractor-permissions.controller.spec.ts # Controller tests
├── contractor-permissions.service.spec.ts    # Service tests
├── constants/                               # Configuration constants
│   ├── contractor-permission.default-select.ts
│   └── contractor-permission.relation-select.ts
├── dto/                                     # Data transfer objects
│   ├── find-contractor-permission.dto.ts
│   ├── manage-contractor-permission.dto.ts
│   └── upsert-contractor-permission.dto.ts
├── entities/                                # Database entities
│   └── contractor-permission.entity.ts
└── responses/                               # API response types
    ├── contractor-manage-permissions.success.response.ts
    └── manage-contractor-permission.success.response.ts
```

### Dependencies

**Core Repositories:**
- `CONTRACTOR_PERMISSIONS_REPOSITORY` - Main permission storage
- `CONTRACTOR_PERMISSION_PROFILES_REPOSITORY` - Profile management
- `USERS_REPOSITORY` - User management
- `CONTRACTORS_REPOSITORY` - Contractor organization data
- `JOB_TITLES_REPOSITORY` - Job title reference
- `TEAMS_REPOSITORY` - Team association

**Related Services:**
- `ContractorPermissionProfilesService` - Profile management
- `AttendancesService` - Attendance integration
- `ContractorsService` - Contractor data
- `ProfilesService` - User profile management

## Core Implementation

### Entity Design

**ContractorPermission Entity** (`contractor-permission.entity.ts:9`)
```typescript
@Entity()
export class ContractorPermission extends HongTongPermissionEntity {
  @ManyToOne(() => Team)
  team: Team;                                  // Associated team
  
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | string;                         // Permission holder
  
  @ManyToOne(() => Contractor, { onDelete: 'CASCADE' })
  @PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })
  contractor: Contractor | string;             // Associated contractor
  
  @ManyToOne(() => User)
  provider: User;                             // Permission grantor
}
```

**Key Features:**
- Composite primary key (userUUID + contractorUUID)
- Inherits from `HongTongPermissionEntity` (role, state, jobTitle)
- Cascade delete with User and Contractor entities
- Team and provider associations

### Service Operations

**ContractorPermissionsService** (`contractor-permissions.service.ts:75`)

#### Core CRUD Operations

1. **Permission Creation** (`contractor-permissions.service.ts:247`)
   - **Permission Limits**: Maximum 2 permissions per user-contractor pair
   - **Role Validation**: One non-VIEWER role + optional VIEWER role
   - **Relation Validation**: Validates user, contractor, provider, jobTitle, team
   - **Transaction Support**: Full QueryRunner integration

2. **Permission Queries** (`contractor-permissions.service.ts:324`)
   - Multiple query patterns for different use cases
   - Soft delete support with `withDeleted` parameter
   - Role-based filtering and pagination
   - Search capabilities by name and phone

3. **Upsert Operations** (`contractor-permissions.service.ts:484`)
   - **Dual Permission Handling**: Manages main permission and viewer permission
   - **Owner Transfer Logic**: Automatic role transfer when new owner assigned
   - **Attendance Integration**: Viewer role affects attendance aggregation
   - **Dynamic Role Updates**: Updates existing permissions or creates new ones

#### Advanced Features

**Permission Limits and Validation** (`contractor-permissions.service.ts:255`)
```typescript
// Maximum 2 permissions: 1 main role + 1 VIEWER (optional)
if (contractorPermissions.length === 2) {
  throw new BadRequestException('cannot have more than two contractor permission');
} else if (contractorPermissions.length === 1) {
  if (existing.role !== USER_TYPE.VIEWER && newRole !== USER_TYPE.VIEWER) {
    throw new BadRequestException(`already have ${existing.role} contractor permission`);
  }
}
```

**Owner Transfer Logic** (`contractor-permissions.service.ts:497`)
```typescript
if (params.role === USER_TYPE.OWNER && contractor.ownerUUID !== user.uuid) {
  // Demote current owner to CO_OWNER
  await queryRunner.manager.update(ContractorPermission, {
    user: contractor.ownerUUID,
    contractor,
    role: USER_TYPE.OWNER,
  }, { role: USER_TYPE.CO_OWNER });
  
  // Update contractor owner
  contractor.owner = user;
  await queryRunner.manager.save(Contractor, contractor);
}
```

### Controller Implementation

**ContractorPermissionsController** (`contractor-permissions.controller.ts:102`)

#### Permission Management API

**PATCH `/manage/{contractorUUID}`** (`contractor-permissions.controller.ts:182`)

**Role-Based Access Control:**
- **OWNER**: Can manage all roles
- **CO_OWNER**: Can manage MANAGER, COMMON_MEMBER, VIEWER
- **MANAGER**: Can manage COMMON_MEMBER, VIEWER

**Complex Business Logic:**
1. **Authority Validation**: Ensures requester has sufficient privileges
2. **Attendance Role Updates**: Updates all today's attendance records
3. **Count Adjustments**: Maintains attendance statistics consistency
4. **Profile Synchronization**: Updates user profiles across systems

#### Attendance Integration Logic

**Role Change Attendance Updates** (`contractor-permissions.controller.ts:314`)
```typescript
// Find today's contractor attendances
const contractorAttendanceList = await contractorAttendancesService.findTodayAttendances(
  new FindContractorUserTodayAttendanceDto({ contractor, userUUID: body.userUUID }),
  queryRunner
);

// Update contractor attendance roles
const updatedContractorAttendance = await Promise.all(
  contractorAttendanceList.map(attendance => 
    attendancesService.upsertRoleContractorAttendanceAndAttendanceInfo(
      findParams,
      new UpdateAttendanceRoleDefaultDto({ role: body.role }),
      queryRunner
    )
  )
);

// Update corresponding tong place attendance roles  
const updatedTongPlaceAttendance = await Promise.all(
  tongPlaceAttendanceList.map(attendance => 
    attendancesService.upsertRoleTongPlaceAttendanceAndAttendanceInfo(
      findParams,
      new UpdateTongPlaceAttendanceRoleDto({ contractorRole: body.role }),
      queryRunner
    )
  )
);
```

### Data Transfer Objects

#### Management DTO

**ManageContractorPermissionBodyDto** (`manage-contractor-permission.dto.ts:24`)
```typescript
export class ManageContractorPermissionBodyDto {
  userUUID: string;                           // Target user
  teamUUID?: string;                          // Team assignment
  jobTitleUUID?: string;                      // Job title assignment
  userName?: string;                          // Display name update
  role?: TRole;                               // Role assignment
  isIncludeAttendanceAggregation?: boolean;   // Viewer role toggle
  permissionState?: PermissionStateType;     // Permission status
  phone?: CreateAccountDto;                   // Contact information
}
```

#### Query DTOs

- `FindContractorPermissionDto` - Basic permission queries
- `UpsertContractorPermissionDto` - Update/insert operations
- `SearchContractorPermissionListDto` - Search with pagination

### Permission States and Roles

#### Permission States
- `REQUESTED` - Awaiting approval
- `ALLOWED` - Active permission
- `DISALLOWED` - Rejected permission
- `SUSPENDED` - Temporarily disabled

#### Role Hierarchy
- `OWNER` - Full administrative control
- `CO_OWNER` - Shared administrative rights
- `MANAGER` - Team management capabilities
- `COMMON_MEMBER` - Standard worker access
- `VIEWER` - Read-only access (affects attendance aggregation)

### Business Logic

#### Dual Role System

The system supports a unique dual role approach:
1. **Primary Role**: OWNER, CO_OWNER, MANAGER, or COMMON_MEMBER
2. **Secondary Role**: Optional VIEWER role for attendance aggregation control

#### Attendance Aggregation Control

**VIEWER Role Mechanics** (`contractor-permissions.service.ts:517`)
```typescript
if (params.isIncludeAttendanceAggregation !== undefined) {
  if (!params.isIncludeAttendanceAggregation) {
    // Exclude from attendance aggregation - create VIEWER role
    const createViewerParam = new CreateContractorPermissionDto({
      state: PERMISSION_STATE.ALLOWED,
      role: USER_TYPE.VIEWER,
      // ... other params
    });
    if (!contractorViewerPermission) {
      await this.createContractorPermission(createViewerParam, queryRunner);
    }
  } else {
    // Include in attendance aggregation - remove VIEWER role
    if (contractorViewerPermission) {
      await queryRunner.manager.remove(ContractorPermission, contractorViewerPermission);
    }
  }
}
```

#### Owner Transfer Logic

When a new OWNER is assigned:
1. Current OWNER is automatically demoted to CO_OWNER
2. Contractor entity's owner reference is updated
3. All related permissions maintain consistency

#### Search and Filtering

**Multi-Source Search** (`contractor-permissions.service.ts:705`)
```typescript
// Search contractor permission profiles for name/phone matches
const contractorPermissionProfiles = await contractorPermissionProfilesRepository.find({
  where: [
    { contractorUUID: params.contractorUUID, name: Like(`%${params.keyword}%`) },
    { contractorUUID: params.contractorUUID, phone: Like(`%${params.keyword}%`) }
  ]
});

// Use profile matches to filter permissions
const permissions = await contractorPermissionsRepository.findAndCount({
  where: {
    contractor: Equal(params.contractorUUID),
    role: In(params.roles),
    user: In(profiles.map(p => p.userUUID))
  }
});
```

## Integration Points

### With Attendance System
- **Real-time Role Updates**: Role changes immediately update all today's attendance records
- **Aggregation Control**: VIEWER role determines inclusion in attendance statistics
- **Count Maintenance**: Attendance count adjustments when roles change between administrator and member levels

### With Profile System
- **Profile Synchronization**: Permission changes can update user profiles
- **Contact Information**: Phone number updates propagate to profiles
- **Name Management**: Display name changes affect both permission profiles and user profiles

### With Team System
- **Team Assignment**: Permissions can be associated with specific teams
- **Job Title Integration**: Supports job title assignments within contractor context
- **Hierarchical Access**: Team-based permission inheritance

### With Announcement System
- **Role-Based Targeting**: Announcements can target specific permission roles
- **Batch Operations**: Support for finding permissions by user UUID lists for notifications

## Technical Specifications

### Database Schema
```sql
-- Table: contractor_permission
CREATE TABLE contractor_permission (
  uuid UUID DEFAULT gen_random_uuid(),
  userUUID UUID NOT NULL REFERENCES user(uuid) ON DELETE CASCADE,
  contractorUUID UUID NOT NULL REFERENCES contractor(uuid) ON DELETE CASCADE,
  providerUUID UUID REFERENCES user(uuid),
  teamUUID UUID REFERENCES team(uuid),
  jobTitleUUID UUID REFERENCES job_title(uuid),
  role USER_TYPE NOT NULL,
  state PERMISSION_STATE NOT NULL DEFAULT 'REQUESTED',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  PRIMARY KEY (userUUID, contractorUUID)
);
```

### Performance Considerations
- **Composite Primary Key**: Optimizes user-contractor permission queries
- **Role Indexing**: Efficient role-based filtering
- **Pagination Support**: Large contractor member list handling
- **Batch Operations**: Parallel processing for attendance updates

### Transaction Management
- **Atomic Operations**: Permission and profile updates in single transaction
- **Cross-Service Coordination**: Integrates with attendance, profile, and team services
- **Rollback Support**: Complex multi-step operations with error recovery

## API Usage Patterns

### Permission Management

1. **Update User Role**:
```typescript
PATCH /v1/contractor-permissions/manage/{contractorUUID}
{
  "userUUID": "user-uuid",
  "role": "MANAGER",
  "permissionState": "ALLOWED"
}
```

2. **Toggle Attendance Aggregation**:
```typescript
PATCH /v1/contractor-permissions/manage/{contractorUUID}
{
  "userUUID": "user-uuid", 
  "isIncludeAttendanceAggregation": false  // Creates VIEWER role
}
```

3. **Update Contact Information**:
```typescript
PATCH /v1/contractor-permissions/manage/{contractorUUID}
{
  "userUUID": "user-uuid",
  "userName": "New Name",
  "phone": { "countryCode": "82", "number": "1012345678" }
}
```

## Security Considerations

### Access Control
- **Role Hierarchy Enforcement**: Strict role-based access control
- **Authority Validation**: Prevents privilege escalation
- **Owner Protection**: Special handling for owner role transfers
- **Cascade Delete**: Automatic cleanup on user/contractor deletion

### Data Integrity
- **Permission Limits**: Enforced maximum of 2 permissions per user-contractor
- **Role Consistency**: Maintains consistency across attendance and profile systems
- **Transaction Atomicity**: Complex operations handled in single transactions

## Error Handling

### Validation Errors
- Permission limit exceeded (max 2 per user-contractor)
- Insufficient authority for role management
- Invalid role combinations
- Missing required entities (user, contractor, etc.)

### Business Logic Errors
- Authority beyond requester's permissions
- Invalid owner transfer scenarios
- Attendance update failures
- Profile synchronization issues

## Reconstruction Guidelines

### Adding New Roles
1. Extend USER_TYPE enum
2. Update role hierarchy validation logic
3. Add role-specific business rules
4. Update attendance aggregation logic

### Extending Permission Features
1. Add new fields to entity and DTOs
2. Update validation logic
3. Extend search capabilities
4. Add corresponding API endpoints

### Performance Optimization
1. Add database indexes for common query patterns
2. Implement caching for frequently accessed permissions
3. Optimize batch operations for large contractor teams
4. Consider read replicas for search operations

### Integration Enhancements
1. Add webhook support for permission changes
2. Implement audit logging for permission modifications
3. Add support for bulk permission operations
4. Enhance real-time notification capabilities

## Testing Strategy

The module includes comprehensive test coverage:
- **Controller Tests**: API endpoint validation and integration
- **Service Tests**: Business logic and edge cases
- **Integration Tests**: Cross-service operation validation
- **Performance Tests**: Large dataset operation validation

---

**Priority Level:** P1 (Core Business Functionality)  
**Domain:** Access Control & Authorization
**Last Updated:** Based on codebase analysis
**Related Modules:** permissions, contractor-permission-profiles, contractors, attendances, profiles, teams