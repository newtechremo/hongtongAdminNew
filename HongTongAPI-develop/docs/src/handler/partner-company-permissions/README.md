# Partner Company Permissions Module

## Overview

The `partner-company-permissions` module manages permissions and access control for partner company users within the construction site management system. This module is responsible for creating, updating, and managing user permissions within partner companies (협력사), including role assignments, attendance aggregation settings, and complex authorization workflows.

## Component Purpose

This module serves as the central permission management system for partner companies, providing:
- **Permission Management**: Create, update, and manage user permissions within partner companies
- **Role-Based Access Control**: Hierarchical role system (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER)
- **Attendance Integration**: Permission changes automatically update attendance records and role assignments
- **Complex Authorization**: Multi-level authorization including contractor permissions for partner company management
- **Viewer Role Management**: Special handling for attendance aggregation inclusion/exclusion

## Technical Architecture

### Core Components

```
partner-company-permissions/
├── partner-company-permissions.module.ts       # NestJS module definition
├── partner-company-permissions.controller.ts   # REST API endpoints with complex auth
├── partner-company-permissions.service.ts      # Comprehensive business logic
├── partner-company-permissions.provider.ts     # Database providers
├── entities/
│   └── partner-company-permission.entity.ts    # Core permission entity
├── dto/
│   ├── find-partner-company-permission.dto.ts           # Find operations
│   ├── manage-partner-company-permission.dto.ts        # Management operations
│   └── upsert-partner-company-permission.dto.ts        # Create/update operations
├── responses/
│   ├── partner-company-permission.success.response.ts   # Standard responses
│   ├── manage-partner-company-permission.success.response.ts  # Management responses
│   └── partner-company-manage-permissions.success.response.ts # Bulk operations
├── constants/
│   ├── partner-company-permission.default-select.ts     # Query selectors
│   └── partner-company-permission.relation-select.ts    # Relation selectors
└── utils/
    └── searchPartnerCompanyPermissionByKeywordConditionBuilder.ts  # Search builder
```

## Dependencies

### Internal Dependencies
- **Base Entities**: `HongTongPermissionEntity` - Inherits base permission structure
- **Related Modules**: Users, PartnerCompanies, Teams, JobTitles
- **Permission Profiles**: PartnerCompanyPermissionProfiles for detailed user data
- **Attendance System**: TongPlaceAttendances, PartnerCompanyAttendances for role updates
- **Authorization**: TongPlacePermissions for cross-permission management
- **Utils**: Role restriction checkers, UUID utilities, error handlers

### External Dependencies
- **TypeORM**: Database ORM for complex queries and transactions
- **NestJS**: Framework components and decorators
- **Lodash**: Utility functions for array operations
- **Moment**: Date/time manipulation for attendance operations

## Entity Structure

### PartnerCompanyPermission Entity

The entity inherits from `HongTongPermissionEntity` and includes:

**Primary Keys (Composite)**:
- `userUUID`: User identifier (Primary Column)
- `partnerCompanyUUID`: Partner company identifier (Primary Column)

**Core Permission Data** (inherited from base):
- `role`: User role within the partner company
- `state`: Permission state (REQUESTED, ALLOWED, DENIED)
- `uuid`: Unique identifier for the permission record
- Audit fields (createdAt, updatedAt, deletedAt)

**Relationships**:
- `user`: Many-to-One with User entity (CASCADE delete)
- `partnerCompany`: Many-to-One with PartnerCompany entity (CASCADE delete)
- `provider`: Many-to-One with User entity (permission granter)
- `team`: Many-to-One with Team entity (optional)
- `jobTitle`: Many-to-One with JobTitle entity (via base class)

## Business Logic

### Core Operations

#### 1. Permission Management (`managePartnerCompanyPermission`)
This is the main API endpoint that handles comprehensive permission management with complex authorization:

**Authorization Layers**:
1. **Partner Company Permission**: User must have OWNER, CO_OWNER, or MANAGER role in the partner company
2. **Contractor Permission**: Users with contractor permissions can manage partner company permissions if the partner company belongs to their contractor
3. **Role Hierarchy**: Requesters can only assign roles they have authority over

**Process Flow**:
1. Validates requester permissions (partner company + contractor)
2. Checks role assignment authority
3. Updates permission and profile data
4. Synchronizes attendance records with new roles
5. Updates related TongPlace permissions
6. Returns comprehensive response with updated data

