# GET /v1/subscribe-plans/available/list - List Available Subscription Plans

## 1. Endpoint Overview

This endpoint retrieves all available subscription plans that can be ordered by users. It serves as the primary catalog endpoint for subscription plan discovery and selection within the HyeonJangTong platform. The API supports pagination and keyword-based filtering to help users find appropriate subscription plans for their construction management needs.

**Primary Functions:**
- List all orderable subscription plans
- Support pagination for large plan catalogs
- Enable keyword-based search filtering
- Provide complete subscription plan metadata
- Support quota template integration for resource management
- Return pricing and duration information for subscription decision-making

**Business Context:**
This API is critical for the subscription commerce flow, allowing users to browse and select subscription plans that determine their resource quotas, feature access, and billing arrangements within the construction site management platform.

---

## 2. HTTP Method & URL

**Method:** `GET`  
**URL:** `/v1/subscribe-plans/available/list`  
**Version:** v1  
**Content-Type:** `application/json`

**Query Parameters Support:** Yes (pagination and filtering)

---

## 3. Authentication & Authorization

**Authentication Required:** No  
**Guards Applied:** None  
**Public Access:** Yes

**Access Level:**
- This endpoint is publicly accessible without authentication
- No JWT token required
- No user verification needed
- Open access for subscription plan browsing

**Design Rationale:**
Public access enables potential customers to browse subscription options before creating accounts, supporting the customer acquisition and conversion funnel.

---

## 4. Request Parameters

### Query Parameters Schema
```typescript
{
  page?: number;        // Page number for pagination (default: 1)
  count?: number;       // Items per page (default: DEFAULT_PAGE_ITEM_COUNT)
  keyword?: string;     // Search keyword for filtering plans
}
```

### Query Parameter Validation
| Parameter | Type | Validation | Default | Description |
|-----------|------|------------|---------|-------------|
| page | number | `@IsOptional()` | 1 | Page number for pagination |
| count | number | `@IsOptional()` | DEFAULT_PAGE_ITEM_COUNT | Number of items per page |
| keyword | string | `@IsOptional()` `@IsString()` `@Length(0, 1000)` | - | Search keyword for plan filtering |

### Request Examples

#### Basic Request (Default Pagination)
```bash
curl -X GET 'https://api.example.com/v1/subscribe-plans/available/list'
```

#### Request with Pagination
```bash
curl -X GET 'https://api.example.com/v1/subscribe-plans/available/list?page=2&count=10'
```

#### Request with Keyword Search
```bash
curl -X GET 'https://api.example.com/v1/subscribe-plans/available/list?keyword=basic&page=1&count=5'
```

#### Request with Full Parameters
```bash
curl -X GET 'https://api.example.com/v1/subscribe-plans/available/list?keyword=construction&page=1&count=20'
```

---

## 5. Request/Response Examples

### Successful Response (Multiple Plans)
```json
[
  {
    "uuid": "plan-uuid-123e4567-e89b-12d3-a456-426614174000",
    "name": "HyeonJangTong Basic Plan",
    "description": "Essential construction site management features for small teams",
    "price": 29900,
    "duration": "Monthly",
    "createdAt": "2024-01-10T00:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z",
    "deletedAt": null,
    "version": 1
  },
  {
    "uuid": "plan-uuid-234e5678-e89b-12d3-a456-426614174111",
    "name": "HyeonJangTong Pro Plan", 
    "description": "Advanced features for large construction projects with enhanced collaboration tools",
    "price": 79900,
    "duration": "Monthly",
    "createdAt": "2024-01-10T00:00:00Z",
    "updatedAt": "2024-01-20T14:15:00Z",
    "deletedAt": null,
    "version": 2
  },
  {
    "uuid": "plan-uuid-345e6789-e89b-12d3-a456-426614174222",
    "name": "HyeonJangTong Enterprise Annual",
    "description": "Complete enterprise solution with annual commitment and volume pricing",
    "price": 599900,
    "duration": "Annual", 
    "createdAt": "2024-01-10T00:00:00Z",
    "updatedAt": "2024-01-18T16:45:00Z",
    "deletedAt": null,
    "version": 1
  }
]
```

### Response with Filtered Results (Keyword Search)
```json
[
  {
    "uuid": "plan-uuid-123e4567-e89b-12d3-a456-426614174000",
    "name": "HyeonJangTong Basic Plan",
    "description": "Essential construction site management features for small teams",
    "price": 29900,
    "duration": "Monthly",
    "createdAt": "2024-01-10T00:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z", 
    "deletedAt": null,
    "version": 1
  }
]
```

### Empty Response (No Plans Found)
```json
[]
```

### Response with Promotional Plan
```json
[
  {
    "uuid": "plan-uuid-456e7890-e89b-12d3-a456-426614174333",
    "name": "HyeonJangTong Promotion Plan",
    "description": "Limited-time promotional offering with enhanced features at reduced pricing",
    "price": 0,
    "duration": "Monthly",
    "createdAt": "2024-01-20T00:00:00Z",
    "updatedAt": "2024-01-20T00:00:00Z",
    "deletedAt": null,
    "version": 1
  }
]
```

