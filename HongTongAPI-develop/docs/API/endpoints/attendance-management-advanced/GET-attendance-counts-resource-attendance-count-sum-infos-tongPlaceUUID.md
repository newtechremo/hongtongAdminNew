# GET /v1/attendance-counts/resource-attendance-count-sum-infos/{tongPlaceUUID}

## Overview

**Endpoint:** `GET /v1/attendance-counts/resource-attendance-count-sum-infos/{tongPlaceUUID}`  
**Purpose:** Retrieves aggregated attendance count summaries over a date range for a specific construction site, providing comprehensive workforce analytics across all organizational entities  
**Business Context:** Strategic workforce analytics endpoint supporting period-based compliance reporting, project management insights, and regulatory documentation for South Korea's construction industry  

## Business Context

### Strategic Workforce Analytics
This API serves as a critical analytics tool for construction site management, providing aggregated attendance data over custom date ranges. It supports:

- **Project Management:** Long-term workforce trend analysis for project planning and resource allocation
- **Compliance Reporting:** Period-based regulatory reports required by Korean construction oversight agencies
- **Financial Planning:** Workforce cost analysis and budget forecasting based on attendance patterns
- **Safety Analytics:** Identification of attendance trends that correlate with safety incidents
- **Organizational Performance:** Comparative analysis of contractor vs. partner company attendance patterns

### Regulatory Compliance Support
The period-based aggregation enables:
- **Monthly Safety Reports:** Required submissions to Korea Occupational Safety and Health Agency (KOSHA)
- **Quarterly Workforce Analytics:** Ministry of Employment and Labor reporting requirements
- **Annual Construction Audits:** Comprehensive workforce documentation for project completion reports
- **Insurance Documentation:** Attendance-based risk assessment data for construction insurance claims

## Technical Implementation

### Route Definition
```typescript
@Get('/resource-attendance-count-sum-infos/:tongPlaceUUID')
async attendanceCountSumInfos(
  @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
  params: FindTongPlaceDto,
  @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
  query: FindAttendanceCountSumDto,
)
```

### Security Framework
```typescript
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
@ApiBearerAuth('authorization')
```

**Security Layers:**
1. **HealthStatusCheckGuard:** System health verification before processing complex aggregations
2. **JWTUserGuard:** Standard JWT authentication for authorized data access
3. **EmergencySirenGuard:** Emergency protocol integration ensuring data accessibility during crisis situations

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | Unique identifier of the construction site for attendance aggregation |

### Query Parameters
| Parameter | Type | Required | Description | Format |
|-----------|------|----------|-------------|---------|
| `startDate` | Date | Yes | Start date of the aggregation period | ISO 8601 date-time format |
| `endDate` | Date | Yes | End date of the aggregation period | ISO 8601 date-time format |

**Date Range Processing:**
- `startDate` is converted to start-of-day in construction site's timezone
- `endDate` is converted to end-of-day in construction site's timezone
- Maximum date range: No explicit limit, but performance optimized for periods up to 1 year
- Timezone conversion uses `tongPlace.timeZoneLocale` for accurate local time handling

### Request Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## Data Flow Architecture

