# Attendance Counts DTO Documentation

## Component Overview

**Location**: `./src/handler/attendance-counts/dto`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)

The `attendance-counts/dto` folder contains Data Transfer Objects for the attendance statistics and counting system. This module provides aggregated attendance data for analytics, reporting, and dashboard functionality across the HongTong construction site management platform.

## Architecture Overview

### Business Domain Context
The attendance counts system provides statistical aggregation and analytics for attendance data across different organizational structures:
- **Daily Counts**: Aggregate daily attendance statistics for sites, contractors, and partner companies
- **Range Queries**: Multi-day attendance summaries for reporting and analytics
- **Role-based Counting**: Separate tracking for administrators vs common members
- **Demographic Tracking**: Age-based statistics for elderly workers
- **Safety Metrics**: Accident-related attendance statistics

### DTO Structure Pattern
All DTOs follow the familiar hierarchical inheritance pattern with base classes containing common fields and specialized implementations for each organizational type:

```
Base DTOs (Date + Site)
├── Contractor-specific DTOs (+ contractorUUID)
├── Partner Company DTOs (+ partnerCompanyUUID)
└── TongPlace DTOs (site-wide aggregation)
```

## Core Implementation Details

### 1. Create Attendance Counts DTOs (`create-attendance-counts.dto.ts`)

#### Base DTO: `CreateAttendanceCountDto`
Minimal DTO for initializing attendance count records:
- `targetDay: Date` - The specific date for count aggregation
- `tongPlaceUUID: string` - Construction site identifier for all counts

#### Business Purpose
Creates daily attendance count records that serve as containers for accumulating attendance statistics throughout the day.

#### Specialized Creation DTOs
1. **`CreateContractorAttendanceCountDto`**: Adds `contractorUUID` for contractor-specific counts
2. **`CreatePartnerCompanyAttendanceCountDto`**: Adds `partnerCompanyUUID` for partner company counts  
3. **`CreateTongPlaceAttendanceCountDto`**: Site-wide counts without additional organization filtering

#### Usage Pattern
These DTOs are typically used by background jobs or scheduled tasks to initialize daily count records before actual attendance events begin accumulating.

### 2. Find Attendance Counts DTOs (`find-attendance-counts.dto.ts`)

#### Base Query DTO: `FindAttendanceCountDto`
Flexible date querying with timezone support:
- `targetDay?: Date` - Local date for frontend queries (client timezone)
- `targetDayUTC?: Date` - UTC date for server-side operations

#### Timezone Handling Strategy
The dual date approach addresses the complexity of timezone management in construction sites:
- **Frontend Queries**: Use `targetDay` with automatic timezone handling
- **Server Operations**: Use `targetDayUTC` for precise UTC-based calculations
- **Resource Timezone**: Account for site-specific timezone settings

#### Controller vs Service DTOs
```typescript
export class FindAttendanceCountControllerDto extends OmitType(
  FindAttendanceCountDto,
  ['targetDayUTC'],
) {}
```
- **`FindAttendanceCountControllerDto`**: Simplified for API endpoints (only `targetDay`)
- **`FindAttendanceCountDto`**: Full version for internal service operations

#### Specialized Query DTOs
1. **`FindContractorAttendanceCountDto`**: Contractor-specific count queries
2. **`FindPartnerCompanyAttendanceCountDto`**: Partner company count queries
3. **`FindTongPlaceAttendanceCountDto`**: Site-wide count queries

Each specialized DTO includes both the organization UUID and site UUID for precise filtering.

### 3. Attendance Count Sum DTOs (`find-attendance-count-sum.dto.ts`)

#### Range-based Aggregation
```typescript
export class FindAttendanceCountSumDto {
  startDate: Date;  // UTC-0 start of range
  endDate: Date;    // UTC-0 end of range
}
```

#### Business Use Cases
- **Weekly Reports**: Sum attendance counts for 7-day periods
- **Monthly Analytics**: Aggregate monthly attendance statistics  
- **Project Duration**: Calculate total attendance over project timelines
- **Comparative Analysis**: Compare attendance between different time periods

#### Date Range Strategy
- All dates in UTC-0 for consistent server-side calculations
- Inclusive date ranges (startDate and endDate both included)
- Optimized for database range queries and indexing

### 4. Paginated Range Queries (`get-attendance-counts-with-date.dto.ts`)

#### Paginated Range DTO
```typescript
export class GetAttendanceCountsWithRangeDto extends PageNation {
  startDate: Date;  // UTC-0 range start
  endDate: Date;    // UTC-0 range end
}
```

