# GET /v1/national-holli-days/list/:nationalCode

## Overview
Retrieves stored national holiday data for a specific country from the database. This API is the primary endpoint for accessing holiday information in client applications and system integrations, providing fast access to pre-synchronized holiday data.

**✅ Production Ready**: This is the recommended API for all holiday data retrieval needs in applications, mobile apps, and other system integrations.

## Endpoint Details
- **Method**: `GET`
- **Path**: `/v1/national-holli-days/list/{nationalCode}`
- **Version**: v1
- **Content-Type**: `application/json`

## Authentication & Authorization
- **Authentication**: Bearer Token (JWT)
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `InternalAuthGuard` - Internal service authentication
- **Required Scopes**: Internal service access

## Request Specification

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Path Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `nationalCode` | `MobilePhoneLocale` | Yes | ISO language-country code following mobile phone locale format | `ko-KR`, `en-US`, `ja-JP` |

**Validation**: Must be a valid mobile phone locale code as defined by ValidatorJS.MobilePhoneLocale.

### Query Parameters
| Parameter | Type | Required | Description | Default | Example |
|-----------|------|----------|-------------|---------|---------|
| `startOfYearDate` | `string` (ISO Date) | No | Starting year for holiday search. If not provided, uses current year | Current year | `2024-01-01`, `2023-01-01` |

**Date Format**: ISO 8601 date string (YYYY-MM-DD)

### Request Body
None - This is a GET request with no body parameters.

## Response Specification

### Success Response (200 OK)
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
    },
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174002",
      "holyDayUTC0": "2024-03-01T00:00:00.000Z",
      "nationalCode": "ko-KR",
      "name": "삼일절",
      "holyDayLocalUTC0": "2024-03-01T00:00:00.000Z",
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
| `nationalHolliDays` | `NationalHolliDayBaseResponse[]` | Array of national holiday records for the specified country |

#### NationalHolliDayBaseResponse Object
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | `string` | Yes | Unique identifier for the holiday record |
| `holyDayUTC0` | `string` (DateTime) | Yes | Holiday date start time in UTC-0 |
| `nationalCode` | `string` | Yes | ISO language-country code |
| `name` | `string` | Yes | Holiday name in local language |
| `holyDayLocalUTC0` | `string` (DateTime) | Yes | Holiday date in country's local timezone converted to UTC-0 |
| `timeZoneLocale` | `TIME_ZONE` | Yes | IANA timezone identifier for the country |
| `nationalName` | `string` | Yes | Country display name |
| `createdAt` | `string` (DateTime) | Yes | Record creation timestamp |
| `updatedAt` | `string` (DateTime) | Yes | Record last update timestamp |
| `deletedAt` | `string` (DateTime) | No | Soft deletion timestamp (null if active) |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid national code format",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/list/invalid-code"
}
```

**Common Causes**:
- Invalid `nationalCode` format
- Invalid `startOfYearDate` format
- Malformed request parameters

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/list/ko-KR"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - Insufficient permissions",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/list/ko-KR"
}
```

#### 404 Not Found (Empty Results)
```json
{
  "nationalHolliDays": []
}
```