### Complex Aggregation Logic
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // Multi-day, multi-organization aggregation logic
    const differenceDays = differenceInDays(query.endDate, query.startDate);
    
    // Process each day in the date range
    Array.from({ length: differenceDays + 1 }, (k, v) => {
      return addDays(query.startDate, v);
    })
  },
  getSerializedErrorHandler(this.logger),
);
```

### Multi-Day Processing Pattern
The API implements a sophisticated pattern for aggregating attendance data across date ranges:

1. **Date Range Calculation:**
   ```typescript
   const differenceDays = differenceInDays(query.endDate, query.startDate);
   ```

2. **Daily Data Collection:**
   ```typescript
   const contractorAttendanceCountListBefore = await Promise.all(
     Array.from({ length: differenceDays + 1 }, (k, v) => {
       const findContractorAttendanceCountParams = new FindContractorAttendanceCountDto({
         targetDay: addDays(query.startDate, v),
         contractorUUID: contractor.uuid,
         tongPlaceUUID: params.tongPlaceUUID,
       });
       return this.contractorAttendanceCountsService.findOneContractorAttendanceCount(
         findContractorAttendanceCountParams,
         queryRunner,
       );
     })
   );
   ```

3. **Null Data Filtering:**
   ```typescript
   const contractorAttendanceCountList = contractorAttendanceCountListBefore.filter(
     (item) => item !== null && item !== undefined,
   );
   ```

### Partner Company Complex Aggregation
For partner companies, the API processes a 2D array structure (companies × days):

```typescript
const partnerCompanyAttendanceCountListBefore = await Promise.all(
  Array.from({ length: partnerCompanyList.length }, (k, v) => {
    return Promise.all(
      Array.from({ length: differenceDays + 1 }, (innerK, innerV) => {
        const findPartnerCompanyAttendanceParams = new FindPartnerCompanyAttendanceCountDto({
          targetDay: addDays(query.startDate, innerV),
          partnerCompanyUUID: partnerCompanyList[v].uuid,
          tongPlaceUUID: params.tongPlaceUUID,
        });
        return this.partnerCompanyAttendanceCountsService.findOnePartnerCompanyAttendanceCount(
          findPartnerCompanyAttendanceParams,
          queryRunner,
        );
      }),
    );
  }),
);
```

## Business Logic Implementation

### Aggregation Algorithm
The API implements comprehensive aggregation across multiple metrics:

```typescript
if (contractorAttendanceCountList.length !== 0) {
  contractorAttendanceCountSum = {
    ...nullDefaultResponse,
    counting: contractorAttendanceCountList.reduce(
      (acc, curr) => acc + curr.counting, 0
    ),
    administratorCounting: contractorAttendanceCountList.reduce(
      (acc, curr) => acc + curr.administratorCounting, 0
    ),
    commonMemberCounting: contractorAttendanceCountList.reduce(
      (acc, curr) => acc + curr.commonMemberCounting, 0
    ),
    firstAttendanceAdministratorCounting: contractorAttendanceCountList.reduce(
      (acc, curr) => acc + curr.firstAttendanceAdministratorCounting, 0
    ),
    firstAttendanceCommonMemberCounting: contractorAttendanceCountList.reduce(
      (acc, curr) => acc + curr.firstAttendanceCommonMemberCounting, 0
    ),
    elderlyAdministratorCounting: contractorAttendanceCountList.reduce(
      (acc, curr) => acc + curr.elderlyAdministratorCounting, 0
    ),
    elderlyCommonMemberCounting: contractorAttendanceCountList.reduce(
      (acc, curr) => acc + curr.elderlyCommonMemberCounting, 0
    ),
    // ... additional aggregations for leave work and accident counts
  };
}
```

### Enhanced Aggregation Fields
Unlike the single-day API, this endpoint provides additional aggregation metrics:

- **Elder Worker Tracking:** Separate counts for elderly administrators and workers
- **First Attendance Differentiation:** Separate tracking for new administrator vs. worker attendance
- **Enhanced Safety Metrics:** Detailed accident tracking across organizational levels

### Null Safety and Default Response Pattern
```typescript
const nullDefaultResponse = {
  startDate: query.startDate,
  endDate: query.endDate,
  counting: 0,
  administratorCounting: 0,
  commonMemberCounting: 0,
  firstAttendanceAdministratorCounting: 0,
  firstAttendanceCommonMemberCounting: 0,
  elderlyAdministratorCounting: 0,
  elderlyCommonMemberCounting: 0,
  leaveWorkCounting: 0,
  leaveWorkAdministratorCounting: 0,
  leaveWorkCommonMemberCounting: 0,
  leaveWorkAdministratorAccidentCounting: 0,
  leaveWorkCommonMemberAccidentCounting: 0,
};
```

## Response Structure

### Success Response (200 OK)
```typescript
{
  "contractorAttendanceCountSum": {
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-01-31T23:59:59.999Z",
    "counting": 675,
    "administratorCounting": 125,
    "commonMemberCounting": 550,
    "firstAttendanceAdministratorCounting": 15,
    "firstAttendanceCommonMemberCounting": 45,
    "elderlyAdministratorCounting": 25,
    "elderlyCommonMemberCounting": 85,
    "leaveWorkCounting": 650,
    "leaveWorkAdministratorCounting": 120,
    "leaveWorkCommonMemberCounting": 530,
    "leaveWorkAdministratorAccidentCounting": 0,
    "leaveWorkCommonMemberAccidentCounting": 3,
    "contractor": {
      "uuid": "contractor-uuid-here",
      "companyName": "ABC Construction Co.",
      "businessRegisterNumber": "123-45-67890",
      "establishedDate": "2010-03-15T00:00:00.000Z",
      "address": "Seoul, Gangnam-gu, South Korea"
    }
  },
  "partnerCompanyAttendanceCountSumList": [
    {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-01-31T23:59:59.999Z",
      "counting": 425,
      "administratorCounting": 75,
      "commonMemberCounting": 350,
      "firstAttendanceAdministratorCounting": 8,
      "firstAttendanceCommonMemberCounting": 32,
      "elderlyAdministratorCounting": 12,
      "elderlyCommonMemberCounting": 58,
      "leaveWorkCounting": 410,
      "leaveWorkAdministratorCounting": 72,
      "leaveWorkCommonMemberCounting": 338,
      "leaveWorkAdministratorAccidentCounting": 1,
      "leaveWorkCommonMemberAccidentCounting": 2,
      "partnerCompany": {
        "uuid": "partner-uuid-here",
        "companyName": "XYZ Partners Ltd.",
        "businessRegisterNumber": "987-65-43210",
        "specialization": "Electrical Systems",
        "certificationLevel": "Grade A"
      }
    },
    {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-01-31T23:59:59.999Z",
      "counting": 285,
      "administratorCounting": 45,
      "commonMemberCounting": 240,
      "firstAttendanceAdministratorCounting": 5,
      "firstAttendanceCommonMemberCounting": 28,
      "elderlyAdministratorCounting": 8,
      "elderlyCommonMemberCounting": 35,
      "leaveWorkCounting": 275,
      "leaveWorkAdministratorCounting": 43,
      "leaveWorkCommonMemberCounting": 232,
      "leaveWorkAdministratorAccidentCounting": 0,
      "leaveWorkCommonMemberAccidentCounting": 1,
      "partnerCompany": {
        "uuid": "partner-uuid-2-here",
        "companyName": "DEF Mechanical Co.",
        "businessRegisterNumber": "456-78-90123",
        "specialization": "HVAC Systems",
        "certificationLevel": "Grade B+"
      }
    }
  ],
  "tongPlaceAttendanceCountSum": {
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-01-31T23:59:59.999Z",
    "counting": 195,
    "administratorCounting": 35,
    "commonMemberCounting": 160,
    "firstAttendanceAdministratorCounting": 3,
    "firstAttendanceCommonMemberCounting": 12,
    "elderlyAdministratorCounting": 5,
    "elderlyCommonMemberCounting": 22,
    "leaveWorkCounting": 188,
    "leaveWorkAdministratorCounting": 34,
    "leaveWorkCommonMemberCounting": 154,
    "leaveWorkAdministratorAccidentCounting": 0,
    "leaveWorkCommonMemberAccidentCounting": 0,
    "tongPlace": {
      "uuid": "tongplace-uuid-here",
      "placeName": "Seoul Metro Line 9 Extension Project",
      "address": "Gangnam-gu, Seoul, South Korea",
      "timeZoneLocale": "Asia/Seoul",
      "projectStartDate": "2023-06-01T00:00:00.000Z",
      "estimatedCompletionDate": "2025-12-31T00:00:00.000Z",
      "projectValue": 15000000000,
      "safetyRating": "A+"
    }
  }
}
```

### Enhanced Response Field Definitions

#### Period-Based Aggregation Fields
| Field | Type | Description | Business Analytics Value |
|-------|------|-------------|--------------------------|
| `startDate` | Date | Period start date in construction site timezone | Period boundary definition |
| `endDate` | Date | Period end date in construction site timezone | Period boundary definition |
| `counting` | number | Total attendance count across the entire period | Primary workforce volume metric |
| `administratorCounting` | number | Total administrative personnel attendance | Leadership engagement analysis |
| `commonMemberCounting` | number | Total worker attendance | Labor force utilization metric |

#### Advanced Analytics Fields
| Field | Type | Description | Strategic Insights |
|-------|------|-------------|-------------------|
| `firstAttendanceAdministratorCounting` | number | New administrator attendance count | Leadership onboarding tracking |
| `firstAttendanceCommonMemberCounting` | number | New worker attendance count | Workforce expansion monitoring |
| `elderlyAdministratorCounting` | number | Senior administrator attendance | Experience retention analysis |
| `elderlyCommonMemberCounting` | number | Senior worker attendance | Skilled labor demographic tracking |

#### Safety and Compliance Fields
| Field | Type | Description | Safety Management Value |
|-------|------|-------------|------------------------|
| `leaveWorkCounting` | number | Total end-of-day departures | Shift completion tracking |
| `leaveWorkAdministratorAccidentCounting` | number | Administrator accident-related departures | Leadership safety incident tracking |
| `leaveWorkCommonMemberAccidentCounting` | number | Worker accident-related departures | Worker safety incident monitoring |

## Error Handling

### Performance-Optimized Error Handling
Given the complex aggregation nature, specific error scenarios include:

- **408 Request Timeout:** Long-running aggregation queries that exceed transaction timeouts
- **413 Payload Too Large:** Date ranges that result in excessive data processing
- **502 Bad Gateway:** Database connection issues during multi-day processing
- **503 Service Unavailable:** System overload during peak analytical processing periods

### Transaction Management for Large Datasets
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // Extended timeout configuration for large date ranges
    // Memory-efficient batch processing
  },
  getSerializedErrorHandler(this.logger),
);
```

