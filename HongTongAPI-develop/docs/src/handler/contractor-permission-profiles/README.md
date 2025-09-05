# Contractor Permission Profiles Module

## Overview

The `contractor-permission-profiles` module manages permission profiles for individual contractors in the system. It provides functionality to create, read, update, and delete contractor permission profiles that combine user profile data with contractor-specific permissions and roles. This module is critical for maintaining contractor access control and data management within the TongPlace (construction site) system.

## Component Purpose

This module serves as the central authority for managing contractor permission profiles, which are:
- Composite entities combining user profiles with contractor-specific permissions
- Permission profiles that determine contractor access levels and roles
- Data structures that maintain contractor demographic and safety information
- Integration points for file sharing and emergency communication systems

## Technical Architecture

### Core Components

```
contractor-permission-profiles/
├── contractor-permission-profiles.module.ts      # NestJS module definition
├── contractor-permission-profiles.controller.ts  # REST API endpoints (minimal)
├── contractor-permission-profiles.service.ts     # Business logic layer
├── contractor-permission-profiles.provider.ts    # Database providers
├── entities/
│   └── contractor-permission-profile.entity.ts   # TypeORM entity
├── responses/
│   └── contractor-permission-profile.success.response.ts  # API response types
├── constants/
│   ├── contractor-permission-profile.default-select.ts    # Query selectors
│   └── contractor-permission-profile.relation-select.ts   # Relation selectors
├── types/
│   └── age-type.ts                               # Age demographic types
└── utils/
    └── searchContractorPermissionProfileConditionBuilder.ts  # Query builder
```

## Dependencies

### Internal Dependencies
- **Base Entities**: `HongTongPermissionProfileEntity` - Inherits base permission profile structure
- **Related Entities**: User, Contractor, Team, JobTitle entities
- **File Management**: FileShareContractorPermissionProfile for file sharing
- **Permissions**: ContractorPermission for role management
- **Utils**: findJobTitle, findTeam relation utilities

### External Dependencies
- **TypeORM**: Database ORM for MySQL operations
- **NestJS**: Framework components (@Injectable, @Entity)
- **Class Validator**: Data validation
- **UUID**: Unique identifier generation

## Entity Structure

### ContractorPermissionProfile Entity

The entity inherits from `HongTongPermissionProfileEntity` and includes:

**Primary Keys (Composite)**:
- `userUUID`: User identifier (UUID)
- `contractorUUID`: Contractor identifier (UUID)

**Core Profile Data** (inherited from base):
- Personal information (name, birthDay, gender, nationality)
- Contact details (phone, locale, address)
- Emergency contact information
- Health data (blood type, blood pressure, diseases)
- Profile images and signatures
- Career and industry information

**Relationships**:
- `user`: Many-to-One with User entity (CASCADE delete)
- `contractor`: Many-to-One with Contractor entity (CASCADE delete)
- `team`: Many-to-One with Team entity (optional)
- `jobTitle`: Many-to-One with JobTitle entity (via base class)
- `fileShareContractorPermissionProfileList`: One-to-Many file shares

## Business Logic

### Core Operations

#### 1. Profile Creation (`createContractorPermissionProfile`)
- **Purpose**: Creates a new contractor permission profile by combining user profile data with contractor permissions
- **Process**:
  1. Validates user, contractor, and permission existence
  2. Merges user profile data with contractor permission data
  3. Assigns job title and team if provided
  4. Creates file sharing entries for user files
  5. Supports transactional operations

#### 2. Profile Search (`searchContractorPermissionProfile`)
- **Purpose**: Searches contractor permission profiles with filtering and pagination
- **Features**:
  - Contractor UUID filtering
  - Permission state filtering
  - Keyword search on name fields
  - Pagination support with configurable page size
  - Soft delete awareness

#### 3. Demographics Analysis
- **Gender Counting** (`findGenderCountWithContractorUUID`):
  - Returns male/female count for a contractor
  - Uses optimized query with GROUP BY
- **Age Distribution** (`findAgeCountWithContractorUUID`):
  - Calculates age groups (teenager, twenties, thirties, etc.)
  - Returns demographic breakdown for workforce analysis

#### 4. Profile Management
- **Update Operations**: Updates profile data and relationships
- **Soft Delete**: Maintains data integrity with soft deletion
- **Recovery**: Restores soft-deleted profiles
- **Upsert**: Creates or updates profiles based on existence

### Advanced Features

#### File Sharing Integration
- Automatically shares user files with contractor permission profiles
- Handles two file types:
  - `OTHER_FILE`: General user files shared as `CONTRACTOR_OTHER_FILE`
  - `BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE`: Safety certificates
- Creates file sharing entries during profile creation

#### Emergency Communication Support
- Special query selector for emergency siren systems
- Returns minimal profile data needed for emergency notifications
- Supports batch operations for multiple contractors

## API Specifications