**Note**: This endpoint returns an empty array rather than a 404 error when no holidays are found for the specified country/year combination.

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request timeout",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/list/ko-KR"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/list/ko-KR"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many requests",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/list/ko-KR"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/list/ko-KR"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/national-holli-days/list/ko-KR"
}
```

## Technical Implementation

### Database Query
- **Entity**: `NationalHoliday`
- **Query Strategy**: Optimized selection with predefined field list
- **Filtering**: By `nationalCode` and `holyDayUTC0` (greater than or equal to year start)
- **Soft Deletes**: Excludes soft-deleted records (`withDeleted: false`)

### Service Integration
- **Controller**: `NationalHolidaysController.getNationalHolliDays()`
- **Service**: `NationalHolidaysService.getPublicHolidaysByYearAndCountry()`
- **Transaction**: Wrapped in database transaction for consistency

### Date Processing
- **Year Calculation**: Uses moment.js with UTC timezone handling
- **Default Year**: Current year if `startOfYearDate` not provided
- **Start of Year**: Automatically calculates January 1st of the specified year
- **Timezone**: Processed in UTC for consistent filtering

## Supported Countries

### Country Code Examples
| Country | National Code | Timezone | Example Holidays |
|---------|---------------|----------|------------------|
| South Korea | `ko-KR` | Asia/Seoul | 신정, 설날, 삼일절, 어린이날 |
| United States | `en-US` | America/New_York | New Year's Day, Independence Day |
| Japan | `ja-JP` | Asia/Tokyo | 元日, 成人の日, 建国記念の日 |
| United Kingdom | `en-GB` | Europe/London | New Year's Day, Easter Monday |

### Holiday Name Languages
- **Korean Holidays**: Displayed in Korean (한국어)
- **International Holidays**: Displayed in English or local language
- **Source**: Based on Google Calendar predefined holiday calendars

## Business Use Cases

### Attendance Management
- **Work Day Calculation**: Determine business days excluding holidays
- **Overtime Calculation**: Factor holidays into attendance calculations
- **Schedule Planning**: Avoid scheduling work on national holidays

### Construction Scheduling
- **Project Planning**: Account for holiday delays in construction timelines
- **Resource Allocation**: Plan worker availability around holidays
- **Safety Compliance**: Ensure proper coverage during holiday periods

### Payroll Processing
- **Holiday Pay**: Calculate holiday premiums and time-off
- **Attendance Validation**: Verify attendance records against holiday dates
- **Compliance**: Ensure labor law compliance for holiday work

## Performance Characteristics

### Database Performance
- **Index Usage**: Utilizes composite primary key for efficient filtering
- **Query Optimization**: Predefined field selection reduces data transfer
- **Response Time**: Sub-second response for typical country/year combinations

### Caching Considerations
- **Data Stability**: Holiday data changes infrequently
- **Cache Strategy**: Suitable for application-level caching
- **Cache Key**: `nationalCode:year` provides effective cache segmentation

### Scalability
- **Read-Heavy**: Optimized for frequent read operations
- **Concurrent Access**: Supports high concurrent request volume
- **Data Size**: Typical country has 10-20 holidays per year

## Usage Examples

### Basic Country Holiday Retrieval
```bash
curl -X GET "https://api.example.com/v1/national-holli-days/list/ko-KR" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Specific Year Holiday Retrieval
```bash
curl -X GET "https://api.example.com/v1/national-holli-days/list/ko-KR?startOfYearDate=2023-01-01" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### JavaScript/TypeScript Examples

#### React Hook for Holiday Data
```typescript
import { useState, useEffect } from 'react';

interface Holiday {
  uuid: string;
  name: string;
  holyDayUTC0: string;
  nationalCode: string;
  timeZoneLocale: string;
}

