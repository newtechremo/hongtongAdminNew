# Back-Office Contractor Multi-Site Analytics API

**Endpoint**: `GET /v1/contractor-attendance-counts/contractor/:contractorUUID/each-tong-places-detail/back-office`

**Authentication**: Back-Office Admin JWT Token Required

**Classification**: MEDIUM PRIORITY - Administrative Analytics

## Overview

This endpoint provides comprehensive multi-site analytics for contractors, specifically designed for back-office administrative users. It aggregates detailed performance metrics across all construction sites (TongPlaces) associated with a specific contractor, enabling business intelligence and administrative oversight.

## Administrative Context

This is a specialized version of the regular contractor analytics endpoint, restricted to back-office administrators only. It provides the same comprehensive analytics data but with administrative privileges and potential access to additional metrics for business oversight.

## Authentication & Authorization

### Required Authentication
- **Guard**: `JWTBackOfficeAdminGuard`
- **Token Type**: Back-Office Admin JWT Access Token
- **Header**: `Authorization: Bearer <back_office_admin_jwt_token>`

### Admin Verification Process
1. JWT token validation with back-office specific claims
2. User lookup in database with `isAdmin: true` requirement
3. Administrative permission verification for contractor analytics access

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | UUID v4 | Yes | Unique identifier of the contractor for analytics |

### Parameter Validation
- Must be a valid UUID v4 format
- Contractor must exist in the system
- Back-office admin must have access privileges

## Query Parameters

| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `startDate` | ISO DateTime | Yes | Analytics period start date (UTC-0) | - |
| `dateRangeKeyword` | String | Yes | Period type: `daily`, `weekly`, `monthly` | - |

