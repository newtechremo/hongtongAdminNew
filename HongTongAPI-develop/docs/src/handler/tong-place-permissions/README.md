# TongPlace Permissions Module Documentation

## Component Overview

The **TongPlace Permissions** module is a P1 (core business functionality) component that manages workspace-level permissions within the HongTong construction site management system. This module handles role-based access control for individual users at specific construction sites (TongPlaces), enabling granular permission management for workspace operations.

**Module Location:** `./src/handler/tong-place-permissions/`  
**Priority:** P1 - Core Business Functionality  
**Domain:** Permission Management

## Purpose and Scope

### Primary Purpose
- Manage user permissions at the TongPlace (construction site) level
- Handle role assignment and permission state management for TongPlace access
- Provide comprehensive user permission lifecycle management within workspaces
- Enable hierarchical permission control with role-based restrictions

### Business Context
In the construction industry, different users need different levels of access to specific construction sites. This module ensures:
- Site owners can control who has access to their construction sites
- Different roles (OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER) have appropriate permissions
- Permission states are properly managed (REQUESTED, ALLOWED, DISALLOWED)
- Team and job title assignments are maintained at the site level

## Technical Architecture

### Module Structure
```
tong-place-permissions/
├── tong-place-permissions.module.ts           # NestJS module definition
├── tong-place-permissions.controller.ts       # REST API endpoints  
├── tong-place-permissions.service.ts          # Business logic implementation
├── tong-place-permissions.provider.ts         # Database repository provider
├── constants/                                 # Selection constants and configurations
│   ├── tong-place-permission.default-select.ts
│   └── tong-place-permission.relation-select.ts
├── dto/                                       # Data transfer objects
│   ├── find-tong-place-permission.dto.ts
│   ├── manage-tong-place-permission.dto.ts
│   └── upsert-tong-place-permission.dto.ts
├── entities/                                  # TypeORM entity definitions
│   └── tong-place-permission.entity.ts
├── responses/                                 # API response type definitions
│   ├── manage-tong-place-permission.success.response.ts
│   ├── tong-place-manage-permissions.success.response.ts
│   ├── tong-place-permission.success.response.ts
│   └── union-tong-place-permissions.success.response.ts
└── test files                                 # Unit and integration tests
    ├── tong-place-permissions.controller.spec.ts
    └── tong-place-permissions.service.spec.ts
```

### Entity Design

#### TongPlacePermission Entity
**Base Class:** `HongTongPermissionEntity` (extends `RemoBaseWIthOutPKParanoidEntity`)

**Composite Primary Key Structure:**
- `userUUID` (string) - References User entity
- `tongPlaceUUID` (string) - References TongPlace entity  
- `role` (TRole) - User role type

**Key Fields:**
- `state: PERMISSION_STATE` - Permission status (REQUESTED, ALLOWED, DISALLOWED)
- `role: TRole` - User role (OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER)

**Relationships:**
- `user: User` - The user receiving the permission (CASCADE delete)
- `tongPlace: TongPlace` - The construction site (CASCADE delete)
- `provider: User` - The user who granted the permission
- `jobTitle: JobTitle` - Optional job title assignment
- `team: Team` - Optional team assignment

**Inherited from HongTongPermissionEntity:**
- Audit fields (createdAt, updatedAt, deletedAt)
- Soft delete capability
- Standard permission state management

## Core Implementation Details

### Service Layer (`TongPlacePermissionsService`)

#### Key Business Rules

1. **Permission Limit Rule**
   - Users can have maximum 2 permissions per TongPlace
   - One must be VIEWER if user has non-VIEWER role
   - Prevents permission proliferation

```typescript
if (tongPlacePermissions.length === 2) {
  throw new BadRequestException({
    message: `cannot have more than two tong place permission.`,
  });
}
```

2. **Role Hierarchy Management**
   - OWNER role is unique per TongPlace
   - When new OWNER is assigned, previous OWNER becomes CO_OWNER
   - Maintains single ownership principle

```typescript
if (params.role === USER_TYPE.OWNER && tongPlace.ownerUUID !== user.uuid) {
  await queryRunner.manager.update(
    TongPlacePermission,
    {
      user: Equal(tongPlace.ownerUUID),
      tongPlace: Equal(tongPlace.uuid),
      role: USER_TYPE.OWNER,
    },
    { role: USER_TYPE.CO_OWNER },
  );
  tongPlace.owner = user;
  await queryRunner.manager.save(TongPlace, tongPlace);
}
```

3. **Attendance Aggregation Control**
   - `isIncludeAttendanceAggregation` controls VIEWER role creation
   - false = creates VIEWER role (excluded from attendance stats)
   - true = removes VIEWER role (included in attendance stats)

#### Major Service Methods

**Permission Creation:**
- `createTongPlacePermission()` - Creates new permission with validation
- `upsertTongPlacePermission()` - Creates or updates permission atomically

