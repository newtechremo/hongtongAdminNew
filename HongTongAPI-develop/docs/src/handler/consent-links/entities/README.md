# Consent Links - Entities

## Component Overview

**Path**: `./src/handler/consent-links/entities`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

This folder contains the database entity definition for the consent links system, which manages the persistence and relationships of consent links used in the new user onboarding process.

## Purpose and Context

The entity in this folder defines the database structure for:
- **Consent Link Records**: Persistent storage of consent link information
- **User Onboarding Tracking**: Tracking new user registration progress
- **SMS Campaign Management**: Managing bulk SMS consent link campaigns
- **Relationship Management**: Linking consent links to users, companies, and workplaces

This is part of the user onboarding system that creates database records for tracking consent link delivery, user interactions, and registration completion.

## Technical Architecture

### File Structure
```
entities/
└── consent-link.entity.ts    # ConsentLink entity definition
```

### Dependencies
- **Base Classes**: `RemoBaseWithOutPKAndUUIDParanoidEntity`
- **Related Entities**: User, TongPlace, Contractor, PartnerCompany, Team, JobTitle
- **Enums**: ConsentLinkStateEnum, USER_STATE, ATTENDANCE_COMPANY_TYPE, GENDER_ENUM, USER_TYPE
- **ORM**: TypeORM decorators and utilities
- **Validation**: ValidatorJS for mobile phone locale validation

## Core Implementation Details

### ConsentLink Entity

**Purpose**: Represents a consent link record in the MySQL database

```typescript
@Entity()
export class ConsentLink extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  // Primary identifier
  @Column({ type: 'uuid', nullable: false, generated: 'uuid', primary: true })
  uuid: string;

  // Contact information
  @Column({ nullable: false })
  phone: string;

  @Column({ nullable: false, default: 'ko-KR' })
  locale: ValidatorJS.MobilePhoneLocale;

  // Transaction tracking
  @Column({ type: 'uuid', nullable: true })
  transactionUUID?: string | null;

  // User state tracking
  @Column({ nullable: true })
  targetUserState?: USER_STATE | null;

  @Column({ nullable: true })
  targetUserStateIndex?: USER_STATE_NUMBER | null;

  // Company and role information
  @Column({ nullable: false })
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;

  @Column({ nullable: true })
  affiliatedCompany?: string | null;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: false })
  birthDay: Date;

  @Column({ nullable: false })
  gender: GENDER_ENUM;

  @Column({ nullable: false })
  nationality: string;

  @Column({ nullable: false })
  role: USER_TYPE.CO_OWNER | USER_TYPE.COMMON_MEMBER;

  // Consent link state
  @Column({ nullable: false, default: ConsentLinkStateEnum.SENDING })
  state: ConsentLinkStateEnum;

  @Column({ nullable: false, default: ConsentLinkStateEnumIndex.SENDING })
  stateIndex: ConsentLinkStateEnumIndex;

  // Relationship foreign keys
  @Column({ name: 'targetUserUUID', type: 'uuid', nullable: true })
  targetUserUUID?: string;

  @Column({ name: 'teamUUID', nullable: true, type: 'uuid' })
  teamUUID?: string | null;

  @Column({ name: 'jobTitleUUID', nullable: true, type: 'uuid' })
  jobTitleUUID?: string | null;

  @Column({ name: 'contractorUUID', type: 'uuid', nullable: true })
  contractorUUID?: string | null;

  @Column({ name: 'partnerCompanyUUID', type: 'uuid', nullable: true })
  partnerCompanyUUID?: string | null;

  @Column({ name: 'tongPlaceUUID', type: 'uuid', nullable: false })
  tongPlaceUUID: string;

  // Entity relationships
  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'targetUserUUID' })
  targetUser?: User | null;

  @ManyToOne(() => Team, { onDelete: 'SET NULL' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team?: Team | null;

  @ManyToOne(() => JobTitle, { onDelete: 'SET NULL' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle?: JobTitle | null;

  @ManyToOne(() => Contractor, { onDelete: 'SET NULL' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor?: Contractor | null;

  @ManyToOne(() => PartnerCompany, { onDelete: 'SET NULL' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  partnerCompany?: PartnerCompany | null;

  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace;
}
```

## Business Logic and Rules

### Entity Inheritance
- **Base Entity**: `RemoBaseWithOutPKAndUUIDParanoidEntity`
- **Paranoid Deletion**: Soft delete functionality
- **Audit Fields**: Created/updated timestamps
- **UUID Primary Key**: Generated UUID for primary identification

