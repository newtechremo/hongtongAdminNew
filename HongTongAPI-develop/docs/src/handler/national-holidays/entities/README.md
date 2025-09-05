# National Holidays Entities Documentation

## Overview
The national-holidays entities module defines the core data model for storing national holiday information in the MySQL database. This module provides the TypeORM entity structure for managing holiday data with proper timezone handling and composite primary key constraints.

## Technical Architecture

### Module Structure
```
src/handler/national-holidays/entities/
└── national-holiday.entity.ts    # Core holiday entity definition
```

### Component Purpose
- **Holiday Data Storage**: Persistent storage for national holiday information
- **Timezone Management**: Dual timezone support (UTC and local)
- **Composite Primary Key**: Unique identification by date, country, and holiday name
- **Base Entity Integration**: Extends system-wide base entity patterns

## Core Implementation

### NationalHoliday Entity
```typescript
@Entity()
export class NationalHoliday extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @PrimaryColumn({ type: 'timestamp', nullable: false })
  holyDayUTC0: Date;
  
  @PrimaryColumn({ type: 'varchar', nullable: false })
  nationalCode: string;
  
  @PrimaryColumn({
    type: 'varchar',
    nullable: false,
    length: NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT,
  })
  name: string;
  
  @Column({ unique: true })
  @Generated('uuid')
  uuid: string;
  
  @Column({ type: 'timestamp', nullable: false })
  holyDayLocalUTC0: Date;
  
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZoneLocale: TIME_ZONE;
  
  @Column({
    type: 'varchar',
    nullable: false,
    length: NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT,
  })
  nationalName: string;
}
```

## Database Schema

### Table Structure
```sql
CREATE TABLE national_holiday (
  holy_day_utc0 TIMESTAMP NOT NULL,
  national_code VARCHAR(255) NOT NULL,
  name VARCHAR(NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT) NOT NULL,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  holy_day_local_utc0 TIMESTAMP NOT NULL,
  time_zone_locale VARCHAR(255) NOT NULL DEFAULT 'Asia/Seoul',
  national_name VARCHAR(NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  PRIMARY KEY (holy_day_utc0, national_code, name)
);
```

### Primary Key Design
**Composite Primary Key**: `(holyDayUTC0, nationalCode, name)`
- **holyDayUTC0**: Holiday date in UTC timezone
- **nationalCode**: ISO country code (e.g., "ko-KR")
- **name**: Holiday name for differentiation

**Rationale**: Allows multiple holidays per country per day while preventing duplicates

### Indexes
- **Unique Index**: `uuid` column for alternative identification
- **Primary Index**: Composite key for efficient queries

## Field Specifications

### Core Fields

#### holyDayUTC0 (Primary Key)
- **Type**: `TIMESTAMP`
- **Description**: Holiday date in UTC-0 timezone
- **Nullable**: No
- **Purpose**: Universal date reference point

#### nationalCode (Primary Key)
- **Type**: `VARCHAR`
- **Description**: ISO country code (language-country format)
- **Nullable**: No
- **Format**: ISO 639-1 language code + ISO 3166-1 alpha-2 country code
- **Examples**: "ko-KR", "en-US", "ja-JP"

#### name (Primary Key)
- **Type**: `VARCHAR`
- **Length**: `NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT`
- **Description**: Holiday name in local language
- **Nullable**: No
- **Purpose**: Distinguishes multiple holidays on same date

#### uuid
- **Type**: `VARCHAR(36)`
- **Description**: Unique identifier for alternative referencing
- **Nullable**: No
- **Generated**: UUID v4 format
- **Index**: Unique constraint

#### holyDayLocalUTC0
- **Type**: `TIMESTAMP`
- **Description**: Holiday date adjusted for local timezone but stored in UTC
- **Nullable**: No
- **Purpose**: Timezone-aware date calculations

#### timeZoneLocale
- **Type**: `VARCHAR`
- **Description**: Timezone identifier for the holiday
- **Nullable**: No
- **Default**: `TIME_ZONE['Asia/Seoul']`
- **Format**: Standard timezone identifiers (e.g., "Asia/Seoul")

