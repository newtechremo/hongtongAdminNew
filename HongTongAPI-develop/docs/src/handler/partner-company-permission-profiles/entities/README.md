# Partner Company Permission Profiles Entities

## Component Overview

**Path**: `./src/handler/partner-company-permission-profiles/entities`  
**Type**: Entity Directory  
**Priority**: P1 (Major Business Domain)  
**Domain**: Permission System - Partner Company Permission Profiles

This entities directory contains the core data model for partner company permission profiles, implementing a comprehensive user permission and profile system for partner company members with composite primary keys and rich relationship mapping.

## Architecture & Structure

### Files in Directory
```
entities/
└── partner-company-permission-profile.entity.ts
```

### Component Dependencies

#### Internal Dependencies
```typescript
// Base Entity Framework
'../../../base/hongTongBaseEntity'                          // HongTongPermissionProfileEntity

// Related Entity Dependencies
'../../partner-companies/entities/partner-company.entity'   // PartnerCompany
'../../users/entities/user.entity'                          // User  
'../../teams/entities/team.entity'                          // Team
'../../file-share-partner-company-permission-profiles/entities/...' // FileSharePartnerCompanyPermissionProfile
```

#### External Dependencies
```typescript
// TypeORM Framework
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm'

// NestJS API Documentation
import { ApiProperty } from '@nestjs/swagger'
```

### Integration Points
- **User Management System**: Links users to partner company roles
- **Partner Company System**: Associates profiles with specific companies
- **Team Management**: Optional team membership assignment
- **File Sharing System**: File access permissions through related entity
- **Base Permission Framework**: Inherits from HongTongPermissionProfileEntity

## Core Implementation Details

### PartnerCompanyPermissionProfile Entity

**Purpose**: Comprehensive permission profile for partner company members with detailed personal, professional, and health information

#### Entity Definition
```typescript
@Entity()
export class PartnerCompanyPermissionProfile extends HongTongPermissionProfileEntity {
  // Composite Primary Key
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  
  @Column({ name: 'partnerCompanyUUID', type: 'uuid', primary: true })
  partnerCompanyUUID: string;
  
  // Relationships...
}
```

#### Inheritance Hierarchy
```typescript
PartnerCompanyPermissionProfile
  └── extends HongTongPermissionProfileEntity
      └── extends HongTongPermissionEntity
          └── extends RemoBaseWIthOutPKParanoidEntity
              └── contains: uuid, createdAt, updatedAt, deletedAt, state, role, jobTitle
```

### Composite Primary Key Design

**Strategy**: Uses two UUIDs as composite primary key
```typescript
// Primary Key Components
userUUID: string;           // Links to specific user
partnerCompanyUUID: string; // Links to specific partner company
```

**Business Logic**:
- One user can have different permission profiles across multiple partner companies
- Each user-company combination has unique permission profile
- Enforces one permission profile per user per company at database level

### Relationship Architecture

#### 1. Team Relationship (Optional)
```typescript
@ApiProperty({
  description: `소속팀`,
  required: false,
  nullable: true,
  type: () => Team,
})
@ManyToOne(() => Team)
@JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
team: Team;
```
- **Cardinality**: Many-to-One (optional)
- **Business Rule**: Users can optionally be assigned to teams within partner companies
- **Nullable**: Supports users without team assignment

#### 2. User Relationship (Required)
```typescript
@ApiProperty({
  description: '권한프로필의 유저',
  required: true,
  nullable: false,
  type: () => User,
})
@ManyToOne(() => User, (user) => user.partnerCompanyPermissionProfileList, {
  onDelete: 'CASCADE',
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
user: User | (User & string) | string;
```
- **Cardinality**: Many-to-One (required)
- **Cascade**: CASCADE delete - profile deleted when user deleted
- **Bidirectional**: User has `partnerCompanyPermissionProfileList`
- **Type Flexibility**: Supports entity object, string UUID, or hybrid

