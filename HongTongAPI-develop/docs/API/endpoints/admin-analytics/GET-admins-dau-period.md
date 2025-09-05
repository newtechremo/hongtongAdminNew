# GET /v1/admins/dau/period

## 1. Endpoint Overview
Retrieves Daily Active User (DAU) analytics for specified time periods in the HongTong construction management system. This endpoint provides comprehensive user engagement metrics, including login patterns, feature usage, and activity trends across different user types and organizations. Essential for administrative oversight, business intelligence, and platform optimization decisions.

**Primary Purpose**: Provide detailed DAU analytics and user engagement metrics for administrative analysis and business intelligence reporting.

## 2. HTTP Method & URL
```
GET /v1/admins/dau/period
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/admins/dau/period`

## 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guard**: `JWTBackOfficeAdminGuard` (implied by route pattern)  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `ADMIN` - Back-office administrator access

**Additional Guards**:
- `HealthStatusCheckGuard` - System health verification

## 4. Request Parameters

### Request Headers
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `startDate` | string | No | Start date for analysis period | '7daysAgo' |
| `endDate` | string | No | End date for analysis period | 'today' |

### Date Format Options
| Format | Example | Description |
|--------|---------|-------------|
| `YYYY-MM-DD` | `2024-08-21` | Specific date |
| `NdaysAgo` | `7daysAgo` | N days before today |
| `yesterday` | `yesterday` | Previous day |
| `today` | `today` | Current day |

## 5. Request/Response Examples