**Permission Querying:**
- `findOneTongPlacePermission()` - Find specific permission
- `findTongPlacePermissionList()` - Paginated permission lists
- `searchTongPlacePermissionList()` - Search with keyword matching
- `accessibleTongPlace()` - Get user's accessible workspaces

**Permission Management:**
- `updateTongPlacePermission()` - Update existing permission
- `removeTongPlacePermissionByAttendanceInfo()` - Cleanup on attendance removal

### Controller Layer (`TongPlacePermissionsController`)

#### API Endpoints

**PATCH `/v1/tong-place-permissions/manage/:tongPlaceUUID`**
- **Purpose:** Comprehensive permission management endpoint
- **Authentication:** JWT required
- **Authorization:** Multi-level role checking

**Authorization Logic:**
1. **Primary Authorization:** TongPlace-level roles (OWNER, CO_OWNER, MANAGER)
2. **Secondary Authorization:** Related Contractor permissions  
3. **Tertiary Authorization:** Related PartnerCompany permissions

```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
    TongPlace: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 1,
    },
  }),
])
```

#### Complex Authorization Rules

The controller implements sophisticated authorization logic:

1. **Multi-Entity Permission Check:**
   - Checks requester's permissions on related Contractor
   - Checks requester's permissions on related PartnerCompanies
   - Checks requester's direct TongPlace permissions

2. **Authority Validation:**
   - Uses `isBeyondAuthority()` to prevent privilege escalation
   - Uses `isManageAllowedRole()` to validate role assignment rights
   - Uses `isNotAllowedOwnerRestrictCondition()` to prevent multiple owners

3. **Token Regeneration:**
   - Uses `TokenInterceptor` to regenerate JWT tokens after permission changes
   - Ensures immediate permission updates in user sessions

#### Request/Response Flow

**Request Body (`ManageTongPlacePermissionBodyDto`):**
```typescript
{
  userUUID: string;                    // Target user
  teamUUID?: string;                   // Optional team assignment
  jobTitleUUID?: string;               // Optional job title
  userName?: string;                   // Optional name update
  role?: TRole;                        // Optional role assignment
  isIncludeAttendanceAggregation?: boolean; // Attendance inclusion
  permissionState?: PermissionStateType;    // Permission status
  phone?: CreateAccountDto;            // Optional phone update
}
```

**Response (`TongPlaceManagePermissionsSuccessResponse`):**
```typescript
{
  profile?: ProfileDefaultSuccessResponse;           // Updated user profile
  tongPlacePermission: TongPlacePermissionManageDefaultSuccessResponse;
  tongPlacePermissionProfile: TongPlacePermissionProfileDefaultSuccessResponse;
  isIncludeAttendanceAggregation?: boolean;
  accessToken: string;                              // New JWT token
  refreshToken: string;                             // New refresh token
}
```

## Dependencies

### Internal Dependencies
**Core Infrastructure:**
- `RemoLoggerModule` - Structured logging system
- `DatabaseModule` - MySQL/TypeORM integration
- `TokenInterceptor` - JWT token management

**Related Business Modules:**
- `UsersService` - User management
- `TongPlacesService` - Workspace management  
- `TongPlacePermissionProfilesService` - Permission profile management
- `ProfilesService` - User profile management
- `ContractorsService` - Contractor entity access
- `PartnerCompaniesService` - Partner company access

**Guard Services:**
- `JWTUserGuard` - JWT authentication
- `HealthStatusCheckGuard` - System health verification
- `EmergencySirenGuard` - Emergency state checking

### External Dependencies
**Framework:**
- `@nestjs/common` - Core NestJS functionality
- `@nestjs/swagger` - API documentation
- `typeorm` - Database ORM
- `class-validator` - DTO validation
- `lodash` - Utility functions (intersection)

## Business Logic and Rules

### Role Management Rules

1. **Role Hierarchy:**
   ```
   OWNER (1 per TongPlace)
     ↓
   CO_OWNER (multiple allowed)
     ↓  
   MANAGER (multiple allowed)
     ↓
   COMMON_MEMBER (multiple allowed)
     ↓
   VIEWER (attendance aggregation exclusion)
   ```

2. **Permission States:**
   - `REQUESTED` - Initial state, awaiting approval
   - `ALLOWED` - Active permission  
   - `DISALLOWED` - Explicitly denied permission

3. **Permission Limits:**
   - Maximum 2 permissions per user per TongPlace
   - If user has non-VIEWER role + VIEWER role combination allowed
   - Prevents permission inflation

### Business Scenarios

**Scenario 1: New User Access Request**
1. User requests access to TongPlace
2. Permission created with REQUESTED state
3. TongPlace manager reviews and approves/denies
4. State updated to ALLOWED/DISALLOWED

**Scenario 2: Role Elevation**
1. Manager promotes user to CO_OWNER role
2. System validates requester has authority to grant CO_OWNER
3. Role updated, JWT tokens regenerated
4. User gains elevated permissions immediately

