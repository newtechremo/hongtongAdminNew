# TongPlace Attendances Entity Documentation

## Overview

The `tong-place-attendances/entities` directory contains the core data model for TongPlace attendance records. This entity represents the primary attendance tracking system for construction sites, managing complex relationships between users, sites, companies, and attendance metadata.

## Component Purpose

The `TongPlaceAttendance` entity serves as:
- **Central Attendance Record**: Primary attendance tracking for construction sites
- **Multi-Company Support**: Handles contractor, partner company, and direct TongPlace affiliations
- **Complex Relationships**: Links users, sites, teams, job titles, and accident records
- **Flexible Filtering**: Supports role-based and company-based attendance queries

## Entity Analysis: tong-place-attendance.entity.ts

### Entity Structure

**Base Class**: `HongTongAttendanceEntity`
- Extends the project's attendance base entity
- Inherits common attendance fields (times, approval status, etc.)
- Provides consistent attendance behavior across modules

**Primary Table**: `TongPlaceAttendance`
- Stores attendance records specific to construction sites
- Composite primary key: `(userUUID, tongPlaceUUID)`
- Supports cascade deletion from TongPlace

### Core Fields

#### Company Affiliation Management
```typescript
@Column({ nullable: true, default: ATTENDANCE_COMPANY_TYPE.TONG_PLACE })
affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;

@Column({ nullable: true })
contractorUUID?: string;

@Column({ nullable: true })
partnerCompanyUUID?: string;
```

**Business Logic:**
- **Flexible Affiliation**: Workers can belong to contractors, partner companies, or directly to TongPlace
- **Default Behavior**: Defaults to TONG_PLACE affiliation when no specific company
- **Optional References**: UUIDs are nullable to support direct TongPlace workers

#### Role-Based Filtering
```typescript
@Column({ nullable: true })
contractorRole?: string;

@Column({ nullable: true })
partnerCompanyRole?: string;
```

**Purpose:**
- **Permission Integration**: Stores role information for attendance filtering
- **Query Optimization**: Enables efficient role-based attendance queries
- **Audit Trail**: Maintains role context at time of attendance

### Relationship Architecture

#### 1. User Relationship (Many-to-One)
```typescript
@ManyToOne(() => User, (user) => user.tongPlaceAttendanceList)
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
@PrimaryColumn({ name: 'userUUID', type: 'uuid' })
user: User | (User & string) | string;
```

**Design Pattern:**
- **Composite Primary Key**: userUUID forms part of the primary key
- **Cascade Protection**: User deletion affects attendance records
- **Flexible Type**: Supports entity object, string, or hybrid types

#### 2. TongPlace Relationship (Many-to-One)
```typescript
@ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceAttendanceList, 
  { onDelete: 'CASCADE' })
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
tongPlace: TongPlace | (TongPlace & string) | string;
```

**Key Features:**
- **Cascade Deletion**: When TongPlace is deleted, all attendance records are removed
- **Site-Specific**: Each attendance record tied to specific construction site
- **Primary Key Component**: tongPlaceUUID is part of composite key

#### 3. Accident Relationship (One-to-One, Optional)
```typescript
@OneToOne(() => AttendanceAccident, (attendanceAccident) => attendanceAccident.tongPlaceAttendance,
  { onDelete: 'CASCADE', nullable: true })
@JoinColumn({ referencedColumnName: 'uuid', name: 'attendanceAccidentUUID' })
attendanceAccident: TongPlaceAttendance;
```

**Safety Integration:**
- **Optional Association**: Not all attendance records have accidents
- **Cascade Deletion**: Accident records deleted with attendance
- **Safety Tracking**: Links attendance to safety incident reporting

#### 4. Team Relationship (Many-to-One, Optional)
```typescript
@ManyToOne(() => Team)
@JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
team: Team;
```

**Organizational Structure:**
- **Team Assignment**: Workers belong to specific teams
- **Optional Membership**: Some workers may not be assigned to teams
- **Organizational Hierarchy**: Supports team-based attendance management

#### 5. JobTitle Relationship (Many-to-One, Optional)
```typescript
@ManyToOne(() => JobTitle)
@JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
jobTitle: JobTitle;
```

**Role Management:**
- **Position Tracking**: Records worker's job title at time of attendance
- **Optional Field**: Supports workers without formal job titles
- **Historical Record**: Maintains job title context for attendance

## Technical Architecture

### Database Schema Design

#### Primary Key Strategy
- **Composite Key**: `(userUUID, tongPlaceUUID)`
- **Unique Constraint**: One attendance record per user per site per day (enforced by base class)
- **UUID References**: All foreign keys use UUID for consistency

#### Index Strategy
```sql
-- Implied indexes from relationships
INDEX on userUUID (foreign key)
INDEX on tongPlaceUUID (foreign key)
INDEX on teamUUID (foreign key)
INDEX on jobTitleUUID (foreign key)
INDEX on attendanceAccidentUUID (foreign key)

-- Additional filtering indexes (likely)
INDEX on (contractorUUID, contractorRole)
INDEX on (partnerCompanyUUID, partnerCompanyRole)
INDEX on affiliatedCompanyType
```

