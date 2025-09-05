# National Holidays - Google Calendar Metadata Upsert API

## Overview

**Endpoint:** `PATCH /v1/national-holli-days/meta-data`  
**Controller:** `NationalHolidaysController.upsertMetaData`  
**Purpose:** Synchronize and persist national holiday data from Google Calendar into the database for international construction project scheduling

## Business Context

This API is the core synchronization mechanism for maintaining up-to-date national holiday information across the international construction platform. It serves as the bridge between Google Calendar's authoritative holiday data and the platform's internal scheduling systems:

- **Automated Data Synchronization**: Ensures database contains current year's holiday information for all supported countries
- **Cron Job Integration**: Designed for scheduled execution to maintain data freshness without manual intervention  
- **International Workforce Management**: Supports accurate scheduling for 625,000+ construction workers across multiple countries
- **Construction Timeline Optimization**: Enables proactive project planning that respects cultural and national observances
- **System Reliability**: Provides transactional data operations to maintain data consistency during bulk updates

## Authentication & Authorization

### Internal System Access
- **Guard:** `InternalAuthGuard` + `HealthStatusCheckGuard`
- **Authentication Type:** Internal system authentication
- **Access Level:** System-level access only (cron jobs and internal processes)
- **Authorization Header:** `Bearer {GUARD_IGNORE_KEY}`

### Security Implementation
- Uses internal authentication key (`GUARD_IGNORE_KEY`) for system-to-system communication
- Protected against external access to prevent unauthorized database modifications
- Health status verification ensures system stability before executing database transactions
- Transaction-based operations provide data consistency and rollback capabilities

## Request Specification

### HTTP Method & Path
```
PATCH /v1/national-holli-days/meta-data
```

### Headers
```
Authorization: Bearer {GUARD_IGNORE_KEY}
Content-Type: application/json
```

### Query Parameters
None required.

### Request Body
Not applicable - all data is fetched from Google Calendar API automatically.

## Response Specification

### Success Response (201 Created)

```json
{
  "nationalHolliDays": [
    {
      "uuid": "12345678-1234-5678-9012-123456789abc",
      "holyDayUTC0": "2024-01-01T00:00:00.000Z",
      "nationalCode": "ko-KR",
      "name": "신정",
      "nationalName": "South Korea",
      "holyDayLocalUTC0": "2023-12-31T15:00:00.000Z",
      "timeZoneLocale": "Asia/Seoul",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "deletedAt": null
    },
    {
      "uuid": "12345678-1234-5678-9012-123456789def", 
      "holyDayUTC0": "2024-02-10T00:00:00.000Z",
      "nationalCode": "ko-KR",
      "name": "설날",
      "nationalName": "South Korea",
      "holyDayLocalUTC0": "2024-02-09T15:00:00.000Z", 
      "timeZoneLocale": "Asia/Seoul",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "deletedAt": null
    }
  ]
}
```

### Response Schema

#### Root Response Object
| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `nationalHolliDays` | `Array<NationalHoliday>` | Array of upserted national holiday records | Yes |

#### NationalHoliday Entity
| Field | Type | Description | Required | Notes |
|-------|------|-------------|----------|-------|
| `uuid` | `string` | Unique identifier for the holiday record | Yes | Auto-generated UUID |
| `holyDayUTC0` | `Date` | Holiday date in UTC timezone (start of day) | Yes | Primary key component |
| `nationalCode` | `string` | ISO language-country code (e.g., "ko-KR") | Yes | Primary key component |
| `name` | `string` | Holiday name (localized when available) | Yes | Primary key component |
| `nationalName` | `string` | Full country name | Yes | |
| `holyDayLocalUTC0` | `Date` | Holiday date in local timezone converted to UTC | Yes | |
| `timeZoneLocale` | `TIME_ZONE` | IANA timezone identifier | Yes | Default: "Asia/Seoul" |
| `createdAt` | `Date` | Record creation timestamp | Yes | Auto-generated |
| `updatedAt` | `Date` | Record last update timestamp | Yes | Auto-generated |
| `deletedAt` | `Date` | Soft deletion timestamp | No | Null for active records |

