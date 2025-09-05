# GET /v1/documents/work-plan-documents/organizations/{tongPlaceUUID}/aggregations/approve-data

## 1. Endpoint Overview
Retrieves aggregated work plan document approval data organized by construction site entities including contractors and partner companies. This API provides organizational-level insights into work plan document compliance, approval patterns, and operational planning oversight for construction project management and safety governance.

**Primary Functions:**
- Aggregate work plan document approval data by organizational structure
- Provide contractor and partner company specific work plan compliance analytics
- Support organizational hierarchy filtering for targeted operational planning reporting
- Enable management oversight of work plan document approval compliance

## 2. HTTP Method & URL
- **Method:** `GET`
- **URL:** `/v1/documents/work-plan-documents/organizations/{tongPlaceUUID}/aggregations/approve-data`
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
- **OWNER** - Full access to all organizational work plan aggregation data
- **CO_OWNER** - Full access to all organizational work plan aggregation data
- **MANAGER** - Management access to relevant organizational work plan data
- **VIEWER** - Read-only access to organizational work plan aggregations
- **COMMON_MEMBER** - Basic access to relevant organizational work plan data

### Entity-Specific Access Control
- **Contractor Managers**: Can only access work plan data for their associated contractors
- **Partner Company Managers**: Can only access work plan data for their associated partner companies
- **Construction Site Managers**: Full access to all organizational work plan data for the site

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
GET /v1/documents/work-plan-documents/organizations/550e8400-e29b-41d4-a716-446655440000/aggregations/approve-data?count=20&page=1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Request Example (Specific Contractor)
```http
GET /v1/documents/work-plan-documents/organizations/550e8400-e29b-41d4-a716-446655440000/aggregations/approve-data?contractorUUID=contractor-uuid-123&count=15&page=1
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
      "totalWorkPlanDocuments": 267,
      "approvedDocuments": 228,
      "pendingDocuments": 29,
      "rejectedDocuments": 10,
      "approvalRate": 85.4
    },
    "contractors": [
      {
        "_id": "contractor-uuid-123",
        "name": "ABC 건설",
        "businessRegisterNumber": "123-45-67890",
        "workPlanStats": {
          "totalDocuments": 134,
          "approvedDocuments": 118,
          "pendingDocuments": 12,
          "rejectedDocuments": 4,
          "approvalRate": 88.1,
          "averageApprovalTime": "1.2 days",
          "documentTypes": {
            "vehicleOperationPlans": 89,
            "heavyMachineryPlans": 45
          }
        },
        "equipmentOperations": {
          "totalPlannedOperations": 456,
          "completedOperations": 389,
          "ongoingOperations": 67,
          "operationCompletionRate": 85.3,
          "equipmentUtilization": {
            "excavators": 12,
            "dumpTrucks": 18,
            "cranes": 6,
            "concretePumps": 4
          }
        },
        "recentWorkPlanDocuments": [
          {
            "_id": "work-plan-001",
            "title": "굴착기 운영 작업계획서",
            "workDate": "2024-08-20T00:00:00.000Z",
            "approveState": "APPROVED",
            "equipmentType": "EXCAVATOR",
            "operationArea": "동측 굴착 구간",
            "safetyChecklist": [
              {
                "item": "장비 점검",
                "status": "COMPLETED",
                "checkedBy": "김기사"
              },
              {
                "item": "작업 구역 안전 확보",
                "status": "COMPLETED",
                "checkedBy": "이안전"
              }
            ],
            "approvedAt": "2024-08-19T16:30:00.000Z"
          }
        ],
        "partnerCompanies": [
          {
            "_id": "partner-company-uuid-456",
            "name": "XYZ 협력업체",
            "businessRegisterNumber": "098-76-54321",
            "workPlanStats": {
              "totalDocuments": 67,
              "approvedDocuments": 58,
              "pendingDocuments": 7,
              "rejectedDocuments": 2,
              "approvalRate": 86.6,
              "averageApprovalTime": "1.0 days",
              "documentTypes": {
                "vehicleOperationPlans": 45,
                "specialEquipmentPlans": 22
              }
            },
            "recentWorkPlanDocuments": [
              {
                "_id": "work-plan-002",
                "title": "덤프트럭 운송 계획서",
                "workDate": "2024-08-21T00:00:00.000Z",
                "approveState": "PENDING",
                "equipmentType": "DUMP_TRUCK",
                "operationArea": "반출 경로 A",
                "loadCapacity": "15톤",
                "estimatedTrips": 24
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
        "workPlanStats": {
          "totalDocuments": 66,
          "approvedDocuments": 52,
          "pendingDocuments": 10,
          "rejectedDocuments": 4,
          "approvalRate": 78.8,
          "averageApprovalTime": "1.8 days",
          "documentTypes": {
            "vehicleOperationPlans": 40,
            "craneOperationPlans": 18,
            "specializedEquipmentPlans": 8
          }
        },
        "recentWorkPlanDocuments": [
          {
            "_id": "work-plan-003",
            "title": "타워크레인 작업계획서",
            "workDate": "2024-08-22T00:00:00.000Z",
            "approveState": "APPROVED",
            "equipmentType": "TOWER_CRANE",
            "operationArea": "중앙 건설 구역",
            "liftCapacity": "50톤",
            "operatingRadius": "60m",
            "safetyMeasures": [
              "작업반경 내 인력 대피",
              "신호수 배치",
              "기상 조건 확인"
            ],
            "approvedAt": "2024-08-21T14:20:00.000Z"
          }
        ]
      }
    ]
  },
  "summaryStatistics": {
    "totalOrganizations": 3,
    "averageApprovalRate": 84.5,
    "totalWorkPlanDocuments": 267,
    "totalApprovedDocuments": 228,
    "totalPendingDocuments": 29,
    "totalRejectedDocuments": 10,
    "complianceRating": "EXCELLENT",
    "operationalEfficiency": {
      "totalPlannedOperations": 654,
      "completedOperations": 523,
      "operationCompletionRate": 80.0,
      "equipmentUtilizationRate": 92.3,
      "safetyIncidents": 2,
      "safetyIncidentRate": 0.3
    },
    "equipmentSummary": {
      "totalEquipmentUnits": 87,
      "activeEquipmentUnits": 78,
      "maintenanceUnits": 6,
      "idleUnits": 3,
      "utilizationRate": 89.7
    },
    "trendsAnalysis": {
      "weeklyTrend": "INCREASING",
      "monthlyApprovalRate": 85.4,
      "previousMonthApprovalRate": 82.1,
      "improvement": 3.3,
      "operationalEfficiencyTrend": "STABLE"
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
3. **Entity Access Control**: Validate user permissions for requested organizational work plan data
4. **Work Plan Aggregation**: Calculate work plan document statistics by organizational structure
5. **Operational Analysis**: Aggregate equipment utilization and operation completion data
6. **Response Construction**: Return hierarchical aggregation data with operational metrics

### Organizational Work Plan Logic
- **Construction Site Level**: Overall work plan statistics for the entire site
- **Contractor Level**: Aggregated data for each contractor and their partner companies
- **Partner Company Level**: Independent partner companies and contractor-affiliated companies
- **Equipment Coordination**: Cross-organizational equipment sharing and scheduling

### Work Plan Aggregation Calculations
- **Approval Rates**: Percentage of approved work plan documents per organization
- **Average Approval Time**: Time between work plan submission and approval
- **Equipment Utilization**: Usage rates of construction equipment and machinery
- **Operation Completion Rates**: Percentage of planned operations completed successfully
- **Safety Compliance**: Tracking of safety checklist completion and incident rates

### Access Control Logic
- **Contractor Managers**: Limited to their contractor's work plan data and associated partner companies
- **Partner Company Managers**: Access only to their partner company's work plan data
- **Site Managers**: Full access to all organizational work plan aggregations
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
| 403 | Accessing other entity's work plan data | Cross-entity access denied |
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
3. **Work Plan Aggregation**: Calculate approval and operational statistics by organization
4. **Equipment Analysis**: Aggregate equipment utilization and operation data
5. **Safety Metrics**: Calculate safety checklist completion and incident rates
6. **Partner Company Mapping**: Resolve contractor-partner company relationships

### Database Collections
- **work-plan-for-vehicle-operations-documents** - Primary work plan storage
- **contractors** - Contractor information and relationships
- **partner-companies** - Partner company details
- **partner-company-join-to-tong-place** - Contractor-partner company relationships
- **equipment-operations** - Equipment utilization tracking
- **tong-places** - Construction site information

### Aggregation Pipelines
- **Organization Grouping**: Group work plans by contractor and partner company
- **Equipment Analysis**: Aggregate equipment types and utilization rates
- **Approval Statistics**: Calculate approval rates, average times, and trends
- **Operation Tracking**: Aggregate planned vs. completed operations
- **Safety Analysis**: Compile safety checklist and incident data
- **Cross-Reference Resolution**: Map partner companies to their associated contractors

## 9. Integration Points

### External Dependencies
- **MongoDB**: Document storage and aggregation processing
- **MySQL**: User authentication and entity relationship data
- **Redis**: Session management and caching

### Internal Dependencies
- **Documents Service**: Work plan document aggregation business logic
- **Partner Company Join Service**: Contractor-partner company relationship management
- **TongPlaces Service**: Construction site access validation
- **Equipment Service**: Equipment utilization and operations tracking
- **Authentication System**: JWT token validation and permission checking

### Related APIs
- **GET** `/v1/documents/work-plan-documents/vehicle-operation/{tongPlaceUUID}` - Individual work plan listing
- **GET** `/v1/documents/organizations/{tongPlaceUUID}/aggregations/approve-data` - Risk assessment aggregations
- **GET** `/v1/documents/tbm-documents/organizations/{tongPlaceUUID}/aggregations/approve-data` - TBM aggregations
- **POST** `/v1/documents/work-plan-documents/vehicle-operation` - Create new work plans

## 10. Performance Considerations

### Optimization Features
- **Aggregation Pipeline**: Optimized MongoDB aggregation for organizational work plan statistics
- **Index Strategy**: Compound indexes on tongPlace, contractor, partner company, and workDate
- **Caching Layer**: Redis caching of frequently accessed aggregation results
- **Connection Pooling**: Efficient database connection management

### Performance Metrics
- **Response Time**: < 4000ms for complex organizational work plan aggregations
- **Memory Usage**: ~150MB for large organizational work plan datasets
- **Database Load**: Optimized aggregation pipelines reduce compute overhead
- **Concurrent Requests**: Supports 30+ concurrent aggregation queries

### Scalability Considerations
- **Horizontal Scaling**: Stateless design supports load balancing
- **Database Sharding**: Aggregation data can be sharded by construction site
- **Cache Strategy**: Multi-level caching for aggregation results
- **Query Optimization**: Efficient MongoDB aggregation pipeline design

## 11. Security & Compliance

### Data Protection
- **Entity-Level Security**: Strict access control based on organizational permissions
- **Work Plan Data Segregation**: Users can only access work plan data from their associated entities
- **Equipment Information Security**: Sensitive equipment data masked based on user access levels
- **Audit Logging**: Complete tracking of organizational work plan data access

### Security Measures
- **Permission Validation**: Real-time verification of entity access rights
- **Cross-Entity Protection**: Prevent unauthorized access to other organizations' work plan data
- **Input Sanitization**: All parameters validated and sanitized
- **Rate Limiting**: Prevent abuse of resource-intensive aggregation endpoints

### Compliance Features
- **Organizational Operational Compliance**: Support Korean construction work plan requirements
- **Equipment Safety Compliance**: Comprehensive work plan and equipment operation compliance
- **Safety Checklist Compliance**: Monitor completion of safety checklists and procedures
- **Audit Requirements**: Complete history of organizational work plan compliance
- **Regulatory Reporting**: Generate organizational operational compliance reports

### Audit Considerations
- **Access Logging**: Log all organizational work plan aggregation requests with user context
- **Compliance Monitoring**: Track organizational work plan compliance rates
- **Equipment Usage Audit**: Monitor equipment utilization and safety compliance
- **Operational Efficiency**: Analyze work plan effectiveness and completion rates
- **Safety Performance**: Organizational operational safety performance metrics

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-24  
**API Version**: v1  
**Documentation Version**: 1.0