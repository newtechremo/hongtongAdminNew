# National Holidays Responses Documentation

## Overview
The national-holidays responses module provides comprehensive response DTOs for all national holiday API endpoints. This module handles various response types including Google Calendar integration, holiday metadata, and standard CRUD operations with proper Swagger documentation.

## Technical Architecture

### Module Structure
```
src/handler/national-holidays/responses/
├── fetch-google-calendar-holli-days-meta-data-Item.response.ts
├── get-meta-data.response.ts
├── get-national-holli-days.response.ts
├── national-holli-day.response.ts
└── upsert-meta-data.response.ts
```

### Component Purpose
- **Google Calendar Integration**: Structured responses for Google Calendar API data
- **Holiday Metadata**: Response objects for holiday metadata operations
- **Standard Operations**: CRUD operation responses
- **Base Response**: Common response structure for holiday data

## Core Implementation

### 1. Google Calendar Integration Responses

#### FetchGoogleCalendarHolliDaysMetaDataItemResponse
```typescript
export class FetchGoogleCalendarHolliDaysMetaDataItemResponse {
  name: string;                      // Holiday name (Korean/English)
  nationalName: string;              // Country name
  nationalCode: ValidatorJS.MobilePhoneLocale;  // ISO country code
  timeZoneLocale: TIME_ZONE;         // Timezone identifier
  holyDayUTC0: Date;                 // Holiday date in UTC
  holyDayLocalUTC0: Date;            // Holiday date in local timezone
}
```

#### GoogleHolliDayMetaDataTypeResponse
```typescript
export class GoogleHolliDayMetaDataTypeResponse {
  nationalName: string;              // Country name
  calendarId: string;                // Google Calendar ID
  nationalCode?: string | null;      // Optional ISO country code
  timeZone?: TIME_ZONE | null;       // Optional timezone
}
```

#### FetchGoogleCalendarHolliDaysMetaDataResponse
```typescript
export class FetchGoogleCalendarHolliDaysMetaDataResponse {
  metaData: GoogleHolliDayMetaDataTypeResponse;
  holidays: Array<FetchGoogleCalendarHolliDaysMetaDataItemResponse>;
}
```

### 2. Base Holiday Response

#### NationalHolliDayBaseResponse
```typescript
export class NationalHolliDayBaseResponse extends BaseResponseWithOutPKParanoid {
  holyDayUTC0: Date;                 // Holiday date in UTC
  nationalCode: string;              // ISO country code
  holyDayLocalUTC0: Date;            // Holiday date in local timezone
  timeZoneLocale: TIME_ZONE;         // Timezone identifier
  name: string;                      // Holiday name
  nationalName: string;              // Country name
}
```

**Key Features:**
- Extends system-wide base response class
- Includes timestamp fields (createdAt, updatedAt)
- Inherits soft delete support
- Comprehensive field documentation

### 3. Operation-Specific Responses

#### GetMetaDataResponse
```typescript
export class GetMetaDataResponse {
  nationalHolliDaysWithMetaData: FetchGoogleCalendarHolliDaysMetaDataResponse;
}
```

#### GetNationalHolliDaysResponse
```typescript
export class GetNationalHolliDaysResponse {
  nationalHolliDays: NationalHolliDayBaseResponse;
}
```

#### UpsertMetaDataResponse
```typescript
export class UpsertMetaDataResponse {
  nationalHolliDays: NationalHolliDayBaseResponse;
}
```

## Dependencies

### Internal Dependencies
- `TIME_ZONE` enum from `tong-places/enum/tong-place-time-zone`
- `BaseResponseWithOutPKParanoid` from `base/responseBaseClass`
- `generateLink` and `lineBreakFromMD` from `utils/MarkDownUtils`

### External Dependencies
- `@nestjs/swagger` - API documentation
- `validator` - Validation utilities for mobile phone locales

## Business Logic

### Response Type Categorization

#### 1. Google Calendar Integration
- **FetchGoogleCalendarHolliDaysMetaDataItemResponse**: Individual holiday data from Google Calendar
- **GoogleHolliDayMetaDataTypeResponse**: Google Calendar metadata information
- **FetchGoogleCalendarHolliDaysMetaDataResponse**: Complete Google Calendar response

#### 2. Standard Operations
- **GetMetaDataResponse**: Metadata retrieval operations
- **GetNationalHolliDaysResponse**: Holiday list retrieval
- **UpsertMetaDataResponse**: Holiday upsert operations

