# GET /contractor-attendance-counts/contractor/:contractorUUID/gender-ratio

## Overview
**Gender Diversity Analytics API** - Provides comprehensive gender distribution analysis for contractors, supporting workforce diversity monitoring, compliance reporting, and inclusive employment practices in Korean construction industry.

**Business Context**: This endpoint enables construction management teams to monitor gender diversity metrics, ensure compliance with equal opportunity employment regulations, and support diversity initiatives in the traditionally male-dominated Korean construction sector.

## Endpoint Details
- **URL**: `/v1/contractor-attendance-counts/contractor/:contractorUUID/gender-ratio`
- **Method**: `GET`
- **Version**: `v1`
- **Resource Category**: Advanced Analytics & Reporting

## Authentication & Authorization

### Authentication
- **Type**: Bearer Token (JWT)
- **Header**: `Authorization: Bearer <token>`

### Authorization
- **Guard**: `JWTBackOfficeAdminGuard`
- **Required Permissions**: 
  - Back office administrator privileges
  - Access to diversity and compliance data

## Path Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `contractorUUID` | String | Yes | UUID of the contractor for diversity analysis | `"550e8400-e29b-41d4-a716-446655440000"` |

## Response Format

### Success Response (200 OK)

```typescript
// Direct array response with diversity metrics
[
  totalCount: number,      // Total workforce count
  manRatio: string,        // Male percentage (formatted to 2 decimal places)
  womanRatio: string       // Female percentage (formatted to 2 decimal places)
]
```

### Sample Success Response

```json
[
  156,      // Total workers
  "73.08",  // 73.08% male
  "26.92"   // 26.92% female
]
```

### Zero Count Response
```json
[
  0,      // No workers
  "0.00", // 0% male
  "0.00"  // 0% female
]
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. contractorUUID를 확인해주세요.",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 요청입니다.",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "백오피스 관리자 권한이 필요합니다.",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "요청한 시공사를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류가 발생했습니다.",
  "error": "Internal Server Error"
}
```

## Business Logic & Diversity Analytics

### Gender Ratio Calculation

```typescript
// Service method implementation
async getGenderRatio(contractorUUID: string) {
  const { manCount, womanCount } = 
    await this.contractorPermissionProfilesService
      .findGenderCountWithContractorUUID(params);
  
  const totalCount = manCount + womanCount;
  const manRatio = totalCount > 0 
    ? ((manCount / totalCount) * 100).toFixed(2) 
    : '0.00';
  const womanRatio = totalCount > 0 
    ? ((womanCount / totalCount) * 100).toFixed(2) 
    : '0.00';
    
  return [totalCount, manRatio, womanRatio];
}
```

### Diversity Metrics Framework

1. **Core Statistics**
   - Total workforce count by gender
   - Percentage distribution with precision formatting
   - Baseline diversity measurements

2. **Compliance Monitoring**
   - Korean Labor Standards Act compliance
   - Equal Employment Opportunity Act adherence
   - Construction industry diversity benchmarks

3. **Trend Analysis Potential**
   - Historical diversity progression
   - Industry comparison metrics
   - Diversity initiative effectiveness measurement

## Korean Construction Industry Context

### Regulatory Compliance

1. **Equal Employment Opportunity Act (균등법)**
   - Gender discrimination prevention
   - Diversity reporting requirements
   - Positive action program compliance

2. **Construction Industry Standards**
   - Ministry of Land recommendations
   - Industry diversity improvement guidelines
   - Safety training gender-specific requirements

3. **Corporate Social Responsibility**
   - ESG (Environmental, Social, Governance) reporting
   - Sustainable development goal alignment
   - Inclusive workplace certification

### Industry Benchmarks

1. **Korean Construction Sector Averages**
   - Traditional male dominance patterns
   - Emerging female participation trends
   - Regional variation considerations

2. **International Comparison Standards**
   - Global construction industry benchmarks
   - Progressive diversity targets
   - Best practice implementation guidelines

## Usage Examples

