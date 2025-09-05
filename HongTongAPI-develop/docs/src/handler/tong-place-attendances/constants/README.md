# TongPlace Attendances Constants

## Component Overview

The `tong-place-attendances/constants` directory contains TypeORM query selection constants for the TongPlaceAttendance entity. This module provides comprehensive field selection patterns for workplace attendance tracking, supporting various use cases from basic attendance records to detailed accident reporting scenarios.

## Technical Architecture

### Directory Structure
```
constants/
├── tong-place-attendance.default-select.ts    # Base field selection patterns
└── tong-place-attendance.relation-select.ts   # Extended selections with relationships
```

### Dependencies

#### Internal Dependencies
- `../entities/tong-place-attendance.entity` - Core TongPlaceAttendance entity
- `../../teams/constants/team.default-select` - Team selection constants
- `../../job-titles/constants/job-title.default-select` - Job title selection constants
- `../../users/constants/user.default-select` - User selection constants
- `../../users/constants/user.relation-select` - User with profile selection
- `../../tong-places/constants/tong-place.default-select` - TongPlace selection constants

#### External Dependencies
- `typeorm` - FindOptionsSelect type for type-safe field selection

## Core Implementation

### Base Selection Patterns

#### 1. Default Selection (`tong-place-attendance.default-select.ts`)

```typescript
export const TongPlaceAttendanceDefaultSelect: FindOptionsSelect<TongPlaceAttendance> = {
    // Standard audit fields
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    
    // Time tracking fields
    attendanceDateLocal: true,
    attendanceTime: true,
    attendanceDateUTC: true,
    leaveWorkTime: true,
    leaveWorkDateUTC: true,
    timeZone: true,
    
    // Business context fields
    affiliatedCompany: true,
    note: true,
    attendanceApproved: true,
    isFirstAttendance: true,
    role: true,
    affiliatedCompanyType: true,
    
    // Reference keys
    contractorUUID: true,
    partnerCompanyUUID: true,
    contractorRole: true,
    partnerCompanyRole: true,
};
```

**Field Categories:**

1. **Audit Trail**: `uuid`, `createdAt`, `updatedAt`, `deletedAt`
2. **Time Management**: 
   - `attendanceDateLocal` - Local date representation
   - `attendanceTime` - Check-in timestamp
   - `attendanceDateUTC` - UTC date for consistency
   - `leaveWorkTime` - Check-out timestamp
   - `leaveWorkDateUTC` - UTC leave date
   - `timeZone` - Timezone context
3. **Business Logic**:
   - `affiliatedCompany` - Company affiliation
   - `note` - Attendance notes (accidents, etc.)
   - `attendanceApproved` - Approval status
   - `isFirstAttendance` - First-time attendance flag
   - `role` - User role context
   - `affiliatedCompanyType` - Company type classification
4. **Relationship Keys**:
   - `contractorUUID` - Individual contractor reference
   - `partnerCompanyUUID` - Partner company reference
   - `contractorRole` - Role as contractor
   - `partnerCompanyRole` - Role within partner company

#### 2. Primary Key Enhanced Selection

```typescript
export const TongPlaceAttendanceWithPKSelect: FindOptionsSelect<TongPlaceAttendance> = {
    ...TongPlaceAttendanceDefaultSelect,
    user: true,        // User entity primary key
    tongPlace: true,   // TongPlace entity primary key
};
```

### Extended Selection Patterns (`tong-place-attendance.relation-select.ts`)

#### 1. Full Relationship Selection

```typescript
export const TongPlaceAttendanceWithRelationSelect: FindOptionsSelect<TongPlaceAttendance> = {
    ...TongPlaceAttendanceDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,              // Complete TongPlace info
    user: UserWithProfileWithOutPasswordSelect,     // User with profile data
    team: TeamDefaultSelect,                        // Team information
    jobTitle: JobTitleDefaultSelect,               // Job title details
};
```

#### 2. Optimized User Context Selection

```typescript
export const TongPlaceAttendanceWithUserTeamJobTitleSelect: FindOptionsSelect<TongPlaceAttendance> = {
    ...TongPlaceAttendanceDefaultSelect,
    tongPlace: true,                    // TongPlace key only
    user: UserWithoutPasswordSelect,    // Basic user info
    team: TeamDefaultSelect,            // Team details
    jobTitle: JobTitleDefaultSelect,    // Job title details
};
```

#### 3. Accident Reporting Selection

```typescript
export const TongPlaceAttendanceAccidentFindSelect: FindOptionsSelect<TongPlaceAttendance> = {
    ...TongPlaceAttendanceDefaultSelect,
    tongPlace: true,                            // TongPlace reference
    user: UserWithProfileWithOutPasswordSelect, // Complete user profile
    jobTitle: JobTitleDefaultSelect,           // Job classification
    team: TeamDefaultSelect,                   // Team context
};
```

## Business Logic and Rules

### Time Zone Handling
The attendance system manages multi-timezone operations:
- **Local Time**: `attendanceDateLocal` for user-friendly display
- **UTC Time**: `attendanceDateUTC`, `leaveWorkDateUTC` for system consistency
- **Timezone Context**: `timeZone` field preserves original timezone information

