# Team Permission Profiles Module

## Overview

The `team-permission-profiles` module manages permission profiles for team members in the HongTong construction management system. This module serves as a critical component for team-based access control, storing comprehensive user profile information combined with team-specific permissions and roles.

## Purpose

This P1 priority module handles:
- **Team Member Profiles**: Detailed user information specific to team contexts
- **Permission Management**: Team-level permissions and access control
- **Profile Synchronization**: Keeping team permission profiles in sync with user profiles and team permissions
- **Affiliation Tracking**: Managing user affiliations within teams

## Technical Architecture

### Module Structure
```
team-permission-profiles/
├── team-permission-profiles.module.ts      # NestJS module definition
├── team-permission-profiles.controller.ts  # REST API endpoints (minimal)
├── team-permission-profiles.service.ts     # Core business logic
├── team-permission-profiles.provider.ts    # Database providers
├── entities/
│   └── team-permission-profile.entity.ts   # TypeORM entity
├── constants/
│   └── team-permission-profile.default-select.ts  # Default query selection
├── responses/
│   └── team-permission-profile.success.response.ts # API response types
└── test files (.spec.ts)
```

### Database Architecture

#### Entity Definition
- **Table Name**: `team_permission_profile`
- **Type**: MySQL TypeORM Entity
- **Inheritance**: Extends `HongTongPermissionProfileEntity`
- **Primary Key**: Composite key (`userUUID`, `teamUUID`)

#### Key Characteristics
- **Composite Primary Key**: Uses both `userUUID` and `teamUUID` for unique identification
- **Soft Delete Support**: Inherits paranoid delete functionality
- **Rich Profile Data**: Contains comprehensive user profile information
- **Team Context**: All profile data is specific to team membership context

## Core Implementation Details

### Entity Structure

The `TeamPermissionProfile` entity inherits from `HongTongPermissionProfileEntity` which provides:

#### Profile Information
- **Personal Details**: name, birthDay, gender, nationality, phone
- **Address Information**: address, addressDetail
- **Contact Details**: emergencyContactName, emergencyContactRelation, emergencyContactPhone
- **Health Information**: bloodType, dailySmoking, weeklyDrinking, bloodPressure
- **Professional**: affiliation, career, representativeIndustry
- **Media**: profileImg, signature (with thumbnails)

#### Permission Properties
- **state**: Permission state (REQUESTED, APPROVED, REJECTED, etc.)
- **role**: User role within the team context
- **affiliation**: Team/organization affiliation name

#### Relationships
```typescript
// Many-to-One with User
@ManyToOne(() => User, (user) => user.teamPermissionProfileList, {
  onDelete: 'CASCADE',
})
user: User

// Many-to-One with Team  
@ManyToOne(() => Team, { onDelete: 'CASCADE' })
team: Team
```

### Service Layer Implementation

The `TeamPermissionProfilesService` provides comprehensive CRUD operations and business logic:

#### Core Methods

**1. Profile Creation**
```typescript
async createTeamPermissionProfile(
  params: CreateTeamPermissionProfileDto,
  queryRunner?: QueryRunner,
): Promise<TeamPermissionProfile>
```
- Validates user, team, and team permission existence
- Merges user profile data with team permission data
- Handles job title assignments
- Supports transactional operations

**2. Profile Synchronization**
```typescript
async upsertTeamPermission(
  teamPermissionProfile: TeamPermissionProfile,
  teamPermission: TeamPermission,
  params: UpsertTeamPermissionDto,
  queryRunner?: QueryRunner,
)
```
- Updates existing profiles or creates new ones
- Synchronizes with team permission changes
- Maintains data consistency across related entities

**3. Affiliation Management**
```typescript
async updateTeamPermissionProfileAffiliation(
  params: UpdateAffiliationFromTeamToTeamPermissionProfileDto,
  queryRunner?: QueryRunner,
)
```
- Updates affiliation information when teams are renamed
- Batch updates all profiles for a specific team
- Maintains referential integrity