### Basic Gender Ratio Query
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/contractor-attendance-counts/contractor/550e8400-e29b-41d4-a716-446655440000/gender-ratio" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Response Handling in Dashboard
```javascript
fetch('/v1/contractor-attendance-counts/contractor/550e8400-e29b-41d4-a716-446655440000/gender-ratio', {
  headers: {
    'Authorization': 'Bearer ' + token
  }
})
.then(response => response.json())
.then(([totalCount, maleRatio, femaleRatio]) => {
  console.log(`Total Workers: ${totalCount}`);
  console.log(`Male: ${maleRatio}% | Female: ${femaleRatio}%`);
  
  // Update diversity dashboard
  updateDiversityChart({
    total: totalCount,
    male: parseFloat(maleRatio),
    female: parseFloat(femaleRatio)
  });
});
```

## Data Visualization Integration

### Chart.js Integration
```javascript
const diversityData = {
  labels: ['남성', '여성'],
  datasets: [{
    data: [parseFloat(maleRatio), parseFloat(femaleRatio)],
    backgroundColor: ['#36A2EB', '#FF6384'],
    hoverBackgroundColor: ['#36A2EB', '#FF6384']
  }]
};
```

### Dashboard KPI Display
```javascript
const kpiMetrics = {
  totalWorkforce: totalCount,
  genderBalance: {
    male: `${maleRatio}%`,
    female: `${femaleRatio}%`,
    diversity_score: calculateDiversityScore(maleRatio, femaleRatio)
  },
  compliance_status: evaluateCompliance(maleRatio, femaleRatio)
};
```

## Performance Considerations

### Database Optimization
- Efficient gender counting queries on contractor permission profiles
- Indexed searches on contractor UUID
- Optimized aggregation for large workforce datasets

### Caching Strategy
- Redis caching for frequently accessed diversity metrics
- Cache invalidation on workforce changes
- Periodic cache refresh for updated statistics

### Scalability Features
- Lightweight response format for quick loading
- Minimal data transfer with essential metrics only
- Efficient calculation algorithms for real-time updates

## Security & Privacy Considerations

### Data Privacy
- Aggregated statistics only (no individual identification)
- GDPR/PIPL compliance for personal data processing
- Anonymized diversity reporting

### Access Control
- Restricted to back office administrators only
- Audit logging for diversity data access
- Secure data transmission protocols

### Compliance Documentation
- Regulatory reporting trail maintenance
- Data retention policy adherence
- Privacy impact assessment compliance

## Integration Scenarios

### Executive Dashboard Integration
```typescript
interface DiversityDashboard {
  contractorUUID: string;
  diversityMetrics: {
    totalWorkforce: number;
    genderDistribution: {
      male: number;
      female: number;
    };
    complianceScore: number;
    industryComparison: string;
  };
  trends: {
    previousPeriod: DiversityMetrics;
    changeIndicator: 'improving' | 'stable' | 'declining';
  };
}
```

### Compliance Reporting System
```typescript
interface ComplianceReport {
  reportingPeriod: DateRange;
  contractor: ContractorInfo;
  diversityData: {
    current: GenderRatio;
    targets: DiversityTargets;
    compliance: ComplianceStatus;
  };
  recommendations: DiversityAction[];
}
```

### HR Analytics Platform
```typescript
interface HRAnalytics {
  workforce: {
    total: number;
    demographics: GenderRatio;
    diversity_index: number;
  };
  benchmarking: {
    industry_average: GenderRatio;
    peer_comparison: ComparisonMetrics;
    improvement_potential: number;
  };
}
```

## Related Endpoints

- `GET /contractor-attendance-counts/contractor/:contractorUUID/age-ratio` - Age diversity analytics
- `GET /contractor-permission-profiles` - Workforce profile management
- `GET /contractors/infos` - Contractor information management
- `GET /admins/getallusers` - System-wide user analytics

## Implementation Notes

### Data Source Integration
```typescript
// Service integration with contractor permission profiles
const { manCount, womanCount } = 
  await this.contractorPermissionProfilesService
    .findGenderCountWithContractorUUID(params);
```

### Calculation Precision
```typescript
// Ensures consistent percentage formatting
const ratio = totalCount > 0 
  ? ((count / totalCount) * 100).toFixed(2) 
  : '0.00';
```

### Response Format Consistency
```typescript
// Simple array format for quick processing
return [totalCount, manRatio, womanRatio];
```

## Future Enhancement Opportunities

### Advanced Analytics
- Trend analysis over time periods
- Demographic breakdown by job roles
- Intersectional diversity analysis

### Predictive Insights
- Diversity trend forecasting
- Recruitment recommendation system
- Retention rate correlation analysis

### Industry Benchmarking
- Peer contractor comparison
- Regional diversity standards
- Best practice identification system