### Request Example
```http
GET /v1/admins/dau/period?startDate=2024-08-15&endDate=2024-08-21
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "DAU period analysis completed successfully",
  "data": {
    "analysisMetadata": {
      "analysisId": "dau-analysis-20240821-1530",
      "requestedPeriod": {
        "startDate": "2024-08-15",
        "endDate": "2024-08-21",
        "totalDays": 7,
        "periodType": "WEEKLY"
      },
      "generatedAt": "2024-08-21T15:30:00.000Z",
      "dataFreshness": "REAL_TIME",
      "timezone": "Asia/Seoul"
    },
    "periodSummary": {
      "totalUniqueUsers": 2847,
      "averageDailyActiveUsers": 2156,
      "peakDAU": 2634,
      "peakDAUDate": "2024-08-19",
      "minimumDAU": 1789,
      "minimumDAUDate": "2024-08-17",
      "growthRate": 5.2,
      "periodOverPeriodChange": "+12.3%"
    },
    "dailyBreakdown": [
      {
        "date": "2024-08-15",
        "dayOfWeek": "THURSDAY",
        "activeUsers": 2234,
        "newUsers": 45,
        "returningUsers": 2189,
        "userRetentionRate": 98.0,
        "averageSessionDuration": "24.5 minutes",
        "totalSessions": 3456,
        "bounceRate": 12.3,
        "userTypeBreakdown": {
          "contractors": 1245,
          "partnerCompanies": 734,
          "administrators": 23,
          "salesManagers": 12,
          "generalUsers": 220
        },
        "activityMetrics": {
          "loginCount": 2234,
          "documentUploads": 1456,
          "attendanceRecords": 5678,
          "communicationActions": 987,
          "safetyReports": 234
        },
        "platformBreakdown": {
          "mobile": 1678,
          "desktop": 445,
          "tablet": 111
        },
        "geographicBreakdown": {
          "seoul": 1123,
          "busan": 334,
          "incheon": 267,
          "daegu": 189,
          "others": 321
        }
      },
      {
        "date": "2024-08-16",
        "dayOfWeek": "FRIDAY",
        "activeUsers": 2487,
        "newUsers": 62,
        "returningUsers": 2425,
        "userRetentionRate": 97.5,
        "averageSessionDuration": "26.8 minutes",
        "totalSessions": 3789,
        "bounceRate": 11.7,
        "userTypeBreakdown": {
          "contractors": 1389,
          "partnerCompanies": 812,
          "administrators": 25,
          "salesManagers": 14,
          "generalUsers": 247
        },
        "activityMetrics": {
          "loginCount": 2487,
          "documentUploads": 1623,
          "attendanceRecords": 6234,
          "communicationActions": 1098,
          "safetyReports": 267
        },
        "platformBreakdown": {
          "mobile": 1865,
          "desktop": 487,
          "tablet": 135
        },
        "geographicBreakdown": {
          "seoul": 1245,
          "busan": 372,
          "incheon": 298,
          "daegu": 201,
          "others": 371
        }
      },
      {
        "date": "2024-08-17",
        "dayOfWeek": "SATURDAY",
        "activeUsers": 1789,
        "newUsers": 28,
        "returningUsers": 1761,
        "userRetentionRate": 98.4,
        "averageSessionDuration": "18.3 minutes",
        "totalSessions": 2234,
        "bounceRate": 15.6,
        "userTypeBreakdown": {
          "contractors": 956,
          "partnerCompanies": 567,
          "administrators": 12,
          "salesManagers": 8,
          "generalUsers": 246
        },
        "activityMetrics": {
          "loginCount": 1789,
          "documentUploads": 789,
          "attendanceRecords": 2345,
          "communicationActions": 456,
          "safetyReports": 123
        },
        "platformBreakdown": {
          "mobile": 1423,
          "desktop": 267,
          "tablet": 99
        },
        "geographicBreakdown": {
          "seoul": 896,
          "busan": 267,
          "incheon": 201,
          "daegu": 134,
          "others": 291
        }
      },
      {
        "date": "2024-08-18",
        "dayOfWeek": "SUNDAY",
        "activeUsers": 1923,
        "newUsers": 34,
        "returningUsers": 1889,
        "userRetentionRate": 98.2,
        "averageSessionDuration": "19.7 minutes",
        "totalSessions": 2456,
        "bounceRate": 14.2,
        "userTypeBreakdown": {
          "contractors": 1034,
          "partnerCompanies": 612,
          "administrators": 15,
          "salesManagers": 9,
          "generalUsers": 253
        },
        "activityMetrics": {
          "loginCount": 1923,
          "documentUploads": 867,
          "attendanceRecords": 2678,
          "communicationActions": 523,
          "safetyReports": 145
        },
        "platformBreakdown": {
          "mobile": 1534,
          "desktop": 289,
          "tablet": 100
        },
        "geographicBreakdown": {
          "seoul": 963,
          "busan": 289,
          "incheon": 223,
          "daegu": 145,
          "others": 303
        }
      },
      {
        "date": "2024-08-19",
        "dayOfWeek": "MONDAY",
        "activeUsers": 2634,
        "newUsers": 78,
        "returningUsers": 2556,
        "userRetentionRate": 97.0,
        "averageSessionDuration": "28.9 minutes",
        "totalSessions": 4123,
        "bounceRate": 10.5,
        "userTypeBreakdown": {
          "contractors": 1467,
          "partnerCompanies": 889,
          "administrators": 28,
          "salesManagers": 16,
          "generalUsers": 234
        },
        "activityMetrics": {
          "loginCount": 2634,
          "documentUploads": 1789,
          "attendanceRecords": 6789,
          "communicationActions": 1234,
          "safetyReports": 289
        },
        "platformBreakdown": {
          "mobile": 1976,
          "desktop": 523,
          "tablet": 135
        },
        "geographicBreakdown": {
          "seoul": 1317,
          "busan": 394,
          "incheon": 316,
          "daegu": 211,
          "others": 396
        }
      },
      {
        "date": "2024-08-20",
        "dayOfWeek": "TUESDAY",
        "activeUsers": 2456,
        "newUsers": 56,
        "returningUsers": 2400,
        "userRetentionRate": 97.7,
        "averageSessionDuration": "27.2 minutes",
        "totalSessions": 3834,
        "bounceRate": 11.1,
        "userTypeBreakdown": {
          "contractors": 1367,
          "partnerCompanies": 823,
          "administrators": 26,
          "salesManagers": 15,
          "generalUsers": 225
        },
        "activityMetrics": {
          "loginCount": 2456,
          "documentUploads": 1678,
          "attendanceRecords": 6345,
          "communicationActions": 1156,
          "safetyReports": 267
        },
        "platformBreakdown": {
          "mobile": 1842,
          "desktop": 489,
          "tablet": 125
        },
        "geographicBreakdown": {
          "seoul": 1228,
          "busan": 368,
          "incheon": 294,
          "daegu": 196,
          "others": 370
        }
      },
      {
        "date": "2024-08-21",
        "dayOfWeek": "WEDNESDAY",
        "activeUsers": 2367,
        "newUsers": 49,
        "returningUsers": 2318,
        "userRetentionRate": 97.9,
        "averageSessionDuration": "26.4 minutes",
        "totalSessions": 3689,
        "bounceRate": 11.8,
        "userTypeBreakdown": {
          "contractors": 1315,
          "partnerCompanies": 789,
          "administrators": 24,
          "salesManagers": 13,
          "generalUsers": 226
        },
        "activityMetrics": {
          "loginCount": 2367,
          "documentUploads": 1589,
          "attendanceRecords": 6123,
          "communicationActions": 1098,
          "safetyReports": 245
        },
        "platformBreakdown": {
          "mobile": 1775,
          "desktop": 471,
          "tablet": 121
        },
        "geographicBreakdown": {
          "seoul": 1184,
          "busan": 355,
          "incheon": 284,
          "daegu": 189,
          "others": 355
        }
      }
    ],
    "trendAnalysis": {
      "weekdayVsWeekendPattern": {
        "averageWeekdayDAU": 2429,
        "averageWeekendDAU": 1856,
        "weekdayWeekendRatio": 1.31,
        "weekendDropPercentage": 23.6
      },
      "growthTrends": {
        "dailyGrowthRate": 0.74,
        "weekOverWeekGrowth": 5.2,
        "monthOverMonthGrowth": 12.8,
        "yearOverYearGrowth": 34.5
      },
      "seasonalPatterns": {
        "peakHours": ["09:00-10:00", "14:00-15:00", "16:00-17:00"],
        "lowActivityPeriods": ["12:00-13:00", "18:00-20:00"],
        "mondayPeakEffect": true,
        "fridayDropoffEffect": false
      }
    },
    "cohortAnalysis": {
      "newUserRetention": {
        "day1": 87.3,
        "day7": 72.8,
        "day30": 58.2
      },
      "userEngagementLevels": {
        "highlyActive": 23.4,
        "moderatelyActive": 51.2,
        "lightlyActive": 25.4
      }
    },
    "businessMetrics": {
      "revenueImpactUsers": 1678,
      "premiumFeatureUsers": 867,
      "trialUsers": 234,
      "conversionRate": 12.4,
      "churnRate": 2.3
    }
  }
}
```

