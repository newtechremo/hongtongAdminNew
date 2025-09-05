# Partner Company Attendance Counts Constants Documentation

## Overview

The `partner-company-attendance-counts/constants` module defines TypeORM field selection patterns for **PartnerCompanyAttendanceCount** entities. This P1 priority component provides standardized database field selection configurations that ensure consistent data retrieval across the partner company attendance counting system within the 현장통 (HongTong) platform.

## Component Purpose

This constants module establishes reusable TypeORM `FindOptionsSelect` configurations for querying partner company attendance count data. It provides two primary selection patterns: one for standard field retrieval and another that includes primary key relationships, enabling optimized database queries and consistent data structures across the attendance counting domain.

## Technical Architecture

### Core Components

#### PartnerCompanyAttendanceCountDefaultSelect

**Type**: `FindOptionsSelect<PartnerCompanyAttendanceCount>`  
**Purpose**: Standard field selection excluding foreign key relationships

**Selected Fields**:
```typescript
{
  uuid: true,                                    // Unique identifier
  createdAt: true,                              // Creation timestamp
  updatedAt: true,                              // Last update timestamp  
  deletedAt: true,                              // Soft deletion timestamp
  targetDay: true,                              // Target date (local timezone)
  targetDayUTC: true,                           // Target date (UTC timezone)
  counting: true,                               // Total attendance count
  administratorCounting: true,                  // Administrator role count
  commonMemberCounting: true,                   // Common member role count
  firstAttendanceAdministratorCounting: true,   // First-time admin attendance
  firstAttendanceCommonMemberCounting: true,    // First-time member attendance
  elderlyAdministratorCounting: true,           // Elderly admin count
  elderlyCommonMemberCounting: true,            // Elderly member count
  leaveWorkCounting: true,                      // Leave/departure count
  leaveWorkAdministratorCounting: true,         // Admin leave count
  leaveWorkCommonMemberCounting: true,          // Member leave count
  leaveWorkAdministratorAccidentCounting: true, // Admin accident leave count
  leaveWorkCommonMemberAccidentCounting: true   // Member accident leave count
}
```

#### PartnerCompanyAttendanceCountWithPK

**Type**: `FindOptionsSelect<PartnerCompanyAttendanceCount>`  
**Purpose**: Extended selection including foreign key relationships

**Additional Fields**:
```typescript
{
  ...PartnerCompanyAttendanceCountDefaultSelect,
  partnerCompany: true,                         // Partner company relationship
  tongPlace: true                               // TongPlace (현장) relationship
}
```

### Architecture Patterns Applied

1. **Object Spread Pattern**: Extends base configuration with additional fields
2. **Type Safety**: Leverages TypeScript generics for compile-time validation
3. **Reusability**: Provides standard configurations for different query scenarios
4. **Performance Optimization**: Explicit field selection reduces data transfer

## Dependencies

### Internal Dependencies
- `../entities/partner-company-attendance-count.entity` - Target entity definition

### External Dependencies
- `typeorm` - `FindOptionsSelect` type for field selection

## Core Implementation Details

### Base Configuration Strategy

The module follows a layered configuration approach:

1. **Base Selection**: `PartnerCompanyAttendanceCountDefaultSelect`
   - Includes all scalar fields
   - Excludes relationship fields for performance
   - Suitable for list views and basic operations

2. **Extended Selection**: `PartnerCompanyAttendanceCountWithPK`
   - Inherits all base fields
   - Adds foreign key relationships
   - Suitable for detailed views and relational queries

### Field Categories

#### Core Metadata Fields
- `uuid`: Primary identifier for external references
- `createdAt`: Entity creation timestamp
- `updatedAt`: Last modification timestamp
- `deletedAt`: Soft deletion support (paranoid entity pattern)

#### Date Tracking Fields
- `targetDay`: Local timezone date representation
- `targetDayUTC`: UTC timezone date for consistent calculations

#### Attendance Counting Fields

**Total Counts**:
- `counting`: Overall attendance count for the day

**Role-Based Counts**:
- `administratorCounting`: Count for OWNER, CO_OWNER, MANAGER roles
- `commonMemberCounting`: Count for COMMON_MEMBER role

**First Attendance Tracking**:
- `firstAttendanceAdministratorCounting`: New admin attendance
- `firstAttendanceCommonMemberCounting`: New member attendance

**Demographic Tracking**:
- `elderlyAdministratorCounting`: Elderly admin workers
- `elderlyCommonMemberCounting`: Elderly member workers

**Leave/Departure Tracking**:
- `leaveWorkCounting`: Total departure count
- `leaveWorkAdministratorCounting`: Admin departures
- `leaveWorkCommonMemberCounting`: Member departures

**Accident-Related Departures**:
- `leaveWorkAdministratorAccidentCounting`: Admin accident-related leaves
- `leaveWorkCommonMemberAccidentCounting`: Member accident-related leaves

#### Relationship Fields (WithPK only)
- `partnerCompany`: Reference to PartnerCompany entity
- `tongPlace`: Reference to TongPlace (현장) entity

## Business Logic and Rules

### Counting Categories

#### User Role Classification
- **Administrator**: OWNER, CO_OWNER, MANAGER roles
- **Common Member**: COMMON_MEMBER role
- **Total**: Sum of all role categories