---

## 6. Business Logic

### Core Filtering Logic
1. **Keyword Search:** Implements keyword-based filtering using `FindSubscribePlansByKeywordConditionBuilder`
2. **Availability Filter:** Only returns active, non-deleted subscription plans
3. **Pagination Processing:** Applies standard pagination with configurable page size
4. **Result Ordering:** Plans returned in creation order or relevance-based ordering

### Subscription Plan Types
Based on the enum system, the following plan types are supported:
- **PROMOTION:** Special promotional pricing plans
- **FREE:** No-cost trial or basic plans
- **BASIC:** Standard feature set for small teams
- **PRO:** Enhanced features for larger operations
- **PAY-AS-YOU-GO:** Usage-based pricing model

### Duration Options
- **Monthly:** Recurring monthly billing cycle
- **Annual:** Annual commitment with potential cost savings

### Search Algorithm
```typescript
// Keyword filtering implementation
const queryBuilder = new FindSubscribePlansByKeywordConditionBuilder();
queryBuilder.setKeywordFilterCondition(query.keyword || '');
const whereConditions = queryBuilder.build();

// Query execution with filtering
const plans = await repository.find({ 
  where: whereConditions, 
  withDeleted: false 
});
```

### Pagination Logic
```typescript
// Pagination processing
const pageItemCount = query.count || DEFAULT_PAGE_ITEM_COUNT;
const pageNumber = GetPageNo(query.page); // Normalizes page number
query.page = pageNumber;
query.count = pageItemCount;
```

### Plan Availability Rules
- Only non-deleted plans are returned (`withDeleted: false`)
- All active plans are considered "available" for ordering
- No user-specific availability filtering (public access)
- Plans maintain soft-delete capability for data integrity

---

## 7. Error Handling

### Standard Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request: Invalid pagination parameters",
  "error": "Bad Request"
}
```

**Common Causes:**
- Invalid page number (negative values)
- Invalid count parameter (negative or excessive values)
- Malformed keyword parameter

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout: Query execution exceeded time limit",
  "error": "Request Timeout"
}
```

#### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Gone: Subscription plan catalog temporarily unavailable",
  "error": "Gone"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests: Rate limit exceeded for subscription plan queries",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error: Database query failed",
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service Unavailable: Subscription service temporarily unavailable",
  "error": "Service Unavailable"
}
```

### Error Scenarios
- **Database Connection Failure:** Service temporarily unavailable
- **Query Timeout:** Large result sets exceed processing time limits
- **Invalid Parameters:** Malformed or out-of-range pagination parameters
- **Rate Limiting:** Excessive requests trigger throttling
- **Service Degradation:** System performance issues affect response times

---

## 8. Database Operations

### Primary Query Operations
```sql
-- Basic subscription plan retrieval
SELECT uuid, name, description, price, duration, createdAt, updatedAt, deletedAt, version
FROM SubscribePlan 
WHERE deletedAt IS NULL
ORDER BY createdAt DESC
LIMIT ? OFFSET ?

-- Keyword-filtered query
SELECT uuid, name, description, price, duration, createdAt, updatedAt, deletedAt, version
FROM SubscribePlan 
WHERE deletedAt IS NULL 
  AND (name LIKE ? OR description LIKE ?)
ORDER BY createdAt DESC
LIMIT ? OFFSET ?
```

### Entity Schema
```typescript
@Entity()
class SubscribePlan extends RemoBaseParanoidVersioningEntity {
  @Column({ type: 'varchar', length: '500' })
  name: string;
  
  @Column({ type: 'varchar', length: 2000 })
  description: string;
  
  @Column({ nullable: false, default: 0 })
  price: number;
  
  @Column({ type: 'varchar' })
  duration: TSubscriptionDuration;
  
  @OneToMany(() => OrganizationQuota, quota => quota.subscribePlan)
  quota: OrganizationQuota[];
  
