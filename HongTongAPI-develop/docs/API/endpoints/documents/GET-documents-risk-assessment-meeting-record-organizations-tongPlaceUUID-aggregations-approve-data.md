# GET /v1/documents/risk-assessment-meeting-record-documents/organizations/{tongPlaceUUID}/aggregations/approve-data

## 1. Endpoint Overview
Retrieves aggregated risk assessment meeting record document approval data organized by construction site entities including contractors and partner companies. This API provides organizational-level insights into risk assessment meeting documentation compliance, approval patterns, and management oversight capabilities for construction safety governance.

**Primary Functions:**
- Aggregate risk assessment meeting record approval data by organizational structure
- Provide contractor and partner company specific meeting record compliance analytics
- Support organizational hierarchy filtering for targeted safety meeting reporting
- Enable management oversight of risk assessment meeting documentation compliance

## 2. HTTP Method & URL
- **Method:** `GET`
- **URL:** `/v1/documents/risk-assessment-meeting-record-documents/organizations/{tongPlaceUUID}/aggregations/approve-data`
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
- **OWNER** - Full access to all organizational meeting record aggregation data
- **CO_OWNER** - Full access to all organizational meeting record aggregation data
- **MANAGER** - Management access to relevant organizational meeting data
- **VIEWER** - Read-only access to organizational meeting record aggregations
- **COMMON_MEMBER** - Basic access to relevant organizational meeting data

