# Partner Company Attendance Infos Entities

## Component Overview

The `partner-company-attendance-infos/entities` directory contains the core TypeORM entity definition for tracking partner company attendance information. This entity serves as a composite key-based junction table that aggregates attendance data for partner company members across different workplaces (TongPlaces).

## Technical Architecture

### Directory Structure
```
entities/
└── partner-company-attendance-info.entity.ts  # Main entity definition
```

### Dependencies

#### Internal Dependencies
- `../../../base/hongTongBaseEntity` - HongTongAttendanceInfoEntity base class
- `../../users/entities/user.entity` - User entity for attendance tracking
- `../../partner-companies/entities/partner-company.entity` - Partner company entity
- `../../tong-places/entities/tong-place.entity` - Workplace entity

#### External Dependencies
- `typeorm` - ORM decorators and types (Column, Entity, JoinColumn, OneToOne)
- `@nestjs/swagger` - API documentation decorators (ApiProperty)

## Core Implementation

### Entity Definition

```typescript
@Entity()
export class PartnerCompanyAttendanceInfo extends HongTongAttendanceInfoEntity {
  // Composite Primary Key
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  
  @Column({ name: 'partnerCompanyUUID', type: 'uuid', primary: true })
  partnerCompanyUUID: string;
  
  @Column({ name: 'tongPlaceUUID', type: 'uuid', primary: true })
  tongPlaceUUID: string;

  // One-to-One Relationships
  @OneToOne(() => User)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  user: User | (User & string) | string;
  
  @OneToOne(() => PartnerCompany)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
  
  @OneToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
```

### Inherited Base Entity Properties

From `HongTongAttendanceInfoEntity`, this entity inherits:

#### Attendance Time Tracking
- **`firstAttendanceTime: Date`** - First recorded attendance time (timestamp with precision 6)
- **`lastAttendanceTime: Date`** - Most recent attendance time (timestamp with precision 6)

#### Business Logic Fields
- **`affiliatedCompany: string`** - Company affiliation information
- **`attendanceApproved: boolean`** - Attendance approval status (default: false for first-time attendance)
- **`isFirstAttendance: boolean`** - First-time attendance flag for admin approval workflow
- **`role: TRole`** - User role for attendance filtering (default: COMMON_MEMBER)

#### Related Entities
- **`jobTitle: JobTitle`** - Job title/position information
- **`team: Team`** - Team membership information

#### Audit Fields (from RemoBaseWIthOutPKParanoidEntity)
- **`uuid: string`** - Unique identifier
- **`createdAt: Date`** - Record creation timestamp
- **`updatedAt: Date`** - Last modification timestamp
- **`deletedAt: Date`** - Soft deletion timestamp

## Business Logic and Rules

### Composite Key Design
The entity uses a three-part composite primary key:
1. **`userUUID`** - Identifies the individual user
2. **`partnerCompanyUUID`** - Identifies the partner company context
3. **`tongPlaceUUID`** - Identifies the specific workplace

This design ensures:
- **Unique Context**: Each user-company-workplace combination has exactly one attendance info record
- **Data Integrity**: Prevents duplicate attendance info records
- **Scalability**: Supports users working for multiple companies at different sites

### Attendance Approval Workflow
```
First Attendance (isFirstAttendance: true)
    ↓
Admin Review Required (attendanceApproved: false)
    ↓
Admin Approval Decision
    ↓
Approved (attendanceApproved: true) → Regular attendance tracking
```

### Time Boundary Tracking
- **First Attendance Time**: Records when user first checked in at this company-workplace combination
- **Last Attendance Time**: Tracks most recent activity for reporting and analytics
- **Purpose**: Enables time-range analysis and attendance pattern recognition

## Integration Points

### Database Relationships

#### User Relationship
```typescript
@OneToOne(() => User)
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
```
- Links to the individual user who performed the attendance
- Provides access to user personal information and authentication data

#### Partner Company Relationship
```typescript
@OneToOne(() => PartnerCompany)
@JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
```
- Associates attendance with specific partner company
- Enables company-level attendance reporting and management

#### TongPlace Relationship
```typescript
@OneToOne(() => TongPlace)
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
```
- Links attendance to specific workplace/construction site
- Supports multi-site attendance tracking

