# Contractor Attendance Analytics - Comprehensive Site Breakdown

## Overview
**Business Context**: Advanced construction workforce analytics providing detailed site-by-site breakdown for comprehensive contractor performance evaluation. This API delivers enterprise-grade operational intelligence combining attendance metrics with safety, compliance, and operational data across all construction sites where a contractor operates.

**Endpoint**: `GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail`

**Purpose**: Retrieve comprehensive contractor analytics with detailed breakdown by construction site, including attendance metrics, safety assessments, document compliance, emergency incidents, and employee feedback processing. Essential for executive decision-making, operational excellence, and regulatory compliance reporting.

---

## API Specification

### HTTP Method & Path
```
GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | UUID | ✓ | Contractor organization identifier |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `startDate` | Date (ISO 8601) | ✓ | - | Start date for analytics period |
| `dateRangeKeyword` | Enum | ✓ | - | Time period scope: 'daily', 'weekly', 'monthly' |

#### Date Range Keywords
| Keyword | Description | Date Calculation |
|---------|-------------|------------------|
| `daily` | Single day analysis | Start date to start date + 1 day |
| `weekly` | Weekly analysis | Monday of start date week to Sunday |
| `monthly` | Monthly analysis | First day of month to last day of month |

### Request Headers
| Header | Required | Description |
|--------|----------|-------------|
| `Authorization` | ✓ | Bearer token for JWT authentication |

---

## Authentication & Authorization

### Authentication Guards
- **JWTUserGuard**: Validates JWT access token and user existence
- **HealthStatusCheckGuard**: Ensures system health status  
- **EmergencySirenGuard**: Validates emergency system status
- **RoleGuard**: Enforces role-based access control

### Authorization Requirements
Contractor-focused role-based access:

| Resource Type | Required Roles | Hierarchy Strength |
|---------------|----------------|-------------------|
| **Contractor** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 0 (Primary access) |
| **PartnerCompany** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 1 (Parent company access) |

**Access Logic**: Users must have contractor-level permissions or parent company permissions. This endpoint focuses on contractor-wide insights rather than site-specific access controls.

---

## Response Format

### Success Response (200 OK)
```json
[
  {
    "tongPlace": {
      "uuid": "site-uuid-001",
      "name": "Downtown Tower Construction",
      "address": "123 Main St, Downtown City",
      "projectType": "Commercial High-rise",
      "timeZoneLocale": "Asia/Seoul",
      "status": "ACTIVE",
      "startDate": "2024-01-01T00:00:00.000Z",
      "expectedEndDate": "2025-06-30T00:00:00.000Z",
      "totalBudget": 50000000,
      "contractor": {
        "uuid": "contractor-uuid-here",
        "name": "ABC Construction Co."
      }
    },
    "attendanceSum": 1250,
    "firstAttendanceCount": 85,
    "leaveWorkRate": 98.4,
    "partnerCompanyCount": 12,
    "workedPartnerCompany": 11,
    "riskAssessmentDocumentCount": 45,
    "riskAssessmentAdditionalRiskFactors": 23,
    "riskAssessmentTakeActionResult": 19,
    "TBMDocumentCount": 38,
    "emergencySirenCount": 2,
    "employeeFeedBackCount": 67,
    "processedEmployeeFeedBack": 58,
    "processedRate": 86.6,
    "analyticsMetrics": {
      "averageDailyAttendance": 41.7,
      "peakAttendanceDay": 67,
      "attendanceConsistency": 94.2,
      "safetyScore": 97.8,
      "complianceRate": 89.3,
      "operationalEfficiency": 92.1
    },
    "timezonedAnalytics": {
      "localStartDate": "2024-01-01T00:00:00+09:00",
      "localEndDate": "2024-01-31T23:59:59+09:00",
      "workingDaysInPeriod": 22,
      "averageWorkingHoursPerDay": 8.5
    }
  },
  {
    "tongPlace": {
      "uuid": "site-uuid-002", 
      "name": "Residential Complex Phase 2",
      "address": "456 Oak Avenue, Suburban Area",
      "projectType": "Residential",
      "timeZoneLocale": "Asia/Seoul",
      "status": "ACTIVE"
    },
    "attendanceSum": 890,
    "firstAttendanceCount": 42,
    "leaveWorkRate": 99.1,
    "partnerCompanyCount": 8,
    "workedPartnerCompany": 7,
    "riskAssessmentDocumentCount": 32,
    "riskAssessmentAdditionalRiskFactors": 15,
    "riskAssessmentTakeActionResult": 13,
    "TBMDocumentCount": 28,
    "emergencySirenCount": 0,
    "employeeFeedBackCount": 43,
    "processedEmployeeFeedBack": 41,
    "processedRate": 95.3
  }
]
```

### Response Field Descriptions

#### Construction Site Information
| Field | Type | Description |
|-------|------|-------------|
| `tongPlace.uuid` | UUID | Construction site unique identifier |
| `tongPlace.name` | String | Construction project name |
| `tongPlace.address` | String | Construction site physical address |
| `tongPlace.projectType` | String | Type of construction project |
| `tongPlace.timeZoneLocale` | String | Local timezone for the construction site |
| `tongPlace.status` | Enum | Site status (ACTIVE, COMPLETED, SUSPENDED) |
| `tongPlace.startDate` | DateTime | Project start date |
| `tongPlace.expectedEndDate` | DateTime | Expected project completion date |
| `tongPlace.totalBudget` | Number | Total project budget |

#### Attendance Analytics
| Field | Type | Description |
|-------|------|-------------|
| `attendanceSum` | Integer | Total attendance count for the period |
| `firstAttendanceCount` | Integer | Number of first-time attendances |
| `leaveWorkRate` | Float | Percentage of workers who completed shifts safely |

#### Partner Company Metrics
| Field | Type | Description |
|-------|------|-------------|
| `partnerCompanyCount` | Integer | Total partner companies assigned to site |
| `workedPartnerCompany` | Integer | Partner companies with active attendance |

#### Safety & Compliance Documentation
| Field | Type | Description |
|-------|------|-------------|
| `riskAssessmentDocumentCount` | Integer | Number of risk assessment documents |
| `riskAssessmentAdditionalRiskFactors` | Integer | Additional risk factors identified |
| `riskAssessmentTakeActionResult` | Integer | Risk mitigation actions implemented |
| `TBMDocumentCount` | Integer | Tool Box Meeting documents |

#### Emergency & Incident Management
| Field | Type | Description |
|-------|------|-------------|
| `emergencySirenCount` | Integer | Number of emergency siren activations |

#### Employee Feedback & Communication  
| Field | Type | Description |
|-------|------|-------------|
| `employeeFeedBackCount` | Integer | Total employee feedback submissions |
| `processedEmployeeFeedBack` | Integer | Feedback items processed/resolved |
| `processedRate` | Float | Feedback processing completion rate |

#### Enhanced Analytics (Calculated)
| Field | Type | Description |
|-------|------|-------------|
| `analyticsMetrics.averageDailyAttendance` | Float | Average daily workforce size |
| `analyticsMetrics.attendanceConsistency` | Float | Workforce stability percentage |
| `analyticsMetrics.safetyScore` | Float | Composite safety performance score |
| `analyticsMetrics.complianceRate` | Float | Documentation compliance percentage |
| `analyticsMetrics.operationalEfficiency` | Float | Overall operational efficiency score |

---

## Business Logic & Implementation

### Core Functionality
This endpoint implements sophisticated analytics processing:

1. **Date Range Calculation**: Uses `calculateStartAndEndDate` service method to compute precise date ranges based on keyword
2. **Site Discovery**: Queries all construction sites where contractor has activity within date range
3. **Multi-Source Data Aggregation**: Combines data from multiple services:
   - Attendance counts and patterns
   - Partner company participation metrics
   - Safety document compliance
   - Risk assessment and mitigation tracking
   - Emergency incident history
   - Employee feedback processing

4. **Timezone-Aware Processing**: Each site's local timezone is respected for accurate local date calculations

### Service Integration Architecture
```typescript
// Core implementation pattern
const tongPlaceDetailsList = await Promise.all(
  tongPlacesList.map(async (tongPlaceItem) => {
    const tongPlaceUUID = tongPlaceItem.uuid;
    
    // Timezone-aware date calculation
    const localStartDate = moment
      .tz(dateRange.startDate, tongPlaceItem.timeZoneLocale)
      .startOf('day')
      .toDate();
    const localEndDate = moment
      .tz(dateRange.endDate, tongPlaceItem.timeZoneLocale)  
      .endOf('day')
      .toDate();
    
    // Parallel data aggregation from multiple services
    const [
      partnerCompanyCount,
      workedPartnerCompany,
      attendanceCount,
      riskAssessmentDocumentCount,
      tbmDocumentCount,
      riskFactorAndResult,
      emergencySirenCount,
      employeeFeedBackCount
    ] = await Promise.all([
      // Multiple service calls for comprehensive metrics
    ]);
    
    return {
      tongPlace: tongPlaceItem,
      // Aggregated metrics
    };
  })
);
```

### Key Service Dependencies
- **TongPlacesService**: Site discovery and basic information
- **PartnerCompanyJoinToTongPlacesService**: Partner company analytics
- **TongPlaceAttendancesService**: Workforce participation metrics
- **TongPlaceAttendanceCountsService**: Detailed attendance analytics
- **DocumentsService**: Safety and compliance documentation
- **EmergencySirensService**: Emergency incident tracking
- **EmployeeFeedbackService**: Worker communication and feedback

### Performance Optimizations
- **Parallel Processing**: Concurrent service calls using Promise.all
- **Timezone Caching**: Efficient timezone conversion for each site
- **Selective Data Loading**: Only loads data for sites with contractor activity
- **Database Query Optimization**: Indexed queries for date range and contractor filters

---

## Advanced Analytics Processing

### Date Range Processing Logic
```typescript
// Date range calculation service method
calculateStartAndEndDate(params: SetDateRangeWithKeywordDto): {
  startDate: Date;
  endDate: Date;
} {
  const startDate = new Date(params.startDate);
  const range = params.dateRangeKeyword;
  const endDate = new Date(startDate);

  switch (range) {
    case 'daily':
      endDate.setDate(startDate.getDate() + 1);
      break;
    
    case 'weekly':
      const dayOfWeek = startDate.getDay();
      const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      const monday = new Date(startDate);
      monday.setDate(startDate.getDate() + daysToMonday);
      startDate.setTime(monday.getTime());
      endDate.setDate(startDate.getDate() + 6);
      break;
      
    case 'monthly':
      startDate.setDate(1);
      endDate.setMonth(startDate.getMonth() + 1);
      endDate.setDate(0);
      break;
  }
  
  return { startDate, endDate };
}
```

### Multi-Service Data Aggregation
Each site's comprehensive analytics involves:

1. **Partner Company Analysis**:
   - Total assigned partner companies
   - Active partner companies with attendance
   - Partner company performance metrics

2. **Attendance Analytics**:
   - Total attendance sums across date range
   - First-time worker tracking
   - Safety departure rate calculations

3. **Safety Documentation**:
   - Risk assessment document counting
   - Additional risk factor identification  
   - Mitigation action tracking
   - Tool Box Meeting documentation

4. **Emergency Response**:
   - Emergency siren activation history
   - Incident response tracking
   - Safety protocol adherence

5. **Employee Communication**:
   - Feedback submission tracking
   - Processing and resolution rates
   - Communication effectiveness metrics

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid dateRangeKeyword. Use 'daily', 'weekly', or 'monthly'",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired access token",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for detailed contractor analytics",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found or no active construction sites",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

---

## Integration Examples

### Executive Dashboard Integration
```typescript
// TypeScript example for comprehensive analytics processing
interface ContractorSiteAnalytics {
  contractorUUID: string;
  analysisDate: string;
  dateRange: 'daily' | 'weekly' | 'monthly';
}

