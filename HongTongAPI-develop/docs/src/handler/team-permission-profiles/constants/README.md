# Team Permission Profiles Constants Documentation

## Overview

The `./src/handler/team-permission-profiles/constants` folder contains configuration constants for team permission profile data selection and query optimization. This module is classified as **P1 (Core Business Functionality)** and provides predefined field selection patterns for efficient database queries.

## Component Information

- **Path**: `./src/handler/team-permission-profiles/constants`
- **Type**: Database Query Configuration
- **Priority**: P1 - Core business functionality
- **Files**: 1 configuration file

## Constants Structure

### TeamPermissionProfileDefaultSelect

**File**: `team-permission-profile.default-select.ts`

This constant defines the default field selection for TeamPermissionProfile entity queries, optimizing database performance by explicitly specifying which fields to retrieve.

#### Configuration Pattern

```typescript
export const TeamPermissionProfileDefaultSelect: FindOptionsSelect<TeamPermissionProfile> = {
  // Core entity fields
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  
  // Permission management
  state: true,
  
  // Profile information
  affiliation: true,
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
  
  // Emergency contact
  emergencyContactName: true,
  emergencyContactRelation: true,
  emergencyContactPhone: true,
  
  // Health information
  bloodType: true,
  dailySmoking: true,
  weeklyDrinking: true,
  oneTimeAlcoholDrink: true,
  
  // Preferences
  careerDisclosureStatus: true,
  
  // Media assets
  profileImg: true,
  signature: true,
  
  // Relationship keys
  userUUID: true,
  teamUUID: true,
};
```

## Technical Architecture

### Type Safety

The constant uses TypeORM's `FindOptionsSelect<T>` generic type to ensure:
- **Compile-time validation**: Only valid entity fields can be selected
- **Type inference**: Full TypeScript support for field names
- **IDE support**: Auto-completion and error checking

### Field Categories

#### 1. Audit Trail Fields
```typescript
uuid: true,        // Primary identifier
createdAt: true,   // Creation timestamp
updatedAt: true,   // Last modification timestamp
deletedAt: true,   // Soft deletion timestamp
```

#### 2. Permission State Management
```typescript
state: true,       // PERMISSION_STATE enum value
```

#### 3. Core Profile Information
```typescript
affiliation: true,              // Company/organization affiliation
phone: true,                    // Contact phone number
locale: true,                   // Language/locale preference
name: true,                     // Full name
birthDay: true,                 // Date of birth
gender: true,                   // GENDER_ENUM value
nationality: true,              // Nationality information
address: true,                  // Primary address
addressDetail: true,            // Detailed address
representativeIndustry: true,   // Industry classification
career: true,                   // Years of experience
```

#### 4. Emergency Contact Information
```typescript
emergencyContactName: true,        // Emergency contact name
emergencyContactRelation: true,    // Relationship to contact
emergencyContactPhone: true,       // Emergency contact phone
```

#### 5. Health and Lifestyle Data
```typescript
bloodType: true,           // BLOOD_TYPE_ENUM value
dailySmoking: true,        // DAILY_SMOKING_ENUM value
weeklyDrinking: true,      // WEEKLY_DRINKING_ENUM value
oneTimeAlcoholDrink: true, // ONE_TIME_ALCOHOL_DRINK_ENUM value
```

#### 6. Privacy Preferences
```typescript
careerDisclosureStatus: true,  // Boolean - whether to show career info
```

#### 7. Media Assets
```typescript
profileImg: true,    // Profile image URL
signature: true,     // Digital signature URL
```

#### 8. Relationship Identifiers
```typescript
userUUID: true,      // Associated user identifier
teamUUID: true,      // Associated team identifier
```

## Integration Points

### Internal Dependencies

1. **TeamPermissionProfile Entity**:
   - Provides type safety through generic constraint
   - Ensures all selected fields exist on the entity
   - Inherits from `HongTongPermissionProfileEntity`

2. **TypeORM FindOptionsSelect**:
   - Standard TypeORM query interface
   - Enables SQL optimization through field selection
   - Supports complex query building

### Query Optimization Benefits

1. **Reduced Data Transfer**:
   - Explicitly selects only needed fields
   - Minimizes network bandwidth usage
   - Reduces JSON serialization overhead

2. **Database Performance**:
   - Smaller result sets improve query speed
   - Reduced memory usage on database server
   - More efficient index utilization

3. **Type Safety**:
   - Compile-time validation of field names
   - Prevents runtime errors from invalid selections
   - Maintains consistency across codebase

## Business Logic

### Field Selection Strategy

The default selection includes comprehensive profile information suitable for:

1. **Permission Management Workflows**:
   - State tracking for approval processes
   - User identification and contact information

2. **Profile Display Scenarios**:
   - Team member listing and details
   - Emergency contact information
   - Professional background display

3. **Compliance Requirements**:
   - Health and safety information
   - Complete audit trail
   - Privacy preference tracking

### Excluded Fields

Notable fields NOT included in default selection:
- **Sensitive health data**: Blood pressure values, underlying diseases
- **Image thumbnails**: `profileImg_thumbnail`, `signature_thumbnail`
- **Extended emergency contact data**: Gender, locale
- **Relationship objects**: Full `jobTitle`, `user`, `team` objects

