# Permissions Module Documentation

## Overview

The Permissions module serves as the central orchestrator for managing access control across all organizational entities in the HongTong system. It provides a unified service layer that coordinates permissions and permission profiles for construction sites (TongPlace), contractors, partner companies, and teams, ensuring consistent access control throughout the platform.

## Architecture

### Module Structure
```
permissions/
├── permissions.service.ts                    # Central orchestration service
├── permissions.spec.ts                       # Service unit tests
├── permissions-synchronization.spec.ts       # Synchronization tests
├── constants/                               # System constants
│   └── get-all-merged-permissions.ts
├── dto/                                     # Data transfer objects (12 files)
│   ├── create-permission.dto.ts             # Permission creation DTOs
│   ├── create-permission-profile.dto.ts     # Profile creation DTOs
│   ├── find-permission.dto.ts               # Query DTOs
│   ├── find-permission-profile.dto.ts       # Profile query DTOs
│   ├── find-my-permission.dto.ts            # User-specific queries
│   ├── find-permission-with-announcement.dto.ts
│   ├── update-permission.dto.ts             # Update operations
│   ├── update-permission-profile.dto.ts     # Profile updates
│   ├── update-permission-role.dto.ts        # Role changes
│   ├── synchronization-all-profile.dto.ts   # Profile sync operations
│   ├── getPermissionByKeywordQuery.dto.ts   # Search operations
│   └── getPermissionProfileByKeywordQuery.dto.ts
└── enum/                                   # Type definitions
    └── search-user-type.ts
```

### Dependencies

**Core Permission Services:**
- `ContractorPermissionsService` - Individual contractor permissions
- `ContractorPermissionProfilesService` - Contractor profiles
- `PartnerCompanyPermissionsService` - Partner company permissions  
- `PartnerCompanyPermissionProfilesService` - Partner company profiles
- `TongPlacePermissionsService` - Construction site permissions
- `TongPlacePermissionProfilesService` - Site profiles
- `TeamPermissionsService` - Team permissions
- `TeamPermissionProfilesService` - Team profiles

**Supporting Services:**
- `AgreementsService` - Document agreements
- `ProfilesService` - User profile management

## Core Implementation

### Central Orchestration Service

**PermissionsService** (`permissions.service.ts:95`)

The service acts as a facade pattern implementation, coordinating operations across multiple permission types while maintaining consistency and providing transaction support.

#### Dual Entity Management Pattern

Each permission operation manages two related entities:
1. **Permission Entity** - Access rights and roles
2. **Permission Profile Entity** - User profile information within context

```typescript
async contractorPermissionAndPermissionProfile(
  permissionParams: CreateContractorPermissionDto,
  permissionProfileParams: CreateContractorPermissionProfileDto,
  queryRunner?: QueryRunner,
): Promise<{
  contractorPermission: ContractorPermission;
  contractorPermissionProfile: ContractorPermissionProfile;
}>
```

### Permission Lifecycle Management

#### 1. Creation Flow (`permissions.service.ts:107`)
```
Input DTOs → Existence Check → Recovery/Update → Entity Creation → Profile Sync
```

- **Recovery Logic**: Soft-deleted permissions are recovered and updated
- **State Synchronization**: Permission and profile states are kept in sync
- **Transaction Support**: All operations use QueryRunner for consistency

#### 2. Update Operations (`permissions.service.ts:694`)
- Atomic updates of permission and profile entities
- Role and state propagation
- Cascade updates across related entities

#### 3. Synchronization Operations (`permissions.service.ts:1317`)
- Profile data synchronization across organization boundaries
- User profile propagation to permission profiles
- Attendance-triggered synchronization

### Multi-Organization Support

The service supports four organizational contexts:

1. **Contractor Permissions** - Individual worker access
2. **Partner Company Permissions** - Subcontractor organization access  
3. **TongPlace Permissions** - Construction site access
4. **Team Permissions** - Work group access

Each organization type has identical operation patterns:
- Create/Update/Upsert operations
- Permission and profile management
- Query and search capabilities
- Removal and recovery functions

### Data Transfer Objects

#### Permission Creation DTOs

**Base CreatePermissionDto** (`create-permission.dto.ts:9`)
```typescript
export class CreatePermissionDto {
  state?: PERMISSION_STATE;     // Permission status
  role: TRole;                  // User role in organization
  userUUID: string;             // Target user
  providerUUID?: string;        // Permission provider
  jobTitleUUID?: string;        // Associated job title
  teamUUID?: string;            // Associated team
}
```

