# DOMAIN D35: Permission Management System

## Domain Overview

**Domain ID:** D35  
**Domain Name:** Permission Management System  
**File Count**: 4 files assigned to D35 domain
**Category:** Core  
**Description:** Central permission orchestration system managing access control across all organizational entities

## Component Systems Analysis

### Core Architecture Components

#### 1. Central Orchestration Service (`permissions.service.ts`)
- **Role**: Central facade for permission management across all organizational entities
- **Pattern**: Orchestrator pattern coordinating multiple permission domains
- **Scope**: Manages permissions for TongPlace, Contractor, Partner Company, and Team entities
- **Key Features**:
  - Dual entity management (Permission + Permission Profile)
  - Transaction-based operations with QueryRunner support
  - Cross-organizational permission synchronization
  - Attendance-triggered permission lifecycle management

#### 2. Permission Type System (`constants/`)
- **Role**: Type definitions for merged permission operations
- **Pattern**: TypeScript type system for complex permission aggregation
- **Scope**: Unified permission-profile data structures
- **Key Features**:
  - Multi-domain permission type definitions
  - Profile integration with user information
  - Type-safe permission aggregation operations

#### 3. Data Transfer Objects (`dto/`)
- **Role**: Comprehensive API interface definitions for permission operations
- **Pattern**: Hierarchical DTO inheritance with domain-specific extensions
- **Scope**: 12 DTO files covering all permission CRUD operations
- **Key Features**:
  - Hierarchical structure with base DTOs and domain extensions
  - Advanced query capabilities (keyword search, pagination)
  - Profile synchronization DTOs
  - Multi-organizational permission management

#### 4. Search and Classification (`enum/`)
- **Role**: User type classification for permission filtering
- **Pattern**: Enum-based categorization system
- **Scope**: Search and filter operations
- **Key Features**:
  - Administrator vs Common Member classification
  - UI display control and API query parameters
  - Mapping between detailed roles and search categories

## Detailed File Index (Domain-Specific)

