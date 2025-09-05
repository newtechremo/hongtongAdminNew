# GET /create-tong-places-transaction/back-office/find-count

## Overview
**Administrative Transaction Analytics API** - Provides comprehensive quantitative analytics on site creation transactions for back office administrators, supporting operational monitoring, workflow analysis, and administrative decision-making in construction project management.

**Business Context**: This endpoint enables back office administrators to monitor the complete site creation transaction pipeline, analyze approval workflows, track administrative workload, and optimize operational processes for efficient construction project onboarding.

## Endpoint Details
- **URL**: `/v1/create-tong-places-transaction/back-office/find-count`
- **Method**: `GET`
- **Version**: `v1`
- **Resource Category**: Advanced Analytics & Reporting

## Authentication & Authorization

### Authentication
- **Type**: Bearer Token (JWT)
- **Header**: `Authorization: Bearer <token>`

### Authorization
- **Guard**: `JWTBackOfficeAdminGuard`
- **Required Permissions**: Back office administrator privileges
- **Access Level**: Full administrative access to transaction analytics

## Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `allowState` | String | Optional | Filter by approval state | `"REQUESTED"`, `"ALLOWED"`, `"DISALLOWED"` |
| `contractorUUID` | String | Optional | Filter by specific contractor | `"550e8400-e29b-41d4-a716-446655440000"` |
| `isAdmin` | Boolean | Optional | Administrative scope filter | `true` |

### Administrative Query Parameters
```typescript
interface SearchCreateTongPlaceTransactionQueryDto {
  allowState?: 'REQUESTED' | 'ALLOWED' | 'DISALLOWED';
  contractorUUID?: string;
  isAdmin?: boolean;
  requesterUUID?: string;
  tongPlaceTransactionUUID?: string;
}
```

## Response Format

### Success Response (200 OK)

```typescript
// Direct numeric response
number  // Count of matching transactions
```

### Sample Success Response

```json
247  // 247 matching transaction requests found
```

### Zero Results Response
```json
0  // No matching transactions found
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. 쿼리 파라미터를 확인해주세요.",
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

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류가 발생했습니다.",
  "error": "Internal Server Error"
}
```

## Business Logic & Administrative Analytics

### Administrative Count Analysis

1. **Core Administrative Logic**
   ```typescript
   async getBackOfficeTransactionCount(query) {
     if (!query.isAdmin) {
       throw new ForbiddenException({
         message: `${FORBIDDEN_RESPONSE_MESSAGE}`,
       });
     }

     const result = await executeQueryWithTransaction(
       this.dataSource,
       async (queryRunner) => {
         const transactions = 
           await this.createTongPlacesTransactionService
             .searchCreateTongPlaceTransactions(query, queryRunner);
         return transactions.createTongPlaceTransactions.length;
       },
       getSerializedErrorHandler(this.logger),
     );
     return result;
   }
   ```

2. **Administrative Analytics Applications**
   - Workflow bottleneck identification
   - Administrative workload balancing
   - Approval process efficiency measurement
   - Resource allocation optimization

3. **Operational Intelligence Metrics**
   - Transaction processing velocity
   - Administrative response time analysis
   - Approval rate trends
   - System capacity utilization

### Korean Construction Administrative Context

1. **Regulatory Compliance Monitoring**
   - Construction permit processing tracking
   - Regulatory approval timeline analysis
   - Compliance bottleneck identification
   - Legal requirement fulfillment monitoring

2. **Administrative Efficiency Metrics**
   - Processing time optimization
   - Administrative cost per transaction
   - Resource utilization efficiency
   - Quality assurance metrics

3. **Government Integration Points**
   - Ministry of Land reporting requirements
   - Municipal approval process tracking
   - Tax registration coordination
   - Safety certification workflow monitoring

## Usage Examples