### Entity-Specific Access Control
- **Contractor Managers**: Can only access meeting record data for their associated contractors
- **Partner Company Managers**: Can only access meeting record data for their associated partner companies
- **Construction Site Managers**: Full access to all organizational meeting record data for the site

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
GET /v1/documents/risk-assessment-meeting-record-documents/organizations/550e8400-e29b-41d4-a716-446655440000/aggregations/approve-data?count=20&page=1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Request Example (Specific Contractor)
```http
GET /v1/documents/risk-assessment-meeting-record-documents/organizations/550e8400-e29b-41d4-a716-446655440000/aggregations/approve-data?contractorUUID=contractor-uuid-123&count=15&page=1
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
      "totalMeetingRecords": 156,
      "approvedRecords": 128,
      "pendingRecords": 18,
      "rejectedRecords": 10,
      "approvalRate": 82.1
    },
    "contractors": [
      {
        "_id": "contractor-uuid-123",
        "name": "ABC 건설",
        "businessRegisterNumber": "123-45-67890",
        "meetingRecordStats": {
          "totalRecords": 78,
          "approvedRecords": 68,
          "pendingRecords": 7,
          "rejectedRecords": 3,
          "approvalRate": 87.2,
          "averageApprovalTime": "1.8 days",
          "meetingFrequency": "2.3 per week"
        },
        "recentMeetingRecords": [
          {
            "_id": "meeting-record-001",
            "title": "굴착작업 위험성 평가 회의록",
            "meetingDate": "2024-08-20T00:00:00.000Z",
            "approveState": "APPROVED",
            "attendeeCount": 18,
            "riskFactorsDiscussed": [
              {
                "category": "추락 위험",
                "severity": "HIGH",
                "mitigationPlan": "안전난간 설치 및 안전벨트 착용 의무화"
              },
              {
                "category": "굴착부 붕괴",
                "severity": "MEDIUM",
                "mitigationPlan": "토압판 설치 및 정기 점검"
              }
            ],
            "actionItems": 5,
            "completedActions": 3,
            "approvedAt": "2024-08-20T16:30:00.000Z"
          }
        ],
        "partnerCompanies": [
          {
            "_id": "partner-company-uuid-456",
            "name": "XYZ 협력업체",
            "businessRegisterNumber": "098-76-54321",
            "meetingRecordStats": {
              "totalRecords": 34,
              "approvedRecords": 29,
              "pendingRecords": 4,
              "rejectedRecords": 1,
              "approvalRate": 85.3,
              "averageApprovalTime": "1.5 days",
              "meetingFrequency": "1.8 per week"
            },
            "recentMeetingRecords": [
              {
                "_id": "meeting-record-002",
                "title": "전기작업 안전 회의록",
                "meetingDate": "2024-08-21T00:00:00.000Z",
                "approveState": "PENDING",
                "attendeeCount": 12,
                "riskFactorsDiscussed": [
                  {
                    "category": "감전 위험",
                    "severity": "HIGH",
                    "mitigationPlan": "절연장비 사용 및 전원차단 확인"
                  }
                ],
                "actionItems": 3,
                "completedActions": 0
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
        "meetingRecordStats": {
          "totalRecords": 44,
          "approvedRecords": 31,
          "pendingRecords": 7,
          "rejectedRecords": 6,
          "approvalRate": 70.5,
          "averageApprovalTime": "2.4 days",
          "meetingFrequency": "1.5 per week"
        },
        "recentMeetingRecords": [
          {
            "_id": "meeting-record-003",
            "title": "용접작업 위험성 평가 회의",
            "meetingDate": "2024-08-19T00:00:00.000Z",
            "approveState": "APPROVED",
            "attendeeCount": 15,
            "riskFactorsDiscussed": [
              {
                "category": "화재 위험",
                "severity": "HIGH",
                "mitigationPlan": "소화기 배치 및 화기감시자 배치"
              },
              {
                "category": "유독가스",
                "severity": "MEDIUM",
                "mitigationPlan": "환기시설 확보 및 보호구 착용"
              }
            ],
            "actionItems": 4,
            "completedActions": 4,
            "approvedAt": "2024-08-19T18:45:00.000Z"
          }
        ]
      }
    ]
  },
  "summaryStatistics": {
    "totalOrganizations": 3,
    "averageApprovalRate": 80.9,
    "totalMeetingRecords": 156,
    "totalApprovedRecords": 128,
    "totalPendingRecords": 18,
    "totalRejectedRecords": 10,
    "complianceRating": "GOOD",
    "riskManagement": {
      "highRiskFactorsIdentified": 45,
      "mediumRiskFactorsIdentified": 78,
      "lowRiskFactorsIdentified": 123,
      "totalActionItems": 234,
      "completedActionItems": 189,
      "actionCompletionRate": 80.8
    },
    "trendsAnalysis": {
      "weeklyTrend": "STABLE",
      "monthlyApprovalRate": 82.1,
      "previousMonthApprovalRate": 79.6,
      "improvement": 2.5,
      "meetingFrequencyTrend": "INCREASING"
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
3. **Entity Access Control**: Validate user permissions for requested organizational meeting data
4. **Meeting Record Aggregation**: Calculate risk assessment meeting statistics by organizational structure
5. **Risk Analysis**: Aggregate risk factor data and action item completion rates
6. **Response Construction**: Return hierarchical aggregation data with comprehensive statistics

### Organizational Meeting Record Logic
- **Construction Site Level**: Overall meeting record statistics for the entire site
- **Contractor Level**: Aggregated data for each contractor and their partner companies
- **Partner Company Level**: Independent partner companies and contractor-affiliated companies
- **Meeting Compliance**: Track regular meeting schedules and attendance rates

### Risk Assessment Aggregation Calculations
- **Approval Rates**: Percentage of approved meeting records per organization
- **Average Approval Time**: Time between meeting record submission and approval
- **Risk Factor Analysis**: Categorization and severity analysis of identified risks
- **Action Item Tracking**: Completion rates of safety action items from meetings
- **Meeting Frequency**: Average number of meetings per organization per time period

### Access Control Logic
- **Contractor Managers**: Limited to their contractor's meeting data and associated partner companies
- **Partner Company Managers**: Access only to their partner company's meeting data
- **Site Managers**: Full access to all organizational meeting record aggregations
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
| 403 | Accessing other entity's meeting data | Cross-entity access denied |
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
3. **Meeting Record Aggregation**: Calculate approval and compliance statistics by organization
4. **Risk Factor Analysis**: Aggregate risk categories and severity levels
5. **Action Item Analysis**: Calculate completion rates and trends
6. **Partner Company Mapping**: Resolve contractor-partner company relationships

### Database Collections
- **risk-assessment-meeting-record-documents** - Primary meeting record storage
- **contractors** - Contractor information and relationships
- **partner-companies** - Partner company details
- **partner-company-join-to-tong-place** - Contractor-partner company relationships
- **tong-places** - Construction site information

### Aggregation Pipelines
- **Organization Grouping**: Group meeting records by contractor and partner company
- **Risk Analysis**: Aggregate risk factors by category and severity
- **Approval Statistics**: Calculate approval rates, average times, and trends
- **Action Item Tracking**: Aggregate action item creation and completion data
- **Cross-Reference Resolution**: Map partner companies to their associated contractors

## 9. Integration Points

### External Dependencies
- **MongoDB**: Document storage and aggregation processing
- **MySQL**: User authentication and entity relationship data
- **Redis**: Session management and caching

### Internal Dependencies
- **Documents Service**: Risk assessment meeting record aggregation business logic
- **Partner Company Join Service**: Contractor-partner company relationship management
- **TongPlaces Service**: Construction site access validation
- **Authentication System**: JWT token validation and permission checking

### Related APIs
- **GET** `/v1/documents/risk-assessment-meeting-record-documents/{tongPlaceUUID}` - Individual meeting record listing
- **GET** `/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data` - Risk assessment aggregations
- **GET** `/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data` - TBM aggregations
- **POST** `/v1/documents/risk-assessment-meeting-record-documents` - Create new meeting records

## 10. Performance Considerations

### Optimization Features
- **Aggregation Pipeline**: Optimized MongoDB aggregation for organizational meeting statistics
- **Index Strategy**: Compound indexes on tongPlace, contractor, partner company, and meetingDate
- **Caching Layer**: Redis caching of frequently accessed aggregation results
- **Connection Pooling**: Efficient database connection management

### Performance Metrics
- **Response Time**: < 3500ms for complex organizational meeting aggregations
- **Memory Usage**: ~120MB for large organizational meeting datasets
- **Database Load**: Optimized aggregation pipelines reduce compute overhead
- **Concurrent Requests**: Supports 40+ concurrent aggregation queries

### Scalability Considerations
- **Horizontal Scaling**: Stateless design supports load balancing
- **Database Sharding**: Aggregation data can be sharded by construction site
- **Cache Strategy**: Multi-level caching for aggregation results
- **Query Optimization**: Efficient MongoDB aggregation pipeline design

## 11. Security & Compliance

### Data Protection
- **Entity-Level Security**: Strict access control based on organizational permissions
- **Meeting Data Segregation**: Users can only access meeting data from their associated entities
- **Risk Information Security**: Sensitive risk assessment data masked based on user access levels
- **Audit Logging**: Complete tracking of organizational meeting data access

### Security Measures
- **Permission Validation**: Real-time verification of entity access rights
- **Cross-Entity Protection**: Prevent unauthorized access to other organizations' meeting data
- **Input Sanitization**: All parameters validated and sanitized
- **Rate Limiting**: Prevent abuse of resource-intensive aggregation endpoints

### Compliance Features
- **Organizational Safety Compliance**: Support Korean construction safety meeting requirements
- **Risk Assessment Documentation**: Comprehensive meeting record compliance tracking
- **Action Item Compliance**: Monitor completion of safety action items
- **Audit Requirements**: Complete history of organizational meeting compliance
- **Regulatory Reporting**: Generate organizational safety compliance reports

### Audit Considerations
- **Access Logging**: Log all organizational meeting aggregation requests with user context
- **Compliance Monitoring**: Track organizational meeting record compliance rates
- **Risk Analysis Audit**: Monitor risk identification and mitigation effectiveness
- **Meeting Effectiveness**: Analyze meeting frequency and action item completion rates
- **Safety Performance**: Organizational safety meeting performance metrics

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-24  
**API Version**: v1  
**Documentation Version**: 1.0