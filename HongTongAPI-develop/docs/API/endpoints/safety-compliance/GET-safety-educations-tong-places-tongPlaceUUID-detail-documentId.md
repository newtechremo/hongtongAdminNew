# GET /v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}

## 1. Endpoint Overview

The Safety Education Detail API provides comprehensive access to detailed safety education documents with complete confirmation tracking capabilities, supporting regulatory compliance and safety management oversight. This endpoint delivers full safety education content including approval workflows, multimedia attachments, confirmation lists, and real-time completion tracking for construction site safety compliance monitoring and audit preparation.

**Key Features:**
- Complete safety education document retrieval with full content and metadata
- Real-time confirmation tracking with confirmed and unconfirmed user lists
- Comprehensive approval workflow status and approval line details
- Multi-media content access including safety education images and document attachments
- Integration with attendance systems for accurate confirmation list management
- Role-based access control supporting all organizational permission levels
- Timezone-aware date handling for accurate regional compliance tracking
- Regulatory audit support with complete document history and confirmation records

## 2. HTTP Method & URL

```http
GET /v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}
```

**Path Parameters:**
- `tongPlaceUUID` (required): UUID of the construction site (TongPlace) where safety education is located
- `documentId` (required): MongoDB ObjectId of the safety education document

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Multi-Organizational Access**: All authenticated users with valid permissions can access safety education details
- **Hierarchical Permission Support**: Multiple organization types and role levels supported

**Supported Roles by Organization:**
| Organization Type | Allowed Roles | Hierarchy Strength |
|------------------|--------------|-------------------|
| **TongPlace** | OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER | Level 2 |
| **Contractor** | OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER | Level 0 (Highest) |
| **Partner Company** | OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER | Level 1 |

**Security Features:**
- **Universal Access**: All role types can view safety education details for transparency
- **Emergency State Compliance**: Access respects emergency operational constraints  
- **Health Check Integration**: Service availability tied to system health
- **Multi-Tenant Security**: Cross-organizational access with proper permission validation

## 4. Request Parameters

### Path Parameters
```typescript
{
  tongPlaceUUID: string;  // UUID v4 format, construction site identifier
  documentId: string;     // MongoDB ObjectId format, safety education document identifier
}
```

### Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Validation Rules
- `tongPlaceUUID`: Must be valid UUID v4 format
- `documentId`: Must be valid MongoDB ObjectId format (24-character hexadecimal string)
- User must have valid permissions for the specified TongPlace through any supported organization type
- Document must exist and be accessible within the specified TongPlace

## 5. Request/Response Examples

