# Team Attendances Constants Documentation

## Overview

The `team-attendances/constants` module defines TypeORM query selection constants for the TeamAttendance entity. This is a P1 priority module containing core configuration for database query optimization and data projection in the team attendance management system.

## Component Structure

### Files in this Module
- `team-attendance.default-select.ts` - TypeORM FindOptionsSelect configurations for TeamAttendance entity queries

## Core Implementation

### TeamAttendanceDefaultSelect

**Purpose**: Defines the standard field selection pattern for TeamAttendance entity queries, optimizing database performance by selecting only necessary fields.

**Type**: `FindOptionsSelect<TeamAttendance>`

#### Selected Fields

**Base Entity Fields**:
- `uuid: true` - Primary identifier
- `createdAt: true` - Record creation timestamp
- `updatedAt: true` - Last modification timestamp
- `deletedAt: true` - Soft deletion timestamp (paranoid entity support)

**Attendance Core Fields**:
- `attendanceDateLocal: true` - Local date of attendance
- `attendanceTime: true` - Attendance timestamp
- `attendanceDateUTC: true` - UTC date for attendance
- `leaveWorkTime: true` - Work departure timestamp
- `leaveWorkDateUTC: true` - UTC date for work departure

**Business Logic Fields**:
- `affiliatedCompany: true` - Company affiliation information
- `note: true` - Additional attendance notes
- `attendanceApproved: true` - Approval status boolean
- `isFirstAttendance: true` - First-time attendance flag
- `role: true` - User role in team context

### TeamAttendanceWithPKSelect

**Purpose**: Extended selection configuration that includes primary key relationships for detailed queries requiring related entity data.

**Inheritance**: Extends `TeamAttendanceDefaultSelect` using spread operator

#### Additional Fields

**Primary Key Relationships**:
- `user: true` - Related User entity
- `team: true` - Related Team entity  
- `tongPlace: true` - Related TongPlace entity

## Technical Architecture

### Dependencies

**Internal Dependencies**:
- `FindOptionsSelect` from TypeORM
- `TeamAttendance` entity from `../entities/team-attendance.entity`
- `UserDefaultSelect` from `../../users/constants/user.default-select` (imported but not used in current implementation)

**External Dependencies**:
- TypeORM library for query building

### Integration Points

This constants module integrates with:
- **TeamAttendancesService** - Uses these selections for repository queries
- **TeamAttendance Entity** - Provides field selection for the entity
- **TypeORM Repository Layer** - Applied in `find()`, `findOne()`, and related query methods

## Business Logic

### Query Optimization Strategy

The selection constants implement a two-tier approach:

1. **Default Selection** (`TeamAttendanceDefaultSelect`):
   - Includes essential attendance data without relationships
   - Optimized for list views and basic operations
   - Reduces database load by excluding heavy relationship data

2. **With PK Selection** (`TeamAttendanceWithPKSelect`):
   - Includes related entity primary keys
   - Used for detailed views requiring relationship information
   - Enables join queries while maintaining performance

### Attendance Data Model

The selected fields represent the complete attendance lifecycle:

**Time Tracking**:
- Local and UTC timestamps for attendance and departure
- Supports timezone-aware attendance tracking

**Business Context**:
- Company affiliation tracking
- Role-based attendance recording
- Approval workflow support
- First-time attendance identification

## Technical Specifications

### TypeORM Integration

```typescript
// Usage example in service layer:
const attendances = await this.teamAttendanceRepository.find({
  select: TeamAttendanceDefaultSelect,
  where: conditions
});
```

### Performance Characteristics

- **Field Selection**: Reduces data transfer by selecting only necessary columns
- **Relationship Handling**: Two configurations for different performance needs
- **Index Optimization**: Selected fields align with common query patterns

### Data Types

- **Boolean Fields**: `attendanceApproved`, `isFirstAttendance`
- **Timestamp Fields**: `attendanceTime`, `leaveWorkTime`, `createdAt`, `updatedAt`, `deletedAt`
- **Date Fields**: `attendanceDateLocal`, `attendanceDateUTC`, `leaveWorkDateUTC`
- **String Fields**: `uuid`, `affiliatedCompany`, `note`, `role`
- **Relationship Fields**: `user`, `team`, `tongPlace` (in WithPK variant)

## Reconstruction Guidelines

### Essential Components to Preserve

1. **Two-Tier Selection Pattern**: Maintain both default and with-PK configurations
2. **Base Entity Fields**: Always include uuid, timestamps, and deletedAt
3. **Attendance Core Fields**: Preserve all time-tracking and business logic fields
4. **TypeORM Integration**: Maintain `FindOptionsSelect<TeamAttendance>` typing

### Extension Points

1. **Additional Selections**: Can create specialized selections for specific use cases
2. **Relationship Selections**: Can add more granular relationship field selections
3. **Custom Projections**: Can create domain-specific field combinations

### Critical Dependencies

- TeamAttendance entity definition must exist with all referenced fields
- TypeORM library must be available for `FindOptionsSelect` typing
- Related entities (User, Team, TongPlace) must exist for relationship selections

### Usage Patterns

```typescript
// Standard query with default selection
const attendances = await repository.find({
  select: TeamAttendanceDefaultSelect
});

// Detailed query with relationships
const attendanceWithDetails = await repository.findOne({
  select: TeamAttendanceWithPKSelect,
  where: { uuid: attendanceUUID }
});
```

This constants module is fundamental to the team attendance system's query performance and data consistency. It demonstrates best practices for TypeORM field selection and provides a standardized approach to database query optimization in the attendance management domain.