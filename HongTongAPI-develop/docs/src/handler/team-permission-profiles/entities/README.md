# Team Permission Profiles Entities Documentation

## Overview

The `./src/handler/team-permission-profiles/entities` folder contains the core entity definition for team permission profile management within the HongTong construction site management system. This module is classified as **P1 (Core Business Functionality)** and implements comprehensive user profile management for team-based access control.

## Component Information

- **Path**: `./src/handler/team-permission-profiles/entities`
- **Type**: Entity Definitions (TypeORM)
- **Priority**: P1 - Core business functionality
- **Files**: 1 entity file

## Entity Structure

### TeamPermissionProfile Entity

**File**: `team-permission-profile.entity.ts`

The `TeamPermissionProfile` entity represents detailed user profile information within the context of team membership. It extends the `HongTongPermissionProfileEntity` base class, inheriting comprehensive profile management capabilities including personal information, health data, emergency contacts, and professional details.

#### Core Properties

```typescript
@Entity()
export class TeamPermissionProfile extends HongTongPermissionProfileEntity {
  // Composite Primary Key
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  
  @Column({ name: 'teamUUID', type: 'uuid', primary: true })
  teamUUID: string;
  
  // Inherited from HongTongPermissionProfileEntity:
  // - state: PERMISSION_STATE (permission workflow state)
  // - Personal Information: name, birthDay, gender, nationality
  // - Contact Information: phone, locale, address, addressDetail
  // - Professional Details: affiliation, representativeIndustry, career
  // - Emergency Contact: name, relation, phone, gender, locale
  // - Health Information: bloodType, smoking, drinking habits, blood pressure
  // - Media Assets: profileImg, signature (original and thumbnails)
  // - Privacy Settings: careerDisclosureStatus, underlyingDiseases
  // - Job Title Relationship: jobTitle association
  
  // Direct relationship entities
  user: User | string;
  team: Team | string;
}
```

#### Relationship Structure

1. **User Relationship** (`user`):
   - **Type**: Many-to-One with User entity
   - **Cascade**: ON DELETE CASCADE
   - **Primary Key**: userUUID
   - **Description**: The user whose profile is managed
   - **Bidirectional**: Links to `user.teamPermissionProfileList`

2. **Team Relationship** (`team`):
   - **Type**: Many-to-One with Team entity
   - **Cascade**: ON DELETE CASCADE
   - **Primary Key**: teamUUID
   - **Description**: The team context for this profile

#### Inherited Profile Capabilities

From `HongTongPermissionProfileEntity` base class:

##### Personal Information Management
- **Basic Details**: Name, birthday, gender, nationality
- **Contact Information**: Phone number, locale preference
- **Address Management**: Primary address and detailed address
- **Professional Background**: Industry, career length, affiliation

##### Health and Safety Data
- **Blood Type**: BLOOD_TYPE_ENUM for medical emergencies
- **Lifestyle Factors**: Daily smoking and weekly drinking habits
- **Medical Information**: Blood pressure readings, underlying diseases
- **Privacy Controls**: Disclosure preferences for sensitive data

##### Emergency Contact System
- **Contact Details**: Name, phone, relationship, gender
- **Localization**: Locale support for international contacts
- **Relationship Tracking**: EMERGENCY_CONTACT_RELATION_ENUM

##### Digital Assets
- **Profile Images**: Original and thumbnail versions
- **Digital Signatures**: Original and thumbnail for document signing
- **URL Management**: Secure cloud storage integration

##### Permission Workflow
- **State Management**: PERMISSION_STATE enum workflow
- **Job Title Association**: Optional professional classification
- **Audit Trail**: Complete creation, update, and deletion tracking

## Technical Architecture

### Database Design

- **Table Name**: `team_permission_profiles` (auto-generated from entity name)
- **Primary Key**: Composite key (userUUID, teamUUID)
- **Storage Pattern**: Rich profile data with optional fields
- **Constraints**: 
  - Foreign key constraints to users and teams tables
  - Cascade deletion when user or team is deleted
  - Unique constraint on composite primary key

