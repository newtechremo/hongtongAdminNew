# TongPlace Permission Profiles Module Documentation

## Component Overview

The **TongPlace Permission Profiles** module is a P1 (core business functionality) component that manages detailed user profile information at the workspace level within the HongTong construction site management system. This module extends the basic permission system by providing comprehensive profile data, file management, and document handling capabilities for users working at specific construction sites.

**Module Location:** `./src/handler/tong-place-permission-profiles/`  
**Priority:** P1 - Core Business Functionality  
**Domain:** Permission Profile Management

## Purpose and Scope

### Primary Purpose
- Manage comprehensive user profile data at the TongPlace (construction site) level
- Handle user documentation, certificates, and file uploads for site-specific work
- Provide detailed profile information including personal, health, and emergency contact data
- Enable document management and agreement handling for site compliance
- Support profile synchronization across different organizational contexts

### Business Context
In construction site management, each worker needs detailed profile information specific to each site they work on. This includes:
- Personal information and contact details
- Health status and emergency contacts  
- Safety certificates and training documentation
- Site-specific agreements and compliance documents
- Profile images and digital signatures
- Job titles and team assignments per site

## Technical Architecture

### Module Structure
```
tong-place-permission-profiles/
├── tong-place-permission-profiles.module.ts           # NestJS module definition
├── tong-place-permission-profiles.controller.ts       # REST API endpoints (1220+ lines)
├── tong-place-permission-profiles.service.ts          # Business logic implementation (1420+ lines)
├── tong-place-permission-profiles.provider.ts         # Database repository provider
├── constants/                                         # Selection constants and configurations
│   ├── tong-place-permission-profile.default-select.ts
│   └── tong-place-permission-profile.relation-select.ts
├── entities/                                          # TypeORM entity definitions
│   └── tong-place-permission-profile.entity.ts
├── responses/                                         # API response type definitions
│   ├── synchronization-permission-profile.success.response.ts
│   ├── tong-place-permission-profile-with-file.success.response.ts
│   ├── tong-place-permission-profile-with-total-count.success.response.ts
│   └── tong-place-permission-profile.success.response.ts
├── utils/                                             # Utility functions and helpers
│   ├── searchTongPlacePermissionByKeywordConditionBuilder.ts
│   └── tong-place-permission-profile-files-create.ts
└── test files                                         # Unit and integration tests
    ├── tong-place-permission-profiles.controller.spec.ts
    └── tong-place-permission-profiles.service.spec.ts
```

### Entity Design

#### TongPlacePermissionProfile Entity
**Base Class:** `HongTongPermissionProfileEntity` (extends `RemoBaseWIthOutPKParanoidEntity`)

**Composite Primary Key Structure:**
- `userUUID` (string) - References User entity
- `tongPlaceUUID` (string) - References TongPlace entity

**Additional Key Fields:**
- `contractorUUID?: string` - Reference to contractor organization (nullable)
- `partnerCompanyUUID?: string` - Reference to partner company organization (nullable)

**Relationships:**
- `user: User` - The user this profile belongs to (CASCADE delete)
- `tongPlace: TongPlace` - The construction site (CASCADE delete)
- `team: Team` - Optional team assignment
- `jobTitle: JobTitle` - Optional job title assignment
- `fileShareTongPlacePermissionProfileList: FileShareTongPlacePermissionProfile[]` - Associated files

**Inherited from HongTongPermissionProfileEntity:**
- Comprehensive personal information fields (name, phone, birthDay, gender, nationality)
- Address information (address, addressDetail)
- Professional information (representativeIndustry, career, affiliation)
- Emergency contact information (emergencyContactName, emergencyContactPhone, etc.)
- Health information (bloodType, underlyingDiseases, bloodPressure)
- Lifestyle information (dailySmoking, weeklyDrinking, oneTimeAlcoholDrink)
- Media files (profileImg, profileImg_thumbnail, signature, signature_thumbnail)
- Audit fields (createdAt, updatedAt, deletedAt)
- Permission state management

## Core Implementation Details

### Service Layer (`TongPlacePermissionProfilesService`)

#### Major Service Categories

