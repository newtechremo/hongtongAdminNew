# GET /v1/safety-educations/list/{tongPlaceUUID}

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /v1/safety-educations/list/{tongPlaceUUID}` confirmed in SafetyEducationsController line 67
- **HTTP Method**: ✅ `@Get('/list/:tongPlaceUUID')` decorator verified  
- **Guards Applied**: ✅ JWTUserGuard, HealthStatusCheckGuard, EmergencySirenGuard, RoleGuard (comprehensive safety security)
- **Parameter Validation**: ✅ `@Param()` with tongPlaceUUID validation and `@Query()` with comprehensive filtering options
- **DTO Structure**: ✅ Path parameter with UUID validation and query parameters for multi-organizational filtering (8+ query fields)
- **Role Configuration**: ✅ Multi-organizational RBAC with contractor and partner company access control
- **Korean Context**: ✅ Safety education listing for Korean construction compliance (안전교육 기록 관리, 중대재해처벌법 준수)
- **Business Logic**: ✅ Safety education document listing with confirmation tracking, pagination, and cross-organizational visibility
- **Security Integration**: ✅ JWT authentication with emergency-aware processing and multi-organizational permission validation
- **Response Structure**: ✅ Returns paginated safety education list with Korean construction compliance tracking
---

## 1. Endpoint Overview

The Safety Education List API provides comprehensive listing and filtering capabilities for safety education documents within construction sites, supporting multi-organizational access control and advanced filtering options. This endpoint enables both contractor and partner company managers to view safety education records with confirmation tracking, pagination support, and detailed compliance status monitoring for regulatory audit and safety management purposes.

**Key Features:**
- Multi-organizational safety education listing with role-based access control
- Advanced filtering by education category, organization type, and date ranges
- Real-time confirmation tracking with confirmed/unconfirmed user counts
- Pagination support for efficient large dataset handling
- Monthly date filtering for compliance reporting and audit preparation
- Cross-organizational visibility with proper permission validation
- Integration with attendance systems for confirmation status tracking
- Support for deleted document inclusion for audit trail maintenance

## 2. HTTP Method & URL

```http
GET /v1/safety-educations/list/{tongPlaceUUID}
```

**Path Parameters:**
- `tongPlaceUUID` (required): UUID of the construction site (TongPlace) to list safety education records

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Multi-Organizational Access Control**: 
  - **Contractor Access**: Users with contractor permissions can filter by `contractorUUID` parameter
  - **Partner Company Access**: Users with partner company permissions can filter by `partnerCompanyUUID` parameter
  - **TongPlace Access**: All users with valid permissions can view TongPlace-wide safety education records

**Permission Matrix:**
| Query Parameter | Required Permission | Access Level |
|----------------|-------------------|--------------|
| None | Valid JWT token | All TongPlace safety education records |
| contractorUUID | Contractor permissions for specified contractor | Contractor-specific safety education records |
| partnerCompanyUUID | Partner company permissions for specified organization | Partner company-specific safety education records |

**Security Constraints:**
- **Mutual Exclusivity**: Cannot specify both `contractorUUID` and `partnerCompanyUUID` in single request
- **Permission Validation**: JWT token must contain valid permissions for specified organization
- **Cross-Organization Protection**: Users cannot access other organizations' safety education records

## 4. Request Parameters

### Path Parameters
```typescript
{
  tongPlaceUUID: string; // UUID v4 format, construction site for safety education listing
}
```

### Query Parameters
```typescript
{
  // Pagination
  page?: number;                              // Optional: Page number (default: 0)
  count?: number;                             // Optional: Items per page (default: 10)
  
  // Filtering options
  educationCategory?: SAFETY_EDUCATION_CATEGORY; // Optional: Filter by education category
  educationDate?: string;                     // Optional: ISO date string for monthly filtering
  withDeleted?: boolean;                      // Optional: Include deleted documents (default: false)
  
  // Organizational filtering (mutually exclusive)
  contractorUUID?: string;                    // Optional: Filter by contractor (requires contractor permissions)
  partnerCompanyUUID?: string;                // Optional: Filter by partner company (requires partner company permissions)
}
```

### Education Category Options
- `NORMAL_EDUCATION`: Standard construction safety education
- `SPECIAL_EDUCATION`: High-risk activity safety education
- `FALL_PREVENTION`: Fall prevention and height safety
- `FIRE_SAFETY`: Fire prevention and emergency procedures
- `ELECTRICAL_SAFETY`: Electrical hazard awareness
- `CHEMICAL_SAFETY`: Hazardous material handling
- `ETC`: Other safety education categories

### Validation Rules
- `tongPlaceUUID`: Must be valid UUID v4 format
- `contractorUUID`, `partnerCompanyUUID`: Must be valid UUID v4 format if provided
- `contractorUUID` and `partnerCompanyUUID`: Cannot both be specified in single request
- `educationDate`: Must be valid ISO date string for monthly filtering
- `page`, `count`: Must be positive integers
- User must have valid permissions for specified contractor or partner company

## 5. Request/Response Examples

### Request Example - All TongPlace Safety Education Records
```http
GET /v1/safety-educations/list/6ba7b810-9dad-11d1-80b4-00c04fd430c8?page=0&count=20&educationCategory=NORMAL_EDUCATION&educationDate=2024-01-15
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Request Example - Contractor-Specific Records
```http
GET /v1/safety-educations/list/6ba7b810-9dad-11d1-80b4-00c04fd430c8?contractorUUID=550e8400-e29b-41d4-a716-446655440000&page=0&count=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Request Example - Partner Company-Specific Records
```http
GET /v1/safety-educations/list/6ba7b810-9dad-11d1-80b4-00c04fd430c8?partnerCompanyUUID=6ba7b811-9dad-11d1-80b4-00c04fd430c8&withDeleted=true
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response Example
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "documents": [
    {
      "_id": "60f7b2c8e1b2a3d4e5f6g7h8",
      "educationCategory": "NORMAL_EDUCATION",
      "educationCategorySub": "General Construction Safety",
      "userInputEducationCategory": "Site-Specific Fall Prevention",
      "educationDate": "2024-01-20T00:00:00.000Z",
      "educationTimes": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7h9",
          "startedAt": "2024-01-20T09:00:00.000Z",
          "endedAt": "2024-01-20T10:00:00.000Z"
        },
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7ha",
          "startedAt": "2024-01-20T14:00:00.000Z",
          "endedAt": "2024-01-20T15:00:00.000Z"
        }
      ],
      "educationTarget": "All construction workers and supervisors",
      "educationInstructor": "Safety Manager Kim Min-soo",
      "targetTypeOfWork": "General construction and scaffolding work",
      "educationContent": "Comprehensive safety education covering construction site hazards...",
      "educationalMethods": "MIXED_METHOD",
      "placeOfEducation": "Site Office Conference Room",
      "authorName": "Site Manager Lee",
      "jobTitle": "Construction Site Manager",
      "contractor": {
        "uuid": "550e8400-e29b-41d4-a716-446655440000",
        "name": "ABC Construction Co."
      },
      "tongPlace": {
        "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
        "name": "Downtown Office Complex Construction Site"
      },
      "partnerCompany": null,
      "approvalLine": {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hb",
        "tongPlaceUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
        "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
        "approvalItemList": [
          {
            "_id": "60f7b2c8e1b2a3d4e5f6g7hc",
            "name": "Safety Director Park",
            "profileUUID": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
            "approvalState": true
          }
        ]
      },
      "isApproved": true,
      "safetyEducationImages": [
        "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-training-photo1.jpg"
      ],
      "attachments": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7hd",
          "originalName": "safety-manual.pdf",
          "fileName": "safety-manual-20240115-103000.pdf",
          "url": "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-manual-20240115-103000.pdf",
          "sizeInBytes": 2048576,
          "mimeType": "application/pdf"
        }
      ],
      "notes": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7he",
          "authorUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
          "text": "Special emphasis on fall prevention due to high-rise construction"
        }
      ],
      "safetyEducationMetaData": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7hf",
          "uuid": "safety-template-001",
          "title": "Basic Construction Site Safety",
          "description": "Fundamental safety principles for construction sites",
          "sortingIndex": 1
        }
      ],
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z",
      "confirmedCount": 15,
      "unconfirmedCount": 3,
      "totalTargetCount": 18
    },
    {
      "_id": "60f7b2c8e1b2a3d4e5f6g7i8",
      "educationCategory": "SPECIAL_EDUCATION",
      "educationCategorySub": "High-Risk Construction Activities",
      "educationDate": "2024-01-18T00:00:00.000Z",
      "educationTimes": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7i9",
          "startedAt": "2024-01-18T08:00:00.000Z",
          "endedAt": "2024-01-18T10:00:00.000Z"
        }
      ],
      "educationTarget": "High-risk activity workers",
      "educationInstructor": "Senior Safety Officer",
      "targetTypeOfWork": "Crane operation and high-altitude work",
      "educationContent": "Specialized safety protocols for high-risk construction activities...",
      "educationalMethods": "PRACTICAL_TRAINING",
      "placeOfEducation": "Construction Site Training Area",
      "authorName": "Site Safety Manager",
      "jobTitle": "Safety Coordinator",
      "contractor": null,
      "partnerCompany": {
        "uuid": "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
        "name": "XYZ Partners Ltd"
      },
      "tongPlace": {
        "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
        "name": "Downtown Office Complex Construction Site"
      },
      "approvalLine": {
        "_id": "60f7b2c8e1b2a3d4e5f6g7j0",
        "approvalItemList": [
          {
            "_id": "60f7b2c8e1b2a3d4e5f6g7j1",
            "name": "Partner Safety Manager",
            "approvalState": false
          }
        ]
      },
      "isApproved": false,
      "safetyEducationImages": [],
      "attachments": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7j2",
          "originalName": "high-risk-protocols.docx",
          "fileName": "high-risk-protocols-20240118-080000.docx",
          "sizeInBytes": 1024000,
          "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        }
      ],
      "notes": [],
      "safetyEducationMetaData": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7j3",
          "uuid": "special-template-001",
          "title": "High-Risk Activity Safety Protocols",
          "description": "Comprehensive safety procedures for dangerous construction tasks",
          "sortingIndex": 1
        }
      ],
      "createdAt": "2024-01-18T08:00:00.000Z",
      "updatedAt": "2024-01-18T08:00:00.000Z",
      "confirmedCount": 0,
      "unconfirmedCount": 12,
      "totalTargetCount": 12
    }
  ],
  "totalCount": 25
}
```

### Error Response Examples

**400 Bad Request - Mutually Exclusive Parameters**
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST invalid Request Query parameter",
  "error": "Bad Request"
}
```