### Inheritance Pattern

The entity follows the established profile pattern:

```typescript
// Base profile structure inherited by all profile entities
HongTongPermissionProfileEntity {
  // Permission Management
  state: PERMISSION_STATE;
  
  // Core Profile Data
  affiliation?: string;
  phone: string;
  locale: string;
  name?: string;
  birthDay?: Date;
  gender?: GENDER_ENUM;
  nationality?: string;
  address?: string;
  addressDetail?: string;
  
  // Professional Information
  representativeIndustry?: string;
  career?: number;
  careerDisclosureStatus?: boolean;
  
  // Emergency Contact
  emergencyContactName?: string;
  emergencyContactGender?: GENDER_ENUM;
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM;
  emergencyContactPhone?: string;
  emergencyContactLocale?: string;
  
  // Health Information
  bloodType?: BLOOD_TYPE_ENUM;
  dailySmoking?: DAILY_SMOKING_ENUM;
  weeklyDrinking?: WEEKLY_DRINKING_ENUM;
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM;
  highestBloodPressure?: number;
  lowestBloodPressure?: number;
  underlyingDiseases?: boolean;
  
  // Digital Assets
  profileImg?: string;
  profileImg_thumbnail?: string;
  signature?: string;
  signature_thumbnail?: string;
  
  // Professional Classification
  jobTitle: JobTitle;
}
```

### Type Safety and Flexibility

The entity supports flexible typing for relationships:
- `User | (User & string) | string` - Allows for entity objects, UUID strings, or hybrid types
- Enables optimal querying strategies and lazy loading scenarios
- Supports both fully loaded and reference-only operations

## Integration Points

### Internal Dependencies

1. **User Entity** (`../../users/entities/user.entity`):
   - Bidirectional one-to-many relationship
   - Supports profile management per user per team

2. **Team Entity** (`../../teams/entities/team.entity`):
   - Defines team organizational context
   - Cascade deletion propagates team removal

3. **JobTitle Entity** (via HongTongPermissionProfileEntity):
   - Professional classification and role definition
   - Optional association for career tracking

4. **Base Entities** (`../../../base/hongTongBaseEntity`):
   - `HongTongPermissionProfileEntity`: Profile-specific base class
   - `RemoBaseWIthOutPKParanoidEntity`: Audit and soft delete capabilities

### External System Integration

- **AWS S3**: Profile image and signature storage
- **Permission System**: Integration with role-based access control
- **Audit Logging**: Comprehensive change tracking
- **API Layer**: Full Swagger documentation for REST API exposure
- **Mobile Clients**: Optimized profile data delivery

## Business Logic

### Profile Management Workflow

1. **Profile Creation**:
   - Initial state: `PERMISSION_STATE.REQUESTED`
   - Basic information collection during team joining
   - Optional extended profile completion

2. **Profile Completion**:
   - Progressive data collection for compliance
   - Health and safety information for site access
   - Emergency contact for safety protocols

3. **Profile Maintenance**:
   - Regular updates to contact information
   - Health data updates for safety compliance
   - Privacy preference management

### Data Privacy and Compliance

#### Sensitive Information Handling
- **Health Data**: Protected health information with disclosure controls
- **Personal Details**: Age, address, and family information protection
- **Emergency Contacts**: Secure storage of emergency contact details
- **Professional Data**: Career information with disclosure preferences

#### Privacy Controls
- `careerDisclosureStatus`: Controls visibility of professional background
- `underlyingDiseases`: Medical information disclosure control
- Optional fields allow users to control data sharing level

### Team Context Management

Profiles are scoped to specific teams, enabling:
- **Role-Specific Information**: Different professional details per team
- **Team-Specific Contacts**: Emergency contacts relevant to specific sites
- **Compliance Per Site**: Different safety requirements per construction site
- **Privacy Per Context**: Granular control over information sharing

## Performance Considerations

### Database Optimization

