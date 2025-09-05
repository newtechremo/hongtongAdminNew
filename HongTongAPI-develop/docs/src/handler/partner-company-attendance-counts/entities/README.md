# Partner Company Attendance Counts Entities Documentation

## Overview

The `partner-company-attendance-counts/entities` module defines the database entity for tracking daily attendance statistics for **PartnerCompany** (협력업체) organizations within **TongPlace** (현장) contexts. This P1 priority component serves as the core data model for aggregated attendance analytics, extending the base attendance counting framework to provide partner company-specific metrics within the 현장통 (HongTong) system.

## Component Purpose

This entity module provides the database schema definition for storing and retrieving daily aggregated attendance counts specific to partner companies working at construction sites. It captures comprehensive attendance metrics including role-based counts, demographic tracking, safety incidents, and leave patterns, enabling detailed attendance analytics and reporting for partner company management.

## Technical Architecture

### Core Entity

#### PartnerCompanyAttendanceCount Entity

**Location**: `partner-company-attendance-count.entity.ts`  
**Base Class**: `HongTongAttendanceCountEntity`  
**Database Table**: `partner_company_attendance_counts`

```typescript
@Entity()
export class PartnerCompanyAttendanceCount extends HongTongAttendanceCountEntity {
  // Composite Primary Key and Relationships
  @ManyToOne(() => PartnerCompany, ...)
  @PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
  partnerCompany: PartnerCompany | string;
  
  @ManyToOne(() => TongPlace)  
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | string;
}
```

### Architecture Patterns Applied

1. **Entity Inheritance**: Extends `HongTongAttendanceCountEntity` for consistent attendance counting structure
2. **Composite Primary Key**: Uses partner company and tong place UUIDs as composite key
3. **Entity Relationships**: Establishes foreign key relationships with domain entities
4. **Type Union Support**: Supports both entity objects and UUID strings for flexible usage
5. **Cascade Deletion**: Maintains data integrity through cascade operations

## Dependencies

### Internal Dependencies
- `../../../base/hongTongBaseEntity` - Base attendance counting entity
- `../../partner-companies/entities/partner-company.entity` - Partner company entity
- `../../tong-places/entities/tong-place.entity` - TongPlace entity

### External Dependencies
- `typeorm` - ORM decorators and types (`Entity`, `JoinColumn`, `ManyToOne`, `PrimaryColumn`)
- `@nestjs/swagger` - API documentation (`ApiProperty`)

## Core Implementation Details

### Entity Structure

#### Inherited Fields from HongTongAttendanceCountEntity

Based on the constants analysis and system patterns, inherited fields include:

**Base Metadata**:
- `uuid`: Unique identifier for the count record
- `createdAt`: Record creation timestamp
- `updatedAt`: Last modification timestamp
- `deletedAt`: Soft deletion timestamp (paranoid entity)

**Date Tracking**:
- `targetDay`: Local timezone date representation
- `targetDayUTC`: UTC timezone date for consistent calculations

**Attendance Counting Fields**:
- `counting`: Total attendance count for the day
- `administratorCounting`: Count for admin roles (OWNER, CO_OWNER, MANAGER)
- `commonMemberCounting`: Count for COMMON_MEMBER role

**First Attendance Tracking**:
- `firstAttendanceAdministratorCounting`: New admin attendance counts
- `firstAttendanceCommonMemberCounting`: New member attendance counts

**Demographic Tracking**:
- `elderlyAdministratorCounting`: Elderly admin worker counts
- `elderlyCommonMemberCounting`: Elderly member worker counts

**Leave/Departure Tracking**:
- `leaveWorkCounting`: Total departure count
- `leaveWorkAdministratorCounting`: Admin departure counts
- `leaveWorkCommonMemberCounting`: Member departure counts

**Safety Incident Tracking**:
- `leaveWorkAdministratorAccidentCounting`: Admin accident-related departures
- `leaveWorkCommonMemberAccidentCounting`: Member accident-related departures

#### Entity-Specific Relationships

**Partner Company Relationship**:
```typescript
@ApiProperty({
  description: '협력사',  // Partner Company
  required: true,
  nullable: false,
  type: () => PartnerCompany,
})
@ManyToOne(() => PartnerCompany, 
  (partnerCompany) => partnerCompany.partnerCompanyAttendanceCountList,
  { onDelete: 'CASCADE' }
)
@JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
@PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
```

**TongPlace Relationship**:
```typescript
@ApiProperty({
  description: '출근한 현장',  // Workplace/Construction Site
  required: true,
  nullable: false,
  type: () => TongPlace,
})
@ManyToOne(() => TongPlace)
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
tongPlace: TongPlace | (TongPlace & string) | string;
```