#### nationalName
- **Type**: `VARCHAR`
- **Length**: `NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT`
- **Description**: Country name in local language
- **Nullable**: No
- **Purpose**: Human-readable country identification

## Dependencies

### Internal Dependencies
- `RemoBaseWithOutPKAndUUIDParanoidEntity` from `base/remoBaseEntity`
- `TIME_ZONE` enum from `tong-places/enum/tong-place-time-zone`
- `NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT` from `constants/VarcharConstants`
- `generateLink` utility from `utils/MarkDownUtils`

### External Dependencies
- `typeorm` - ORM decorators and functionality
- `@nestjs/swagger` - API documentation

## Business Logic

### Data Integrity
1. **Composite Primary Key**: Ensures uniqueness across date, country, and holiday name
2. **Timezone Consistency**: Maintains both UTC and local timezone references
3. **Country Standardization**: Uses ISO standard country codes
4. **Soft Delete Support**: Inherits paranoid deletion from base entity

### Base Entity Integration
Extends `RemoBaseWithOutPKAndUUIDParanoidEntity` which provides:
- **Timestamps**: `createdAt`, `updatedAt`
- **Soft Delete**: `deletedAt` field
- **No Auto-increment ID**: Uses composite primary key instead
- **UUID Generation**: Manual UUID generation for alternative identification

## Integration Points

### TongPlace Module Integration
- **Timezone Enum**: Reuses `TIME_ZONE` enum from TongPlace module
- **Consistency**: Maintains timezone handling consistency across system

### Constants Integration
- **Length Constraints**: Uses centralized length constants
- **Standardization**: Consistent field length definitions

### Base Entity System
- **Inheritance**: Follows system-wide entity patterns
- **Soft Delete**: Integrated with system-wide deletion strategy
- **Timestamps**: Automatic timestamp management

## Technical Specifications

### API Documentation
- **Swagger Integration**: Comprehensive field documentation
- **Reference Links**: External links to ISO standards and timezone lists
- **Field Descriptions**: Korean language descriptions for business users

### Database Constraints
- **Not Null**: All core fields are required
- **Length Limits**: Consistent varchar length constraints
- **Unique Constraints**: UUID uniqueness enforced
- **Default Values**: Timezone defaults to Asia/Seoul

## Reconstruction Guidelines

### Entity Definition
1. **Composite Primary Key**: Must maintain the three-column primary key
2. **Base Entity**: Extend from `RemoBaseWithOutPKAndUUIDParanoidEntity`
3. **Field Validation**: Ensure all nullable and length constraints
4. **Documentation**: Maintain comprehensive API documentation

### Key Implementation Notes
- **Timezone Handling**: Dual timezone support is critical
- **Country Codes**: Must use ISO standard formats
- **UUID Generation**: Manual UUID generation for alternative identification
- **Base Entity**: Inherits soft delete and timestamp functionality

### Database Migration Considerations
- **Composite Primary Key**: Requires careful migration planning
- **Index Strategy**: UUID unique constraint essential
- **Default Values**: Timezone default must be preserved
- **Foreign Key**: Entity may be referenced by other modules

## Usage Patterns

### Entity Creation
```typescript
const holiday = new NationalHoliday();
holiday.holyDayUTC0 = new Date("2024-12-25T00:00:00Z");
holiday.nationalCode = "ko-KR";
holiday.name = "Christmas Day";
holiday.holyDayLocalUTC0 = new Date("2024-12-25T09:00:00Z");
holiday.timeZoneLocale = TIME_ZONE.ASIA_SEOUL;
holiday.nationalName = "South Korea";
```

### Query Examples
```typescript
// Find holidays by country and date
const holidays = await repository.find({
  where: {
    nationalCode: "ko-KR",
    holyDayUTC0: Between(startDate, endDate)
  }
});

// Find holiday by composite key
const holiday = await repository.findOne({
  where: {
    holyDayUTC0: new Date("2024-12-25T00:00:00Z"),
    nationalCode: "ko-KR",
    name: "Christmas Day"
  }
});
```

This entity provides a robust foundation for managing national holiday data with proper timezone handling, international standards compliance, and system-wide consistency.