# Contractor Attendance Analytics - All Construction Sites

## Overview
**Business Context**: Multi-site contractor performance analytics for comprehensive workforce management. This API aggregates attendance data across all construction sites where a specific contractor operates, providing executive-level business intelligence and operational oversight for construction organizations.

**Endpoint**: `GET /v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}`

**Purpose**: Retrieve paginated attendance count data for a contractor across all their active construction sites within a specified date range. Critical for enterprise-level contractor performance analysis, cross-site resource management, and strategic business intelligence.

---

## API Specification

### HTTP Method & Path
```
GET /v1/contractor-attendance-counts/all-tong-places/contractor/{contractorUUID}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | UUID | ✓ | Contractor organization identifier |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `startDate` | Date (ISO 8601) | ✓ | - | Start date for analytics period (UTC-0) |
| `endDate` | Date (ISO 8601) | ✓ | - | End date for analytics period (UTC-0) |
| `page` | Integer | ✗ | 0 | Page number (0-indexed) |
| `count` | Integer | ✗ | 10 | Items per page |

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
Simplified role-based access for contractor-wide analytics:

| Resource Type | Required Roles | Hierarchy Strength |
|---------------|----------------|-------------------|
| **Contractor** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 0 (Primary access) |
| **PartnerCompany** | ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER | 1 (Parent company access) |

**Access Logic**: Users must have contractor-level permissions or parent company permissions with sufficient role authority. TongPlace-level permissions are not evaluated for cross-site analytics.

---

## Response Format

### Success Response (200 OK)
```json
{
  "contractorAttendanceCount": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "targetDay": "2024-01-15T00:00:00.000Z",
      "targetDayUTC": "2024-01-15T00:00:00.000Z",
      "counting": 156,
      "administratorCounting": 23,
      "commonMemberCounting": 133,
      "firstAttendanceAdministratorCounting": 4,
      "firstAttendanceCommonMemberCounting": 12,
      "elderlyAdministratorCounting": 3,
      "elderlyCommonMemberCounting": 8,
      "leaveWorkCounting": 148,
      "leaveWorkAdministratorCounting": 22,
      "leaveWorkCommonMemberCounting": 126,
      "leaveWorkAdministratorAccidentCounting": 0,
      "leaveWorkCommonMemberAccidentCounting": 1,
      "standbyAttendanceCounting": 8,
      "contractor": {
        "uuid": "contractor-uuid-here",
        "name": "ABC Construction Co.",
        "businessRegisterNumber": "123-45-67890",
        "totalActiveSites": 7,
        "establishedDate": "2015-03-20T00:00:00.000Z"
      },
      "aggregatedMetrics": {
        "totalSitesWorked": 5,
        "averageAttendancePerSite": 31.2,
        "safetyIncidentRate": 0.007,
        "newWorkerOnboardingRate": 0.077
      },
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T18:30:00.000Z"
    }
  ],
  "count": 45,
  "summary": {
    "totalDaysAnalyzed": 45,
    "averageDailyAttendance": 142.3,
    "peakAttendanceDay": "2024-01-22T00:00:00.000Z",
    "peakAttendanceCount": 187,
    "totalUniqueSites": 8,
    "safetyMetrics": {
      "totalIncidents": 3,
      "incidentRate": 0.0021,
      "safeWorkDays": 42
    }
  }
}
```

### Response Field Descriptions

#### Aggregated Attendance Metrics
| Field | Type | Description |
|-------|------|-------------|
| `counting` | Integer | Total attendance across all sites for the day |
| `administratorCounting` | Integer | Total administrators across all sites |
| `commonMemberCounting` | Integer | Total workers across all sites |
| `firstAttendanceAdministratorCounting` | Integer | New administrator first-time attendance |
| `firstAttendanceCommonMemberCounting` | Integer | New worker first-time attendance |
| `elderlyAdministratorCounting` | Integer | Elderly administrator attendance |
| `elderlyCommonMemberCounting` | Integer | Elderly worker attendance |
| `leaveWorkCounting` | Integer | Total departures across all sites |
| `leaveWorkAdministratorAccidentCounting` | Integer | Administrator accident departures |
| `leaveWorkCommonMemberAccidentCounting` | Integer | Worker accident departures |
| `standbyAttendanceCounting` | Integer | Pending approval attendance count |

#### Enhanced Contractor Information
| Field | Type | Description |
|-------|------|-------------|
| `contractor.totalActiveSites` | Integer | Number of currently active construction sites |
| `contractor.establishedDate` | DateTime | Contractor establishment date |

#### Cross-Site Analytics
| Field | Type | Description |
|-------|------|-------------|
| `aggregatedMetrics.totalSitesWorked` | Integer | Number of sites with attendance on this day |
| `aggregatedMetrics.averageAttendancePerSite` | Float | Average attendance per active site |
| `aggregatedMetrics.safetyIncidentRate` | Float | Incident rate (incidents/total attendance) |
| `aggregatedMetrics.newWorkerOnboardingRate` | Float | New worker ratio (new workers/total workers) |

#### Summary Statistics
| Field | Type | Description |
|-------|------|-------------|
| `summary.totalDaysAnalyzed` | Integer | Number of days in the analysis period |
| `summary.averageDailyAttendance` | Float | Average daily attendance across period |
| `summary.peakAttendanceDay` | DateTime | Date with highest attendance |
| `summary.peakAttendanceCount` | Integer | Maximum single-day attendance |
| `summary.totalUniqueSites` | Integer | Total unique sites with activity |
| `summary.safetyMetrics` | Object | Aggregated safety statistics |

---

## Business Logic & Implementation

### Core Functionality
1. **Cross-Site Aggregation**: Combines attendance counts from all construction sites where the contractor operates
2. **Date Range Processing**: 
   - Input dates normalized to start/end of day
   - Uses `targetDay` field (not `targetDayUTC`) for broader site coverage
3. **Performance Optimization**: 
   - Single database query with contractor UUID filter
   - No TongPlace UUID constraints for maximum coverage
4. **Statistical Analysis**: Real-time calculation of cross-site performance metrics

### Key Implementation Differences
Unlike single-site analytics, this endpoint:
- **Broader Query Scope**: Queries all sites without TongPlace filtering
- **Aggregated Metrics**: Provides cross-site performance indicators
- **Enhanced Business Intelligence**: Includes contractor-level KPIs
- **Simplified Authorization**: Only contractor/partner company permissions required

### Service Method: `getOnlyContractorAttendanceCountsWithRange`
```typescript
// Core query logic
const findManyOption: FindManyOptions<ContractorAttendanceCount> = {
  select: ContractorAttendanceCountWithPK,
  where: {
    targetDay: And(
      MoreThanOrEqual(query.startDate),
      LessThan(query.endDate),
    ),
    contractor: params.contractorUUID,
    // Note: No tongPlace filter for all-sites analytics
  },
  skip: GetPageNo(query.page) * pageItemCount,
  take: pageItemCount,
  order: { targetDay: 'DESC' },
};
```

### Performance Considerations
- **Database Indexing**: Optimized on contractor UUID and targetDay
- **Memory Management**: Paginated results for large contractors
- **Query Efficiency**: Single contractor filter reduces query complexity
- **Caching Strategy**: Redis caching for frequently accessed contractor analytics

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid date format or contractor UUID",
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
  "message": "Insufficient permissions for contractor-wide analytics",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found or no attendance data",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

---

## Integration Examples

### Executive Dashboard Integration
```javascript
// TypeScript example for executive analytics dashboard
interface CrossSiteAnalyticsRequest {
  contractorUUID: string;
  startDate: string;
  endDate: string;
  page?: number;
  count?: number;
}