### Key Design Features

#### Composite Primary Key Strategy
- **Purpose**: Unique identification per partner company per tong place per day
- **Components**: `partnerCompanyUUID` + `tongPlaceUUID` + inherited date fields
- **Benefits**: Natural data partitioning and efficient queries

#### Flexible Type Support
- **Union Types**: `PartnerCompany | (PartnerCompany & string) | string`
- **Purpose**: Supports both loaded entities and UUID references
- **Use Cases**: Optimizes memory usage and query performance

#### Cascade Deletion
- **Partner Company**: `{ onDelete: 'CASCADE' }`
- **TongPlace**: No explicit cascade (preserves historical data)
- **Purpose**: Maintains referential integrity

## Business Logic and Rules

### Data Aggregation Rules

#### Daily Aggregation Scope
- **Partner Company**: All attendance records for specific partner company
- **TongPlace**: Within specific construction site/workplace
- **Date**: Aggregated by calendar day (both local and UTC)

#### Counting Categories

**Role-Based Segmentation**:
- **Administrator Roles**: OWNER, CO_OWNER, MANAGER
- **Member Roles**: COMMON_MEMBER
- **Viewer Roles**: VIEWER (if applicable)

**Special Tracking Categories**:
- **First Attendance**: New worker onboarding tracking
- **Elderly Workers**: Age-based demographic analysis
- **Leave Events**: Departure and early leave tracking
- **Safety Incidents**: Accident-related departure tracking

### Data Integrity Rules

#### Temporal Consistency
- **UTC Synchronization**: Ensures consistent cross-timezone calculations
- **Daily Boundaries**: Aggregation respects calendar day boundaries
- **Historical Preservation**: Soft deletion maintains audit trail

#### Relationship Integrity
- **Partner Company Validation**: Must reference valid, active partner company
- **TongPlace Validation**: Must reference accessible construction site
- **Unique Constraints**: One count record per partner company per site per day

### Access Control Rules
- **Partner Company Isolation**: Counts isolated by partner company ownership
- **Site-Based Access**: TongPlace relationship controls site access
- **Role-Based Visibility**: Count details visible based on user role hierarchy

## Integration Points

### Database Integration

**Primary Table**: `partner_company_attendance_counts`
**Related Tables**:
- `partner_companies` (via partnerCompanyUUID foreign key)
- `tong_places` (via tongPlaceUUID foreign key)
- Parent attendance tracking tables for aggregation source

**Database Constraints**:
- Composite primary key: `(partnerCompanyUUID, tongPlaceUUID, targetDayUTC)`
- Foreign key constraints with cascade options
- Index requirements for efficient querying

### Service Layer Integration

**Data Flow**:
1. **Attendance Events** → Raw attendance records
2. **Aggregation Service** → Daily count calculations  
3. **PartnerCompanyAttendanceCount** → Stored aggregated data
4. **Reporting Services** → Analytics and dashboards

**Service Dependencies**:
- `PartnerCompanyAttendanceCountsService`: Primary business logic
- `AttendanceAggregationService`: Daily count calculations
- `PartnerCompanyService`: Partner company validation
- `TongPlaceService`: Site access validation

### API Integration

**RESTful Endpoints**:
- `GET /api/v1/partner-company-attendance-counts`
- `GET /api/v1/partner-companies/{uuid}/attendance-counts`
- `GET /api/v1/tong-places/{uuid}/partner-company-attendance-counts`

**Query Patterns**:
- Date range filtering
- Partner company filtering
- Site-based filtering
- Role-based aggregation

## Technical Specifications

### Database Schema

**Table Name**: `partner_company_attendance_counts`

**Primary Key**: Composite
- `partnerCompanyUUID` (UUID)
- `tongPlaceUUID` (UUID) 
- `targetDayUTC` (Date) - inherited

**Indexes Required**:
- Primary key index (automatic)
- `partnerCompanyUUID` index for partner company queries
- `tongPlaceUUID` index for site-based queries
- `targetDayUTC` index for date range queries
- Composite indexes for common query patterns

### Performance Characteristics

**Query Optimization**:
- Composite key enables efficient range scans
- Foreign key indexes support JOIN operations
- Date-based partitioning opportunities

**Storage Optimization**:
- UUID columns for efficient referencing
- Numeric counting fields for space efficiency
- Timestamp fields for temporal queries

**Scaling Considerations**:
- Daily partitioning by date
- Site-based data distribution
- Read-heavy workload optimization

### Type Safety Features

**TypeScript Integration**:
- Full type safety with TypeORM decorators
- Generic support for repository operations
- Union types for flexible entity handling

**Swagger Documentation**:
- Complete API documentation with `@ApiProperty`
- Korean descriptions for domain clarity
- Type definitions for API consumers