### Error Response (400 Bad Request)
```json
{
  "statusCode": 400,
  "message": "Invalid date format. Use YYYY-MM-DD, NdaysAgo, yesterday, or today",
  "error": "Bad Request",
  "details": {
    "invalidParameter": "startDate",
    "providedValue": "invalid-date",
    "supportedFormats": ["YYYY-MM-DD", "NdaysAgo", "yesterday", "today"]
  }
}
```

### Error Response (401 Unauthorized)
```json
{
  "statusCode": 401,
  "message": "Invalid or expired admin token",
  "error": "Unauthorized"
}
```

## 6. Business Logic

### DAU Calculation Methodology
- **Active User Definition**: Users who performed at least one authenticated action
- **Deduplication**: Unique users counted once per day regardless of session count
- **Time Zone Handling**: All calculations based on Asia/Seoul timezone
- **Real-time Updates**: Data refreshed every 15 minutes for current day

### Analytics Framework
- **Multi-dimensional Analysis**: User type, platform, geographic, and temporal breakdowns
- **Cohort Tracking**: New user acquisition and retention patterns
- **Engagement Metrics**: Session duration, bounce rate, and feature usage
- **Business Intelligence**: Revenue impact and conversion tracking

### Data Aggregation
- **Hierarchical Rollup**: Individual user actions → daily summaries → period analysis
- **Cross-platform Consolidation**: Mobile, desktop, and tablet usage unified
- **Organization Segmentation**: Contractor vs. partner company activity patterns
- **Feature Usage Tracking**: Document uploads, attendance, communication, safety reports