### Basic Administrative Count
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/back-office/find-count?isAdmin=true" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Pending Approval Workload
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/back-office/find-count?isAdmin=true&allowState=REQUESTED" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Specific Contractor Administrative Analysis
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/back-office/find-count?isAdmin=true&contractorUUID=550e8400-e29b-41d4-a716-446655440000&allowState=ALLOWED" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Administrative Dashboard Implementation
```javascript
class BackOfficeAnalytics {
  constructor(apiBaseUrl, adminToken) {
    this.apiBaseUrl = apiBaseUrl;
    this.adminToken = adminToken;
  }

  async getTransactionCount(filters = {}) {
    // Ensure administrative access
    const queryParams = new URLSearchParams({
      isAdmin: 'true',
      ...filters
    });
    
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/v1/create-tong-places-transaction/back-office/find-count?${queryParams}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.adminToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Administrative request failed: ${response.status}`);
      }
      
      const count = await response.json();
      return count;
    } catch (error) {
      console.error('Back office analytics error:', error);
      throw error;
    }
  }

  // Administrative dashboard methods
  async getWorkflowMetrics() {
    const [total, pending, approved, denied] = await Promise.all([
      this.getTransactionCount({}),
      this.getTransactionCount({ allowState: 'REQUESTED' }),
      this.getTransactionCount({ allowState: 'ALLOWED' }),
      this.getTransactionCount({ allowState: 'DISALLOWED' })
    ]);
    
    return {
      workload: {
        total,
        pending,
        approved,
        denied
      },
      efficiency: {
        approvalRate: total > 0 ? (approved / total * 100).toFixed(1) : '0.0',
        rejectionRate: total > 0 ? (denied / total * 100).toFixed(1) : '0.0',
        pendingRate: total > 0 ? (pending / total * 100).toFixed(1) : '0.0'
      },
      workloadStatus: this.assessWorkloadStatus(pending, total)
    };
  }

  async generateAdministrativeReport() {
    const metrics = await this.getWorkflowMetrics();
    
    return {
      reportGeneratedAt: new Date().toISOString(),
      administrativeMetrics: metrics,
      recommendations: this.generateRecommendations(metrics),
      alerts: this.generateAlerts(metrics),
      nextActions: this.suggestNextActions(metrics.workload.pending)
    };
  }

  assessWorkloadStatus(pending, total) {
    const pendingRatio = pending / total;
    if (pendingRatio > 0.3) return 'HIGH_WORKLOAD';
    if (pendingRatio > 0.15) return 'MODERATE_WORKLOAD';
    return 'NORMAL_WORKLOAD';
  }

  generateRecommendations(metrics) {
    const recommendations = [];
    
    if (metrics.workload.pending > 50) {
      recommendations.push({
        type: 'CAPACITY',
        priority: 'HIGH',
        message: 'High volume of pending requests requires additional administrative resources'
      });
    }
    
    if (parseFloat(metrics.efficiency.rejectionRate) > 20) {
      recommendations.push({
        type: 'QUALITY',
        priority: 'MEDIUM',
        message: 'High rejection rate suggests need for improved application guidelines'
      });
    }
    
    return recommendations;
  }

  generateAlerts(metrics) {
    const alerts = [];
    
    if (metrics.workload.pending > 100) {
      alerts.push({
        level: 'WARNING',
        category: 'WORKLOAD',
        message: 'Pending transaction count exceeds threshold',
        action: 'Consider increasing processing capacity'
      });
    }
    
    return alerts;
  }

  suggestNextActions(pendingCount) {
    const actions = [];
    
    if (pendingCount > 0) {
      actions.push(`Process ${Math.min(pendingCount, 10)} highest priority requests`);
    }
    
    actions.push('Review administrative workflow efficiency');
    actions.push('Update processing guidelines if needed');
    
    return actions;
  }
}

// Usage examples
const backOfficeAnalytics = new BackOfficeAnalytics(
  'https://api.hyeonjang-tong.com', 
  'back_office_admin_token'
);

// Generate comprehensive administrative report
const adminReport = await backOfficeAnalytics.generateAdministrativeReport();
console.log('Administrative Report:', adminReport);