interface ContractorKPIs {
  totalWorkforce: number;
  activeSites: number;
  safetyScore: number;
  productivityIndex: number;
  complianceRate: number;
}

const fetchContractorKPIs = async (request: CrossSiteAnalyticsRequest): Promise<ContractorKPIs> => {
  const response = await fetch(
    `/api/v1/contractor-attendance-counts/all-tong-places/contractor/${request.contractorUUID}?` +
    new URLSearchParams({
      startDate: request.startDate,
      endDate: request.endDate,
      page: (request.page || 0).toString(),
      count: (request.count || 50).toString()
    }),
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Cross-site analytics failed: ${response.status}`);
  }

  const data = await response.json();
  
  return calculateContractorKPIs(data);
};

const calculateContractorKPIs = (analyticsData: any): ContractorKPIs => {
  const { contractorAttendanceCount, summary } = analyticsData;
  
  return {
    totalWorkforce: summary.averageDailyAttendance,
    activeSites: summary.totalUniqueSites,
    safetyScore: Math.max(0, (1 - summary.safetyMetrics.incidentRate) * 100),
    productivityIndex: calculateProductivityIndex(contractorAttendanceCount),
    complianceRate: calculateComplianceRate(contractorAttendanceCount)
  };
};
```

### Business Intelligence Processing
```python
# Python example for data analytics processing
import pandas as pd
import numpy as np
from typing import Dict, List, Any

class ContractorAnalyticsProcessor:
    def __init__(self, api_data: Dict[str, Any]):
        self.raw_data = api_data
        self.attendance_df = pd.DataFrame(api_data['contractorAttendanceCount'])
    
    def calculate_workforce_trends(self) -> Dict[str, float]:
        """Calculate workforce growth and stability metrics"""
        return {
            'growth_rate': self._calculate_growth_rate(),
            'stability_index': self._calculate_stability_index(),
            'retention_rate': self._calculate_retention_rate(),
            'productivity_score': self._calculate_productivity_score()
        }
    
    def generate_safety_report(self) -> Dict[str, Any]:
        """Generate comprehensive safety analysis"""
        return {
            'incident_frequency': self._calculate_incident_frequency(),
            'safety_compliance_score': self._calculate_safety_score(),
            'high_risk_periods': self._identify_risk_periods(),
            'recommendations': self._generate_safety_recommendations()
        }
    
    def _calculate_growth_rate(self) -> float:
        """Calculate workforce growth rate over period"""
        if len(self.attendance_df) < 2:
            return 0.0
        
        initial = self.attendance_df.iloc[0]['counting']
        final = self.attendance_df.iloc[-1]['counting']
        
        return ((final - initial) / initial) * 100 if initial > 0 else 0.0
```

### Mobile Executive App Integration
```swift
// Swift example for mobile executive dashboard
import Foundation
import Combine

class ContractorAnalyticsService: ObservableObject {
    @Published var crossSiteMetrics: CrossSiteMetrics?
    @Published var isLoading = false
    @Published var error: String?
    
    private var cancellables = Set<AnyCancellable>()
    
    func fetchCrossSiteAnalytics(contractorUUID: String, dateRange: DateRange) {
        isLoading = true
        error = nil
        
        guard let url = buildAnalyticsURL(contractorUUID: contractorUUID, dateRange: dateRange) else {
            error = "Invalid URL configuration"
            isLoading = false
            return
        }
        
        var request = URLRequest(url: url)
        request.setValue("Bearer \(AuthManager.shared.accessToken)", forHTTPHeaderField: "Authorization")
        
        URLSession.shared
            .dataTaskPublisher(for: request)
            .map(\.data)
            .decode(type: ContractorAnalyticsResponse.self, decoder: JSONDecoder())
            .receive(on: DispatchQueue.main)
            .sink(
                receiveCompletion: { [weak self] completion in
                    self?.isLoading = false
                    if case .failure(let error) = completion {
                        self?.error = error.localizedDescription
                    }
                },
                receiveValue: { [weak self] response in
                    self?.crossSiteMetrics = self?.processCrossSiteMetrics(response)
                }
            )
            .store(in: &cancellables)
    }
    
    private func processCrossSiteMetrics(_ response: ContractorAnalyticsResponse) -> CrossSiteMetrics {
        return CrossSiteMetrics(
            totalWorkforce: response.summary.averageDailyAttendance,
            activeSites: response.summary.totalUniqueSites,
            safetyScore: calculateSafetyScore(response.summary.safetyMetrics),
            performanceIndex: calculatePerformanceIndex(response.contractorAttendanceCount)
        )
    }
}
```

---

## Strategic Business Intelligence Use Cases

### Executive Decision Making
- **Resource Allocation**: Cross-site workforce distribution and optimization
- **Risk Management**: Enterprise-wide safety performance and incident analysis
- **Growth Planning**: Capacity analysis for new project acquisitions
- **Performance Benchmarking**: Contractor efficiency across different site types

### Operational Excellence
- **Multi-Site Coordination**: Workforce balancing and resource sharing
- **Quality Assurance**: Consistency monitoring across all projects
- **Compliance Monitoring**: Regulatory requirement adherence at scale
- **Cost Optimization**: Labor cost analysis and workforce efficiency

### Strategic Analytics
- **Market Position**: Competitive analysis and market share assessment
- **Scalability Analysis**: Growth capacity and infrastructure requirements
- **Investment Planning**: ROI analysis for workforce development programs
- **Partnership Strategy**: Contractor performance evaluation for long-term partnerships

---

## Performance & Scalability

### Database Optimization
```sql
-- Optimized indexing for cross-site analytics
CREATE INDEX idx_contractor_attendance_cross_site 
ON ContractorAttendanceCount (contractorUUID, targetDay DESC);

CREATE INDEX idx_contractor_attendance_date_range 
ON ContractorAttendanceCount (targetDay, contractorUUID) 
WHERE targetDay >= '2024-01-01';
```

### Caching Strategy
```javascript
// Redis caching for cross-site analytics
const CACHE_PATTERNS = {
  CONTRACTOR_ANALYTICS: 'analytics:contractor:{contractorUUID}:{startDate}:{endDate}:{page}',
  CONTRACTOR_SUMMARY: 'summary:contractor:{contractorUUID}:{dateRange}',
  CONTRACTOR_KPI: 'kpi:contractor:{contractorUUID}:daily'
};

const CACHE_TTL = {
  REAL_TIME: 300,    // 5 minutes for real-time data
  SUMMARY: 1800,     // 30 minutes for summary data  
  HISTORICAL: 86400  // 24 hours for historical data
};
```

### Monitoring Metrics
- **Query Performance**: Average response time, 95th percentile latency
- **Data Volume**: Records processed per request, peak usage patterns
- **Business Metrics**: Cross-site attendance trends, safety incident rates
- **System Health**: Cache hit rates, error frequencies, resource utilization

---

## Related Endpoints & System Integration

### Complementary Analytics Endpoints
- `GET /v1/contractor-attendance-counts/{tongPlaceUUID}/{contractorUUID}` - Single site detailed view
- `GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail` - Site breakdown
- `GET /v1/contractors/{contractorUUID}/summary` - Contractor profile and capabilities

### Upstream Data Sources
- Individual attendance records from each construction site
- Contractor registration and profile information
- Site assignment and project timeline data
- Safety incident reports and compliance records

### Downstream Integrations
- Executive dashboards and business intelligence platforms
- Regulatory reporting systems and compliance automation
- Workforce planning and resource allocation systems
- Financial analysis and cost management platforms

This API serves as the cornerstone for enterprise-level contractor performance analytics, enabling data-driven decision making for construction organizations managing large-scale, multi-site operations across the 625,000+ worker ecosystem.