### Request Example
```http
GET /v1/safety-educations/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8/detail/60f7b2c8e1b2a3d4e5f6g7h8
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response Example
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "document": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7h8",
    "educationCategory": "SPECIAL_EDUCATION",
    "educationCategorySub": "High-Risk Construction Activities",
    "userInputEducationCategory": "Crane Operation and Height Safety",
    "educationDate": "2024-01-20T00:00:00.000Z",
    "educationTimes": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7h9",
        "startedAt": "2024-01-20T08:00:00.000Z",
        "endedAt": "2024-01-20T10:00:00.000Z"
      },
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7ha",
        "startedAt": "2024-01-20T13:00:00.000Z",
        "endedAt": "2024-01-20T15:00:00.000Z"
      }
    ],
    "educationTarget": "Crane operators and high-altitude construction workers",
    "educationInstructor": "Senior Safety Engineer Kim Min-jun",
    "targetTypeOfWork": "Crane operation, scaffolding, and high-altitude construction",
    "educationContent": "Comprehensive safety education covering high-risk construction activities including crane operation safety, fall prevention protocols, emergency response procedures, and specialized personal protective equipment requirements for high-altitude work environments.",
    "educationalMethods": "PRACTICAL_TRAINING",
    "placeOfEducation": "Main Construction Site Training Area",
    "authorName": "Construction Site Manager Lee Hyun-soo",
    "jobTitle": "Senior Construction Site Manager",
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "name": "ABC Construction Co. Ltd",
      "registrationNumber": "123-45-67890",
      "address": "Seoul, Gangnam-gu, Teheran-ro 123",
      "contactPhone": "+82-2-1234-5678"
    },
    "tongPlace": {
      "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "name": "Downtown Office Complex Construction Site",
      "address": "Seoul, Jung-gu, Sejong-daero 456",
      "timeZoneLocale": "Asia/Seoul",
      "operationStartDate": "2023-06-01T00:00:00.000Z",
      "operationEndDate": "2025-12-31T23:59:59.000Z"
    },
    "partnerCompany": null,
    "approvalLine": {
      "_id": "60f7b2c8e1b2a3d4e5f6g7hb",
      "tongPlaceUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
      "approvalItemList": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7hc",
          "name": "Safety Director Park Sung-ho",
          "profileUUID": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
          "ownerUUID": "6ba7b813-9dad-11d1-80b4-00c04fd430c8",
          "signImageURL": "https://s3-private-bucket.amazonaws.com/signatures/park-signature.png",
          "approvalState": true,
          "approvalDate": "2024-01-19T14:30:00.000Z",
          "comment": "Approved - Comprehensive safety protocols reviewed and verified"
        },
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7hd",
          "name": "Site Manager Choi Min-woo",
          "profileUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
          "ownerUUID": "6ba7b815-9dad-11d1-80b4-00c04fd430c8",
          "signImageURL": "https://s3-private-bucket.amazonaws.com/signatures/choi-signature.png",
          "approvalState": false,
          "approvalDate": null,
          "comment": null
        }
      ],
      "createdAt": "2024-01-18T10:00:00.000Z",
      "updatedAt": "2024-01-19T14:30:00.000Z"
    },
    "isApproved": false,
    "safetyEducationImages": [
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-training-crane-1.jpg",
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-training-crane-2.jpg",
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-training-height-safety.jpg"
    ],
    "attachments": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7he",
        "originalName": "crane-operation-manual.pdf",
        "fileName": "crane-operation-manual-20240118-100000.pdf",
        "url": "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/crane-operation-manual-20240118-100000.pdf",
        "sizeInBytes": 3145728,
        "mimeType": "application/pdf",
        "uploadedAt": "2024-01-18T10:00:00.000Z"
      },
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hf",
        "originalName": "height-safety-checklist.xlsx",
        "fileName": "height-safety-checklist-20240118-100100.xlsx",
        "url": "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/height-safety-checklist-20240118-100100.xlsx",
        "sizeInBytes": 1048576,
        "mimeType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "uploadedAt": "2024-01-18T10:01:00.000Z"
      }
    ],
    "notes": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hg",
        "authorUUID": "6ba7b816-9dad-11d1-80b4-00c04fd430c8",
        "text": "Critical emphasis on pre-operation safety checks for all crane activities. Additional focus on weather condition assessments.",
        "createdAt": "2024-01-18T10:15:00.000Z",
        "updatedAt": "2024-01-18T10:15:00.000Z"
      },
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hh",
        "authorUUID": "6ba7b817-9dad-11d1-80b4-00c04fd430c8",
        "text": "Ensure all participants complete hands-on equipment inspection procedures during practical training session.",
        "createdAt": "2024-01-18T11:00:00.000Z",
        "updatedAt": "2024-01-18T11:00:00.000Z"
      }
    ],
    "safetyEducationMetaData": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hi",
        "uuid": "special-template-001",
        "title": "Crane Operation Safety Protocols",
        "description": "Comprehensive safety procedures for crane operation and maintenance",
        "sortingIndex": 1,
        "category": "HIGH_RISK_EQUIPMENT",
        "minimumDuration": 120,
        "requiredCertification": true
      },
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hj",
        "uuid": "special-template-002",
        "title": "Height Safety and Fall Prevention",
        "description": "Advanced fall prevention protocols for high-altitude construction work",
        "sortingIndex": 2,
        "category": "FALL_PREVENTION",
        "minimumDuration": 90,
        "requiredCertification": true
      }
    ],
    "createdAt": "2024-01-18T10:00:00.000Z",
    "updatedAt": "2024-01-19T14:30:00.000Z",
    "deletedAt": null
  },
  "safetyEducationConfirmedList": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7hk",
    "document": "60f7b2c8e1b2a3d4e5f6g7h8",
    "checkWorkingDate": "2024-01-20T00:00:00.000Z",
    "confirmedList": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hl",
        "userUUID": "6ba7b818-9dad-11d1-80b4-00c04fd430c8",
        "name": "Senior Crane Operator Kim",
        "permissionProfileUUID": "6ba7b819-9dad-11d1-80b4-00c04fd430c8",
        "profileType": "ContractorPermissionProfile",
        "affiliatedCompany": "ABC Construction Co. Ltd",
        "jobTitle": "Senior Crane Operator",
        "phone": "+82-10-1111-2222",
        "confirmationDate": "2024-01-20T09:15:00.000Z",
        "confirmationMethod": "MOBILE_APP"
      },
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hm",
        "userUUID": "6ba7b81a-9dad-11d1-80b4-00c04fd430c8",
        "name": "Construction Safety Supervisor Lee",
        "permissionProfileUUID": "6ba7b81b-9dad-11d1-80b4-00c04fd430c8",
        "profileType": "ContractorPermissionProfile",
        "affiliatedCompany": "ABC Construction Co. Ltd",
        "jobTitle": "Safety Supervisor",
        "phone": "+82-10-3333-4444",
        "confirmationDate": "2024-01-20T09:30:00.000Z",
        "confirmationMethod": "WEB_PORTAL"
      }
    ],
    "totalConfirmedCount": 2,
    "createdAt": "2024-01-20T08:00:00.000Z",
    "updatedAt": "2024-01-20T09:30:00.000Z"
  },
  "safetyEducationUnConfirmedList": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7hn",
    "document": "60f7b2c8e1b2a3d4e5f6g7h8",
    "checkWorkingDate": "2024-01-20T00:00:00.000Z",
    "unConfirmedList": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7ho",
        "userUUID": "6ba7b81c-9dad-11d1-80b4-00c04fd430c8",
        "name": "Crane Operator Assistant Park",
        "permissionProfileUUID": "6ba7b81d-9dad-11d1-80b4-00c04fd430c8",
        "profileType": "ContractorPermissionProfile",
        "affiliatedCompany": "ABC Construction Co. Ltd",
        "jobTitle": "Crane Operator Assistant",
        "phone": "+82-10-5555-6666",
        "attendanceDate": "2024-01-20T07:30:00.000Z",
        "notificationSent": true,
        "lastNotificationDate": "2024-01-20T08:00:00.000Z"
      },
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hp",
        "userUUID": "6ba7b81e-9dad-11d1-80b4-00c04fd430c8",
        "name": "High-Altitude Worker Choi",
        "permissionProfileUUID": "6ba7b81f-9dad-11d1-80b4-00c04fd430c8",
        "profileType": "ContractorPermissionProfile",
        "affiliatedCompany": "ABC Construction Co. Ltd",
        "jobTitle": "High-Altitude Construction Worker",
        "phone": "+82-10-7777-8888",
        "attendanceDate": "2024-01-20T07:45:00.000Z",
        "notificationSent": true,
        "lastNotificationDate": "2024-01-20T08:15:00.000Z"
      }
    ],
    "totalUnconfirmedCount": 2,
    "createdAt": "2024-01-20T08:00:00.000Z",
    "updatedAt": "2024-01-20T08:15:00.000Z"
  }
}
```