function useHolidays(nationalCode: string, year?: string) {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        setLoading(true);
        const params = year ? `?startOfYearDate=${year}-01-01` : '';
        const response = await fetch(`/v1/national-holli-days/list/${nationalCode}${params}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        const data = await response.json();
        setHolidays(data.nationalHolliDays);
      } catch (err) {
        setError('Failed to fetch holidays');
      } finally {
        setLoading(false);
      }
    };

    fetchHolidays();
  }, [nationalCode, year]);

  return { holidays, loading, error };
}
```

#### Attendance Calculation Utility
```typescript
import moment from 'moment-timezone';

interface Holiday {
  holyDayUTC0: string;
  nationalCode: string;
}

class AttendanceCalculator {
  private holidays: Set<string>;

  constructor(holidays: Holiday[]) {
    this.holidays = new Set(
      holidays.map(h => moment(h.holyDayUTC0).format('YYYY-MM-DD'))
    );
  }

  isWorkDay(date: Date): boolean {
    const dateStr = moment(date).format('YYYY-MM-DD');
    const dayOfWeek = moment(date).day();
    
    // Check if it's weekend (Saturday = 6, Sunday = 0)
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return false;
    }
    
    // Check if it's a holiday
    return !this.holidays.has(dateStr);
  }

  getWorkDaysBetween(startDate: Date, endDate: Date): number {
    let workDays = 0;
    const current = moment(startDate);
    const end = moment(endDate);

    while (current.isSameOrBefore(end)) {
      if (this.isWorkDay(current.toDate())) {
        workDays++;
      }
      current.add(1, 'day');
    }

    return workDays;
  }
}

// Usage
const holidays = await fetchHolidays('ko-KR');
const calculator = new AttendanceCalculator(holidays.nationalHolliDays);
const workDays = calculator.getWorkDaysBetween(
  new Date('2024-01-01'),
  new Date('2024-01-31')
);
```

#### Calendar Integration
```typescript
interface CalendarEvent {
  date: string;
  title: string;
  type: 'holiday' | 'work' | 'weekend';
}

async function generateCalendarEvents(
  nationalCode: string,
  year: string
): Promise<CalendarEvent[]> {
  const response = await fetch(
    `/v1/national-holli-days/list/${nationalCode}?startOfYearDate=${year}-01-01`,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );

  const data = await response.json();
  
  return data.nationalHolliDays.map(holiday => ({
    date: holiday.holyDayUTC0,
    title: holiday.name,
    type: 'holiday' as const
  }));
}
```

## Data Freshness & Synchronization

### Update Frequency
- **Source**: Database records synchronized from Google Calendar
- **Sync Schedule**: Typically updated weekly via automated cron jobs
- **Data Lag**: Usually within 24-48 hours of Google Calendar updates

### Cache Strategy
```typescript
// Example cache implementation
class HolidayCache {
  private cache = new Map<string, { data: Holiday[], expiry: number }>();
  private readonly CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

  async getHolidays(nationalCode: string, year: string): Promise<Holiday[]> {
    const key = `${nationalCode}:${year}`;
    const cached = this.cache.get(key);

    if (cached && Date.now() < cached.expiry) {
      return cached.data;
    }

    const data = await this.fetchFromAPI(nationalCode, year);
    this.cache.set(key, {
      data,
      expiry: Date.now() + this.CACHE_TTL
    });

    return data;
  }
}
```

## Error Handling & Recovery

### Graceful Degradation
```typescript
async function getHolidaysWithFallback(
  nationalCode: string,
  year?: string
): Promise<Holiday[]> {
  try {
    const response = await fetch(
      `/v1/national-holli-days/list/${nationalCode}${year ? `?startOfYearDate=${year}-01-01` : ''}`,
      { timeout: 5000 }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.nationalHolliDays;
  } catch (error) {
    console.warn('Failed to fetch holidays, using fallback', error);
    return getFallbackHolidays(nationalCode, year);
  }
}

function getFallbackHolidays(nationalCode: string, year?: string): Holiday[] {
  // Return commonly known holidays as fallback
  const currentYear = year || new Date().getFullYear().toString();
  
  if (nationalCode === 'ko-KR') {
    return [
      {
        uuid: 'fallback-1',
        name: '신정',
        holyDayUTC0: `${currentYear}-01-01T00:00:00.000Z`,
        nationalCode: 'ko-KR',
        timeZoneLocale: 'Asia/Seoul',
        nationalName: 'South Korea',
        // ... other fields
      }
    ];
  }
  
  return [];
}
```

## Related Endpoints
- `PATCH /v1/national-holli-days/meta-data` - Synchronizes holiday data from Google Calendar
- `GET /v1/national-holli-days/meta-data` - Fetches live data from Google Calendar (debugging)

## Integration Guidelines

### Mobile Application Integration
- **Offline Support**: Cache holiday data locally for offline access
- **Sync Strategy**: Update holiday data on app startup or weekly
- **User Experience**: Preload holidays for current and next year

### Web Application Integration
- **State Management**: Store holidays in application state (Redux, Vuex, etc.)
- **Component Integration**: Use holidays in calendar components and date pickers
- **Performance**: Implement client-side caching for better performance

### Microservice Integration
- **Service Communication**: Use this endpoint for inter-service holiday validation
- **Caching Layer**: Implement service-level caching to reduce API calls
- **Error Handling**: Implement circuit breaker patterns for resilience

## Monitoring & Analytics

### Key Metrics
- **Response Time**: Monitor API latency for performance insights
- **Request Volume**: Track usage patterns by country and time
- **Error Rate**: Monitor failed requests for system health
- **Cache Hit Rate**: Track effectiveness of caching strategies

### Logging
```typescript
// Example structured logging
logger.info('Holiday data requested', {
  nationalCode,
  year: startOfYearDate,
  userId,
  timestamp: new Date().toISOString(),
  resultCount: holidays.length
});
```

## Changelog
- **v1.0**: Initial implementation with database query optimization
- **v1.1**: Added year parameter support for flexible date ranges
- **v1.2**: Enhanced error handling and response formatting
- **v1.3**: Improved query performance with selective field loading