## Technical Implementation

### Data Processing Pipeline

1. **Google Calendar Data Fetch**
   ```typescript
   const holliDays = await this.nationalHolidaysService.fetchGoogleCalendarHolliDaysMetaData();
   ```

2. **Transaction Execution**
   ```typescript
   return await executeQueryWithTransaction(
     this.dataSource,
     (queryRunner) => {
       return this.nationalHolidaysService.upsertNationalHolliDayEntities(
         holliDays,
         queryRunner,
       );
     },
     getSerializedErrorHandler(this.logger)
   );
   ```

3. **Batch Processing**
   - Data is processed in batches of 50 records for optimal performance
   - Multiple batches processed concurrently using `Promise.all()`
   - Transaction ensures all-or-nothing semantics

### Database Operations

#### Upsert Logic
- **INSERT**: Creates new holiday records that don't exist
- **UPDATE**: Updates existing records with fresh data from Google Calendar
- **Composite Primary Key**: Uses combination of `holyDayUTC0`, `nationalCode`, and `name`
- **Soft Deletes**: Maintains audit trail through `deletedAt` field

#### Performance Optimizations
```typescript
// Batch processing for optimal database performance
const tasks = [nationalHolliDayEntities.splice(0, 50)];
while (nationalHolliDayEntities.length) {
  tasks.push(nationalHolliDayEntities.splice(0, 50));
}
const nationalHolliDays = await Promise.all(
  tasks.map((task) => queryRunner.manager.save(NationalHoliday, task))
);
```

### Timezone Processing
- **UTC Normalization**: All dates stored in UTC for consistency
- **Local Timezone Preservation**: Maintains accurate local date information
- **Moment-Timezone Integration**: Ensures reliable timezone calculations across international boundaries

### Transaction Management
- **ACID Compliance**: Full transaction support for data consistency
- **Error Handling**: Automatic rollback on any failure during batch processing
- **Connection Pooling**: Efficient database connection utilization
- **Query Runner**: Dedicated transaction context for complex operations

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "error": "Google Calendar data validation failed"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized", 
  "error": "Invalid internal authorization token"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden",
  "error": "Insufficient permissions for database upsert operations"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Database transaction timeout during bulk upsert"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict",
  "error": "Database constraint violation during holiday upsert"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests",
  "error": "Rate limit exceeded for calendar synchronization"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error",
  "error": "Transaction failed during holiday data synchronization"
}
```

### 503 Service Unavailable  
```json
{
  "statusCode": 503,
  "message": "Service Unavailable",
  "error": "Database temporarily unavailable for holiday upsert"
}
```

## Usage Examples

### Automated Cron Job Execution
```bash
# Typically executed by cron scheduler
curl -X PATCH \
  'https://api.hongtong.app/v1/national-holli-days/meta-data' \
  -H 'Authorization: Bearer {INTERNAL_SYSTEM_KEY}' \
  -H 'Content-Type: application/json'
