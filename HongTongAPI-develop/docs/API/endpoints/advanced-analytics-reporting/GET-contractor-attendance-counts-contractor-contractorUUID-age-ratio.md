# GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/age-ratio

## Overview

**Priority**: MEDIUM

**Context**: Analytics for contractor workforce age distribution - this is an administrative analytics endpoint that provides age demographic analysis for contractors' workforce, supporting HR analytics, workforce planning, and compliance reporting.

This endpoint provides comprehensive age demographic statistics and ratio analysis for a contractor's workforce, enabling HR professionals and administrators to understand the age distribution of workers, plan for workforce development, ensure compliance with age-related regulations, and make informed strategic decisions about recruitment and retention.

## Endpoint Details

- **URL**: `/v1/contractor-attendance-counts/contractor/{contractorUUID}/age-ratio`
- **Method**: `GET`
- **Content-Type**: `application/json`
- **Authentication**: Required (JWT Back Office Admin)
- **Authorization**: Back Office Admin privileges required

## Path Parameters

| Parameter | Type | Required | Description | Format |
|-----------|------|----------|-------------|---------|
| `contractorUUID` | string | **Yes** | Unique identifier of the contractor for workforce age analysis | UUID v4 format |

## Authentication & Authorization

### Required Authentication
- **Guard**: `JWTBackOfficeAdminGuard`
- **Token Type**: JWT Bearer Token
- **Admin Level**: Back Office Admin privileges required

### Authorization Details
- **Admin Verification**: User must have `isAdmin: true` in their profile
- **Access Level**: Back office administrative access only
- **Security Scope**: Workforce demographics access permissions

## Request Example

```http
GET /v1/contractor-attendance-counts/contractor/550e8400-e29b-41d4-a716-446655440000/age-ratio
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

## Response Structure

### Success Response (200 OK)

**Note**: Currently there's a bug in the controller implementation - it returns gender count data instead of age distribution. The documented response below shows the intended age analytics structure based on the available service method `findAgeCountWithContractorUUID`.

#### Expected Age Distribution Response

```typescript
{
  "teenager": number,      // Workers under 20 years old
  "twenties": number,      // Workers 20-29 years old  
  "thirties": number,      // Workers 30-39 years old
  "forties": number,       // Workers 40-49 years old
  "fifties": number,       // Workers 50-59 years old
  "overSixties": number    // Workers 60+ years old
}
```

#### Current Buggy Response (Gender Data)
```typescript
[
  number,  // Total count
  string,  // Male ratio (percentage as string)
  string   // Female ratio (percentage as string)
]
```

#### Response Example (Intended Functionality)

```json
{
  "teenager": 12,
  "twenties": 45,
  "thirties": 38,
  "forties": 28,
  "fifties": 15,
  "overSixties": 8
}
```

## Age Distribution Analysis

### Age Categories

| Category | Age Range | Business Purpose |
|----------|-----------|------------------|
| **teenager** | Under 20 | Youth workforce programs, apprenticeship planning |
| **twenties** | 20-29 | Entry-level workforce, training program allocation |
| **thirties** | 30-39 | Mid-career workforce, skill development focus |
| **forties** | 40-49 | Experienced workforce, mentorship capabilities |
| **fifties** | 50-59 | Senior workforce, knowledge transfer programs |
| **overSixties** | 60+ | Retirement planning, succession management |

### Calculation Algorithm

The age calculation uses Korean age system (current year - birth year + 1):

```typescript
const today = new Date();
const birthDate = new Date(profile.birthDay);
const age = today.getFullYear() - birthDate.getFullYear() + 1;

// Age categorization
if (age < 20) ageGroups.teenager++;
else if (age < 30) ageGroups.twenties++;
else if (age < 40) ageGroups.thirties++;
else if (age < 50) ageGroups.forties++;
else if (age < 60) ageGroups.fifties++;
else ageGroups.overSixties++;
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. Invalid contractor UUID format.",
  "type": "COMMON_MEMBER"
}
```

### 401 Unauthorized  
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 사용자입니다.",
  "type": "COMMON_MEMBER"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "접근 권한이 없습니다.",
  "type": "COMMON_MEMBER"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "요청한 리소스를 찾을 수 없습니다."
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "요청 시간이 초과되었습니다."
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "너무 많은 요청입니다. 잠시 후 다시 시도해주세요.",
  "type": "COMMON_MEMBER"  
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류가 발생했습니다.",
  "type": "COMMON_MEMBER"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "type": "COMMON_MEMBER"
}
```

## Business Use Cases

### 1. HR Analytics and Workforce Planning

