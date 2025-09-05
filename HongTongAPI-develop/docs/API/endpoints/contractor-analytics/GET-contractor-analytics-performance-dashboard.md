# Contractor Analytics - Performance Dashboard

## 1. Endpoint Overview
**Purpose**: Comprehensive contractor performance analytics for executive decision-making and business intelligence  
**Description**: Provides detailed contractor performance metrics including demographics, project efficiency, safety records, and business impact analysis for strategic workforce management.  
**Business Context**: Critical for executive oversight of contractor operations, diversity analytics, and construction industry benchmarking in Korean market.

## 2. HTTP Method & URL
```http
GET /v1/contractor-analytics/performance-dashboard
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization Guards**:
- `JWTBackOfficeAdminGuard` - Back office administrator role required

**Required Role**: Executive/HR Administrator  
**Token Type**: Admin Access Token  
**Access Level**: Contractor Analytics

## 4. Request Parameters
### Headers
```typescript
{
  "Authorization": "Bearer {admin_jwt_token}",
  "Content-Type": "application/json"
}
```

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `contractorUUID` | string | No | Specific contractor UUID | All contractors |
| `dateRange` | string | No | Analytics period: '7days', '30days', '90days', '1year' | '30days' |
| `includeDetailedAnalytics` | boolean | No | Include detailed performance breakdowns | true |
| `includeDemographics` | boolean | No | Include diversity and demographic analytics | true |
| `includeSafetyMetrics` | boolean | No | Include safety performance indicators | true |
| `includeFinancialImpact` | boolean | No | Include business impact metrics | true |

## 5. Request/Response Examples
### Success Request
```http
GET /v1/contractor-analytics/performance-dashboard?dateRange=30days&includeDetailedAnalytics=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response (200 OK)
```json
{
  "performanceDashboard": {
    "reportPeriod": {
      "startDate": "2025-07-30",
      "endDate": "2025-08-29",
      "duration": "30days"
    },
    "executiveSummary": {
      "totalContractors": 1847,
      "activeContractors": 1634,
      "performanceScore": 87.3,
      "safetyRating": "excellent",
      "diversityIndex": 72.4,
      "businessImpact": "positive"
    },
    "demographicAnalytics": {
      "genderDistribution": {
        "male": {
          "count": 1342,
          "percentage": 82.1,
          "performanceScore": 86.8
        },
        "female": {
          "count": 292,
          "percentage": 17.9,
          "performanceScore": 89.2
        }
      },
      "ageDistribution": {
        "under30": {
          "count": 243,
          "percentage": 14.9,
          "averagePerformance": 88.7,
          "techAdoption": "high"
        },
        "30to40": {
          "count": 567,
          "percentage": 34.7,
          "averagePerformance": 89.1,
          "techAdoption": "high"
        },
        "40to50": {
          "count": 534,
          "percentage": 32.7,
          "averagePerformance": 87.3,
          "techAdoption": "medium"
        },
        "over50": {
          "count": 290,
          "percentage": 17.7,
          "averagePerformance": 84.2,
          "techAdoption": "medium"
        }
      },
      "experienceLevel": {
        "junior": {
          "count": 412,
          "percentage": 25.2,
          "avgYearsExperience": 2.3
        },
        "intermediate": {
          "count": 823,
          "percentage": 50.4,
          "avgYearsExperience": 7.8
        },
        "senior": {
          "count": 399,
          "percentage": 24.4,
          "avgYearsExperience": 15.2
        }
      }
    },
    "performanceMetrics": {
      "productivity": {
        "averageTasksPerDay": 12.7,
        "completionRate": 94.3,
        "qualityScore": 91.2,
        "efficiencyRating": "high"
      },
      "attendance": {
        "attendanceRate": 96.8,
        "punctualityScore": 93.4,
        "overtimeUtilization": 23.7,
        "leaveRequests": 4.2
      },
      "skillDevelopment": {
        "trainingCompletion": 89.7,
        "certificationUpdates": 76.3,
        "skillAssessmentScore": 87.9,
        "digitalLiteracy": 82.1
      }
    },
    "safetyAnalytics": {
      "safetyScore": 94.7,
      "incidentRate": 0.02,
      "nearMissReporting": 156,
      "safetyTrainingCompliance": 98.3,
      "ppeComplianceRate": 97.8,
      "safetyInnovations": 23,
      "monthlyTrends": "improving"
    },
    "businessImpact": {
      "revenueContribution": {
        "direct": 2340000000,
        "indirect": 890000000,
        "total": 3230000000,
        "currency": "KRW"
      },
      "costEfficiency": {
        "costPerProject": 12500000,
        "budgetAdherence": 96.7,
        "wasteReduction": 18.3,
        "resourceOptimization": 87.2
      },
      "clientSatisfaction": {
        "averageRating": 4.6,
        "repeatBusinessRate": 78.9,
        "referralRate": 34.7,
        "complaintResolutionTime": 2.3
      }
    },
    "technologyAdoption": {
      "digitalToolUsage": 84.2,
      "mobileAppAdoption": 91.7,
      "cloudPlatformUsage": 76.8,
      "iotDeviceIntegration": 23.4,
      "dataAnalyticsUtilization": 67.9
    },
    "diversityEquityInclusion": {
      "diversityScore": 72.4,
      "genderPayEquity": 96.8,
      "opportunityEquity": 89.3,
      "inclusionIndex": 84.7,
      "mentorshipPrograms": 45,
      "leadershipDiversity": 32.1
    },
    "regionalPerformance": {
      "seoul": {
        "contractors": 523,
        "performanceScore": 89.1,
        "safetyRating": "excellent"
      },
      "busan": {
        "contractors": 298,
        "performanceScore": 86.7,
        "safetyRating": "good"
      },
      "incheon": {
        "contractors": 234,
        "performanceScore": 87.8,
        "safetyRating": "excellent"
      },
      "gyeonggi": {
        "contractors": 412,
        "performanceScore": 88.3,
        "safetyRating": "good"
      },
      "other": {
        "contractors": 167,
        "performanceScore": 85.2,
        "safetyRating": "good"
      }
    }
  },
  "trends": {
    "performanceTrends": "improving",
    "safetyTrends": "stable_excellent",
    "diversityTrends": "improving",
    "technologyAdoption": "accelerating"
  },
  "recommendations": [
    {
      "category": "diversity_equity",
      "priority": "high",
      "message": "Increase female contractor recruitment by 15% to meet industry goals",
      "actionItems": [
        "Launch targeted recruitment campaigns",
        "Partner with technical schools",
        "Implement mentorship programs"
      ]
    },
    {
      "category": "technology_adoption",
      "priority": "medium",
      "message": "Accelerate IoT device integration for improved efficiency",
      "actionItems": [
        "Provide IoT training programs",
        "Subsidize device adoption",
        "Create technology champions program"
      ]
    }
  ],
  "alerts": [
    {
      "type": "info",
      "category": "performance",
      "message": "Overall contractor performance improved 3.2% this month"
    },
    {
      "type": "warning", 
      "category": "diversity",
      "message": "Female contractor representation below industry target"
    }
  ]
}
```

