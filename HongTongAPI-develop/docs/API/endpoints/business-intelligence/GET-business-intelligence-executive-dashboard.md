# Business Intelligence - Executive Dashboard Analytics

## 1. Endpoint Overview
**Purpose**: Comprehensive executive dashboard analytics for construction industry KPIs  
**Description**: Provides real-time business intelligence metrics including user analytics, construction metrics, financial performance, and operational efficiency indicators.  
**Business Context**: Executive-level reporting for strategic decision-making and regulatory compliance in the Korean construction industry.

## 2. HTTP Method & URL
```http
GET /v1/business-intelligence/executive-dashboard
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization Guards**:
- `JWTBackOfficeAdminGuard` - Back office administrator role required

**Required Role**: Executive/Back Office Administrator  
**Token Type**: Admin Access Token  
**Access Level**: Executive Dashboard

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
| `timeframe` | string | No | Analytics timeframe: 'daily', 'weekly', 'monthly', 'yearly' | 'monthly' |
| `startDate` | string | No | Start date in YYYY-MM-DD format | 30 days ago |
| `endDate` | string | No | End date in YYYY-MM-DD format | today |
| `includeFinancials` | boolean | No | Include financial metrics | true |
| `includeCompliance` | boolean | No | Include regulatory compliance metrics | true |

## 5. Request/Response Examples
### Success Request
```http
GET /v1/business-intelligence/executive-dashboard?timeframe=monthly&includeFinancials=true&includeCompliance=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response (200 OK)
```json
{
  "dashboardData": {
    "period": {
      "startDate": "2025-01-01",
      "endDate": "2025-01-31",
      "timeframe": "monthly"
    },
    "userAnalytics": {
      "totalUsers": 15847,
      "dau": 1247,
      "mau": 8934,
      "yau": 42183,
      "userGrowthRate": 12.5,
      "activeUserRetention": 78.3,
      "newUserAcquisition": 892
    },
    "constructionMetrics": {
      "activeSites": 234,
      "totalContractors": 1847,
      "totalPartnerCompanies": 567,
      "dailyAttendance": 12847,
      "safetyIncidents": 3,
      "safetyIncidentRate": 0.02,
      "documentCompletionRate": 94.7
    },
    "financialPerformance": {
      "revenue": {
        "current": 125000000,
        "previous": 108000000,
        "growth": 15.7,
        "currency": "KRW"
      },
      "subscriptions": {
        "active": 1247,
        "new": 89,
        "churn": 23,
        "churnRate": 1.8
      },
      "averageRevenuePerUser": 100000
    },
    "operationalEfficiency": {
      "systemUptime": 99.97,
      "averageResponseTime": 234,
      "documentProcessingTime": 145,
      "approvalWorkflowTime": 4.2,
      "userSatisfactionScore": 4.6
    },
    "complianceMetrics": {
      "riskAssessmentCompletion": 96.8,
      "safetyEducationCompliance": 94.2,
      "documentApprovalRate": 97.5,
      "regulatoryReportingStatus": "compliant",
      "auditReadiness": "high"
    },
    "industryBenchmarks": {
      "marketPosition": "top-tier",
      "competitiveAdvantage": 23.4,
      "industryGrowthRate": 8.7,
      "marketShare": 15.2
    }
  },
  "recommendations": [
    {
      "category": "user_engagement",
      "priority": "high",
      "message": "User retention has improved 5% this month",
      "actionItems": ["Continue current engagement strategies"]
    },
    {
      "category": "safety_compliance",
      "priority": "medium",
      "message": "Safety incident rate is below industry average",
      "actionItems": ["Maintain current safety protocols"]
    }
  ],
  "trends": {
    "userGrowth": "increasing",
    "revenue": "strong_growth",
    "safety": "stable",
    "compliance": "excellent"
  },
  "alerts": [
    {
      "type": "warning",
      "category": "system_performance",
      "message": "API response time increased 10% this week"
    }
  ]
}
```

