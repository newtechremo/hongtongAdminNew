# GET /create-tong-places-transaction/contractor/find-count

## Overview
**Contractor Site Creation Analytics API** - Provides quantitative analytics on site creation requests initiated by contractors, supporting business growth tracking, transaction monitoring, and contractor engagement analysis in the Korean construction industry.

**Business Context**: This endpoint enables business intelligence teams to monitor contractor-initiated site creation patterns, track business development trends, and analyze contractor engagement levels for strategic planning and resource allocation decisions.

## Endpoint Details
- **URL**: `/v1/create-tong-places-transaction/contractor/find-count`
- **Method**: `GET`
- **Version**: `v1`
- **Resource Category**: Advanced Analytics & Reporting

## Authentication & Authorization

### Authentication
- **Type**: Bearer Token (JWT)
- **Header**: `Authorization: Bearer <token>`

### Authorization
- **Guard**: `JWTUserGuard` + `HealthStatusCheckGuard`
- **Required Permissions**: Authenticated user access
- **Data Scope**: User can access their related contractor transaction counts

## Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `contractorUUID` | String | Optional | UUID of specific contractor to filter by | `"550e8400-e29b-41d4-a716-446655440000"` |
| `allowState` | String | Optional | Filter by approval state | `"REQUESTED"`, `"ALLOWED"`, `"DISALLOWED"` |

### Filter Parameters
```typescript
interface FindCreateTongPlaceTransactionDto {
  contractorUUID?: string;
  allowState?: 'REQUESTED' | 'ALLOWED' | 'DISALLOWED';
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
7  // 7 matching transaction requests found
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
  "message": "접근 권한이 없습니다.",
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

## Business Logic & Analytics Framework

### Transaction Count Analysis

1. **Basic Counting Logic**
   ```typescript
   async findContractorRequestedCreateTongPlaceTransaction(query) {
     const result = await executeQueryWithTransaction(
       this.dataSource,
       async (queryRunner) => {
         const transactions = 
           await this.createTongPlacesTransactionService
             .findCreateTongPlaceTransaction(query, queryRunner);
         return transactions.length ? transactions.length : 0;
       },
       getSerializedErrorHandler(this.logger),
     );
     return result;
   }
   ```

2. **Analytics Applications**
   - Contractor engagement level measurement
   - Site creation request volume tracking
   - Business development pipeline analysis
   - Approval workflow bottleneck identification

3. **Business Intelligence Metrics**
   - Transaction velocity analysis
   - Contractor activity patterns
   - Seasonal request variations
   - Success rate calculations (when combined with approval data)

### Korean Construction Context

1. **Industry Growth Indicators**
   - Construction market expansion tracking
   - Regional development pattern analysis
   - Contractor market entry monitoring
   - Economic activity correlation analysis

2. **Regulatory Compliance Tracking**
   - Site registration compliance monitoring
   - Approval process efficiency measurement
   - Regulatory bottleneck identification
   - Compliance timeline analysis

## Usage Examples

### Basic Count Query
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/contractor/find-count" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Contractor-Specific Count
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/contractor/find-count?contractorUUID=550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Pending Requests Count
```bash
curl -X GET \
  "https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/contractor/find-count?allowState=REQUESTED" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### JavaScript Implementation
```javascript
class TransactionAnalytics {
  constructor(apiBaseUrl, authToken) {
    this.apiBaseUrl = apiBaseUrl;
    this.authToken = authToken;
  }

  async getContractorTransactionCount(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        queryParams.append(key, filters[key]);
      }
    });
    
    const url = `${this.apiBaseUrl}/v1/create-tong-places-transaction/contractor/find-count`;
    const fullUrl = queryParams.toString() ? `${url}?${queryParams}` : url;
    
    try {
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }
      
      const count = await response.json();
      return count;
    } catch (error) {
      console.error('Transaction count request error:', error);
      throw error;
    }
  }

  // Analytics helper methods
  async getContractorEngagementMetrics(contractorUUID) {
    const [total, pending, approved, denied] = await Promise.all([
      this.getContractorTransactionCount({ contractorUUID }),
      this.getContractorTransactionCount({ contractorUUID, allowState: 'REQUESTED' }),
      this.getContractorTransactionCount({ contractorUUID, allowState: 'ALLOWED' }),
      this.getContractorTransactionCount({ contractorUUID, allowState: 'DISALLOWED' })
    ]);
    
    return {
      total,
      pending,
      approved,
      denied,
      approvalRate: total > 0 ? (approved / total * 100).toFixed(1) : '0.0',
      rejectionRate: total > 0 ? (denied / total * 100).toFixed(1) : '0.0',
      engagementLevel: this.calculateEngagementLevel(total, pending)
    };
  }
  
  calculateEngagementLevel(total, pending) {
    if (total === 0) return 'INACTIVE';
    if (pending > 0) return 'ACTIVE';
    if (total >= 10) return 'HIGH_VOLUME';
    if (total >= 5) return 'MODERATE';
    return 'LOW_VOLUME';
  }
}

// Usage examples
const analytics = new TransactionAnalytics('https://api.hyeonjang-tong.com', 'jwt_token');

// Get specific contractor metrics
const contractorMetrics = await analytics.getContractorEngagementMetrics(
  '550e8400-e29b-41d4-a716-446655440000'
);
console.log('Contractor Engagement:', contractorMetrics);

// Get system-wide pending requests
const pendingCount = await analytics.getContractorTransactionCount({
  allowState: 'REQUESTED'
});
console.log(`Pending Requests: ${pendingCount}`);
```