**Specialized DTOs:**
- `CreateContractorPermissionDto` - Adds `contractorUUID`
- `CreatePartnerCompanyPermissionDto` - Adds `partnerCompanyUUID`  
- `CreateTongPlacePermissionDto` - Adds `tongPlaceUUID`
- `CreateTeamPermissionDto` - Uses base with required `teamUUID`

#### Query DTOs

**Hierarchical Query Structure** (`find-permission.dto.ts:23`)
```typescript
// Base query parameters
FindPermissionDto {
  userUUID: string;
  role?: TRole;
  state?: PERMISSION_STATE;
}

// Organization-specific queries
FindContractorPermissionDto extends FindPermissionDto
FindPartnerCompanyPermissionDto extends FindPermissionDto
FindTongPlacePermissionDto extends FindPermissionDto
FindTeamPermissionDto extends FindPermissionDto
```

### Advanced Querying Capabilities

#### 1. Merged Permission Queries (`permissions.service.ts:1170`)
Complex SQL query that unifies permissions across all organization types:
```sql
SELECT mergedPermissions.*, tong_place.name as tongPlaceName 
FROM (
  SELECT permissions.type, permissions.uuid, permissions.role, ...
  FROM (
    SELECT 'TongPlacePermission' AS type, uuid, userUUID, role, tongPlaceUUID AS resourceUUID, state 
    FROM tong_place_permission WHERE userUUID = ?
    UNION ALL
    SELECT 'PartnerCompanyPermission' AS type, ...
    UNION ALL  
    SELECT 'ContractorPermission' AS type, ...
  ) AS permissions
  LEFT JOIN permissionProfiles ON ...
) mergedPermissions LEFT OUTER JOIN tong_place ON ...
```

#### 2. Announcement-Based Queries (`permissions.service.ts:882`)
- Find permissions by user UUID list for announcements
- Support for batch notification targeting
- Cross-organizational permission resolution

#### 3. Attendance-Triggered Operations (`permissions.service.ts:1097`)
- Automatic permission removal on first attendance
- Attendance info integration
- Construction site access lifecycle management

### Permission States and Roles

#### Permission States (PERMISSION_STATE)
- `REQUESTED` - Permission requested but not approved
- `APPROVED` - Permission granted and active
- `REJECTED` - Permission request denied
- `SUSPENDED` - Permission temporarily disabled

#### User Roles (USER_TYPE)
- `OWNER` - Full administrative access
- `CO_OWNER` - Shared administrative access
- `MANAGER` - Management-level access
- `VIEWER` - Read-only access
- `COMMON_MEMBER` - Standard user access

### Profile Synchronization System

#### Attendance-Based Synchronization (`permissions.service.ts:1317`)
```typescript
async synchronizeProfilesByScopeForTodayAttendance(
  paramDto: SynchronizationAllProfileDto,
  todayTongPlaceAttendance: TongPlaceAttendance,
  agreementsService: AgreementsService,
  profilesService: ProfilesService,
  queryRunner?: QueryRunner,
)
```

**Synchronization Process:**
1. Validate attendance context
2. Retrieve user profile data
3. Identify synchronization targets
4. Update TongPlace and organization profiles
5. Maintain audit trail through agreements

**Profile Fields Synchronized:**
- Personal information (name, address, nationality)
- Emergency contact details
- Health information (blood pressure, diseases)
- Lifestyle factors (smoking, drinking)
- Career and industry information

## Business Logic

### Permission Lifecycle

#### 1. Request Flow
```
User → Role Assignment → Permission Creation → Profile Setup → Approval Process
```

#### 2. Approval Flow  
```
Request → Validation → State Update → Profile Sync → Notification
```

#### 3. Access Control Flow
```
Request → Permission Check → Role Validation → Resource Access → Audit Log
```

### Cross-Organization Access

The system handles complex scenarios where users have permissions across multiple organizations:

1. **Multi-Site Workers**: Contractors working on multiple construction sites
2. **Partner Company Representatives**: Users representing companies across sites
3. **Administrative Users**: Management with cross-organizational access

### Attendance Integration

#### First Attendance Processing (`permissions.service.ts:1097`)
- Automatic permission cleanup on first site visit
- Prevention of permission accumulation
- Audit trail maintenance