### Dual Company Context
TongPlace attendances support both individual contractors and partner company members:
- **Contractor Context**: `contractorUUID`, `contractorRole`
- **Partner Company Context**: `partnerCompanyUUID`, `partnerCompanyRole`
- **Company Type**: `affiliatedCompanyType` distinguishes between contexts

### Approval Workflow
```
First-time Attendance (isFirstAttendance: true)
    ↓
Pending Approval (attendanceApproved: false)
    ↓
Admin Review
    ↓
Approved (attendanceApproved: true) → Normal operations
```

### Accident Handling
Special selection pattern for accident scenarios:
- **Complete User Profile**: For emergency contact information
- **Job Classification**: For risk assessment context
- **Team Information**: For incident reporting hierarchy

## Integration Points

### Usage Patterns

#### Basic Attendance Query
```typescript
const attendance = await repository.findOne({
    select: TongPlaceAttendanceDefaultSelect,
    where: { uuid: attendanceUUID }
});
```

#### Comprehensive Attendance View
```typescript
const detailedAttendance = await repository.findOne({
    select: TongPlaceAttendanceWithRelationSelect,
    where: { uuid: attendanceUUID }
});
```

#### Accident Investigation Query
```typescript
const accidentData = await repository.findOne({
    select: TongPlaceAttendanceAccidentFindSelect,
    where: { uuid: attendanceUUID }
});
```

### Performance Optimization Strategies

1. **Layered Selection**: Multiple patterns for different use cases
2. **Relationship Control**: Choose between full objects vs references
3. **Profile Data Management**: Security-conscious user data selection
4. **Timezone Optimization**: Pre-select timezone-aware fields

## Technical Specifications

### Selection Pattern Hierarchy
```
TongPlaceAttendanceDefaultSelect (Base)
    ├── TongPlaceAttendanceWithPKSelect (+ primary keys)
    ├── TongPlaceAttendanceWithRelationSelect (+ full relations)
    ├── TongPlaceAttendanceWithUserTeamJobTitleSelect (+ optimized relations)
    └── TongPlaceAttendanceAccidentFindSelect (+ accident context)
```

### Memory Efficiency
- **Selective Loading**: Only required fields per use case
- **Password Exclusion**: Security-focused user data selection
- **Reference vs Object**: Choice between UUIDs and full entities
- **Profile Context**: Optional profile data based on requirements

### Type Safety Features
- **Compile-time Validation**: TypeScript ensures field existence
- **Relationship Consistency**: Maintains foreign key integrity
- **Selection Composition**: Spread operator for pattern extension

## Domain Context

### Business Purpose
TongPlace Attendance constants support:
- **Workplace Tracking**: Employee presence at construction sites
- **Time Management**: Check-in/check-out with timezone awareness
- **Multi-Company Operations**: Both contractors and partner companies
- **Safety Compliance**: Accident reporting and investigation
- **Administrative Oversight**: Approval workflows and auditing

### Use Case Scenarios

1. **Daily Operations**: Basic attendance check-in/out
2. **Reporting**: Time range analysis and attendance statistics
3. **Safety Incidents**: Accident investigation with full context
4. **Audit Compliance**: Administrative review and approval
5. **Cross-Site Analysis**: Multi-location attendance patterns

### Data Flow Context
```
Employee Check-in → TongPlace Attendance Record → Selection Pattern Application
                                ↓
                    Reporting/Analytics ← Context-Appropriate Data Selection
```

## Reconstruction Guidelines

### Adding New Selection Patterns
1. **Follow Naming Convention**: `TongPlaceAttendance{Purpose}Select`
2. **Build on Base**: Use spread operator with `TongPlaceAttendanceDefaultSelect`
3. **Document Use Case**: Clear comments explaining selection purpose
4. **Test Performance**: Verify query efficiency with realistic data

### Pattern Design Principles
1. **Start Minimal**: Include only essential fields in base pattern
2. **Compose Logically**: Group related fields and relationships
3. **Security First**: Exclude sensitive data (passwords, tokens)
4. **Performance Aware**: Balance completeness with query efficiency

### Maintenance Best Practices
1. **Entity Alignment**: Update selections when entity fields change
2. **Relationship Validation**: Ensure referenced constants remain valid
3. **Performance Monitoring**: Track query performance impact
4. **Documentation Updates**: Maintain accurate field descriptions

### Extension Strategies
- **Feature-Specific Patterns**: Create selections for new business features
- **Integration Patterns**: Support for external system data exchange
- **Analytics Patterns**: Optimized selections for reporting scenarios
- **Mobile Patterns**: Lightweight selections for mobile app usage

## Related Documentation
- [TongPlace Attendances Entities](../entities/README.md)
- [TongPlace Attendances Module](../README.md)
- [Users Constants](../../users/constants/README.md)
- [Teams Constants](../../teams/constants/README.md)
- [Job Titles Constants](../../job-titles/constants/README.md)
- [TongPlaces Constants](../../tong-places/constants/README.md)