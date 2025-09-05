# National Holidays - Country-Specific Holiday Retrieval API

## Overview

**Endpoint:** `GET /v1/national-holli-days/list/{nationalCode}`  
**Controller:** `NationalHolidaysController.getNationalHolliDays`  
**Purpose:** Retrieve stored national holidays for a specific country by year for construction workforce scheduling and project planning

## Business Context

This API is the primary interface for accessing stored national holiday information for construction project planning and workforce scheduling. It provides critical functionality for international construction operations:

- **Project Timeline Planning**: Enable construction project managers to identify non-working days in specific countries
- **Workforce Scheduling**: Support scheduling of 625,000+ construction workers while respecting cultural observances
- **Resource Allocation**: Optimize resource planning around country-specific holidays
- **Cross-Border Coordination**: Facilitate coordination of international construction projects across multiple jurisdictions
- **Compliance Management**: Ensure construction activities comply with local labor regulations regarding national holidays
- **Mobile Application Integration**: Provide holiday data for mobile apps used by construction workers and site managers

## Authentication & Authorization

### Internal System Access
- **Guard:** `InternalAuthGuard` + `HealthStatusCheckGuard`
- **Authentication Type:** Internal system authentication
- **Access Level:** System-level access (internal services, mobile apps, scheduling systems)
- **Authorization Header:** `Bearer {GUARD_IGNORE_KEY}`

### Security Implementation
- Uses internal authentication key (`GUARD_IGNORE_KEY`) for system-to-system communication
- Protected against unauthorized external access while allowing internal system integration
- Health status verification ensures system stability before database queries
- Transaction-based read operations for data consistency

## Request Specification

### HTTP Method & Path
```
GET /v1/national-holli-days/list/{nationalCode}
```

### Path Parameters

| Parameter | Type | Description | Required | Example | Validation |
|-----------|------|-------------|----------|---------|------------|
| `nationalCode` | `ValidatorJS.MobilePhoneLocale` | ISO language-country code | Yes | `ko-KR` | Must match ISO 639-1 language + ISO 3166-1 country format |

#### Supported National Codes
- `ko-KR` - South Korea
- `ja-JP` - Japan  
- `en-SG` - Singapore
- `en-US` - United States
- `en-GB` - United Kingdom
- And others based on system configuration

### Query Parameters

| Parameter | Type | Description | Required | Default | Example |
|-----------|------|-------------|----------|---------|---------|
| `startOfYearDate` | `string` | Start date for year filtering (ISO date string) | No | Current year start | `2024-01-01` |

### Headers
```
Authorization: Bearer {GUARD_IGNORE_KEY}
Content-Type: application/json
```

### Request Examples

#### Get Current Year Holidays for South Korea
```
GET /v1/national-holli-days/list/ko-KR
```

#### Get Specific Year Holidays for Japan
```  
GET /v1/national-holli-days/list/ja-JP?startOfYearDate=2024-01-01
```

## Response Specification

### Success Response (200 OK)

```json
{
  "nationalHolliDays": [
    {
      "uuid": "12345678-1234-5678-9012-123456789abc",
      "holyDayUTC0": "2024-01-01T00:00:00.000Z",
      "holyDayLocalUTC0": "2023-12-31T15:00:00.000Z",
      "name": "신정",
      "nationalCode": "ko-KR",
      "nationalName": "South Korea",
      "timeZoneLocale": "Asia/Seoul",
      "deletedAt": null
    },
    {
      "uuid": "12345678-1234-5678-9012-123456789def",
      "holyDayUTC0": "2024-02-10T00:00:00.000Z", 
      "holyDayLocalUTC0": "2024-02-09T15:00:00.000Z",
      "name": "설날",
      "nationalCode": "ko-KR",
      "nationalName": "South Korea", 
      "timeZoneLocale": "Asia/Seoul",
      "deletedAt": null
    },
    {
      "uuid": "12345678-1234-5678-9012-123456789ghi",
      "holyDayUTC0": "2024-03-01T00:00:00.000Z",
      "holyDayLocalUTC0": "2024-02-29T15:00:00.000Z", 
      "name": "삼일절",
      "nationalCode": "ko-KR",
      "nationalName": "South Korea",
      "timeZoneLocale": "Asia/Seoul",
      "deletedAt": null
    }
  ]
}
```

### Response Schema

#### Root Response Object
| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `nationalHolliDays` | `Array<NationalHoliday>` | Array of national holidays for the requested country | Yes |

#### NationalHoliday Entity
| Field | Type | Description | Required | Notes |
|-------|------|-------------|----------|-------|
| `uuid` | `string` | Unique identifier for the holiday record | Yes | UUID v4 format |
| `holyDayUTC0` | `Date` | Holiday date in UTC timezone (start of day) | Yes | ISO 8601 format |
| `holyDayLocalUTC0` | `Date` | Holiday date in local timezone converted to UTC | Yes | For accurate local date calculation |
| `name` | `string` | Holiday name (localized when available) | Yes | Korean holidays in Korean, others in English |
| `nationalCode` | `string` | ISO language-country code | Yes | Matches request parameter |
| `nationalName` | `string` | Full country name in English | Yes | |
| `timeZoneLocale` | `TIME_ZONE` | IANA timezone identifier | Yes | e.g., "Asia/Seoul", "Asia/Tokyo" |
| `deletedAt` | `Date \| null` | Soft deletion timestamp | No | Null for active records |

