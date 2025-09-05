# HongTong API Database Schema Documentation

## Overview

The HongTong API (현장통) employs a **dual-database architecture** combining MySQL and MongoDB to manage Korea's construction industry data at scale. The system supports 625,000+ construction workers across multiple organizational hierarchies while ensuring compliance with Korean construction laws including 중대재해처벌법 (Critical Accident Punishment Act).

## Architecture Summary

- **MySQL Database**: 76 TypeORM entities handling relational data, user management, permissions, and attendance tracking
- **MongoDB Database**: 60+ schemas for documents, safety records, announcements, and complex form data
- **Dual-DB Strategy**: MySQL for structured relationships, MongoDB for flexible document storage
- **Custom Migration System**: Resource-specific DataSource configurations with template data initialization
- **Compliance Focus**: Audit trails, safety compliance, and immutable records for legal requirements

## Database Configuration

### MySQL Configuration
```typescript
// src/database/database.config.ts
{
  type: 'mysql',
  poolSize: 20,
  maxQueryExecutionTime: 15000, // 15 seconds for long operations
  timezone: '+00:00',
  legacySpatialSupport: false, // ST_AsText for MySQL 8.0+
  entities: [__dirname + '/../**/*.entity{.ts,.js}']
}
```

### MongoDB Configuration
- Collection-based organization with discriminators
- 2dsphere indexing for geospatial data
- Automatic timestamps and schema validation
- Document array support for nested structures

## Core Entity Hierarchy

### Base Entity Classes

#### TypeORM Base Entities (MySQL)
```typescript
// src/base/remoBaseEntity.ts

// Standard base with UUID, timestamps
RemoBaseEntity
├── id: number (PK)
├── uuid: string (Unique)
├── createdAt: Date
└── updatedAt: Date

// With soft delete capability
RemoBaseParanoidEntity extends RemoBaseEntity
└── deletedAt: Date

// With optimistic locking
RemoBaseParanoidVersioningEntity extends RemoBaseParanoidEntity
└── version: number
```

#### MongoDB Base Schema
```typescript
// src/base/remoBaseSchema.ts
RemoBaseSchema
├── createdAt: Date (auto)
├── updatedAt: Date (auto)
└── deletedAt?: Date (soft delete)
```

### Specialized Base Entities

#### HongTong Business Entities
```typescript
// src/base/hongTongBaseEntity.ts

// Permission management base
HongTongPermissionEntity
├── state: PERMISSION_STATE (REQUESTED/ALLOWED/DISALLOWED)
├── role: TRole (permission level)
└── jobTitle: JobTitle (relationship)

// Profile management with health/emergency data
HongTongPermissionProfileEntity
├── state: PERMISSION_STATE
├── phone: string
├── locale: string
├── name?: string
├── birthDay?: Date
├── gender?: GENDER_ENUM
├── nationality?: string
├── address?: string
├── emergencyContact*: string/gender/relation/phone
├── bloodType?: BLOOD_TYPE_ENUM
├── healthData: bloodPressure/diseases/smoking/drinking
├── profileImg?: string (S3 URL)
├── signature?: string (S3 URL)
└── jobTitle: JobTitle (relationship)

// Attendance tracking with GPS and time zones
HongTongAttendanceEntity
├── attendanceDateLocal: Date (PK - local timezone)
├── attendanceTime: Date (precision 6)
├── attendanceDateUTC: Date (search field)
├── leaveWorkTime?: Date (precision 6) 
├── leaveWorkDateUTC?: Date (search field)
├── affiliatedCompany: string
├── note: ATTENDANCE_NOTE
├── attendanceApproved: boolean
├── isFirstAttendance: boolean
├── role: TRole
└── timeZone: TIME_ZONE

// Attendance counting and statistics
HongTongAttendanceCountEntity
├── targetDay: Date (PK - local timezone)
├── targetDayUTC: Date (search field)
├── counting: number (total)
├── administratorCounting: number (OWNER/CO_OWNER/MANAGER)
├── commonMemberCounting: number (COMMON_MEMBER)
├── firstAttendance*Counting: number (new workers)
├── elderly*Counting: number (age-based tracking)
├── leaveWork*Counting: number (departure tracking)
└── *AccidentCounting: number (accident-related departures)
```

