# Attendance Accidents Entities Documentation

## Overview

The attendance-accidents/entities folder contains the database entity definitions and interfaces for managing safety accident records in the 현장통 (HongTong) construction site management system. This module defines the core data structure for accident tracking, response management, and compliance reporting with multi-timezone support and comprehensive relationship modeling.

## Technical Architecture

### Component Structure
```
entities/
├── attendance-accident.entity.ts      # TypeORM entity definition
└── attendance-accident.interface.ts   # TypeScript interface contract
```

### Dependencies

#### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity with UUID, timestamps, and soft delete
- `../../tong-place-attendances/entities/tong-place-attendance.entity` - One-to-one attendance relationship
- `../../contractor-permission-profiles/entities/contractor-permission-profile.entity` - Contractor responder tracking
- `../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity` - Partner company responder tracking
- `../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity` - Site manager responder tracking

#### External Dependencies
- `typeorm` - ORM decorators and functionality
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### 1. IAttendanceAccident Interface
**Purpose**: TypeScript contract defining the core accident data structure.

```typescript
interface IAttendanceAccident {
  tongPlaceUUID: string;          // Site identification for filtering
  attendanceDateLocal: Date;      // Local timezone date for business logic
  attendanceDateUTC: Date;        // UTC date for system consistency
  accidentOccurTime: Date;        // When accident happened
  accidentMeasureTime: Date;      // When response was initiated
  accidentReason: string;         // Detailed description of incident
  accidentMeasure: string;        // Response and remediation actions
}
```

**Design Principles**:
- **Timezone Awareness**: Dual date storage for local business needs and global consistency
- **Temporal Tracking**: Separate timestamps for occurrence vs response timing
- **Descriptive Fields**: Comprehensive text fields for detailed documentation
- **Site Association**: Direct site UUID for efficient filtering and permissions

### 2. AttendanceAccident Entity
**Purpose**: Primary database entity extending the interface with full relationship modeling.

#### Core Fields

**Site and Date Management**:
```typescript
@Column({ nullable: false })
tongPlaceUUID: string;  // Denormalized site ID for efficient queries

@Column({ type: 'timestamp', nullable: false })
attendanceDateLocal: Date;  // Business timezone (KST)

@Column({ type: 'timestamp', nullable: false })
attendanceDateUTC: Date;  // System timezone (UTC)
```

**Accident Timeline**:
```typescript
@Column({ type: 'timestamp', precision: 6, nullable: true })
accidentOccurTime: Date;  // Microsecond precision for exact timing

@Column({ type: 'timestamp', precision: 6, nullable: true })
accidentMeasureTime: Date;  // Response initiation timestamp
```

**Descriptive Content**:
```typescript
@Column({ nullable: true })
accidentReason: string;  // Investigation findings and cause analysis

@Column({ nullable: true })
accidentMeasure: string;  // Corrective actions and prevention measures
```

#### Relationship Architecture

**1. Attendance Association**:
```typescript
@OneToOne(() => TongPlaceAttendance, 
  (attendance) => attendance.attendanceAccident,
  { onDelete: 'CASCADE' }
)
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceAttendanceUUID' })
tongPlaceAttendance: TongPlaceAttendance;
```
- **Relationship Type**: One-to-one exclusive relationship
- **Cascade Behavior**: Accident deleted when attendance is removed
- **Business Logic**: Every accident must be associated with specific attendance record

**2. Responder Tracking System**:
The entity supports three types of responders through optional relationships:

```typescript
// Contractor (Individual Worker/Company) Responder
@ManyToOne(() => ContractorPermissionProfile, { nullable: true })
@JoinColumn({ referencedColumnName: 'uuid', name: 'responderContractorPermissionProfileUUID' })
responderContractorPermissionProfile: ContractorPermissionProfile;

// Partner Company Responder  
@ManyToOne(() => PartnerCompanyPermissionProfile, { nullable: true })
@JoinColumn({ referencedColumnName: 'uuid', name: 'responderPartnerCompanyPermissionProfileUUID' })
responderPartnerCompanyPermissionProfile: PartnerCompanyPermissionProfile;

// Site Manager Responder
@ManyToOne(() => TongPlacePermissionProfile, { nullable: true })
@JoinColumn({ referencedColumnName: 'uuid', name: 'responderTongPlacePermissionProfileUUID' })
responderTongPlacePermissionProfile: TongPlacePermissionProfile;
```

## Business Logic and Rules

### Data Integrity Constraints
1. **Required Attendance Link**: Every accident must connect to valid attendance record
2. **Site Consistency**: tongPlaceUUID must match the attendance's site
3. **Timeline Logic**: accidentMeasureTime must be after accidentOccurTime
4. **Single Responder**: Only one responder type should be set per accident