#### 3. Partner Company Relationship (Required)
```typescript
@ApiProperty({
  description: '소속된 협력사',
  required: true,
  nullable: false,
  type: () => PartnerCompany,
})
@ManyToOne(
  () => PartnerCompany,
  (partnerCompany) => partnerCompany.partnerCompanyPermissionProfileList,
  { onDelete: 'CASCADE' },
)
@JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
```
- **Cardinality**: Many-to-One (required)
- **Cascade**: CASCADE delete - profile deleted when company deleted
- **Bidirectional**: PartnerCompany has `partnerCompanyPermissionProfileList`
- **Type Flexibility**: Supports entity object, string UUID, or hybrid

#### 4. File Share Relationship (Collection)
```typescript
@ApiProperty({
  description: '협력사 프로필 file list',
  required: false,
  nullable: true,
  type: () => [FileSharePartnerCompanyPermissionProfile],
})
@OneToMany(
  () => FileSharePartnerCompanyPermissionProfile,
  (fileSharePartnerCompanyPermissionProfile) =>
    fileSharePartnerCompanyPermissionProfile.partnerCompanyPermissionProfile,
)
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'fileSharePartnerCompanyPermissionProfileUUID',
})
fileSharePartnerCompanyPermissionProfileList: FileSharePartnerCompanyPermissionProfile[];
```
- **Cardinality**: One-to-Many
- **Purpose**: File sharing permissions and document management
- **Collection**: Array of file share permission profiles
- **Bidirectional**: FileSharePartnerCompanyPermissionProfile references back

## Inherited Fields from Base Classes

### From HongTongPermissionProfileEntity
Based on the inheritance hierarchy and constants analysis, the entity inherits these fields:

#### Identity & Audit Fields
```typescript
uuid: string;               // Unique identifier
createdAt: Date;           // Creation timestamp
updatedAt: Date;           // Last update timestamp
deletedAt: Date;           // Soft deletion timestamp
```

#### Permission Fields
```typescript
state: PERMISSION_STATE;    // Permission state (REQUESTED, APPROVED, etc.)
role: USER_TYPE;           // User role (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER)
```

#### Personal Information
```typescript
affiliation: string;        // Organizational affiliation
phone: string;             // Phone number
locale: string;            // Locale preference
name: string;              // Full name
birthDay: Date;            // Date of birth
gender: string;            // Gender
nationality: string;       // Nationality
```

#### Address Information  
```typescript
address: string;           // Primary address
addressDetail: string;     // Detailed address
```

#### Professional Information
```typescript
representativeIndustry: string;    // Industry classification
career: string;                    // Career information
careerDisclosureStatus: boolean;   // Career disclosure privacy setting
```

#### Emergency Contact System
```typescript
emergencyContactName: string;      // Emergency contact name
emergencyContactGender: string;    // Emergency contact gender
emergencyContactRelation: string;  // Relationship to emergency contact
emergencyContactPhone: string;     // Emergency contact phone
emergencyContactLocale: string;    // Emergency contact locale
```

#### Health & Safety Information
```typescript
bloodType: string;                 // Blood type for medical emergencies
dailySmoking: number;              // Daily smoking habits
weeklyDrinking: number;            // Weekly drinking habits
oneTimeAlcoholDrink: number;       // Single occasion alcohol consumption
highestBloodPressure: number;      // Systolic blood pressure
lowestBloodPressure: number;       // Diastolic blood pressure
underlyingDiseases: string;        // Medical conditions
```

#### Digital Assets
```typescript
profileImg: string;                // Profile image URL
profileImg_thumbnail: string;      // Profile image thumbnail URL
signature: string;                 // Digital signature URL
signature_thumbnail: string;       // Digital signature thumbnail URL
```

#### Relationship References
```typescript
jobTitle: JobTitle;               // Job title relationship (from base class)
```

## Business Logic & Rules

### Permission Profile Management
1. **Composite Key Uniqueness**: One profile per user per partner company
2. **Cascade Deletion**: Profile automatically deleted if user or company deleted
3. **Optional Team Assignment**: Users can exist without team membership
4. **Role-Based Access**: Inherited role system (OWNER > CO_OWNER > MANAGER > COMMON_MEMBER)

### Health & Safety Compliance
1. **Medical Information**: Comprehensive health data for workplace safety
2. **Emergency Contact**: Complete emergency contact system required
3. **Blood Type**: Critical for medical emergencies on construction sites
4. **Health Monitoring**: Blood pressure and lifestyle factor tracking