### Type Safety Features
The relationships support flexible typing:
```typescript
user: User | (User & string) | string;
```
This allows for:
- **Full Entity Loading**: Complete User object
- **Intersection Types**: User object with additional string properties
- **String References**: UUID-only references for performance

## Technical Specifications

### Database Schema
```sql
CREATE TABLE partner_company_attendance_info (
    userUUID VARCHAR(36) PRIMARY KEY,
    partnerCompanyUUID VARCHAR(36) PRIMARY KEY,
    tongPlaceUUID VARCHAR(36) PRIMARY KEY,
    uuid VARCHAR(36) UNIQUE NOT NULL,
    firstAttendanceTime TIMESTAMP(6) NOT NULL,
    lastAttendanceTime TIMESTAMP(6) NOT NULL,
    affiliatedCompany VARCHAR(255),
    attendanceApproved BOOLEAN NOT NULL DEFAULT FALSE,
    isFirstAttendance BOOLEAN NOT NULL DEFAULT FALSE,
    role VARCHAR(50) DEFAULT 'COMMON_MEMBER',
    jobTitleUUID VARCHAR(36),
    teamUUID VARCHAR(36),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deletedAt TIMESTAMP NULL,
    
    FOREIGN KEY (userUUID) REFERENCES users(uuid),
    FOREIGN KEY (partnerCompanyUUID) REFERENCES partner_companies(uuid),
    FOREIGN KEY (tongPlaceUUID) REFERENCES tong_places(uuid),
    FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid),
    FOREIGN KEY (teamUUID) REFERENCES teams(uuid)
);
```

### Performance Considerations
- **Composite Primary Key**: Optimized for queries filtering by user-company-workplace combinations
- **Timestamp Precision**: 6-digit precision for accurate attendance timing
- **Indexed Relationships**: Foreign key constraints provide automatic indexing
- **Soft Deletion**: Paranoid deletion pattern maintains data history

### Memory Management
- **Lazy Loading**: Relationships loaded on-demand unless explicitly selected
- **Selective Loading**: Constants module provides optimized field selection
- **Type Flexibility**: Supports both full object and reference-only loading

## Domain Context

### Business Purpose
Partner Company Attendance Info serves as:
- **Aggregation Point**: Centralizes attendance data for partner company members
- **Approval Gateway**: Manages first-time attendance approval workflow
- **Reporting Foundation**: Provides data for attendance analytics and compliance
- **Multi-Context Support**: Handles users working across multiple companies and sites

### Use Cases
1. **First-Time Registration**: New worker joins partner company at specific site
2. **Attendance Tracking**: Ongoing attendance monitoring and reporting
3. **Cross-Site Analysis**: Tracking workers who move between different TongPlaces
4. **Company Performance**: Partner company attendance metrics and compliance

### Data Flow
```
User Check-In → Partner Company Attendance → Attendance Info Update
                            ↓
                    Admin Approval (if first time)
                            ↓
                    Reporting & Analytics
```

## Reconstruction Guidelines

### Entity Modification Best Practices
1. **Preserve Composite Key**: Maintain the three-part primary key structure
2. **Extend Base Class**: Utilize HongTongAttendanceInfoEntity for common functionality
3. **Relationship Consistency**: Ensure foreign key relationships remain valid
4. **API Documentation**: Update @ApiProperty descriptions for new fields

### Adding New Relationships
1. Use appropriate TypeORM decorators (@OneToOne, @ManyToOne, etc.)
2. Include JoinColumn specifications for explicit foreign key naming
3. Add corresponding @ApiProperty documentation
4. Update related constants for query selection

### Migration Considerations
- **Composite Key Changes**: Require careful migration planning
- **Relationship Modifications**: May affect multiple related tables
- **Index Management**: Consider performance impact of schema changes
- **Data Migration**: Plan for existing data transformation if needed

### Testing Strategies
1. **Composite Key Uniqueness**: Verify constraint enforcement
2. **Relationship Loading**: Test eager vs lazy loading scenarios
3. **Cascade Operations**: Validate foreign key constraint behavior
4. **Performance Testing**: Monitor query performance with realistic data volumes

## Related Documentation
- [Partner Company Attendance Infos Constants](../constants/README.md)
- [Base Entity Documentation](../../../../base/README.md)
- [Partner Companies Entities](../../partner-companies/entities/README.md)
- [Users Entities](../../users/entities/README.md)
- [TongPlaces Entities](../../tong-places/entities/README.md)