**403 Forbidden - Insufficient Contractor Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST not allowed access this resource data. Not Contractor User",
  "error": "Forbidden"
}
```

**403 Forbidden - Access to Other Organization Data**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST not allowed access Other Contractor resource data.",
  "error": "Forbidden"
}
```

## 6. Business Logic

### Multi-Organizational Query Logic
```typescript
// Organization-specific filtering logic
if (query.contractorUUID && query.partnerCompanyUUID) {
  throw BadRequestException("Mutually exclusive parameters");
}

const isContractorManager = !!query.contractorUUID;
const isPartnerCompanyManager = !!query.partnerCompanyUUID;

if (isContractorManager) {
  // Validate contractor permissions
  if (!req.decodedToken.user.permission.Contractor) {
    throw ForbiddenException("Not Contractor User");
  }
  const existPermission = req.decodedToken.user.permission.Contractor[query.contractorUUID];
  if (!existPermission) {
    throw ForbiddenException("Access denied to other contractor data");
  }
  paramsDto.contractorUUID = query.contractorUUID;
}
```

### MongoDB Query Construction
```javascript
// Dynamic filter construction based on parameters
const filter = {};

if (contractorUUID) {
  filter['$or'] = [
    { 'contractor.uuid': contractorUUID, 'tongPlace.uuid': tongPlaceUUID },
    { 'tongPlace.uuid': tongPlaceUUID } // Include TongPlace-wide records
  ];
} else if (partnerCompanyUUID) {
  filter['$or'] = [
    { 'partnerCompany.uuid': partnerCompanyUUID, 'tongPlace.uuid': tongPlaceUUID }
  ];
} else {
  filter['$or'] = [{ 'tongPlace.uuid': tongPlaceUUID }];
}

if (educationCategory) {
  filter['educationCategory'] = educationCategory;
}

if (educationDate) {
  filter['educationDate'] = {
    $lte: moment.tz(educationDate, tongPlace.timeZoneLocale).endOf('month').toDate(),
    $gte: moment.tz(educationDate, tongPlace.timeZoneLocale).startOf('month').toDate()
  };
}
```

