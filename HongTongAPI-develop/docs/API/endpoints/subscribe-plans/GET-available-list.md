# GET /v1/subscribe-plans/available/list - Available Subscription Plans

## Overview

Retrieves a paginated list of available subscription plans that can be ordered within the TongPeople construction management platform. This endpoint provides access to current subscription offerings with pricing, features, and ordering capabilities for construction companies and individual contractors.

**Key Features:**
- Paginated subscription plan listing
- Available plans only (active and orderable)
- Comprehensive plan details including pricing and features
- Support for filtering and pagination
- Public access endpoint (no authentication required)

**Business Context:**
- Core monetization endpoint for the TongPeople platform
- Enables construction companies to browse and select appropriate service tiers
- Supports various plan types for different organizational needs
- Foundation for subscription-based service model

## Technical Specification

**Endpoint:** `GET /v1/subscribe-plans/available/list`  
**Method:** `GET`  
**Authentication:** None (Public endpoint)  
**Authorization:** Public access  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | 1 | Page number for pagination |
| `count` | number | No | 10 | Number of items per page |

## Response Schema

### Success Response (200 OK)
```json
{
  "subscribePlans": [
    {
      "uuid": "plan-uuid-1",
      "name": "기본 플랜",
      "description": "소규모 건설 현장을 위한 기본 구독 플랜",
      "price": 29000,
      "currency": "KRW",
      "billingCycle": "MONTHLY",
      "features": [
        "현장 관리 기본 기능",
        "출입 관리 시스템",
        "기본 안전 교육 자료",
        "월 100건 출입 기록"
      ],
      "maxTongPlaces": 1,
      "maxUsers": 50,
      "maxContractors": 5,
      "isActive": true,
      "isOrderable": true,
      "displayOrder": 1,
      "planType": "BASIC",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "version": 1
    },
    {
      "uuid": "plan-uuid-2", 
      "name": "프로페셔널 플랜",
      "description": "중규모 건설 현장을 위한 전문 구독 플랜",
      "price": 99000,
      "currency": "KRW",
      "billingCycle": "MONTHLY",
      "features": [
        "현장 관리 고급 기능",
        "실시간 출입 모니터링",
        "맞춤형 안전 교육 프로그램",
        "무제한 출입 기록",
        "실시간 알림 시스템",
        "고급 리포팅 기능"
      ],
      "maxTongPlaces": 5,
      "maxUsers": 200,
      "maxContractors": 20,
      "isActive": true,
      "isOrderable": true,
      "displayOrder": 2,
      "planType": "PROFESSIONAL",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z", 
      "version": 1
    },
    {
      "uuid": "plan-uuid-3",
      "name": "엔터프라이즈 플랜", 
      "description": "대규모 건설 현장을 위한 기업용 구독 플랜",
      "price": 299000,
      "currency": "KRW",
      "billingCycle": "MONTHLY",
      "features": [
        "현장 관리 엔터프라이즈 기능",
        "통합 대시보드",
        "API 접근 권한",
        "전담 고객 지원",
        "맞춤형 개발 지원",
        "고급 분석 및 인사이트",
        "백업 및 복구 서비스"
      ],
      "maxTongPlaces": 999,
      "maxUsers": 9999,
      "maxContractors": 999,
      "isActive": true,
      "isOrderable": true,
      "displayOrder": 3,
      "planType": "ENTERPRISE",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "version": 1
    }
  ],
  "totalCount": 3,
  "page": 1,
  "count": 10,
  "hasNextPage": false,
  "hasPreviousPage": false
}
```

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid pagination parameters",
  "error": "Bad Request"
}
```

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

**503 Service Unavailable**
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

### 1. Query Parameter Processing
- Default pagination values applied (page: 1, count: 10)
- Page number converted to zero-based indexing internally
- Validation of numeric parameters

### 2. Database Query Execution
- Retrieve only active and orderable subscription plans
- Apply pagination using LIMIT/OFFSET
- Order results by display order and creation date
- Include feature lists and pricing information

### 3. Response Formatting
- Transform database entities to response DTOs
- Calculate pagination metadata
- Apply business rules for plan visibility
- Include plan comparison information

## Database Operations

### Primary Query Pattern
```sql
SELECT sp.* 
FROM subscribe_plans sp
WHERE sp.isActive = true 
  AND sp.isOrderable = true