**1. Profile Lifecycle Management**
- `createTongPlacePermissionProfile()` - Creates profile with data inheritance from user profile
- `findOneTongPlacePermissionProfile()` - Basic profile retrieval
- `findOneTongPlacePermissionProfileWithFiles()` - Profile with file relationships
- `upsertTongPlacePermission()` - Creates or updates profile atomically
- `updateTongPlacePermissionProfile()` - Updates existing profile with validation

**2. File Management Integration**
- Automatic file sharing when creating profiles
- Support for multiple file types (OTHER_FILE, BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE)
- File limit enforcement (max 10 other files)
- Cascade file sharing to permission profiles

**3. Advanced Search and Query**
- `searchWorkerTongPlacePermissionProfile()` - Worker search with filtering
- `searchTongPlacePermissionProfileWithResourceUUID()` - Resource-based search
- Keyword-based search with multiple field matching
- Complex filtering by health status, age, job title, organization

**4. Multi-Organization Support**
- `findContractorParticipantParticipatedTongPlacePermissionProfiles()` - Contractor-specific profiles
- `findPartnerCompanyParticipantParticipatedTongPlacePermissionProfiles()` - Partner company profiles
- `findTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuard()` - Authorization context queries

#### Advanced Query Building

The service uses sophisticated query builders for complex search scenarios:

```typescript
// Worker search with multiple filter conditions
async searchWorkerTongPlacePermissionProfile(
  query: GetWorkerTongPlacePermissionProfileQueryDto,
  withDeleted?: boolean,
  select?: FindOptionsSelect<TongPlacePermissionProfile>,
  queryRunner?: QueryRunner,
) {
  const whereBuilder = new SearchWorkerTongPlacePermissionByKeywordConditionBuilder();
  
  // Build complex where conditions
  whereBuilder.setTongPlaceCondition(query.tongPlaceUUID);
  if (query.contractorUUID) whereBuilder.setContractorCondition(query.contractorUUID);
  if (query.partnerCompanyUUID) whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
  if (query.jobTitleUUID) whereBuilder.setJobTitleCondition(query.jobTitleUUID);
  if (query.userState) whereBuilder.setUserStateCondition(query.userState);
  if (query.underlyingDiseases) whereBuilder.setUnderlyingDiseasesCondition(query.underlyingDiseases);
  if (query.elderly) whereBuilder.setElderlyCondition(query.elderly);
  if (query.keyword) whereBuilder.setKeywordFilterCondition(query.keyword);
  
  const where = whereBuilder.build();
  // Execute query with complex filtering
}
```

#### Data Inheritance and Sync Pattern

When creating a profile, the service implements sophisticated data inheritance:

```typescript
// Inherit from TongPlacePermission entity
Object.entries(tongPlacePermission).forEach(([key, value]) => {
  if (key === 'role' || key === 'uuid' || key.includes('edAt')) return;
  tongPlacePermissionProfile[key] = value;
});

// Inherit from User Profile entity
Object.entries(user.profile).forEach(([key, value]) => {
  if (key === 'id' || key === 'uuid' || key.includes('edAt') || key === 'fileList') return;
  tongPlacePermissionProfile[key] = value;
});
```

### Controller Layer (`TongPlacePermissionProfilesController`)

The controller provides a comprehensive set of endpoints covering multiple business scenarios:

#### Major API Endpoints

**1. Worker Search and Management**
- `GET /search/workers` - Worker search with role-based access control
- `GET /back-office/search/workers` - Admin-specific worker search
- `GET /search/workers-with-files` - Worker search including file information

**2. Profile Management**
- `GET /get-user-permission-profile` - Individual profile retrieval
- `PATCH /:tongPlacePermissionProfileUUID` - Profile update with file upload support

**3. Document and File Management**
- `POST /tong-place-file/:tongPlacePermissionProfileUUID` - Document upload
- `GET /agreement-form` - Agreement form template retrieval
- `GET /agreement/:fileUUID` - Agreement content retrieval

**4. Profile Synchronization**
- `POST /organizations/permission-profiles/tong-places/:tongPlaceUUID/synchronization` - Profile sync across organizations