| ID | Path | Description | Domain | Source | Related |
|----|------|-------------|---------|---------|---------|
| 275 | docs/src/handler/permissions/README.md | Central permission orchestration service managing access control across all organizational entities | D35 | src/handler/permissions/* | 274, 276 |
| 276 | docs/src/handler/permissions/constants/README.md | Permission type definitions and constants for merged permission operations | D35 | src/handler/permissions/constants/* | 275, 277 |
| 277 | docs/src/handler/permissions/dto/README.md | Permission management DTOs with hierarchical structure and validation | D35 | src/handler/permissions/dto/* | 276, 278 |
| 278 | docs/src/handler/permissions/enum/README.md | Permission search enums for user type classification and filtering | D35 | src/handler/permissions/enum/* | 277, 279 |

## Technical Architecture

### Permission Orchestration Pattern

The domain implements a sophisticated orchestration pattern that manages four distinct permission contexts:

1. **TongPlace Permissions** - Construction site access control
2. **Contractor Permissions** - Individual worker access management
3. **Partner Company Permissions** - Subcontractor organization access
4. **Team Permissions** - Work group access control

### Dual Entity Management

Each permission operation manages two related entities:
- **Permission Entity** - Access rights and roles
- **Permission Profile Entity** - User profile information within context

This pattern ensures consistent state management between access control and user profile data.

### Cross-Organizational Access Control

The system handles complex scenarios including:
- Multi-site workers with permissions across construction sites
- Partner company representatives with cross-organizational access
- Administrative users with management privileges across entities

### Transaction-Based Operations

All permission operations support QueryRunner for:
- Atomic permission and profile updates
- Cross-service transaction coordination
- Rollback capability for complex operations
- Consistency across related entities

## Business Context

### Permission Lifecycle Management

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

### Permission States

- **REQUESTED** - Permission requested but not approved
- **APPROVED** - Permission granted and active
- **REJECTED** - Permission request denied
- **SUSPENDED** - Permission temporarily disabled

### User Role Hierarchy

- **OWNER** - Full administrative access
- **CO_OWNER** - Shared administrative access
- **MANAGER** - Management-level access
- **VIEWER** - Read-only access
- **COMMON_MEMBER** - Standard user access

### Attendance Integration

The system integrates with attendance management for:
- **First Attendance Processing** - Automatic permission cleanup on first site visit
- **Daily Synchronization** - Profile synchronization on attendance
- **Organization Context** - Attendance-to-permission context mapping

## Integration Points

### Core System Integrations

#### 1. Authentication System
- JWT-based permission validation
- Role guards for dynamic permission checking
- User context verification

#### 2. Attendance System
- Permission lifecycle triggers on first attendance
- Daily profile synchronization
- Organization type detection and mapping

#### 3. Document System
- Permission-based document access control
- Agreement linking with signed documents
- Audit trail for permission changes

#### 4. Notification System
- Permission-based announcement targeting
- State change notifications
- Cross-organizational messaging

### External Service Dependencies

- **ContractorPermissionsService** - Individual contractor permissions
- **PartnerCompanyPermissionsService** - Partner company permissions
- **TongPlacePermissionsService** - Construction site permissions
- **TeamPermissionsService** - Team permissions
- **AgreementsService** - Document agreements
- **ProfilesService** - User profile management

## Data Flow Architecture

### Permission Creation Flow
```
API Request → DTO Validation → Service Orchestration → Entity Creation → Profile Sync → Response
```

### Permission Query Flow
```
Search Request → Filter Application → Multi-Domain Query → Result Aggregation → Unified Response
```

### Profile Synchronization Flow
```
Attendance Event → Context Detection → Profile Updates → Cross-Organization Sync → Audit Trail
```

## Security Architecture

### Access Control Principles

1. **Principle of Least Privilege** - Minimal required permissions
2. **Role Hierarchy** - Structured permission inheritance
3. **Context Isolation** - Organization-scoped permissions
4. **Audit Logging** - All permission changes tracked

### Data Protection

- **Personal Information Protection** - Profile data security
- **Permission Isolation** - Cross-organizational boundaries
- **State Validation** - Permission state change authorization
- **Recovery Controls** - Soft delete recovery authorization

## Performance Considerations

### Query Optimization

- **Merged Queries** - Complex SQL queries unifying permissions across organization types
- **Batch Operations** - Multiple permission queries in single transactions
- **Index Strategy** - Optimized for user and organization queries
- **Caching Strategy** - Permission validation results cached

### Database Design

- **Composite Primary Keys** - Efficient multi-entity relationships
- **Soft Deletion** - Recovery mechanisms for permission management
- **Transaction Isolation** - Consistent state across related entities

## Development Guidelines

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

### API Usage Patterns

#### Common Operations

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

## Error Handling Strategy

### Validation Errors
- Comprehensive DTO validation with class-validator
- UUID format validation
- Enum value range checking
- String length restrictions

### Business Logic Errors
- Permission state validation
- Role hierarchy enforcement
- Cross-organizational access validation

### Consistency Errors
- Cross-entity synchronization validation
- Transaction rollback mechanisms
- State consistency checks

## Testing Strategy

### Test Coverage Areas

1. **Unit Tests** - Core service logic testing
2. **Synchronization Tests** - Profile sync logic validation
3. **Integration Tests** - Cross-service operation validation
4. **Performance Tests** - Query optimization validation

### Test Scenarios

- Permission creation and lifecycle management
- Cross-organizational permission synchronization
- Attendance-triggered permission operations
- Role-based access control validation

## Monitoring and Maintenance

### Key Metrics

- Permission request processing time
- Cross-organizational synchronization success rate
- Permission state transition accuracy
- Profile synchronization completion rate

### Maintenance Tasks

- Regular permission audit reviews
- Profile synchronization monitoring
- Performance optimization reviews
- Security access pattern analysis

## Future Enhancements

### Scalability Improvements

1. Implement permission caching layer
2. Add database indexes for common queries
3. Optimize merged permission queries
4. Implement batch operation patterns

### Feature Extensions

1. Advanced role hierarchy management
2. Dynamic permission template system
3. Automated permission lifecycle management
4. Enhanced cross-organizational collaboration features

---

**Domain Classification:** Core System Component  
**Business Priority:** P1 (Critical Business Functionality)  
**Technical Complexity:** High  
**Maintenance Frequency:** Regular  
**Integration Dependencies:** High (Multiple Core Systems)  

**Last Updated:** 2025-07-17  
**Documentation Version:** 1.0  
**Related Domains:** D07 (Security), D09 (User Management), D15 (Attendance), D22 (Partner Company Management)