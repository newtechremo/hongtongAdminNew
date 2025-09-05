# National Holidays - Google Calendar Metadata Retrieval API

## Overview

**Endpoint:** `GET /v1/national-holli-days/meta-data`  
**Controller:** `NationalHolidaysController.getMetaData`  
**Purpose:** Retrieve Google Calendar metadata for national holidays across countries supporting international construction project scheduling

## Business Context

This API serves critical infrastructure for international construction project management by providing access to Google Calendar metadata containing national holiday information across multiple countries. This enables the platform to:

- **International Workforce Scheduling**: Support proper scheduling of 625,000+ construction workers across different countries and cultural contexts
- **Cultural Compliance**: Ensure construction activities respect national holidays and cultural observances in each operational region
- **Project Timeline Management**: Enable accurate project planning that accounts for country-specific non-working days
- **Cross-Border Operations**: Facilitate seamless scheduling for multinational construction projects

## Authentication & Authorization

### Internal System Access
- **Guard:** `InternalAuthGuard` + `HealthStatusCheckGuard`
- **Authentication Type:** Internal system authentication
- **Access Level:** System-level access only (not for external API consumers)
- **Authorization Header:** `Bearer {GUARD_IGNORE_KEY}`

### Security Implementation
- Uses internal authentication key (`GUARD_IGNORE_KEY`) for system-to-system communication
- Protected against external access to prevent unauthorized Google Calendar API usage
- Health status check ensures system stability before processing requests

## Request Specification

### HTTP Method & Path
```
GET /v1/national-holli-days/meta-data
```

### Headers
```
Authorization: Bearer {GUARD_IGNORE_KEY}
Content-Type: application/json
```

### Query Parameters
None required.

### Request Body
Not applicable for GET request.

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
          "holyDayLocalUTC0": "2023-12-31T15:00:00.000Z"
        },
        {
          "name": "설날",
          "nationalName": "South Korea",
          "nationalCode": "ko-KR", 
          "timeZoneLocale": "Asia/Seoul",
          "holyDayUTC0": "2024-02-10T00:00:00.000Z",
          "holyDayLocalUTC0": "2024-02-09T15:00:00.000Z"
        }
      ]
    }
  ]
}
```

### Response Schema

#### Root Response Object
| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `nationalHolliDaysWithMetaData` | `Array<FetchGoogleCalendarHolliDaysMetaDataResponse>` | Complete metadata and holiday data from Google Calendar | Yes |

#### FetchGoogleCalendarHolliDaysMetaDataResponse
| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `metaData` | `GoogleHolliDayMetaDataTypeResponse` | Calendar metadata for the country | Yes |
| `holidays` | `Array<FetchGoogleCalendarHolliDaysMetaDataItemResponse>` | Array of holidays for this country | Yes |

#### GoogleHolliDayMetaDataTypeResponse
| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `nationalName` | `string` | Full country name (e.g., "South Korea") | Yes |
| `calendarId` | `string` | Google Calendar ID for the country's holiday calendar | Yes |
| `nationalCode` | `string` | ISO language-country code (e.g., "ko-KR") | No |
| `timeZone` | `TIME_ZONE` | IANA timezone identifier (e.g., "Asia/Seoul") | No |

#### FetchGoogleCalendarHolliDaysMetaDataItemResponse  
| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `name` | `string` | Holiday name (localized when available, otherwise English) | Yes |
| `nationalName` | `string` | Country name for this holiday | Yes |
| `nationalCode` | `ValidatorJS.MobilePhoneLocale` | ISO language-country code | Yes |
| `timeZoneLocale` | `TIME_ZONE` | IANA timezone identifier for this holiday | Yes |
| `holyDayUTC0` | `Date` | Holiday date in UTC (start of day) | Yes |
| `holyDayLocalUTC0` | `Date` | Holiday date in local timezone converted to UTC | Yes |

## Technical Implementation

### Google Calendar Integration
- **API:** Google Calendar API v3
- **Authentication:** Google Web API Key (`GOOGLE_WEB_API_KEY`)
- **Calendar Sources:** Pre-configured Google holiday calendars for supported countries
- **Query Parameters:**
  - `orderBy: 'startTime'` - Chronological ordering
  - `singleEvents: true` - Expand recurring events
  - `timeMin`: Start of current year (UTC)
  - `timeMax`: End of current year (UTC)

### Data Processing Pipeline
1. **Calendar Metadata Loading**: Retrieves pre-configured calendar IDs and country metadata
2. **Parallel API Calls**: Executes concurrent requests to Google Calendar API for all supported countries
3. **Timezone Processing**: Converts holiday dates using `moment-timezone` for accurate timezone handling
4. **Data Transformation**: Maps Google Calendar events to internal holiday data structure

### Timezone Handling
- **UTC Conversion**: All dates stored in UTC for consistency
- **Local Timezone Preservation**: Maintains original timezone information for accurate local date calculation
- **Timezone Library**: Uses `moment-timezone` for reliable timezone operations across international locations

### Supported Countries
The system supports multiple countries through pre-configured Google Calendar IDs:
- South Korea (`ko-KR`, `Asia/Seoul`)
- Japan (`ja-JP`, `Asia/Tokyo`)  
- Singapore (`en-SG`, `Asia/Singapore`)
- And others based on configuration

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "error": "Request validation failed"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401, 
  "message": "Unauthorized",
  "error": "Invalid authorization token"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden", 
  "error": "Insufficient permissions for system access"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Google Calendar API request timeout"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests",
  "error": "Rate limit exceeded for Google Calendar API"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error", 
  "error": "Google Calendar API integration error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service Unavailable",
  "error": "Google Calendar API temporarily unavailable"
}
```

