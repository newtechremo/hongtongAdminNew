# National Holidays Module Documentation

## Overview

The National Holidays module provides API endpoints for managing national holidays and public holidays across different countries. It integrates with Google Calendar API to fetch holiday data and stores it in the system for efficient retrieval. This module is classified as **P2 (Supporting Module)** in the system architecture.

## Purpose

- Fetch national holiday data from Google Calendar API
- Store and manage holiday information in the database
- Provide APIs for retrieving holiday data by country and year
- Support timezone-aware holiday calculations
- Enable automated holiday data synchronization via cron jobs

## Technical Architecture

### Module Structure
```
national-holidays/
├── national-holidays.module.ts          # NestJS module definition
├── national-holidays.controller.ts      # REST API endpoints
├── national-holidays.service.ts         # Business logic
├── national-holidays.provider.ts        # Database providers
├── national-holidays.service.spec.ts    # Unit tests
├── constants/
│   └── national-holiday.default-select.ts # Database query selectors
├── dto/
│   ├── create-national-holiday.dto.ts    # Creation DTOs
│   └── get-national-holiday.dto.ts       # Query DTOs
├── entities/
│   └── national-holiday.entity.ts        # TypeORM entity
└── responses/
    ├── fetch-google-calendar-holli-days-meta-data-Item.response.ts
    ├── get-meta-data.response.ts
    ├── get-national-holli-days.response.ts
    ├── national-holli-day.response.ts
    └── upsert-meta-data.response.ts
```

### Dependencies

#### Internal Dependencies
- `RemoLoggerModule` - Logging system
- `DATABASE_MODULE` - MySQL database connection
- `group-providers/national-holli-days.providers` - Database providers
- `constants/GoogleHolliDaysCalendarIDConstants` - Holiday metadata
- `utils/executeQueryWithTransaction` - Transaction management
- `utils/getSerializedErrorHandler` - Error handling

#### External Dependencies
- `googleapis` - Google Calendar API integration
- `moment-timezone` - Timezone handling
- `typeorm` - Database ORM
- `class-validator` - DTO validation
- `@nestjs/swagger` - API documentation

## Core Implementation

### Entity Definition

**NationalHoliday Entity** (`src/handler/national-holidays/entities/national-holiday.entity.ts:9`)
```typescript
@Entity()
export class NationalHoliday extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @PrimaryColumn({ type: 'timestamp', nullable: false })
  holyDayUTC0: Date;                    // Holiday date in UTC
  
  @PrimaryColumn({ type: 'varchar', nullable: false })
  nationalCode: string;                 // Country code (ISO format)
  
  @PrimaryColumn({ type: 'varchar', nullable: false })
  name: string;                         // Holiday name
  
  @Column({ unique: true })
  @Generated('uuid')
  uuid: string;                         // Unique identifier
  
  @Column({ type: 'timestamp', nullable: false })
  holyDayLocalUTC0: Date;              // Holiday date in local timezone
  
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZoneLocale: TIME_ZONE;           // Timezone information
  
  @Column({ type: 'varchar', nullable: false })
  nationalName: string;                 // Country name
}
```

**Key Features:**
- Composite primary key (holyDayUTC0, nationalCode, name)
- Timezone-aware date storage
- Soft delete support through paranoid entity
- UUID for unique identification

### Service Layer

**NationalHolidaysService** (`src/handler/national-holidays/national-holidays.service.ts:32`)

#### Key Methods

1. **fetchGoogleCalendarHolliDaysMetaData()** (`src/handler/national-holidays/national-holidays.service.ts:43`)
   - Integrates with Google Calendar API
   - Fetches holiday data for multiple countries
   - Processes timezone conversions
   - Returns structured holiday metadata

2. **upsertNationalHolliDayEntities()** (`src/handler/national-holidays/national-holidays.service.ts:85`)
   - Bulk insert/update holiday data
   - Batch processing (50 items per batch)
   - Transaction support
   - Handles both queryRunner and direct repository operations

3. **getPublicHolidaysByYearAndCountry()** (`src/handler/national-holidays/national-holidays.service.ts:133`)
   - Retrieves holidays by country and year
   - Supports timezone filtering
   - Optimized database queries

4. **getPublicHolidaysByTimeZone()** (`src/handler/national-holidays/national-holidays.service.ts:158`)
   - Retrieves holidays by timezone
   - Supports multiple timezone queries

### Controller Layer

**NationalHolidaysController** (`src/handler/national-holidays/national-holidays.controller.ts:65`)

#### API Endpoints

1. **GET /national-holli-days/meta-data** (`src/handler/national-holidays/national-holidays.controller.ts:115`)
   - Internal API for metadata retrieval
   - Protected by `InternalAuthGuard`
   - Returns Google Calendar metadata

2. **PATCH /national-holli-days/meta-data** (`src/handler/national-holidays/national-holidays.controller.ts:163`)
   - Cron job endpoint for data synchronization
   - Fetches and upserts holiday data
   - Transaction-wrapped operations