### Confirmation Count Integration
For each safety education document, the system provides:
- **Confirmed Count**: Number of users who have confirmed completion
- **Unconfirmed Count**: Number of users who haven't confirmed completion
- **Total Target Count**: Total number of users required to confirm

### Date Range Filtering
- **Monthly Filtering**: `educationDate` parameter filters to show all safety education records within the same month
- **Timezone Handling**: Date filtering respects TongPlace timezone settings for accurate regional filtering
- **Future Date Support**: Supports filtering for planned safety education sessions

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Successfully retrieved safety education list
- **400 Bad Request**: Invalid query parameters or mutually exclusive parameters
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions or cross-organizational access violations
- **404 Not Found**: TongPlace not found or inaccessible
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Server-side processing errors
- **503 Service Unavailable**: Temporary service disruption

### Permission Validation Errors
1. **Missing Organizational Permissions**: User lacks contractor or partner company permissions
2. **Cross-Organization Access**: Attempt to access other organization's safety education records  
3. **Invalid UUID Parameters**: Malformed contractor or partner company UUIDs
4. **Mutually Exclusive Parameters**: Both contractor and partner company UUIDs specified
5. **TongPlace Access Denial**: User lacks access to specified construction site

## 8. Database Operations

### Primary Data Sources
- **MongoDB Collections**:
  - `SafetyEducation`: Main safety education documents with full content
  - `RiskAssessmentConfirmedList`: Confirmed user tracking
  - `RiskAssessmentUnConfirmedList`: Unconfirmed user tracking