**4. Query Operations**
```typescript
async findOneTeamPermissionProfile(
  params: FindTeamPermissionProfileDto,
  withDeleted?: boolean,
  queryRunner?: QueryRunner,
): Promise<TeamPermissionProfile>

async findAllUserTeamPermissionProfiles(
  params: FindTeamPermissionProfileDto,
  queryRunner?: QueryRunner,
): Promise<TeamPermissionProfile[]>
```

### Business Logic Rules

#### Profile Creation Logic
1. **Validation**: Ensures user, team, and team permission exist
2. **Data Merging**: Combines user profile data with team permission data
3. **Field Filtering**: Excludes system fields (id, uuid, timestamps) during merge
4. **Affiliation Assignment**: Defaults to team name if not provided
5. **Job Title Handling**: Supports optional job title assignment

#### Update Strategies
- **Selective Updates**: Only updates provided fields
- **Phone Handling**: Special handling for phone number updates
- **UUID Exclusion**: Prevents UUID fields from being updated
- **Job Title Resolution**: Resolves job titles by UUID before assignment

#### Transaction Support
All methods support optional `QueryRunner` parameter for:
- **Atomic Operations**: Ensuring data consistency
- **Rollback Capability**: Safe failure handling
- **Performance**: Reducing database round trips

## Dependencies

### Internal Dependencies
```typescript
// Entity Dependencies
import { User } from '../users/entities/user.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';

// Base Classes
import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';
import { BasePermissionProfileResponse } from '../../../base/responseBaseClass';

// Utilities
import { findJobTitle } from '../../utils/findRelations/find-job-title';
```

### External Dependencies
```typescript
// NestJS Core
import { Injectable, NotFoundException } from '@nestjs/common';

// TypeORM
import { Repository, QueryRunner, Equal, FindOneOptions, FindManyOptions } from 'typeorm';

// Swagger
import { ApiTags, ApiProperty } from '@nestjs/swagger';
```

## Integration Points

### With Other Modules

**Users Module**
- Inherits profile data from user profiles
- Maintains foreign key relationship with users table
- Cascading deletes when users are removed

**Teams Module**  
- Links to team entities for organizational context
- Updates when team information changes
- Cascading deletes when teams are removed

**Team Permissions Module**
- Synchronizes with team permission changes
- Inherits permission state and role information
- Maintains consistency during permission updates

**Job Titles Module**
- Optional relationship for role specification
- Supports job title assignment and updates
- Validates job title existence before assignment

### Database Relationships
```sql
-- Foreign Key Constraints
FOREIGN KEY (userUUID) REFERENCES users(uuid) ON DELETE CASCADE
FOREIGN KEY (teamUUID) REFERENCES teams(uuid) ON DELETE CASCADE
FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid)

-- Composite Primary Key
PRIMARY KEY (userUUID, teamUUID)
```

## API Interface

### Controller Structure
The controller is minimal, providing only basic routing setup:
```typescript
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/team-permission-profiles'])
@Controller({ version: '1', path: RESOURCE_ENUM['/team-permission-profiles'] })
export class TeamPermissionProfilesController
```

### Response Types
```typescript
export class TeamPermissionProfileDefaultSuccessResponse extends BasePermissionProfileResponse {
  user: UserDefaultSuccessResponse;
  team: TeamDefaultSuccessResponse;
}
```

## Data Flow Patterns

### Profile Creation Flow
```
1. Validate User Existence
2. Validate Team Existence  
3. Validate TeamPermission Existence
4. Create Profile Entity
5. Merge TeamPermission Properties
6. Merge User Profile Properties
7. Set Affiliation (default to team name)
8. Assign Job Title (if provided)
9. Save to Database
```

### Profile Update Flow
```
1. Find Existing Profile
2. Apply Selective Updates
3. Handle Special Fields (phone, jobTitle)
4. Update Database
5. Return Updated Profile
```

### Affiliation Sync Flow
```
1. Team Name Changed
2. Find All Profiles for Team
3. Batch Update Affiliation
4. Maintain Data Consistency
```

## Configuration

### Default Selection Fields
The module defines comprehensive default selection fields for queries:

