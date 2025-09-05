# GET /v1/national-holli-days/meta-data

## Overview
Retrieves Google Calendar metadata for all supported countries' holiday calendars. This API fetches holiday data directly from predefined Google Calendar sources and is intended for internal use and debugging purposes.

**⚠️ Important**: This is a temporary API intended for internal system debugging and cron job verification only. It should not be called by client applications or external systems.

## Endpoint Details
- **Method**: `GET`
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
None - This is a GET request with no body parameters.

### Query Parameters
None

### Path Parameters
None

## Response Specification

### Success Response (200 OK)
```json
{
  "nationalHolliDaysWithMetaData": [
    {
      "metaData": {
        "nationalName": "South Korea",
        "calendarId": "ko.south_korea#holiday@group.v.calendar.google.com",
        "nationalCode": "ko-KR",
        "timeZone": "Asia/Seoul"
      },
      "holidays": [
        {
          "name": "신정",
          "nationalName": "South Korea",
          "nationalCode": "ko-KR",
          "timeZoneLocale": "Asia/Seoul",
          "holyDayUTC0": "2024-01-01T00:00:00.000Z",
          "holyDayLocalUTC0": "2024-01-01T00:00:00.000Z"
        },
        {
          "name": "설날",
          "nationalName": "South Korea", 
          "nationalCode": "ko-KR",
          "timeZoneLocale": "Asia/Seoul",
          "holyDayUTC0": "2024-02-10T00:00:00.000Z",
          "holyDayLocalUTC0": "2024-02-10T00:00:00.000Z"
        }
      ]
    }
  ]
}
```

### Response Schema

#### Root Response Object
| Field | Type | Description |
|-------|------|-------------|
| `nationalHolliDaysWithMetaData` | `FetchGoogleCalendarHolliDaysMetaDataResponse[]` | Array of country metadata with their corresponding holidays |

#### FetchGoogleCalendarHolliDaysMetaDataResponse Object
| Field | Type | Description |
|-------|------|-------------|
| `metaData` | `GoogleHolliDayMetaDataTypeResponse` | Calendar metadata for the country |
| `holidays` | `FetchGoogleCalendarHolliDaysMetaDataItemResponse[]` | Array of holidays for this country |

#### GoogleHolliDayMetaDataTypeResponse Object
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `nationalName` | `string` | Yes | Display name of the country |
| `calendarId` | `string` | Yes | Google Calendar ID for this country's holiday calendar |
| `nationalCode` | `string` | No | ISO language-country code (e.g., "ko-KR") |
| `timeZone` | `TIME_ZONE` | No | IANA timezone identifier for the country |

#### FetchGoogleCalendarHolliDaysMetaDataItemResponse Object
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | `string` | Yes | Holiday name (Korean for Korean holidays, English for others) |
| `nationalName` | `string` | Yes | Country name |
| `nationalCode` | `string` | Yes | ISO language-country code |
| `timeZoneLocale` | `TIME_ZONE` | Yes | IANA timezone identifier |
| `holyDayUTC0` | `string` (DateTime) | Yes | Holiday date start time in UTC-0 |
| `holyDayLocalUTC0` | `string` (DateTime) | Yes | Holiday date in country's local timezone converted to UTC-0 |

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
  "message": "Conflict",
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
  "message": "Internal server error",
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

### External Dependencies
- **Google Calendar API v3**: Used to fetch holiday data from predefined Google Calendar sources
- **Google Web API Key**: Required for authentication with Google Calendar API

### Service Integration
- **Controller**: `NationalHolidaysController.getMetaData()`
- **Service**: `NationalHolidaysService.fetchGoogleCalendarHolliDaysMetaData()`
- **Google Calendar Integration**: Direct API calls to `calendar.events.list()` for each country

### Data Processing
1. **Calendar Sources**: Retrieves data from predefined Google Calendar IDs for supported countries
2. **Time Range**: Fetches holidays from start of current year to end of current year
3. **Timezone Handling**: Processes both UTC and local timezone data for each holiday
4. **Data Transformation**: Converts Google Calendar events to standardized holiday objects

### Supported Countries
The API returns holidays for all countries configured in the system's Google Calendar metadata list. Each country has:
- Predefined Google Calendar ID
- National name and code
- Timezone configuration

## Business Logic

### Holiday Data Collection
- Fetches current year's holidays from Google Calendar API
- Processes multiple country calendars in parallel
- Handles timezone conversions for accurate local holiday dates
- Maintains both UTC and local timezone representations

### API Usage Patterns
- **Internal Debugging**: Used to verify Google Calendar integration
- **Cron Job Validation**: Helps validate data before database synchronization
- **System Health Checks**: Confirms external API connectivity

### Performance Considerations
- **Parallel Processing**: Multiple country calendars fetched simultaneously
- **API Rate Limits**: Subject to Google Calendar API quotas
- **Response Size**: Can be large when multiple countries have many holidays

## Usage Notes

### Restrictions
- This API is marked as temporary and should not be used in production workflows
- Access restricted to internal services only
- Not intended for client application consumption

### Data Freshness
- Returns real-time data from Google Calendar API
- No caching applied at this endpoint level
- Data accuracy depends on Google Calendar source maintenance

### Timezone Handling
- `holyDayUTC0`: Holiday date normalized to UTC-0 without timezone consideration
- `holyDayLocalUTC0`: Holiday date calculated with country's timezone, then converted to UTC-0
- Both timestamps represent the start of the holiday day

## Related Endpoints
- `PATCH /v1/national-holli-days/meta-data` - Synchronizes this data to database
- `GET /v1/national-holli-days/list/:nationalCode` - Retrieves stored holiday data for specific country

## Example Usage

### cURL Request
```bash
curl -X GET "https://api.example.com/v1/national-holli-days/meta-data" \
  -H "Authorization: Bearer <internal_jwt_token>" \
  -H "Content-Type: application/json"
```

### JavaScript/TypeScript Example
```typescript
const response = await fetch('/v1/national-holli-days/meta-data', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${internalToken}`,
    'Content-Type': 'application/json'
  }
});

const data = await response.json();
console.log('Holiday metadata:', data.nationalHolliDaysWithMetaData);
```

## Changelog
- **v1.0**: Initial implementation with Google Calendar integration