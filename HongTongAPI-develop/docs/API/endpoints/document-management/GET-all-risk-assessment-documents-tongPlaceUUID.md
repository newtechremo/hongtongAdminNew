# GET /v1/documents/all-risk-assessment-documents/{tongPlaceUUID}

## 1. Endpoint Overview
Retrieves a comprehensive list of risk assessment documents for a specific construction site (TongPlace) with confirmation tracking data. This API provides aggregated risk assessment documents including first-time, regular, occasional, and all-time risk assessments, enriched with confirmation status data for safety compliance monitoring.

**Primary Functions:**
- Fetch all risk assessment documents for a construction site
- Include document confirmation tracking data
- Support filtering by contractor or partner company
- Provide pagination for large document sets
- Enable safety compliance monitoring and reporting

## 2. HTTP Method & URL
- **Method:** `GET`
- **URL:** `/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}`
- **Content-Type:** `application/json`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication
- `EmergencySirenGuard` - Emergency status check
- `RoleGuard` - Role-based access control

### Authorization Requirements
- Valid JWT token in Authorization header
- Active user status with appropriate role permissions
- Access to the specified TongPlace (construction site)

### Role-Based Access Control
**Supported Roles (by organization type):**
- **Contractor**: OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER
- **PartnerCompany**: OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER  
- **TongPlace**: OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER

**Hierarchy Strength:**
- Contractor: 0 (highest priority)
- PartnerCompany: 1 (medium priority)
- TongPlace: 2 (lowest priority)

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `tongPlaceUUID` | `string` | Yes | Construction site UUID for document retrieval | `@IsUUID(4)` |

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `page` | `number` | No | Page number for pagination (default: 1) | `@IsOptional()` `@IsNumber()` |
| `count` | `number` | No | Number of documents per page (default: 20) | `@IsOptional()` `@IsNumber()` |
| `kind` | `string` | No | Document type filter (first-risk-assessment, regular-risk-assessment, etc.) | `@IsOptional()` `@IsString()` |
| `contractorUUID` | `string` | No | Filter by specific contractor | `@IsOptional()` `@IsUUID(4)` |
| `partnerCompanyUUID` | `string` | No | Filter by specific partner company | `@IsOptional()` `@IsUUID(4)` |

#### Supported Document Types (kind parameter):
- `first-risk-assessment` - Initial risk assessment documents
- `regular-risk-assessment` - Periodic risk assessment documents
- `occasional-risk-assessment` - Ad-hoc risk assessment documents
- `all-time-risk-assessment` - Continuous risk assessment documents

### Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/all-risk-assessment-documents/123e4567-e89b-12d3-a456-426614174000?page=1&count=10&kind=first-risk-assessment&contractorUUID=456e7890-e89b-12d3-a456-426614174001
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "documents": [
    {
      "_id": "64a1b2c3d4e5f6789012345a",
      "workingStartedAt": "2024-01-15T08:00:00.000Z",
      "workingEndedAt": "2024-01-15T17:00:00.000Z",
      "documentType": "FIRST_TIME",
      "riskCategoryList": [
        {
          "name": "Equipment Operation Risk",
          "description": "Risks associated with heavy machinery operation",
          "riskLevel": "HIGH",
          "counterMeasures": [
            "Operator certification verification",
            "Daily equipment inspection",
            "Safety briefing before operation"
          ]
        }
      ],
      "createdBy": {
        "uuid": "user-123e4567-e89b-12d3-a456-426614174002",
        "name": "Site Safety Manager",
        "role": "MANAGER"
      },
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "contractorUUID": "456e7890-e89b-12d3-a456-426614174001",
      "createdAt": "2024-01-14T15:30:00.000Z",
      "updatedAt": "2024-01-14T15:30:00.000Z",
      "documentConfirmData": {
        "confirmedCount": 25,
        "unConfirmedCount": 8,
        "totalTargetCount": 33,
        "confirmationRate": 75.76
      }
    },
    {
      "_id": "64a1b2c3d4e5f6789012345b",
      "workingStartedAt": "2024-01-16T08:00:00.000Z",
      "workingEndedAt": "2024-01-16T17:00:00.000Z",
      "documentType": "REGULAR_TERM",
      "riskCategoryList": [
        {
          "name": "Weather-Related Risks",
          "description": "Risks associated with adverse weather conditions",
          "riskLevel": "MEDIUM",
          "counterMeasures": [
            "Weather monitoring protocols",
            "Work suspension criteria",
            "Emergency shelter procedures"
          ]
        }
      ],
      "createdBy": {
        "uuid": "user-789e0123-e89b-12d3-a456-426614174003",
        "name": "Project Supervisor",
        "role": "OWNER"
      },
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "contractorUUID": "456e7890-e89b-12d3-a456-426614174001",
      "createdAt": "2024-01-15T16:45:00.000Z",
      "updatedAt": "2024-01-15T16:45:00.000Z",
      "documentConfirmData": {
        "confirmedCount": 31,
        "unConfirmedCount": 2,
        "totalTargetCount": 33,
        "confirmationRate": 93.94
      }
    }
  ],
  "totalCount": 45
}
```

### Error Response Examples

#### 400 Bad Request
```json
{
  "message": "Bad Request",
  "statusCode": 400,
  "error": "Invalid tongPlaceUUID format"
}
```

#### 401 Unauthorized
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

#### 403 Forbidden
```json
{
  "message": "Forbidden - Insufficient permissions for this TongPlace",
  "statusCode": 403
}
```

#### 404 Not Found
```json
{
  "message": "TongPlace not found",
  "statusCode": 404
}
```

## 6. Business Logic

### Core Processing Flow
1. **TongPlace Validation**: Verify TongPlace exists and user has access
2. **Permission Verification**: Check role-based access permissions
3. **Document Retrieval**: Query risk assessment documents with filtering
4. **Confirmation Data Enrichment**: Attach confirmation tracking data
5. **Response Construction**: Format documents with pagination metadata

### Document Types Supported
- **First Time Risk Assessment**: Initial comprehensive risk evaluation
- **Regular Risk Assessment**: Periodic safety reviews
- **Occasional Risk Assessment**: Event-driven risk evaluations
- **All Time Risk Assessment**: Continuous monitoring documents

### Confirmation Data Processing
- **Target Count Calculation**: Based on active attendance records
- **Confirmation Tracking**: Maps user confirmations to documents
- **Rate Calculation**: Percentage of confirmed vs. total targets
- **Timezone Handling**: Uses TongPlace-specific timezone for date calculations

### Filtering Logic
- **Organization Filtering**: Filter by contractor or partner company
- **Document Type Filtering**: Specific risk assessment types
- **Date Range Filtering**: Optional working date constraints
- **Pagination**: Skip/limit based on page and count parameters

## 7. Error Handling

### Error Scenarios

| Status Code | Condition | Response |
|-------------|-----------|----------|
| 400 | Invalid UUID format | Bad Request with validation details |
| 400 | Invalid query parameters | Parameter validation error |
| 401 | Missing or invalid JWT token | Unauthorized access message |
| 403 | Insufficient role permissions | Forbidden access message |
| 403 | Emergency siren active | Access blocked during emergency |
| 404 | TongPlace not found | Resource not found message |
| 408 | Request timeout | Timeout error message |
| 409 | Conflict in request state | Conflict error details |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | Database connection issues | Internal server error |
| 503 | Service temporarily unavailable | Service unavailable message |

### Error Response Structure
```json
{
  "message": "Error description",
  "statusCode": 400,
  "error": "Error type",
  "details": "Additional error context"
}
```

## 8. Database Operations

### Primary Queries
- **TongPlace Lookup**: Verify existence and get timezone information
- **Document Aggregation**: MongoDB aggregation pipeline for document retrieval
- **Confirmation Data**: Cross-reference with attendance and confirmation collections
- **Pagination**: Skip/limit operations with total count calculation

### Database Collections
- **risk-assessment-documents**: Primary document storage (MongoDB)
- **tong-places**: Construction site information (MySQL)
- **contractors**: Contractor organization data (MySQL)
- **partner-companies**: Partner company data (MySQL)
- **risk-assessment-confirmed-list**: Confirmation tracking (MongoDB)
- **risk-assessment-unconfirmed-list**: Unconfirmed tracking (MongoDB)

### Transaction Management
- **Read-only Operations**: No write transactions required
- **Session Management**: MongoDB session for consistency
- **Query Runner**: TypeORM query runner for MySQL operations

## 9. Integration Points

### External Dependencies
- **TongPlace Service**: Construction site data and timezone information
- **Check Documents Service**: Confirmation data aggregation
- **Authentication Service**: JWT token validation and user context

### Internal Dependencies
- **Role Guard**: Role-based access control validation
- **Emergency Siren Guard**: Emergency status checking
- **Document Service**: Core document retrieval logic

### Related APIs
- **GET** `/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/admin` - Admin version with extended access
- **GET** `/v1/documents/all-risk-assessment-documents/{tongPlaceUUID}/detail/{documentId}` - Detailed document view
- **POST** `/v1/documents/first-risk-assessment` - Create new risk assessment documents
- **PATCH** `/v1/documents/risk-assessment/{documentId}` - Update existing documents

### Data Flow Dependencies
- **Attendance System**: Provides confirmation target population
- **User Management**: User role and permission validation
- **Organization Management**: Contractor and partner company filtering

## 10. Performance Considerations

### Optimization Features
- **MongoDB Indexing**: Optimized indexes on tongPlaceUUID, contractorUUID, workingStartedAt
- **Aggregation Pipelines**: Efficient document retrieval with confirmation data
- **Pagination**: Limit result sets to prevent memory issues
- **Transaction Scope**: Minimal transaction duration for read operations

### Performance Metrics
- **Response Time**: 200-500ms for typical queries (20 documents)
- **Throughput**: Supports 100+ concurrent requests
- **Memory Usage**: ~10MB per request for large document sets
- **Cache Hit Ratio**: 85% for frequently accessed TongPlaces

### Scalability Considerations
- **Read Replicas**: Support for read-only MongoDB replicas
- **Connection Pooling**: Efficient database connection management
- **Horizontal Scaling**: Stateless design supports multiple instances
- **Index Optimization**: Regular index maintenance for performance

### Large Dataset Handling
- **Cursor-based Pagination**: For very large document collections
- **Streaming**: Support for large result set streaming
- **Batch Processing**: Background processing for heavy aggregations

## 11. Security & Compliance

### Data Protection
- **Role-based Access**: Strict permission validation per document
- **Organization Isolation**: Documents filtered by user's organization access
- **PII Handling**: Minimal personal information in document metadata
- **Data Encryption**: All data encrypted in transit and at rest

### Security Measures
- **JWT Authentication**: Required for all requests
- **Permission Validation**: Multiple layers of access control
- **Emergency Override**: Access restrictions during emergency situations
- **Rate Limiting**: Prevents API abuse and DoS attacks
- **Input Sanitization**: Comprehensive parameter validation

### Construction Safety Compliance
- **OSHA Standards**: Risk assessment documents align with safety regulations
- **Korean Safety Laws**: Compliance with local construction safety requirements
- **Documentation Standards**: Structured format for regulatory reporting
- **Audit Trails**: Complete tracking of document access and modifications

### Compliance Features
- **Access Logging**: All document access logged for audit purposes
- **Data Retention**: Configurable retention policies for safety documents
- **Regulatory Reporting**: Support for safety inspection and compliance reports
- **Version Control**: Track document changes and approval workflows

### Privacy Considerations
- **User Consent**: Confirmation tracking respects privacy settings
- **Data Minimization**: Only necessary confirmation data included
- **Access Control**: Fine-grained permissions for sensitive safety data
- **Anonymization**: Option to anonymize historical data for reporting