```typescript
export const TeamPermissionProfileDefaultSelect: FindOptionsSelect<TeamPermissionProfile> = {
  // System Fields
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  
  // Permission Fields
  state: true,
  affiliation: true,
  
  // Profile Fields
  phone: true,
  locale: true,
  name: true,
  birthDay: true,
  gender: true,
  nationality: true,
  address: true,
  addressDetail: true,
  representativeIndustry: true,
  career: true,
  
  // Emergency Contact
  emergencyContactName: true,
  emergencyContactRelation: true,
  emergencyContactPhone: true,
  
  // Health Information
  bloodType: true,
  dailySmoking: true,
  weeklyDrinking: true,
  oneTimeAlcoholDrink: true,
  
  // Professional
  careerDisclosureStatus: true,
  
  // Media
  profileImg: true,
  signature: true,
  
  // Identifiers
  userUUID: true,
  teamUUID: true,
};
```

## Performance Considerations

### Query Optimization
- **Composite Primary Key**: Optimized for user-team lookups
- **Indexed Foreign Keys**: Fast joins with users and teams tables
- **Selective Loading**: Default select minimizes data transfer
- **Batch Operations**: Efficient bulk updates for affiliation changes

### Transaction Management
- **Optional Transactions**: All methods support transactional context
- **Connection Reuse**: Efficient database connection utilization
- **Rollback Safety**: Consistent state maintenance

### Memory Management
- **Lazy Loading**: Relationships loaded on demand
- **Selective Updates**: Only modified fields are updated
- **Efficient Queries**: Minimal database round trips

## Security Considerations

### Data Protection
- **Cascading Deletes**: Automatic cleanup when parent entities are removed
- **Soft Delete Support**: Data retention with logical deletion
- **Permission Validation**: Ensures valid user-team associations

### Access Control
- **Role-Based Permissions**: Integration with permission system
- **Team Context**: All access within team boundaries
- **State Management**: Permission state controls access levels

## Error Handling

### Validation Errors
```typescript
// User Not Found
throw new NotFoundException({
  message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
});

// Team Not Found  
throw new NotFoundException({
  message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
});

// Team Permission Not Found
throw new NotFoundException({
  message: `${NOT_FOUND_RESPONSE_MESSAGE} team permission.`,
});
```

### Recovery Operations
```typescript
async recoverTeamPermissionProfile(
  teamPermissionProfile: TeamPermissionProfile,
  queryRunner?: QueryRunner,
)
```

## Testing Strategy

The module includes comprehensive test coverage:
- **Unit Tests**: Service method testing (`team-permission-profiles.service.spec.ts`)
- **Integration Tests**: Controller endpoint testing (`team-permission-profiles.controller.spec.ts`)
- **Transaction Testing**: Database consistency validation
- **Error Scenario Testing**: Exception handling verification

## Reconstruction Guidelines

### Module Dependencies Setup
1. **Import Required Modules**:
   - `RemoLoggerModule` for logging
   - Database modules for repository access
   - Related entity modules (users, teams, team-permissions, job-titles)

2. **Provider Configuration**:
   ```typescript
   providers: [
     TeamPermissionProfilesService,
     ...teamPermissionProfilesProviders,
   ]
   ```

3. **Repository Injection**:
   ```typescript
   export const teamPermissionProfilesProvider = [
     {
       provide: TEAM_PERMISSION_PROFILES_REPOSITORY,
       useFactory: (dataSource: DataSource) =>
         dataSource.getRepository(TeamPermissionProfile),
       inject: [DATA_SOURCE],
     },
   ];
   ```

### Entity Recreation Steps
1. **Extend Base Entity**: `HongTongPermissionProfileEntity`
2. **Define Composite Primary Key**: (`userUUID`, `teamUUID`)
3. **Configure Relationships**: Many-to-One with User and Team
4. **Set Cascade Options**: `onDelete: 'CASCADE'`

### Service Implementation Pattern
1. **Repository Injection**: Inject all required repositories
2. **Transaction Support**: Add optional `QueryRunner` parameters
3. **Validation Logic**: Check entity existence before operations
4. **Error Handling**: Use consistent exception patterns
5. **Data Merging**: Implement property copying with field filtering

This module represents a sophisticated approach to team-based permission management, providing comprehensive profile information within team contexts while maintaining data consistency and supporting complex organizational structures.