## Technical Implementation

### Database Query Logic

#### Year-Based Filtering
```typescript
const holyDayUTC0 = query.startOfYearDate
  ? moment
      .tz(new Date(query.startOfYearDate), 'utc')
      .startOf('year')
      .toDate()
  : moment.tz(new Date(), 'utc').startOf('year').toDate();
```

#### Database Query Structure
```typescript
const findManyOptions: FindManyOptions<NationalHoliday> = {
  select: NationalHolliDaysSelect,
  where: {
    nationalCode: paramsDto.nationalCode,
    holyDayUTC0: MoreThanOrEqual(paramsDto.holyDayUTC0),
  },
  withDeleted: false,
};
```

### Data Selection Optimization
```typescript
// Optimized field selection for performance
export const NationalHolliDaysSelect: FindOptionsSelect<NationalHoliday> = {
  uuid: true,
  holyDayUTC0: true,
  holyDayLocalUTC0: true,
  name: true,
  nationalCode: true,
  nationalName: true,
  timeZoneLocale: true,
  deletedAt: true,
};
```

### Transaction Management
- **Read Consistency**: Uses transaction context for consistent data reads
- **Connection Pooling**: Efficient database connection utilization
- **Query Optimization**: Indexed queries for fast holiday lookup by country and year

### Timezone Processing
- **UTC Storage**: All dates stored in UTC for consistency
- **Local Timezone Calculation**: Provides both UTC and local timezone versions
- **Moment-Timezone**: Reliable timezone handling for international dates

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": [
    "nationalCode must be a valid mobile phone locale"
  ]
}
```

**Common Causes:**
- Invalid `nationalCode` format (not matching ISO standards)
- Invalid `startOfYearDate` format (not ISO date string)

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
  "error": "Insufficient permissions for holiday data access"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Database query timeout"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict",
  "error": "Data consistency conflict during holiday retrieval"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests", 
  "error": "Rate limit exceeded for holiday queries"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error",
  "error": "Database query failed"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service Unavailable",
  "error": "Holiday database temporarily unavailable"
}
```

## Usage Examples

### Mobile Application Integration
```bash
# Get current year holidays for South Korean construction site
curl -X GET \
  'https://api.hongtong.app/v1/national-holli-days/list/ko-KR' \
  -H 'Authorization: Bearer {MOBILE_APP_TOKEN}' \
  -H 'Content-Type: application/json'
```

### Construction Project Planning
```bash
# Get 2024 holidays for Japanese construction project
curl -X GET \
  'https://api.hongtong.app/v1/national-holli-days/list/ja-JP?startOfYearDate=2024-01-01' \
  -H 'Authorization: Bearer {PROJECT_SYSTEM_TOKEN}' \
  -H 'Content-Type: application/json'
```

### Integration Code Examples

#### Construction Schedule Validator
```typescript
class ConstructionScheduleValidator {
  async validateProjectDates(
    countryCode: string,
    projectStartDate: Date,
    projectEndDate: Date
  ): Promise<Date[]> {
    
    const holidaysResponse = await this.holidayAPI.getHolidaysByCountry(countryCode, {
      startOfYearDate: projectStartDate.toISOString()
    });
    
    const conflictingHolidays = holidaysResponse.nationalHolliDays.filter(holiday => {
      const holidayDate = new Date(holiday.holyDayLocalUTC0);
      return holidayDate >= projectStartDate && holidayDate <= projectEndDate;
    });
    
    return conflictingHolidays.map(holiday => new Date(holiday.holyDayLocalUTC0));
  }
  
  async getWorkingDaysCount(
    countryCode: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<number> {
    const holidays = await this.validateProjectDates(countryCode, startDate, endDate);
    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const weekends = this.countWeekends(startDate, endDate);
    
    return totalDays - holidays.length - weekends;
  }
}
```

#### Mobile App Holiday Display
```typescript
// React Native holiday calendar integration
const HolidayCalendar: React.FC<{countryCode: string}> = ({ countryCode }) => {
  const [holidays, setHolidays] = useState<NationalHoliday[]>([]);
  
  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const response = await holidayService.getHolidaysByCountry(countryCode);
        setHolidays(response.nationalHolliDays);
      } catch (error) {
        console.error('Failed to fetch holidays:', error);
      }
    };
    
    fetchHolidays();
  }, [countryCode]);
  
  return (
    <Calendar
      markedDates={holidays.reduce((marked, holiday) => ({
        ...marked,
        [moment(holiday.holyDayLocalUTC0).format('YYYY-MM-DD')]: {
          marked: true,
          dotColor: 'red',
          activeOpacity: 0.5,
          customStyles: {
            container: { backgroundColor: 'lightcoral' },
            text: { color: 'white', fontWeight: 'bold' }
          }
        }
      }), {})}
    />
  );
};
```