3. **GET /national-holli-days/list/:nationalCode** (`src/handler/national-holidays/national-holidays.controller.ts:221`)
   - Public API for holiday retrieval
   - Supports year filtering via query parameter
   - Returns holidays for specific country

## Business Logic

### Holiday Data Synchronization

The module implements a two-phase synchronization process:

1. **Metadata Fetching** (`src/handler/national-holidays/national-holidays.service.ts:43`)
   - Connects to Google Calendar API
   - Fetches events for configured countries
   - Processes timezone conversions
   - Formats data for database storage

2. **Database Upsert** (`src/handler/national-holidays/national-holidays.service.ts:85`)
   - Batch processes holiday data
   - Handles duplicate entries through primary key constraints
   - Supports both transaction and non-transaction modes

### Timezone Handling

The module provides comprehensive timezone support:

- **UTC Storage**: All dates stored in UTC for consistency
- **Local Timezone**: Separate field for timezone-aware dates
- **Timezone Metadata**: Stores timezone information per holiday
- **Conversion Logic**: Automatic timezone conversion during API calls

### Data Validation

**Input Validation:**
- Country codes validated against ISO standards
- Date format validation
- Timezone validation
- Mobile phone locale validation

**Response Validation:**
- Structured response objects
- Type-safe API responses
- Swagger documentation integration

## Integration Points

### Google Calendar API

**Configuration:**
- API key managed through environment variables
- Calendar IDs stored in metadata configuration
- Rate limiting and error handling implemented

**Data Flow:**
1. Read metadata from configuration file
2. Make parallel API calls to Google Calendar
3. Process and transform response data
4. Store in database with timezone conversion

### Database Integration

**Storage Pattern:**
- MySQL database with TypeORM
- Composite primary keys for data integrity
- Batch processing for performance
- Transaction support for data consistency

**Query Patterns:**
- Optimized selectors for common queries
- Timezone-aware filtering
- Year-based queries for performance

### Authentication & Security

**Protection Levels:**
- `InternalAuthGuard` for administrative endpoints
- `HealthStatusCheckGuard` for system health
- Internal API usage restrictions

**Error Handling:**
- Comprehensive error response types
- Serialized error handling
- Logging integration

## Configuration

### Environment Variables
```
GOOGLE_WEB_API_KEY=<Google Calendar API Key>
GOOGLE_CALENDAR_META_DATA_PATH=<Path to metadata file>
```

### Metadata Configuration
The module reads country-specific calendar metadata from a JSON file containing:
- Calendar IDs for each country
- Timezone information
- Country codes and names

## Usage Examples

### Fetching Holidays for a Country
```typescript
GET /v1/national-holli-days/list/ko-KR?startOfYearDate=2024-01-01
```

### Response Structure
```typescript
{
  nationalHolliDays: [
    {
      uuid: "uuid-string",
      holyDayUTC0: "2024-01-01T00:00:00.000Z",
      holyDayLocalUTC0: "2024-01-01T00:00:00.000Z",
      name: "New Year's Day",
      nationalCode: "ko-KR",
      nationalName: "South Korea",
      timeZoneLocale: "Asia/Seoul"
    }
  ]
}
```

## Technical Specifications

### Performance Considerations
- Batch processing for bulk operations (50 items per batch)
- Optimized database queries with selective field retrieval
- Parallel API calls to Google Calendar
- Transaction-based consistency

### Error Handling
- Comprehensive error response coverage
- Serialized error handling with logging
- Graceful degradation for API failures
- Transaction rollback on errors

### Testing
- Unit tests for service methods
- Mock integration for external APIs
- Database transaction testing
- Error scenario coverage

## Reconstruction Guidelines

### Setting Up the Module

1. **Database Setup**
   - Ensure MySQL database is configured
   - Run migrations for NationalHoliday entity
   - Set up proper indexes for performance

2. **Google Calendar API Setup**
   - Obtain Google Calendar API key
   - Configure calendar IDs for supported countries
   - Set up metadata configuration file

3. **Environment Configuration**
   - Set `GOOGLE_WEB_API_KEY` environment variable
   - Configure `GOOGLE_CALENDAR_META_DATA_PATH`
   - Set up timezone configuration

4. **Module Integration**
   - Import `NationalHolidaysModule` in main app module
   - Configure database providers
   - Set up logging integration

### Extending the Module

1. **Adding New Countries**
   - Update metadata configuration file
   - Add new calendar IDs and timezone information
   - Test data synchronization

2. **Custom Holiday Logic**
   - Extend service methods for custom calculations
   - Add new DTOs for specific requirements
   - Implement business-specific validation

3. **Performance Optimization**
   - Implement caching strategies
   - Add database indexes
   - Optimize batch processing sizes

## Domain Context

Within the 현장통 (HongTong) system, the National Holidays module serves as a supporting service for:

- **Attendance Management**: Determining work days vs. holidays
- **Scheduling Systems**: Avoiding scheduling on national holidays
- **Reporting**: Excluding holidays from business day calculations
- **User Experience**: Displaying relevant holiday information

The module integrates with the broader system's timezone handling and provides essential calendar functionality for construction site management across different countries.

---

✅ **Created documentation: ./docs/src/handler/national-holidays/README.md**