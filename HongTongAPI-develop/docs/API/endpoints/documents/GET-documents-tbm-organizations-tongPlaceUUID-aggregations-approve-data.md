# GET /v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data

## 1. Endpoint Overview
Retrieves aggregated TBM (Tool Box Meeting) document approval data organized by construction site entities including contractors and partner companies. This API provides organizational-level insights into TBM document approval patterns, compliance rates, and management oversight capabilities for construction safety meetings.

**Primary Functions:**
- Aggregate TBM document approval data by organizational structure
- Provide contractor and partner company specific TBM compliance analytics
- Support organizational hierarchy filtering for targeted reporting
- Enable management oversight of safety meeting documentation compliance

## 2. HTTP Method & URL
- **Method:** `GET`
- **URL:** `/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data`
- **Content-Type:** `application/json`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication
- `EmergencySirenGuard` - Emergency status check
- `RoleGuard` - Role-based access control

### Authorization Requirements
- Valid JWT token in Authorization header
- User must have access to the specified construction site
- No emergency siren active for the user's context

### Permission Levels
- **OWNER** - Full access to all organizational aggregation data
- **CO_OWNER** - Full access to all organizational aggregation data
- **MANAGER** - Management access to relevant organizational data
- **VIEWER** - Read-only access to organizational aggregations
- **COMMON_MEMBER** - Basic access to relevant organizational data

### Entity-Specific Access Control
- **Contractor Managers**: Can only access data for their associated contractors
- **Partner Company Managers**: Can only access data for their associated partner companies
- **Construction Site Managers**: Full access to all organizational data for the site

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | `string` | Yes | Construction site identifier | Valid UUID v4 format |

### Query Parameters

| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| `contractorUUID` | `string` | No | Filter by specific contractor | - | Valid UUID v4 format, mutually exclusive with partnerCompanyUUID |
| `partnerCompanyUUID` | `string` | No | Filter by specific partner company | - | Valid UUID v4 format, mutually exclusive with contractorUUID |
| `count` | `number` | No | Number of items per page | 10 | 1-100 |
| `page` | `number` | No | Page number for pagination | 1 | Positive integer |

### Parameter Constraints
- **Mutual Exclusivity**: `contractorUUID` and `partnerCompanyUUID` cannot be used together
- **Access Validation**: Users can only filter by entities they have permission to access

### Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example (All Organizations)
```http
GET /v1/documents/tbm-documents/organizations/550e8400-e29b-41d4-a716-446655440000/aggregations/approve-data?count=20&page=1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Request Example (Specific Contractor)
```http
GET /v1/documents/tbm-documents/organizations/550e8400-e29b-41d4-a716-446655440000/aggregations/approve-data?contractorUUID=contractor-uuid-123&count=15&page=1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "aggregationData": {
    "tongPlace": {
      "_id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "서울 재개발 프로젝트",
      "address": "서울시 강남구 테헤란로 123",
      "totalTBMDocuments": 89,
      "approvedDocuments": 72,
      "pendingDocuments": 12,
      "rejectedDocuments": 5,
      "approvalRate": 80.9
    },
    "contractors": [
      {
        "_id": "contractor-uuid-123",
        "name": "ABC 건설",
        "businessRegisterNumber": "123-45-67890",
        "tbmDocumentStats": {
          "totalDocuments": 45,
          "approvedDocuments": 38,
          "pendingDocuments": 5,
          "rejectedDocuments": 2,
          "approvalRate": 84.4,
          "averageApprovalTime": "2.3 days"
        },
        "recentTBMDocuments": [
          {
            "_id": "tbm-doc-001",
            "title": "굴착 안전 점검 회의",
            "meetingDate": "2024-08-20T00:00:00.000Z",
            "approveState": "APPROVED",
            "attendeeCount": 15,
            "safetyTopics": ["굴착 안전", "장비 점검", "개인보호구 착용"],
            "approvedAt": "2024-08-20T16:30:00.000Z"
          }
        ],
        "partnerCompanies": [
          {
            "_id": "partner-company-uuid-456",
            "name": "XYZ 협력업체",
            "businessRegisterNumber": "098-76-54321",
            "tbmDocumentStats": {
              "totalDocuments": 23,
              "approvedDocuments": 19,
              "pendingDocuments": 3,
              "rejectedDocuments": 1,
              "approvalRate": 82.6,
              "averageApprovalTime": "1.8 days"
            },
            "recentTBMDocuments": [
              {
                "_id": "tbm-doc-002",
                "title": "전기 작업 안전 회의",
                "meetingDate": "2024-08-21T00:00:00.000Z",
                "approveState": "PENDING",
                "attendeeCount": 8,
                "safetyTopics": ["전기 안전", "감전 방지", "작업 절차"]
              }
            ]
          }
        ]
      }
    ],
    "independentPartnerCompanies": [
      {
        "_id": "partner-company-uuid-789",
        "name": "독립 협력업체",
        "businessRegisterNumber": "555-66-77888",
        "tbmDocumentStats": {
          "totalDocuments": 21,
          "approvedDocuments": 15,
          "pendingDocuments": 4,
          "rejectedDocuments": 2,
          "approvalRate": 71.4,
          "averageApprovalTime": "3.1 days"
        },
        "recentTBMDocuments": [
          {
            "_id": "tbm-doc-003",
            "title": "용접 작업 안전점검",
            "meetingDate": "2024-08-19T00:00:00.000Z",
            "approveState": "APPROVED",
            "attendeeCount": 12,
            "safetyTopics": ["용접 안전", "화재 예방", "환기 관리"],
            "approvedAt": "2024-08-19T18:45:00.000Z"
          }
        ]
      }
    ]
  },
  "summaryStatistics": {
    "totalOrganizations": 3,
    "averageApprovalRate": 79.6,
    "totalTBMDocuments": 89,
    "totalApprovedDocuments": 72,
    "totalPendingDocuments": 12,
    "totalRejectedDocuments": 5,
    "complianceRating": "GOOD",
    "trendsAnalysis": {
      "weeklyTrend": "INCREASING",
      "monthlyApprovalRate": 82.1,
      "previousMonthApprovalRate": 77.8,
      "improvement": 4.3
    }
  },
  "pagination": {
    "page": 1,
    "count": 20,
    "totalPages": 1,
    "totalItems": 3,
    "hasNext": false,
    "hasPrevious": false
  }
}
```

### Error Response Examples

#### 400 Bad Request (Mutual Exclusivity Violation)
```json
{
  "message": "Bad Request - invalid Request Query parameter",
  "statusCode": 400,
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

#### 403 Forbidden (Contractor Access Denied)
```json
{
  "message": "Forbidden - not allowed access this resource data. Not Contractor User",
  "statusCode": 403
}
```

#### 403 Forbidden (Other Entity Access Denied)
```json
{
  "message": "Forbidden - not allowed access Other Contractor resource data",
  "statusCode": 403
}
```

## 6. Business Logic

### Core Processing
1. **Authentication & Authorization**: Verify JWT token and entity-specific permissions
2. **Parameter Validation**: Ensure mutual exclusivity of contractor/partner company filters
3. **Entity Access Control**: Validate user permissions for requested organizational data
4. **Data Aggregation**: Calculate TBM document statistics by organizational structure
5. **Response Construction**: Return hierarchical aggregation data with statistics

### Organizational Hierarchy Logic
- **Construction Site Level**: Overall TBM document statistics for the entire site
- **Contractor Level**: Aggregated data for each contractor and their partner companies
- **Partner Company Level**: Independent partner companies and contractor-affiliated companies
- **Cross-Reference Mapping**: Partner companies working with multiple contractors

### Aggregation Calculations
- **Approval Rates**: Percentage of approved TBM documents per organization
- **Average Approval Time**: Time between document submission and approval
- **Compliance Trends**: Weekly and monthly trend analysis
- **Safety Topic Analysis**: Most common safety topics discussed in TBM meetings

### Access Control Logic
- **Contractor Managers**: Limited to their contractor's data and associated partner companies
- **Partner Company Managers**: Access only to their partner company's data
- **Site Managers**: Full access to all organizational aggregations
- **Permission Validation**: Real-time verification of entity access rights

## 7. Error Handling

### Error Scenarios

| Status Code | Condition | Response |
|-------------|-----------|----------|
| 400 | Both contractorUUID and partnerCompanyUUID provided | Invalid query parameter error |
| 400 | Invalid UUID format | Bad request with validation details |
| 401 | Invalid or missing JWT token | Unauthorized access message |
| 403 | No contractor permissions when contractorUUID specified | Contractor access denied |
| 403 | No partner company permissions when partnerCompanyUUID specified | Partner company access denied |
| 403 | Accessing other entity's data | Cross-entity access denied |
| 404 | TongPlace not found | Construction site not found |
| 408 | Database aggregation timeout | Request timeout message |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Aggregation calculation error | Internal server error |

### Error Response Format
```json
{
  "message": "Error description",
  "statusCode": 400,
  "error": "Error type"
}
```

## 8. Database Operations

### Primary Queries
1. **TongPlace Validation**: Verify construction site exists and user has access
2. **Entity Permission Check**: Validate contractor/partner company access permissions
3. **TBM Document Aggregation**: Calculate approval statistics by organization
4. **Partner Company Mapping**: Resolve contractor-partner company relationships
5. **Trend Analysis**: Historical approval rate calculations

### Database Collections
- **tbm-documents** - Primary TBM document storage
- **contractors** - Contractor information and relationships
- **partner-companies** - Partner company details
- **partner-company-join-to-tong-place** - Contractor-partner company relationships
- **tong-places** - Construction site information

### Aggregation Pipelines
- **Organization Grouping**: Group TBM documents by contractor and partner company
- **Approval Statistics**: Calculate approval rates, average times, and trends
- **Cross-Reference Resolution**: Map partner companies to their associated contractors
- **Pagination Support**: Efficient pagination of aggregated organizational data

## 9. Integration Points

### External Dependencies
- **MongoDB**: Document storage and aggregation processing
- **MySQL**: User authentication and entity relationship data
- **Redis**: Session management and caching

### Internal Dependencies
- **Documents Service**: TBM document aggregation business logic
- **Partner Company Join Service**: Contractor-partner company relationship management
- **TongPlaces Service**: Construction site access validation
- **Authentication System**: JWT token validation and permission checking

### Related APIs
- **GET** `/v1/documents/tbm-documents/{tongPlaceUUID}` - Individual TBM document listing
- **GET** `/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data` - Risk assessment aggregations
- **GET** `/v1/documents/work-plan-documents/organizations/{tongPlaceUUID}/aggregations/approve-data` - Work plan aggregations
- **POST** `/v1/documents/tbm-documents` - Create new TBM documents

## 10. Performance Considerations

### Optimization Features
- **Aggregation Pipeline**: Optimized MongoDB aggregation for organizational statistics
- **Index Strategy**: Compound indexes on tongPlace, contractor, and partner company
- **Caching Layer**: Redis caching of frequently accessed aggregation results
- **Connection Pooling**: Efficient database connection management

### Performance Metrics
- **Response Time**: < 3000ms for complex organizational aggregations
- **Memory Usage**: ~100MB for large organizational datasets
- **Database Load**: Optimized aggregation pipelines reduce compute overhead
- **Concurrent Requests**: Supports 50+ concurrent aggregation queries

### Scalability Considerations
- **Horizontal Scaling**: Stateless design supports load balancing
- **Database Sharding**: Aggregation data can be sharded by construction site
- **Cache Strategy**: Multi-level caching for aggregation results
- **Query Optimization**: Efficient MongoDB aggregation pipeline design

## 11. Security & Compliance

### Data Protection
- **Entity-Level Security**: Strict access control based on organizational permissions
- **Data Segregation**: Users can only access data from their associated entities
- **Aggregation Security**: Sensitive data masked based on user access levels
- **Audit Logging**: Complete tracking of organizational data access

### Security Measures
- **Permission Validation**: Real-time verification of entity access rights
- **Cross-Entity Protection**: Prevent unauthorized access to other organizations' data
- **Input Sanitization**: All parameters validated and sanitized
- **Rate Limiting**: Prevent abuse of resource-intensive aggregation endpoints

### Compliance Features
- **Organizational Compliance**: Support Korean construction safety meeting requirements
- **TBM Documentation**: Comprehensive tool box meeting record compliance
- **Audit Requirements**: Complete history of organizational TBM compliance
- **Regulatory Reporting**: Generate organizational compliance reports

### Audit Considerations
- **Access Logging**: Log all organizational aggregation requests with user context
- **Compliance Monitoring**: Track organizational TBM compliance rates
- **Trend Analysis**: Monitor safety meeting compliance trends over time
- **Performance Analytics**: Organizational safety performance metrics

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-24  
**API Version**: v1  
**Documentation Version**: 1.0