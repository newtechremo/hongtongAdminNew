# GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}

## Overview

**Endpoint:** `GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}`  
**Purpose:** Retrieves comprehensive attendance count information for a specific construction site, aggregating data across all organizational entities (contractor, partner companies, and construction site direct employees)  
**Business Context:** Critical safety compliance endpoint supporting real-time workforce monitoring for 625,000+ construction workers across multi-organizational construction sites  

## Business Context

### Construction Site Safety Compliance
This API serves as a cornerstone for construction site safety management and regulatory compliance by providing real-time attendance counting across complex organizational hierarchies. In South Korea's construction industry, where safety regulations mandate precise workforce tracking, this endpoint enables:

- **Regulatory Compliance:** Supports government-mandated attendance tracking requirements for construction sites
- **Safety Monitoring:** Enables real-time headcount for emergency evacuation procedures
- **Workforce Optimization:** Provides insights for resource allocation and project management
- **Multi-organizational Coordination:** Tracks attendance across contractors, partner companies, and direct site employees

### Emergency Preparedness Integration
The attendance counting data directly integrates with emergency response systems, where accurate headcounts are critical for:
- Emergency evacuation procedures
- Safety protocol enforcement
- Accident response coordination
- Regulatory reporting requirements

## Technical Implementation

### Route Definition
```typescript
@Get('/resource-attendance-count-infos/:tongPlaceUUID')
async attendanceCountInfos(
  @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
  params: FindTongPlaceDto,
  @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
  query: FindAttendanceCountControllerDto,
)
```

### Security Framework
```typescript
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
@ApiBearerAuth('authorization')
```

**Security Layers:**
1. **HealthStatusCheckGuard:** Ensures system health before processing attendance data
2. **JWTUserGuard:** Standard JWT-based authentication for authorized access
3. **EmergencySirenGuard:** Special guard that integrates with emergency protocols, ensuring attendance data remains accessible during emergency situations

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | Unique identifier of the construction site for attendance aggregation |

### Query Parameters
| Parameter | Type | Required | Description | Format |
|-----------|------|----------|-------------|---------|
| `targetDay` | Date | No | Target date for attendance count retrieval | ISO 8601 date-time format |

**Date Handling:**
- Frontend clients should send dates using `toISOString()` format
- Server automatically converts to construction site's timezone using `moment-timezone`
- Timezone conversion uses the `tongPlace.timeZoneLocale` property for accurate local time handling

### Request Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## Data Flow Architecture