#### Complex Authorization Logic

The controller implements sophisticated multi-level authorization:

```typescript
@Roles([
  RoleGuardDTOFactory.build('query', 'tongPlaceUUID', TongPlace, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 0,
    },
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 1,
    },
    TongPlace: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
      hierarchyStrength: 2,
    },
  }),
])
```

#### File Upload Processing

The controller handles complex file upload scenarios with validation:

```typescript
@UseInterceptors(
  FileFieldsInterceptor([
    { name: FILE_KEY_PROFILE_IMG, maxCount: 1 },
    { name: FILE_KEY_PROFILE_THUMBNAIL_IMG, maxCount: 1 },
    { name: FILE_KEY_SIGNATURE_IMG, maxCount: 1 },
    { name: FILE_KEY_SIGNATURE_THUMBNAIL_IMG, maxCount: 1 },
    { name: FILE_KEY_OTHER_FILES },
    { name: FILE_KEY_OTHER_FILE_THUMBNAILS },
  ]),
)
```

**File Processing Rules:**
- Profile and signature images require thumbnail versions
- Other files support batch upload with thumbnail matching
- File naming convention: `originalFile_thumbnail.extension`
- File count limits enforced (max 10 other files)
- S3 bucket routing based on file sensitivity (public vs private)

#### Integration with Attendance System

The controller integrates profile data with attendance information:

```typescript
// Attendance count integration
const userAttendanceCount = await this.tongPlaceAttendancesService
  .getTongPlaceAttendanceCountInRangeWithUserUUIDList(
    userUUIDList,
    findParams,
    attendanceQuery,
    queryRunner,
  );

// Add attendance count to profile data
tongPlacePermissionProfile.forEach((item) => {
  const attendanceCount = userAttendanceCount.filter(
    (countItem) => countItem.userUUID === item.userUUID,
  )[0];
  Object.assign(item, {
    attendanceCount: attendanceCount ? Number(attendanceCount.total) : 0,
  });
});
```

## Dependencies

### Internal Dependencies
**Core Infrastructure:**
- `RemoLoggerModule` - Structured logging system
- `DatabaseModule` - MySQL/TypeORM integration
- File management system integration

**Related Business Modules:**
- `TongPlacesService` - Workspace management
- `TongPlaceAttendancesService` - Attendance data integration
- `TongPlaceAttendanceInfosService` - Attendance information
- `ContractorsService` - Contractor entity access
- `PermissionsService` - Permission synchronization
- `ProfilesService` - User profile management
- `FilesService` - File management
- `FileShareTongPlacePermissionProfilesService` - File sharing
- `AgreementsService` - Document agreement handling

**AWS Integration:**
- `MulterService` - S3 file upload service
- `ConfigService` - Environment configuration

**Guard Services:**
- `JWTUserGuard` - JWT authentication
- `JWTBackOfficeAdminGuard` - Admin authentication
- `HealthStatusCheckGuard` - System health verification
- `EmergencySirenGuard` - Emergency state checking

### External Dependencies
**Framework:**
- `@nestjs/common` - Core NestJS functionality
- `@nestjs/swagger` - API documentation
- `@nestjs/platform-express` - File upload handling
- `typeorm` - Database ORM
- `class-validator` - DTO validation
- `class-transformer` - Data transformation

**File Processing:**
- `multer` - File upload middleware
- AWS S3 SDK - Cloud file storage

## Business Logic and Rules

### Profile Creation Rules

1. **Data Inheritance Hierarchy:**
   ```
   User Profile (base data)
     ↓
   TongPlace Permission (role-specific data)
     ↓
   TongPlace Permission Profile (site-specific enhanced data)
   ```

2. **File Sharing Automation:**
   - OTHER_FILE types automatically shared from user profile
   - BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE automatically shared
   - File type conversion (OTHER_FILE → TONG_PLACE_OTHER_FILE)

3. **Organization Assignment:**
   - `contractorUUID` set for contractor-affiliated profiles
   - `partnerCompanyUUID` set for partner company profiles
   - Both can be null for direct TongPlace assignments

### Search and Filtering Rules