- **Composite Primary Key**: Efficient team-user profile lookups
- **Foreign Key Indexes**: Optimized join operations
- **Optional Field Handling**: NULL-friendly queries for incomplete profiles
- **Soft Delete Support**: Historical data preservation

### Query Patterns

Common query scenarios:
1. **Team Profile Listing**: `SELECT * WHERE teamUUID = ?`
2. **User Profile Across Teams**: `SELECT * WHERE userUUID = ?`
3. **Complete Profile Information**: Full join with user and team data
4. **Profile Completion Status**: Query for missing required fields

### Storage Optimization

- **URL Storage**: Efficient cloud asset reference storage
- **Enum Usage**: Compact storage for categorical data
- **Optional Fields**: Storage efficient NULL handling
- **Thumbnail Strategy**: Separate storage for image optimization

## Security Model

### Access Control

- **Team-Scoped Access**: Profiles only accessible within team context
- **Role-Based Permissions**: Access levels based on team role
- **Privacy Preferences**: User-controlled information disclosure
- **Cascade Protection**: Automatic cleanup on user/team deletion

### Data Protection

- **UUID Primary Keys**: Non-sequential, non-guessable identifiers
- **Soft Deletion**: Preserves historical data while hiding current access
- **Encryption Support**: Ready for field-level encryption if required
- **Audit Trail**: Complete change tracking for compliance

### Health Information Security

- **HIPAA-Ready**: Structure supports health information protection
- **Disclosure Controls**: User-managed health data sharing
- **Emergency Access**: Secure emergency contact information
- **Compliance Tracking**: Audit trail for medical information access

## API Integration

### Swagger Documentation

The entity provides comprehensive API documentation:
- **Field Descriptions**: Korean language descriptions for UI
- **Required/Optional Specifications**: Clear field requirements
- **Relationship Documentation**: Type definitions for related entities
- **Enum Value Explanations**: Generated markdown tables for enum values

### REST API Patterns

Typical API operations:
- `GET /teams/{teamUUID}/profiles` - List team member profiles
- `GET /teams/{teamUUID}/profiles/{userUUID}` - Get specific profile
- `POST /teams/{teamUUID}/profiles` - Create new team profile
- `PUT /teams/{teamUUID}/profiles/{userUUID}` - Update profile information
- `PATCH /teams/{teamUUID}/profiles/{userUUID}/privacy` - Update privacy settings
- `DELETE /teams/{teamUUID}/profiles/{userUUID}` - Remove team profile

### Mobile API Optimization

- **Selective Field Loading**: Support for partial profile loading
- **Image URL Management**: Optimized image delivery
- **Offline Support**: Profile caching capabilities
- **Progressive Loading**: Basic info first, details on demand

## Reconstruction Guidelines

### Entity Recreation Steps

1. **Base Setup**:
   ```typescript
   @Entity()
   export class TeamPermissionProfile extends HongTongPermissionProfileEntity {
   ```

2. **Composite Primary Key**:
   ```typescript
   @Column({ name: 'userUUID', type: 'uuid', primary: true })
   userUUID: string;
   
   @Column({ name: 'teamUUID', type: 'uuid', primary: true })
   teamUUID: string;
   ```

3. **User Relationship**:
   ```typescript
   @ManyToOne(() => User, (user) => user.teamPermissionProfileList, { onDelete: 'CASCADE' })
   @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
   user: User | string;
   ```

4. **Team Relationship**:
   ```typescript
   @ManyToOne(() => Team, { onDelete: 'CASCADE' })
   @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
   team: Team | string;
   ```

### Required Dependencies

- TypeORM entity decorators and types
- Swagger API documentation decorators
- User and Team entity imports
- HongTongPermissionProfileEntity base class
- All enum types for profile fields

### Database Migration

When recreating the table:
1. Ensure composite primary key (userUUID, teamUUID)
2. Set up foreign key constraints with cascade deletion
3. Create appropriate indexes for common query patterns
4. Handle NULL values for optional profile fields
5. Set up proper constraints for enum fields

## Usage Examples

### Creating Team Permission Profile