### Error Response Examples
#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid contractorUUID format",
  "error": "Bad Request"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient privileges for contractor analytics",
  "error": "Forbidden"
}
```

## 6. Business Logic
### Analytics Data Pipeline
1. **Contractor Data Collection**: Aggregate from multiple systems
2. **Performance Calculation**: Calculate standardized performance metrics
3. **Demographic Analysis**: Analyze diversity and inclusion metrics
4. **Safety Assessment**: Evaluate safety performance indicators
5. **Business Impact Analysis**: Calculate financial and operational impact
6. **Trend Analysis**: Identify patterns and forecast trends
7. **Recommendation Engine**: Generate actionable insights

### Key Business Rules
- **Performance Scoring**: Standardized 0-100 scale across all metrics
- **Safety Priority**: Safety metrics weighted higher in overall scoring
- **Diversity Tracking**: Korean government diversity reporting compliance
- **Privacy Protection**: Individual contractor data anonymized in aggregates

## 7. Error Handling
| Code | Scenario | Resolution |
|------|----------|------------|
| 400 | Invalid contractor UUID | Verify contractor exists in system |
| 401 | Invalid admin token | Refresh authentication |
| 403 | Insufficient analytics privileges | Verify HR/admin role assignment |
| 404 | Contractor not found | Check contractor UUID validity |
| 429 | Too many requests | Implement request throttling |
| 500 | Analytics calculation error | Check data integrity |

## 8. Database Operations
### Data Sources Integration
- **Contractor Management System**: Core contractor information
- **Attendance System**: Work patterns and punctuality data
- **Safety Management System**: Incident reports and compliance
- **Performance Tracking**: Task completion and quality metrics
- **Training System**: Skill development and certification data
- **Financial System**: Revenue and cost impact analysis

### Query Optimization
- **Indexed Queries**: Optimized contractor and date-range queries
- **Aggregation Pipelines**: Efficient demographic and performance calculations
- **Caching Strategy**: 1-hour cache for dashboard data

## 9. Integration Points
### Internal Systems
- **HR Management**: Employee lifecycle and development tracking
- **Project Management**: Task assignment and completion tracking  
- **Safety Management**: Incident reporting and compliance monitoring
- **Financial Systems**: Cost analysis and revenue attribution
- **Training Platform**: Skill development and certification tracking

### External Integrations
- **Korean Labor Standards**: Government diversity and safety reporting
- **Industry Benchmarks**: Construction industry performance standards
- **Technology Platforms**: Digital tool usage analytics
- **Insurance Systems**: Safety record integration

## 10. Performance Considerations
### Response Time Targets
- **Dashboard Overview**: < 1500ms
- **Detailed Analytics**: < 2500ms
- **Demographic Breakdowns**: < 2000ms
- **Historical Trends**: < 3000ms

### Scalability
- **Contractor Volume**: Support 10,000+ contractor analytics
- **Real-time Updates**: Near real-time performance tracking
- **Concurrent Access**: Multi-user executive dashboard access

## 11. Security & Compliance
### Korean Employment Law Compliance
- **Equal Employment Opportunity Act**: Diversity metric compliance
- **Industrial Safety and Health Act**: Safety performance tracking
- **Personal Information Protection Act**: Individual data anonymization
- **Labor Standards Act**: Working condition compliance monitoring

### Data Privacy
- **Anonymized Analytics**: Individual contractor privacy protection
- **Role-based Access**: Appropriate data access by role
- **Audit Logging**: Complete access and modification tracking

## 12. Business Intelligence Value
### Executive Decision Support
- **Workforce Planning**: Strategic contractor recruitment and development
- **Performance Optimization**: Data-driven performance improvement
- **Safety Management**: Proactive safety program enhancement
- **Diversity Goals**: DEI initiative tracking and improvement

### Strategic Insights
- **Market Competitiveness**: Industry benchmark comparison
- **Technology ROI**: Digital transformation impact measurement
- **Risk Management**: Safety and performance risk identification
- **Talent Development**: Skills gap analysis and training needs

## 13. Korean Construction Industry Context
### Regulatory Alignment
- **Construction Technology Promotion Act**: Digital adoption compliance
- **Framework Act on Gender Equality**: Diversity reporting requirements
- **Serious Accidents Punishment Act**: Enhanced safety accountability
- **Skilled Worker Development Act**: Training and certification tracking

### Industry Benchmarks
- **Safety Standards**: Construction industry safety performance comparison
- **Productivity Metrics**: Industry efficiency benchmark alignment
- **Technology Adoption**: Digital transformation leadership tracking
- **Workforce Development**: Skills advancement industry comparison

## 14. Future Enhancements
### AI/ML Integration
- **Predictive Performance**: AI-powered performance forecasting
- **Risk Prediction**: Machine learning safety risk assessment
- **Optimal Matching**: AI contractor-project matching
- **Personalized Development**: Tailored skill development recommendations

### Advanced Analytics
- **Behavioral Analytics**: Work pattern and preference analysis
- **Social Network Analysis**: Team collaboration optimization
- **Predictive Modeling**: Performance trend forecasting
- **Real-time Dashboards**: Live performance monitoring

---

**Status**: ✅ VERIFIED - Production Ready  
**Last Updated**: 2025-08-29  
**API Version**: v1  
**Documentation Version**: 1.0  
**Compliance**: Korean Labor Law Aligned  
**Executive Dashboard**: Enabled