This exclusion pattern suggests:
- Security-conscious approach to sensitive data
- Performance optimization for common queries
- Separation of detailed vs. summary data needs

## Performance Considerations

### Query Efficiency

1. **Selective Field Loading**:
   - Reduces SELECT statement size
   - Minimizes data transfer overhead
   - Enables more efficient caching

2. **Index Optimization**:
   - Selected fields can utilize covering indexes
   - Reduces need for table lookups
   - Improves query execution plans

3. **Memory Usage**:
   - Smaller object creation overhead
   - Reduced garbage collection pressure
   - More efficient serialization

### Usage Patterns

The constant is typically used in scenarios like:

```typescript
// Repository queries
const profiles = await repository.find({
  select: TeamPermissionProfileDefaultSelect,
  where: { team: { uuid: teamUUID } }
});

// Service layer queries
const profile = await repository.findOne({
  select: TeamPermissionProfileDefaultSelect,
  where: { uuid: profileUUID }
});
```

## Security Model

### Data Exposure Control

The selection pattern implements security through:

1. **Explicit Field Control**:
   - Only necessary fields are exposed
   - Sensitive data requires explicit selection
   - Reduces accidental data leakage

2. **Privacy Protection**:
   - Excludes sensitive health information by default
   - Respects privacy preferences
   - Maintains compliance with data protection

3. **Audit Trail Inclusion**:
   - Always includes timestamps and deletion status
   - Enables proper audit logging
   - Supports compliance requirements

## API Integration

### REST API Optimization

The default selection supports efficient API responses:

1. **Standard Profile Endpoints**:
   - GET `/teams/{teamUUID}/profiles` uses default selection
   - Provides consistent response structure
   - Optimizes for common client needs

2. **Permission Management APIs**:
   - Includes state information for workflow tracking
   - Provides user identification for authorization
   - Supports approval/rejection workflows

3. **Mobile Client Optimization**:
   - Minimizes data transfer for mobile clients
   - Reduces JSON parsing overhead
   - Improves application responsiveness

## Reconstruction Guidelines

### Constant Recreation Steps

1. **Import Dependencies**:
   ```typescript
   import { FindOptionsSelect } from 'typeorm';
   import { TeamPermissionProfile } from '../entities/team-permission-profile.entity';
   ```

2. **Define Type-Safe Selection**:
   ```typescript
   export const TeamPermissionProfileDefaultSelect: FindOptionsSelect<TeamPermissionProfile> = {
   ```

3. **Include Core Fields**:
   - Audit trail fields (uuid, timestamps)
   - Permission state management
   - Essential profile information

4. **Add Business-Specific Fields**:
   - Contact information
   - Professional details
   - Health and safety data (as appropriate)

5. **Include Relationship Keys**:
   - Foreign key identifiers (userUUID, teamUUID)
   - Enable efficient joins and lookups

### Field Selection Criteria

When modifying the selection:

1. **Include if**:
   - Commonly accessed in standard queries
   - Required for permission workflows
   - Needed for compliance/audit
   - Essential for user interface display

2. **Exclude if**:
   - Rarely accessed in standard queries
   - Contains sensitive personal information
   - Large data fields (images, documents)
   - Complex relationship objects

## Usage Examples

### Standard Repository Query

```typescript
const teamProfiles = await teamPermissionProfileRepository.find({
  select: TeamPermissionProfileDefaultSelect,
  where: { 
    team: { uuid: teamUUID },
    state: PERMISSION_STATE.APPROVED 
  }
});
```

### Service Layer Integration

```typescript
async findTeamProfiles(teamUUID: string) {
  return await this.repository.find({
    select: TeamPermissionProfileDefaultSelect,
    where: { teamUUID }
  });
}
```

### Custom Query Extension

```typescript
// Extend default selection for specific needs
const extendedSelect = {
  ...TeamPermissionProfileDefaultSelect,
  profileImg_thumbnail: true,
  emergencyContactGender: true
};
```

## Compliance and Standards

### Domain Terminology

- **팀 권한 프로필** (Team Permission Profile): Korean term for team-based user profiles
- **기본 선택** (Default Selection): Standard field selection pattern
- **프로필 정보** (Profile Information): User profile data

### Code Quality

- **Type Safety**: Full TypeScript generic support
- **Naming Conventions**: Consistent with entity field names
- **Documentation**: Clear field organization and comments
- **Maintainability**: Easy to modify and extend

## Summary

The Team Permission Profiles Constants module provides a crucial performance optimization layer for the team permission profile system. The `TeamPermissionProfileDefaultSelect` constant implements a carefully curated field selection that balances performance, security, and functionality requirements.

Key benefits:
- **Performance Optimization**: Reduces database load and network traffic
- **Type Safety**: Compile-time validation of field selections
- **Security**: Controlled exposure of sensitive information
- **Consistency**: Standardized query patterns across the application
- **Maintainability**: Centralized field selection management

This implementation demonstrates best practices for database query optimization while maintaining strong type safety and security controls. The constant serves as a foundation for efficient team permission profile operations throughout the HongTong system.

✅ **Created documentation**: `./docs/src/handler/team-permission-profiles/constants/README.md`