## Core Business Domain Entities

### 1. User Management System

#### User Entity (Central Identity)
```typescript
// src/handler/users/entities/user.entity.ts
User extends RemoBaseParanoidEntity
├── phone: string (unique ID)
├── password?: string
├── locale: string
├── state: USER_STATE
├── deviceTokens: android/web/apple
├── isAdmin: boolean
├── adminRole?: 'ADMIN' | 'SALES_MANAGER'
└── Relationships:
    ├── profile: Profile (OneToOne)
    ├── contractor: Contractor (OneToOne)
    ├── partnerCompanyList: PartnerCompany[] (OneToMany)
    ├── teamList: Team[] (OneToMany)
    ├── tongPlaceList: TongPlace[] (OneToMany)
    ├── *PermissionList: Various permission arrays
    ├── *AttendanceList: Various attendance arrays
    ├── fileList: File[] (OneToMany)
    └── *CreateTongPlaceTransactions: Request/review arrays
```

#### Profile Entity (Personal Details)
```typescript
// src/handler/profiles/entities/profile.entity.ts
Profile extends RemoBaseParanoidVersioningEntity
├── name: string
├── birthDay?: Date
├── gender?: GENDER_ENUM
├── nationality?: string
├── address/addressDetail: string
├── representativeIndustry?: string
├── career?: number (years)
├── emergencyContact*: comprehensive emergency contact info
├── healthProfile: bloodType/smoking/drinking/bloodPressure/diseases
├── profileImg/signature: S3 URLs with thumbnails
├── careerDisclosureStatus: boolean
└── owner: User (OneToOne)
```

### 2. Organizational Structure

#### TongPlace Entity (Construction Sites)
```typescript
// src/handler/tong-places/entities/tong-place.entity.ts
TongPlace extends RemoBaseParanoidVersioningEntity
├── Core Information:
│   ├── state: TongPlaceStateType (NOT_STARTED/IN_OPERATION/COMPLETED/STOPPED)
│   ├── allowState: PERMISSION_STATE
│   ├── allowStateSorting: number (for UI sorting)
│   ├── initializationState: INITIALIZATION_STATE
│   ├── industryClassification: TONG_PLACE_INDUSTRY
│   ├── name: string
│   ├── placeImg?: string (S3 URL)
│   └── businessRegisterNumberImg?: string (S3 URL)
├── Construction Details:
│   ├── placeClassification: TONG_PLACE_CONTRACTOR
│   ├── contractorName?: string
│   ├── affiliatedCompany?: string
│   ├── businessRegisterNumber?: string
│   ├── dunsNumber?: string (D-U-N-S identification)
│   ├── constructionStartDate: Date
│   ├── constructionEndDate: Date
│   ├── constructionType: TONG_PLACE_TYPE
│   └── constructionAmount: number (million KRW)
├── Location & Contact:
│   ├── address/addressDetail: string
│   ├── longitude/latitude: decimal(11,8)/(10,8)
│   ├── tongPlaceNumber: string
│   └── locale: string (default: ko-KR)
├── System Configuration:
│   ├── timeZoneLocale: TIME_ZONE (default: Asia/Seoul)
│   ├── useSystemLeave: boolean
│   └── workersCompensationClaimNumber?: string
└── Relationships:
    ├── owner: User (ManyToOne)
    ├── tongPlacePermissionList: TongPlacePermission[] (OneToMany)
    ├── tongPlaceAttendanceList: TongPlaceAttendance[] (OneToMany)
    ├── tongPlacePermissionProfileList: TongPlacePermissionProfile[] (OneToMany)
    ├── tongPlaceAttendanceCountList: TongPlaceAttendanceCount[] (OneToMany)
    ├── contractor: Contractor (ManyToOne, CASCADE)
    ├── consortium: Consortium (ManyToOne)
    ├── tongPlaceJobTitleList: TongPlaceJobTitle[] (OneToMany)
    ├── payments: Payment[] (OneToMany)
    ├── partnerCompanyJoinToTongPlaceList: PartnerCompanyJoinToTongPlace[] (OneToMany)
    ├── tongPlaceTeamList: TongPlaceTeam[] (OneToMany)
    ├── approvalLineList: ApprovalLine[] (OneToMany)
    ├── majorCategories: TongPlaceRiskMajorCategory[] (OneToMany)
    └── createTongPlaceTransaction: CreateTongPlacesTransactionEntity (OneToOne)
```