### Timezone Handling Strategy
- **Local Time**: Used for business reporting and user interfaces
- **UTC Time**: Used for system operations and cross-timezone consistency
- **Precision**: Microsecond precision captures exact incident timing
- **Indexing**: Both timestamps indexed for efficient date range queries

### Permission and Access Control
- **Site-Level Filtering**: tongPlaceUUID enables efficient site-based access control
- **Responder Hierarchy**: Contractor < Partner Company < Site Manager authority levels
- **Role-Based Access**: Different permission profiles control who can respond to accidents

## Integration Points

### Database Integration
- **Primary Table**: `attendance_accidents` with soft delete support
- **Foreign Keys**: Multiple optional foreign keys to permission profiles
- **Indexing Strategy**: 
  - Primary index on UUID
  - Composite index on (tongPlaceUUID, attendanceDateLocal) for site queries
  - Index on attendanceDateUTC for system-wide date filtering

### ORM Integration
- **Base Entity**: Inherits UUID, timestamps, and soft delete from `RemoBaseParanoidEntity`
- **Type Safety**: TypeScript interfaces ensure compile-time type checking
- **Lazy Loading**: Relationships loaded on demand for performance
- **Cascade Management**: Automatic cleanup when parent records deleted

### Service Layer Integration
- **Attendance Service**: Validates attendance existence and site consistency
- **Permission Service**: Manages responder authorization and role verification
- **Timezone Service**: Handles local/UTC conversion based on site configuration
- **Audit Service**: Tracks all changes for compliance and investigation

## Technical Specifications

### Entity Inheritance Hierarchy
```
BaseEntity (TypeORM)
├── RemoBaseEntity (id, uuid, timestamps)
└── RemoBaseParanoidEntity (+ soft delete)
    └── AttendanceAccident (+ accident fields)
```

### Column Specifications
- **UUID Fields**: VARCHAR(36) with unique constraints
- **Timestamp Fields**: MySQL TIMESTAMP with optional microsecond precision
- **Text Fields**: VARCHAR with appropriate length limits
- **Boolean Logic**: Implemented through nullable foreign key patterns

### Relationship Cardinalities
- **AttendanceAccident : TongPlaceAttendance** = 1:1 (required)
- **AttendanceAccident : ContractorPermissionProfile** = N:1 (optional)
- **AttendanceAccident : PartnerCompanyPermissionProfile** = N:1 (optional)  
- **AttendanceAccident : TongPlacePermissionProfile** = N:1 (optional)

### API Documentation Integration
- **Swagger Types**: All fields properly typed for OpenAPI generation
- **Korean Descriptions**: Business-friendly field descriptions
- **Relationship Documentation**: Type hints for nested object structures

## Reconstruction Guidelines

### Adding New Fields
1. Update `IAttendanceAccident` interface first
2. Add corresponding entity column with proper TypeORM decorators
3. Include `@ApiProperty` for Swagger documentation
4. Consider data migration strategy for existing records

### Extending Relationships
1. Define new entity relationships in corresponding modules
2. Add foreign key columns with appropriate naming conventions
3. Update permission logic in service layer
4. Consider impact on existing responder hierarchy

### Timezone Support Enhancement
1. Additional timezone fields should follow Local/UTC pattern
2. Consider precision requirements (timestamp vs datetime)
3. Update indexing strategy for new temporal fields
4. Ensure conversion logic in service layer

### Performance Optimization
1. **Indexing**: Add indexes for new query patterns
2. **Denormalization**: Consider duplicating frequently accessed foreign data
3. **Partitioning**: Large datasets may benefit from date-based partitioning
4. **Caching**: Implement Redis caching for frequently accessed accident data

## Key Patterns and Best Practices

### Entity Design Patterns
- **Interface First**: Always define TypeScript interface before entity
- **Descriptive Documentation**: Each field has clear business purpose
- **Relationship Clarity**: Use descriptive foreign key column names
- **Optional Associations**: Nullable relationships support flexible workflows

### Data Modeling Principles
- **Audit Trail**: All changes tracked through base entity timestamps
- **Soft Delete**: Compliance requires accident record retention
- **Normalized Structure**: Responder details stored in permission profiles
- **Denormalized Optimization**: Site UUID duplicated for query performance

### TypeORM Best Practices
- **Explicit Column Names**: Clear mapping between entity and database
- **Proper Cascading**: Careful cascade configuration prevents data loss
- **Index Strategy**: Indexes align with common query patterns
- **Type Safety**: Strong typing throughout entity definitions

This module represents P1 priority core business functionality essential for construction site safety compliance and incident management systems.