### Error Response Examples
#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized - Executive dashboard access required",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient privileges for executive dashboard",
  "error": "Forbidden"
}
```

## 6. Business Logic
### Dashboard Data Aggregation Process
1. **Time Range Calculation**: Calculate analytics period based on parameters
2. **Multi-source Data Collection**: 
   - User analytics from Google Analytics API
   - Construction metrics from database
   - Financial data from subscription/payment systems
   - Compliance metrics from document management system
3. **KPI Calculations**: Calculate industry-specific KPIs
4. **Trend Analysis**: Identify growth patterns and anomalies
5. **Benchmark Comparison**: Compare against industry standards
6. **Alert Generation**: Generate executive alerts for critical metrics

### Key Business Rules
- Executive dashboard access restricted to senior administrators
- Real-time data aggregation from multiple sources
- Korean construction industry compliance requirements
- Financial data privacy and security
- Performance benchmarking against industry standards

## 7. Error Handling
| Code | Scenario | Resolution |
|------|----------|------------|
| 400 | Invalid date range | Check date format and range |
| 401 | Invalid admin token | Refresh executive authentication |
| 403 | Insufficient executive privileges | Verify executive role assignment |
| 429 | Rate limit exceeded | Implement request throttling |
| 500 | Data aggregation failure | Check dependent services |
| 503 | Analytics services unavailable | Monitor service health |

## 8. Database Operations
### Primary Data Sources
- **User Analytics**: Google Analytics API integration
- **MySQL Database**: Construction sites, contractors, attendance data
- **MongoDB**: Document management and compliance data
- **Payment System**: Financial performance metrics
- **Redis Cache**: Performance optimization for dashboard data

### Query Optimization
- Implemented caching for dashboard data (5-minute TTL)
- Aggregation pipelines for complex KPI calculations
- Index optimization for time-range queries

## 9. Integration Points
### External Services
- **Google Analytics API**: User behavior and engagement metrics
- **Toss Payments API**: Financial transaction data
- **AWS Services**: Infrastructure metrics and costs
- **Korean Government APIs**: Regulatory compliance data

### Internal Systems
- **Construction Site Management**: Operational metrics
- **Document Management**: Compliance and approval data
- **User Management**: Account and subscription data
- **Safety Management**: Incident and compliance tracking

## 10. Performance Considerations
- **Target Response Time**: < 2000ms for dashboard data
- **Caching Strategy**: 5-minute cache for aggregated data
- **Rate Limiting**: 60 requests per hour per admin
- **Data Freshness**: Real-time for critical metrics, near-real-time for analytics
- **Pagination**: Not applicable for dashboard overview

### Optimization Techniques
- Pre-aggregated KPI calculations
- Efficient database indexing
- Redis caching for frequently accessed metrics
- Async data collection from multiple sources

## 11. Security & Compliance
### Data Privacy
- **Korean Personal Information Protection Act (PIPA)** compliance
- **Construction Industry Security Standards** adherence
- Executive-level data access logging
- Financial data encryption and secure transmission

### Access Control
- Multi-factor authentication for executive access
- Role-based access control (RBAC)
- Session management and timeout
- Audit trail for all dashboard access

### Regulatory Compliance
- Construction industry reporting requirements
- Financial data handling regulations
- Safety compliance monitoring
- Data retention policies

## 12. Monitoring & Alerts
### Real-time Monitoring
- Dashboard load time monitoring
- Data freshness verification
- API dependency health checks
- Executive alert system for critical metrics

### Performance Metrics
- Dashboard rendering time
- Data aggregation performance
- User engagement with dashboard features
- Executive decision-making impact analysis

## 13. Business Value
### Executive Benefits
- **Strategic Decision Making**: Comprehensive business intelligence
- **Performance Monitoring**: Real-time operational insights
- **Compliance Assurance**: Regulatory requirement tracking
- **Competitive Analysis**: Industry benchmarking and positioning

### ROI Metrics
- Executive time savings through unified dashboard
- Improved decision-making speed and accuracy
- Enhanced compliance monitoring efficiency
- Reduced manual reporting overhead

## 14. Future Enhancements
### Planned Features
- Predictive analytics integration
- Custom KPI configuration
- Export capabilities (PDF/Excel)
- Mobile executive dashboard
- Advanced visualization options

### AI/ML Integration
- Predictive business intelligence
- Anomaly detection for critical metrics
- Automated insight generation
- Trend forecasting and recommendations

---

**Status**: ✅ VERIFIED - Production Ready  
**Last Updated**: 2025-08-29  
**API Version**: v1  
**Documentation Version**: 1.0