#### Contractor Entity (Construction Companies)
```typescript
// src/handler/contractors/entities/contractor.entity.ts
Contractor extends RemoBaseParanoidVersioningEntity
├── Company Information:
│   ├── name: string
│   ├── allowState: PERMISSION_STATE
│   ├── initializationState: INITIALIZATION_STATE
│   ├── address/addressDetail?: string
│   ├── longitude/latitude?: decimal precision coordinates
│   ├── email/tel/phone?: string
│   ├── locale?: string
│   └── timeZoneLocale: TIME_ZONE
├── Business Registration:
│   ├── businessRegisterNumber: string (unique)
│   ├── dunsNumber?: string
│   ├── logoImg?: string (S3 URL)
│   ├── businessRegisterNumberImg?: string (S3 URL)
│   └── requestBusinessRegisterNumberImg?: string (pending approval)
└── Relationships:
    ├── owner: User (OneToOne)
    ├── contractorPermissionList: ContractorPermission[] (OneToMany)
    ├── contractorAttendanceList: ContractorAttendance[] (OneToMany)
    ├── contractorPermissionProfileList: ContractorPermissionProfile[] (OneToMany)
    ├── contractorAttendanceCountList: ContractorAttendanceCount[] (OneToMany)
    ├── partnerCompanyList: PartnerCompany[] (OneToMany)
    ├── tongPlaceList: TongPlace[] (OneToMany)
    ├── requestConsortiumList: Contractor[] (OneToMany)
    ├── acceptConsortiumList: Contractor[] (OneToMany)
    ├── contractorJobTitleList: ContractorJobTitle[] (OneToMany)
    ├── contractorTeamList: ContractorTeam[] (OneToMany)
    ├── majorCategories: ContractorRiskMajorCategory[] (OneToMany)
    └── requestCreateTongPlaceTransactions: CreateTongPlacesTransactionEntity[] (OneToMany)
```

### 3. Permission & Role System

The system implements a hierarchical role-based access control (RBAC) with multi-organizational support:

#### Role Hierarchy
```typescript
// USER_TYPE enum defines role hierarchy
├── ADMIN (시스템 관리자)
├── SALES_MANAGER (영업 관리자)  
├── OWNER (소유자)
├── CO_OWNER (공동 소유자)
├── MANAGER (관리자)
└── COMMON_MEMBER (일반 근로자)
```

#### Permission Entities Pattern
Each organizational level has its own permission system:

```typescript
// Pattern: {Organization}Permission extends HongTongPermissionEntity
├── TongPlacePermission (현장 권한)
├── ContractorPermission (시공사 권한)
├── PartnerCompanyPermission (협력사 권한)
└── TeamPermission (팀 권한)

// Each permission entity includes:
├── state: PERMISSION_STATE
├── role: TRole
├── user: User (ManyToOne)
├── provider: User (ManyToOne) - who granted the permission
├── organization: {TongPlace|Contractor|PartnerCompany|Team} (ManyToOne)
└── jobTitle: JobTitle (ManyToOne)
```

#### Permission Profile Pattern
```typescript
// Pattern: {Organization}PermissionProfile extends HongTongPermissionProfileEntity
├── TongPlacePermissionProfile
├── ContractorPermissionProfile
├── PartnerCompanyPermissionProfile
└── TeamPermissionProfile

// Each profile includes complete personal data:
├── Basic Info: name, birthDay, gender, nationality, address
├── Emergency Contact: comprehensive emergency contact details
├── Health Profile: blood type, smoking, drinking, blood pressure, diseases
├── Media: profileImg, signature (S3 URLs with thumbnails)
├── Organization relationship
└── jobTitle: JobTitle
```

