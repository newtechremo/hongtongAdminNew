# PATCH /v1/national-holli-days/meta-data

## Overview
Synchronizes Google Calendar holiday metadata to the database by upserting (updating or inserting) national holiday records. This API fetches fresh data from Google Calendar sources and persists it to the database for application use.

**⚠️ Important**: This API is intended for automated cron job execution only. It should not be called manually or by client applications as it performs bulk database operations that can take significant time.

## Endpoint Details
- **Method**: `PATCH`
- **Path**: `/v1/national-holli-days/meta-data`
- **Version**: v1
- **Content-Type**: `application/json`

## Authentication & Authorization
- **Authentication**: Bearer Token (JWT)
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `InternalAuthGuard` - Internal service authentication
- **Required Scopes**: Internal service access only

## Request Specification

### Headers
```http
Authorization: Bearer <internal_jwt_token>
Content-Type: application/json
```

### Request Body
None - This endpoint automatically fetches the latest data from Google Calendar APIs.

### Query Parameters
None

### Path Parameters
None

## Response Specification

### Success Response (201 Created)
```json
{
  "nationalHolliDays": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "holyDayUTC0": "2024-01-01T00:00:00.000Z",
      "nationalCode": "ko-KR",
      "name": "신정",
      "holyDayLocalUTC0": "2024-01-01T00:00:00.000Z",
      "timeZoneLocale": "Asia/Seoul",
      "nationalName": "South Korea",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "deletedAt": null
    },
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174001",
      "holyDayUTC0": "2024-02-10T00:00:00.000Z",
      "nationalCode": "ko-KR",
      "name": "설날",
      "holyDayLocalUTC0": "2024-02-10T00:00:00.000Z",
      "timeZoneLocale": "Asia/Seoul",
      "nationalName": "South Korea",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "deletedAt": null
    }
  ]
}
```

### Response Schema

#### Root Response Object
| Field | Type | Description |
|-------|------|-------------|
| `nationalHolliDays` | `NationalHolliDayBaseResponse[]` | Array of upserted national holiday records |

#### NationalHolliDayBaseResponse Object
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | `string` | Yes | Unique identifier for the holiday record |
| `holyDayUTC0` | `string` (DateTime) | Yes | Holiday date start time in UTC-0 (part of composite primary key) |
| `nationalCode` | `string` | Yes | ISO language-country code (part of composite primary key) |
| `name` | `string` | Yes | Holiday name (part of composite primary key) |
| `holyDayLocalUTC0` | `string` (DateTime) | Yes | Holiday date in country's local timezone converted to UTC-0 |
| `timeZoneLocale` | `TIME_ZONE` | Yes | IANA timezone identifier |
| `nationalName` | `string` | Yes | Country display name |
| `createdAt` | `string` (DateTime) | Yes | Record creation timestamp |
| `updatedAt` | `string` (DateTime) | Yes | Record last update timestamp |
| `deletedAt` | `string` (DateTime) | No | Soft deletion timestamp (null if active) |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/meta-data"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/meta-data"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - Insufficient permissions",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/meta-data"
}
```

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request timeout",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/meta-data"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict during upsert operation",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/meta-data"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many requests",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/meta-data"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error during database operation",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/meta-data"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/meta-data"
}
```

## Technical Implementation

### Data Flow
1. **Fetch**: Retrieves latest holiday data from Google Calendar API
2. **Transform**: Converts Google Calendar events to `CreateNationalHolidayDto` objects
3. **Upsert**: Uses TypeORM to save records (creates new or updates existing)
4. **Batch Processing**: Processes records in batches of 50 for performance

### External Dependencies
- **Google Calendar API v3**: Source of holiday data
- **Google Web API Key**: Required for API authentication

### Database Operations
- **Entity**: `NationalHoliday`
- **Repository**: TypeORM repository with upsert capability
- **Transaction**: Wrapped in database transaction for consistency
- **Composite Primary Key**: `(holyDayUTC0, nationalCode, name)`

### Service Integration
- **Controller**: `NationalHolidaysController.upsertMetaData()`
- **Service**: `NationalHolidaysService.fetchGoogleCalendarHolliDaysMetaData()` + `NationalHolidaysService.upsertNationalHolliDayEntities()`
- **Transaction Helper**: `executeQueryWithTransaction()` for reliable operations

## Business Logic