## Security Considerations

### Data Access Control

**Entity-Level Security**:
- Partner company isolation through relationship constraints
- Site-based access control via TongPlace relationship
- Role-based field visibility

**Query Security**:
- UUID-based referencing prevents enumeration attacks
- Relationship constraints enforce data boundaries
- Soft deletion preserves audit capabilities

### Data Privacy

**Sensitive Data Handling**:
- Aggregate counts avoid individual identification
- Demographic data (elderly counts) handled with care
- Audit trail preservation for compliance

**Compliance Features**:
- Soft deletion for data retention policies
- Timestamp tracking for audit requirements
- Relationship integrity for data lineage

## Reconstruction Guidelines

### Entity Extension

#### Adding New Counting Fields
1. **Extend Base Entity**: Add fields to `HongTongAttendanceCountEntity`
2. **Update Constants**: Add field to selection constants
3. **Migration**: Create database migration for new columns
4. **Service Logic**: Update aggregation calculations

#### Adding New Relationships
1. **Define Relationship**: Add `@ManyToOne` decorator
2. **Primary Key**: Consider composite key impact
3. **Join Configuration**: Set appropriate `@JoinColumn` settings
4. **Cascade Rules**: Define deletion behavior

### Database Migration

#### Schema Changes
```sql
-- Example: Adding new counting field
ALTER TABLE partner_company_attendance_counts 
ADD COLUMN overtime_counting INTEGER DEFAULT 0;

-- Example: Adding new relationship
ALTER TABLE partner_company_attendance_counts 
ADD COLUMN department_uuid UUID,
ADD FOREIGN KEY (department_uuid) REFERENCES departments(uuid);
```

#### Index Optimization
```sql
-- Composite indexes for common queries
CREATE INDEX idx_partner_company_date 
ON partner_company_attendance_counts (partnerCompanyUUID, targetDayUTC);

-- Site-based reporting index
CREATE INDEX idx_tong_place_date_counting 
ON partner_company_attendance_counts (tongPlaceUUID, targetDayUTC, counting);
```

### Service Integration

#### Repository Pattern
```typescript
@Injectable()
export class PartnerCompanyAttendanceCountRepository {
  
  async findByPartnerCompanyAndDateRange(
    partnerCompanyUUID: string,
    startDate: Date,
    endDate: Date
  ): Promise<PartnerCompanyAttendanceCount[]> {
    return this.repository.find({
      where: {
        partnerCompany: { uuid: partnerCompanyUUID },
        targetDayUTC: Between(startDate, endDate)
      },
      order: { targetDayUTC: 'DESC' }
    });
  }
}
```

## Usage Examples

### Entity Creation
```typescript
const attendanceCount = new PartnerCompanyAttendanceCount();
attendanceCount.partnerCompany = partnerCompanyUUID;
attendanceCount.tongPlace = tongPlaceUUID;
attendanceCount.targetDay = new Date();
attendanceCount.targetDayUTC = new Date();
attendanceCount.counting = 25;
attendanceCount.administratorCounting = 5;
attendanceCount.commonMemberCounting = 20;
```

### Query Operations
```typescript
// Find counts for specific partner company
const counts = await repository.find({
  where: { 
    partnerCompany: { uuid: partnerCompanyUUID },
    targetDayUTC: Between(startDate, endDate)
  },
  relations: ['partnerCompany', 'tongPlace']
});

// Aggregate counts across sites
const totalCounts = await repository
  .createQueryBuilder('count')
  .select('SUM(count.counting)', 'total')
  .where('count.partnerCompanyUUID = :uuid', { uuid: partnerCompanyUUID })
  .andWhere('count.targetDayUTC >= :start', { start: startDate })
  .getRawOne();
```

## Known Limitations

1. **Composite Key Complexity**: Complex primary key impacts ORM operations
2. **Relationship Loading**: Multiple entity types require careful query planning
3. **Date Handling**: Dual timezone support increases complexity
4. **Aggregation Latency**: Daily aggregation may have processing delays

## Future Enhancement Opportunities

1. **Real-Time Aggregation**: Live count updates during the day
2. **Hierarchical Rollups**: Department/division level aggregations
3. **Trend Analysis**: Built-in trend calculation fields
4. **Predictive Metrics**: Capacity planning and forecasting fields
5. **Audit Enhancements**: Change tracking for count adjustments

---

**Component Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Partner Company Attendance Count Management  
**Dependencies**: TypeORM, Base Entities, Partner Company Entity, TongPlace Entity  
**Pattern**: Entity Definition with Composite Key  
**Database Table**: `partner_company_attendance_counts`  
**Last Updated**: Based on current codebase analysis