ORDER BY sp.displayOrder ASC, sp.createdAt ASC
LIMIT ? OFFSET ?;

-- Get total count for pagination
SELECT COUNT(*) 
FROM subscribe_plans sp
WHERE sp.isActive = true 
  AND sp.isOrderable = true;
```

### Performance Considerations
- Indexed queries on isActive and isOrderable flags
- Efficient pagination with LIMIT/OFFSET
- Minimal data loading for list view
- Cached results for frequently accessed plans

## Security Considerations

### Public Access
- **No Authentication Required**: Endpoint accessible without authentication
- **Rate Limiting**: Standard throttling to prevent abuse
- **Data Filtering**: Only public plan information exposed
- **Input Validation**: Query parameters validated for security

### Information Disclosure
- Only publicly available plan information returned
- No sensitive business metrics or internal data
- Pricing information considered public
- Feature lists curated for marketing purposes

## Performance Considerations

### Caching Strategy
- **Response Caching**: Results cached for frequent access
- **Database Query Optimization**: Indexed fields for fast retrieval
- **Pagination Efficiency**: Optimized LIMIT/OFFSET queries
- **Memory Usage**: Minimal object allocation for list operations

### Scalability
- **Read-Heavy Workload**: Optimized for high read volume
- **Cache Invalidation**: Automatic cache refresh on plan updates
- **CDN Integration**: Suitable for CDN caching strategies
- **Load Balancing**: Stateless design supports horizontal scaling

## Usage Examples

### Example 1: Basic Plan Listing
```bash
curl -X GET "https://api.tongpeople.com/v1/subscribe-plans/available/list" \
  -H "Content-Type: application/json"
```

### Example 2: Paginated Request
```bash
curl -X GET "https://api.tongpeople.com/v1/subscribe-plans/available/list?page=1&count=5" \
  -H "Content-Type: application/json"
```

### Example 3: Frontend Integration
```javascript
// React/JavaScript example for subscription plan selection
async function fetchSubscriptionPlans(page = 1, count = 10) {
  try {
    const response = await fetch(
      `/v1/subscribe-plans/available/list?page=${page}&count=${count}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    return {
      plans: data.subscribePlans,
      pagination: {
        totalCount: data.totalCount,
        page: data.page,
        count: data.count,
        hasNextPage: data.hasNextPage,
        hasPreviousPage: data.hasPreviousPage
      }
    };
    
  } catch (error) {
    console.error('Failed to fetch subscription plans:', error);
    throw error;
  }
}

// Usage in component
fetchSubscriptionPlans(1, 3)
  .then(result => {
    console.log('Available Plans:', result.plans);
    console.log('Pagination Info:', result.pagination);
  })
  .catch(error => {
    console.error('Error:', error);
  });
```

## Integration Notes

### Related APIs
- `PUT /v1/tong-places/order/:tongPlaceUUID/subscribe-plans/:subscribePlanUUID` - Order subscription plan
- `GET /v1/payments/` - Payment processing for subscriptions
- `GET /v1/admins/` - Admin subscription management
- `POST /v1/tong-places/` - Site creation with plan selection

### Business Model Integration
- **Plan Selection**: Used in onboarding flow for new construction sites
- **Upgrade Flow**: Comparison data for existing users considering upgrades
- **Pricing Display**: Foundation for pricing pages and marketing materials
- **Feature Comparison**: Detailed feature matrices for sales processes

### Frontend Components
- **Pricing Tables**: Data source for subscription pricing displays
- **Plan Comparison**: Feature comparison matrices
- **Checkout Flow**: Plan selection in payment processes
- **Admin Dashboards**: Subscription analytics and management

### Marketing Integration
- **Landing Pages**: Dynamic pricing information
- **Sales Materials**: Up-to-date plan details and pricing
- **A/B Testing**: Different plan configurations and pricing
- **Promotional Campaigns**: Special pricing and feature promotions

This endpoint serves as the foundation for TongPeople's subscription-based business model, providing comprehensive information about available service tiers for construction industry professionals.