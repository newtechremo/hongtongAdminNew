# International Calendar System - Comprehensive API Documentation

## System Overview

The International Calendar System is a critical infrastructure component of the HongTong construction management platform, designed to support accurate workforce scheduling and project planning across international construction operations. The system manages national holiday information for multiple countries, enabling the platform to respect cultural observances and local labor regulations while serving 625,000+ construction workers globally.

## Architecture Components

### Core APIs

1. **[GET /v1/national-holli-days/meta-data](./GET-national-holidays-metadata.md)**
   - **Purpose**: Retrieve Google Calendar metadata for national holidays
   - **Usage**: System integration and data validation
   - **Authentication**: Internal system access only

2. **[PATCH /v1/national-holli-days/meta-data](./PATCH-national-holidays-metadata-upsert.md)** 
   - **Purpose**: Synchronize and persist holiday data from Google Calendar
   - **Usage**: Automated cron jobs and data synchronization
   - **Authentication**: Internal system access only

3. **[GET /v1/national-holli-days/list/{nationalCode}](./GET-national-holidays-by-country.md)**
   - **Purpose**: Retrieve stored holidays for specific countries
   - **Usage**: Mobile applications, project planning systems, workforce scheduling
   - **Authentication**: Internal system access (mobile apps, services)

### System Integration Flow

```mermaid
graph TB
    GC[Google Calendar API] --> META[GET meta-data API]
    META --> UPSERT[PATCH meta-data API]
    UPSERT --> DB[(Database)]
    DB --> LIST[GET list/{nationalCode} API]
    LIST --> MA[Mobile Applications]
    LIST --> PS[Project Scheduling Systems]
    LIST --> WS[Workforce Management]
    
    CRON[Cron Jobs] --> UPSERT
    ADMIN[Admin Systems] --> META
```

## Business Context & Use Cases

### International Construction Operations
- **Multi-Country Projects**: Support construction projects spanning multiple jurisdictions
- **Cultural Compliance**: Ensure construction activities respect local holidays and cultural observances
- **Labor Regulation Compliance**: Adhere to country-specific labor laws regarding national holidays
- **Resource Optimization**: Plan resource allocation around predictable non-working days

### Workforce Management
- **Schedule Planning**: Enable accurate workforce scheduling for 625,000+ construction workers
- **Attendance Management**: Integrate holiday information with attendance tracking systems
- **Mobile Worker Support**: Provide holiday information directly to construction workers via mobile applications
- **Cross-Border Coordination**: Facilitate coordination between international construction teams

### Project Timeline Management
- **Timeline Planning**: Incorporate holiday information into project timeline calculations
- **Milestone Planning**: Adjust project milestones to account for national holidays
- **Resource Planning**: Optimize equipment and material delivery around holiday periods
- **Risk Management**: Identify potential project delays due to holiday conflicts

## Technical Implementation

### Google Calendar Integration
- **API Version**: Google Calendar API v3
- **Authentication**: Google Web API Key (`GOOGLE_WEB_API_KEY`)
- **Data Source**: Pre-configured Google public holiday calendars
- **Coverage**: Multiple countries with localized holiday names

### Database Architecture
```sql
-- Core entity structure
CREATE TABLE national_holiday (
  holyDayUTC0 TIMESTAMP NOT NULL,           -- Primary key component
  nationalCode VARCHAR(255) NOT NULL,       -- Primary key component  
  name VARCHAR(255) NOT NULL,               -- Primary key component
  uuid VARCHAR(36) UNIQUE NOT NULL,         -- Unique identifier
  holyDayLocalUTC0 TIMESTAMP NOT NULL,      -- Local timezone date in UTC
  timeZoneLocale VARCHAR(255) NOT NULL,     -- IANA timezone identifier
  nationalName VARCHAR(255) NOT NULL,       -- Country name
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW(),
  deletedAt TIMESTAMP NULL,                 -- Soft delete support
  PRIMARY KEY (holyDayUTC0, nationalCode, name)
);

-- Performance indexes
CREATE INDEX idx_national_code ON national_holiday(nationalCode);
CREATE INDEX idx_holiday_date ON national_holiday(holyDayUTC0);
CREATE INDEX idx_timezone ON national_holiday(timeZoneLocale);
```

### Timezone Management
- **Storage Standard**: All dates stored in UTC for consistency
- **Local Timezone Preservation**: Maintains accurate local date information
- **Timezone Library**: `moment-timezone` for reliable international timezone handling
- **Supported Timezones**: Full IANA timezone database support

### Supported Countries & Regions

