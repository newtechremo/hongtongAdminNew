# International Calendar System Documentation

## Overview

The International Calendar System provides critical infrastructure for managing national holidays across multiple countries, enabling accurate workforce scheduling and project planning for international construction operations serving 625,000+ workers globally.

## API Endpoints

### Google Calendar Integration APIs

#### [GET /v1/national-holli-days/meta-data](./GET-national-holidays-metadata.md)
**Retrieve Google Calendar Metadata**
- **Purpose**: Fetch holiday metadata directly from Google Calendar API
- **Usage**: System integration, data validation, debugging
- **Authentication**: Internal system access only
- **Response Time**: 2-5 seconds (Google Calendar API dependent)

#### [PATCH /v1/national-holli-days/meta-data](./PATCH-national-holidays-metadata-upsert.md)
**Synchronize & Persist Holiday Data**
- **Purpose**: Automated synchronization of Google Calendar data to database
- **Usage**: Cron jobs, scheduled data updates
- **Authentication**: Internal system access only  
- **Processing**: Transaction-based batch operations (50 records/batch)

### Holiday Data Access APIs

#### [GET /v1/national-holli-days/list/{nationalCode}](./GET-national-holidays-by-country.md)
**Retrieve Holidays by Country**
- **Purpose**: Query stored holiday information for specific countries
- **Usage**: Mobile applications, project planning, workforce scheduling
- **Authentication**: Internal system access (mobile apps, services)
- **Performance**: 50-200ms response time with database optimization

## System Architecture

### Core Components
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Google Calendar │───▶│  Metadata API   │───▶│  Database       │
│  API (External) │    │  (Fetch & Sync) │    │  (PostgreSQL)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                                                        ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Mobile Apps    │◀───│  Holiday Query  │◀───│  Stored Data    │
│  Project Systems│    │  API (Access)   │    │  (Optimized)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow
1. **Google Calendar** → Metadata Retrieval API → Raw holiday data
2. **Raw Data** → Upsert API → Database synchronization  
3. **Database** → Country Query API → Application consumption

## Business Applications

### International Construction Operations
- **Multi-Country Projects**: Coordinate across different national holiday calendars
- **Cultural Compliance**: Respect local holidays and cultural observances
- **Labor Regulation Adherence**: Comply with country-specific labor laws
- **Resource Optimization**: Plan around predictable non-working days

### Workforce Management (625,000+ Workers)
- **Schedule Planning**: Accurate workforce scheduling across countries
- **Attendance Integration**: Holiday-aware attendance tracking
- **Mobile Worker Support**: Direct holiday information to construction workers
- **Cross-Border Coordination**: Facilitate international team coordination

### Project Timeline Management
- **Timeline Calculations**: Incorporate holidays into project duration estimates
- **Milestone Planning**: Adjust project milestones for holiday periods
- **Resource Planning**: Optimize equipment and material delivery schedules
- **Risk Management**: Identify potential delays due to holiday conflicts

## Supported Countries & Timezones

| Country | Code | Timezone | Typical Holidays/Year |
|---------|------|----------|----------------------|
| South Korea | `ko-KR` | `Asia/Seoul` | 15-20 |
| Japan | `ja-JP` | `Asia/Tokyo` | 16-18 |
| Singapore | `en-SG` | `Asia/Singapore` | 11-13 |
| United States | `en-US` | `America/New_York` | 10-12 |
| United Kingdom | `en-GB` | `Europe/London` | 8-10 |

*Additional countries configurable through system metadata*

## Authentication & Security

### Internal System Authentication
```bash
# Required header for all endpoints
Authorization: Bearer {GUARD_IGNORE_KEY}
```

### Security Features
- **Internal-Only Access**: Protected against external API consumers
- **Health Status Checks**: System stability verification
- **Transaction Security**: Database isolation and rollback capabilities
- **Audit Logging**: Comprehensive operation tracking