#### Business Context
Handles large datasets for:
- **Dashboard Displays**: Paginated attendance history
- **Export Operations**: Chunked data for Excel/CSV exports
- **Performance Optimization**: Prevents memory issues with large date ranges
- **User Experience**: Progressive loading of attendance statistics

#### Integration with Base Pagination
Extends the standardized `PageNation` class providing:
- `page: number` - Current page number
- `pageSize: number` - Records per page
- Standard pagination validation and logic

### 5. Update Attendance Counts DTOs (`update-attendance-counts.dto.ts`)

#### Comprehensive Statistics Tracking
The update DTO represents the most complex attendance counting system with detailed breakdown:

##### Core Count Fields
- `counting?: number` - Total attendance count
- `leaveWorkCounting?: number` - Total check-out count

##### Role-based Counting
- `administratorCounting?: number` - Administrator attendance (OWNER, CO_OWNER, MANAGER)
- `commonMemberCounting?: number` - Regular worker attendance (COMMON_MEMBER)
- `leaveWorkAdministratorCounting?: number` - Administrator check-outs
- `leaveWorkCommonMemberCounting?: number` - Worker check-outs

##### First-time Attendance Tracking
- `firstAttendanceAdministratorCounting?: number` - New administrator attendance
- `firstAttendanceCommonMemberCounting?: number` - New worker attendance

##### Demographic Tracking
- `elderlyAdministratorCounting?: number` - Elderly administrator attendance
- `elderlyCommonMemberCounting?: number` - Elderly worker attendance

##### Safety Statistics
- `leaveWorkAdministratorAccidentCounting?: number` - Administrator accident-related check-outs
- `leaveWorkCommonMemberAccidentCounting?: number` - Worker accident-related check-outs

#### Business Logic Implementation

##### Role Classification
```typescript
// Administrator roles include:
// - OWNER: Site owner with full permissions
// - CO_OWNER: Co-owner with shared management rights  
// - MANAGER: Site manager with operational control

// Common member roles include:
// - COMMON_MEMBER: Regular construction workers
```

##### First Attendance Business Rules
- Tracks workers attending site for the first time
- Used for orientation and safety briefing requirements
- Enables differentiated approval workflows
- Critical for safety compliance and worker onboarding

##### Elderly Worker Tracking
- Separate counting for workers above retirement age
- Compliance with labor regulations for elderly workers
- Enhanced safety monitoring for age-sensitive work environments
- Support for specialized work schedules and restrictions

##### Accident Statistics Integration
- Links with accident reporting system from `attendance-accidents` module
- Tracks correlation between check-outs and safety incidents
- Enables safety performance metrics and trend analysis
- Critical for safety compliance and incident investigation

#### Complex Type Definition
```typescript
export type UpdateAttendanceCountDtoConstructorParamsType = {
  targetDay?: Date;
  targetDayUTC?: Date;
  // ... all 13 counting fields
  tongPlaceUUID: string;
};
```

The comprehensive type definition ensures type safety across all statistical dimensions while maintaining flexibility for partial updates.

#### Specialized Update DTOs
1. **`UpdateContractorAttendanceCountDto`**: Contractor-specific count updates
2. **`UpdatePartnerCompanyAttendanceCountDto`**: Partner company count updates
3. **`UpdateTongPlaceAttendanceCountDto`**: Site-wide count updates

Each extends the base with organization-specific UUIDs while inheriting all statistical fields.

## Business Logic & Rules

### 1. Count Aggregation Strategy
```typescript
// Daily count accumulation pattern
const dailyUpdate = {
  counting: existingCount.counting + 1,
  administratorCounting: isAdmin ? existingCount.administratorCounting + 1 : existingCount.administratorCounting,
  firstAttendanceAdministratorCounting: isAdmin && isFirstTime ? 
    existingCount.firstAttendanceAdministratorCounting + 1 : 
    existingCount.firstAttendanceAdministratorCounting
};
```

### 2. Timezone Consistency Rules
- All statistics calculated in site-specific timezone
- UTC conversion for database storage and cross-timezone queries
- Local timezone presentation for user interfaces
- Consistent date boundaries across all organizational levels

### 3. Safety Metrics Integration
- Accident counts linked to incident reporting system
- Real-time safety statistics for management dashboards
- Compliance reporting for regulatory requirements
- Early warning systems for safety trend analysis

### 4. Performance Optimization Rules
- Daily pre-aggregation to avoid real-time calculation overhead
- Indexed date ranges for efficient time-based queries
- Paginated access for large datasets
- Cached results for frequently accessed statistics

## Technical Specifications