1. **Health-Based Filtering:**
   - Underlying diseases filter (boolean)
   - Elderly filter (65+ years based on birthDay)
   - Blood pressure tracking

2. **Organizational Context:**
   - Role-based data access
   - Multi-organization visibility rules
   - Hierarchy strength enforcement

3. **Keyword Search Logic:**
   - Name matching with LIKE operator
   - Phone number matching
   - Affiliation matching
   - Multiple field OR conditions

### File Management Rules

1. **File Type Restrictions:**
   - Profile images: public S3 bucket
   - Signatures: private S3 bucket
   - Other files: private S3 bucket with 10-file limit

2. **File Replacement Logic:**
   - Existing files of same type replaced on new upload
   - Cascade deletion for file shares
   - Thumbnail requirement enforcement

3. **Agreement Handling:**
   - JSON validation for agreement templates
   - File association with agreements
   - Document type routing by FILE_ENUM

## Integration Points

### With Permission System
- Synchronized with `TongPlacePermissionsService`
- Role and state consistency maintenance
- Permission profile lifecycle coordination

### With File Management System
- Integration with `FilesService` for document handling
- File sharing through `FileShareTongPlacePermissionProfilesService`
- S3 storage management via `MulterService`

### With Attendance System
- Profile data enhancement with attendance counts
- Attendance info correlation for worker management
- Today's attendance context for profile synchronization

### With Agreement System
- Document compliance tracking through `AgreementsService`
- Agreement form template management
- JSON-based agreement validation

### With Multi-Organization Context
- Contractor profile management
- Partner company profile management
- Cross-organizational profile synchronization

## Advanced Features

### Profile Synchronization System

The module implements sophisticated profile synchronization across different organizational contexts:

```typescript
async synchronizationAllProfile(
  @Headers() headers: AuthorizationHeaderDTO,
  @Param() params: FindTongPlaceByTongPlaceUUIDParamsDto,
  @Req() req: Express.Request,
) {
  // Determine synchronization scope based on attendance context
  if (tongPlaceAttendance.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
    paramDto.scopeParamList.push(new SynchronizationProfileScopeDto({
      scope: 'ContractorPermissionProfile',
    }));
  } else if (tongPlaceAttendance.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY) {
    paramDto.scopeParamList.push(new SynchronizationProfileScopeDto({
      scope: 'PartnerCompanyPermissionProfile',
    }));
  } else {
    paramDto.scopeParamList.push(new SynchronizationProfileScopeDto({
      scope: 'TongPlacePermissionProfile',
    }));
  }
}
```

### Advanced Query Optimization

The service implements complex query optimization for large-scale worker searches:

```typescript
// MySQL GROUP BY compatibility handling
private getDistinctUserSelectQuery(alias: string) {
  return [` ${alias}.user, ${alias}.team, ${alias}.jobTitle, ${alias}.tongPlace`]
    .concat(...this.tongPlacePermissionProfileSelectKeys.map((key) => {
      const defaultKey = `${alias}.${key}`;
      return defaultKey;
    }))
    .join(',');
}

// Dynamic select query building
private getPreparedAddSelectTasks() {
  return generateAddSelectTasksForTypeORM([
    { constructor: TongPlacePermissionProfile, selectKeys: this.tongPlacePermissionProfileSelectKeys },
    { constructor: User, selectKeys: this.userSelectKeys },
    { constructor: Team, selectKeys: this.teamSelectKeys },
    { constructor: JobTitle, selectKeys: this.jobTitleSelectKeys },
  ]);
}
```

### Health and Safety Integration

The module provides comprehensive health and safety data management:

1. **Health Screening:**
   - Blood pressure tracking (highest/lowest)
   - Underlying diseases flag
   - Blood type recording
   - Lifestyle factors (smoking, drinking)

2. **Age-Based Filtering:**
   - Elderly worker identification (65+ years)
   - Age-based safety considerations
   - Demographic reporting

3. **Emergency Contact Management:**
   - Emergency contact relationship tracking
   - Multi-locale emergency contact support
   - Gender and locale-specific contact information

## Technical Specifications

### Database Schema
**Table:** `tong_place_permission_profile`

