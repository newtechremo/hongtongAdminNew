# Profiles Constants

## Component Overview

The `profiles/constants` folder contains TypeORM select query constants for Profile entities in the 현장통 (HongTong) system. This component provides standardized field selection patterns that ensure consistent data retrieval across different profile-related operations while optimizing database query performance.

**Location**: `./src/handler/profiles/constants`  
**Priority**: P1 (Core Business Functionality)  
**Domain**: User Management → User Profiles → Database Query Optimization

## Technical Architecture

### Files Structure
```
constants/
├── profile.default-select.ts    # Base profile field selection
└── profile.relation-select.ts   # Extended selections with relationships
```

### Select Pattern Hierarchy
```typescript
ProfileDefaultSelect (base fields)
├── ProfileWithUserSelect (+ owner user data)
└── ProfileWithFileSelect (+ associated files)
```

**Design Pattern**: Composable query selectors
- Base selector for core profile data
- Extended selectors for specific use cases
- Spread operator for field composition

## Core Implementation Details

### ProfileDefaultSelect

**Purpose**: Defines the standard field set for Profile entity queries

**Location**: `profile.default-select.ts`

#### Complete Field Selection
```typescript
export const ProfileDefaultSelect: FindOptionsSelect<Profile> = {
  // Base Entity Fields
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  
  // Contact Information
  phone: true,
  locale: true,
  
  // Personal Information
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
  
  // Media Files
  profileImg: true,
  profileImg_thumbnail: true,
  signature: true,
  signature_thumbnail: true,
};
```

#### Field Categories

**Base Entity Fields**:
- `id`, `uuid` - Primary identifiers
- `createdAt`, `updatedAt`, `deletedAt` - Audit timestamps

**Contact Fields**:
- `phone` - Primary contact number
- `locale` - Phone number locale/format

**Personal Identity**:
- `name` - Full name
- `birthDay` - Date of birth
- `gender` - Gender classification
- `nationality` - Nationality information

**Location Data**:
- `address` - Primary address
- `addressDetail` - Detailed address information

**Professional Data**:
- `representativeIndustry` - Industry classification
- `career` - Career history/experience
- `careerDisclosureStatus` - Privacy setting for career info

**Emergency Contact**:
- `emergencyContactName` - Emergency contact name
- `emergencyContactGender` - Emergency contact gender
- `emergencyContactRelation` - Relationship to profile owner
- `emergencyContactPhone` - Emergency contact phone
- `emergencyContactLocale` - Emergency contact phone locale

**Health & Lifestyle**:
- `bloodType` - Blood type classification
- `dailySmoking` - Smoking habits
- `weeklyDrinking` - Drinking frequency
- `oneTimeAlcoholDrink` - Alcohol consumption amount
- `highestBloodPressure` - Systolic blood pressure
- `lowestBloodPressure` - Diastolic blood pressure
- `underlyingDiseases` - Medical conditions

**Media Assets**:
- `profileImg` - Profile image URL
- `profileImg_thumbnail` - Profile image thumbnail
- `signature` - Digital signature image
- `signature_thumbnail` - Signature thumbnail

### Relational Select Constants

**Location**: `profile.relation-select.ts`

#### ProfileWithUserSelect
```typescript
export const ProfileWithUserSelect: FindOptionsSelect<Profile> = {
  ...ProfileDefaultSelect,
  owner: UserWithoutPasswordSelect,
};
```

**Purpose**: Includes owner User data without password
- Extends base profile fields
- Adds user relationship data
- Uses secure user selector (no password field)

#### ProfileWithFileSelect
```typescript
export const ProfileWithFileSelect: FindOptionsSelect<Profile> = {
  ...ProfileDefaultSelect,
  fileList: FileDefaultSelect,
};
```

**Purpose**: Includes associated File entities
- Extends base profile fields
- Adds file relationship data
- Uses standard file selector

## Business Logic and Rules

### Query Optimization Strategy

**Selective Field Loading**:
- Only load needed fields to reduce bandwidth
- Prevent accidental exposure of sensitive data
- Optimize database query performance
- Support mobile app lightweight responses

**Relationship Management**:
- Lazy loading by default (fields only)
- Explicit relationship inclusion when needed
- Composable selectors for different use cases
- Prevent N+1 query problems

### Use Case Patterns

1. **Basic Profile Display**:
   ```typescript
   // Use ProfileDefaultSelect
   const profiles = await profileRepository.find({
     select: ProfileDefaultSelect
   });
   ```