```

### System Integration Example
```typescript
// Automated holiday synchronization service
class HolidaySynchronizationService {
  async syncHolidays(): Promise<void> {
    try {
      const response = await this.httpClient.patch('/v1/national-holli-days/meta-data', {}, {
        headers: {
          'Authorization': `Bearer ${process.env.GUARD_IGNORE_KEY}`
        }
      });
      
      console.log(`Synchronized ${response.data.nationalHolliDays.length} holiday records`);
      
      // Update cache or notify dependent systems
      await this.notifyCalendarUpdate(response.data.nationalHolliDays);
      
    } catch (error) {
      console.error('Holiday synchronization failed:', error);
      // Implement retry logic or alert system administrators
    }
  }
}
```

## Integration Patterns

### Scheduled Synchronization
```yaml
# Example cron configuration
# Run daily at 2 AM to sync holiday data
0 2 * * * /usr/local/bin/sync-holidays.sh
```

### Error Recovery Pattern
```typescript
const syncWithRetry = async (maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await holidayUpsertAPI.execute();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      // Exponential backoff
      const delayMs = Math.pow(2, attempt) * 1000;
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
};
```

### Data Validation Pattern
```typescript
// Post-upsert validation
const validateHolidayData = (upsertedRecords: NationalHoliday[]) => {
  const currentYear = new Date().getFullYear();
  
  // Verify we have holidays for current year
  const currentYearHolidays = upsertedRecords.filter(holiday => 
    new Date(holiday.holyDayUTC0).getFullYear() === currentYear
  );
  
  if (currentYearHolidays.length === 0) {
    throw new Error(`No holidays found for current year ${currentYear}`);
  }
  
  // Verify timezone consistency
  const timezoneMismatch = upsertedRecords.some(holiday =>
    !isValidTimezone(holiday.timeZoneLocale)
  );
  
  if (timezoneMismatch) {
    throw new Error('Invalid timezone data detected in holiday records');
  }
};
```

## Operational Considerations

### Performance Characteristics
- **Batch Size**: 50 records per batch for optimal database performance
- **Concurrent Processing**: Multiple batches processed simultaneously
- **Transaction Duration**: Typically 5-15 seconds depending on data volume
- **Memory Usage**: Efficient processing with minimal memory footprint

### Monitoring & Alerting
- **Synchronization Success**: Track successful completion of holiday upserts
- **Data Volume**: Monitor number of records processed per synchronization
- **Error Rates**: Alert on transaction failures or Google Calendar API issues
- **Performance Metrics**: Track processing time and database transaction duration

### Data Consistency Measures
- **Transaction Isolation**: Ensures data consistency during concurrent operations
- **Rollback Capability**: Automatic rollback on any batch processing failure
- **Data Validation**: Pre and post-upsert validation to ensure data integrity
- **Audit Trail**: Complete record of all create/update operations with timestamps

### Cron Job Scheduling Recommendations
```bash
# Recommended cron schedule for holiday synchronization
# Daily execution at 2:00 AM local time
0 2 * * * /usr/local/bin/holiday-sync.sh

# Alternative: Weekly execution on Sundays at midnight
0 0 * * 0 /usr/local/bin/holiday-sync.sh

# High-frequency environments: Multiple times per day
0 2,14 * * * /usr/local/bin/holiday-sync.sh
```

## Database Schema Impact

### Table Structure
```sql
-- NationalHoliday entity table structure
CREATE TABLE national_holiday (
  holyDayUTC0 TIMESTAMP NOT NULL,
  nationalCode VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  holyDayLocalUTC0 TIMESTAMP NOT NULL,
  timeZoneLocale VARCHAR(255) NOT NULL DEFAULT 'Asia/Seoul',
  nationalName VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  PRIMARY KEY (holyDayUTC0, nationalCode, name)
);
```

### Index Optimization
- **Primary Key**: Composite key on `(holyDayUTC0, nationalCode, name)`
- **Unique Index**: UUID field for reference operations
- **Query Optimization**: Indexes on `nationalCode` and `timeZoneLocale` for fast lookups

## Related APIs

- **[GET /v1/national-holli-days/meta-data](./GET-national-holidays-metadata.md)**: Retrieve Google Calendar metadata
- **[GET /v1/national-holli-days/list/{nationalCode}](./GET-national-holidays-by-country.md)**: Query stored holidays by country

## Data Governance

### Data Lineage
- **Source**: Google Calendar API holiday calendars
- **Transformation**: Timezone normalization and localization
- **Storage**: PostgreSQL with soft delete capabilities
- **Usage**: Construction scheduling and workforce planning systems

### Compliance & Auditing
- **Change Tracking**: Complete audit trail with created/updated timestamps
- **Soft Deletes**: Maintains historical records for compliance
- **Transaction Logging**: Full logging of all database operations
- **Data Retention**: Configurable retention policies for historical holiday data

This API ensures the platform maintains accurate and current national holiday information, enabling reliable international construction project scheduling and workforce management across cultural boundaries.