**Primary Key:** Composite (userUUID, tongPlaceUUID)
**Indexes:**
- Primary: (userUUID, tongPlaceUUID)
- Foreign Key: userUUID → users.uuid (CASCADE)
- Foreign Key: tongPlaceUUID → tong_places.uuid (CASCADE)
- Foreign Key: teamUUID → teams.uuid
- Foreign Key: jobTitleUUID → job_titles.uuid
- Optional: contractorUUID, partnerCompanyUUID for organizational context

### Query Performance
**Optimization Strategies:**
- Selective field loading using custom select configurations
- Pagination with optimized skip/take patterns
- Complex filtering with prepared query builders
- Relationship loading optimization for file associations

### File Storage Architecture
**S3 Integration:**
- Public bucket for profile images and thumbnails
- Private bucket for signatures and sensitive documents
- Prefix-based organization by user UUID
- Thumbnail generation and pairing requirements

## API Documentation

### Swagger Integration
The module provides extensive Swagger documentation including:

**Operation Classifications:**
- Worker management operations
- Profile lifecycle operations
- File and document operations
- Agreement and compliance operations

**Query Parameter Documentation:**
- Complex filter combinations
- Pagination parameters
- File upload specifications
- Agreement template formats

**Response Schema Documentation:**
- Profile data with relationship inclusion
- File association schemas
- Attendance integration schemas
- Error response specifications

## Error Handling

### Validation Errors
**File Validation:**
- Thumbnail pairing requirements
- File count limit violations
- File type restrictions
- Mobile phone number validation

**Profile Validation:**
- Emergency contact completeness
- Agreement JSON structure validation
- Profile data consistency checks

### Business Logic Errors
**Profile Management:**
- Profile not found scenarios
- Duplicate profile prevention
- Organization assignment conflicts

**File Management:**
- S3 upload failures
- File size and type restrictions
- File sharing cascade failures

## Reconstruction Guidelines

### Implementation Dependencies
1. **Base Entity System:**
   - Implement `HongTongPermissionProfileEntity` with comprehensive field set
   - Set up composite primary key handling
   - Configure soft delete and audit functionality

2. **File Management Integration:**
   - Implement S3-based file storage system
   - Set up file sharing relationships
   - Configure thumbnail processing pipeline

3. **Multi-Organization Support:**
   - Implement contractor and partner company reference handling
   - Set up organizational context switching
   - Configure role-based access across organizations

### Service Layer Implementation
1. **Query Builder System:**
   - Implement keyword-based search builders
   - Set up complex filtering condition builders
   - Configure pagination and sorting

2. **Profile Synchronization:**
   - Implement cross-organizational profile sync
   - Set up attendance context detection
   - Configure profile data inheritance patterns

### Controller Layer Implementation
1. **File Upload Processing:**
   - Implement multi-field file upload handling
   - Set up thumbnail pairing validation
   - Configure S3 upload routing

2. **Authorization Integration:**
   - Implement multi-level role checking
   - Set up hierarchy strength validation
   - Configure back-office admin access

## Performance Considerations

### Database Optimization
- Use selective field loading for large profile datasets
- Implement proper indexing for search fields (name, phone, affiliation)
- Optimize JOIN operations for file and relationship loading

### File Processing Optimization
- Implement thumbnail generation pipelines
- Use S3 bucket policies for appropriate access control
- Configure CDN integration for profile image delivery

### Search Performance
- Cache frequently used search filters
- Implement search result pagination
- Use database query optimization for complex filters

## Monitoring and Observability

### Profile Metrics
- Profile creation and update rates
- File upload success/failure rates
- Search query performance metrics

### Health and Safety Metrics
- Underlying diseases statistics
- Elderly worker counts
- Emergency contact completeness rates

### Integration Monitoring
- Attendance data correlation accuracy
- Profile synchronization success rates
- File sharing cascade performance

---

**Note:** This documentation represents the comprehensive analysis of the TongPlace Permission Profiles module as a P1 core business functionality component. The implementation demonstrates sophisticated profile management with file handling, multi-organizational support, health and safety integration, and complex search capabilities essential for comprehensive construction site worker management.