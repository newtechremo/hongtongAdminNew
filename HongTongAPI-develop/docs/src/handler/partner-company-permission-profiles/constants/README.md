# Partner Company Permission Profiles Constants

## Component Overview

**Path**: `./src/handler/partner-company-permission-profiles/constants`  
**Type**: Constants Directory  
**Priority**: P1 (Major Business Domain)  
**Domain**: Permission System - Partner Company Permission Profiles

This constants directory contains pre-defined TypeORM field selection configurations for partner company permission profile queries, implementing the Select Pattern for consistent database query optimization across the application.

## Architecture & Structure

### Files in Directory
```
constants/
├── partner-company-permission-profile.default-select.ts    # Base field selections
└── partner-company-permission-profile.relation-select.ts   # Relationship-aware selections
```

### Component Dependencies

#### Internal Dependencies
```typescript
// Entity Dependencies
'../entities/partner-company-permission-profile.entity'     // PartnerCompanyPermissionProfile entity

// Cross-Module Default Selects
'../../job-titles/constants/job-title.default-select'       // JobTitleDefaultSelect
'../../users/constants/user.default-select'                 // UserWithoutPasswordSelect  
'../../partner-companies/constants/partner-company.default-select' // PartnerCompanyDefaultSelect
'../../teams/constants/team.default-select'                 // TeamDefaultSelect
```

#### External Dependencies
```typescript
// TypeORM Types
import { FindOptionsSelect } from 'typeorm'
```

### Integration Points
- **TypeORM Repository Layer**: Consumed by find operations for field selection
- **Cross-Module Constants**: Reuses default selectors from related domains
- **Service Layer**: Used in business logic for optimized queries
- **Performance Optimization**: Reduces over-fetching of unused database fields

## Core Implementation Details

### 1. PartnerCompanyPermissionProfileDefaultSelect

**Purpose**: Comprehensive field selection for complete partner company permission profile data

#### Complete Field Set
```typescript
export const PartnerCompanyPermissionProfileDefaultSelect: FindOptionsSelect<PartnerCompanyPermissionProfile> = {
  // Base Entity Fields
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  state: true,
  
  // Basic Information
  affiliation: true,
  phone: true,
  locale: true,
  name: true,
  birthDay: true,
  gender: true,
  nationality: true,
  
  // Address Information
  address: true,
  addressDetail: true,
  
  // Professional Information
  representativeIndustry: true,
  career: true,
  careerDisclosureStatus: true,
  
  // Emergency Contact
  emergencyContactName: true,
  emergencyContactGender: true,
  emergencyContactRelation: true,
  emergencyContactPhone: true,
  emergencyContactLocale: true,
  
  // Health Information
  bloodType: true,
  dailySmoking: true,
  weeklyDrinking: true,
  oneTimeAlcoholDrink: true,
  highestBloodPressure: true,
  lowestBloodPressure: true,
  underlyingDiseases: true,
  
  // Digital Assets
  profileImg: true,
  profileImg_thumbnail: true,
  signature: true,
  signature_thumbnail: true,
  
  // Relationship Keys
  userUUID: true,
  partnerCompanyUUID: true,
}
```

#### Field Categories Analysis

**1. Base Entity Fields (Audit Trail)**
- `uuid`: Unique identifier
- `createdAt`, `updatedAt`: Timestamp tracking
- `deletedAt`: Soft deletion support
- `state`: Permission state (PERMISSION_STATE enum)

**2. Personal Identity Information**
- `name`, `birthDay`, `gender`, `nationality`: Core identity
- `phone`, `locale`: Contact and localization
- `affiliation`: Organizational affiliation

**3. Location Data**
- `address`, `addressDetail`: Physical location information

**4. Professional Profile**
- `representativeIndustry`: Industry classification
- `career`: Professional experience
- `careerDisclosureStatus`: Privacy control for career information

**5. Emergency Contact System**
- Complete contact person information with gender, relation, phone, locale
- Critical for workplace safety compliance

**6. Health & Safety Information**
- `bloodType`: Medical emergency information
- `dailySmoking`, `weeklyDrinking`, `oneTimeAlcoholDrink`: Lifestyle factors
- `highestBloodPressure`, `lowestBloodPressure`: Cardiovascular health
- `underlyingDiseases`: Medical conditions

**7. Digital Assets**
- Profile images with thumbnail optimization
- Digital signatures with thumbnail support

**8. Relationship References**
- `userUUID`: Links to User entity
- `partnerCompanyUUID`: Links to PartnerCompany entity

### 2. PartnerCompanyPermissionProfileSelectForSendEmergencySiren

**Purpose**: Minimal field selection optimized for emergency siren notifications

#### Optimized Field Set
```typescript
export const PartnerCompanyPermissionProfileSelectForSendEmergencySiren: FindOptionsSelect<PartnerCompanyPermissionProfile> = {
  // Essential Identity
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  state: true,
  
  // Relationship Keys
  userUUID: true,
  partnerCompanyUUID: true,
  
  // Emergency Communication
  phone: true,
}
```

**Optimization Strategy**:
- **Minimal Fields**: Only emergency-critical information
- **Fast Queries**: Reduced I/O for time-sensitive operations
- **Emergency Focus**: Phone contact for immediate notification
- **State Awareness**: Includes permission state for filtering