#### 2. Permission Creation (`createPartnerCompanyPermission`)
- **Dual Permission Limit**: Users can have maximum 2 permissions per partner company
- **Viewer + One Role**: One VIEWER role + one operational role (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER)
- **Validation**: Ensures all related entities exist before creation
- **Relationship Setup**: Properly establishes all entity relationships

#### 3. Permission Search and Retrieval
- **Basic Find**: Simple permission lookups by user/company
- **Keyword Search**: Advanced search across user names, teams, and job titles
- **Role-Based Filtering**: Filter by permission roles and states
- **Pagination**: Configurable page sizes with proper counting

#### 4. Attendance Integration
When permissions are updated, the system automatically:
- Updates existing attendance records with new roles
- Modifies both partner company and TongPlace attendance records
- Recalculates attendance aggregations based on role changes
- Maintains attendance data integrity across role transitions

### Advanced Features

#### Owner Transfer Logic
When assigning OWNER role to a new user:
1. Finds current OWNER of the partner company
2. Demotes current OWNER to CO_OWNER
3. Assigns OWNER role to new user
4. Updates partner company owner reference
5. Maintains single OWNER constraint

#### Viewer Role Management
Special handling for attendance aggregation:
- **Include in Aggregation** (`isIncludeAttendanceAggregation: true`): Removes VIEWER role
- **Exclude from Aggregation** (`isIncludeAttendanceAggregation: false`): Creates VIEWER role
- Allows users to be excluded from attendance statistics while maintaining access

#### Dual Authorization System
The system supports complex authorization scenarios:
- Partner company members can manage their own permissions
- Contractor members can manage partner company permissions if the partner company belongs to their contractor
- Hierarchical role restrictions apply in both contexts

## API Specifications

### Primary Endpoint

#### PATCH `/partner-company-permissions/manage/:partnerCompanyUUID`
**Purpose**: Comprehensive partner company permission management
**Authorization**: 
- Partner company roles: OWNER, CO_OWNER, MANAGER
- Related contractor roles: OWNER, CO_OWNER, MANAGER (for partner companies under their contractor)

**Request Body**:
```typescript
{
  userUUID: string;
  tongPlaceUUID: string;
  role?: USER_TYPE;
  userName?: string;
  phone?: CreateAccountDto;
  jobTitleUUID?: string;
  teamUUID?: string;
  isIncludeAttendanceAggregation?: boolean;
}
```

**Response**: Combined permission and profile data with attendance aggregation flag

### Response Types
- **PartnerCompanyManagePermissionsSuccessResponse**: Complete management response
- **PartnerCompanyPermissionDefaultSuccessResponse**: Standard permission data
- Nested response types for User, PartnerCompany, Team, and JobTitle relationships

## Query Optimization

### Search Strategies
- **Keyword Search**: Multi-field search across user names, team names, job titles
- **Role Filtering**: Efficient role-based filtering with IN clauses
- **Composite Key Optimization**: Leverages composite primary key for fast lookups
- **Relation Loading**: Strategic relation loading to minimize N+1 queries

### Select Optimization
Multiple select strategies for different use cases:
- **WithPKSelect**: Includes primary key fields for updates
- **RoleCheckSelect**: Minimal fields for authorization checks
- **ListSelect**: Comprehensive fields for list operations
- **RelationSelect**: Includes relationship data for detailed views

## Database Schema

### Table Structure
```sql
partner_company_permissions (
    userUUID UUID PRIMARY KEY,
    partnerCompanyUUID UUID PRIMARY KEY,
    -- Inherited from HongTongPermissionEntity
    uuid UUID NOT NULL,
    role ENUM NOT NULL,
    state ENUM NOT NULL,
    createdAt TIMESTAMP,
    updatedAt TIMESTAMP,
    deletedAt TIMESTAMP,
    -- Additional fields
    teamUUID UUID FOREIGN KEY,
    jobTitleUUID UUID FOREIGN KEY,
    providerUUID UUID FOREIGN KEY,
    FOREIGN KEY (userUUID) REFERENCES users(uuid) ON DELETE CASCADE,
    FOREIGN KEY (partnerCompanyUUID) REFERENCES partner_companies(uuid) ON DELETE CASCADE,
    FOREIGN KEY (providerUUID) REFERENCES users(uuid),
    FOREIGN KEY (teamUUID) REFERENCES teams(uuid),
    FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid)
)
```