#### Age Distribution Analysis
- **Workforce Composition**: Understand the demographic makeup of your contractor workforce
- **Generation Gap Analysis**: Identify potential communication and collaboration challenges
- **Succession Planning**: Plan for knowledge transfer and leadership development
- **Training Program Design**: Tailor training programs to different age groups' learning preferences

#### Strategic Workforce Decisions
- **Recruitment Strategy**: Target specific age demographics for balanced workforce composition  
- **Retention Programs**: Develop age-appropriate retention and engagement strategies
- **Career Development**: Create career paths suitable for different life stages
- **Mentorship Matching**: Pair experienced workers with younger employees

### 2. Compliance and Regulatory Reporting

#### Age-Related Compliance
- **Labor Law Compliance**: Monitor compliance with age-related employment regulations
- **Equal Opportunity**: Ensure non-discriminatory hiring practices across age groups
- **Safety Compliance**: Address age-specific safety requirements and considerations
- **Benefits Administration**: Plan age-appropriate benefits and insurance coverage

#### Regulatory Reporting
- **Government Reporting**: Provide demographic data for regulatory submissions
- **Industry Benchmarking**: Compare age distribution against industry standards
- **Diversity Metrics**: Report on age diversity as part of DEI initiatives
- **Audit Preparation**: Maintain demographic records for compliance audits

### 3. Operational Planning and Risk Management

#### Workforce Stability
- **Retirement Planning**: Forecast upcoming retirements and plan replacements
- **Experience Distribution**: Balance experience levels across project teams
- **Knowledge Management**: Identify critical knowledge at risk due to aging workforce
- **Continuity Planning**: Ensure business continuity across generational transitions

#### Performance and Productivity
- **Task Allocation**: Assign tasks based on age-related strengths and preferences
- **Technology Adoption**: Plan technology training based on generational differences
- **Communication Strategy**: Adapt communication methods to different age groups
- **Work-Life Balance**: Offer flexible arrangements suited to different life stages

## Implementation Guidelines

### For HR Analytics Systems

```typescript
// Example integration with HR analytics dashboard
interface AgeDistributionAnalytics {
  totalWorkers: number;
  ageDistribution: {
    teenager: number;
    twenties: number; 
    thirties: number;
    forties: number;
    fifties: number;
    overSixties: number;
  };
  diversityIndex: number;
  averageAge: number;
  retirementRisk: 'LOW' | 'MEDIUM' | 'HIGH';
}

class WorkforceAnalytics {
  async getAgeAnalytics(contractorUUID: string): Promise<AgeDistributionAnalytics> {
    const ageData = await api.get(`/contractor-attendance-counts/contractor/${contractorUUID}/age-ratio`);
    
    // Calculate additional metrics
    const totalWorkers = Object.values(ageData).reduce((sum, count) => sum + count, 0);
    const retirementRisk = this.calculateRetirementRisk(ageData);
    
    return {
      totalWorkers,
      ageDistribution: ageData,
      diversityIndex: this.calculateDiversityIndex(ageData),
      averageAge: this.calculateAverageAge(ageData),
      retirementRisk
    };
  }
}
```

### For Workforce Planning Tools

```typescript
// Workforce planning integration
interface WorkforcePlanningData {
  currentDistribution: AgeDistribution;
  projectedNeeds: AgeDistribution;
  recruitmentTargets: AgeDistribution;
  retirementForecast: RetirementForecast[];
}

class WorkforcePlanning {
  async generatePlan(contractorUUID: string): Promise<WorkforcePlanningData> {
    const currentDistribution = await this.getAgeDistribution(contractorUUID);
    
    return {
      currentDistribution,
      projectedNeeds: this.projectFutureNeeds(currentDistribution),
      recruitmentTargets: this.calculateRecruitmentTargets(currentDistribution),
      retirementForecast: this.forecastRetirements(currentDistribution)
    };
  }
}
```

### For Compliance Reporting Systems

```typescript
// Compliance reporting integration
interface ComplianceReport {
  reportingPeriod: string;
  contractorUUID: string;
  demographics: {
    ageDistribution: AgeDistribution;
    diversityMetrics: DiversityMetrics;
    complianceStatus: ComplianceStatus;
  };
}

class ComplianceReporting {
  async generateAgeComplianceReport(contractorUUID: string): Promise<ComplianceReport> {
    const ageData = await this.getAgeDistribution(contractorUUID);
    
    return {
      reportingPeriod: this.getCurrentPeriod(),
      contractorUUID,
      demographics: {
        ageDistribution: ageData,
        diversityMetrics: this.calculateDiversityMetrics(ageData),
        complianceStatus: this.assessCompliance(ageData)
      }
    };
  }
}
```

## Data Privacy and Security