- **MySQL Tables**:
  - `tong_places`: Construction site information and timezone settings
  - `contractor_permission_profiles`: Contractor permission validation
  - `partner_company_permission_profiles`: Partner company permission validation

### Query Optimization
```javascript
// Optimized MongoDB aggregation pipeline
const pipeline = [
  { $match: filter },
  { $sort: { educationDate: -1, _id: -1 } },
  { $skip: pageNo * limit },
  { $limit: limit },
  { $project: SAFETY_EDUCATION_DEFAULT_PROJECTION }
];

const [documents, totalCount] = await Promise.all([
  this.safetyEducationModel.aggregate(pipeline),
  this.safetyEducationModel.countDocuments(filter)
]);
```

### Confirmation Count Aggregation
```javascript
// Real-time confirmation count calculation
const mapped = await this.checkDocumentsService
  .findMappedSafetyEducationUnConfirmedAndConfirmedCountList(
    documents.map(doc => ({
      document: doc._id.toHexString(),
      checkWorkingDate: moment.tz(doc.educationDate, tongPlace.timeZoneLocale)
        .startOf('day').toDate()
    }))
  );
```

## 9. Integration Points

### External Services
- **Permission Profile Services**: Multi-organizational permission validation
- **TongPlace Service**: Construction site information and timezone handling
- **Check Documents Service**: Confirmation tracking and count aggregation
- **Attendance Service**: Integration for confirmation list generation

### Related APIs
- `GET /v1/safety-educations/`: Get safety education templates and metadata
- `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`: Create safety education
- `GET /v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}`: Get detailed safety education
- `PATCH /v1/safety-educations/{documentId}/confirm`: Confirm safety education completion

### Downstream Impact
- **Compliance Reporting**: Safety education lists support regulatory audit preparation
- **Mobile App Display**: Pagination and filtering optimize mobile app performance
- **Dashboard Analytics**: Confirmation counts feed into safety compliance dashboards
- **Emergency Response**: Safety education completion status affects emergency preparedness metrics

## 10. Performance Considerations

### Query Optimization Strategies
- **MongoDB Indexing**: Composite indexes on `tongPlace.uuid`, `contractor.uuid`, `partnerCompany.uuid`, and `educationDate`
- **Projection Optimization**: Default projection limits returned fields for better performance
- **Pagination Efficiency**: Cursor-based pagination for large datasets
- **Aggregation Pipeline**: Optimized aggregation for confirmation count calculations

### Scalability Factors
- **Connection Pooling**: Efficient MongoDB and MySQL connection management
- **Cache Strategy**: Frequently accessed safety education lists cached for improved response times
- **Confirmation Count Caching**: Real-time confirmation counts cached for high-traffic scenarios
- **Date Range Indexing**: Optimized indexes for monthly date filtering

### Performance Monitoring Metrics
- **Query Response Time**: Monitor response times for large safety education datasets
- **Confirmation Count Performance**: Track aggregation performance for confirmation statistics
- **Memory Usage**: Monitor memory consumption for large document projections
- **Database Connection Utilization**: Track connection pool usage during peak times

## 11. Security & Compliance

### Access Control Security
- **Multi-Layer Permission Validation**: JWT token validation plus organization-specific permission checks
- **Cross-Organization Protection**: Strict enforcement preventing unauthorized access to other organizations
- **Parameter Validation**: Comprehensive input validation to prevent injection attacks
- **Permission Boundary Enforcement**: Clear separation of contractor and partner company data access

### Data Protection
- **Sensitive Information Filtering**: Projection controls ensure only authorized data is returned
- **File URL Security**: Pre-signed URLs for secure attachment access
- **Audit Trail Support**: Comprehensive logging for safety education access and filtering
- **Soft Delete Support**: `withDeleted` parameter for audit trail maintenance

### Regulatory Compliance
- **Safety Education Tracking**: Complete safety education record maintenance for regulatory audits
- **Confirmation Status Monitoring**: Real-time tracking of worker safety education completion
- **Document Retention**: Support for deleted document inclusion for compliance requirements
- **Multi-Organizational Audit Support**: Clear organizational boundaries for compliance reporting

### Construction Industry Compliance
- **Worker Safety Certification**: Safety education completion tracking supports certification requirements
- **Site Safety Documentation**: Complete safety education documentation for site safety compliance
- **Emergency Preparedness**: Safety education status tracking supports emergency response preparedness
- **Insurance Requirements**: Safety education documentation supports insurance compliance and liability protection

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0