## Quick Start Guide

### For Mobile Application Developers
```typescript
// Get holidays for construction site country
const holidays = await holidayAPI.getHolidaysByCountry('ko-KR');

// Check if date is a holiday
const isHoliday = holidays.nationalHolliDays.some(holiday =>
  moment(holiday.holyDayLocalUTC0).isSame(checkDate, 'day')
);
```

### For Project Planning Systems
```typescript
// Calculate working days excluding holidays
const workingDays = await scheduleCalculator.getWorkingDays(
  projectStart,
  projectEnd, 
  siteCountryCode
);
```

### For System Administrators
```bash
# Setup automated holiday synchronization (cron)
0 2 * * * /usr/local/bin/sync-holidays.sh

# Manual synchronization trigger
curl -X PATCH https://api.hongtong.app/v1/national-holli-days/meta-data \
  -H "Authorization: Bearer ${GUARD_IGNORE_KEY}"
```

## Technical Specifications

### Database Schema
- **Primary Keys**: Composite key (holyDayUTC0, nationalCode, name)
- **Indexes**: Optimized for country and date-based queries
- **Soft Deletes**: Maintains historical data for audit compliance
- **Transaction Support**: ACID compliance for batch operations

### Performance Characteristics
- **Query Response**: 50-200ms for country-specific lookups
- **Sync Duration**: 5-15 seconds for full data synchronization
- **Concurrent Users**: Supports high concurrency through connection pooling
- **Data Volume**: ~15-30 holidays per country per year

## Operational Procedures

### Automated Operations
- **Daily Sync**: Recommended cron schedule at 2 AM local time
- **Health Monitoring**: Automatic system health verification
- **Error Recovery**: Exponential backoff retry logic
- **Cache Management**: Application-level caching for performance

### Manual Operations
- **Emergency Sync**: Manual trigger for urgent holiday updates
- **Data Validation**: Verify data integrity after synchronization
- **System Health**: Monitor API performance and error rates
- **Troubleshooting**: Debug failed synchronization attempts

## Integration Examples

### Construction Schedule Validator
```typescript
// Validate project timeline against holidays
const conflicts = await validator.checkHolidayConflicts(
  projectTimeline,
  siteCountryCode
);
```

### Mobile Calendar Integration  
```typescript
// Display holidays in mobile calendar
const markedDates = holidays.reduce((marked, holiday) => ({
  ...marked,
  [moment(holiday.holyDayLocalUTC0).format('YYYY-MM-DD')]: {
    marked: true,
    dotColor: 'red'
  }
}), {});
```

## System Documentation

### [📋 Complete System Overview](./INTERNATIONAL-CALENDAR-SYSTEM-OVERVIEW.md)
Comprehensive technical documentation covering architecture, implementation details, integration patterns, and operational considerations.

### Individual API Documentation
- **[GET Metadata API](./GET-national-holidays-metadata.md)**: Google Calendar integration
- **[PATCH Upsert API](./PATCH-national-holidays-metadata-upsert.md)**: Data synchronization  
- **[GET Country API](./GET-national-holidays-by-country.md)**: Holiday data access

## Support & Troubleshooting

### Common Issues
- **Authentication Errors**: Verify `GUARD_IGNORE_KEY` configuration
- **Sync Failures**: Check Google Calendar API quota and connectivity
- **Performance Issues**: Review database connection pooling settings
- **Data Inconsistencies**: Validate timezone configuration and date formatting

### Monitoring & Alerts
- **API Response Times**: Monitor for degradation beyond 500ms
- **Sync Success Rate**: Alert if synchronization fails for >24 hours
- **Error Rates**: Track authentication failures and API errors
- **Data Freshness**: Verify holiday data is current and accurate

---

**Contact**: For technical support, integration assistance, or system issues, contact the HongTong Platform Engineering team.

**Version**: This documentation covers International Calendar System v1.0 as implemented in the HongTong API platform.