# GET /v1/admins/uniqueuser

## 1. Endpoint Overview
Retrieves unique active user analytics for specified time periods in the HongTong construction management system. This endpoint provides comprehensive analysis of unique user engagement, including first-time users, returning users, user lifecycle patterns, and cross-platform usage analytics. Essential for understanding user base growth, retention patterns, and platform effectiveness across the construction industry ecosystem.

**Primary Purpose**: Provide detailed unique user analytics and engagement patterns for administrative analysis, user acquisition tracking, and platform optimization strategies.

## 2. HTTP Method & URL
```
GET /v1/admins/uniqueuser
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/admins/uniqueuser`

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
GET /v1/admins/uniqueuser?startDate=2024-08-01&endDate=2024-08-21
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Unique user analysis completed successfully",
  "data": {
    "analysisMetadata": {
      "analysisId": "unique-user-analysis-20240821-1600",
      "requestedPeriod": {
        "startDate": "2024-08-01",
        "endDate": "2024-08-21",
        "totalDays": 21,
        "periodType": "MONTHLY"
      },
      "generatedAt": "2024-08-21T16:00:00.000Z",
      "dataFreshness": "REAL_TIME",
      "timezone": "Asia/Seoul"
    },
    "uniqueUserSummary": {
      "totalUniqueUsers": 5847,
      "newUsers": 892,
      "returningUsers": 4955,
      "userGrowthRate": 18.0,
      "newUserPercentage": 15.3,
      "returningUserPercentage": 84.7,
      "averageUsersPerDay": 278,
      "peakUniqueUsersDay": "2024-08-19",
      "peakUniqueUsersCount": 2634
    },
    "userCohortAnalysis": {
      "newUserCohorts": [
        {
          "cohortMonth": "2024-08",
          "newUsers": 892,
          "retentionRates": {
            "day1": 89.2,
            "day7": 76.4,
            "day14": 68.1,
            "day30": 58.9
          },
          "engagementScore": 7.8,
          "averageSessionsPerUser": 12.4,
          "conversionToActiveUser": 73.2
        },
        {
          "cohortMonth": "2024-07",
          "newUsers": 1247,
          "retentionRates": {
            "day1": 91.5,
            "day7": 78.9,
            "day14": 71.3,
            "day30": 62.4
          },
          "engagementScore": 8.1,
          "averageSessionsPerUser": 15.7,
          "conversionToActiveUser": 76.8
        },
        {
          "cohortMonth": "2024-06",
          "newUsers": 1034,
          "retentionRates": {
            "day1": 88.7,
            "day7": 74.2,
            "day14": 65.8,
            "day30": 56.3
          },
          "engagementScore": 7.5,
          "averageSessionsPerUser": 14.2,
          "conversionToActiveUser": 69.4
        }
      ],
      "overallRetentionTrends": {
        "improvingRetention": true,
        "retentionGrowthRate": 4.2,
        "churnRate": 8.7,
        "customerLifetimeValue": "94.5 days"
      }
    },
    "userTypeBreakdown": {
      "contractors": {
        "uniqueUsers": 2634,
        "percentage": 45.1,
        "newUsers": 387,
        "returningUsers": 2247,
        "averageEngagement": "High",
        "topFeatures": ["attendance_tracking", "worker_management", "safety_reports"]
      },
      "partnerCompanies": {
        "uniqueUsers": 1789,
        "percentage": 30.6,
        "newUsers": 298,
        "returningUsers": 1491,
        "averageEngagement": "High",
        "topFeatures": ["project_collaboration", "document_sharing", "team_management"]
      },
      "generalUsers": {
        "uniqueUsers": 967,
        "percentage": 16.5,
        "newUsers": 156,
        "returningUsers": 811,
        "averageEngagement": "Medium",
        "topFeatures": ["attendance_checkin", "safety_education", "announcements"]
      },
      "administrators": {
        "uniqueUsers": 289,
        "percentage": 4.9,
        "newUsers": 34,
        "returningUsers": 255,
        "averageEngagement": "Very High",
        "topFeatures": ["user_management", "analytics", "system_configuration"]
      },
      "salesManagers": {
        "uniqueUsers": 168,
        "percentage": 2.9,
        "newUsers": 17,
        "returningUsers": 151,
        "averageEngagement": "High",
        "topFeatures": ["client_management", "partnership_tools", "sales_reporting"]
      }
    },
    "platformUsageAnalysis": {
      "mobileApp": {
        "uniqueUsers": 4389,
        "percentage": 75.1,
        "newUsers": 678,
        "dailyActiveRate": 68.2,
        "averageSessionDuration": "18.4 minutes",
        "primaryUseCases": ["attendance", "safety_check", "communication"]
      },
      "webPlatform": {
        "uniqueUsers": 2156,
        "percentage": 36.9,
        "newUsers": 234,
        "dailyActiveRate": 45.3,
        "averageSessionDuration": "34.7 minutes",
        "primaryUseCases": ["project_management", "reporting", "administration"]
      },
      "crossPlatformUsers": {
        "uniqueUsers": 1698,
        "percentage": 29.1,
        "engagementIncrease": "+47%",
        "featureAdoptionRate": 82.4
      }
    },
    "geographicDistribution": {
      "seoul": {
        "uniqueUsers": 2339,
        "percentage": 40.0,
        "newUsers": 356,
        "growthRate": 15.2,
        "topIndustries": ["commercial_construction", "residential", "infrastructure"]
      },
      "busan": {
        "uniqueUsers": 876,
        "percentage": 15.0,
        "newUsers": 134,
        "growthRate": 18.7,
        "topIndustries": ["port_construction", "industrial", "marine"]
      },
      "incheon": {
        "uniqueUsers": 698,
        "percentage": 11.9,
        "newUsers": 98,
        "growthRate": 14.0,
        "topIndustries": ["airport_construction", "logistics", "manufacturing"]
      },
      "daegu": {
        "uniqueUsers": 567,
        "percentage": 9.7,
        "newUsers": 87,
        "growthRate": 19.3,
        "topIndustries": ["textile_industry", "automotive", "electronics"]
      },
      "others": {
        "uniqueUsers": 1367,
        "percentage": 23.4,
        "newUsers": 217,
        "growthRate": 20.1,
        "topIndustries": ["rural_construction", "renewable_energy", "agriculture"]
      }
    },
    "userEngagementMetrics": {
      "engagementLevels": {
        "highlyEngaged": {
          "users": 1754,
          "percentage": 30.0,
          "criteria": "5+ sessions per week, 20+ minutes per session",
          "features": "Advanced feature adoption >70%"
        },
        "moderatelyEngaged": {
          "users": 2339,
          "percentage": 40.0,
          "criteria": "2-4 sessions per week, 10-20 minutes per session",
          "features": "Core feature adoption >50%"
        },
        "lightlyEngaged": {
          "users": 1462,
          "percentage": 25.0,
          "criteria": "1-2 sessions per week, <10 minutes per session",
          "features": "Basic feature adoption >30%"
        },
        "dormant": {
          "users": 292,
          "percentage": 5.0,
          "criteria": "<1 session per week or no activity in 7+ days",
          "features": "Minimal feature adoption <20%"
        }
      },
      "featureAdoption": {
        "attendanceTracking": {
          "adoptionRate": 89.3,
          "uniqueUsers": 5221,
          "averageUsageFrequency": "Daily"
        },
        "documentManagement": {
          "adoptionRate": 76.8,
          "uniqueUsers": 4490,
          "averageUsageFrequency": "Weekly"
        },
        "safetyReporting": {
          "adoptionRate": 68.4,
          "uniqueUsers": 3999,
          "averageUsageFrequency": "Weekly"
        },
        "teamCommunication": {
          "adoptionRate": 72.1,
          "uniqueUsers": 4215,
          "averageUsageFrequency": "Daily"
        },
        "projectManagement": {
          "adoptionRate": 54.2,
          "uniqueUsers": 3169,
          "averageUsageFrequency": "Bi-weekly"
        }
      }
    },
    "userLifecycleAnalysis": {
      "acquisitionChannels": {
        "organicSearch": {
          "uniqueUsers": 2045,
          "percentage": 35.0,
          "conversionRate": 23.4,
          "costPerAcquisition": 15600
        },
        "referrals": {
          "uniqueUsers": 1754,
          "percentage": 30.0,
          "conversionRate": 34.7,
          "costPerAcquisition": 8900
        },
        "directTraffic": {
          "uniqueUsers": 1169,
          "percentage": 20.0,
          "conversionRate": 28.9,
          "costPerAcquisition": 12300
        },
        "partnerships": {
          "uniqueUsers": 584,
          "percentage": 10.0,
          "conversionRate": 42.1,
          "costPerAcquisition": 6700
        },
        "advertising": {
          "uniqueUsers": 295,
          "percentage": 5.0,
          "conversionRate": 18.6,
          "costPerAcquisition": 23400
        }
      },
      "activationMetrics": {
        "timeToFirstValue": "2.3 days",
        "activationRate": 78.6,
        "keyActivationEvents": [
          "first_attendance_checkin",
          "profile_completion",
          "team_invitation_acceptance"
        ],
        "activationBarriers": [
          "complex_initial_setup",
          "missing_team_invitation",
          "insufficient_onboarding"
        ]
      }
    },
    "trendAnalysis": {
      "monthlyGrowthTrend": {
        "userGrowthRate": 18.0,
        "accelerationFactor": 1.23,
        "seasonalPatterns": "Summer growth peak",
        "projectedGrowth": "22.5% next month"
      },
      "churnAnalysis": {
        "overallChurnRate": 8.7,
        "newUserChurnRate": 12.4,
        "returningUserChurnRate": 7.9,
        "churnReasons": [
          "project_completion",
          "seasonal_workforce_reduction",
          "platform_migration"
        ]
      },
      "retentionTrends": {
        "improvingRetention": true,
        "retentionGrowthRate": 4.2,
        "bestPerformingCohort": "2024-07",
        "retentionStrategies": [
          "enhanced_onboarding",
          "gamification_features",
          "community_building"
        ]
      }
    },
    "businessImpactMetrics": {
      "revenueContribution": {
        "totalRevenue": 2847500000,
        "averageRevenuePerUser": 487000,
        "premiumUserPercentage": 34.2,
        "conversionToPremium": 12.8
      },
      "customerLifetimeValue": {
        "averageCLV": 1245000,
        "highValueUsers": 23.4,
        "clvGrowthRate": 15.7,
        "paybackPeriod": "4.2 months"
      }
    }
  }
}
```

### Error Response (400 Bad Request)
```json
{
  "statusCode": 400,
  "message": "Invalid date range. Maximum analysis period is 365 days.",
  "error": "Bad Request",
  "details": {
    "requestedDays": 400,
    "maximumAllowed": 365,
    "startDate": "2023-08-01",
    "endDate": "2024-08-21"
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

### Unique User Definition
- **User Deduplication**: Users counted once regardless of multiple sessions or devices
- **Cross-platform Unification**: Mobile and web sessions linked to single user identity
- **Time Period Scoping**: Unique users calculated within specified date range
- **Activity Threshold**: Minimum authenticated action required for inclusion

### Cohort Analysis Framework
- **Acquisition Cohorts**: Users grouped by registration month for retention tracking
- **Retention Calculation**: Percentage of users returning after specific time periods
- **Engagement Scoring**: Multi-factor engagement assessment based on usage patterns
- **Lifecycle Tracking**: Complete user journey from acquisition to churn or retention

### User Segmentation
- **Role-based Analysis**: Contractors, partner companies, admins, sales managers, general users
- **Geographic Segmentation**: Regional distribution and growth patterns
- **Platform Usage**: Mobile-first vs. web-centric user behavior patterns
- **Engagement Levels**: Highly engaged, moderate, light, and dormant user classifications

### Advanced Analytics
1. **Cross-platform Behavior**: Multi-device usage patterns and preferences
2. **Feature Adoption**: Progressive feature discovery and utilization
3. **Churn Prediction**: Early warning indicators for user attrition
4. **Value Segmentation**: Revenue contribution and customer lifetime value analysis

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid date format | Bad Request with format specifications |
| 400 | Date range exceeds maximum | Bad Request with range limitations |
| 400 | End date before start date | Bad Request with date validation |
| 401 | Missing or invalid admin token | Unauthorized access message |
| 403 | Insufficient admin permissions | Forbidden access to user analytics |
| 422 | Invalid date parameters | Unprocessable Entity with parameter errors |
| 429 | Rate limit exceeded | Too Many Requests message |
| 500 | Analytics computation failure | Internal Server Error |

### Validation Rules
- Date range cannot exceed 365 days for detailed analysis
- `endDate` must be after or equal to `startDate`
- Dates cannot be in the future beyond current date
- Minimum date range is 1 day for meaningful analysis

## 8. Database Operations

### Primary Data Sources
- **User Database**: Complete user registration and profile data
- **Session Logs**: Authentication and activity tracking across platforms
- **Analytics Warehouse**: Pre-computed user metrics and cohort data
- **Revenue Database**: Payment and subscription information

### Analysis Pipeline
1. User identification and deduplication across platforms
2. Activity log aggregation and session unification
3. Cohort definition and retention calculation
4. Geographic and demographic segmentation
5. Engagement scoring and lifecycle classification
6. Revenue attribution and business impact calculation

### Performance Optimizations
- Pre-computed cohort analyses updated daily
- Indexed user activity queries for fast retrieval
- Materialized views for complex user segmentation
- Distributed processing for large-scale unique user calculations

## 9. Integration Points

### External Dependencies
- **User Identity Service**: Cross-platform user identification and linking
- **Analytics Pipeline**: Real-time user activity stream processing
- **Revenue System**: Payment and subscription data integration
- **Geographic Services**: Location-based user segmentation

### Related API Endpoints
- `GET /v1/admins/dau/period` - Daily Active User analytics
- `GET /v1/admins/mau/period` - Monthly Active User analytics
- `GET /v1/admins/user-retention` - Detailed retention analysis
- `GET /v1/analytics/cohort-analysis` - Advanced cohort analytics

### Business Intelligence Integration
- **Customer Success Platforms**: User health scoring and intervention triggers
- **Marketing Analytics**: User acquisition channel effectiveness
- **Product Analytics**: Feature adoption and user journey optimization
- **Revenue Operations**: Customer lifetime value and pricing optimization

## 10. Performance Considerations

### Analytics Processing
- **Batch Processing**: Nightly computation of complex user analytics
- **Incremental Updates**: Real-time updates for current period metrics
- **Distributed Computing**: Parallel processing for large user datasets
- **Memory Optimization**: Efficient data structures for user segmentation

### Query Optimization
- **Pre-aggregation**: Common analytics pre-computed and cached
- **Index Strategy**: Optimized database indexes for user query patterns
- **Query Batching**: Efficient batch processing for historical analysis
- **Cache Hierarchies**: Multi-layer caching for frequently accessed metrics

### Scalability Architecture
- **Data Partitioning**: User data partitioned by time periods and regions
- **Horizontal Scaling**: Distributed analytics processing across clusters
- **Load Balancing**: Request distribution across analytics servers
- **Resource Management**: Dynamic resource allocation based on query complexity

## 11. Security & Compliance

### Data Protection
- **User Privacy**: Individual user data anonymized in aggregate analytics
- **Access Control**: Strict administrative role verification
- **Data Retention**: Analytics data retention policies and automated cleanup
- **Audit Trail**: Complete analytics access and computation logging

### Privacy Compliance
- **Data Minimization**: Only necessary user data included in analytics
- **Consent Management**: User consent tracking for analytics data usage
- **Right to Deletion**: User data removal from analytics upon request
- **Transparency**: Clear disclosure of analytics data collection and usage

### Compliance Requirements
- **Data Privacy Laws**: GDPR/CCPA compliant user analytics and tracking
- **Business Regulations**: Financial and operational analytics compliance
- **Construction Industry Standards**: Industry-specific user metrics
- **Audit Requirements**: Complete analytics methodology documentation

### Security Measures
- **Input Sanitization**: All parameters validated for security and privacy
- **Rate Limiting**: Analytics query frequency limits per administrator
- **Access Control**: Role-based analytics data access with audit logging
- **Data Encryption**: User analytics data encrypted at rest and in transit
- **Anonymization**: Individual user identification removed from analytics results

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0