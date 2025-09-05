# Holiday Management for Attendance and Scheduling API

**GET** `/v1/national-holli-days/list/{nationalCode}`

## Overview

**MEDIUM-HIGH PRIORITY SUPPORTING SYSTEMS** - This API provides comprehensive holiday management capabilities for construction industry attendance tracking and scheduling systems. It delivers accurate national holiday information essential for workforce management, payroll calculations, and operational planning in construction environments.

## Business Context

### System Priority Classification
- **Priority Level**: MEDIUM-HIGH - Supporting Systems
- **Response Time**: Real-time (immediate holiday data access)
- **Impact**: Attendance tracking, scheduling, and payroll calculations
- **Regulatory Compliance**: National holiday observance and labor law compliance
- **Integration**: Attendance systems, scheduling platforms, payroll management

### Holiday Management Applications
| Use Case | Description | Business Impact |
|----------|-------------|-----------------|
| **Attendance Tracking** | Holiday exclusion from attendance requirements | Accurate workforce monitoring |
| **Scheduling Systems** | Construction work scheduling around holidays | Operational planning |
| **Payroll Calculations** | Holiday pay and overtime calculations | Compensation accuracy |
| **Emergency Operations** | Holiday-specific emergency response modes | Safety system configuration |
| **Compliance Reporting** | Labor law compliance for holiday observance | Regulatory adherence |

### Holiday Data Integration Workflow
1. **Country-Specific Retrieval**: Accesses national holidays for specific countries/regions
2. **Year-Based Filtering**: Provides holidays for specific calendar years
3. **Timezone Processing**: Handles timezone-specific holiday calculations
4. **Calendar Integration**: Integrates with Google Calendar for holiday data sources
5. **Database Caching**: Maintains local holiday database for fast access
6. **Attendance System Integration**: Synchronizes holiday data with attendance tracking

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `InternalAuthGuard`

### Authorization Requirements
- **Internal System Access**: Internal system authentication required
- **Health Check**: Must pass system health validation
- **API Access**: Restricted to internal services and authorized applications

### Access Control Validation
- Internal authentication token required for holiday data access
- System health validation ensures service availability
- Restricted access prevents external data harvesting
- Appropriate for internal system integration and scheduled tasks

## Request Specification

### URL Parameters
```typescript
{
  nationalCode: MobilePhoneLocale;    // National/regional code for holiday data
}
```

### National Code Format
- **Format**: ISO language code + ISO country code (e.g., "ko-KR", "en-US")
- **Examples**:
  - `"ko-KR"`: Korean holidays (South Korea)
  - `"en-US"`: US holidays (United States)
  - `"ja-JP"`: Japanese holidays (Japan)
  - `"zh-CN"`: Chinese holidays (China)

### Query Parameters
```typescript
{
  startOfYearDate?: string;       // ISO date string for specific year (optional)
                                 // Default: current year start
}
```

### Year Selection Logic
```typescript
// If startOfYearDate provided
const targetYear = moment.tz(new Date(query.startOfYearDate), 'utc')
  .startOf('year')
  .toDate();

// If not provided, use current year
const currentYear = moment.tz(new Date(), 'utc')
  .startOf('year')
  .toDate();
```

## Response Specification

### Success Response (200)
```typescript
{
  nationalHolliDays: Array<{
    uuid: string;                        // Holiday record UUID
    nationalCode: MobilePhoneLocale;     // National/regional code
    title: string;                       // Holiday name (localized)
    description?: string;                // Holiday description
    holyDayUTC0: Date;                   // Holiday date (UTC)
    holyDayLocalDate: string;            // Local date string (YYYY-MM-DD)
    
    // Holiday Classification
    isRecurring: boolean;                // Annual recurring holiday
    isObserved: boolean;                 // Officially observed
    isWorkingDay: boolean;               // Whether work continues
    
    // Calendar Integration
    googleCalendarId?: string;           // Google Calendar event ID
    googleEventId?: string;              // Google Calendar event identifier
    
    // Metadata
    source: string;                      // Data source (e.g., "google_calendar")
    category?: string;                   // Holiday category/type
    region?: string;                     // Regional applicability
    
    // Audit Information
    createdAt: Date;                     // Record creation timestamp
    updatedAt: Date;                     // Last update timestamp
  }>;
}
```

### Holiday Data Examples