2. **Profile with User Context**:
   ```typescript
   // Use ProfileWithUserSelect
   const profilesWithUsers = await profileRepository.find({
     select: ProfileWithUserSelect,
     relations: ['owner']
   });
   ```

3. **Profile with Files**:
   ```typescript
   // Use ProfileWithFileSelect
   const profilesWithFiles = await profileRepository.find({
     select: ProfileWithFileSelect,
     relations: ['fileList']
   });
   ```

### Data Privacy Considerations

**Included Sensitive Data**:
- Health information (blood pressure, diseases)
- Emergency contact details
- Personal identification data

**Security Measures**:
- No password fields in any selector
- Explicit field selection prevents data leaks
- Role-based access control in service layer
- Audit logging for sensitive data access

## Dependencies

### Internal Dependencies
- `../entities/profile.entity` - Profile entity definition
- `../../users/constants/user.default-select` - User field selectors
- `../../files/constants/file.default-select` - File field selectors

### External Dependencies
- `typeorm` - FindOptionsSelect type definition
- TypeORM query builder system

## Integration Points

### Service Layer Integration
```typescript
// ProfilesService usage example
async findProfiles(options: any) {
  return await this.profileRepository.find({
    select: ProfileDefaultSelect,
    where: options.where,
    skip: options.skip,
    take: options.take,
  });
}

async findProfileWithUser(uuid: string) {
  return await this.profileRepository.findOne({
    select: ProfileWithUserSelect,
    relations: ['owner'],
    where: { uuid }
  });
}
```

### Repository Pattern Integration
- Used with TypeORM repository methods
- Compatible with QueryBuilder for complex queries
- Supports joins and eager loading optimization

### API Performance Impact
- Reduces response payload size
- Minimizes database column access
- Enables efficient pagination
- Supports mobile-first design principles

## Technical Specifications

### TypeScript Type Safety
```typescript
// Type-safe field selection
const select: FindOptionsSelect<Profile> = ProfileDefaultSelect;

// Compile-time field validation
const invalidSelect: FindOptionsSelect<Profile> = {
  ...ProfileDefaultSelect,
  nonExistentField: true, // TypeScript error
};
```

### Database Query Examples

**Basic Selection**:
```sql
SELECT 
  id, uuid, createdAt, updatedAt, deletedAt,
  phone, locale, name, birthDay, gender,
  nationality, address, addressDetail,
  representativeIndustry, career, careerDisclosureStatus,
  emergencyContactName, emergencyContactGender,
  emergencyContactRelation, emergencyContactPhone,
  emergencyContactLocale, bloodType, dailySmoking,
  weeklyDrinking, oneTimeAlcoholDrink,
  highestBloodPressure, lowestBloodPressure,
  underlyingDiseases, profileImg, profileImg_thumbnail,
  signature, signature_thumbnail
FROM profiles
WHERE deletedAt IS NULL;
```

**With User Relationship**:
```sql
SELECT 
  p.id, p.uuid, p.name, /* ... all profile fields */
  u.id as owner_id, u.uuid as owner_uuid,
  u.phone as owner_phone /* ... user fields (no password) */
FROM profiles p
LEFT JOIN users u ON p.ownerUUID = u.uuid
WHERE p.deletedAt IS NULL;
```

## Reconstruction Guidelines

### Adding New Fields
1. **Entity First**: Add field to Profile entity
2. **Default Selection**: Add to ProfileDefaultSelect if commonly needed
3. **Conditional Selection**: Create specialized selector if needed rarely
4. **Migration**: Update database schema accordingly

### Creating Specialized Selectors
```typescript
// Example: Minimal profile for lists
export const ProfileMinimalSelect: FindOptionsSelect<Profile> = {
  id: true,
  uuid: true,
  name: true,
  profileImg_thumbnail: true,
};

// Example: Health-focused selection
export const ProfileHealthSelect: FindOptionsSelect<Profile> = {
  ...ProfileDefaultSelect,
  // Remove non-health fields for HIPAA compliance
  emergencyContactName: false,
  emergencyContactPhone: false,
};
```

### Performance Optimization
1. **Field Analysis**: Monitor which fields are actually used
2. **Selective Loading**: Create minimal selectors for list views
3. **Relationship Strategy**: Balance between N+1 queries and over-fetching
4. **Caching**: Cache common field combinations

### Security Guidelines
- Never include sensitive fields in public selectors
- Create role-specific selectors for different access levels
- Audit access to health and personal information
- Implement field-level encryption for highly sensitive data

---

**Domain Context**: User profile management in construction site management system  
**Technical Pattern**: Composable TypeORM field selectors for query optimization  
**Business Impact**: Enables efficient and secure data retrieval for user profile operations