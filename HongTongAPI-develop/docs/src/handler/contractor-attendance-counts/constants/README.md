# Contractor Attendance Counts Constants Documentation

## Overview

This component provides standardized field selection configurations for contractor attendance count entities. It defines consistent database query patterns for retrieving contractor attendance statistics, ensuring optimal performance and maintaining field access consistency across the application.

## Component Information

- **Domain**: Contractor Attendance Statistics
- **Layer**: Data Access Configuration Layer
- **Priority**: P1 (Core Business Functionality)
- **Type**: Database Query Configuration Constants

## Technical Architecture

### File Structure
```
src/handler/contractor-attendance-counts/constants/
└── contractor-attendance-count.default-select.ts
```

### Dependencies

#### Internal Dependencies
- `../entities/contractor-attendance-count.entity` - ContractorAttendanceCount entity definition

#### External Dependencies
- `typeorm` - Database ORM providing `FindOptionsSelect` type definitions

## Core Implementation Details

### ContractorAttendanceCountDefaultSelect

#### Purpose
Defines the standard field selection pattern for ContractorAttendanceCount entity queries, excluding primary key relationships to optimize query performance.

#### Type Definition
```typescript
FindOptionsSelect<ContractorAttendanceCount>
```

#### Field Selection

##### Core Entity Fields
- `uuid: true` - Unique identifier for the attendance count record
- `createdAt: true` - Record creation timestamp  
- `updatedAt: true` - Last modification timestamp
- `deletedAt: true` - Soft deletion timestamp (paranoid deletion pattern)

##### Temporal Fields
- `targetDay: true` - Local date for the attendance count period
- `targetDayUTC: true` - UTC date for consistent timezone handling and search operations

##### Attendance Statistics
**Overall Counts**:
- `counting: true` - Total attendance count for the target day

**Role-Based Counts**:
- `administratorCounting: true` - Attendance count for administrative roles
- `commonMemberCounting: true` - Attendance count for regular members

**First Attendance Tracking**:
- `firstAttendanceAdministratorCounting: true` - Count of first-time attendance for administrators
- `firstAttendanceCommonMemberCounting: true` - Count of first-time attendance for common members

**Demographic Segmentation**:
- `elderlyAdministratorCounting: true` - Count of elderly administrators in attendance
- `elderlyCommonMemberCounting: true` - Count of elderly common members in attendance

**Leave Work Statistics**:
- `leaveWorkCounting: true` - Total count of completed work sessions (check-out events)
- `leaveWorkAdministratorCounting: true` - Administrator leave work count
- `leaveWorkCommonMemberCounting: true` - Common member leave work count

**Safety Incident Tracking**:
- `leaveWorkAdministratorAccidentCounting: true` - Count of administrators who experienced accidents during work
- `leaveWorkCommonMemberAccidentCounting: true` - Count of common members who experienced accidents during work

### ContractorAttendanceCountWithPK

#### Purpose
Extended field selection that includes primary key relationships for comprehensive data retrieval operations.

#### Type Definition
```typescript
FindOptionsSelect<ContractorAttendanceCount>
```

#### Additional Fields
Extends `ContractorAttendanceCountDefaultSelect` with:
- `contractor: true` - Related contractor entity reference
- `tongPlace: true` - Related TongPlace (worksite) entity reference

#### Use Cases
- **Complete Record Retrieval**: When full entity relationships are needed
- **Reporting Operations**: For comprehensive attendance count reports
- **Data Analysis**: When contractor and worksite context is required

## Business Logic and Rules

### Attendance Counting Categories

#### Role-Based Segmentation
- **Administrative Roles**: OWNER, CO_OWNER, MANAGER roles
- **Common Members**: Regular workforce members
- **Hierarchical Counting**: Separate statistics for different organizational levels

#### Demographic Tracking
- **Elderly Worker Monitoring**: Special tracking for elderly workers (safety/compliance requirements)
- **Role-Demographic Intersection**: Cross-tabulation of role and demographic data

#### Safety Monitoring
- **Accident Correlation**: Tracks accidents in relation to work completion
- **Role-Based Safety Analysis**: Separate accident tracking by user role
- **Compliance Reporting**: Supports safety reporting requirements

#### Temporal Precision
- **Dual Timezone Support**: Local and UTC date tracking for global operations
- **Daily Aggregation**: Statistics computed on a daily basis
- **Time-Series Analysis**: Supports historical trend analysis

### Statistical Aggregation Rules

