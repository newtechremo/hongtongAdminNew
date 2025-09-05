# Contractor Attendances Entities Documentation

## Component Overview

**Path**: `./src/handler/contractor-attendances/entities`  
**Type**: Entity Definition Module  
**Priority**: P1 (Core Business Functionality)  

The `contractor-attendances/entities` module defines the core database entity for contractor attendance records. This module represents individual worker attendance tracking within the construction site management system, providing the foundational data structure for contractor time tracking, approval workflows, and compliance monitoring.

## Technical Architecture

### Module Structure
```
entities/
└── contractor-attendance.entity.ts    # ContractorAttendance entity definition
```

### Dependencies

#### Internal Dependencies
- `../../../base/hongTongBaseEntity` - HongTongAttendanceEntity base class
- `../../users/entities/user.entity` - User entity for attendance owner
- `../../contractors/entities/contractor.entity` - Contractor entity for company association
- `../../tong-places/entities/tong-place.entity` - TongPlace entity for location association
- `../../job-titles/entities/job-title.entity` - JobTitle entity for role definition
- `../../teams/entities/team.entity` - Team entity for team membership

#### External Dependencies
- `typeorm` - Entity decorators and relationship definitions
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### ContractorAttendance Entity

The `ContractorAttendance` entity extends `HongTongAttendanceEntity` and implements a composite primary key pattern for uniquely identifying attendance records.

#### Inheritance Structure
```
RemoBaseWIthOutPKParanoidEntity
└── HongTongAttendanceEntity (base attendance properties)
    └── ContractorAttendance (contractor-specific relationships)
```

#### Composite Primary Key
The entity uses a composite primary key consisting of three UUID columns:
- `userUUID` - The attending user's identifier
- `contractorUUID` - The associated contractor company identifier  
- `tongPlaceUUID` - The workplace location identifier

This ensures a unique attendance record per user, per contractor, per workplace combination.

#### Entity Relationships