### 4. Attendance Tracking System

The attendance system provides GPS-verified, timezone-aware tracking with comprehensive statistics:

#### Attendance Entities by Organization
```typescript
// Pattern: {Organization}Attendance extends HongTongAttendanceEntity
├── TongPlaceAttendance (현장 출근)
├── ContractorAttendance (시공사 출근)
├── PartnerCompanyAttendance (협력사 출근)
└── TeamAttendance (팀 출근)

// TongPlaceAttendance (most comprehensive)
├── Base Attendance Fields (from HongTongAttendanceEntity)
├── affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE
├── Filter Fields: contractorUUID, partnerCompanyUUID, contractorRole, partnerCompanyRole
├── user: User (ManyToOne, PK component)
├── tongPlace: TongPlace (ManyToOne, PK component, CASCADE)
├── attendanceAccident: AttendanceAccident (OneToOne, CASCADE)
├── jobTitle: JobTitle (ManyToOne)
└── team: Team (ManyToOne)
```

#### Attendance Information & Counting
```typescript
// Pattern: {Organization}AttendanceInfo extends HongTongAttendanceInfoEntity
├── firstAttendanceTime/lastAttendanceTime: timestamp(6)
├── attendanceApproved/isFirstAttendance: boolean flags
├── affiliatedCompany: string
├── role: TRole
└── organization + user relationships

// Pattern: {Organization}AttendanceCount extends HongTongAttendanceCountEntity
├── Comprehensive daily statistics by role and age
├── targetDay/targetDayUTC: Date (PK/search)
├── Various counting fields:
│   ├── Total: counting
│   ├── By Role: administratorCounting, commonMemberCounting
│   ├── First Time: firstAttendance*Counting
│   ├── Elderly Workers: elderly*Counting
│   ├── Leave Tracking: leaveWork*Counting
│   └── Accidents: *AccidentCounting
```

### 5. Job Titles & Teams

#### JobTitle Entity (직책/직종)
```typescript
// src/handler/job-titles/entities/job-title.entity.ts
JobTitle extends RemoBaseParanoidVersioningEntity
├── position?: string (직책)
├── occupation?: string (직종)  
├── category: JOB_TITLE_CATEGORY (POSITION/ARCHITECTURE/CIVIL_ENGINEERING/PLANT)
├── default: boolean (system default vs custom)
└── Relationships: Used across all permission/attendance entities
```

#### Team Entity (팀 관리)
```typescript
// src/handler/teams/entities/team.entity.ts  
Team extends RemoBaseParanoidVersioningEntity
├── name: string
├── allowState: PERMISSION_STATE
├── initializationState: INITIALIZATION_STATE
├── default: boolean
├── owner: User (OneToOne)
└── Relationships:
    ├── teamPermissionList: TeamPermission[]
    ├── teamAttendanceList: TeamAttendance[]
    ├── teamPermissionProfileList: TeamPermissionProfile[]
    ├── teamAttendanceCountList: TeamAttendanceCount[]
    └── Various organization-specific team relationships
```

## MongoDB Document Schemas

### 1. Document Management System

#### Risk Assessment Documents
```typescript
// src/handler/documents/schemas/risk-assessment-document.schema.ts
RiskAssessmentDocument extends RemoBaseSchema
├── Document Metadata:
│   ├── kind: RiskAssessmentDocumentKindType (discriminator)
│   ├── isSingleTongPlaceDocument: boolean
│   ├── approvalLine: ApprovalLineDocument (embedded)
│   ├── isApproved: boolean
│   ├── authorName: string
│   └── jobTitle?: string
├── Organizational Context:
│   ├── contractor?: ContractorDocument (embedded)
│   ├── partnerCompany?: PartnerCompanyDocument (embedded)
│   └── tongPlace: TongPlaceDocument (embedded)
├── Time Period:
│   ├── startedAt: Date
│   └── endedAt: Date
└── Document Discriminators:
    ├── FirstRiskAssessmentDocument
    ├── OccasionalRiskAssessmentDocument
    ├── RegularRiskAssessmentDocument
    ├── TBMDocumentSchema
    ├── WorkPlanForVehicleOperationsDocumentSchema
    └── RiskAssessmentMeetingRecordDocumentSchema
```