### Validation Patterns
- **Date Validation**: `@IsDateString()` for all date fields
- **Number Validation**: `@IsNumber()` for all counting fields
- **UUID Validation**: `@IsUUID(4)` for organization identifiers
- **Optional Fields**: `@IsOptional()` for incremental updates

### Database Integration
- Optimized for MySQL time-series data patterns
- Indexed on date + organization combinations
- Support for atomic count updates and concurrent access
- Efficient range queries with date indexing

### Type Safety Implementation
- Comprehensive type definitions for constructor parameters
- Type extension patterns for organization-specific DTOs
- Compile-time validation of statistical field consistency
- IDE support for complex statistical operations

## Integration Points

### Internal Dependencies
- **Attendances Module**: Source data for count aggregation
- **Users Module**: Role-based counting classification  
- **Teams Module**: Team-level attendance statistics
- **Accidents Module**: Safety statistics integration

### External System Integration
- **Analytics Platforms**: Export of aggregated statistics
- **Reporting Systems**: Dashboard and report generation
- **Compliance Systems**: Regulatory reporting
- **Mobile Applications**: Real-time count displays

### Queue System Integration
- Background jobs for daily count aggregation
- Real-time count updates via event-driven architecture
- Batch processing for historical data recalculation
- Scheduled tasks for report generation

## Reconstruction Guidelines

### 1. Adding New Statistical Dimensions
When adding new counting categories:
```typescript
export type UpdateAttendanceCountDtoConstructorParamsType = {
  // Existing fields...
  contractorCounting?: number;           // New: contractor-specific count
  subcontractorCounting?: number;        // New: subcontractor count
  visitorCounting?: number;              // New: visitor count
  traineeCounting?: number;              // New: trainee count
};
```
- Update all specialized DTOs to include new fields
- Add validation decorators and API documentation
- Update aggregation logic in service layer
- Consider database schema migrations

### 2. Enhanced Timezone Support
For multi-timezone operations:
- Add timezone field to DTOs for site-specific calculations
- Implement timezone-aware date conversion utilities
- Update range query logic for cross-timezone reporting
- Consider daylight saving time transitions

### 3. Real-time Statistics
For live dashboard requirements:
- Add WebSocket integration for real-time count updates
- Implement event-driven count broadcasting
- Consider Redis-based caching for high-frequency access
- Add optimistic locking for concurrent count updates

### 4. Advanced Analytics Integration
For business intelligence enhancement:
- Add statistical metadata fields (averages, trends, predictions)
- Implement time-series data structures
- Add support for custom aggregation periods
- Consider integration with external analytics platforms

### 5. Compliance and Audit Enhancement
For regulatory compliance:
- Add audit trail fields for count modifications
- Implement immutable historical records
- Add compliance-specific statistical categories
- Consider retention policies for historical data

## Performance Considerations

### Database Optimization
- Daily partitioning for time-series data efficiency
- Composite indexes on (date, organization, site) combinations
- Read replicas for reporting queries
- Optimized aggregation queries with proper indexing

### Caching Strategy
- Redis caching for frequently accessed daily counts
- Cache invalidation on real-time updates
- Pre-computed weekly/monthly aggregations
- CDN caching for dashboard API responses

### Memory Management
- Streaming processing for large date range queries
- Pagination for user-facing count displays
- Efficient object serialization for API responses
- Memory-efficient aggregation algorithms

## API Usage Examples

### Creating Daily Count Record
```typescript
const dailyCount = new CreateContractorAttendanceCountDto({
  targetDay: new Date('2024-07-14'),
  contractorUUID: 'contractor-uuid',
  tongPlaceUUID: 'site-uuid'
});
```

### Updating Statistics
```typescript
const countUpdate = new UpdateContractorAttendanceCountDto({
  targetDay: new Date('2024-07-14'),
  counting: 45,                           // Total attendance
  administratorCounting: 5,               // 5 administrators
  commonMemberCounting: 40,               // 40 workers
  firstAttendanceCommonMemberCounting: 3, // 3 new workers
  elderlyCommonMemberCounting: 8,         // 8 elderly workers
  leaveWorkCounting: 42,                  // 42 have checked out
  leaveWorkCommonMemberAccidentCounting: 1, // 1 accident-related checkout
  contractorUUID: 'contractor-uuid',
  tongPlaceUUID: 'site-uuid'
});
```

### Range Query with Pagination
```typescript
const rangeQuery = new GetAttendanceCountsWithRangeDto({
  startDate: new Date('2024-07-01'),
  endDate: new Date('2024-07-14'),
  page: 1,
  pageSize: 10
});
```

This attendance counts DTO system provides comprehensive statistical tracking and analytics capabilities while maintaining performance and type safety across the complex organizational structures of construction site management.