### Privacy Considerations
- **Aggregate Data Only**: Individual age information is aggregated to protect privacy
- **Statistical Analysis**: Data is used for statistical purposes only
- **Data Minimization**: Only necessary age categories are exposed
- **Access Control**: Restricted to authorized HR and administrative personnel

### Security Measures  
- **Admin Authentication**: Requires back office admin credentials
- **Audit Logging**: All access to demographic data is logged
- **Data Encryption**: Sensitive demographic data is encrypted in transit and at rest
- **Role-Based Access**: Access limited based on organizational roles

## Integration Examples

### Dashboard Integration

```typescript
// React component for age distribution dashboard
const AgeDistributionChart: React.FC<{contractorUUID: string}> = ({ contractorUUID }) => {
  const [ageData, setAgeData] = useState<AgeDistribution | null>(null);
  
  useEffect(() => {
    fetchAgeDistribution(contractorUUID).then(setAgeData);
  }, [contractorUUID]);

  return (
    <div className="age-distribution-chart">
      <h3>Workforce Age Distribution</h3>
      {ageData && (
        <BarChart data={Object.entries(ageData).map(([category, count]) => ({
          category: category.charAt(0).toUpperCase() + category.slice(1),
          count,
          percentage: ((count / getTotalWorkers(ageData)) * 100).toFixed(1)
        }))} />
      )}
    </div>
  );
};
```

### Analytics API Integration

```typescript
// Service class for analytics integration
export class ContractorAnalyticsService {
  async getWorkforceDemographics(contractorUUID: string) {
    try {
      const [ageData, genderData] = await Promise.all([
        this.getAgeDistribution(contractorUUID),
        this.getGenderDistribution(contractorUUID)
      ]);
      
      return {
        age: this.processAgeData(ageData),
        gender: this.processGenderData(genderData),
        diversity: this.calculateDiversityMetrics(ageData, genderData)
      };
    } catch (error) {
      console.error('Failed to fetch workforce demographics:', error);
      throw new Error('Unable to retrieve demographic data');
    }
  }
}
```

## Known Issues and Limitations

### Current Implementation Bug
⚠️ **Critical Issue**: The current controller implementation has a bug where the age-ratio endpoint incorrectly calls `findGenderCountWithContractorUUID` instead of `findAgeCountWithContractorUUID`. This results in gender distribution data being returned instead of age distribution data.

#### Fix Required
```typescript
// Current buggy implementation
async getAgeRatio(params: FindMyContractorPermissionProfileDto) {
  // BUG: This calls gender count instead of age count
  const { manCount, womanCount } = await this.contractorPermissionProfilesService
    .findGenderCountWithContractorUUID(params);
  // Returns gender ratios instead of age distribution
}

// Correct implementation should be:
async getAgeRatio(params: FindMyContractorPermissionProfileDto) {
  return await this.contractorPermissionProfilesService
    .findAgeCountWithContractorUUID(params);
}
```

### Limitations
- **Korean Age System**: Uses Korean age calculation (birth year + 1) which may differ from international standards
- **Static Categories**: Age categories are fixed and cannot be customized
- **No Historical Data**: Provides current snapshot only, no historical trends
- **Admin Access Only**: Limited to back office administrators

## Related Endpoints

### Demographic Analytics
- **Gender Ratio**: `GET /contractor/{contractorUUID}/gender-ratio` - Gender distribution analytics
- **Workforce Overview**: `GET /contractor/{contractorUUID}/each-tong-places-detail` - Comprehensive workforce data
- **Site Analytics**: `GET /{tongPlaceUUID}/{contractorUUID}` - Site-specific workforce analytics

### HR Management
- **Permission Profiles**: `GET /contractor-permission-profiles` - Detailed worker profiles
- **Team Analytics**: `GET /teams/search-contractor-team` - Team-based demographics
- **Job Title Analysis**: `GET /job-titles` - Role-based workforce distribution

### Compliance Reporting
- **Audit Logs**: `GET /permissions/audit-log` - Access and change tracking  
- **Safety Analytics**: `GET /safety-educations/list/{tongPlaceUUID}` - Safety compliance by demographics
- **Document Compliance**: `GET /documents/all-risk-assessment-documents/{tongPlaceUUID}` - Document completion by age groups

## Business Intelligence Applications

This endpoint supports advanced business intelligence initiatives including workforce optimization, strategic planning, compliance management, and diversity analytics. It provides essential data for HR decision-making, regulatory compliance, and organizational development in the construction industry context.

The age distribution data enables contractors to make informed decisions about workforce development, training programs, succession planning, and regulatory compliance while maintaining appropriate data privacy and security controls.