| Country | National Code | Timezone | Calendar ID |
|---------|---------------|-----------|-------------|
| South Korea | `ko-KR` | `Asia/Seoul` | `ko.south_korea#holiday@group.v.calendar.google.com` |
| Japan | `ja-JP` | `Asia/Tokyo` | `ja.japanese#holiday@group.v.calendar.google.com` |
| Singapore | `en-SG` | `Asia/Singapore` | `en.singapore#holiday@group.v.calendar.google.com` |
| United States | `en-US` | `America/New_York` | `en.usa#holiday@group.v.calendar.google.com` |
| United Kingdom | `en-GB` | `Europe/London` | `en.uk#holiday@group.v.calendar.google.com` |

*Note: Additional countries can be configured through the system metadata.*

## Authentication & Security

### Internal Authentication System
- **Guard Type**: `InternalAuthGuard` 
- **Token Type**: Bearer token with internal system key
- **Environment Variable**: `GUARD_IGNORE_KEY`
- **Access Scope**: System-to-system communication only

### Security Measures
- **API Rate Limiting**: Protection against excessive API calls
- **Health Status Checks**: System stability verification before processing
- **Transaction Security**: Database transaction isolation and rollback capabilities  
- **Audit Logging**: Comprehensive logging of all API operations

## Data Synchronization Strategy

### Automated Synchronization
```bash
# Recommended cron schedule for production
0 2 * * * /usr/local/bin/holiday-sync.sh    # Daily at 2 AM
0 0 * * 0 /usr/local/bin/holiday-sync.sh    # Weekly on Sundays (alternative)
```

### Data Flow Pipeline
1. **Schedule Trigger**: Cron job initiates synchronization process
2. **Metadata Retrieval**: Fetch current holiday data from Google Calendar
3. **Data Validation**: Validate timezone and date information  
4. **Database Upsert**: Update or insert holiday records using transactions
5. **Error Handling**: Automatic retry logic with exponential backoff
6. **Notification**: Alert systems on synchronization completion or failure

### Data Consistency Measures
- **Transaction Isolation**: Ensures ACID compliance during batch updates
- **Soft Deletes**: Maintains historical data for audit purposes
- **Batch Processing**: Processes data in optimized batches of 50 records
- **Rollback Capability**: Automatic rollback on any processing failure

## Performance Characteristics

### API Response Times
- **Metadata Retrieval**: 2-5 seconds (depends on Google Calendar API)
- **Database Upsert**: 5-15 seconds (batch processing)
- **Country Lookup**: 50-200ms (optimized database queries)

### Scalability Considerations
- **Database Indexing**: Optimized for fast country and date-based queries
- **Connection Pooling**: Efficient database connection management
- **Concurrent Processing**: Supports multiple simultaneous API requests
- **Caching Strategy**: Application-level caching for frequently accessed data

### Data Volume Management
- **Annual Data**: ~15-30 holidays per country per year
- **Storage Efficiency**: Optimized field selection and data types
- **Archive Strategy**: Configurable data retention policies
- **Growth Projection**: Scales linearly with additional country support

## Integration Patterns

### Mobile Application Integration
```typescript
// Example mobile app holiday service
class MobileHolidayService {
  private cache = new Map<string, CachedHolidays>();
  
  async getHolidaysForSite(siteCountryCode: string): Promise<Holiday[]> {
    // Check cache first
    const cached = this.cache.get(siteCountryCode);
    if (cached && !this.isCacheExpired(cached)) {
      return cached.holidays;
    }
    
    // Fetch from API
    const response = await this.apiClient.getHolidaysByCountry(siteCountryCode);
    
    // Cache for offline usage
    this.cache.set(siteCountryCode, {
      holidays: response.nationalHolliDays,
      fetchedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });
    
    return response.nationalHolliDays;
  }
}
```

### Project Scheduling Integration
```typescript
// Construction project timeline calculator
class ProjectTimelineCalculator {
  async calculateProjectDuration(
    startDate: Date,
    workingDays: number,
    countryCode: string
  ): Promise<Date> {
    
    const holidays = await this.holidayService.getHolidaysByCountry(countryCode);
    const holidayDates = holidays.map(h => new Date(h.holyDayLocalUTC0));
    
    let currentDate = new Date(startDate);
    let remainingWorkingDays = workingDays;
    
    while (remainingWorkingDays > 0) {
      // Skip weekends
      if (this.isWeekend(currentDate)) {
        currentDate = this.addDays(currentDate, 1);
        continue;
      }
      
      // Skip holidays
      if (this.isHoliday(currentDate, holidayDates)) {
        currentDate = this.addDays(currentDate, 1);
        continue;
      }
      
      // Count as working day
      remainingWorkingDays--;
      if (remainingWorkingDays > 0) {
        currentDate = this.addDays(currentDate, 1);
      }
    }
    
    return currentDate;
  }
}
```