#### First Attendance Tracking
- **Onboarding Metrics**: Monitors new worker integration
- **Training Completion**: Correlates with first-time attendance events
- **Role-Specific Onboarding**: Separate tracking for different role types

#### Work Session Completion
- **Check-Out Verification**: Tracks successful work session completions
- **Productivity Metrics**: Correlates attendance with work completion
- **Quality Assurance**: Ensures proper work session closure

## Integration Points

### With Other Components
1. **Contractor Entities**: Direct relationship with contractor records
2. **TongPlace Management**: Associated with specific worksites
3. **Attendance Processing**: Source data from individual attendance records
4. **Reporting Services**: Provides aggregated data for reports
5. **Analytics Systems**: Feeds data warehouse and analytics platforms

### Database Optimization
- **Query Performance**: Optimized field selection reduces network overhead
- **Index Utilization**: Selected fields aligned with database indexes
- **Memory Efficiency**: Excludes unnecessary fields from result sets

## Technical Specifications

### TypeORM Integration
- **Type Safety**: Strong typing ensures field existence validation
- **Query Optimization**: Explicit field selection improves query performance
- **Relationship Management**: Controlled loading of related entities

### Field Selection Patterns
- **Default Selection**: Core fields for most operations
- **Extended Selection**: Additional fields for comprehensive operations
- **Performance Optimization**: Minimal field sets for high-frequency queries

### Database Schema Alignment
```sql
-- Represents these database columns
contractor_attendance_counts (
  uuid,
  created_at,
  updated_at, 
  deleted_at,
  target_day,
  target_day_utc,
  counting,
  administrator_counting,
  common_member_counting,
  first_attendance_administrator_counting,
  first_attendance_common_member_counting,
  elderly_administrator_counting,
  elderly_common_member_counting,
  leave_work_counting,
  leave_work_administrator_counting,
  leave_work_common_member_counting,
  leave_work_administrator_accident_counting,
  leave_work_common_member_accident_counting,
  contractor_id,
  tong_place_id
)
```

## Reconstruction Guidelines

### Adding New Statistical Fields
1. **Field Definition**: Add new fields to entity definition first
2. **Selection Update**: Update both default and extended select configurations
3. **Performance Testing**: Verify query performance impact
4. **Documentation**: Update field descriptions and business logic documentation

### Modifying Existing Selections
1. **Backward Compatibility**: Ensure existing queries remain functional
2. **Performance Impact**: Analyze query execution plan changes
3. **Integration Testing**: Test all dependent services
4. **Migration Planning**: Plan database schema changes if needed

### Best Practices
1. **Consistent Naming**: Follow established field naming conventions
2. **Documentation**: Document business purpose for each statistical field
3. **Type Safety**: Maintain TypeScript type definitions
4. **Performance Monitoring**: Monitor query performance after changes

## Error Handling

### Type Safety
- **Compile-Time Validation**: TypeScript ensures field existence
- **Runtime Validation**: TypeORM validates field accessibility
- **Schema Validation**: Database schema enforces field constraints

### Query Execution
- **Field Validation**: Non-existent fields cause TypeORM errors
- **Relationship Loading**: Controlled relationship loading prevents N+1 queries
- **Performance Monitoring**: Query execution time monitoring

## Performance Considerations

### Query Optimization
- **Selective Loading**: Only loads necessary fields
- **Index Utilization**: Aligns with database index strategy
- **Memory Efficiency**: Reduces memory footprint of result sets

### Caching Strategy
- **Result Caching**: Statistical data suitable for caching
- **Cache Invalidation**: Daily aggregation supports cache refresh patterns
- **Performance Metrics**: Monitor cache hit rates for optimization

### Database Performance
- **Join Optimization**: Controlled relationship loading
- **Index Strategy**: Supports efficient querying of selected fields
- **Aggregation Performance**: Optimized for statistical query patterns

## Monitoring and Observability

### Query Performance
- **Execution Time**: Monitor query execution duration
- **Result Set Size**: Track memory usage of loaded data
- **Cache Effectiveness**: Monitor cache hit rates

### Data Quality
- **Statistical Validation**: Verify statistical accuracy
- **Consistency Checks**: Cross-validate with source attendance data
- **Temporal Accuracy**: Verify timezone handling correctness

### Business Metrics
- **Usage Patterns**: Track which statistical fields are most accessed
- **Report Performance**: Monitor report generation performance
- **Data Freshness**: Track statistical data update frequency

---

This documentation provides comprehensive coverage of the contractor attendance counts constants component, enabling developers to understand, maintain, and extend the statistical field selection configurations effectively.