### Multi-Database Query Pattern
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // Complex aggregation logic with transaction management
  },
  getSerializedErrorHandler(this.logger),
);
```

### Organizational Entity Resolution
1. **Construction Site Resolution:**
   ```typescript
   const tongPlaceWithContractor = await this.tongPlacesService.findOneTongPlaceWithContractor(
     findContractorParams,
     queryRunner,
   );
   ```

2. **Partner Company Discovery:**
   ```typescript
   const partnerCompanyListBefore = await this.partnerCompanyJoinToTongPlacesService
     .findPartnerCompanyJoinedTongPlaceWithDeleted(findPartnerCompanyParams, queryRunner);
   
   // Filter for companies active on target date
   const partnerCompanyList = partnerCompanyListBefore.filter((item) => {
     if (item.deletedAt) {
       return item.deletedAt > query.targetDay;
     } else {
       return item;
     }
   });
   ```

3. **Timezone-Aware Date Processing:**
   ```typescript
   query.targetDay = moment
     .tz(query.targetDay, tongPlace.timeZoneLocale)
     .startOf('day')
     .toDate();
   ```

## Business Logic Implementation

### Null Safety Pattern
The API implements a comprehensive null safety pattern for organizations that may not exist or have no attendance data:

```typescript
const nullDefaultResponse = {
  uuid: null,
  createdAt: null,
  updatedAt: null,
  deletedAt: null,
  targetDay: query.targetDay,
  targetDayUTC: moment(query.targetDay).startOf('day').toDate(),
  counting: 0,
  firstAttendanceCounting: 0,
  administratorCounting: 0,
  commonMemberCounting: 0,
  standbyAttendanceCounting: 0,
  administratorAccidentCounting: 0,
  commonMemberAccidentCounting: 0,
  leaveWorkCounting: 0,
  leaveWorkAdministratorCounting: 0,
  leaveWorkCommonMemberCounting: 0,
  leaveWorkAdministratorAccidentCounting: 0,
  leaveWorkCommonMemberAccidentCounting: 0,
};
```

### Standby Attendance Integration
The API calculates standby attendance counts (unapproved attendance) alongside confirmed attendance:

```typescript
// Find contractor standby attendance
const findContractorAttendanceListParams = new FindContractorAttendanceDto({
  targetDay: query.targetDay,
  attendanceApproved: false, // Key filter for standby attendance
  contractorUUID: contractor.uuid,
  tongPlaceUUID: params.tongPlaceUUID,
});
```

### Parallel Processing for Performance
Partner company data is processed in parallel for optimal performance:

```typescript
partnerCompanyAttendanceCountList = await Promise.all(
  Array.from({ length: partnerCompanyList.length }, (k, v) => {
    // Parallel processing of partner company attendance counts
  })
);
```

## Response Structure

### Success Response (200 OK)
```typescript
{
  "contractorAttendanceCount": {
    "uuid": "string | null",
    "targetDay": "2024-01-15T00:00:00.000Z",
    "targetDayUTC": "2024-01-15T00:00:00.000Z",
    "counting": 25,
    "firstAttendanceCounting": 3,
    "administratorCounting": 5,
    "commonMemberCounting": 20,
    "standbyAttendanceCounting": 2,
    "administratorAccidentCounting": 0,
    "commonMemberAccidentCounting": 0,
    "leaveWorkCounting": 18,
    "leaveWorkAdministratorCounting": 4,
    "leaveWorkCommonMemberCounting": 14,
    "leaveWorkAdministratorAccidentCounting": 0,
    "leaveWorkCommonMemberAccidentCounting": 1,
    "contractor": {
      "uuid": "contractor-uuid-here",
      "companyName": "ABC Construction Co.",
      "businessRegisterNumber": "123-45-67890"
    }
  },
  "partnerCompanyAttendanceCountList": [
    {
      "uuid": "partner-count-uuid-here",
      "targetDay": "2024-01-15T00:00:00.000Z",
      "targetDayUTC": "2024-01-15T00:00:00.000Z",
      "counting": 15,
      "firstAttendanceCounting": 2,
      "administratorCounting": 3,
      "commonMemberCounting": 12,
      "standbyAttendanceCounting": 1,
      "administratorAccidentCounting": 0,
      "commonMemberAccidentCounting": 0,
      "leaveWorkCounting": 12,
      "leaveWorkAdministratorCounting": 2,
      "leaveWorkCommonMemberCounting": 10,
      "leaveWorkAdministratorAccidentCounting": 0,
      "leaveWorkCommonMemberAccidentCounting": 0,
      "partnerCompany": {
        "uuid": "partner-uuid-here",
        "companyName": "XYZ Partners Ltd.",
        "businessRegisterNumber": "987-65-43210"
      }
    }
  ],
  "tongPlaceAttendanceCount": {
    "uuid": "tongplace-count-uuid-here",
    "targetDay": "2024-01-15T00:00:00.000Z",
    "targetDayUTC": "2024-01-15T00:00:00.000Z",
    "counting": 8,
    "firstAttendanceCounting": 1,
    "administratorCounting": 2,
    "commonMemberCounting": 6,
    "standbyAttendanceCounting": 0,
    "administratorAccidentCounting": 0,
    "commonMemberAccidentCounting": 0,
    "leaveWorkCounting": 7,
    "leaveWorkAdministratorCounting": 2,
    "leaveWorkCommonMemberCounting": 5,
    "leaveWorkAdministratorAccidentCounting": 0,
    "leaveWorkCommonMemberAccidentCounting": 0,
    "tongPlace": {
      "uuid": "tongplace-uuid-here",
      "placeName": "Seoul Metro Line 9 Extension Project",
      "address": "Gangnam-gu, Seoul, South Korea",
      "timeZoneLocale": "Asia/Seoul"
    }
  }
}
```

### Response Field Definitions

#### Attendance Count Fields
| Field | Type | Description | Business Impact |
|-------|------|-------------|-----------------|
| `counting` | number | Total attendance count for the day | Primary metric for workforce presence |
| `firstAttendanceCounting` | number | Count of first-time attendees | New worker orientation tracking |
| `administratorCounting` | number | Count of administrative personnel (OWNER, CO_OWNER, MANAGER) | Leadership presence monitoring |
| `commonMemberCounting` | number | Count of general workers (COMMON_MEMBER) | Worker-level attendance tracking |
| `standbyAttendanceCounting` | number | Count of unapproved/pending attendance records | Approval workflow management |
| `leaveWorkCounting` | number | Total count of workers who have left for the day | End-of-day workforce tracking |
| `administratorAccidentCounting` | number | Count of administrators involved in accidents | Safety incident management |
| `commonMemberAccidentCounting` | number | Count of workers involved in accidents | Worker safety tracking |

#### Organizational Entity Fields
- **contractorAttendanceCount:** May be `null` if no contractor is associated with the construction site
- **partnerCompanyAttendanceCountList:** May be `null` if no partner companies are associated with the construction site
- **tongPlaceAttendanceCount:** Always present as it represents direct construction site employees

## Error Handling

### Standard HTTP Error Responses
- **400 Bad Request:** Invalid tongPlaceUUID format or query parameters
- **401 Unauthorized:** Invalid or missing JWT token
- **403 Forbidden:** Insufficient permissions to access construction site data
- **404 Not Found:** Construction site not found
- **408 Request Timeout:** Long-running transaction timeout
- **410 Gone:** Construction site has been deactivated or removed
- **429 Too Many Requests:** Rate limiting exceeded
- **500 Internal Server Error:** Database transaction failure or system error
- **503 Service Unavailable:** Temporary system maintenance or overload

### Transaction-Based Error Handling
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // Complex multi-table operations
  },
  getSerializedErrorHandler(this.logger),
);
```