## Performance Considerations

### Optimization Strategies
1. **Parallel Processing:** Partner company data processed concurrently across the date range
2. **Memory Management:** Null data filtering to reduce memory footprint
3. **Database Optimization:** Optimized queries with proper indexing on date ranges
4. **Connection Pooling:** Efficient database connection management for long-running operations

### Scalability Metrics
- **Date Range Recommendations:** 
  - Daily analytics: 1-7 days (optimal performance)
  - Weekly analytics: 7-30 days (good performance)
  - Monthly analytics: 30-90 days (acceptable performance)
  - Quarterly analytics: 90-365 days (extended processing time)

### Caching Strategy
- **Redis Caching:** Frequently requested date ranges cached for 1 hour
- **Cache Keys:** Structured as `attendance_sum:{tongPlaceUUID}:{startDate}:{endDate}`
- **Cache Invalidation:** Triggered by new attendance data within the cached date range

## Integration Points

### Business Intelligence Systems
This aggregated data serves as a primary data source for:
- **Executive Dashboards:** High-level workforce analytics for C-level reporting
- **Project Management Tools:** Resource allocation and project timeline optimization
- **Financial Systems:** Cost analysis and budget forecasting based on attendance patterns
- **Compliance Platforms:** Automated regulatory reporting and audit trail generation