### Error Response Examples

**404 Not Found - Document Not Found**
```json
{
  "statusCode": 404,
  "message": "NOT_FOUND document not exists",
  "error": "Not Found"
}
```

**400 Bad Request - Invalid Document ID**
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST invalid document ID format",
  "error": "Bad Request"
}
```

**403 Forbidden - Insufficient Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST insufficient permissions for TongPlace access",
  "error": "Forbidden"
}
```

## 6. Business Logic

### Safety Education Retrieval Flow
1. **Path Parameter Validation**: Validate TongPlace UUID and document ObjectId format
2. **Permission Verification**: Confirm user has valid permissions for specified TongPlace
3. **TongPlace Lookup**: Retrieve construction site information including timezone settings
4. **Document Retrieval**: Fetch complete safety education document from MongoDB
5. **Confirmation List Generation**: Generate real-time confirmed and unconfirmed user lists
6. **Timezone-Aware Processing**: Apply TongPlace timezone for accurate date handling
7. **Response Assembly**: Combine document, confirmation, and unconfirmed data

### Confirmation Tracking Logic
```typescript
// Confirmation list generation based on education date
const findRiskAssessmentConfirmListDto = new FindRiskAssessmentConfirmListDto({
  document: documentId,
  checkWorkingDate: moment
    .tz(document.educationDate, tongPlace.timeZoneLocale)
    .startOf('day')
    .toDate()
});

// Parallel retrieval of confirmed and unconfirmed lists
const [safetyEducationConfirmedList, safetyEducationUnConfirmedList] = 
  await Promise.all([
    this.checkDocumentsService.findSafetyEducationConfirmedList(
      findRiskAssessmentConfirmListDto, tongPlace, session
    ),
    this.checkDocumentsService.findSafetyEducationUnConfirmedList(
      findRiskAssessmentConfirmListDto, tongPlace, session
    )
  ]);
```