All database operations are wrapped in transactions to ensure data consistency across multiple organizational attendance counts.

## Performance Considerations

### Long-Running Transaction Management
- **Timeout Configuration:** Extended timeout settings for complex aggregation operations
- **Connection Pooling:** Optimized database connection management for concurrent requests
- **Parallel Processing:** Partner company data processed concurrently to reduce response time

### Caching Strategy
- **Redis Integration:** Frequently accessed attendance data cached for improved performance
- **Cache Invalidation:** Automated cache updates when attendance data changes

## Integration Points

### Emergency Response System
This attendance data directly feeds into:
- **Emergency Siren System:** Real-time headcount for evacuation procedures
- **Safety Incident Tracking:** Integration with accident reporting systems
- **Regulatory Reporting:** Automated compliance reporting for government agencies

### Downstream Systems
- **Analytics Dashboard:** Workforce trend analysis and reporting
- **Payroll Integration:** Attendance-based payroll calculations
- **Project Management:** Resource planning and allocation optimization

## Usage Examples

### Basic Daily Attendance Query
```bash
curl -X GET \
  "https://api.hongtong.com/v1/attendance-counts/resource-attendance-count-infos/123e4567-e89b-12d3-a456-426614174000?targetDay=2024-01-15T00:00:00.000Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Current Day Attendance (No Date Parameter)
```bash
curl -X GET \
  "https://api.hongtong.com/v1/attendance-counts/resource-attendance-count-infos/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### JavaScript Client Example
```javascript
async function getAttendanceCounts(tongPlaceUUID, targetDate = null) {
  const baseUrl = 'https://api.hongtong.com/v1/attendance-counts/resource-attendance-count-infos';
  const url = targetDate 
    ? `${baseUrl}/${tongPlaceUUID}?targetDay=${targetDate.toISOString()}`
    : `${baseUrl}/${tongPlaceUUID}`;
    
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    throw new Error(`Attendance count fetch failed: ${response.status}`);
  }
  
  return await response.json();
}

// Usage examples
const todayAttendance = await getAttendanceCounts('123e4567-e89b-12d3-a456-426614174000');
const specificDateAttendance = await getAttendanceCounts(
  '123e4567-e89b-12d3-a456-426614174000', 
  new Date('2024-01-15')
);
```

## Business Rules and Constraints

### Data Availability Rules
1. **Contractor Data:** Returns `null` if no contractor is associated with the construction site
2. **Partner Company Data:** Returns `null` if no partner companies are associated with the construction site
3. **Construction Site Data:** Always available as it represents direct site employees
4. **Historical Data:** Available for past dates with no retention limit
5. **Future Dates:** Returns zero counts for future dates

### Timezone Handling
- All input dates are converted to the construction site's local timezone
- Response includes both local time (`targetDay`) and UTC time (`targetDayUTC`)
- Supports construction sites across different timezones in South Korea

### Attendance Approval Workflow
- **Approved Attendance:** Included in main counting fields
- **Standby Attendance:** Tracked separately in `standbyAttendanceCounting` field
- **Approval Process:** Attendance records require approval before being included in official counts

## Compliance and Regulatory Notes

### South Korean Construction Industry Compliance
- **Ministry of Employment and Labor (MOEL):** Attendance data supports workplace safety compliance
- **Korea Occupational Safety and Health Agency (KOSHA):** Workforce monitoring for safety regulations
- **Construction Technology Management Act:** Attendance tracking for project oversight requirements

### Data Privacy and Security
- **Personal Data Protection Act (PDPA):** Aggregated attendance data with no personally identifiable information
- **Construction Site Security:** Multi-layer authentication for sensitive workforce data
- **Audit Trails:** All attendance queries logged for compliance auditing

## Monitoring and Observability

### Performance Metrics
- **Response Time:** Target < 2 seconds for complex multi-organizational queries
- **Success Rate:** Target > 99.5% availability for critical safety operations
- **Concurrent Requests:** Supports high-volume usage during shift changes

### Error Monitoring
- **Transaction Failures:** Automatic alerting for database transaction errors
- **Authentication Issues:** Monitoring for security breach attempts
- **Emergency System Integration:** Special monitoring during emergency situations

This API represents a critical component of South Korea's construction industry safety infrastructure, providing real-time attendance visibility across complex organizational structures while maintaining the highest standards of performance, security, and regulatory compliance.