# Team Attendance Counts Entities

## Overview

The `team-attendance-counts/entities` folder contains entity definitions for team-level attendance counting functionality within the HongTong construction site management system. This component is classified as **P1 (Core Business)** functionality, providing critical team-based attendance aggregation capabilities.

## Component Purpose

This entities module defines the data model for tracking attendance counts at the team level, enabling statistical analysis and reporting of team-based attendance patterns across construction sites (TongPlaces).

## Technical Architecture

### Entity Structure

#### TeamAttendanceCount Entity
**File**: `team-attendance-count.entity.ts`  
**Location**: `src/handler/team-attendance-counts/entities:20`

```typescript
@Entity()
export class TeamAttendanceCount extends HongTongAttendanceCountEntity {
  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  @PrimaryColumn({ name: 'teamUUID', type: 'uuid' })
  team: Team;

  @ManyToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
```

### Inheritance Hierarchy

```
RemoBaseEntity
    ↓
RemoBaseWIthOutPKParanoidEntity  
    ↓
HongTongAttendanceCountEntity
    ↓
TeamAttendanceCount
```

The entity inherits from `HongTongAttendanceCountEntity`, which provides:
- Base attendance counting functionality
- Paranoid deletion support (soft delete)
- Standard audit fields (createdAt, updatedAt, deletedAt)
- Attendance-specific fields (count, date, etc.)

## Dependencies

### Internal Dependencies
- **Team Entity**: `../../teams/entities/team.entity`
- **TongPlace Entity**: `../../tong-places/entities/tong-place.entity`  
- **Base Entity**: `../../../base/hongTongBaseEntity`

### External Dependencies
- **TypeORM**: Entity decorators (`@Entity`, `@ManyToOne`, `@JoinColumn`, `@PrimaryColumn`)
- **Swagger**: API documentation (`@ApiProperty`)

## Core Implementation Details

### Primary Key Composition
The entity uses a composite primary key consisting of:
- `teamUUID`: UUID reference to the Team entity
- `tongPlaceUUID`: UUID reference to the TongPlace entity

This design ensures unique attendance counts per team per construction site.

### Relationship Mapping

#### Team Relationship
- **Type**: Many-to-One with CASCADE delete
- **Join Column**: `teamUUID` references `Team.uuid`
- **Constraint**: Required, non-nullable
- **Business Logic**: When a team is deleted, all associated attendance counts are automatically removed

#### TongPlace Relationship  
- **Type**: Many-to-One
- **Join Column**: `tongPlaceUUID` references `TongPlace.uuid`
- **Constraint**: Required, non-nullable
- **Type Union**: Supports `TongPlace | (TongPlace & string) | string` for flexibility

## Business Logic and Rules

### Attendance Counting Logic
1. **Team-Level Aggregation**: Counts are maintained at the team level rather than individual contractor level
2. **Site-Specific Tracking**: Each count is tied to a specific construction site (TongPlace)
3. **Temporal Tracking**: Inherits date-based tracking from base attendance count entity
4. **Soft Deletion**: Supports paranoid deletion for audit trail maintenance

### Data Integrity Rules
- Each team can have multiple attendance count records (one per site per time period)
- Team deletion triggers cascading deletion of all associated counts
- TongPlace relationship maintained for site-specific reporting

## Integration Points

### Team Management System
- Integrates with `teams` module for team information
- Supports team-based attendance aggregation
- Provides team performance metrics

### TongPlace Management
- Links to construction site management system
- Enables site-specific team attendance analysis
- Supports multi-site team deployments

### Attendance System
- Part of broader attendance tracking ecosystem
- Complements individual contractor attendance tracking
- Provides hierarchical attendance data (individual → team → site)

## Technical Specifications

### Database Schema
```sql
-- Generated table structure
CREATE TABLE team_attendance_counts (
  teamUUID uuid NOT NULL,
  tongPlaceUUID uuid NOT NULL,
  -- Inherited from HongTongAttendanceCountEntity
  count int,
  date date,
  createdAt timestamp,
  updatedAt timestamp,
  deletedAt timestamp,
  PRIMARY KEY (teamUUID, tongPlaceUUID),
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid) ON DELETE CASCADE,
  FOREIGN KEY (tongPlaceUUID) REFERENCES tong_places(uuid)
);
```

### API Documentation
All entity fields are documented with Swagger decorators:
- Korean descriptions for business users
- Type safety with TypeScript types
- Required/nullable constraints specified

## Usage Patterns

### Typical Query Patterns
```typescript
// Find team attendance count for specific team and site
const count = await teamAttendanceCountRepository.findOne({
  where: { 
    team: { uuid: teamUUID },
    tongPlace: { uuid: tongPlaceUUID }
  },
  relations: ['team', 'tongPlace']
});

// Get all attendance counts for a team across sites
const teamCounts = await teamAttendanceCountRepository.find({
  where: { team: { uuid: teamUUID } },
  relations: ['tongPlace']
});
```

### Repository Operations
- Standard TypeORM repository operations
- Soft delete queries using paranoid functionality
- Complex joins for reporting queries
- Aggregation queries for dashboard data

## Reconstruction Guidelines

### If Rebuilding This Component
1. **Maintain Composite Key**: Preserve `teamUUID + tongPlaceUUID` composite primary key structure
2. **Cascade Deletion**: Ensure team deletion cascades to attendance counts
3. **Inheritance Chain**: Maintain inheritance from `HongTongAttendanceCountEntity`
4. **Type Flexibility**: Preserve union type for `tongPlace` field for backward compatibility
5. **API Documentation**: Keep Swagger documentation with Korean descriptions

### Extension Points
- Additional indexes for common query patterns
- Validation constraints for business rules
- Calculated fields for derived metrics
- Audit logging enhancements

### Performance Considerations
- Index on `tongPlaceUUID` for site-based queries
- Index on date fields (inherited) for temporal queries
- Consider partitioning for large datasets
- Optimize for read-heavy workloads (reporting)

## Related Components

### Within Attendance Domain
- `contractor-attendance-counts` - Individual contractor attendance
- `partner-company-attendance-counts` - Company-level attendance  
- `tong-place-attendance-counts` - Site-level attendance
- `attendance-counts` - General attendance counting

### External Integrations
- `teams` module - Team management
- `tong-places` module - Construction site management
- `attendances` module - Core attendance tracking
- Reporting and analytics systems

---

*This documentation represents the P1 core business functionality for team-level attendance counting in the HongTong construction management system. The entity design supports multi-site team deployments with comprehensive audit trails and hierarchical attendance data organization.*