### Multi-Media Content Access
- **Safety Education Images**: AWS S3 private bucket URLs with pre-signed access
- **Document Attachments**: Secure file access with original name preservation
- **Attachment Metadata**: File size, MIME type, and upload timestamp tracking
- **Access Control**: Private bucket security with organization-specific prefixes

### Approval Workflow Status
- **Approval Line**: Complete approval workflow with individual approver details
- **Approval State Tracking**: Real-time approval status for each approver
- **Overall Approval Status**: Document-level approval status (`isApproved` flag)
- **Approval History**: Timestamps and comments for completed approvals

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Successfully retrieved safety education details
- **400 Bad Request**: Invalid document ID format or request parameters
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions for TongPlace access
- **404 Not Found**: Document not found or inaccessible
- **408 Request Timeout**: Database operation timeout
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Server-side processing errors
- **503 Service Unavailable**: Temporary service disruption

### Document Access Scenarios
1. **Document Not Found**: Specified document ID doesn't exist in database
2. **TongPlace Mismatch**: Document exists but not in specified TongPlace
3. **Permission Violations**: User lacks access to specified TongPlace
4. **Invalid ObjectId**: Malformed MongoDB document ID format
5. **Deleted Document Access**: Attempt to access soft-deleted documents
6. **Cross-Organization Access**: Document belongs to inaccessible organization

## 8. Database Operations

### Data Retrieval Sources
- **MongoDB Collections**:
  - `SafetyEducation`: Main document with complete content and metadata
  - `RiskAssessmentConfirmedList`: Users who confirmed safety education completion
  - `RiskAssessmentUnConfirmedList`: Users who haven't confirmed completion
- **MySQL Tables**:
  - `tong_places`: Construction site information and timezone settings
  - Permission profile tables for user information validation