### File Management Integration
1. **Document Permissions**: File sharing system integration
2. **Digital Signatures**: Support for electronic document signing
3. **Profile Images**: Professional profile management with thumbnails

### Data Privacy & Security
1. **Career Disclosure**: Privacy control for career information
2. **Health Data Protection**: Sensitive medical information handling
3. **Soft Deletion**: Paranoid deletion preserves audit trail
4. **State Management**: Permission approval workflow

## Technical Specifications

### Database Schema
```sql
-- Table: partner_company_permission_profiles
-- Composite Primary Key: (userUUID, partnerCompanyUUID)
-- Foreign Keys: 
--   - userUUID -> users.uuid (CASCADE)
--   - partnerCompanyUUID -> partner_companies.uuid (CASCADE)
--   - teamUUID -> teams.uuid (optional)
--   - jobTitleUUID -> job_titles.uuid (inherited)
```

### TypeORM Relationship Mapping
```typescript
// Bidirectional relationships
User.partnerCompanyPermissionProfileList ↔ PartnerCompanyPermissionProfile.user
PartnerCompany.partnerCompanyPermissionProfileList ↔ PartnerCompanyPermissionProfile.partnerCompany
PartnerCompanyPermissionProfile.fileSharePartnerCompanyPermissionProfileList ↔ FileSharePartnerCompanyPermissionProfile.partnerCompanyPermissionProfile
```

### API Documentation Integration
- Full Swagger documentation with `@ApiProperty` decorators
- Korean language descriptions for business stakeholders
- Type definitions for all relationships
- Required/optional field specifications

## Usage Guidelines

### Entity Creation
```typescript
const profile = new PartnerCompanyPermissionProfile();
profile.userUUID = userUUID;
profile.partnerCompanyUUID = partnerCompanyUUID;
profile.name = "김철수";
profile.phone = "010-1234-5678";
// ... other required fields
```

### Relationship Loading
```typescript
// Load with relationships
const profileWithRelations = await repository.findOne({
  where: { userUUID, partnerCompanyUUID },
  relations: ['user', 'partnerCompany', 'team', 'jobTitle', 'fileSharePartnerCompanyPermissionProfileList']
});
```

### Composite Key Queries
```typescript
// Query by composite key
const profile = await repository.findOne({
  where: {
    userUUID: userUUID,
    partnerCompanyUUID: partnerCompanyUUID
  }
});
```

## Reconstruction Guidelines

### Essential Entity Structure
```typescript
@Entity()
export class PartnerCompanyPermissionProfile extends HongTongPermissionProfileEntity {
  // Composite Primary Key
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  
  @Column({ name: 'partnerCompanyUUID', type: 'uuid', primary: true })
  partnerCompanyUUID: string;
  
  // Required relationships
  user: User;
  partnerCompany: PartnerCompany;
  
  // Optional relationships
  team: Team;
  fileSharePartnerCompanyPermissionProfileList: FileSharePartnerCompanyPermissionProfile[];
}
```

### Critical Relationship Configuration
```typescript
// Must preserve cascade behavior
@ManyToOne(() => User, (user) => user.partnerCompanyPermissionProfileList, {
  onDelete: 'CASCADE',
})

@ManyToOne(() => PartnerCompany, (partnerCompany) => partnerCompany.partnerCompanyPermissionProfileList, {
  onDelete: 'CASCADE',
})
```

### Business Rules to Maintain
1. **Composite Primary Key**: Both userUUID and partnerCompanyUUID must be primary
2. **Cascade Deletion**: User and PartnerCompany deletions must cascade
3. **Optional Team**: Team relationship must remain optional
4. **Inheritance**: Must extend HongTongPermissionProfileEntity
5. **Bidirectional**: All relationships must maintain bidirectional mapping

### Database Constraints
- Composite primary key uniqueness constraint
- Foreign key constraints with CASCADE options
- NOT NULL constraints for required relationship UUIDs
- Soft deletion support via deletedAt timestamp

This entity serves as the cornerstone of the partner company permission system, providing comprehensive user profile management with robust relationship mapping and extensive business data requirements for construction site management compliance.

---

**Domain Context**: Central entity in the Partner Company Permission System, enabling detailed user profile management with comprehensive personal, professional, and health information required for construction site operations and safety compliance.