### State Management
- **Dual State Tracking**: Both enum and index for different query patterns
- **Default State**: `SENDING` when consent link is created
- **State Transitions**: SENDING → ARRIVED → EXPIRED or SENDING_FAILURE

### Relationship Patterns
- **Optional Relationships**: Most foreign keys are nullable
- **Cascade Deletion**: TongPlace deletion cascades to consent links
- **Soft References**: SET NULL on related entity deletion

### Data Validation
- **Phone Locale**: Validates mobile phone locale format
- **Gender Enum**: Validates against predefined gender values
- **User Type**: Restricted to CO_OWNER or COMMON_MEMBER roles
- **Company Type**: Validates affiliated company type

## Integration Points

### With User Management
- **Target User**: Links to the user created from this consent link
- **User State Tracking**: Mirrors user registration progress
- **Role Assignment**: Defines user role in the system

### With Company Hierarchy
- **Contractors**: Links to contractor (시공사) if applicable
- **Partner Companies**: Links to partner company (협력사) if applicable
- **TongPlace**: Always linked to specific workplace (required)

### With Team Structure
- **Team Assignment**: Links to team user will join
- **Job Title**: Links to job title/role within team
- **Hierarchical Structure**: Supports complex organizational structures

### With SMS System
- **Phone Tracking**: Stores phone number for SMS delivery
- **Locale Support**: Handles international phone number formats
- **Transaction Grouping**: Groups related SMS campaigns

## Technical Specifications

### Database Schema
- **Table Name**: `consent_links` (auto-generated from entity name)
- **Primary Key**: `uuid` (UUID v4)
- **Indexes**: Automatically created for foreign key relationships
- **Constraints**: Foreign key constraints with cascade rules

### Column Specifications
- **UUID Fields**: All UUID columns use `uuid` type
- **Date Fields**: `birthDay` stored as DATE type
- **Enum Fields**: Stored as string values
- **Nullable Fields**: Most relationships are optional
- **Default Values**: State fields have default values

### Foreign Key Relationships
- **targetUserUUID**: References `users.uuid` (SET NULL)
- **teamUUID**: References `teams.uuid` (SET NULL)
- **jobTitleUUID**: References `job_titles.uuid` (SET NULL)
- **contractorUUID**: References `contractors.uuid` (SET NULL)
- **partnerCompanyUUID**: References `partner_companies.uuid` (SET NULL)
- **tongPlaceUUID**: References `tong_places.uuid` (CASCADE)

## Development Notes

### Entity Relationships
```typescript
// Loading related entities
const consentLink = await repository.findOne({
  where: { uuid: 'consent-link-uuid' },
  relations: ['targetUser', 'team', 'jobTitle', 'contractor', 'partnerCompany', 'tongPlace']
});
```

### State Queries
```typescript
// Query by state index for performance
const sendingLinks = await repository.find({
  where: { stateIndex: ConsentLinkStateEnumIndex.SENDING }
});

// Query by state enum for readability
const expiredLinks = await repository.find({
  where: { state: ConsentLinkStateEnum.EXPIRED }
});
```

### Bulk Operations
```typescript
// Transaction-based bulk operations
const transactionLinks = await repository.find({
  where: { transactionUUID: 'transaction-uuid' }
});
```

### API Documentation
- **Swagger Integration**: All fields documented with Korean descriptions
- **Enum Documentation**: GFM tables for enum values
- **Relationship Documentation**: Clear relationship descriptions
- **Validation Messages**: Descriptive validation error messages

## Reconstruction Guidelines

### Essential Components
1. **Base Entity**: Proper inheritance from RemoBaseWithOutPKAndUUIDParanoidEntity
2. **State Management**: Dual state tracking with enum and index
3. **Relationships**: Complete relationship mapping to all related entities
4. **Validation**: Proper field validation and constraints

### Key Dependencies
- Base entity classes from `src/base/`
- All related entity classes (User, Team, JobTitle, etc.)
- Enum definitions from various modules
- TypeORM decorators and utilities

### Implementation Steps
1. Define entity class extending base entity
2. Add all required fields with proper types
3. Implement state management with enum and index
4. Add foreign key columns for relationships
5. Define TypeORM relationships with proper cascade rules
6. Add validation decorators and constraints
7. Document all fields with Swagger decorators

### Testing Considerations
- Test all relationship loading scenarios
- Test cascade deletion behavior
- Test state transitions and validation
- Test bulk operation performance
- Test paranoid deletion functionality

---

**Domain**: User Onboarding & Registration  
**Related Terms**: 동의서링크, 신규사용자등록, 엔티티, 데이터베이스  
**External Dependencies**: TypeORM, ValidatorJS  
**Last Updated**: Component analysis based on current implementation