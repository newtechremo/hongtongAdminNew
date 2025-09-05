# National Holidays Constants Module

## Overview
The national holidays constants module provides predefined TypeORM select configurations for national holiday data retrieval within the 현장통 system. This P2 supporting module standardizes database query patterns for national holiday entities, ensuring consistent data selection across the application while optimizing query performance.

## Technical Architecture

### Module Structure
```
src/handler/national-holidays/constants/
└── national-holiday.default-select.ts    # TypeORM select configurations
```

### Core Components

#### NationalHolliDayDefaultSelect
Primary select configuration for comprehensive national holiday data retrieval:

**Core Fields:**
- `uuid`: Unique identifier for the holiday record
- `holyDayUTC0`: Holiday date in UTC+0 timezone
- `holyDayLocalUTC0`: Holiday date in local timezone converted to UTC+0
- `name`: Holiday name/description
- `nationalCode`: Country/nation code identifier
- `nationalName`: Country/nation name
- `timeZoneLocale`: Timezone locale information

**Audit Fields:**
- `createdAt`: Record creation timestamp
- `updatedAt`: Record update timestamp
- `deletedAt`: Soft delete timestamp (paranoid deletion support)

#### NationalHolliDaysSelect
Optimized select configuration for list queries, excluding audit timestamps:

**Selected Fields:**
- `uuid`: Unique identifier
- `holyDayUTC0`: Holiday date in UTC+0
- `holyDayLocalUTC0`: Local holiday date in UTC+0
- `name`: Holiday name
- `nationalCode`: Country code
- `nationalName`: Country name
- `timeZoneLocale`: Timezone locale
- `deletedAt`: Soft delete status (for paranoid query support)

**Excluded Fields:**
- `createdAt`: Omitted for performance optimization
- `updatedAt`: Omitted for performance optimization

## Dependencies

### Internal Dependencies
- `NationalHoliday` entity from `../entities/national-holiday.entity`
- TypeORM's `FindOptionsSelect` interface for type safety

### External Dependencies
- `typeorm` - Database ORM providing `FindOptionsSelect` type
- No additional external dependencies

## Core Implementation Details

### TypeORM Select Pattern
The module implements the TypeORM select pattern for optimized queries:
- Uses `FindOptionsSelect<NationalHoliday>` for type-safe field selection
- Provides boolean flags for each field to include/exclude
- Enables efficient database queries by selecting only required fields

### Performance Optimization Strategy
- **Default select**: Includes all fields for comprehensive data retrieval
- **List select**: Excludes audit timestamps for performance-critical list queries
- **Paranoid support**: Includes `deletedAt` for soft delete functionality

### Timezone Handling
The module supports complex timezone management:
- `holyDayUTC0`: Standardized UTC+0 representation
- `holyDayLocalUTC0`: Local timezone date converted to UTC+0 format
- `timeZoneLocale`: Locale-specific timezone information

## Business Logic and Rules

### Holiday Data Management
- Supports international holiday calendars through `nationalCode`/`nationalName`
- Enables multi-timezone holiday handling
- Provides standardized UTC+0 date representation

### Query Optimization
- Default select for detailed views and single record queries
- Optimized select for list views and bulk operations
- Paranoid deletion support for data integrity

### Data Integrity
- Maintains audit trail through timestamp fields
- Supports soft deletion for data preservation
- Enables historical holiday data retention

## Integration Points

### National Holiday Service
- Used by repository methods for consistent data retrieval
- Enables standardized holiday entity queries
- Supports both detailed and summary views

### Attendance Management
- Integrates with attendance calculation systems
- Supports holiday-aware attendance processing
- Enables work day calculations

### Calendar Integration
- Supports calendar view implementations
- Enables holiday highlighting in UI components
- Facilitates schedule planning features

### Reporting Systems
- Provides consistent data for holiday reports
- Supports attendance and payroll calculations
- Enables compliance reporting with holiday considerations

## Technical Specifications

### TypeORM Configuration
- Fully typed select configurations using `FindOptionsSelect<T>`
- Boolean field selection for explicit include/exclude control
- Compatible with TypeORM query builder patterns

### Performance Characteristics
- Reduced data transfer with selective field loading
- Optimized for both single record and list queries
- Minimal memory footprint for large holiday datasets

### Timezone Support
- Multiple timezone representations for global compatibility
- UTC+0 standardization for consistent date handling
- Local timezone preservation for user interface needs

## Usage Examples

### Service Implementation
```typescript
// Repository query using default select
const holiday = await this.nationalHolidayRepository.findOne({
  where: { uuid: holidayUUID },
  select: NationalHolliDayDefaultSelect
});

// List query using optimized select
const holidays = await this.nationalHolidayRepository.find({
  where: { nationalCode: 'KR' },
  select: NationalHolliDaysSelect,
  order: { holyDayUTC0: 'ASC' }
});
```

### Query Builder Usage
```typescript
// Query builder with select configuration
const queryBuilder = this.nationalHolidayRepository
  .createQueryBuilder('holiday')
  .select(Object.keys(NationalHolliDayDefaultSelect).map(key => `holiday.${key}`))
  .where('holiday.nationalCode = :code', { code: 'KR' });
```

## Reconstruction Guidelines

### Adding New Select Configurations
1. Create new select constant following naming convention
2. Define appropriate field selection based on use case
3. Consider performance implications of field inclusion
4. Update related service methods to use new configuration

### Modifying Existing Configurations
1. Assess impact on existing queries and APIs
2. Consider backward compatibility requirements
3. Update related repository methods and services
4. Test performance implications of changes

### Performance Optimization
1. Analyze query patterns and usage frequency
2. Create specialized select configurations for specific use cases
3. Consider index implications of selected fields
4. Monitor query performance after changes

## System Context

### Domain Placement
- **Domain**: National Holidays (P2 supporting functionality)
- **Subdomain**: Database Query Configuration
- **Integration Level**: Used by repository and service layers

### Priority Classification
- **P2 Priority**: Supporting functionality for holiday management
- **Business Impact**: Medium - enables efficient holiday data retrieval
- **Technical Complexity**: Low - straightforward query configuration

### Data Flow Integration
- **Repository Layer**: Primary consumer of select configurations
- **Service Layer**: Indirect usage through repository methods
- **API Layer**: Benefits from optimized data transfer

### Performance Considerations
- Reduces database query overhead
- Minimizes network data transfer
- Optimizes memory usage in application layer
- Supports efficient pagination and list operations

---
*This documentation provides comprehensive analysis of the national holidays constants module, covering TypeORM select configurations, performance optimization strategies, and integration patterns within the 현장통 construction site management system.*