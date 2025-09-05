# National Holidays DTO Documentation

## Overview
The national-holidays DTO module provides data transfer objects for managing national holiday information across different countries and time zones. This module handles the creation and retrieval of holiday data with proper timezone localization and validation.

## Technical Architecture

### Module Structure
```
src/handler/national-holidays/dto/
├── create-national-holiday.dto.ts    # Holiday creation DTOs
└── get-national-holiday.dto.ts       # Holiday retrieval DTOs
```

### Component Purpose
- **Holiday Creation**: Structured data for creating new national holidays
- **Holiday Retrieval**: Query interfaces for fetching holiday data
- **Timezone Handling**: Proper UTC and local timezone management
- **Validation**: Input validation for holiday data integrity

## Core Implementation

### 1. Holiday Creation DTOs

#### CreateNationalHolidayDto
```typescript
export class CreateNationalHolidayDto {
  holyDayUTC0: Date;              // Holiday date in UTC-0
  nationalCode: string;            // ISO country code
  holyDayLocalUTC0: Date;         // Local timezone holiday date
  timeZoneLocale: TIME_ZONE;      // Timezone identifier
  name: string;                   // Holiday name
  nationalName: string;           // Country name
}
```

**Key Features:**
- Dual timezone support (UTC and local)
- ISO country code validation
- Constructor for Google Calendar data mapping
- Comprehensive API documentation with markdown links

#### Supporting Types
```typescript
export type FetchGoogleCalendarHolliDaysMetaDataItemType = {
  name: string;
  nationalName: string;
  nationalCode: string;
  timeZoneLocale: TIME_ZONE;
  holyDayUTC0: Date;
  holyDayLocalUTC0: Date;
};
```

### 2. Holiday Retrieval DTOs

#### GetNationalHolidayNationalParamsDto
```typescript
export class GetNationalHolidayNationalParamsDto {
  @IsLocaleMobile()
  nationalCode: ValidatorJS.MobilePhoneLocale;
}
```

#### GetNationalHolidayQueryDto
```typescript
export class GetNationalHolidayQueryDto {
  @IsOptional()
  @IsDateString()
  startOfYearDate?: string;
}
```

#### GetNationalHolliDaysDto
```typescript
export class GetNationalHolliDaysDto {
  @IsLocaleMobile()
  nationalCode: ValidatorJS.MobilePhoneLocale;
  
  @IsDate()
  holyDayUTC0: Date;
}
```

#### GetNationalHolliDaysTimeZoneDto
```typescript
export class GetNationalHolliDaysTimeZoneDto {
  @IsTimeZone()
  @IsEnum(TIME_ZONE)
  timeZoneLocale: TIME_ZONE;
}
```

## Dependencies

### Internal Dependencies
- `TIME_ZONE` enum from `tong-places/enum/tong-place-time-zone`
- `IsLocaleMobile` validator from `utils/validators/localeValidator`
- `generateLink` utility from `utils/MarkDownUtils`
- `GoogleHolliDayMetaDataType` from `constants/GoogleHolliDaysCalendarIDConstants`
- `NationalHoliday` entity

### External Dependencies
- `@nestjs/swagger` - API documentation
- `class-validator` - DTO validation
- `class-transformer` - Object transformation
- `validator` - Validation utilities

## Business Logic

### Holiday Data Management
1. **Multi-timezone Support**: Handles both UTC and local timezone dates
2. **Country-specific Data**: Uses ISO country codes for identification
3. **Google Calendar Integration**: Direct mapping from Google Calendar API data
4. **Validation Layer**: Comprehensive input validation for data integrity

### Validation Rules
- **National Code**: Must be valid mobile phone locale (ISO format)
- **Dates**: Must be valid Date objects
- **Timezone**: Must be valid timezone identifier
- **Required Fields**: All core fields are mandatory for creation

## Integration Points

### Google Calendar API Integration
- Direct mapping from Google Calendar holiday data
- Automatic timezone conversion
- Metadata preservation for external references

### TongPlace Time Zone Integration
- Reuses timezone enumeration from TongPlace module
- Consistent timezone handling across the system

### Entity Integration
- Direct mapping to NationalHoliday entity
- Type-safe data transfer

## Technical Specifications

### Data Validation
- ISO country code validation using mobile phone locale
- Date string validation for query parameters
- Timezone validation using standard timezone identifiers
- Nested validation for complex objects

### API Documentation
- Swagger integration with comprehensive field descriptions
- External reference links for standards (ISO codes, timezone lists)
- Required/optional field specifications
- Markdown formatted documentation strings

### Constructor Patterns
- Optional parameter constructors for flexible initialization
- Google Calendar data mapping support
- Type-safe parameter objects

## Reconstruction Guidelines

### File Organization
1. **create-national-holiday.dto.ts**
   - Holiday creation DTOs
   - Google Calendar integration types
   - Constructor with Google data mapping

2. **get-national-holiday.dto.ts**
   - Holiday retrieval DTOs
   - Query parameter validation
   - Timezone-specific queries

### Key Implementation Notes
- Maintain dual timezone support (UTC + local)
- Use ISO standards for country codes
- Preserve Google Calendar integration capability
- Ensure comprehensive validation coverage
- Maintain API documentation standards

### Extension Points
- Additional holiday metadata fields
- More granular timezone handling
- Additional country-specific validations
- Enhanced query capabilities

## Usage Patterns

### Creating Holidays
```typescript
const holidayDto = new CreateNationalHolidayDto({
  name: "Christmas Day",
  nationalName: "South Korea",
  nationalCode: "ko-KR",
  timeZoneLocale: TIME_ZONE.ASIA_SEOUL,
  holyDayUTC0: new Date("2024-12-25T00:00:00Z"),
  holyDayLocalUTC0: new Date("2024-12-25T09:00:00Z")
});
```

### Querying Holidays
```typescript
const queryDto = new GetNationalHolliDaysDto({
  nationalCode: "ko-KR",
  holyDayUTC0: new Date("2024-01-01T00:00:00Z")
});
```

This DTO module provides a robust foundation for managing national holiday data with proper timezone handling, validation, and integration with external calendar services.