#### Organization Type Detection (`permissions.service.ts:1522`)
```typescript
private parseAttendanceCompanyUUIDFromTongPlaceAttendance(
  todayTongPlaceAttendance: TongPlaceAttendance,
) {
  switch (todayTongPlaceAttendance.affiliatedCompanyType) {
    case ATTENDANCE_COMPANY_TYPE.CONTRACTOR:
      return todayTongPlaceAttendance.contractorUUID;
    case ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY:
      return todayTongPlaceAttendance.partnerCompanyUUID;
    case ATTENDANCE_COMPANY_TYPE.TONG_PLACE:
      return getTongPlaceUUIDFromHongTongAttendanceEntity(todayTongPlaceAttendance);
  }
}
```

## Integration Points

### With Authentication System
- **JWT Integration**: Permission validation in request lifecycle
- **Role Guards**: Dynamic permission checking in controllers
- **Context Validation**: User context verification

### With Attendance System
- **First Attendance**: Permission lifecycle triggers
- **Daily Sync**: Profile synchronization on attendance
- **Organization Mapping**: Attendance context to permission context

### With Document System
- **Agreement Linking**: Permissions tied to signed agreements
- **Document Access**: Permission-based document visibility
- **Audit Trail**: Permission changes tracked in documents

### With Notification System
- **Announcement Targeting**: Permission-based user selection
- **State Change Notifications**: Permission approval/rejection alerts
- **Cross-Organization Messaging**: Multi-site communication

## Technical Specifications

### Transaction Management
- Full QueryRunner support across all operations
- Atomic permission and profile updates
- Cross-service transaction coordination
- Rollback capability for complex operations

### Performance Considerations
- **Batch Operations**: Multiple permission queries in single transaction
- **Caching Strategy**: Permission validation results cached
- **Index Strategy**: Optimized for user and organization queries
- **Query Optimization**: Merged queries reduce database calls

### Error Handling
- **Validation Errors**: Comprehensive DTO validation
- **Business Logic Errors**: Permission state validation
- **Consistency Errors**: Cross-entity synchronization validation
- **Recovery Logic**: Soft delete recovery mechanisms

## Security Considerations

### Access Control
- **Principle of Least Privilege**: Minimal required permissions
- **Role Hierarchy**: Structured permission inheritance
- **Context Isolation**: Organization-scoped permissions
- **Audit Logging**: All permission changes tracked

### Data Protection
- **Personal Information**: Profile data protection
- **Permission Isolation**: Cross-organization permission boundaries
- **State Validation**: Permission state change authorization
- **Recovery Controls**: Soft delete recovery authorization

## API Usage Patterns

### Common Operations

1. **Create User Permission**:
```typescript
await permissionsService.contractorPermissionAndPermissionProfile(
  permissionParams,
  profileParams,
  queryRunner
);
```

2. **Find User Permissions**:
```typescript
await permissionsService.getAllMergedPermissionsWithProfiles(
  userUUID,
  queryRunner
);
```

3. **Update Permission Role**:
```typescript
await permissionsService.updatePermissionRoleAndStateByAdmin(
  updateParams,
  queryRunner
);
```

4. **Synchronize Profiles**:
```typescript
await permissionsService.synchronizeProfilesByScopeForTodayAttendance(
  syncParams,
  attendanceInfo,
  agreementsService,
  profilesService,
  queryRunner
);
```

## Reconstruction Guidelines

### Adding New Organization Types
1. Create new permission and profile entities
2. Implement corresponding service layer
3. Add organization-specific DTOs
4. Update orchestration service methods
5. Add merged query support

### Permission State Extensions
1. Extend PERMISSION_STATE enum
2. Update validation rules
3. Add state transition logic
4. Update audit mechanisms

### Role System Enhancements
1. Extend USER_TYPE enum
2. Update role hierarchy validation
3. Add role-specific business logic
4. Update authorization rules

### Performance Optimization
1. Implement permission caching layer
2. Add database indexes for common queries
3. Optimize merged permission queries
4. Implement batch operation patterns

## Testing Strategy

The module includes comprehensive test coverage:
- **Unit Tests** (`permissions.spec.ts`): Core service logic
- **Synchronization Tests** (`permissions-synchronization.spec.ts`): Profile sync logic
- **Integration Tests**: Cross-service operation validation
- **Performance Tests**: Query optimization validation

---

**Priority Level:** P1 (Core Business Functionality)
**Domain:** Access Control & Authorization
**Last Updated:** Based on codebase analysis
**Related Modules:** contractor-permissions, partner-company-permissions, tong-place-permissions, team-permissions, attendances, profiles