### Controller Structure
The controller is minimal, containing only the service injection. The actual API endpoints are likely implemented in parent modules or through other controllers that utilize this service.

### Response Types
- **ContractorPermissionProfileDefaultSuccessResponse**: Complete profile data with relations
- Includes nested response types for User, Contractor, Team, and JobTitle

## Query Optimization

### Select Strategies
- **Default Select**: Comprehensive field selection for standard operations
- **Relation Select**: Includes relationship data for complex queries
- **Emergency Select**: Minimal fields for emergency communication

### Search Optimization
- **Condition Builder**: `SearchContractorPermissionProfileConditionBuilder`
  - Builds dynamic WHERE clauses
  - Supports contractor filtering
  - Permission state filtering
  - LIKE-based keyword search
- **Indexing**: Leverages database indexes on UUID fields and state columns

## Database Schema

### Table Structure
```sql
contractor_permission_profiles (
    userUUID UUID PRIMARY KEY,
    contractorUUID UUID PRIMARY KEY,
    -- Inherited from HongTongPermissionProfileEntity
    uuid UUID NOT NULL,
    createdAt TIMESTAMP,
    updatedAt TIMESTAMP,
    deletedAt TIMESTAMP,
    state ENUM,
    -- Profile data fields...
    teamUUID UUID FOREIGN KEY,
    jobTitleUUID UUID FOREIGN KEY,
    FOREIGN KEY (userUUID) REFERENCES users(uuid) ON DELETE CASCADE,
    FOREIGN KEY (contractorUUID) REFERENCES contractors(uuid) ON DELETE CASCADE,
    FOREIGN KEY (teamUUID) REFERENCES teams(uuid),
    FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid)
)
```

### Key Constraints
- Composite primary key (userUUID, contractorUUID)
- CASCADE delete on user and contractor
- Soft delete support via deletedAt timestamp

## Integration Points

### Permission System
- Works with `contractor-permissions` module for role management
- Synchronizes permission state changes
- Maintains permission profile consistency

### File Management
- Integrates with `file-share-contractor-permission-profiles` module
- Automatically creates file sharing relationships
- Manages contractor-specific file access

### Attendance System
- Supports attendance info integration
- Provides profile data for attendance operations
- Enables demographic reporting for attendance analytics

## Usage Patterns

### Creating a Contractor Profile
```typescript
const profile = await contractorPermissionProfilesService.createContractorPermissionProfile({
  userUUID: 'user-uuid',
  contractorUUID: 'contractor-uuid',
  jobTitleUUID: 'job-title-uuid',
  teamUUID: 'team-uuid',
  state: PERMISSION_STATE.APPROVED,
  affiliation: 'Construction Company'
}, queryRunner);
```

### Searching Profiles
```typescript
const { contractorPermissionProfile, count } = await service.searchContractorPermissionProfile({
  contractorUUID: 'contractor-uuid',
  keyword: 'john',
  state: PERMISSION_STATE.APPROVED,
  page: 0,
  count: 20
});
```

### Getting Demographics
```typescript
const genderStats = await service.findGenderCountWithContractorUUID({
  contractorUUID: 'contractor-uuid'
});
// Returns: { manCount: 15, womanCount: 8 }

const ageStats = await service.findAgeCountWithContractorUUID({
  contractorUUID: 'contractor-uuid'
});
// Returns: { teenager: 2, twenties: 10, thirties: 8, ... }
```

## Performance Considerations

### Query Optimization
- Uses composite primary keys for efficient lookups
- Implements proper select strategies to minimize data transfer
- Utilizes query builders for dynamic filtering

### Transaction Support
- All operations support QueryRunner for transaction management
- Ensures data consistency across related entities
- Batch operations for file sharing creation

## Security Considerations

### Access Control
- Relies on parent permission system for authorization
- Validates entity existence before operations
- Maintains audit trail through timestamps

### Data Privacy
- Handles sensitive personal information (health data, emergency contacts)
- Implements soft delete for data retention compliance
- Supports withDeleted parameter for administrative access

## Testing Strategy

The module includes comprehensive test files:
- `contractor-permission-profiles.controller.spec.ts`
- `contractor-permission-profiles.service.spec.ts`

## Reconstruction Guidelines

To recreate this module:

1. **Entity Setup**:
   - Inherit from `HongTongPermissionProfileEntity`
   - Define composite primary key (userUUID, contractorUUID)
   - Set up relationships with CASCADE delete

2. **Service Implementation**:
   - Implement all CRUD operations with QueryRunner support
   - Add profile creation logic with file sharing
   - Include demographic analysis methods
   - Implement search with condition builder

3. **Integration**:
   - Connect with user and contractor modules
   - Integrate file sharing system
   - Support permission state management

4. **Optimization**:
   - Define select strategies for different use cases
   - Implement query builders for complex searches
   - Add proper indexing for performance

This module exemplifies a sophisticated permission management system that combines user profiles with contractor-specific data while maintaining performance and data integrity through proper database design and transaction management.