#### Nullable Field Strategy
- **Company UUIDs**: Nullable to support flexible affiliation
- **Role Fields**: Nullable to support workers without specific roles
- **Relationships**: Team and JobTitle are optional to support various worker types

### Inheritance Pattern

**Base Class**: `HongTongAttendanceEntity`
```typescript
// Inherited fields (from base class):
// - attendanceDateLocal: string
// - attendanceTime: Date
// - attendanceDateUTC: string
// - leaveWorkTime?: Date
// - leaveWorkDateUTC?: string
// - attendanceApproved: boolean
// - isFirstAttendance: boolean
// - note?: string
// - role?: TRole
```

**Extension Pattern:**
- **Company-Specific Fields**: Adds TongPlace-specific company affiliation
- **Filtering Fields**: Adds role-based filtering capabilities
- **Relationship Extensions**: Adds TongPlace-specific relationships

## Business Domain Integration

### Company Type Support
```typescript
enum ATTENDANCE_COMPANY_TYPE {
  CONTRACTOR = 'CONTRACTOR',
  PARTNER_COMPANY = 'PARTNER_COMPANY',
  TONG_PLACE = 'TONG_PLACE'
}
```

**Business Rules:**
- **Contractor Workers**: Employees of main construction company
- **Partner Company Workers**: Employees of subcontractor companies
- **TongPlace Workers**: Direct employees of the site owner

### Role-Based Access Control
- **Role Filtering**: Enables permission-based attendance queries
- **Company Context**: Role interpretation depends on company type
- **Historical Tracking**: Maintains role at time of attendance

### Safety Integration
- **Accident Linking**: Direct connection to safety incident reports
- **Cascade Behavior**: Safety data lifecycle tied to attendance
- **Optional Association**: Supports both safe and incident-related attendance

## Integration Points

### Related Modules
- **Users**: Core user management and authentication
- **TongPlaces**: Construction site management
- **Teams**: Organizational structure and team management
- **JobTitles**: Position and role definitions
- **AttendanceAccidents**: Safety incident management
- **Contractors**: Main contractor company management
- **PartnerCompanies**: Subcontractor company management

### Data Flow Patterns
```
User Check-in → TongPlace Validation → Company Affiliation → 
Team Assignment → Job Title Verification → Attendance Record Creation
```

### Query Patterns
```typescript
// Company-based filtering
WHERE affiliatedCompanyType = 'CONTRACTOR' 
  AND contractorUUID = ? 
  AND contractorRole = ?

// Site-based queries
WHERE tongPlaceUUID = ? 
  AND attendanceDateLocal = ?

// Team-based reports
WHERE teamUUID = ? 
  AND attendanceApproved = true
```

## Security and Validation

### Data Integrity
- **Foreign Key Constraints**: Ensures referential integrity
- **Composite Primary Key**: Prevents duplicate attendance records
- **Cascade Deletion**: Maintains data consistency on deletions
- **UUID Validation**: Prevents malformed identifiers

### Access Control
- **Role-Based Filtering**: Supports permission-based data access
- **Company Segregation**: Enables company-specific attendance views
- **Site Isolation**: Attendance data isolated by TongPlace

## Performance Considerations

### Query Optimization
- **Indexed Foreign Keys**: Fast relationship traversal
- **Company Filtering**: Efficient company-based queries
- **Date Range Queries**: Optimized for time-based reporting

### Storage Efficiency
- **Nullable Fields**: Reduces storage for unused company affiliations
- **UUID References**: Consistent identifier strategy
- **Normalized Relationships**: Reduces data duplication

## Reconstruction Guidelines

### Adding New Company Types
1. Extend `ATTENDANCE_COMPANY_TYPE` enum
2. Add corresponding UUID and role fields
3. Update business logic to handle new type
4. Consider migration strategy for existing data

### Extending Relationships
1. Follow existing relationship patterns
2. Consider nullable vs required relationships
3. Implement appropriate cascade behaviors
4. Update related DTOs and services

### Performance Optimization
1. Monitor query patterns for new indexes
2. Consider partitioning for large datasets
3. Implement caching for frequently accessed data
4. Optimize cascade operations for bulk deletions

### Data Migration Considerations
1. Handle existing attendance records during schema changes
2. Preserve historical data integrity
3. Consider backward compatibility requirements
4. Plan for zero-downtime migrations

## Error Handling Patterns

### Constraint Violations
- **Duplicate Attendance**: Composite key prevents multiple daily records
- **Missing References**: Foreign key constraints ensure valid relationships
- **Invalid Company Types**: Enum validation prevents invalid affiliations

### Cascade Effects
- **TongPlace Deletion**: All attendance records automatically removed
- **User Deletion**: Consider orphaned attendance handling
- **Team/JobTitle Changes**: Historical records maintain original assignments

This entity represents a sophisticated attendance tracking system designed for multi-company construction site management, with strong data integrity, flexible querying capabilities, and comprehensive relationship modeling.