### Workforce Scheduling Integration
```typescript
// Workforce availability calculator
class WorkforceAvailabilityService {
  async getAvailableWorkingDays(
    period: DateRange,
    siteCountryCode: string
  ): Promise<Date[]> {
    
    const holidays = await this.holidayService.getHolidaysByCountry(siteCountryCode);
    const holidayDates = new Set(
      holidays.map(h => moment(h.holyDayLocalUTC0).format('YYYY-MM-DD'))
    );
    
    const workingDays: Date[] = [];
    let currentDate = moment(period.start);
    
    while (currentDate.isSameOrBefore(period.end)) {
      const dateString = currentDate.format('YYYY-MM-DD');
      
      // Skip weekends and holidays
      if (!currentDate.isoWeekend() && !holidayDates.has(dateString)) {
        workingDays.push(currentDate.toDate());
      }
      
      currentDate = currentDate.add(1, 'day');
    }
    
    return workingDays;
  }
}
```

## Error Handling & Monitoring

### Common Error Scenarios
1. **Google Calendar API Failures**
   - Rate limiting exceeded
   - Authentication failures  
   - Calendar data unavailable

2. **Database Issues**
   - Connection timeouts
   - Transaction failures
   - Constraint violations

3. **Data Validation Errors**
   - Invalid timezone information
   - Malformed date data
   - Missing required fields

### Monitoring Strategy
```yaml
# Example monitoring configuration
monitoring:
  apis:
    - endpoint: "/v1/national-holli-days/meta-data"
      metrics: ["response_time", "error_rate", "throughput"]
      alerts:
        - condition: "response_time > 10s"
        - condition: "error_rate > 5%"
    
    - endpoint: "/v1/national-holli-days/list/*"
      metrics: ["response_time", "cache_hit_rate", "database_query_time"]
      alerts:
        - condition: "response_time > 500ms"
        - condition: "cache_hit_rate < 80%"

  data_freshness:
    - metric: "last_successful_sync"
      alert_threshold: "48 hours"
    
  system_health:
    - metric: "database_connection_pool"
    - metric: "google_calendar_api_quota"
```

### Recovery Procedures
1. **API Failure Recovery**
   - Automatic retry with exponential backoff
   - Circuit breaker pattern for Google Calendar API
   - Fallback to cached data when available

2. **Data Corruption Recovery**
   - Transaction rollback capabilities
   - Point-in-time database recovery
   - Manual data re-synchronization procedures

## Development & Testing

### Testing Strategy
```typescript
// Example test suite structure
describe('International Calendar System', () => {
  describe('Metadata Retrieval', () => {
    it('should fetch holiday metadata from Google Calendar');
    it('should handle Google Calendar API failures gracefully');
    it('should validate timezone information');
  });
  
  describe('Data Synchronization', () => {
    it('should upsert holiday data with transactions');
    it('should handle duplicate records correctly');
    it('should rollback on batch processing failures');
  });
  
  describe('Country Holiday Queries', () => {
    it('should return holidays for valid country codes');
    it('should filter holidays by year correctly');
    it('should handle invalid country codes');
  });
});
```

### Local Development Setup
```bash
# Environment variables required
export GOOGLE_WEB_API_KEY="your_google_api_key"
export GUARD_IGNORE_KEY="your_internal_auth_key"
export DATABASE_URL="postgresql://user:pass@localhost:5432/hongtongsapi"

# Run database migrations
yarn migration:run

# Start development server
yarn start:dev

# Run tests
yarn test
```

## Deployment Considerations

### Production Configuration
- **Google Calendar API Key**: Secure storage in environment variables
- **Database Configuration**: Connection pooling and timeout settings
- **Cron Job Scheduling**: Reliable scheduler with error notifications
- **Logging**: Structured logging with log aggregation

### Scaling Recommendations
- **Database Scaling**: Read replicas for high-traffic scenarios
- **Caching Layer**: Redis or Memcached for frequently accessed data
- **API Gateway**: Rate limiting and request routing
- **Container Orchestration**: Kubernetes for service management

This comprehensive documentation provides complete coverage of the International Calendar System, enabling development teams, system integrators, and operations staff to effectively implement, maintain, and scale the holiday management functionality across the global construction platform.