#### 3. Base Response
- **NationalHolliDayBaseResponse**: Common structure for all holiday responses

### Data Transformation Features

#### Timezone Handling
- **Dual Timezone Support**: Both UTC and local timezone dates
- **Timezone Metadata**: Timezone identifier preservation
- **Consistent Format**: Standardized timezone representation

#### Localization Support
- **Multi-language Names**: Korean/English holiday names based on availability
- **Country Identification**: ISO standard country codes
- **Locale-specific Data**: Country-specific timezone and naming

## Integration Points

### Google Calendar API Integration
- **Calendar ID Mapping**: Google Calendar ID to country mapping
- **Data Transformation**: Google Calendar data to internal format
- **Metadata Preservation**: Google Calendar metadata retention

### Base Response System
- **Inheritance**: Consistent response structure across system
- **Timestamp Support**: Automatic timestamp field inclusion
- **Soft Delete**: Deletion tracking support

### TongPlace Module Integration
- **Timezone Consistency**: Reuses timezone enumeration
- **System Standards**: Maintains system-wide timezone handling

## Technical Specifications

### API Documentation
- **Swagger Integration**: Comprehensive response documentation
- **Field Descriptions**: Korean language business descriptions
- **External References**: Links to ISO standards and timezone documentation
- **Type Definitions**: Proper TypeScript type annotations

### Response Structure Standards
- **Nested Objects**: Proper object nesting for complex responses
- **Array Handling**: Type-safe array response definitions
- **Optional Fields**: Proper nullable field handling
- **Required Fields**: Clear field requirement specification

### Data Validation
- **Type Safety**: TypeScript type checking
- **Locale Validation**: Mobile phone locale validation
- **Timezone Validation**: Timezone identifier validation
- **Date Handling**: Proper date object handling

## Reconstruction Guidelines

### File Organization
1. **fetch-google-calendar-holli-days-meta-data-Item.response.ts**
   - Google Calendar integration responses
   - Holiday item and metadata responses
   - Complete calendar response structure

2. **national-holli-day.response.ts**
   - Base holiday response definition
   - Common structure for all holiday responses
   - Base class inheritance

3. **get-meta-data.response.ts**
   - Metadata retrieval response
   - Wrapper for calendar metadata

4. **get-national-holli-days.response.ts**
   - Holiday list retrieval response
   - Standard holiday query results

5. **upsert-meta-data.response.ts**
   - Holiday upsert operation response
   - Modification operation results

### Key Implementation Notes
- **Base Class Extension**: All responses should extend appropriate base classes
- **Swagger Documentation**: Comprehensive API documentation required
- **Type Safety**: Maintain TypeScript type safety
- **Timezone Handling**: Consistent timezone support across all responses

### Response Design Patterns
- **Wrapper Pattern**: Operation-specific response wrappers
- **Composition Pattern**: Complex responses composed of simpler types
- **Inheritance Pattern**: Base response class extension
- **Metadata Pattern**: Metadata and data separation

## Usage Patterns

### Google Calendar Response
```typescript
const response: FetchGoogleCalendarHolliDaysMetaDataResponse = {
  metaData: {
    nationalName: "South Korea",
    calendarId: "ko.south_korea#holiday@group.v.calendar.google.com",
    nationalCode: "ko-KR",
    timeZone: TIME_ZONE.ASIA_SEOUL
  },
  holidays: [
    {
      name: "Christmas Day",
      nationalName: "South Korea",
      nationalCode: "ko-KR",
      timeZoneLocale: TIME_ZONE.ASIA_SEOUL,
      holyDayUTC0: new Date("2024-12-25T00:00:00Z"),
      holyDayLocalUTC0: new Date("2024-12-25T09:00:00Z")
    }
  ]
};
```

### Standard Holiday Response
```typescript
const response: GetNationalHolliDaysResponse = {
  nationalHolliDays: {
    holyDayUTC0: new Date("2024-12-25T00:00:00Z"),
    nationalCode: "ko-KR",
    holyDayLocalUTC0: new Date("2024-12-25T09:00:00Z"),
    timeZoneLocale: TIME_ZONE.ASIA_SEOUL,
    name: "Christmas Day",
    nationalName: "South Korea",
    uuid: "123e4567-e89b-12d3-a456-426614174000",
    createdAt: new Date(),
    updatedAt: new Date()
  }
};
```

This response module provides a comprehensive and type-safe structure for all national holiday API responses, with proper Google Calendar integration and system-wide consistency.