## Usage Examples

### System Integration Call
```bash
curl -X GET \
  'https://api.hongtong.app/v1/national-holli-days/meta-data' \
  -H 'Authorization: Bearer {INTERNAL_SYSTEM_KEY}' \
  -H 'Content-Type: application/json'
```

### Response Processing Example
```typescript
// Process the response for construction project scheduling
const processHolidayMetadata = (response: GetMetaDataResponse) => {
  response.nationalHolliDaysWithMetaData.forEach(countryData => {
    const { metaData, holidays } = countryData;
    
    console.log(`Processing holidays for ${metaData.nationalName}`);
    console.log(`Timezone: ${metaData.timeZone}`);
    console.log(`Total holidays: ${holidays.length}`);
    
    // Schedule construction activities avoiding holiday dates
    holidays.forEach(holiday => {
      scheduleAroundHoliday(holiday.holyDayLocalUTC0, metaData.timeZone);
    });
  });
};
```

## Integration Patterns

### Scheduled Data Synchronization
This API is typically used in conjunction with the upsert metadata API for automated data synchronization:

1. **Cron Job Integration**: Scheduled calls to fetch fresh Google Calendar data
2. **Data Validation**: Compare fetched data with stored database records
3. **Update Trigger**: Initiate database upsert operations when new holidays are detected

### Construction Project Integration
```typescript
// Example: Check if date conflicts with any national holidays
const checkDateAvailability = async (projectDate: Date, countryCode: string) => {
  const metadata = await fetchHolidayMetadata();
  const countryHolidays = metadata.nationalHolliDaysWithMetaData
    .find(country => country.metaData.nationalCode === countryCode);
    
  return !countryHolidays?.holidays.some(holiday => 
    isSameDay(holiday.holyDayLocalUTC0, projectDate)
  );
};
```

## Operational Considerations

### Performance Characteristics
- **Response Time**: Typically 2-5 seconds (dependent on Google Calendar API)
- **Data Volume**: 50-200 holidays per country per year
- **Concurrency**: Parallel processing of multiple country calendars
- **Caching**: No built-in caching (fresh data on each request)

### Rate Limiting & Quotas
- **Google Calendar API Limits**: Subject to Google's API quotas and rate limits
- **Internal Rate Limiting**: Protected by application-level throttling mechanisms
- **System Health Checks**: Automatic failure detection and circuit breaking

### Monitoring & Alerting
- **API Availability**: Monitor Google Calendar API connectivity
- **Data Freshness**: Track when calendar data was last successfully retrieved  
- **Error Rates**: Alert on authentication failures or API quota exhaustion
- **Response Times**: Monitor performance degradation

## Related APIs

- **[PATCH /v1/national-holli-days/meta-data](./PATCH-national-holidays-metadata-upsert.md)**: Upsert holiday data to database
- **[GET /v1/national-holli-days/list/{nationalCode}](./GET-national-holidays-by-country.md)**: Retrieve stored holidays by country

## Data Governance

### Data Accuracy
- **Source Authority**: Google Calendar API as authoritative source for holiday dates
- **Localization**: Holiday names provided in local language when available
- **Timezone Precision**: Accurate timezone handling critical for international operations

### Data Privacy
- **External API**: Data sourced from public Google Calendar holiday calendars
- **No Personal Information**: Contains only public holiday information
- **System-Only Access**: Internal authentication prevents unauthorized external access

This API forms the foundation of the international calendar system, enabling accurate workforce scheduling and project planning across the platform's global construction operations.