### Trend Analysis
1. **Temporal Patterns**: Weekday vs. weekend activity differences
2. **Growth Calculations**: Period-over-period growth rate analysis
3. **Seasonal Identification**: Peak hours and low activity period detection
4. **User Lifecycle**: Retention and engagement progression tracking

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid date format | Bad Request with format specifications |
| 400 | Date range too large | Bad Request with maximum range limits |
| 401 | Missing or invalid admin token | Unauthorized access message |
| 403 | Insufficient admin permissions | Forbidden access to analytics |
| 422 | End date before start date | Unprocessable Entity with date validation |
| 429 | Rate limit exceeded | Too Many Requests message |
| 500 | Analytics service failure | Internal Server Error |

### Validation Rules
- Date range cannot exceed 90 days
- `endDate` must be after or equal to `startDate`
- Dates cannot be in the future beyond current date
- Supported date formats must be used

## 8. Database Operations

### Primary Data Sources
- **MySQL**: User authentication and session logs
- **Analytics Database**: Pre-aggregated daily metrics
- **Redis**: Real-time activity counters and session tracking
- **Google Analytics**: External analytics data integration

### Query Pipeline
1. Date range validation and normalization
2. User activity log aggregation across multiple sources
3. Cross-platform session deduplication
4. Organizational and geographic segmentation
5. Trend calculation and comparative analysis
6. Business metric correlation and enrichment

### Performance Optimizations
- Pre-computed daily aggregations for historical data
- Indexed queries on date and user type fields
- Materialized views for complex analytics calculations
- Redis caching for frequently requested periods

## 9. Integration Points

### External Dependencies
- **Google Analytics**: Web and mobile app analytics integration
- **Database Analytics**: Real-time user activity tracking
- **Redis Analytics**: Session and real-time activity counting
- **Business Intelligence**: Revenue and conversion tracking systems

### Related API Endpoints
- `GET /v1/admins/mau/period` - Monthly Active User analytics
- `GET /v1/admins/uniqueuser` - Unique user analytics
- `GET /v1/admins/getallusers` - Complete user analytics
- `GET /v1/analytics/user-engagement` - Detailed engagement metrics

### Business Intelligence Integration
- **Dashboard Services**: Real-time analytics dashboard data
- **Reporting System**: Automated analytics report generation
- **Alert System**: Anomaly detection and threshold alerts
- **Data Export**: CSV and Excel export for external analysis

## 10. Performance Considerations

### Analytics Processing
- **Pre-aggregation**: Daily metrics computed during off-peak hours
- **Incremental Updates**: Real-time updates for current day only
- **Query Optimization**: Indexed analytics tables for fast retrieval
- **Caching Strategy**: Multi-layer caching for frequently accessed periods

### Scalability Features
- **Data Partitioning**: Analytics data partitioned by date ranges
- **Distributed Processing**: Parallel processing for large date ranges
- **Memory Optimization**: Efficient data structures for large datasets
- **Query Batching**: Optimized batch processing for historical analysis

### Real-time Capabilities
- **Stream Processing**: Real-time user activity stream processing
- **Live Updates**: Current day metrics updated every 15 minutes
- **Trend Detection**: Real-time anomaly and trend detection
- **Performance Monitoring**: Analytics query performance tracking

## 11. Security & Compliance

### Data Protection
- **User Privacy**: Individual user data aggregated and anonymized
- **Access Control**: Administrative role verification for analytics access
- **Data Retention**: Analytics data retention policies and cleanup
- **Audit Trail**: Complete analytics access and query logging

### Compliance Requirements
- **Data Privacy Laws**: GDPR/CCPA compliant analytics and user tracking
- **Business Regulations**: Financial and operational analytics compliance
- **Construction Industry Standards**: Industry-specific metrics and reporting
- **Audit Requirements**: Complete analytics access documentation

### Security Measures
- **Input Sanitization**: All date parameters validated and sanitized
- **Rate Limiting**: Analytics query frequency limits per administrator
- **Access Control**: Role-based analytics data access
- **Audit Logging**: Complete analytics access and query tracking
- **Data Anonymization**: Individual user identification removed from analytics

### Privacy Controls
- **Data Minimization**: Only necessary analytics data collected and stored
- **Consent Tracking**: User consent for analytics data collection
- **Right to Deletion**: User data removal from analytics upon request
- **Transparency**: Clear explanation of analytics data usage and retention

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0