#### Workforce Scheduling Service
```typescript
class WorkforceSchedulingService {
  async scheduleWorkers(
    siteLocation: string,
    countryCode: string,
    schedulePeriod: { start: Date, end: Date }
  ): Promise<WorkSchedule[]> {
    
    // Get holidays for the scheduling period
    const holidays = await this.getHolidaysForPeriod(countryCode, schedulePeriod);
    
    // Create base schedule excluding holidays
    const workingDays = this.generateWorkingDays(schedulePeriod, holidays);
    
    // Assign workers to available working days
    return this.assignWorkersToSchedule(workingDays, siteLocation);
  }
  
  private async getHolidaysForPeriod(
    countryCode: string, 
    period: { start: Date, end: Date }
  ): Promise<Date[]> {
    const response = await this.holidayAPI.getHolidaysByCountry(countryCode, {
      startOfYearDate: period.start.toISOString()
    });
    
    return response.nationalHolliDays
      .map(holiday => new Date(holiday.holyDayLocalUTC0))
      .filter(date => date >= period.start && date <= period.end);
  }
}
```

## Integration Patterns

### Caching Strategy
```typescript
class CachedHolidayService {
  private cache = new Map<string, { data: NationalHoliday[], expiry: Date }>();
  private readonly CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
  
  async getHolidaysByCountry(countryCode: string, year?: number): Promise<NationalHoliday[]> {
    const cacheKey = `${countryCode}-${year || new Date().getFullYear()}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && cached.expiry > new Date()) {
      return cached.data;
    }
    
    // Fetch from API
    const response = await this.holidayAPI.getHolidaysByCountry(countryCode, {
      startOfYearDate: year ? `${year}-01-01` : undefined
    });
    
    // Cache the result
    this.cache.set(cacheKey, {
      data: response.nationalHolliDays,
      expiry: new Date(Date.now() + this.CACHE_TTL)
    });
    
    return response.nationalHolliDays;
  }
}
```

### Batch Processing Pattern
```typescript
// Process holidays for multiple countries
class MultiCountryHolidayProcessor {
  async getHolidaysForMultipleCountries(
    countryCodes: string[],
    year?: number
  ): Promise<Map<string, NationalHoliday[]>> {
    
    const results = await Promise.allSettled(
      countryCodes.map(async countryCode => {
        const holidays = await this.holidayService.getHolidaysByCountry(countryCode, year);
        return { countryCode, holidays };
      })
    );
    
    const holidayMap = new Map<string, NationalHoliday[]>();
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        holidayMap.set(result.value.countryCode, result.value.holidays);
      } else {
        console.error(`Failed to fetch holidays for ${countryCodes[index]}:`, result.reason);
        holidayMap.set(countryCodes[index], []);
      }
    });
    
    return holidayMap;
  }
}
```

## Operational Considerations

### Performance Characteristics
- **Query Performance**: Optimized with database indexes on `nationalCode` and `holyDayUTC0`
- **Response Time**: Typically 50-200ms for country-specific queries  
- **Data Volume**: Usually 15-30 holidays per country per year
- **Concurrent Requests**: Supports high concurrency through connection pooling

### Database Optimization
- **Indexes**: Composite index on `(nationalCode, holyDayUTC0)` for fast lookups
- **Query Planning**: Uses `MoreThanOrEqual` for efficient year-based filtering
- **Connection Management**: Transaction-based queries with connection pooling
- **Field Selection**: Limited field selection to reduce data transfer

### Monitoring & Alerting
- **Query Performance**: Monitor response times and database query execution
- **Cache Hit Rates**: Track effectiveness of application-level caching
- **Error Rates**: Alert on authentication failures or database connectivity issues  
- **Data Freshness**: Monitor when holiday data was last synchronized

### Mobile Application Considerations
- **Network Efficiency**: Minimal payload size with optimized field selection
- **Offline Support**: Consider caching strategies for mobile applications
- **Bandwidth Optimization**: JSON response compression for mobile networks
- **Error Handling**: Graceful degradation when holiday data is unavailable

## Related APIs

- **[GET /v1/national-holli-days/meta-data](./GET-national-holidays-metadata.md)**: Google Calendar metadata retrieval
- **[PATCH /v1/national-holli-days/meta-data](./PATCH-national-holidays-metadata-upsert.md)**: Holiday data synchronization

## Data Governance

### Data Accuracy
- **Source Authority**: Data synchronized from Google Calendar holiday calendars
- **Update Frequency**: Daily synchronization ensures current holiday information
- **Localization**: Holiday names provided in local language when available (Korean holidays in Korean)
- **Timezone Precision**: Accurate timezone handling for international construction projects

### API Design Standards
- **RESTful Design**: Follows REST conventions with clear resource identification
- **Consistent Response Format**: Standardized JSON response structure
- **Error Handling**: Comprehensive HTTP status codes and error messages
- **Versioning**: API versioning through URL path (`/v1/`)

This API serves as the primary data access point for national holiday information, enabling accurate construction project planning and workforce scheduling across international operations while maintaining high performance and reliability standards.