```typescript
const profile = new TeamPermissionProfile();
profile.userUUID = userEntity.uuid;
profile.teamUUID = teamEntity.uuid;
profile.user = userEntity;
profile.team = teamEntity;
profile.phone = '+82-10-1234-5678';
profile.locale = 'ko-KR';
profile.name = '김현장';
profile.state = PERMISSION_STATE.REQUESTED;
```

### Querying Team Profiles

```typescript
// Get all profiles for a team
const teamProfiles = await repository.find({
  where: { teamUUID },
  relations: ['user', 'jobTitle'],
  select: TeamPermissionProfileDefaultSelect
});

// Get specific user profile in team context
const userProfile = await repository.findOne({
  where: { userUUID, teamUUID },
  relations: ['user', 'team', 'jobTitle']
});
```

### Profile Update Operations

```typescript
// Update health information
await repository.update(
  { userUUID, teamUUID },
  {
    bloodType: BLOOD_TYPE_ENUM.A_POSITIVE,
    dailySmoking: DAILY_SMOKING_ENUM.NON_SMOKER,
    emergencyContactName: '김응급',
    emergencyContactPhone: '+82-10-9999-8888'
  }
);

// Update privacy preferences
await repository.update(
  { userUUID, teamUUID },
  {
    careerDisclosureStatus: true,
    underlyingDiseases: false
  }
);
```

### Profile Completion Check

```typescript
function isProfileComplete(profile: TeamPermissionProfile): boolean {
  return !!(
    profile.name &&
    profile.phone &&
    profile.birthDay &&
    profile.emergencyContactName &&
    profile.emergencyContactPhone &&
    profile.bloodType
  );
}
```

## Compliance and Standards

### Domain Terminology

- **팀 권한 프로필** (Team Permission Profile): Korean term for team-scoped user profiles
- **프로필 정보** (Profile Information): User profile data
- **비상연락처** (Emergency Contact): Emergency contact information
- **건강정보** (Health Information): Health and safety data
- **개인정보 보호** (Privacy Protection): Data privacy controls

### Regulatory Compliance

- **Personal Information Protection**: Korean PIPA compliance ready
- **Health Information Security**: HIPAA-style protections
- **Emergency Contact Access**: Safety regulation compliance
- **Audit Trail Requirements**: Complete change tracking
- **Data Retention**: Historical data preservation with soft deletion

### Code Quality

- **Type Safety**: Full TypeScript support with generic constraints
- **Documentation**: Comprehensive Swagger annotations in Korean
- **Naming Conventions**: Consistent with project standards
- **Error Handling**: Robust error handling through base class inheritance
- **Performance**: Optimized query patterns and selective loading

## Summary

The Team Permission Profiles entities module provides a comprehensive foundation for managing detailed user profiles within team contexts in the HongTong construction site management system. It implements a sophisticated profile management system with privacy controls, health information tracking, emergency contact management, and professional background documentation.

Key strengths:
- **Comprehensive Profile Management**: Complete user information within team context
- **Privacy and Security Controls**: User-managed disclosure preferences and secure data handling
- **Health and Safety Compliance**: Medical information tracking for construction site safety
- **Emergency Contact System**: Robust emergency contact management for site safety
- **Professional Background Tracking**: Career and industry information with disclosure controls
- **Digital Asset Management**: Profile images and digital signatures with optimization
- **Strong Type Safety**: Full TypeScript support with relationship flexibility
- **Performance Optimization**: Efficient querying with selective field loading
- **Audit Trail**: Complete change tracking for compliance

This implementation supports critical business requirements including:
- Construction site safety compliance through health information tracking
- Emergency response capabilities through contact management
- Professional qualification verification through career tracking
- Privacy protection through user-controlled disclosure settings
- Team-scoped profile management for multi-site operations

The entity design balances comprehensive functionality with performance efficiency, providing a robust foundation for team-based user profile management in construction site workflows.

✅ **Created documentation**: `./docs/src/handler/team-permission-profiles/entities/README.md`