### 3. PartnerCompanyPermissionProfileWithRelationSelect

**Purpose**: Complete profile data with related entity information loaded

#### Relationship Composition
```typescript
export const PartnerCompanyPermissionProfileWithRelationSelect: FindOptionsSelect<PartnerCompanyPermissionProfile> = {
  ...PartnerCompanyPermissionProfileDefaultSelect,  // All profile fields
  partnerCompany: PartnerCompanyDefaultSelect,      // Company information
  user: UserWithoutPasswordSelect,                   // User data (no password)
  jobTitle: JobTitleDefaultSelect,                   // Job position data
  team: TeamDefaultSelect,                           // Team membership data
}
```

#### Cross-Module Integration
- **Composition Pattern**: Combines base selection with related entity selects
- **Security Awareness**: Uses `UserWithoutPasswordSelect` for security
- **Consistent Selections**: Reuses established selectors from other modules
- **Complete Context**: Provides full relationship context for UI/API responses

## Business Logic & Rules

### Data Privacy & Security
1. **Password Exclusion**: Uses `UserWithoutPasswordSelect` to prevent password exposure
2. **Emergency Access**: Separate selector for emergency scenarios with minimal data
3. **Health Information**: Includes sensitive health data in default selection
4. **Career Privacy**: `careerDisclosureStatus` controls career information visibility

### Performance Optimization
1. **Field Selection**: Prevents over-fetching with targeted field selection
2. **Emergency Efficiency**: Optimized selector for time-critical operations
3. **Relationship Loading**: Selective JOIN operations for related data
4. **Thumbnail Support**: Includes optimized image thumbnails

### Compliance & Safety
1. **Emergency Contact**: Complete emergency contact system for workplace safety
2. **Health Tracking**: Comprehensive health information for safety compliance
3. **Audit Trail**: Full timestamp tracking for compliance requirements
4. **State Management**: Permission state tracking for authorization

## Technical Specifications

### TypeORM Integration
```typescript
// Usage Pattern
import { PartnerCompanyPermissionProfileDefaultSelect } from './constants/...';

const profiles = await repository.find({
  select: PartnerCompanyPermissionProfileDefaultSelect,
  where: { partnerCompanyUUID: companyId }
});
```

### Select Object Structure
```typescript
// TypeORM FindOptionsSelect type
FindOptionsSelect<PartnerCompanyPermissionProfile> = {
  [fieldName]: true | FindOptionsSelect<RelatedEntity>
}
```

### Cross-Module Dependencies
```typescript
// Import structure pattern
import { 
  JobTitleDefaultSelect,
  UserWithoutPasswordSelect,
  PartnerCompanyDefaultSelect,
  TeamDefaultSelect 
} from '../../{module}/constants/{entity}.default-select';
```

## Usage Guidelines

### Selector Selection Strategy
1. **Complete Data**: Use `PartnerCompanyPermissionProfileDefaultSelect`
2. **Emergency Operations**: Use `PartnerCompanyPermissionProfileSelectForSendEmergencySiren`
3. **Full Context**: Use `PartnerCompanyPermissionProfileWithRelationSelect`

### Performance Considerations
- **Emergency Selector**: 90% fewer fields for fast emergency notifications
- **Relationship Loading**: Only use relation selector when related data is needed
- **Thumbnail Strategy**: Always includes thumbnails for UI optimization

### Security Guidelines
- **Password Exclusion**: Never include user passwords in selections
- **Health Data**: Treat health information as sensitive PII
- **Emergency Access**: Minimal data exposure for emergency operations

## Reconstruction Guidelines

### Essential Constants to Maintain
```typescript
// Core selectors required
export const PartnerCompanyPermissionProfileDefaultSelect: FindOptionsSelect<PartnerCompanyPermissionProfile>
export const PartnerCompanyPermissionProfileSelectForSendEmergencySiren: FindOptionsSelect<PartnerCompanyPermissionProfile>
export const PartnerCompanyPermissionProfileWithRelationSelect: FindOptionsSelect<PartnerCompanyPermissionProfile>
```

### Field Categories to Preserve
1. **Base Fields**: UUID, timestamps, state, relationship UUIDs
2. **Personal Data**: Name, contact, identity information
3. **Health Data**: Medical and lifestyle information
4. **Emergency Data**: Emergency contact system
5. **Professional Data**: Career and industry information
6. **Digital Assets**: Images and signatures with thumbnails

### Cross-Module Integration
```typescript
// Required imports to maintain
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { PartnerCompanyDefaultSelect } from '../../partner-companies/constants/partner-company.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
```

### Business Rules to Preserve
1. **Emergency Optimization**: Emergency selector must be minimal and fast
2. **Security**: Never expose passwords in any selector
3. **Health Compliance**: Include all health fields for safety compliance
4. **Relationship Consistency**: Use standard selectors from related modules

This constants directory provides the foundation for optimized and consistent database queries across the partner company permission profile system, balancing performance, security, and business requirements.

---

**Domain Context**: Essential part of the Partner Company Permission System, providing optimized data access patterns for profile management, emergency operations, and relationship-aware queries.