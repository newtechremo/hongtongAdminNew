# API 11: Multi-Site Contractor Analytics

## 1. Endpoint Overview

**Purpose**: Retrieves comprehensive analytics and metrics for a contractor across all construction sites within a specified date range, providing enterprise-level insights for multi-site contractor management.

**Functionality**: This advanced analytics API aggregates data from multiple construction sites managed by a specific contractor, providing detailed statistics including attendance counts, partner company participation, document compliance, safety metrics, and employee feedback across all associated TongPlaces. It's designed for enterprise dashboards and comprehensive reporting requirements.

**Use Cases**:
- Executive dashboards for contractor performance monitoring
- Multi-site compliance reporting and analytics
- Cross-site resource allocation and management insights
- Comprehensive safety and attendance metrics aggregation

---

## 2. HTTP Method & URL

```
GET /v1/contractor-attendance-counts/contractor/{contractorUUID}/each-tong-places-detail
```

**URL Parameters**:
- `contractorUUID` (string, required): UUID of the contractor for multi-site analytics

---

## 3. Authentication & Authorization

**Authentication**: 
- Bearer Token (JWT) required
- Guards: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

**Authorization Roles**:
- **Contractor**: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER (hierarchyStrength: 0)
- **PartnerCompany**: ADMIN, OWNER, CO_OWNER, MANAGER, VIEWER (hierarchyStrength: 1)

**Role Hierarchy**: Contractor-level access with elevated privileges for comprehensive analytics across multiple sites.

---

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| contractorUUID | string (UUID) | Yes | Unique identifier of the contractor |

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| startDate | string (date) | Yes | Start date for analytics period (ISO 8601) | - |
| dateRangeKeyword | string | Yes | Time range type: 'daily', 'weekly', 'monthly' | - |

**Date Range Calculation**:
- `daily`: Same day analysis
- `weekly`: Monday to Sunday of the specified week
- `monthly`: Full calendar month analysis

---

## 5. Request/Response Examples

### Request Example
```http
GET /v1/contractor-attendance-counts/contractor/123e4567-e89b-12d3-a456-426614174000/each-tong-places-detail?startDate=2024-01-15&dateRangeKeyword=weekly
Authorization: Bearer <jwt_token>
```

### Success Response Example (200 OK)
```json
[
  {
    "tongPlace": {
      "uuid": "987fcdeb-51a2-4bc3-9876-543210987654",
      "name": "Construction Site Alpha",
      "address": "123 Main St, City",
      "timeZoneLocale": "Asia/Seoul",
      "state": "ACTIVE",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "attendanceSum": 450,
    "firstAttendanceCount": 35,
    "leaveWorkRate": 0.95,
    "partnerCompanyCount": 8,
    "workedPartnerCompany": 7,
    "riskAssessmentDocumentCount": 12,
    "riskAssessmentAdditionalRiskFactors": 8,
    "riskAssessmentTakeActionResult": 15,
    "TBMDocumentCount": 25,
    "emergencySirenCount": 2,
    "employeeFeedBackCount": 18,
    "processedEmployeeFeedBack": 16,
    "processedRate": 0.89
  },
  {
    "tongPlace": {
      "uuid": "456789ab-cdef-1234-5678-90abcdef1234",
      "name": "Construction Site Beta",
      "address": "456 Oak Ave, Town",
      "timeZoneLocale": "Asia/Seoul",
      "state": "ACTIVE",
      "createdAt": "2024-01-05T00:00:00.000Z"
    },
    "attendanceSum": 320,
    "firstAttendanceCount": 28,
    "leaveWorkRate": 0.92,
    "partnerCompanyCount": 6,
    "workedPartnerCompany": 5,
    "riskAssessmentDocumentCount": 9,
    "riskAssessmentAdditionalRiskFactors": 5,
    "riskAssessmentTakeActionResult": 11,
    "TBMDocumentCount": 18,
    "emergencySirenCount": 1,
    "employeeFeedBackCount": 12,
    "processedEmployeeFeedBack": 11,
    "processedRate": 0.92
  }
]
```