### Data Warehouse Integration
- **ETL Processes:** Scheduled data extraction for business intelligence systems
- **Data Lake Storage:** Long-term analytical data storage for machine learning models
- **Real-time Analytics:** Stream processing for live dashboard updates

## Usage Examples

### Monthly Workforce Analysis
```bash
curl -X GET \
  "https://api.hongtong.com/v1/attendance-counts/resource-attendance-count-sum-infos/123e4567-e89b-12d3-a456-426614174000?startDate=2024-01-01T00:00:00.000Z&endDate=2024-01-31T23:59:59.999Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Quarterly Compliance Report
```bash
curl -X GET \
  "https://api.hongtong.com/v1/attendance-counts/resource-attendance-count-sum-infos/123e4567-e89b-12d3-a456-426614174000?startDate=2024-01-01T00:00:00.000Z&endDate=2024-03-31T23:59:59.999Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### JavaScript Analytics Client
```javascript
class AttendanceAnalytics {
  constructor(baseUrl, authToken) {
    this.baseUrl = baseUrl;
    this.authToken = authToken;
  }

  async getAttendanceSummary(tongPlaceUUID, startDate, endDate) {
    const url = `${this.baseUrl}/v1/attendance-counts/resource-attendance-count-sum-infos/${tongPlaceUUID}` +
                `?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.authToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Attendance summary fetch failed: ${response.status}`);
    }
    
    return await response.json();
  }

  async getMonthlyAnalytics(tongPlaceUUID, year, month) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);
    
    return await this.getAttendanceSummary(tongPlaceUUID, startDate, endDate);
  }

  async getQuarterlyReport(tongPlaceUUID, year, quarter) {
    const quarterStartMonths = [0, 3, 6, 9];
    const startMonth = quarterStartMonths[quarter - 1];
    
    const startDate = new Date(year, startMonth, 1);
    const endDate = new Date(year, startMonth + 3, 0, 23, 59, 59, 999);
    
    return await this.getAttendanceSummary(tongPlaceUUID, startDate, endDate);
  }

  calculateAttendanceMetrics(summaryData) {
    const totalWorkforce = summaryData.contractorAttendanceCountSum.counting +
                          summaryData.partnerCompanyAttendanceCountSumList.reduce(
                            (sum, pc) => sum + pc.counting, 0
                          ) +
                          summaryData.tongPlaceAttendanceCountSum.counting;

    const totalAdministrators = summaryData.contractorAttendanceCountSum.administratorCounting +
                               summaryData.partnerCompanyAttendanceCountSumList.reduce(
                                 (sum, pc) => sum + pc.administratorCounting, 0
                               ) +
                               summaryData.tongPlaceAttendanceCountSum.administratorCounting;

    const accidentRate = (summaryData.contractorAttendanceCountSum.leaveWorkCommonMemberAccidentCounting +
                         summaryData.partnerCompanyAttendanceCountSumList.reduce(
                           (sum, pc) => sum + pc.leaveWorkCommonMemberAccidentCounting, 0
                         ) +
                         summaryData.tongPlaceAttendanceCountSum.leaveWorkCommonMemberAccidentCounting) / totalWorkforce;

    return {
      totalWorkforce,
      totalAdministrators,
      workerRatio: (totalWorkforce - totalAdministrators) / totalWorkforce,
      accidentRate: accidentRate * 100, // percentage
      elderlyWorkerRatio: (summaryData.contractorAttendanceCountSum.elderlyCommonMemberCounting +
                          summaryData.partnerCompanyAttendanceCountSumList.reduce(
                            (sum, pc) => sum + pc.elderlyCommonMemberCounting, 0
                          ) +
                          summaryData.tongPlaceAttendanceCountSum.elderlyCommonMemberCounting) / totalWorkforce
    };
  }
}

// Usage examples
const analytics = new AttendanceAnalytics('https://api.hongtong.com', authToken);

// Monthly report for January 2024
const monthlyData = await analytics.getMonthlyAnalytics(
  '123e4567-e89b-12d3-a456-426614174000', 
  2024, 
  1
);

// Calculate key performance indicators
const kpis = analytics.calculateAttendanceMetrics(monthlyData);
console.log('Monthly KPIs:', kpis);

// Quarterly compliance report
const quarterlyData = await analytics.getQuarterlyReport(
  '123e4567-e89b-12d3-a456-426614174000', 
  2024, 
  1
);
```

