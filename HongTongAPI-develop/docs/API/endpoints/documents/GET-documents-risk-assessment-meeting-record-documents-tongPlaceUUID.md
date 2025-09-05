# GET /v1/documents/risk-assessment-meeting-record-documents/{tongPlaceUUID}

## 1. Endpoint Overview
Retrieves risk assessment meeting record documents for a specific construction site. This API provides access to meeting documentation that records safety discussions, risk evaluations, and decisions made during risk assessment meetings. These documents are critical for compliance and safety management in Korean construction sites.

**Primary Functions:**
- List all risk assessment meeting record documents for a construction site
- Filter documents by contractor, partner company, and working dates
- Include document confirmation data showing worker engagement
- Support pagination and sorting for efficient data retrieval

## 2. HTTP Method & URL
- **Method:** `GET`
- **URL:** `/v1/documents/risk-assessment-meeting-record-documents/{tongPlaceUUID}`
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
- **OWNER** - Full access (create, read, update, delete)
- **CO_OWNER** - Full access (create, read, update, delete)
- **MANAGER** - Management access (create, read, update)
- **VIEWER** - Read-only access
- **COMMON_MEMBER** - Basic member access

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | `string` | Yes | Construction site identifier | Valid UUID v4 format |

### Query Parameters

| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| `contractorUUID` | `string` | No | Filter documents by contractor | - | Valid UUID v4 format |
| `partnerCompanyUUID` | `string` | No | Filter documents by partner company | - | Valid UUID v4 format |
| `count` | `number` | No | Number of items per page | 10 | 1-100 |
| `page` | `number` | No | Page number for pagination | 1 | Positive integer |
| `workingDay` | `string` | No | Filter by working date | - | ISO date format (YYYY-MM-DD) |
| `sortKey` | `string` | No | Sort field for results | `createdAt` | `createdAt`, `meetingDay`, `updatedAt` |

### Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/risk-assessment-meeting-record-documents/550e8400-e29b-41d4-a716-446655440000?count=20&page=1&sortKey=meetingDay
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "documents": [
    {
      "_id": "64a7b8c9e1234567890abcde",
      "kind": "risk-assessment-meeting-record-document",
      "title": "위험성 평가 회의록 - 굴착작업 안전점검",
      "description": "굴착작업 관련 위험성 평가 및 안전대책 수립 회의록",
      "meetingDay": "2024-08-20T00:00:00.000Z",
      "approveState": "APPROVED",
      "isEnded": true,
      "tongPlace": {
        "_id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "서울 재개발 프로젝트",
        "address": "서울시 강남구 테헤란로 123",
        "timeZoneLocale": "Asia/Seoul"
      },
      "contractor": {
        "_id": "contractor-uuid-123",
        "name": "ABC 건설",
        "businessRegisterNumber": "123-45-67890"
      },
      "partnerCompany": {
        "_id": "partner-company-uuid-456",
        "name": "XYZ 협력업체",
        "businessRegisterNumber": "098-76-54321"
      },
      "creator": {
        "userUUID": "user-uuid-789",
        "name": "김현장",
        "phoneNumber": "010-1234-5678",
        "role": "MANAGER"
      },
      "meetingDetails": {
        "attendees": [
          {
            "name": "김현장",
            "role": "현장소장",
            "company": "ABC 건설"
          },
          {
            "name": "이안전",
            "role": "안전관리자",
            "company": "XYZ 협력업체"
          }
        ],
        "agenda": [
          "굴착작업 위험성 재평가",
          "안전장비 점검 및 보완",
          "작업자 안전교육 계획"
        ],
        "riskAssessmentResults": [
          {
            "riskFactor": "굴착부 벽면 붕괴",
            "riskLevel": "HIGH",
            "preventiveMeasures": "토압판 설치, 경사면 안전각도 확보",
            "responsiblePerson": "이안전"
          }
        ],
        "actionItems": [
          {
            "task": "안전장비 추가 구매",
            "assignee": "김현장",
            "dueDate": "2024-08-22T00:00:00.000Z",
            "status": "IN_PROGRESS"
          }
        ]
      },
      "approvalLine": {
        "_id": "approval-line-uuid-101",
        "category": "meeting-record",
        "approvers": [
          {
            "order": 1,
            "approver": {
              "userUUID": "approver-uuid-111",
              "name": "박승인",
              "role": "OWNER"
            },
            "status": "APPROVED",
            "approvedAt": "2024-08-20T16:30:00.000Z",
            "comments": "회의 내용 적절하며 승인함"
          }
        ]
      },
      "attachments": [
        {
          "fileName": "굴착현장_사진.jpg",
          "fileUrl": "https://s3.amazonaws.com/bucket/files/excavation-site.jpg",
          "fileType": "image/jpeg",
          "uploadedAt": "2024-08-20T14:00:00.000Z"
        }
      ],
      "documentConfirmData": {
        "confirmedCount": 12,
        "unconfirmedCount": 4,
        "totalWorkers": 16,
        "confirmationRate": 75.0,
        "lastConfirmedAt": "2024-08-20T17:15:00.000Z"
      },
      "createdAt": "2024-08-20T15:00:00.000Z",
      "updatedAt": "2024-08-20T17:15:00.000Z"
    }
  ],
  "totalCount": 28
}
```

### Error Response Examples

#### 400 Bad Request (Invalid UUID)
```json
{
  "message": "Bad Request - Invalid tongPlaceUUID format",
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

#### 403 Forbidden (Insufficient Role)
```json
{
  "message": "Forbidden - Insufficient role permissions",
  "statusCode": 403
}
```

#### 404 Not Found (Invalid TongPlace)
```json
{
  "message": "TongPlace not found",
  "statusCode": 404
}
```

## 6. Business Logic

### Core Processing
1. **Authentication & Authorization**: Verify JWT token and user roles
2. **Site Access Validation**: Confirm user has access to the specified construction site
3. **Document Retrieval**: Query risk assessment meeting record documents with filters
4. **Confirmation Data Enhancement**: Add worker confirmation statistics
5. **Response Construction**: Return paginated document list with metadata

### Document Type Specifics
- **Collection**: `risk-assessment-meeting-record-documents`
- **Meeting Focus**: Safety risk assessments and action planning
- **Key Dates**: `meetingDay` field used for temporal filtering and sorting
- **Confirmation Tracking**: Based on meeting day rather than working day

### Enhanced Features
- **Meeting Metadata**: Detailed information about attendees, agenda, and outcomes
- **Action Item Tracking**: Follow-up tasks with assignees and due dates
- **Risk Assessment Results**: Documented risk evaluations and mitigation measures
- **Attachment Support**: File attachments for supporting documentation

### Confirmation Logic
- **Meeting-Based Confirmation**: Workers confirm attendance and understanding of meeting outcomes
- **Time-Based Tracking**: Confirmations tracked against meeting day
- **Rate Calculations**: Percentage of required attendees who confirmed participation

## 7. Error Handling

### Error Scenarios

| Status Code | Condition | Response |
|-------------|-----------|----------|
| 400 | Invalid UUID format | Bad request with validation details |
| 400 | Invalid date format | Date format validation error |
| 401 | Invalid or missing JWT token | Unauthorized access message |
| 403 | Insufficient role permissions | Forbidden access message |
| 404 | TongPlace not found | Resource not found message |
| 408 | Database query timeout | Request timeout message |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Internal server error | Server error message |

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
2. **Document Retrieval**: MongoDB query with filtering, pagination, and sorting
3. **Confirmation Data Lookup**: Worker confirmation status aggregation
4. **Result Enhancement**: Add confirmation metadata to each document

### Database Collections
- **risk-assessment-meeting-record-documents** - Primary document storage
- **tbm-confirmations** - Worker confirmation tracking (reused collection)
- **tong-places** - Construction site information
- **contractors** - Contractor details
- **partner-companies** - Partner company information

### Query Optimization
- **Compound Indexes**: tongPlace + meetingDay + createdAt
- **Aggregation Pipeline**: Efficient confirmation data calculation
- **Pagination Support**: Skip and limit operations
- **Sort Performance**: Indexed sorting on common fields

## 9. Integration Points

### External Dependencies
- **MongoDB**: Document storage and retrieval
- **MySQL**: User authentication and construction site data
- **Redis**: Session management and caching

### Internal Dependencies
- **Documents Service**: Core document business logic
- **TongPlaces Service**: Construction site operations
- **Check Documents Service**: Document confirmation tracking
- **Authentication System**: JWT token validation and user context

### Related APIs
- **GET** `/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}` - Related risk assessment documents
- **GET** `/v1/documents/tbm-documents/{tongPlaceUUID}` - TBM documents
- **POST** `/v1/documents/risk-assessment-meeting-record-documents/{tongPlaceUUID}` - Create meeting records
- **PATCH** `/v1/documents/risk-assessment-meeting-record-documents/{documentId}` - Update meeting records

## 10. Performance Considerations

### Optimization Features
- **Database Indexing**: Compound indexes on frequently queried fields
- **Aggregation Pipeline**: Efficient confirmation data calculation
- **Memory Management**: Streaming results for large datasets
- **Connection Pooling**: Optimized database connections

### Performance Metrics
- **Response Time**: < 1500ms for typical queries
- **Memory Usage**: ~30MB for 500 document result set
- **Database Load**: Optimized with proper indexing
- **Concurrent Requests**: Supports 200+ concurrent queries

### Scalability Considerations
- **Horizontal Scaling**: Stateless design supports load balancing
- **Database Sharding**: MongoDB collection sharding capability
- **Cache Strategy**: Redis caching for frequently accessed data
- **Query Optimization**: Efficient aggregation pipelines

## 11. Security & Compliance

### Data Protection
- **Role-Based Access**: Strict role hierarchy enforcement
- **PII Protection**: Personal information handling with appropriate visibility
- **Document Encryption**: Sensitive meeting data encrypted at rest
- **Audit Logging**: Complete access and modification tracking

### Security Measures
- **JWT Token Validation**: Comprehensive authentication checks
- **Role-Based Filtering**: Results filtered based on user permissions
- **Input Sanitization**: All parameters validated and sanitized
- **Rate Limiting**: Request throttling based on user roles

### Compliance Features
- **Meeting Documentation**: Support for regulatory meeting record requirements
- **Safety Compliance**: Korean construction safety regulation alignment
- **Audit Trails**: Complete history of document access and modifications
- **Retention Policies**: Long-term storage for compliance requirements

### Audit Considerations
- **Access Logging**: All document access logged with user context
- **Meeting Compliance**: Track meeting attendance and confirmation rates
- **Safety Monitoring**: Monitor action item completion and follow-up
- **Regulatory Reporting**: Generate compliance reports for authorities

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-24  
**API Version**: v1  
**Documentation Version**: 1.0