interface SitePerformanceMetrics {
  siteUUID: string;
  siteName: string;
  performanceScore: number;
  safetyRating: number;
  complianceStatus: string;
  recommendations: string[];
}

const fetchDetailedContractorAnalytics = async (
  request: ContractorSiteAnalytics
): Promise<SitePerformanceMetrics[]> => {
  const response = await fetch(
    `/api/v1/contractor-attendance-counts/contractor/${request.contractorUUID}/each-tong-places-detail?` +
    new URLSearchParams({
      startDate: request.analysisDate,
      dateRangeKeyword: request.dateRange
    }),
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Detailed analytics failed: ${response.status}`);
  }

  const siteDetails = await response.json();
  return processSitePerformanceMetrics(siteDetails);
};

const processSitePerformanceMetrics = (siteDetails: any[]): SitePerformanceMetrics[] => {
  return siteDetails.map(site => {
    const safetyScore = calculateSafetyScore(site);
    const complianceScore = calculateComplianceScore(site);
    const operationalScore = calculateOperationalScore(site);
    
    return {
      siteUUID: site.tongPlace.uuid,
      siteName: site.tongPlace.name,
      performanceScore: (safetyScore + complianceScore + operationalScore) / 3,
      safetyRating: safetyScore,
      complianceStatus: getComplianceStatus(complianceScore),
      recommendations: generateRecommendations(site)
    };
  });
};

const calculateSafetyScore = (site: any): number => {
  const baseScore = site.leaveWorkRate; // Safe departure rate
  const emergencyPenalty = site.emergencySirenCount * 5; // 5 point penalty per incident
  const riskMitigationBonus = (site.riskAssessmentTakeActionResult / 
                               Math.max(site.riskAssessmentAdditionalRiskFactors, 1)) * 10;
  
  return Math.max(0, Math.min(100, baseScore - emergencyPenalty + riskMitigationBonus));
};
```

### Business Intelligence Processing
```python
# Python example for advanced analytics processing
import pandas as pd
import numpy as np
from typing import List, Dict, Any
from datetime import datetime, timedelta

class ComprehensiveContractorAnalytics:
    def __init__(self, site_details: List[Dict[str, Any]]):
        self.sites_data = pd.DataFrame(site_details)
        self.analysis_timestamp = datetime.now()
    
    def generate_executive_summary(self) -> Dict[str, Any]:
        """Generate high-level executive summary across all sites"""
        return {
            'total_sites': len(self.sites_data),
            'total_workforce': self.sites_data['attendanceSum'].sum(),
            'average_safety_score': self._calculate_average_safety_score(),
            'compliance_rate': self._calculate_overall_compliance_rate(),
            'top_performing_sites': self._identify_top_performers(),
            'sites_requiring_attention': self._identify_attention_sites(),
            'operational_recommendations': self._generate_operational_recommendations()
        }
    
    def analyze_cross_site_patterns(self) -> Dict[str, Any]:
        """Identify patterns and correlations across sites"""
        return {
            'workforce_distribution': self._analyze_workforce_distribution(),
            'safety_correlations': self._analyze_safety_correlations(),
            'efficiency_patterns': self._analyze_efficiency_patterns(),
            'seasonal_trends': self._analyze_seasonal_trends()
        }
    
    def generate_risk_assessment(self) -> Dict[str, Any]:
        """Generate comprehensive risk assessment across all sites"""
        return {
            'high_risk_sites': self._identify_high_risk_sites(),
            'emerging_risk_factors': self._identify_emerging_risks(),
            'mitigation_effectiveness': self._assess_mitigation_effectiveness(),
            'recommended_actions': self._recommend_risk_actions()
        }
    
    def _calculate_average_safety_score(self) -> float:
        """Calculate weighted average safety score across sites"""
        total_attendance = self.sites_data['attendanceSum'].sum()
        if total_attendance == 0:
            return 0.0
        
        weighted_scores = []
        for _, site in self.sites_data.iterrows():
            safety_score = self._calculate_site_safety_score(site)
            weight = site['attendanceSum'] / total_attendance
            weighted_scores.append(safety_score * weight)
        
        return sum(weighted_scores)
    
    def _calculate_site_safety_score(self, site: pd.Series) -> float:
        """Calculate safety score for individual site"""
        base_score = site.get('leaveWorkRate', 100)
        emergency_penalty = site.get('emergencySirenCount', 0) * 10
        
        risk_factors = site.get('riskAssessmentAdditionalRiskFactors', 0)
        mitigation_actions = site.get('riskAssessmentTakeActionResult', 0)
        
        mitigation_bonus = (mitigation_actions / max(risk_factors, 1)) * 15
        
        return max(0, min(100, base_score - emergency_penalty + mitigation_bonus))
```

### Mobile App Integration
```swift
// Swift example for mobile executive analytics
import Foundation
import Combine
import SwiftUI

class DetailedContractorAnalyticsService: ObservableObject {
    @Published var siteAnalytics: [SiteAnalytics] = []
    @Published var executiveSummary: ExecutiveSummary?
    @Published var isLoading = false
    
    private var cancellables = Set<AnyCancellable>()
    
    func fetchDetailedAnalytics(
        contractorUUID: String, 
        date: Date, 
        range: DateRangeType
    ) {
        isLoading = true
        
        let formatter = ISO8601DateFormatter()
        let dateString = formatter.string(from: date)
        
        guard let url = URL(string: "\(APIConfig.baseURL)/v1/contractor-attendance-counts/contractor/\(contractorUUID)/each-tong-places-detail") else {
            return
        }
        
        var components = URLComponents(url: url, resolvingAgainstBaseURL: false)
        components?.queryItems = [
            URLQueryItem(name: "startDate", value: dateString),
            URLQueryItem(name: "dateRangeKeyword", value: range.rawValue)
        ]
        
        guard let finalURL = components?.url else { return }
        
        var request = URLRequest(url: finalURL)
        request.setValue("Bearer \(AuthManager.shared.accessToken)", forHTTPHeaderField: "Authorization")
        
        URLSession.shared
            .dataTaskPublisher(for: request)
            .map(\.data)
            .decode(type: [SiteDetailResponse].self, decoder: JSONDecoder())
            .receive(on: DispatchQueue.main)
            .sink(
                receiveCompletion: { [weak self] completion in
                    self?.isLoading = false
                },
                receiveValue: { [weak self] siteDetails in
                    self?.processSiteAnalytics(siteDetails)
                }
            )
            .store(in: &cancellables)
    }
    
    private func processSiteAnalytics(_ siteDetails: [SiteDetailResponse]) {
        siteAnalytics = siteDetails.map { detail in
            SiteAnalytics(
                siteUUID: detail.tongPlace.uuid,
                siteName: detail.tongPlace.name,
                performanceScore: calculatePerformanceScore(detail),
                safetyRating: calculateSafetyRating(detail),
                complianceRate: calculateComplianceRate(detail),
                workforce: detail.attendanceSum,
                riskLevel: calculateRiskLevel(detail)
            )
        }
        
        executiveSummary = generateExecutiveSummary(siteAnalytics)
    }
    
    private func calculatePerformanceScore(_ detail: SiteDetailResponse) -> Double {
        let safetyScore = detail.leaveWorkRate
        let complianceScore = (Double(detail.processedEmployeeFeedBack) / Double(max(detail.employeeFeedBackCount, 1))) * 100
        let efficiencyScore = calculateEfficiencyScore(detail)
        
        return (safetyScore + complianceScore + efficiencyScore) / 3.0
    }
}

enum DateRangeType: String, CaseIterable {
    case daily = "daily"
    case weekly = "weekly"
    case monthly = "monthly"
    
    var displayName: String {
        switch self {
        case .daily: return "Daily"
        case .weekly: return "Weekly"
        case .monthly: return "Monthly"
        }
    }
}
```

---

## Strategic Business Applications

### Executive Decision Support
- **Portfolio Management**: Cross-site performance comparison and resource allocation
- **Strategic Planning**: Identifying high-performing sites for replication strategies
- **Risk Management**: Early warning system for sites requiring intervention
- **Investment Prioritization**: Data-driven decisions for technology and process improvements

### Operational Excellence
- **Best Practice Identification**: Analysis of top-performing sites for knowledge transfer
- **Process Standardization**: Identification of successful operational patterns
- **Quality Assurance**: Continuous monitoring of compliance and safety standards
- **Resource Optimization**: Efficient allocation of specialized personnel and equipment

### Regulatory Compliance
- **Comprehensive Reporting**: Detailed compliance documentation for regulatory bodies
- **Audit Preparation**: Complete audit trails for safety and operational compliance
- **Trend Analysis**: Proactive identification of compliance risks and mitigation strategies
- **Documentation Management**: Centralized tracking of required safety and operational documents

### Competitive Intelligence
- **Market Position**: Comparative analysis of operational efficiency and safety performance
- **Capability Assessment**: Comprehensive evaluation of contractor capabilities across project types
- **Growth Planning**: Data-driven expansion strategies based on performance analytics
- **Partnership Evaluation**: Objective assessment of contractor partnerships and collaborations

---

## Performance & Monitoring

### Performance Metrics
- **Response Time**: Target <2 seconds for typical contractor with 10-15 sites
- **Data Volume**: Efficiently handles contractors with 50+ active construction sites
- **Concurrency**: Supports multiple simultaneous analytics requests
- **Memory Usage**: Optimized for large-scale data aggregation

### Monitoring Alerts
- **Performance Degradation**: Response times exceeding SLA thresholds
- **Data Quality Issues**: Missing or inconsistent data across service integrations
- **Business Anomalies**: Unusual patterns in safety or compliance metrics
- **System Health**: Service dependency failures or timeout issues

### Scalability Considerations
- **Horizontal Scaling**: Service-oriented architecture supports independent scaling
- **Caching Strategy**: Multi-level caching for frequently accessed analytics
- **Database Optimization**: Indexed queries and partitioning for large datasets
- **Background Processing**: Async processing for complex analytical computations

This comprehensive API represents the pinnacle of construction workforce analytics, providing enterprise-level insights that drive operational excellence, safety improvements, and strategic decision-making across the entire construction ecosystem.