### Transaction Management
```javascript
// Comprehensive transaction for consistent data retrieval
await executeQueryAndOperationWithTransaction(
  this.dataSource,
  async (queryRunner, session) => {
    const tongPlace = await this.tongPlacesService
      .findOneTongPlaceByTongPlaceUUID(tongPlaceUUID, {}, queryRunner);
    
    const result = await this.safetyEducationsService
      .findOneSafetyEducation(paramsDto, tongPlace, queryRunner, session);
    
    return {
      document: result.document,
      safetyEducationConfirmedList: result.safetyEducationConfirmedList,
      safetyEducationUnConfirmedList: result.safetyEducationUnConfirmedList
    };
  }
);
```

### Real-Time Confirmation Tracking
- **Dynamic List Generation**: Confirmation lists generated based on attendance records for education date
- **Cross-Reference Validation**: User attendance verification against permission profiles
- **Multi-Source Integration**: Data combination from MongoDB documents and MySQL attendance records

## 9. Integration Points

### External Services
- **TongPlace Service**: Construction site information and timezone management
- **Check Documents Service**: Confirmation tracking and list management
- **Permission Profile Services**: User permission validation across organizations
- **AWS S3**: Secure file storage and access for images and attachments

### Related APIs
- `GET /v1/safety-educations/list/{tongPlaceUUID}`: List safety education documents
- `PATCH /v1/safety-educations/{documentId}/confirm`: Confirm safety education completion
- `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`: Create safety education
- `GET /v1/approval-lines/{approvalLineUUID}`: Get detailed approval workflow information

### Mobile App Integration
- **Confirmation Actions**: Mobile users can confirm safety education completion
- **Push Notifications**: Unconfirmed users receive safety education reminders
- **Offline Access**: Document content available for offline safety reference
- **Photo Gallery**: Safety education images accessible in mobile gallery view

## 10. Performance Considerations

### Document Retrieval Optimization
- **MongoDB Indexing**: Optimized indexes on document ID, TongPlace UUID, and education date
- **Connection Pooling**: Efficient database connection management for high-volume access
- **Selective Loading**: Document projection optimization for large safety education records
- **Parallel Processing**: Concurrent retrieval of document and confirmation data

### File Access Performance  
- **S3 Pre-signed URLs**: Optimized secure file access without API bottlenecks
- **CDN Integration**: Content delivery network for faster image and attachment loading
- **Lazy Loading**: Progressive loading of multimedia content for better user experience
- **Bandwidth Optimization**: Compressed image serving for mobile and low-bandwidth users

### Scalability Factors
- **Confirmation List Caching**: Real-time confirmation data cached for frequent access
- **Document Caching**: Popular safety education documents cached for improved response times
- **Connection Scaling**: Auto-scaling database connections for peak usage periods
- **Memory Management**: Efficient memory usage for large document and attachment handling

## 11. Security & Compliance

### Document Security
- **Access Control**: Multi-layer permission validation for document access
- **File Security**: Private S3 bucket storage with pre-signed URL access control
- **Data Integrity**: Complete document history preservation for audit trails
- **Cross-Organization Security**: Strict validation preventing unauthorized access to other organizations

### Personal Information Protection
- **User Data Security**: Secure handling of user confirmation information and contact details
- **Phone Number Protection**: Encrypted storage and secure transmission of personal contact information
- **Permission Profile Security**: Secure access to user permission and job title information
- **Audit Logging**: Comprehensive logging of safety education document access for compliance

### Regulatory Compliance
- **Safety Education Documentation**: Complete records for regulatory audit and compliance verification
- **Confirmation Tracking**: Real-time worker safety education completion monitoring for regulatory requirements
- **Document Retention**: Long-term document storage supporting regulatory retention requirements
- **Multi-Media Evidence**: Image and attachment preservation for safety compliance verification

### Construction Industry Compliance
- **Worker Safety Certification**: Detailed safety education records supporting worker certification requirements
- **Site Safety Documentation**: Comprehensive safety education details for site safety compliance audits
- **Emergency Preparedness**: Safety education content and completion status supporting emergency response readiness
- **Insurance Documentation**: Complete safety education records for insurance compliance and liability protection

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0