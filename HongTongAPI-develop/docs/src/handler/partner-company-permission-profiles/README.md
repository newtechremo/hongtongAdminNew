# Partner Company Permission Profiles Module

## Overview

The `partner-company-permission-profiles` module manages detailed permission profiles for partner company users within the construction site management system. This module serves as the data repository for comprehensive user profile information combined with partner company-specific permissions, providing rich user data for partner company operations.

## Component Purpose

This module serves as the central data management system for partner company permission profiles, providing:
- **Profile Data Management**: Complete user profile information within partner company context
- **Permission Profile Integration**: Combines user profile data with partner company permissions
- **File Sharing System**: Automated file sharing for user documents within partner companies
- **Emergency Communication Support**: Optimized data access for emergency notification systems
- **Search and Discovery**: Advanced search capabilities for partner company members

## Technical Architecture

### Core Components

```
partner-company-permission-profiles/
├── partner-company-permission-profiles.module.ts       # NestJS module definition
├── partner-company-permission-profiles.controller.ts   # REST API endpoints (minimal)
├── partner-company-permission-profiles.service.ts      # Comprehensive business logic
├── partner-company-permission-profiles.provider.ts     # Database providers
├── entities/
│   └── partner-company-permission-profile.entity.ts    # Core profile entity
├── responses/
│   └── partner-company-permission-profile.success.response.ts  # API response types
├── constants/
│   ├── partner-company-permission-profile.default-select.ts     # Query selectors
│   └── partner-company-permission-profile.relation-select.ts    # Relation selectors
└── utils/
    └── searchPartnerCompanyPermissionProfileConditionBuilder.ts  # Search builder
```

## Dependencies

### Internal Dependencies
- **Base Entities**: `HongTongPermissionProfileEntity` - Inherits comprehensive profile structure
- **Related Entities**: User, PartnerCompany, PartnerCompanyPermission, Team, JobTitle
- **File Management**: FileSharePartnerCompanyPermissionProfile for document sharing
- **Attendance System**: PartnerCompanyAttendanceInfo for attendance-related operations
- **Utils**: findJobTitle, findTeam relation utilities, pagination utilities

### External Dependencies
- **TypeORM**: Database ORM for complex queries and transactions
- **NestJS**: Framework components and dependency injection
- **Class Validator**: Data validation and transformation

## Entity Structure

### PartnerCompanyPermissionProfile Entity

The entity inherits from `HongTongPermissionProfileEntity` and includes:

**Primary Keys (Composite)**:
- `userUUID`: User identifier (Primary Column)
- `partnerCompanyUUID`: Partner company identifier (Primary Column)

**Core Profile Data** (inherited from base):
- **Personal Information**: name, birthDay, gender, nationality
- **Contact Details**: phone, locale, address, addressDetail
- **Emergency Contact**: emergencyContactName, emergencyContactGender, emergencyContactRelation, emergencyContactPhone, emergencyContactLocale
- **Health Information**: bloodType, highestBloodPressure, lowestBloodPressure, underlyingDiseases, dailySmoking, weeklyDrinking, oneTimeAlcoholDrink
- **Professional Data**: representativeIndustry, career, careerDisclosureStatus
- **Media Files**: profileImg, profileImg_thumbnail, signature, signature_thumbnail
- **Permission Data**: state, affiliation

**Relationships**:
- `user`: Many-to-One with User entity (CASCADE delete)
- `partnerCompany`: Many-to-One with PartnerCompany entity (CASCADE delete)
- `team`: Many-to-One with Team entity (optional)
- `jobTitle`: Many-to-One with JobTitle entity (via base class)
- `fileSharePartnerCompanyPermissionProfileList`: One-to-Many file shares

## Business Logic

### Core Operations

#### 1. Profile Creation (`createPartnerCompanyPermissionProfile`)
**Purpose**: Creates comprehensive permission profiles by merging user profile data with partner company permissions

**Process Flow**:
1. **Entity Validation**: Validates existence of user, partner company, and permission
2. **Data Merging**: Combines user profile data with partner company permission data
3. **Relationship Assignment**: Sets job title and team relationships if provided
4. **Affiliation Setup**: Uses provided affiliation or defaults to partner company name
5. **File Sharing Creation**: Automatically creates file sharing entries for user documents
6. **Transaction Support**: Supports both transactional and non-transactional operations

**File Sharing Logic**:
- **OTHER_FILE**: Shared as `PARTNER_COMPANY_OTHER_FILE`
- **BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE**: Shared with original type
- Excludes contractor and TongPlace related files
- Creates individual sharing entries for each file

#### 2. Profile Search (`searchPartnerCompanyPermissionProfile`)
**Purpose**: Advanced search functionality for partner company permission profiles

**Features**:
- **Partner Company Filtering**: Restricts search to specific partner company
- **Permission State Filtering**: Filters by permission status (REQUESTED, ALLOWED, DENIED)
- **Keyword Search**: Searches within profile names using LIKE queries
- **Pagination Support**: Configurable page sizes with proper offset/limit
- **Ordered Results**: Results ordered by name in ascending order