#### Special Attendance Types
- **First Attendance**: Initial attendance records for new workers
- **Elderly Workers**: Age-based demographic tracking
- **Leave Work**: Departure/checkout tracking
- **Accident-Related**: Safety incident departures

### Data Integrity Considerations
- **Dual Timezone Support**: Both local and UTC timestamps
- **Soft Deletion**: Maintains historical data integrity
- **Role-Based Segmentation**: Separate counting for different user types
- **Granular Tracking**: Multiple counting categories for detailed analytics

## Integration Points

### Database Integration
- **Target Table**: `partner_company_attendance_counts`
- **Related Tables**: 
  - `partner_companies` (via partnerCompany FK)
  - `tong_places` (via tongPlace FK)

### Service Layer Integration
These constants are used by:
- `PartnerCompanyAttendanceCountsService` for data retrieval
- Repository layer for standardized field selection
- Controller layer for consistent API responses
- Reporting services for attendance analytics

### Query Pattern Usage
```typescript
// Standard query
repository.find({
  select: PartnerCompanyAttendanceCountDefaultSelect,
  where: { targetDayUTC: date }
});

// Query with relationships
repository.find({
  select: PartnerCompanyAttendanceCountWithPK,
  where: { partnerCompany: { uuid: partnerCompanyUUID } }
});
```

## Technical Specifications

### Performance Characteristics
- **Optimized Queries**: Explicit field selection reduces network overhead
- **Index Dependencies**: Requires indexes on:
  - `targetDayUTC` for date-based queries
  - `partnerCompany` foreign key
  - `tongPlace` foreign key
- **Memory Efficiency**: Avoids loading unnecessary relationship data

### Type Safety Features
- **Generic Type**: `FindOptionsSelect<PartnerCompanyAttendanceCount>`
- **Compile-Time Validation**: TypeScript ensures field existence
- **IntelliSense Support**: IDE autocomplete for available fields

### Database Compatibility
- **TypeORM Version**: Compatible with TypeORM 0.3.x
- **Field Types**: Supports TypeORM field type mappings
- **Relationship Handling**: Supports both scalar and relationship fields

## Security Considerations

### Data Access Control
- **Field-Level Security**: Controls which fields are exposed
- **Relationship Protection**: Optional inclusion of sensitive relationship data
- **Audit Trail**: Includes created/updated timestamps for tracking

### Privacy Compliance
- **Soft Deletion**: Maintains deletedAt for compliance requirements
- **Demographic Data**: Separate tracking for elderly workers (potential PII)
- **Role-Based Separation**: Segregates data by user role categories

## Reconstruction Guidelines

### Adding New Fields
1. **Update Entity**: Add field to PartnerCompanyAttendanceCount entity
2. **Update Default Select**: Add field to base configuration
3. **Consider WithPK**: Determine if field should be in extended configuration
4. **Maintain Type Safety**: Ensure TypeScript compatibility

### Example Addition
```typescript
export const PartnerCompanyAttendanceCountDefaultSelect: FindOptionsSelect<PartnerCompanyAttendanceCount> = {
  // ... existing fields
  newCountingField: true,  // Add new counting metric
};
```

### Configuration Patterns

#### For Scalar Fields
- Add to `PartnerCompanyAttendanceCountDefaultSelect`
- Automatically inherited by `PartnerCompanyAttendanceCountWithPK`

#### For Relationship Fields
- Add only to `PartnerCompanyAttendanceCountWithPK`
- Consider performance impact of additional JOINs

### Migration Considerations
- **Backward Compatibility**: Ensure existing queries continue working
- **Performance Testing**: Validate query performance with new fields
- **Documentation**: Update field documentation when adding new fields

## Usage Examples

### Service Layer Implementation
```typescript
class PartnerCompanyAttendanceCountsService {
  
  // Basic count retrieval
  async findCounts(date: Date) {
    return this.repository.find({
      select: PartnerCompanyAttendanceCountDefaultSelect,
      where: { targetDayUTC: date }
    });
  }
  
  // Detailed count with relationships
  async findCountsWithDetails(partnerCompanyUUID: string) {
    return this.repository.find({
      select: PartnerCompanyAttendanceCountWithPK,
      where: { partnerCompany: { uuid: partnerCompanyUUID } }
    });
  }
}
```

### API Response Optimization
```typescript
// Controller endpoint
@Get('/counts')
async getCounts(@Query() query: FindCountsDto) {
  // Uses optimized field selection
  return this.service.findCounts(query.date);
}
```

## Known Limitations

1. **Static Configuration**: Requires code changes for field modifications
2. **No Dynamic Selection**: Cannot customize fields per request
3. **Relationship Depth**: Limited to immediate relationships
4. **Performance Trade-offs**: WithPK variant may impact query performance

## Future Enhancement Opportunities

1. **Dynamic Field Selection**: Support runtime field customization
2. **Nested Relationship Selection**: Deeper relationship field control
3. **Computed Fields**: Support for calculated/virtual fields
4. **Caching Integration**: Cache-friendly field selection patterns
5. **GraphQL Integration**: Compatible field selection for GraphQL APIs

---

**Component Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Partner Company Attendance Count Management  
**Dependencies**: TypeORM, PartnerCompanyAttendanceCount Entity  
**Pattern**: Field Selection Constants  
**Last Updated**: Based on current codebase analysis