// Monitor specific contractor applications
const contractorApplications = await backOfficeAnalytics.getTransactionCount({
  contractorUUID: '550e8400-e29b-41d4-a716-446655440000'
});
console.log(`Contractor Applications: ${contractorApplications}`);
```

## Performance Considerations

### Administrative Query Optimization
- Efficient administrative queries with proper indexing
- Optimized counting operations for large transaction volumes
- Database connection pooling for concurrent administrative requests

### Caching Strategy
```typescript
// Administrative-specific caching
@Cacheable('admin-transaction-counts', { ttl: 180 }) // 3-minute cache
async getAdministrativeCount(filters: SearchCreateTongPlaceTransactionQueryDto) {
  // Ensures fresh data for administrative decisions
}
```

### Scalability Considerations
- Administrative query isolation from public queries
- Priority queue processing for administrative requests
- Load balancing for concurrent administrative operations

## Security & Administrative Controls

### Administrative Access Control
- Strict back office administrator authentication
- Role-based access control validation
- Administrative action audit logging

### Data Privacy & Compliance
- Administrative access audit trail
- Sensitive data protection
- Compliance with administrative data handling regulations

### Query Security
```typescript
// Administrative validation
if (!query.isAdmin) {
  throw new ForbiddenException({
    message: `${FORBIDDEN_RESPONSE_MESSAGE}`,
  });
}
```

## Administrative Dashboard Integration

### Executive Dashboard KPIs
```typescript
interface AdministrativeKPIs {
  transactionVolume: {
    total: number;
    pending: number;
    processed: number;
    dailyAverage: number;
  };
  efficiency: {
    averageProcessingTime: number;
    approvalRate: number;
    workloadBalance: string;
    resourceUtilization: number;
  };
  compliance: {
    regulatoryCompliance: number;
    documentationComplete: number;
    timelinessScore: number;
  };
  capacity: {
    currentCapacity: number;
    projectedNeed: number;
    resourceGap: number;
  };
}
```

### Workflow Optimization Analytics
```typescript
interface WorkflowAnalytics {
  bottleneckAnalysis: {
    identifiedBottlenecks: string[];
    impactAssessment: number;
    recommendedSolutions: string[];
  };
  processingTrends: {
    dailyVolume: number[];
    weeklyTrends: number[];
    seasonalPatterns: SeasonalData[];
  };
  qualityMetrics: {
    errorRates: number;
    reworkRequirement: number;
    customerSatisfaction: number;
  };
}
```

## Operational Excellence Framework

### Process Optimization
1. **Workflow Efficiency Analysis**
   - Transaction processing time measurement
   - Bottleneck identification and resolution
   - Resource allocation optimization
   - Quality assurance integration

2. **Capacity Planning**
   - Workload forecasting
   - Resource requirement analysis
   - Peak period preparation
   - Scalability planning

3. **Performance Monitoring**
   - Real-time transaction monitoring
   - SLA compliance tracking
   - Customer satisfaction measurement
   - Continuous improvement implementation

## Related Endpoints

- `GET /create-tong-places-transaction/contractor/find-count` - Contractor transaction analytics
- `GET /create-tong-places-transaction/back-office/search` - Detailed administrative transaction search
- `PATCH /create-tong-places-transaction/back-office/tong-places/allow-states` - Transaction approval workflow
- `GET /admins/dau` - System usage analytics

## Implementation Notes

### Transaction Security
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    const result = await this.createTongPlacesTransactionService
      .searchCreateTongPlaceTransactions(query, queryRunner);
    return result.createTongPlaceTransactions.length;
  },
  getSerializedErrorHandler(this.logger),
);
```

### Administrative Validation
- Comprehensive input validation
- Administrative permission verification
- Audit trail generation for all queries

### Error Handling
- Structured error logging for administrative troubleshooting
- Graceful degradation for system maintenance
- Clear error messages for administrative users

## Future Enhancement Opportunities

### Advanced Administrative Analytics
- Predictive workload modeling
- Administrative efficiency optimization
- Automated workflow suggestions
- Performance benchmarking against industry standards

### Integration Expansions
- ERP system integration for comprehensive administrative analytics
- Government system connectivity for regulatory compliance
- Third-party administrative tool integration
- Mobile administrative dashboard development

### Automation Opportunities
- Intelligent transaction routing
- Automated approval workflows for standard cases
- Predictive resource allocation
- Quality assurance automation