#### Safety Education Documents
```typescript
// src/handler/safety-educations/schemas/safety-education.schema.ts
SafetyEducationSchema extends RemoBaseSchema
├── Organizational Context:
│   ├── contractor?: ContractorDocument
│   ├── partnerCompany?: PartnerCompanyDocument
│   ├── tongPlace: TongPlaceDocument
│   └── approvalLine: ApprovalLineDocument
├── Education Details:
│   ├── educationCategory: SafetyEducationCategoryType
│   ├── educationCategorySub: string
│   ├── userInputEducationCategory?: string
│   ├── educationDate: Date
│   ├── educationTimes: SafetyEducationTimeDocument[] (array, validated length)
│   ├── educationTarget: string
│   ├── educationInstructor: string
│   ├── targetTypeOfWork: string
│   └── educationContent: string
├── Method & Location:
│   ├── educationalMethod: SafetyEducationMethodType
│   └── placeOfEducation: string
├── Additional Data:
│   ├── safetyEducationMetaData: SafetyEducationMetaDataDocument[] (validated array)
│   ├── notes?: SimpleTextItemDocument[] (optional array)
│   ├── safetyEducationImages?: string[] (S3 URLs, max length validated)
│   └── attachments?: DefaultFileDocument[] (embedded files, max length validated)
├── Approval & Authoring:
│   ├── authorName: string
│   ├── jobTitle: string
│   └── isApproved: boolean
```

### 2. Embedded Schema Patterns

#### Geographic Data (Contractors)
```typescript
// MongoDB 2dsphere indexing for geospatial queries
contractorCoordinated: {
  type: "Point",
  coordinates: [longitude, latitude] // [Number, Number]
}
// Indexed with: schema.index({ contractorCoordinated: '2dsphere' });
```

#### Approval Lines (Embedded in Documents)
```typescript
ApprovalLine Schema:
├── Approval workflow embedded in documents
├── Multi-step approval process
└── Role-based approval requirements
```

#### File Management
```typescript
DefaultFileSchema:
├── S3-based file storage
├── MIME type validation
├── File size constraints
└── Embedded in document attachments
```

## Migration System Architecture

### Custom Migration Strategy

The system uses resource-specific DataSource configurations for migrations:

```typescript
// Migration DataSources
├── database-migration-job-title.datasource.ts
├── database-migration-risk-category.datasource.ts
├── database-migration-safety-education-meta-data.datasource.ts
├── database-migration-subscribe-plan.datasource.ts
└── database-migration-team.datasource.ts
```

### Migration Commands Pattern
```bash
# Pattern: yarn {resource}:{action}{Environment}
├── yarn jobTitle:saveLocal         # Run job title migrations
├── yarn team:saveLocal            # Run team migrations  
├── yarn riskCategory:saveLocal    # Run risk category migrations
├── yarn subscribePlan:saveLocal   # Run subscription migrations
└── yarn safetyEducationMetaData:saveLocal # Run safety education migrations
```

### Template Data Management

Migrations include template data initialization:

```typescript
// Example: job-title.migration.ts
├── Loads JSON template files
├── Creates default job positions and occupations
├── Supports rollback operations
├── Handles long-running operations (15+ second timeout)
└── Categories: POSITION, ARCHITECTURE, CIVIL_ENGINEERING, PLANT
```

## Dual Database Strategy

### MySQL Use Cases
- **Structured Relationships**: User hierarchies, permissions, organizational structures
- **ACID Transactions**: Critical operations like attendance tracking, payment processing
- **Complex Queries**: Multi-table joins, statistical analysis, reporting
- **Referential Integrity**: Foreign key constraints, cascading operations
- **Indexing**: Performance-critical lookups, user authentication

### MongoDB Use Cases  
- **Document Storage**: Risk assessments, safety education records, announcements
- **Flexible Schemas**: Form data that varies by industry/organization
- **File Attachments**: Embedded file metadata with S3 references
- **Geospatial Data**: 2dsphere indexing for location-based queries
- **Audit Trails**: Immutable document history for compliance

