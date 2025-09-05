# Partner Company Attendance Infos Constants

## Component Overview

The `partner-company-attendance-infos/constants` directory contains TypeORM query selection constants for the PartnerCompanyAttendanceInfo entity. This module is part of the Partner Company attendance management domain, providing standardized field selection patterns for database queries.

## Technical Architecture

### Directory Structure
```
constants/
├── partner-company-attendance-info.default-select.ts   # Base field selection
└── partner-company-attendance-info.relation-select.ts  # Extended selection with relations
```

### Dependencies

#### Internal Dependencies
- `../entities/partner-company-attendance-info.entity` - Core entity definition
- `../../teams/constants/team.default-select` - Team selection constants
- `../../job-titles/constants/job-title.default-select` - Job title selection constants

#### External Dependencies
- `typeorm` - FindOptionsSelect type for type-safe field selection

### Core Implementation

#### 1. Default Selection Pattern (`partner-company-attendance-info.default-select.ts`)

```typescript
export const PartnerCompanyAttendanceInfoDefaultSelect: FindOptionsSelect<PartnerCompanyAttendanceInfo> = {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    firstAttendanceTime: true,
    lastAttendanceTime: true,
    affiliatedCompany: true,
    attendanceApproved: true,
    isFirstAttendance: true,
    role: true,
    userUUID: true,
    partnerCompanyUUID: true,
    tongPlaceUUID: true,
};
```

**Selected Fields:**
- **Audit Fields**: `uuid`, `createdAt`, `updatedAt`, `deletedAt` - Standard entity tracking
- **Attendance Tracking**: `firstAttendanceTime`, `lastAttendanceTime` - Time-based attendance data
- **Business Context**: `affiliatedCompany`, `attendanceApproved`, `isFirstAttendance` - Status indicators
- **Role Information**: `role` - User role within the partner company context
- **Reference Keys**: `userUUID`, `partnerCompanyUUID`, `tongPlaceUUID` - Entity relationships

#### 2. Extended Selection Pattern (`partner-company-attendance-info.relation-select.ts`)

```typescript
export const PartnerCompanyAttendanceInfoWithTeamAndJobTitleSelect: FindOptionsSelect<PartnerCompanyAttendanceInfo> = {
    ...PartnerCompanyAttendanceInfoDefaultSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
};
```

**Extended Features:**
- **Composition Pattern**: Extends base selection using spread operator
- **Related Entity Selection**: Includes team and job title information
- **Lazy Loading Optimization**: Pre-selects commonly accessed related data

## Business Logic and Rules

### Attendance Information Context
The PartnerCompanyAttendanceInfo entity serves as a junction/summary entity that:

1. **Links Attendance to Company**: Connects individual attendances to partner company context
2. **Tracks Time Boundaries**: Records first and last attendance times for reporting
3. **Manages Approval State**: Tracks whether attendance has been approved by management
4. **Identifies Initial Status**: Flags first-time attendance for special handling

### Selection Strategy
The constants implement a layered selection approach:

- **Base Layer**: Essential fields for basic operations
- **Extended Layer**: Includes related entities for comprehensive views
- **Performance Optimization**: Pre-defines commonly used field combinations

## Integration Points

### Usage in Services
```typescript
// Basic attendance info retrieval
const attendanceInfo = await repository.findOne({
    select: PartnerCompanyAttendanceInfoDefaultSelect,
    where: { uuid: attendanceInfoUUID }
});

// Detailed view with relationships
const detailedInfo = await repository.findOne({
    select: PartnerCompanyAttendanceInfoWithTeamAndJobTitleSelect,
    where: { uuid: attendanceInfoUUID }
});
```

### Related Modules
- **PartnerCompanyAttendances**: Parent attendance records
- **Teams**: Organizational structure
- **JobTitles**: Role definitions
- **Users**: Individual user data
- **TongPlaces**: Workplace context

## Technical Specifications

### Type Safety
- Utilizes TypeScript's `FindOptionsSelect<T>` for compile-time field validation
- Ensures selected fields exist on the entity
- Prevents runtime errors from invalid field selection

### Performance Characteristics
- **Selective Loading**: Only retrieves necessary fields
- **Relationship Optimization**: Pre-loads frequently accessed relations
- **Query Efficiency**: Reduces data transfer and memory usage

### Memory Management
- Avoids loading large text fields or binary data unless specifically needed
- Optimizes for typical business operation scenarios
- Supports both summary and detailed views

## Domain Context

### Business Purpose
Partner Company Attendance Infos serve as:
- **Aggregation Layer**: Summarizes attendance data at the company level
- **Approval Tracking**: Manages attendance validation workflow
- **Time Range Analysis**: Provides temporal boundaries for reporting
- **First-Time Handling**: Special processing for initial attendances

### Data Flow
```
Individual Attendance → Partner Company Attendance Info → Reporting/Analytics
                    ↓
            Team Assignment ← Job Title Classification
```

## Reconstruction Guidelines

### Adding New Selection Patterns
1. Create new constant following naming convention: `PartnerCompanyAttendanceInfo{Purpose}Select`
2. Import required dependencies for related entities
3. Use composition pattern with spread operator for extensions
4. Include appropriate TypeScript typing with `FindOptionsSelect<PartnerCompanyAttendanceInfo>`

### Field Selection Best Practices
1. **Always Include**: `uuid`, audit timestamps for traceability
2. **Context Awareness**: Include foreign keys for relationship context
3. **Performance Balance**: Select enough for business logic without over-fetching
4. **Consistent Naming**: Follow established patterns across similar entities

### Maintenance Considerations
- Update selections when entity fields are added/removed
- Verify related entity selections remain valid
- Test query performance with realistic data volumes
- Document business reasons for field inclusion/exclusion

## Related Documentation
- [Partner Company Attendance Infos Entities](../entities/README.md)
- [Partner Company Attendances Module](../../partner-company-attendances/README.md)
- [Teams Constants](../../teams/constants/README.md)
- [Job Titles Constants](../../job-titles/constants/README.md)