### Date Range Keywords
- **`daily`**: Single day analysis (startDate to startDate+1day)
- **`weekly`**: Weekly analysis (Monday to Sunday of startDate's week)
- **`monthly`**: Monthly analysis (1st to last day of startDate's month)

### Date Processing
The service automatically calculates the appropriate date range based on the keyword:

```typescript
// Example date range calculations
daily: startDate -> startDate + 1 day
weekly: Monday of startDate's week -> Sunday of same week
monthly: 1st of startDate's month -> Last day of same month
```

## Response Structure

### Success Response (200 OK)

```json
[
  {
    "tongPlace": {
      "uuid": "12345678-1234-1234-1234-123456789012",
      "name": "Construction Site Alpha",
      "address": "123 Construction Ave",
      "state": "IN_OPERATION",
      "allowState": "ALLOWED",
      "timeZoneLocale": "Asia/Seoul",
      "constructionStartDate": "2024-01-15T00:00:00.000Z",
      "constructionEndDate": "2024-12-31T23:59:59.999Z"
    },
    "attendanceSum": 1250,
    "firstAttendanceCount": 45,
    "leaveWorkRate": 98.5,
    "partnerCompanyCount": 12,
    "workedPartnerCompany": 8,
    "riskAssessmentDocumentCount": 25,
    "riskAssessmentAdditionalRiskFactors": 15,
    "riskAssessmentTakeActionResult": 12,
    "TBMDocumentCount": 180,
    "emergencySirenCount": 2,
    "employeeFeedBackCount": 35,
    "processedEmployeeFeedBack": 32,
    "processedRate": 91.4
  }
]
```

### Response Data Structure

#### TongPlace Information
- **`tongPlace`**: Complete construction site details including operational status
- **Timezone Handling**: Each site's local timezone is considered for accurate date calculations

#### Attendance Metrics
- **`attendanceSum`**: Total attendance count for the specified period
- **`firstAttendanceCount`**: New worker first-time attendance count
- **`leaveWorkRate`**: Percentage of workers who properly signed out (safety metric)

#### Partnership Analytics
- **`partnerCompanyCount`**: Total registered partner companies at the site
- **`workedPartnerCompany`**: Partner companies that had active workers during the period

#### Safety & Compliance Metrics
- **`riskAssessmentDocumentCount`**: Number of risk assessment documents created
- **`riskAssessmentAdditionalRiskFactors`**: Additional risk factors identified and documented
- **`riskAssessmentTakeActionResult`**: Risk mitigation actions taken and recorded
- **`TBMDocumentCount`**: Tool Box Meeting (TBM) documents generated

#### Emergency & Feedback Analytics
- **`emergencySirenCount`**: Emergency siren activations during the period
- **`employeeFeedBackCount`**: Total employee feedback submissions
- **`processedEmployeeFeedBack`**: Feedback items that have been processed/responded to
- **`processedRate`**: Feedback processing efficiency percentage

## Business Intelligence Features

### Multi-Site Performance Analysis
- Compare performance metrics across all contractor sites
- Identify high-performing and underperforming locations
- Analyze resource allocation effectiveness

### Safety Compliance Monitoring
- Track safety documentation completion rates
- Monitor emergency response preparedness
- Evaluate risk assessment thoroughness across sites

### Operational Efficiency Metrics
- Attendance pattern analysis across multiple sites
- Partner company engagement levels
- Employee satisfaction and feedback processing efficiency

### Administrative Oversight Capabilities
- Comprehensive contractor performance assessment
- Site-by-site operational health monitoring
- Compliance and safety metric aggregation

## Implementation Details

### Date Range Processing
```typescript
// Each site's timezone is considered for accurate local calculations
const localStartDate = moment
  .tz(dateRange.startDate, tongPlaceItem.timeZoneLocale)
  .startOf('day')
  .toDate();
const localEndDate = moment
  .tz(dateRange.endDate, tongPlaceItem.timeZoneLocale)
  .endOf('day')
  .toDate();
```

### Performance Optimization
- Parallel processing of multiple site analytics
- Efficient database queries with proper indexing
- Cached results for frequently accessed contractor data

### Data Aggregation Process
1. **Site Discovery**: Find all TongPlaces associated with the contractor within date range
2. **Parallel Analytics**: Process each site's metrics concurrently
3. **Timezone Adjustment**: Apply local timezone calculations for each site
4. **Data Compilation**: Aggregate all metrics into comprehensive response

## Error Responses

### 400 Bad Request
```json
{
  "message": "Bad Request - Invalid contractorUUID format",
  "type": "COMMON_MEMBER"
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized - Invalid or expired admin token",
  "type": "COMMON_MEMBER"
}
```

### 403 Forbidden
```json
{
  "message": "Forbidden - Back-office admin access required",
  "type": "COMMON_MEMBER"
}
```

### 404 Not Found
```json
{
  "message": "Not Found - Contractor not found",
  "type": "COMMON_MEMBER"
}
```

## Use Cases

### Administrative Dashboard Integration
```javascript
// Back-office admin dashboard integration
const contractorAnalytics = await fetch('/v1/contractor-attendance-counts/contractor/uuid/each-tong-places-detail/back-office', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${backOfficeAdminToken}`,
    'Content-Type': 'application/json'
  },
  params: {
    startDate: '2024-01-01T00:00:00.000Z',
    dateRangeKeyword: 'monthly'
  }
});
```

### Business Intelligence Reporting
```javascript
// Generate comprehensive contractor performance report
const generateContractorReport = async (contractorUUID, period) => {
  const analytics = await getContractorSiteAnalytics(contractorUUID, period);
  
  return {
    contractor: contractorUUID,
    period: period,
    totalSites: analytics.length,
    averageAttendance: calculateAverageMetric(analytics, 'attendanceSum'),
    safetyScore: calculateSafetyScore(analytics),
    operationalEfficiency: calculateEfficiencyScore(analytics),
    recommendations: generateRecommendations(analytics)
  };
};
```

### Performance Monitoring
```javascript
// Monitor contractor performance across sites
const monitorContractorPerformance = (analyticsData) => {
  const performanceMetrics = analyticsData.map(site => ({
    siteId: site.tongPlace.uuid,
    siteName: site.tongPlace.name,
    attendanceEfficiency: site.attendanceSum / site.partnerCompanyCount,
    safetyCompliance: site.leaveWorkRate,
    documentationRate: site.riskAssessmentDocumentCount / site.attendanceSum,
    feedbackEfficiency: site.processedRate
  }));
  
  return {
    overallPerformance: calculateOverallScore(performanceMetrics),
    topPerformingSites: getTopPerformers(performanceMetrics),
    improvementAreas: identifyImprovementAreas(performanceMetrics)
  };
};
```

## Integration Considerations

### Dashboard Integration
- Real-time analytics updates for admin dashboards
- Exportable data formats for reporting systems
- Integration with business intelligence platforms

### Security Considerations
- Strict back-office admin authentication requirement
- Audit logging for all administrative analytics access
- Data access controls and permission verification

### Performance Considerations
- Large dataset handling for contractors with many sites
- Efficient parallel processing of site analytics
- Caching strategies for frequently accessed data

## Related Endpoints

- **Regular Version**: `GET /contractor/:contractorUUID/each-tong-places-detail` (User-level access)
- **Single Site Analytics**: `GET /contractor-attendance-counts/:tongPlaceUUID/:contractorUUID`
- **Contractor Gender Ratio**: `GET /contractor/:contractorUUID/gender-ratio`
- **Contractor Age Analytics**: `GET /contractor/:contractorUUID/age-ratio`

## Business Value

### Administrative Oversight
- Comprehensive contractor performance monitoring
- Multi-site operational efficiency analysis
- Safety compliance tracking and reporting

### Business Intelligence
- Data-driven contractor evaluation
- Resource allocation optimization insights
- Performance benchmarking across contractors

### Risk Management
- Early identification of performance issues
- Safety compliance monitoring
- Emergency preparedness assessment

This endpoint serves as a critical tool for back-office administrators to maintain oversight of contractor operations, ensure compliance, and make data-driven business decisions regarding contractor partnerships and resource allocation.