  @OneToMany(() => Payment, payment => payment.subscribePlan)
  payments: Payment[];
}
```

### Index Optimization
- **Primary Index:** UUID primary key for fast lookups
- **Search Index:** Composite index on (name, description) for keyword searches
- **Status Index:** Index on deletedAt for soft-delete filtering
- **Ordering Index:** Index on createdAt for result ordering

### Query Performance
- **Soft Delete Filtering:** Efficient `deletedAt IS NULL` filtering
- **Pagination:** LIMIT/OFFSET implementation for memory efficiency
- **Keyword Search:** Optimized LIKE queries with appropriate indexing
- **Connection Pooling:** Managed database connections for scalability

---

## 9. Integration Points

### Quota Template System
- **Organization Quota Integration:** Plans linked to quota templates defining resource limits
- **Resource Allocation:** Plan selection determines available resources (storage, users, features)
- **Quota Enforcement:** Active quotas enforce subscription plan limitations

### Payment Processing Integration
- **Payment Entity Relationship:** Plans connected to payment processing system
- **Billing Integration:** Plan pricing information feeds billing calculations
- **Payment Tracking:** Subscription payments tracked against selected plans

### User Subscription Flow
- **Plan Selection:** This endpoint enables plan browsing and selection
- **Subscription Creation:** Selected plans feed into subscription creation workflows
- **Account Provisioning:** Plan features determine account setup and configuration

### Related API Dependencies
- **POST /v1/payments/confirm** - Payment processing for selected plans
- **GET /v1/organization-quota** - Quota management based on plan selection
- **POST /v1/subscribe-plans** - Administrative plan creation (deprecated)
- **GET /v1/quota-templates** - Template management for plan configuration

### External Service Dependencies
- **Payment Gateway:** Toss Payments integration for subscription billing
- **Quota Management:** Resource quota enforcement based on plan selection
- **Feature Flags:** Plan-based feature access control

---

## 10. Performance Considerations

### Query Optimization
1. **Index Usage:** Leverages database indexes for efficient filtering and sorting
2. **Pagination:** Memory-efficient pagination prevents large result set issues
3. **Selective Queries:** Only retrieves necessary columns for response formatting
4. **Connection Pooling:** Optimized database connection management

### Caching Strategy
- **Plan Catalog Caching:** Subscription plans cached in Redis with TTL
- **Search Results Caching:** Popular keyword searches cached for performance
- **Static Content:** Plan metadata cached at CDN level for global distribution

### Scalability Considerations
- **Read Replicas:** Query routing to read-only database replicas
- **Horizontal Scaling:** Stateless design supports load balancing
- **CDN Integration:** Plan data distributed via content delivery network
- **Rate Limiting:** Protection against abuse and excessive API usage

### Performance Metrics
- **Response Time:** < 100ms for cached results, < 300ms for database queries
- **Throughput:** 1000+ requests per minute under normal load
- **Cache Hit Rate:** > 90% for popular plan queries
- **Database Load:** < 10% CPU utilization under normal operations

### Optimization Strategies
- **Query Result Caching:** Frequently accessed plans cached in memory
- **Pagination Optimization:** Efficient offset-based pagination with query optimization
- **Search Index Optimization:** Full-text search capabilities for improved keyword matching
- **Connection Pool Tuning:** Optimal connection pool sizing for concurrent requests

---

## 11. Security & Compliance

### Public Access Security
1. **Rate Limiting:** Implemented to prevent abuse of public endpoint
2. **Input Validation:** Comprehensive validation of query parameters
3. **SQL Injection Prevention:** Parameterized queries prevent injection attacks
4. **Output Sanitization:** Response data sanitized to prevent information leakage

### Data Protection
- **Sensitive Information Filtering:** No user-specific or sensitive data in responses
- **Plan Information Security:** Only public plan details exposed
- **Audit Logging:** All plan access requests logged for monitoring
- **Error Information Security:** Error responses don't leak system internals

### Rate Limiting Implementation
```typescript
// Rate limiting configuration
@ApiTooManyRequestsResponse({
  description: TOO_MANY_RESPONSE_MESSAGE,
  type: TooManyRequestResponse,
})
```

### Compliance Considerations
- **GDPR Compliance:** No personal data processed in public plan listings
- **Data Minimization:** Only necessary plan information returned
- **Transparency:** Clear pricing and feature information for regulatory compliance
- **Accessibility:** API design supports accessibility requirements

### Security Monitoring
- **Request Pattern Analysis:** Monitor for unusual access patterns
- **Rate Limit Tracking:** Alert on rate limit violations
- **Error Rate Monitoring:** Track error rates for security anomalies
- **Performance Monitoring:** Detect potential DoS attacks through performance degradation

### Security Best Practices
- **No Authentication Data:** Public endpoint avoids authentication complexity
- **Minimal Data Exposure:** Only essential plan information exposed
- **Secure Headers:** Appropriate security headers in HTTP responses
- **Input Sanitization:** All query parameters properly validated and sanitized

---

## API Integration Notes

**Related Endpoints:**
- `POST /v1/subscribe-plans` - Administrative plan creation (deprecated)
- `POST /v1/payments/confirm` - Payment processing for selected plans
- `GET /v1/organization-quota` - Quota management integration
- `GET /v1/quota-templates` - Template configuration for plans

**Client Implementation Guidelines:**
- Implement client-side caching for plan catalog data
- Handle pagination efficiently with progressive loading
- Provide search functionality with debounced keyword input
- Cache plan details locally to reduce API calls
- Implement proper error handling for network failures

**Performance Recommendations:**
- Cache plan catalog data with appropriate TTL
- Implement incremental loading for large plan catalogs
- Use search debouncing to reduce API calls during typing
- Preload popular plan data for improved user experience
- Monitor cache hit rates and adjust caching strategy accordingly

**Testing Guidelines:**
- Test pagination with various page sizes and positions
- Verify keyword search functionality with edge cases
- Test API rate limiting behavior under load
- Validate response format consistency across different scenarios
- Performance test with large plan catalogs to ensure scalability