### Upsert Strategy
- **Primary Key**: Composite key ensures uniqueness per holiday-country-name combination
- **Update Logic**: If record exists with same key, updates timestamps and other fields
- **Insert Logic**: If record doesn't exist, creates new record with generated UUID
- **Soft Deletion**: Existing records are not deleted, maintaining historical data

### Data Processing Workflow
1. **Parallel Calendar Fetch**: Multiple country calendars fetched simultaneously
2. **Data Transformation**: Google Calendar events converted to standardized format
3. **Batch Creation**: Entity objects created in memory
4. **Batch Persistence**: Records saved in batches of 50 to optimize database performance

### Timezone Handling
- **UTC Normalization**: All dates stored with UTC-0 reference
- **Local Timezone Calculation**: Accounts for country-specific timezone offsets
- **Daylight Saving**: Handles timezone transitions automatically via moment.js

## Performance Considerations

### Database Optimization
- **Batch Processing**: 50 records per batch to balance memory and performance
- **Transaction Management**: Single transaction for all operations ensures consistency
- **Index Usage**: Composite primary key provides efficient upsert operations

### External API Management
- **Parallel Requests**: Multiple calendar sources fetched concurrently
- **Rate Limiting**: Subject to Google Calendar API quotas
- **Error Handling**: Serialized error handling for transaction rollback

### Memory Management
- **Batch Splitting**: Large datasets split into manageable chunks
- **Entity Creation**: Uses TypeORM entity creation for optimal memory usage

## Automation & Scheduling

### Cron Job Integration
- **Frequency**: Typically scheduled daily or weekly
- **Execution Time**: Run during low-traffic periods
- **Error Monitoring**: Failed executions should be monitored and alerted

### Data Freshness
- **Source**: Real-time data from Google Calendar API
- **Synchronization**: Ensures application database matches Google Calendar sources
- **Historical Data**: Previous years' data maintained for reference

## Usage Patterns

### Automated Execution
```bash
# Typical cron job entry
0 2 * * 0 curl -X PATCH "https://api.example.com/v1/national-holli-days/meta-data" \
  -H "Authorization: Bearer $INTERNAL_TOKEN"
```

### Manual Execution (Emergency)
```bash
curl -X PATCH "https://api.example.com/v1/national-holli-days/meta-data" \
  -H "Authorization: Bearer <internal_jwt_token>" \
  -H "Content-Type: application/json"
```

### JavaScript/TypeScript Example
```typescript
const response = await fetch('/v1/national-holli-days/meta-data', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${internalToken}`,
    'Content-Type': 'application/json'
  }
});

const data = await response.json();
console.log(`Synced ${data.nationalHolliDays.length} holiday records`);
```

## Error Handling

### Transaction Rollback
- **Failure Scenarios**: Google API failures, database connectivity issues, data validation errors
- **Rollback Strategy**: All database changes reverted on any error
- **Error Logging**: Detailed error information captured for debugging

### Recovery Procedures
- **Retry Logic**: Failed operations can be retried after addressing root cause
- **Data Integrity**: Composite primary key prevents duplicate records
- **Monitoring**: Failed synchronizations should trigger alerts

## Security Considerations

### Access Control
- **Internal Only**: Restricted to internal service authentication
- **No Public Access**: Not exposed to client applications or external systems
- **Audit Trail**: All operations logged with timestamps and authentication context

### Data Validation
- **Input Validation**: Google Calendar data validated before persistence
- **Schema Enforcement**: TypeORM entity validation ensures data integrity
- **Timezone Validation**: TIME_ZONE enum ensures valid timezone values

## Related Endpoints
- `GET /v1/national-holli-days/meta-data` - Fetches live data without persistence
- `GET /v1/national-holli-days/list/:nationalCode` - Retrieves persisted holiday data

## Monitoring & Maintenance

### Key Metrics
- **Execution Time**: Monitor for performance degradation
- **Record Count**: Track number of holidays processed
- **Error Rate**: Monitor failed synchronizations
- **Google API Quota**: Track external API usage

### Maintenance Tasks
- **Calendar Source Updates**: Update Google Calendar IDs when changed
- **Timezone Updates**: Maintain timezone mapping accuracy
- **Performance Tuning**: Adjust batch sizes based on performance metrics

## Changelog
- **v1.0**: Initial implementation with Google Calendar synchronization
- **v1.1**: Added batch processing for improved performance
- **v1.2**: Enhanced error handling and transaction management