### Cross-Database Patterns
```typescript
// MySQL entities reference MongoDB documents via UUID
├── MySQL Entity stores document UUID
├── MongoDB document embeds MySQL entity snapshots for performance
├── Event-driven synchronization between databases
└── Eventual consistency model for non-critical data
```

## Performance Optimization

### Database Configuration
- **MySQL Pool Size**: 20 connections
- **Query Timeout**: 15 seconds for template operations
- **Timezone Handling**: UTC+0 with local timezone conversion
- **Spatial Support**: ST_AsText for MySQL 8.0+ compatibility

### Indexing Strategy
```sql
-- TypeORM automatic indexes
CREATE INDEX ON each_table (createdAt);
CREATE INDEX ON each_table (updatedAt);  
CREATE INDEX ON each_table (deletedAt);
CREATE INDEX ON each_table (version);

-- Business logic indexes
CREATE UNIQUE INDEX ON user (phone);
CREATE UNIQUE INDEX ON contractor (businessRegisterNumber);
CREATE INDEX ON attendance_entities (attendanceDateUTC);
CREATE INDEX ON attendance_entities (leaveWorkDateUTC);
```

### MongoDB Indexing
```javascript
// Geospatial indexing
db.contractors.createIndex({ "contractorCoordinated": "2dsphere" });

// Compound indexes for document queries
db.riskassessmentdocuments.createIndex({ 
  "tongPlace.uuid": 1, 
  "createdAt": -1 
});
```

## Compliance & Audit Features

### Korean Construction Law Compliance

#### 중대재해처벌법 (Critical Accident Punishment Act)
- **Immutable Audit Trails**: All attendance and safety records preserved
- **Real-time Safety Monitoring**: GPS-verified attendance with accident tracking  
- **Mandatory Safety Education**: Structured safety education documentation
- **Risk Assessment Documentation**: Comprehensive risk assessment workflows
- **Emergency Response**: Emergency contact systems and accident reporting

### Data Retention & Archival
- **Soft Delete Pattern**: `deletedAt` timestamp preservation
- **Version Control**: Optimistic locking with version numbers
- **Document History**: Immutable document versions
- **Backup Strategy**: MongoDB dump/restore utilities for compliance

## Backup & Recovery Strategy

### MongoDB Backup
```bash
# Environment-specific backup commands
yarn dumpMongo:local     # Local environment backup
yarn dumpMongo:test      # Test environment backup
yarn restoreMongo:local  # Local environment restore  
yarn restoreMongo:test   # Test environment restore
```

### MySQL Backup
- TypeORM migration system provides schema versioning
- Data backup handled through standard MySQL procedures
- Point-in-time recovery capabilities for compliance requirements

## Security Considerations

### Data Protection
- **UUID-based Identities**: No sequential ID exposure
- **Role-based Access Control**: Multi-level permission hierarchy
- **Soft Delete**: Data preservation for audit requirements
- **File Security**: S3-based storage with controlled access
- **Phone Number Authentication**: Korean mobile number verification

### Privacy Compliance
- **Personal Data Encryption**: Health records, emergency contacts
- **Consent Management**: Explicit consent tracking for data processing
- **Data Localization**: Korea-specific locale and timezone handling
- **GDPR Considerations**: Right to be forgotten via soft delete

## Conclusion

The HongTong API database architecture represents a sophisticated dual-database solution designed specifically for Korea's construction industry. The combination of MySQL's relational strengths with MongoDB's document flexibility provides:

1. **Scalability**: Supports 625,000+ active users with real-time attendance tracking
2. **Compliance**: Meets Korean construction law requirements with comprehensive audit trails
3. **Flexibility**: Accommodates diverse organizational structures and document types
4. **Performance**: Optimized indexing and connection pooling for high concurrency
5. **Maintainability**: Clear separation of concerns with resource-specific migrations

The system's strength lies in its careful balance between structured data management and flexible document storage, ensuring both operational efficiency and regulatory compliance in Korea's complex construction industry landscape.