**Scenario 3: Attendance Aggregation Management**
1. Manager excludes user from attendance statistics
2. `isIncludeAttendanceAggregation: false` sent
3. System creates VIEWER role for user
4. User excluded from attendance counts but retains access

## Integration Points

### With Permission Profile System
- Synchronizes with `TongPlacePermissionProfilesService`
- Updates profile information alongside permission changes
- Maintains data consistency across permission and profile entities

### With Authentication System
- Integrates with JWT token generation
- Updates user permissions in real-time via `TokenInterceptor`
- Ensures immediate permission enforcement

### With Attendance System
- Controls attendance aggregation through VIEWER role mechanism
- Integrates with attendance counting and reporting systems
- Manages attendance approval workflows

### With Team Management
- Assigns users to teams within TongPlace context
- Validates team membership for permission assignments
- Maintains team-based access control

## Technical Specifications

### Database Schema
**Table:** `tong_place_permission`

**Indexes:**
- Primary: (userUUID, tongPlaceUUID, role)
- Foreign Key: userUUID → users.uuid (CASCADE)
- Foreign Key: tongPlaceUUID → tong_places.uuid (CASCADE)
- Foreign Key: providerUUID → users.uuid
- Foreign Key: jobTitleUUID → job_titles.uuid
- Foreign Key: teamUUID → teams.uuid

### Query Optimization
**Select Strategies:**
- `TongPlacePermissionDefaultSelect` - Basic field selection
- `TongPlacePermissionWithPKSelect` - Includes primary key relationships
- `TongPlacePermissionFindTongPlacePermissionListSelect` - Optimized for list views
- `TongPlacePermissionRoleCheckSelect` - Minimal fields for authorization

### Transaction Management
- All permission modifications use database transactions
- Atomic operations ensure data consistency
- Rollback capability on operation failures
- Integration with `executeQueryWithTransaction` utility

## API Documentation

### Swagger Integration
The module provides comprehensive Swagger documentation including:

**Operation Descriptions:**
- Detailed role hierarchy tables using `generateGFMTable()`
- Permission state explanations with enum mappings
- Authorization requirements for each role level

**Request/Response Examples:**
- Complete DTO schemas with validation rules
- Response type definitions with relationship data
- Error response specifications for all failure scenarios

**Security Documentation:**
- Bearer token requirements
- Role-based access restrictions
- Authority validation explanations

## Error Handling

### Standard Error Responses
**400 Bad Request:**
- Invalid permission combinations
- Permission limit violations
- Invalid role assignments

**401 Unauthorized:**
- Missing or invalid JWT tokens
- Expired authentication

**403 Forbidden:**
- Insufficient permissions for operation
- Authority boundary violations
- Owner restriction violations

**404 Not Found:**
- Target user not found
- TongPlace not found
- Related entities missing (JobTitle, Team)

### Error Message Structure
```typescript
{
  message: string;    // Human-readable error description
  type?: string;      // Optional error classification
}
```

## Reconstruction Guidelines

### Implementation Dependencies
1. **Required Base Classes:**
   - Implement `HongTongPermissionEntity` base class
   - Set up `RemoBaseWIthOutPKParanoidEntity` inheritance
   - Configure composite primary key handling

2. **Service Dependencies:**
   - Implement all related service dependencies (Users, TongPlaces, etc.)
   - Set up proper dependency injection with constants
   - Configure transaction management utilities

3. **Authentication System:**
   - Implement JWT guard system
   - Set up role-based authorization guards
   - Configure token interceptor for permission updates

### Database Configuration
1. **Entity Relationships:**
   - Set up CASCADE delete relationships
   - Configure composite primary key constraints
   - Implement soft delete functionality

2. **Index Strategy:**
   - Create indexes on frequently queried fields
   - Optimize for permission checking queries
   - Consider compound indexes for complex queries

### Security Considerations
1. **Authorization Validation:**
   - Implement authority checking utilities
   - Set up role hierarchy validation
   - Configure privilege escalation prevention

2. **Data Protection:**
   - Implement field-level security
   - Set up audit trail functionality
   - Configure sensitive data handling

## Performance Considerations

### Query Optimization
- Use selective field loading for large datasets
- Implement pagination for permission lists
- Cache frequently accessed permission data

### Transaction Efficiency
- Minimize transaction scope
- Use batch operations where possible
- Implement proper connection pooling

### Memory Management
- Avoid loading unnecessary relationship data
- Use lazy loading for large collections
- Implement proper resource cleanup

## Monitoring and Observability

### Logging Strategy
- Structured logging with `RemoLogger`
- Permission change audit logs
- Error tracking and alerting

### Metrics Tracking
- Permission grant/revoke rates
- Role assignment distributions
- Error rate monitoring

### Health Checks
- Database connectivity validation
- Service dependency health
- Permission consistency checks

---

**Note:** This documentation represents the comprehensive analysis of the TongPlace Permissions module as a P1 core business functionality component. The implementation demonstrates sophisticated permission management with multi-entity authorization, role hierarchy enforcement, and real-time token management capabilities essential for construction site access control.