### Error Response Examples

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Invalid dateRangeKeyword format",
  "error": "Bad Request"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for contractor analytics",
  "error": "Forbidden"
}
```

**404 Not Found**
```json
{
  "statusCode": 404,
  "message": "Contractor not found",
  "error": "Not Found"
}
```

---

## 6. Business Logic

### Core Analytics Calculations
1. **Site Discovery**: Retrieves all TongPlaces associated with the contractor within the specified date range
2. **Timezone Handling**: Converts dates to each site's local timezone for accurate calculations
3. **Multi-Site Aggregation**: Parallel processing of analytics for each construction site

### Key Metrics Calculation
- **Attendance Metrics**: Total attendance, first-time attendance, leave work rates
- **Partner Company Analytics**: Total partner companies vs. actively working companies
- **Document Compliance**: Risk assessment and TBM document counts with additional risk factors
- **Safety Metrics**: Emergency siren activations and incident tracking
- **Employee Engagement**: Feedback collection and processing rates

### Advanced Features
- **Timezone-Aware Processing**: Each site's analytics calculated in local timezone
- **Parallel Data Processing**: Concurrent analytics calculation for optimal performance
- **Comprehensive Risk Assessment**: Integration with document management for compliance tracking

---

## 7. Error Handling

| Status Code | Scenario | Response |
|-------------|----------|----------|
| 400 | Invalid date format or range keyword | Bad Request with validation details |
| 401 | Missing or invalid JWT token | Unauthorized |
| 403 | Insufficient role permissions | Forbidden |
| 404 | Contractor not found | Not Found |
| 408 | Request timeout | Request Timeout |
| 429 | Rate limit exceeded | Too Many Requests |
| 500 | Internal server error | Internal Server Error |
| 503 | Service unavailable | Service Unavailable |

**Error Recovery**:
- Automatic retry for transient failures
- Graceful degradation for partial data availability
- Comprehensive error logging for debugging

---

## 8. Database Operations

### Primary Entities
- **TongPlace**: Construction site information and metadata
- **TongPlaceAttendance**: Site-specific attendance records
- **PartnerCompanyJoinToTongPlace**: Partner company associations
- **Documents**: Risk assessment and TBM documentation
- **EmergencySiren**: Safety incident tracking
- **EmployeeFeedback**: Worker feedback and processing status

### Query Optimization
- **Parallel Processing**: Concurrent database queries for multiple sites
- **Timezone Conversion**: Local timezone calculations for accuracy
- **Efficient Aggregation**: Optimized counting and statistical calculations

### Transaction Management
- Read-only operations with transaction isolation
- Connection pooling for performance
- Query timeout management for large datasets

---

## 9. Integration Points

### Internal Service Dependencies
- **TongPlacesService**: Site management and discovery
- **TongPlaceAttendanceCountsService**: Attendance statistics
- **PartnerCompanyJoinToTongPlacesService**: Partnership tracking
- **DocumentsService**: Compliance and safety documentation
- **EmergencySirensService**: Safety incident management
- **EmployeeFeedbackService**: Worker engagement metrics

### External Dependencies
- **Date Processing**: Moment.js for timezone handling
- **Authentication**: JWT token validation
- **Authorization**: Role-based access control

### API Relationships
- Supports downstream reporting and dashboard APIs
- Integrates with site-specific attendance management endpoints
- Feeds into executive reporting and analytics systems

---

## 10. Performance Considerations

### Optimization Strategies
- **Parallel Processing**: Concurrent analytics calculation for multiple sites
- **Efficient Queries**: Optimized database queries with proper indexing
- **Connection Pooling**: Database connection management for high concurrency
- **Response Caching**: Potential for result caching based on date ranges

### Scalability Features
- **Horizontal Scaling**: Supports multiple contractor analytics simultaneously
- **Database Optimization**: Efficient aggregation queries for large datasets
- **Memory Management**: Optimized data structures for large result sets

### Performance Metrics
- Typical response time: 2-5 seconds for 10+ sites
- Memory usage: Optimized for large multi-site datasets
- Concurrent request handling: Supports multiple analytics requests

---

## 11. Security & Compliance

### Data Protection
- **Role-Based Access**: Strict contractor-level authorization
- **Data Filtering**: Only contractor-associated sites included in results
- **Token Validation**: Comprehensive JWT authentication

### Audit & Compliance
- **Access Logging**: All analytics requests logged for audit
- **Data Privacy**: PII protection in aggregated metrics
- **Compliance Reporting**: Supports regulatory reporting requirements

### Security Measures
- **Input Validation**: Comprehensive parameter validation
- **SQL Injection Prevention**: Parameterized queries and ORM protection
- **Rate Limiting**: Protection against abuse and DoS attacks
- **Emergency Siren Guard**: Additional security layer for critical operations

**Compliance Standards**:
- Construction industry safety regulations
- Data protection and privacy laws
- Enterprise audit requirements
- Multi-site operational compliance tracking