#### 3. Profile Management
- **Update Operations**: Updates profile data and relationships while maintaining data consistency
- **Upsert Pattern**: Creates new profiles if they don't exist, updates if they do
- **Soft Delete Support**: Maintains data integrity with soft deletion
- **Recovery Operations**: Restores soft-deleted profiles

#### 4. Emergency Communication Support
**Special Query Optimization**: `findForSendEmergencySiren`
- Returns minimal required data for emergency notifications
- Optimized select fields (uuid, state, phone, UUIDs)
- Supports batch operations for multiple partner companies
- Excludes deleted records automatically

### Advanced Features

#### Data Synchronization Pattern
The module implements a sophisticated data synchronization pattern:
1. **Profile Data Source**: User profile serves as the primary data source
2. **Permission Data Integration**: Partner company permission provides role and state information
3. **Selective Field Copying**: Excludes system fields (id, uuid, timestamps) during merging
4. **Relationship Preservation**: Maintains proper entity relationships during data copying

#### File Sharing Automation
During profile creation, the system automatically:
1. **Identifies Shareable Files**: Filters user files by type
2. **Type Transformation**: Converts file types to partner company context
3. **Batch Creation**: Creates multiple file sharing entries in parallel
4. **Context Filtering**: Excludes files related to other contexts (contractor, TongPlace)

#### Transaction-Aware Operations
All operations support transaction contexts:
- **QueryRunner Support**: All methods accept optional QueryRunner parameter
- **Atomic Operations**: Ensures data consistency across multiple operations
- **Error Handling**: Proper rollback mechanisms for failed operations

## API Specifications

### Controller Structure
The controller is minimal, containing only service injection. API endpoints are likely implemented through other modules that utilize this service, following the pattern of service-oriented architecture.

### Response Types
- **PartnerCompanyPermissionProfileDefaultSuccessResponse**: Complete profile data with nested relationships
- Includes comprehensive user, partner company, team, and job title information

## Query Optimization

### Select Strategies
- **Default Select**: Comprehensive field selection for standard operations
- **Relation Select**: Includes relationship data for detailed queries
- **Emergency Select**: Minimal fields optimized for emergency communication systems

### Search Optimization
- **Condition Builder**: `SearchPartnerCompanyPermissionProfileConditionBuilder`
  - Partner company-based filtering
  - Permission state-based filtering
  - LIKE-based keyword search on names
  - Dynamic WHERE clause construction

### Performance Features
- **Composite Primary Key**: Efficient lookups using (userUUID, partnerCompanyUUID)
- **Strategic Indexing**: Leverages database indexes on UUID fields and state columns
- **Batch Operations**: Parallel file sharing creation for improved performance

## Database Schema

### Table Structure
```sql
partner_company_permission_profiles (
    userUUID UUID PRIMARY KEY,
    partnerCompanyUUID UUID PRIMARY KEY,
    -- Inherited from HongTongPermissionProfileEntity
    uuid UUID NOT NULL,
    state ENUM,
    affiliation VARCHAR,
    -- Personal information
    name VARCHAR,
    birthDay DATE,
    gender ENUM,
    nationality VARCHAR,
    -- Contact information
    phone VARCHAR,
    locale VARCHAR,
    address TEXT,
    addressDetail TEXT,
    -- Emergency contact
    emergencyContactName VARCHAR,
    emergencyContactGender ENUM,
    emergencyContactRelation VARCHAR,
    emergencyContactPhone VARCHAR,
    emergencyContactLocale VARCHAR,
    -- Health information
    bloodType ENUM,
    highestBloodPressure INT,
    lowestBloodPressure INT,
    underlyingDiseases TEXT,
    dailySmoking ENUM,
    weeklyDrinking ENUM,
    oneTimeAlcoholDrink ENUM,
    -- Professional information
    representativeIndustry VARCHAR,
    career TEXT,
    careerDisclosureStatus BOOLEAN,
    -- Media files
    profileImg VARCHAR,
    profileImg_thumbnail VARCHAR,
    signature VARCHAR,
    signature_thumbnail VARCHAR,
    -- Audit fields
    createdAt TIMESTAMP,
    updatedAt TIMESTAMP,
    deletedAt TIMESTAMP,
    -- Foreign keys
    teamUUID UUID FOREIGN KEY,
    jobTitleUUID UUID FOREIGN KEY,
    FOREIGN KEY (userUUID) REFERENCES users(uuid) ON DELETE CASCADE,
    FOREIGN KEY (partnerCompanyUUID) REFERENCES partner_companies(uuid) ON DELETE CASCADE,
    FOREIGN KEY (teamUUID) REFERENCES teams(uuid),
    FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid)
)
```

### Key Constraints
- **Composite Primary Key**: (userUUID, partnerCompanyUUID)
- **CASCADE Delete**: Profiles are deleted when user or partner company is deleted
- **Soft Delete Support**: Uses deletedAt timestamp for logical deletion

## Integration Points

### Permission System
- **Data Source Integration**: Merges data from user profiles and partner company permissions
- **State Synchronization**: Maintains consistent permission states
- **Role Awareness**: Incorporates role information from permission entities