## Business Rules and Constraints

### Date Range Limitations
1. **Maximum Range:** No hard limit, but performance degrades beyond 1 year
2. **Historical Data:** Available from construction site inception date
3. **Future Dates:** Returns zero counts for all future dates within the range
4. **Weekend Handling:** Includes all days in range regardless of work schedule

### Organizational Entity Rules
1. **Contractor Presence:** May be `null` throughout the entire period if no contractor association
2. **Partner Company Dynamics:** Tracks companies that were active at any point during the date range
3. **Deleted Organizations:** Includes attendance data up to deletion date

### Data Consistency Rules
- **Timezone Consistency:** All aggregations performed in construction site's local timezone
- **Daily Boundary Alignment:** Each day processed from 00:00:00 to 23:59:59 local time
- **Null Handling:** Days with no attendance data contribute zero to all aggregation totals

## Advanced Analytics Use Cases

### Workforce Trend Analysis
```javascript
// Analyze workforce growth trends over quarters
async function analyzeWorkforceGrowth(tongPlaceUUID, year) {
  const analytics = new AttendanceAnalytics(baseUrl, authToken);
  const quarters = await Promise.all([
    analytics.getQuarterlyReport(tongPlaceUUID, year, 1),
    analytics.getQuarterlyReport(tongPlaceUUID, year, 2),
    analytics.getQuarterlyReport(tongPlaceUUID, year, 3),
    analytics.getQuarterlyReport(tongPlaceUUID, year, 4)
  ]);

  return quarters.map((quarter, index) => ({
    quarter: index + 1,
    totalWorkforce: quarter.contractorAttendanceCountSum.counting +
                   quarter.partnerCompanyAttendanceCountSumList.reduce(
                     (sum, pc) => sum + pc.counting, 0
                   ) +
                   quarter.tongPlaceAttendanceCountSum.counting,
    newWorkers: quarter.contractorAttendanceCountSum.firstAttendanceCommonMemberCounting +
               quarter.partnerCompanyAttendanceCountSumList.reduce(
                 (sum, pc) => sum + pc.firstAttendanceCommonMemberCounting, 0
               ) +
               quarter.tongPlaceAttendanceCountSum.firstAttendanceCommonMemberCounting
  }));
}
```