## Performance Considerations

### Database Optimization
- Efficient counting queries without full data retrieval
- Index optimization on frequently queried fields
- Query result caching for repeated requests

### Caching Strategy
```typescript
// Service-level caching implementation
@Cacheable('transaction-counts', { ttl: 300 }) // 5-minute cache
async getTransactionCount(filters: FindCreateTongPlaceTransactionDto) {
  // Implementation details
}
```

### Scalability Features
- Lightweight response format for quick loading
- Minimal data transfer with simple numeric response
- Efficient aggregation queries for large datasets

## Security & Privacy

### Data Access Controls
- User can only access transaction counts related to their permissions
- No sensitive transaction details exposed
- Audit logging for analytics queries

### Query Parameter Validation
```typescript
// DTO validation example
export class FindCreateTongPlaceTransactionDto {
  @IsOptional()
  @IsUUID()
  contractorUUID?: string;

  @IsOptional()
  @IsEnum(['REQUESTED', 'ALLOWED', 'DISALLOWED'])
  allowState?: string;
}
```

## Analytics Dashboard Integration

### KPI Dashboard
```typescript
interface TransactionKPIs {
  totalRequests: number;
  pendingApproval: number;
  approvalRate: number;
  averageProcessingTime: number;
  monthlyGrowth: number;
  topContractors: ContractorEngagement[];
}

// Dashboard data aggregation
async buildTransactionDashboard(): Promise<TransactionKPIs> {
  const [total, pending] = await Promise.all([
    this.getContractorTransactionCount({}),
    this.getContractorTransactionCount({ allowState: 'REQUESTED' })
  ]);
  
  return {
    totalRequests: total,
    pendingApproval: pending,
    approvalRate: await this.calculateApprovalRate(),
    averageProcessingTime: await this.calculateProcessingTime(),
    monthlyGrowth: await this.calculateMonthlyGrowth(),
    topContractors: await this.getTopContractorsByActivity()
  };
}
```

### Business Intelligence Reporting
```typescript
interface BusinessGrowthReport {
  period: DateRange;
  transactionVolume: {
    total: number;
    growthRate: number;
    seasonalTrends: SeasonalData[];
  };
  contractorAnalysis: {
    activeContractors: number;
    newContractors: number;
    engagementDistribution: EngagementLevel[];
  };
  operationalEfficiency: {
    averageApprovalTime: number;
    bottleneckAreas: string[];
    recommendedActions: string[];
  };
}
```

## Related Endpoints

- `GET /create-tong-places-transaction/back-office/find-count` - Back office transaction analytics
- `GET /create-tong-places-transaction/contractor/search` - Detailed contractor transaction search
- `GET /create-tong-places-transaction/back-office/search` - Back office transaction search
- `GET /contractors/infos` - Contractor information management

## Implementation Notes

### Transaction Handling
```typescript
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    const result = await this.createTongPlacesTransactionService
      .findCreateTongPlaceTransaction(query, queryRunner);
    return result.length ? result.length : 0;
  },
  getSerializedErrorHandler(this.logger),
);
```

### Error Handling
- Comprehensive error logging with serialized error handlers
- Graceful degradation for database connection issues
- Consistent error response formatting

### Service Integration
- Integration with transaction management service
- Connection to contractor management system
- Audit trail integration for compliance tracking

## Future Enhancement Opportunities

### Advanced Analytics
- Time-series trend analysis
- Predictive modeling for transaction volumes
- Contractor behavior pattern recognition
- Regional analysis and reporting

### Real-time Monitoring
- Live transaction count dashboards
- Alert systems for unusual patterns
- Automated reporting and notifications
- Performance threshold monitoring

### Integration Expansion
- ERP system integration for comprehensive business analytics
- External reporting platform connections
- Mobile app analytics integration
- Third-party business intelligence tool compatibility