##### User Relationship
```typescript
@ManyToOne(() => User, (user) => user.contractorAttendanceList)
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
@PrimaryColumn({ name: 'userUUID', type: 'uuid' })
user: User | (User & string) | string;
```
- **Type**: Many-to-One relationship with User entity
- **Purpose**: Links attendance record to the specific user who attended
- **Cascade**: No cascade defined (user deletion doesn't auto-delete attendance)
- **Key**: Part of composite primary key

##### Contractor Relationship
```typescript
@ManyToOne(() => Contractor, (contractor) => contractor.contractorAttendanceList, { onDelete: 'CASCADE' })
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
@PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })
contractor: Contractor | (Contractor & string) | string;
```
- **Type**: Many-to-One relationship with Contractor entity
- **Purpose**: Associates attendance with contractor company
- **Cascade**: CASCADE delete (contractor deletion removes all associated attendances)
- **Key**: Part of composite primary key

##### TongPlace Relationship
```typescript
@ManyToOne(() => TongPlace)
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
tongPlace: TongPlace | (TongPlace & string) | string;
```
- **Type**: Many-to-One relationship with TongPlace entity
- **Purpose**: Links attendance to specific workplace location
- **Cascade**: No cascade defined
- **Key**: Part of composite primary key

##### Optional Relationships

###### JobTitle Relationship
```typescript
@ManyToOne(() => JobTitle)
@JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
jobTitle: JobTitle;
```
- **Type**: Many-to-One relationship with JobTitle entity
- **Purpose**: Records the job title/role during attendance
- **Optional**: Can be null
- **Use Case**: Role-specific attendance tracking and reporting

###### Team Relationship
```typescript
@ManyToOne(() => Team)
@JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
team: Team;
```
- **Type**: Many-to-One relationship with Team entity
- **Purpose**: Records team membership during attendance
- **Optional**: Can be null
- **Use Case**: Team-based attendance aggregation and management

## Business Logic and Rules

### Composite Key Business Rules
The three-part composite primary key enforces critical business constraints:

1. **User Uniqueness**: A user can only have one attendance record per contractor per workplace per day
2. **Contractor Association**: Attendance is always tied to a specific contractor company
3. **Location Specificity**: Attendance is location-aware and tied to specific worksites

### Inherited Attendance Properties
From `HongTongAttendanceEntity`, the entity includes:

#### Time Tracking
- `attendanceDateLocal: Date` - Local timezone attendance date (primary key component)
- `attendanceTime: Date` - Precise check-in timestamp
- `attendanceDateUTC: Date` - UTC attendance date for system processing
- `leaveWorkTime: Date` - Precise check-out timestamp
- `leaveWorkDateUTC: Date` - UTC check-out date

#### Attendance Status
- `attendanceApproved: boolean` - Manager approval status (default: false)
- `isFirstAttendance: boolean` - First-time attendance flag (default: true)
- `note: ATTENDANCE_NOTE` - Special notes (accident, system checkout, etc.)

#### Company and Role Information
- `affiliatedCompany: string` - Company affiliation text
- `role: TRole` - User role during attendance
- `timeZone: TIME_ZONE` - Timezone for attendance recording

### Data Integrity Rules
1. **Soft Deletes**: Inherits paranoid deletion through base entity
2. **Audit Trail**: Automatic createdAt/updatedAt timestamps
3. **Cascade Deletion**: Only contractor deletion cascades to attendances
4. **Referential Integrity**: All foreign keys must reference valid entities

## Integration Points

### With User Management System
- Bidirectional relationship with User entity
- User entity maintains `contractorAttendanceList` collection
- Supports user attendance history tracking

### With Contractor Management
- Strong association with contractor companies
- Supports contractor-wide attendance analytics
- Cascade deletion maintains data consistency

### With Workplace Management
- Location-specific attendance tracking
- Supports site-based attendance reporting
- Multi-site contractor attendance support

### With Organizational Structure
- Optional team-based attendance grouping
- Job title-specific attendance tracking
- Hierarchical reporting and analytics

### With Approval Workflows
- First-attendance approval requirement
- Manager approval integration
- Status tracking for compliance

## Technical Specifications

### Database Schema
```sql
CREATE TABLE contractor_attendance (
  uuid VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  attendance_date_local TIMESTAMP NOT NULL,
  attendance_time TIMESTAMP(6) NOT NULL,
  attendance_date_utc TIMESTAMP NOT NULL,
  leave_work_time TIMESTAMP(6) NULL,
  leave_work_date_utc TIMESTAMP NULL,
  affiliated_company VARCHAR(255) NULL,
  note ENUM(...) NULL,
  attendance_approved BOOLEAN DEFAULT FALSE,
  is_first_attendance BOOLEAN DEFAULT TRUE,
  role ENUM(...) DEFAULT 'COMMON_MEMBER',
  time_zone ENUM(...) DEFAULT 'Asia/Seoul',
  userUUID VARCHAR(36) NOT NULL,
  contractorUUID VARCHAR(36) NOT NULL,
  tongPlaceUUID VARCHAR(36) NOT NULL,
  jobTitleUUID VARCHAR(36) NULL,
  teamUUID VARCHAR(36) NULL,
  PRIMARY KEY (userUUID, contractorUUID, tongPlaceUUID, attendance_date_local),
  FOREIGN KEY (userUUID) REFERENCES users(uuid),
  FOREIGN KEY (contractorUUID) REFERENCES contractors(uuid) ON DELETE CASCADE,
  FOREIGN KEY (tongPlaceUUID) REFERENCES tong_places(uuid),
  FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid),
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid)
);
```

### Type Definitions
The entity supports flexible type handling:
```typescript
// Relationships can be entities, intersection types, or strings
user: User | (User & string) | string;
contractor: Contractor | (Contractor & string) | string;
tongPlace: TongPlace | (TongPlace & string) | string;
```

### Index Considerations
Recommended indexes for performance:
- Primary key index (composite)
- Individual foreign key indexes
- Date range queries on attendance_date_utc
- Status-based queries on attendance_approved

## Reconstruction Guidelines

### Entity Modifications
1. **Adding Properties**: Add new columns to base `HongTongAttendanceEntity` if applicable to all attendance types
2. **Relationship Changes**: Coordinate with related entities to maintain referential integrity
3. **Migration Strategy**: Use TypeORM migrations for schema changes
4. **Backward Compatibility**: Consider API impact when modifying existing properties

### Performance Optimization
1. **Query Optimization**: Use appropriate select strategies from constants module
2. **Eager Loading**: Consider relationship loading patterns for common queries
3. **Indexing**: Add indexes for frequently queried combinations
4. **Partitioning**: Consider date-based partitioning for large datasets

### Security Considerations
1. **Access Control**: Implement row-level security based on contractor and user associations
2. **Data Privacy**: Ensure personal information handling complies with privacy regulations
3. **Audit Requirements**: Maintain complete audit trail for attendance modifications
4. **Soft Deletes**: Use paranoid deletion to maintain compliance records

### Business Rule Validation
1. **Composite Key Validation**: Ensure uniqueness constraints are enforced
2. **Date Validation**: Validate attendance dates against business rules
3. **Approval Workflow**: Implement proper approval state transitions
4. **Role Validation**: Ensure role assignments are valid for the context

## Domain Integration

### Attendance Management Ecosystem
This entity serves as the cornerstone of contractor attendance tracking:
- **Primary Data Source**: For contractor-specific attendance statistics
- **Approval Workflows**: First-attendance and regular approval processes
- **Compliance Reporting**: Safety and regulatory compliance tracking
- **Analytics Foundation**: Performance and utilization analytics

### Multi-Tenant Architecture
The composite key design supports multi-tenant scenarios:
- **Contractor Isolation**: Data is naturally segregated by contractor
- **Workplace Segmentation**: Site-specific data access patterns
- **User Association**: Personal attendance history across multiple engagements

### Temporal Data Management
The entity supports comprehensive time-based analysis:
- **Dual Timezone Support**: Local and UTC time tracking
- **Historical Analysis**: Soft-delete preservation for historical reporting
- **Real-time Tracking**: Precise timestamp recording for operational needs

This entity represents the foundational data structure for contractor attendance management, providing the necessary flexibility, integrity, and performance characteristics required for enterprise-scale construction site management.