### Safety Performance Analysis
```javascript
// Calculate safety metrics across organizational entities
function calculateSafetyMetrics(summaryData) {
  const entities = [
    { name: 'Contractor', data: summaryData.contractorAttendanceCountSum },
    ...summaryData.partnerCompanyAttendanceCountSumList.map(pc => ({
      name: pc.partnerCompany.companyName,
      data: pc
    })),
    { name: 'Direct Site', data: summaryData.tongPlaceAttendanceCountSum }
  ].filter(entity => entity.data !== null);

  return entities.map(entity => ({
    organization: entity.name,
    accidentRate: (entity.data.leaveWorkAdministratorAccidentCounting +
                  entity.data.leaveWorkCommonMemberAccidentCounting) / 
                  entity.data.counting * 100,
    adminAccidentRate: entity.data.leaveWorkAdministratorAccidentCounting / 
                      entity.data.administratorCounting * 100,
    workerAccidentRate: entity.data.leaveWorkCommonMemberAccidentCounting / 
                       entity.data.commonMemberCounting * 100
  }));
}
```

## Compliance and Regulatory Integration

### Korean Construction Industry Standards
- **KOSHA Reporting:** Automated quarterly safety reports with attendance-based risk metrics
- **MOEL Compliance:** Monthly workforce analytics for labor law compliance monitoring
- **Construction Technology Management Act:** Project completion documentation with comprehensive attendance records

### Automated Compliance Reporting
```javascript
// Generate KOSHA-compliant safety report
function generateKOSHAReport(summaryData, reportPeriod) {
  const totalWorkforce = summaryData.contractorAttendanceCountSum.counting +
                        summaryData.partnerCompanyAttendanceCountSumList.reduce(
                          (sum, pc) => sum + pc.counting, 0
                        ) +
                        summaryData.tongPlaceAttendanceCountSum.counting;

  const totalAccidents = summaryData.contractorAttendanceCountSum.leaveWorkAdministratorAccidentCounting +
                         summaryData.contractorAttendanceCountSum.leaveWorkCommonMemberAccidentCounting +
                         summaryData.partnerCompanyAttendanceCountSumList.reduce(
                           (sum, pc) => sum + pc.leaveWorkAdministratorAccidentCounting + 
                                             pc.leaveWorkCommonMemberAccidentCounting, 0
                         ) +
                         summaryData.tongPlaceAttendanceCountSum.leaveWorkAdministratorAccidentCounting +
                         summaryData.tongPlaceAttendanceCountSum.leaveWorkCommonMemberAccidentCounting;

  return {
    reportPeriod: reportPeriod,
    constructionSite: summaryData.tongPlaceAttendanceCountSum.tongPlace.placeName,
    totalWorkforceCount: totalWorkforce,
    totalAccidentCount: totalAccidents,
    accidentRate: (totalAccidents / totalWorkforce * 100).toFixed(4),
    complianceStatus: totalAccidents === 0 ? 'COMPLIANT' : 'REQUIRES_REVIEW',
    elderlyWorkerPercentage: (
          (summaryData.contractorAttendanceCountSum.elderlyCommonMemberCounting +
           summaryData.partnerCompanyAttendanceCountSumList.reduce(
             (sum, pc) => sum + pc.elderlyCommonMemberCounting, 0
           ) +
           summaryData.tongPlaceAttendanceCountSum.elderlyCommonMemberCounting) / totalWorkforce * 100
        ).toFixed(2),
    organizationalBreakdown: {
      contractor: summaryData.contractorAttendanceCountSum !== null ? {
        workforce: summaryData.contractorAttendanceCountSum.counting,
        accidents: summaryData.contractorAttendanceCountSum.leaveWorkAdministratorAccidentCounting +
                  summaryData.contractorAttendanceCountSum.leaveWorkCommonMemberAccidentCounting
      } : null,
      partnerCompanies: summaryData.partnerCompanyAttendanceCountSumList.map(pc => ({
        companyName: pc.partnerCompany.companyName,
        workforce: pc.counting,
        accidents: pc.leaveWorkAdministratorAccidentCounting + pc.leaveWorkCommonMemberAccidentCounting
      })),
      directSite: {
        workforce: summaryData.tongPlaceAttendanceCountSum.counting,
        accidents: summaryData.tongPlaceAttendanceCountSum.leaveWorkAdministratorAccidentCounting +
                  summaryData.tongPlaceAttendanceCountSum.leaveWorkCommonMemberAccidentCounting
      }
    }
  };
}
```

This API represents a sophisticated analytics engine for South Korea's construction industry, providing comprehensive workforce insights that support strategic decision-making, regulatory compliance, and safety management across complex multi-organizational construction projects. The period-based aggregation capabilities enable stakeholders to identify trends, optimize resource allocation, and maintain the highest standards of workplace safety and regulatory compliance.