### Business Rules
- **Composite Primary Key**: (userUUID, partnerCompanyUUID)
- **Dual Permission Limit**: Maximum 2 permissions per user per partner company
- **Single Owner**: Only one OWNER role per partner company
- **CASCADE Delete**: Permissions are deleted when user or partner company is deleted

## Integration Points

### Attendance System
- **Role Synchronization**: Permission changes trigger attendance record updates
- **Aggregation Control**: VIEWER role controls attendance statistics inclusion
- **Cross-System Updates**: Updates both partner company and TongPlace attendance records

### TongPlace Permissions
- **Cross-Permission Updates**: Updates related TongPlace permissions when partner company permissions change
- **State Synchronization**: Maintains consistent permission states across systems

### Profile System
- **Data Synchronization**: Updates user profile data (name, phone) during permission management
- **Permission Profiles**: Works with partner company permission profiles for detailed user information

## Security Model

### Authorization Matrix
| Requester Role | Can Assign Roles |
|----------------|------------------|
| OWNER | OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER |
| CO_OWNER | CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER |
| MANAGER | MANAGER, COMMON_MEMBER, VIEWER |

### Cross-System Authorization
- **Contractor Override**: Contractor OWNER/CO_OWNER/MANAGER can manage partner company permissions
- **Authority Validation**: Prevents privilege escalation beyond requester's authority
- **Owner Restrictions**: Special validations for OWNER role assignments

## Performance Considerations

### Query Optimization
- Composite primary key indexing for fast lookups
- Strategic use of EXISTS queries for permission checks
- Batch operations for attendance record updates
- Optimized relation loading strategies

### Transaction Management
- Complex transaction handling for multi-system updates
- Proper rollback mechanisms for failed operations
- Efficient bulk operations for attendance updates

## Error Handling

### Permission Validation
- **Authority Checks**: Validates requester has sufficient authority
- **Business Rule Validation**: Enforces dual permission limits and owner constraints
- **Entity Existence**: Validates all referenced entities exist

### Transaction Safety
- **Atomic Operations**: Ensures all-or-nothing updates across multiple systems
- **Error Recovery**: Proper error handling with meaningful messages
- **State Consistency**: Maintains data consistency across related systems

## Usage Patterns

### Managing Partner Company Permissions
```typescript
// Grant MANAGER role to user
const response = await managePartnerCompanyPermission({
  partnerCompanyUUID: 'company-uuid',
  userUUID: 'user-uuid',
  tongPlaceUUID: 'tongplace-uuid',
  role: USER_TYPE.MANAGER,
  isIncludeAttendanceAggregation: true
});
```

### Searching Permissions
```typescript
// Search permissions by keyword
const { partnerCompanyPermission, count } = await getPartnerCompanyPermissionWithUser({
  partnerCompanyUUID: 'company-uuid',
  keyword: 'john',
  searchUserType: SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR,
  page: 0,
  count: 20
});
```

### Creating New Permissions
```typescript
// Create new permission with relationships
const permission = await createPartnerCompanyPermission({
  userUUID: 'user-uuid',
  partnerCompanyUUID: 'company-uuid',
  role: USER_TYPE.COMMON_MEMBER,
  state: PERMISSION_STATE.ALLOWED,
  providerUUID: 'granter-uuid',
  jobTitleUUID: 'job-uuid',
  teamUUID: 'team-uuid'
});
```

## Testing Strategy

The module includes comprehensive test coverage:
- **Controller Tests**: API endpoint testing with authorization scenarios
- **Service Tests**: Business logic validation and edge cases
- **Integration Tests**: Cross-system functionality testing

## Reconstruction Guidelines

To recreate this module:

1. **Entity Design**:
   - Inherit from `HongTongPermissionEntity`
   - Implement composite primary key (userUUID, partnerCompanyUUID)
   - Set up proper CASCADE relationships

2. **Permission Logic**:
   - Implement dual permission limit validation
   - Create owner transfer mechanism
   - Add viewer role special handling

3. **Authorization System**:
   - Build multi-level authorization (partner company + contractor)
   - Implement role hierarchy validation
   - Add authority checking utilities

4. **Integration Points**:
   - Connect with attendance system for role updates
   - Integrate with TongPlace permissions
   - Link with profile management system

5. **API Design**:
   - Create comprehensive management endpoint
   - Implement proper error handling
   - Add transaction support for complex operations

This module exemplifies sophisticated permission management in a multi-tenant system with complex authorization requirements, cross-system integration, and comprehensive business rule enforcement.