#### Korean Holidays (ko-KR)
```typescript
{
  nationalHolliDays: [
    {
      uuid: "holiday-uuid-1",
      nationalCode: "ko-KR",
      title: "신정",
      description: "새해 첫날",
      holyDayUTC0: "2024-01-01T00:00:00.000Z",
      holyDayLocalDate: "2024-01-01",
      isRecurring: true,
      isObserved: true,
      isWorkingDay: false,
      source: "google_calendar",
      category: "national",
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z"
    },
    {
      uuid: "holiday-uuid-2", 
      nationalCode: "ko-KR",
      title: "설날",
      description: "음력 새해",
      holyDayUTC0: "2024-02-10T00:00:00.000Z",
      holyDayLocalDate: "2024-02-10",
      isRecurring: true,
      isObserved: true,
      isWorkingDay: false,
      source: "google_calendar",
      category: "traditional",
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Error Responses

#### 400 Bad Request - Invalid National Code
```json
{
  "message": "BAD_REQUEST invalid national code format",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Date Format
```json
{
  "message": "BAD_REQUEST startOfYearDate must be valid ISO date string",
  "statusCode": 400
}
```

#### 404 Not Found - No Holiday Data
```json
{
  "message": "NOT_FOUND no holiday data for specified country/year",
  "statusCode": 404
}
```

## Technical Implementation

### Holiday Data Retrieval Process

1. **Year Calculation and Timezone Handling**
   ```typescript
   // Calculate start of year in UTC
   const holyDayUTC0 = query.startOfYearDate
     ? moment.tz(new Date(query.startOfYearDate), 'utc').startOf('year').toDate()
     : moment.tz(new Date(), 'utc').startOf('year').toDate();
   
   // Create query parameters
   const paramsDto = new GetNationalHolliDaysDto({
     nationalCode: params.nationalCode,
     holyDayUTC0
   });
   ```

2. **Database Query Execution**
   ```typescript
   // Execute query within transaction
   const result = await executeQueryWithTransaction(
     this.dataSource,
     async (queryRunner) => {
       return await this.nationalHolidaysService.getPublicHolidaysByYearAndCountry(
         paramsDto,
         queryRunner
       );
     },
     getSerializedErrorHandler(this.logger)
   );
   ```

3. **Holiday Data Processing**
   ```typescript
   // Query holidays for specific year and country
   const getPublicHolidaysByYearAndCountry = async (params, queryRunner) => {
     const holidays = await holidayRepository
       .createQueryBuilder('holiday')
       .where('holiday.nationalCode = :nationalCode', { 
         nationalCode: params.nationalCode 
       })
       .andWhere('YEAR(holiday.holyDayUTC0) = YEAR(:yearDate)', { 
         yearDate: params.holyDayUTC0 
       })
       .orderBy('holiday.holyDayUTC0', 'ASC')
       .getMany();
   
     return { nationalHolliDays: holidays };
   };
   ```

### Data Source Integration

#### Google Calendar Integration
```typescript
// Google Calendar holiday data fetching
const fetchGoogleCalendarHolidayData = async (nationalCode) => {
  const calendarParams = {
    calendarId: getGoogleCalendarId(nationalCode),
    timeMin: getCurrentYearStart(),
    timeMax: getCurrentYearEnd(),
    singleEvents: true,
    orderBy: 'startTime'
  };
  
  const events = await googleCalendarAPI.events.list(calendarParams);
  
  return events.data.items.map(event => ({
    title: event.summary,
    description: event.description,
    holyDayUTC0: new Date(event.start.date || event.start.dateTime),
    googleEventId: event.id,
    source: 'google_calendar'
  }));
};
```

#### Holiday Data Synchronization
```typescript
// Automated holiday data synchronization (cron job)
const synchronizeHolidayData = async () => {
  const supportedCountries = ['ko-KR', 'en-US', 'ja-JP', 'zh-CN'];
  
  for (const nationalCode of supportedCountries) {
    try {
      // Fetch latest holiday data from Google Calendar
      const googleHolidays = await fetchGoogleCalendarHolidayData(nationalCode);
      
      // Upsert holiday data in database
      await upsertHolidayData(nationalCode, googleHolidays);
      
      console.log(`Holiday data synchronized for ${nationalCode}`);
    } catch (error) {
      console.error(`Failed to sync holidays for ${nationalCode}:`, error);
    }
  }
};
```

### Holiday Classification System
```typescript
// Holiday categorization and classification
const classifyHoliday = (holidayData) => {
  const classification = {
    isRecurring: true, // Most holidays are annual
    isObserved: true,  // Default to observed
    isWorkingDay: false, // Default to non-working day
    category: 'national' // Default category
  };
  
  // Classify based on holiday patterns
  if (holidayData.title.includes('대체공휴일')) {
    classification.category = 'substitute';
  } else if (holidayData.title.includes('설날', '추석')) {
    classification.category = 'traditional';
  } else if (holidayData.title.includes('어린이날', '어버이날')) {
    classification.category = 'commemorative';
  }
  
  return classification;
};
```

## Construction Industry Integration

### Attendance System Integration
```typescript
// Check if date is a holiday for attendance calculation
const isHolidayForAttendance = async (date, nationalCode) => {
  const holidayDate = moment(date).format('YYYY-MM-DD');
  
  const holidays = await getHolidaysForYear(
    moment(date).year(),
    nationalCode
  );
  
  return holidays.some(holiday => 
    moment(holiday.holyDayUTC0).format('YYYY-MM-DD') === holidayDate
  );
};

// Attendance calculation with holiday consideration
const calculateAttendanceRequirement = async (date, siteConfig) => {
  const isHoliday = await isHolidayForAttendance(date, siteConfig.nationalCode);
  
  if (isHoliday) {
    return {
      attendanceRequired: false,
      reason: 'NATIONAL_HOLIDAY',
      payCalculation: 'HOLIDAY_PAY'
    };
  }
  
  return {
    attendanceRequired: true,
    reason: 'REGULAR_WORKDAY',
    payCalculation: 'STANDARD_PAY'
  };
};
```

### Emergency Response Configuration
```typescript
// Emergency response mode configuration based on holidays
const configureEmergencyResponseForHolidays = async (siteId, nationalCode) => {
  const currentYear = new Date().getFullYear();
  const holidays = await getHolidaysForYear(currentYear, nationalCode);
  
  // Configure emergency response modes for holiday periods
  const holidayConfigs = holidays.map(holiday => ({
    date: holiday.holyDayUTC0,
    emergencyMode: holiday.isWorkingDay ? 'STANDARD' : 'HOLIDAY_REDUCED',
    personnelAvailability: holiday.isWorkingDay ? 'FULL' : 'LIMITED',
    responseProtocol: holiday.isWorkingDay ? 'NORMAL' : 'HOLIDAY_PROTOCOL'
  }));
  
  await updateSiteEmergencyConfiguration(siteId, holidayConfigs);
};
```

### Payroll Integration
```typescript
// Payroll calculation with holiday consideration
const calculateHolidayPay = async (workerId, date, nationalCode) => {
  const isHoliday = await isHolidayForAttendance(date, nationalCode);
  
  if (isHoliday) {
    // Check if worker worked on holiday
    const workedOnHoliday = await checkWorkedOnDate(workerId, date);
    
    if (workedOnHoliday) {
      return {
        baseHolidayPay: calculateBasePay(workerId),
        holidayWorkBonus: calculateOvertimePay(workerId, 1.5), // 150% bonus
        totalPay: baseHolidayPay + holidayWorkBonus
      };
    } else {
      return {
        baseHolidayPay: calculateBasePay(workerId),
        holidayWorkBonus: 0,
        totalPay: baseHolidayPay
      };
    }
  }
  
  return null; // Not a holiday
};
```

## Integration Requirements

### Prerequisites
1. **Internal Authentication**: Valid internal system authentication token
2. **Database Access**: Connection to national holiday database
3. **Google Calendar API**: Integration with Google Calendar for holiday data sources
4. **Timezone Support**: Accurate timezone handling for international operations
5. **Cron Job System**: Automated holiday data synchronization capabilities

### Related APIs
- **Metadata Management**: `GET /v1/national-holli-days/meta-data`
- **Data Synchronization**: `PATCH /v1/national-holli-days/meta-data`
- **Attendance APIs**: Integration with attendance tracking systems
- **Emergency Settings**: Holiday-aware emergency response configuration

### External Dependencies
- **Google Calendar API**: Primary source for international holiday data
- **MySQL Database**: Local holiday data storage and caching
- **Timezone Libraries**: Moment.js for accurate timezone calculations
- **Cron Scheduler**: Automated data synchronization and updates
- **Validation Libraries**: International locale and date validation

## Code Examples

### Basic Holiday Retrieval
```typescript
const getHolidaysForCountry = async (nationalCode, year) => {
  const yearStartDate = `${year}-01-01T00:00:00.000Z`;
  
  const response = await fetch(
    `/v1/national-holli-days/list/${nationalCode}?startOfYearDate=${yearStartDate}`,
    {
      headers: {
        'Authorization': 'Bearer internal-system-token'
      }
    }
  );
  
  if (response.ok) {
    const result = await response.json();
    
    console.log(`HOLIDAYS RETRIEVED FOR ${nationalCode}`, {
      year: year,
      holidayCount: result.nationalHolliDays.length,
      holidays: result.nationalHolliDays.map(h => ({
        date: h.holyDayLocalDate,
        name: h.title
      }))
    });
    
    return result.nationalHolliDays;
  } else {
    console.error("Holiday retrieval failed:", await response.json());
    return [];
  }
};
```

### Multi-Country Holiday Management
```typescript
const getHolidaysForMultipleCountries = async (countryCodes, year) => {
  const holidayData = {};
  
  for (const nationalCode of countryCodes) {
    try {
      const holidays = await getHolidaysForCountry(nationalCode, year);
      holidayData[nationalCode] = holidays;
      
      console.log(`${nationalCode}: ${holidays.length} holidays`);
    } catch (error) {
      console.error(`Failed to get holidays for ${nationalCode}:`, error);
      holidayData[nationalCode] = [];
    }
  }
  
  return holidayData;
};

// Usage for construction company with international projects
const managementCompanyHolidays = await getHolidaysForMultipleCountries(
  ['ko-KR', 'en-US', 'ja-JP', 'zh-CN'],
  2024
);
```

### Holiday-Aware Scheduling System
```typescript
const createHolidayAwareSchedule = async (siteConfig, startDate, endDate) => {
  // Get holidays for the scheduling period
  const holidays = await getHolidaysForCountry(
    siteConfig.nationalCode,
    new Date(startDate).getFullYear()
  );
  
  // Create holiday lookup for fast checking
  const holidayDates = new Set(
    holidays.map(h => moment(h.holyDayUTC0).format('YYYY-MM-DD'))
  );
  
  // Generate work schedule excluding holidays
  const schedule = [];
  const current = moment(startDate);
  const end = moment(endDate);
  
  while (current.isSameOrBefore(end)) {
    const dateString = current.format('YYYY-MM-DD');
    const isWeekend = current.day() === 0 || current.day() === 6; // Sunday or Saturday
    const isHoliday = holidayDates.has(dateString);
    
    schedule.push({
      date: dateString,
      isWorkDay: !isWeekend && !isHoliday,
      isHoliday: isHoliday,
      isWeekend: isWeekend,
      holidayName: isHoliday ? 
        holidays.find(h => moment(h.holyDayUTC0).format('YYYY-MM-DD') === dateString)?.title : 
        null
    });
    
    current.add(1, 'day');
  }
  
  console.log("HOLIDAY-AWARE SCHEDULE CREATED", {
    totalDays: schedule.length,
    workDays: schedule.filter(d => d.isWorkDay).length,
    holidays: schedule.filter(d => d.isHoliday).length,
    weekends: schedule.filter(d => d.isWeekend).length
  });
  
  return schedule;
};
```

### Attendance System Integration
```typescript
const integrateHolidaysWithAttendance = async (siteId, nationalCode) => {
  const currentYear = new Date().getFullYear();
  const holidays = await getHolidaysForCountry(nationalCode, currentYear);
  
  // Configure attendance system with holiday data
  const attendanceConfig = {
    siteId: siteId,
    nationalCode: nationalCode,
    year: currentYear,
    holidays: holidays.map(holiday => ({
      date: holiday.holyDayLocalDate,
      name: holiday.title,
      isWorkingDay: holiday.isWorkingDay,
      payMultiplier: holiday.isWorkingDay ? 1.0 : 1.5, // Holiday work bonus
      attendanceRequired: holiday.isWorkingDay
    }))
  };
  
  // Update attendance system configuration
  await updateAttendanceSystemConfig(attendanceConfig);
  
  // Create holiday calendar for site
  await createSiteHolidayCalendar(siteId, holidays);
  
  console.log("ATTENDANCE SYSTEM CONFIGURED WITH HOLIDAYS", {
    siteId: siteId,
    holidayCount: holidays.length,
    workingHolidays: holidays.filter(h => h.isWorkingDay).length,
    nonWorkingHolidays: holidays.filter(h => !h.isWorkingDay).length
  });
  
  return attendanceConfig;
};
```

## Security Considerations

### Access Control
- **Internal Authentication**: Restricted to internal system access only
- **Token Validation**: Valid internal authentication tokens required
- **Rate Limiting**: Standard API rate limiting to prevent abuse
- **Data Privacy**: Holiday data is generally public but access controlled

### Data Integrity
- **Source Validation**: Holiday data sourced from reliable Google Calendar feeds
- **Regular Synchronization**: Automated updates ensure data accuracy
- **Transaction Safety**: Database operations within transactions for consistency
- **Error Handling**: Graceful failure handling with comprehensive logging

### System Security
- **Internal API**: Limited to internal system integration, not public access
- **Health Checks**: System health validation ensures service availability
- **Monitoring**: Comprehensive logging for audit and troubleshooting
- **Backup Data**: Local database caching provides resilience against external service failures

This API provides essential holiday management capabilities for construction industry systems, enabling accurate attendance tracking, scheduling, and payroll calculations that comply with national holiday observances and labor regulations.