### File Management System
- **Automatic File Sharing**: Creates file sharing relationships during profile creation
- **Type Transformation**: Converts file types to partner company context
- **Context Isolation**: Prevents cross-contamination between different organizational contexts

### Attendance System
- **Profile Removal**: Supports cleanup operations when attendance relationships are removed
- **Data Consistency**: Maintains profile data integrity during attendance operations

### Emergency Communication
- **Optimized Queries**: Provides fast access to contact information for emergency scenarios
- **Batch Operations**: Supports mass notification requirements
- **State Filtering**: Excludes inactive or unauthorized users from emergency communications

## Security Model

### Data Access Control
- **Composite Key Security**: Access requires both user and partner company identifiers
- **Cascade Delete Protection**: Automatic cleanup when parent entities are removed
- **Soft Delete Compliance**: Maintains audit trail while removing active access

### Profile Data Handling
- **Sensitive Information**: Handles health data, emergency contacts, and personal information
- **Field Filtering**: Excludes system fields during data operations
- **Context Isolation**: Ensures profile data is properly scoped to partner company context

## Performance Considerations

### Query Optimization
- **Composite Index Usage**: Leverages (userUUID, partnerCompanyUUID) for fast lookups
- **Strategic Field Selection**: Different select strategies for different use cases
- **Batch File Operations**: Parallel creation of file sharing entries
- **Pagination Support**: Efficient large dataset handling

### Memory Management
- **Selective Loading**: Loads only required fields based on operation type
- **Relation Control**: Strategic loading of relationships to prevent N+1 queries
- **Transaction Efficiency**: Minimizes transaction scope for better performance

## Error Handling

### Validation Strategy
- **Entity Existence**: Validates all referenced entities exist before operations
- **Data Integrity**: Ensures profile data consistency during merging operations
- **Relationship Validation**: Validates job title and team assignments

### Exception Management
- **Not Found Handling**: Proper error messages for missing entities
- **Transaction Safety**: Appropriate error handling within transaction contexts
- **Cascade Error Handling**: Proper handling of cascade delete scenarios

## Usage Patterns

### Creating Permission Profiles
```typescript
// Create profile with full data merging
const profile = await createPartnerCompanyPermissionProfile({
  userUUID: 'user-uuid',
  partnerCompanyUUID: 'company-uuid',
  jobTitleUUID: 'job-title-uuid',
  teamUUID: 'team-uuid',
  state: PERMISSION_STATE.ALLOWED,
  affiliation: 'Department Name'
}, queryRunner);
```

### Searching Profiles
```typescript
// Search with filtering and pagination
const { partnerCompanyPermissionProfile, count } = await searchPartnerCompanyPermissionProfile({
  partnerCompanyUUID: 'company-uuid',
  keyword: 'john',
  state: PERMISSION_STATE.ALLOWED,
  page: 0,
  count: 20
});
```

### Emergency Communication
```typescript
// Get profiles for emergency notifications
const profiles = await findForSendEmergencySiren([
  { userUUID: 'user1-uuid', partnerCompanyUUID: 'company-uuid' },
  { userUUID: 'user2-uuid', partnerCompanyUUID: 'company-uuid' }
], queryRunner);
```

### Profile Updates
```typescript
// Update existing profile with permission sync
const updatedProfile = await upsertPartnerCompanyPermission(
  existingProfile,
  updatedPermission,
  {
    userName: 'New Name',
    phone: { phone: '+821012345678', locale: 'KR' },
    teamUUID: 'new-team-uuid'
  },
  queryRunner
);
```

## Testing Strategy

The module includes comprehensive test coverage:
- **Controller Tests**: API endpoint validation
- **Service Tests**: Business logic and data merging validation
- **Integration Tests**: Cross-system functionality verification

## Reconstruction Guidelines

To recreate this module:

1. **Entity Design**:
   - Inherit from `HongTongPermissionProfileEntity`
   - Implement composite primary key (userUUID, partnerCompanyUUID)
   - Set up proper CASCADE relationships with User and PartnerCompany

2. **Data Merging Logic**:
   - Implement selective field copying from user profiles
   - Integrate permission data from partner company permissions
   - Handle relationship assignments (team, job title)
   - Set up default affiliation logic

3. **File Sharing System**:
   - Implement automatic file sharing during profile creation
   - Handle file type transformations
   - Support batch file sharing operations
   - Filter files by context appropriately

4. **Search Infrastructure**:
   - Build condition builder for dynamic WHERE clauses
   - Implement pagination support
   - Add keyword search capabilities
   - Support state-based filtering

5. **Emergency Communication**:
   - Create optimized query selectors
   - Support batch operations
   - Ensure minimal data transfer for performance

6. **Transaction Support**:
   - Add QueryRunner support to all operations
   - Ensure atomic operations across file sharing
   - Implement proper error handling and rollback

This module exemplifies a sophisticated data management system that combines multiple data sources while maintaining performance, consistency, and proper integration with related systems in a complex enterprise application.