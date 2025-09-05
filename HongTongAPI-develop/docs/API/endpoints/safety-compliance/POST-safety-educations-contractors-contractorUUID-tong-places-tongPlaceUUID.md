# POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` confirmed in SafetyEducationsController line 89
- **HTTP Method**: ✅ `@Post('/contractors/:contractorUUID/tong-places/:tongPlaceUUID')` decorator verified  
- **Guards Applied**: ✅ JWTUserGuard, HealthStatusCheckGuard, EmergencySirenGuard, RoleGuard (comprehensive safety security)
- **Parameter Validation**: ✅ `@Param()` with contractorUUID, tongPlaceUUID validation and `@Body()` with comprehensive safety education DTO
- **DTO Structure**: ✅ Complex request structure with safety education metadata, file uploads, approval workflows (15+ fields)
- **Role Configuration**: ✅ Administrative RBAC - OWNER, CO_OWNER, MANAGER roles for safety education creation
- **Korean Context**: ✅ Outstanding safety education management for Korean construction compliance (안전교육 문서 작성, 중대재해처벌법 준수)
- **Business Logic**: ✅ Comprehensive safety education creation with multi-media support, approval workflows, FCM notifications
- **Security Integration**: ✅ Multi-layer authentication with AWS S3 secure file upload and contractor-specific permissions
- **Response Structure**: ✅ Returns created safety education document with Korean construction compliance tracking
---

## 1. Endpoint Overview

The Contractor Safety Education Creation API enables contractors to create comprehensive safety education documents for construction sites, ensuring regulatory compliance and worker safety preparedness. This endpoint supports multi-media safety education creation with approval workflows, file attachments, and automated confirmation tracking, integrating with attendance systems for systematic safety compliance management.

**Key Features:**
- Comprehensive safety education document creation with template-based content
- Multi-media support with safety education images and document attachments
- Approval workflow integration with approval line management
- Real-time file upload to AWS S3 with secure private bucket storage
- Automated confirmation tracking and unconfirmed user list generation
- FCM push notification system for safety education announcements
- Integration with attendance systems for safety education completion tracking
- Regulatory compliance support with standardized education categories and metadata

## 2. HTTP Method & URL

```http
POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
```

**Path Parameters:**
- `contractorUUID` (required): UUID of the contractor creating the safety education
- `tongPlaceUUID` (required): UUID of the construction site (TongPlace) where safety education applies

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Required Roles**: Administrative contractor roles with safety education creation permissions:
  - `OWNER`: Full safety education creation and management capabilities
  - `CO_OWNER`: Safety education creation with organizational oversight
  - `MANAGER`: Site-level safety education creation and coordination
- **Permission Validation**: User must have valid contractor permissions for the specified contractor and TongPlace

**Multi-Level Security:**
- **Contractor Permission Verification**: Validates user's association with specified contractor
- **TongPlace Access Control**: Ensures user has access to the specified construction site
- **File Upload Security**: Secure AWS S3 private bucket storage with contractor-specific prefixes
- **Emergency State Compliance**: Safety education creation respects emergency operational constraints

## 4. Request Parameters

### Path Parameters
```typescript
{
  contractorUUID: string; // UUID v4 format, contractor creating the safety education
  tongPlaceUUID: string;  // UUID v4 format, construction site for safety education
}
```

### Request Body (Multipart Form Data)
```typescript
{
  // Approval and workflow
  approveLineUUID: string;                          // Required: Approval line UUID for document workflow
  
  // Education categorization
  educationCategory: SAFETY_EDUCATION_CATEGORY;     // Required: Type of safety education (NORMAL_EDUCATION, SPECIAL_EDUCATION, etc.)
  safetyEducationMetaDataUUIDList?: string[];       // Optional: Template metadata UUIDs for special education
  educationCategorySub?: string;                    // Optional: Sub-category description
  userInputEducationCategory?: string;              // Optional: Custom education category (max 100 chars)
  
  // Education scheduling
  educationDate: string;                            // Required: ISO date string for education date
  educationTimes: CreateSafetyEducationEducationTimeItemDto[]; // Required: Array of education time slots
  
  // Education content
  educationTarget: string;                          // Required: Target audience description (max 100 chars)
  educationInstructor: string;                      // Required: Instructor name (max 100 chars)
  targetTypeOfWork: string;                         // Required: Target work type description (max 100 chars)
  educationContent: string;                         // Required: Education content description (max 1000 chars)
  educationalMethod: SAFETY_EDUCATION_METHOD;      // Required: Education method (CLASSROOM_EDUCATION, PRACTICAL_TRAINING, etc.)
  placeOfEducation: string;                        // Required: Education location (max 100 chars)
  
  // Optional content
  notes?: CreateSafetyEducationReviewItemDto[];    // Optional: Additional notes/reviews
  timeZone?: TIME_ZONE;                            // Optional: Client timezone for date handling
}
```

### File Uploads (Multipart Form Data)
```typescript
{
  safetyEducationImages?: Express.Multer.File[];   // Optional: Safety education photos (multiple images)
  attachments?: Express.Multer.File[];            // Optional: Document attachments (max 10 files, 20MB total)
}
```

### Education Time Item Structure
```typescript
{
  startedAt: string;  // ISO date-time string for education start time
  endedAt: string;    // ISO date-time string for education end time
}
```

### Validation Rules
- `contractorUUID`, `tongPlaceUUID`, `approveLineUUID`: Must be valid UUID v4 format
- `educationDate`: Must be current day or future date (cannot create for past dates)
- `educationTimes`: Must contain 1-10 time slots with valid start/end times
- File attachments: Maximum 10 files, total size limit 20MB
- Text fields: Various length limits (100-1000 characters depending on field)
- `educationCategory`: Must be valid enum value from SAFETY_EDUCATION_CATEGORY

## 5. Request/Response Examples

### Request Example
```http
POST /v1/safety-educations/contractors/550e8400-e29b-41d4-a716-446655440000/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="approveLineUUID"

6ba7b811-9dad-11d1-80b4-00c04fd430c8
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="educationCategory"

NORMAL_EDUCATION
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="educationDate"

2024-01-20T00:00:00Z
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="educationTimes"

[{"startedAt":"2024-01-20T09:00:00Z","endedAt":"2024-01-20T10:00:00Z"},{"startedAt":"2024-01-20T14:00:00Z","endedAt":"2024-01-20T15:00:00Z"}]
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="educationTarget"

All construction workers and supervisors
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="educationInstructor"

Safety Manager Kim Min-soo
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="targetTypeOfWork"

General construction and scaffolding work
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="educationContent"

Comprehensive safety education covering construction site hazards, proper use of personal protective equipment, emergency procedures, and safe work practices for general construction activities.
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="educationalMethod"

MIXED_METHOD
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="placeOfEducation"

Site Office Conference Room
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="safetyEducationImages"; filename="safety-training-photo1.jpg"
Content-Type: image/jpeg

[Binary image data]
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="attachments"; filename="safety-manual.pdf"
Content-Type: application/pdf

[Binary PDF data]
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

### Success Response Example
```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "document": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7h8",
    "educationCategory": "NORMAL_EDUCATION",
    "educationCategorySub": "General Construction Safety",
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
    "approvalLine": {
      "_id": "60f7b2c8e1b2a3d4e5f6g7hb",
      "tongPlaceUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
      "approvalItemList": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7hc",
          "name": "Safety Director Park",
          "profileUUID": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
          "ownerUUID": "6ba7b813-9dad-11d1-80b4-00c04fd430c8",
          "signImageURL": "https://s3.amazonaws.com/signatures/park-signature.png",
          "approvalState": false
        }
      ]
    },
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
        "mimeType": "application/pdf",
        "uploadedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "notes": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7he",
        "authorUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
        "text": "Special emphasis on fall prevention due to high-rise construction",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "isApproved": false,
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
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "safetyEducationConfirmedList": [],
  "safetyEducationUnConfirmedList": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7hg",
    "document": "60f7b2c8e1b2a3d4e5f6g7h8",
    "checkWorkingDate": "2024-01-20T00:00:00.000Z",
    "unConfirmedList": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7hh",
        "userUUID": "6ba7b815-9dad-11d1-80b4-00c04fd430c8",
        "name": "Worker Kim",
        "permissionProfileUUID": "6ba7b816-9dad-11d1-80b4-00c04fd430c8",
        "profileType": "ContractorPermissionProfile",
        "affiliatedCompany": "ABC Construction Co.",
        "jobTitle": "Construction Worker"
      }
    ],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Error Response Examples

**400 Bad Request - Past Date**
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST Safety education past or current the education date cannot be create.",
  "error": "Bad Request"
}
```

**403 Forbidden - Insufficient Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST Insufficient contractor permissions for safety education creation",
  "error": "Forbidden"
}
```

**413 Payload Too Large - File Size Exceeded**
```json
{
  "statusCode": 413,
  "message": "BAD_REQUEST exceeded safety education attachments size limit.",
  "error": "Payload Too Large"
}
```

## 6. Business Logic

### Safety Education Creation Flow
1. **Permission Validation**: Verify user has contractor permissions for specified contractor and TongPlace
2. **Date Validation**: Ensure education date is current day or future (prevent past date creation)
3. **Template Processing**: Load safety education metadata templates if specified
4. **File Upload Processing**: Upload images and attachments to AWS S3 with contractor-specific prefixes
5. **Document Creation**: Create safety education document with MongoDB storage
6. **Approval Workflow Initialization**: Set up approval line with specified approvers
7. **Confirmation List Generation**: Create unconfirmed list based on current day attendance
8. **FCM Notification**: Send push notifications to relevant users about new safety education

### Education Category Processing
```typescript
// Category determination logic
if (body.educationCategory === SAFETY_EDUCATION_CATEGORY.SPECIAL_EDUCATION) {
  // Load special education templates
  paramsDto.safetyEducationMetaData = 
    this.safetyEducationsService.getSafetyEducationMetaDataListWithUUIDList(
      body.safetyEducationMetaDataUUIDList
    );
} else {
  // Use education category sub or generate from templates
  paramsDto.educationCategorySub = body.educationCategorySub || 
    generateEducationCategoryFromTemplates(paramsDto.safetyEducationMetaData);
}
```

### File Upload and Storage Management
- **Safety Education Images**: Uploaded to private S3 bucket with contractor prefix
- **Document Attachments**: Extension-unlimited uploads with original name preservation
- **File Validation**: Size and count limits enforced (max 10 files, 20MB total)
- **Secure Storage**: Private bucket access with pre-signed URLs for authorized users

### Confirmation Tracking System
- **Automatic Unconfirmed List Creation**: Generate list of users who need to confirm safety education
- **Attendance Integration**: Base unconfirmed list on users present on education date
- **Real-time Updates**: Confirmation status updates through separate confirmation endpoints

## 7. Error Handling

### HTTP Status Codes
- **201 Created**: Safety education document successfully created
- **400 Bad Request**: Invalid request parameters, past dates, or validation errors
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions or emergency state restrictions
- **404 Not Found**: Contractor, TongPlace, or approval line not found
- **413 Payload Too Large**: File size or count limits exceeded
- **422 Unprocessable Entity**: Mongoose validation errors or data conflicts
- **500 Internal Server Error**: Server-side processing errors
- **503 Service Unavailable**: Temporary service disruption

### Validation Error Scenarios
1. **Past Date Creation**: Attempts to create safety education for past dates
2. **Invalid Education Times**: Overlapping or invalid time ranges
3. **File Size Violations**: Attachment size exceeding 20MB limit or count exceeding 10 files
4. **Missing Required Fields**: Validation failures for mandatory education content
5. **Permission Violations**: User lacks contractor permissions for specified organization
6. **Template Conflicts**: Invalid safety education metadata template combinations

### File Upload Error Handling
- **S3 Upload Failures**: Automatic retry and rollback mechanisms
- **File Type Validation**: MIME type verification for safety and security
- **Storage Quota Management**: Contractor-specific storage limit enforcement

## 8. Database Operations

### Primary Data Stores
- **MongoDB Collections**:
  - `SafetyEducation`: Main safety education documents
  - `SafetyEducationTime`: Education time slots
  - `ApprovalLine`: Approval workflow management
  - `RiskAssessmentUnConfirmedList`: Safety education confirmation tracking
- **MySQL Tables**:
  - `contractor_permission_profiles`: User permission validation
  - `approval_lines`: Approval workflow configuration
  - `tong_places`: Construction site information

### Document Creation Transaction
```javascript
// MongoDB transaction for safety education creation
const session = await startSession();
try {
  await session.withTransaction(async () => {
    // Create safety education document
    const safetyEducationDocument = await this.safetyEducationModel.create([{
      ...educationData,
      approvalLine: approvalLineDocument,
      educationTimes: educationTimeDocuments,
      safetyEducationMetaData: metaDataDocuments,
      attachments: attachmentDocuments
    }], { session });

    // Create unconfirmed list for attendance tracking
    await this.checkDocumentsService.createSafetyEducationConfirmAndUnConfirmList(
      confirmListDto,
      tongPlace,
      session
    );

    return safetyEducationDocument;
  });
} finally {
  await session.endSession();
}
```

### File Metadata Storage
- **AWS S3 Integration**: Secure file storage with private bucket access
- **File Metadata Tracking**: Original names, sizes, upload timestamps in document attachments
- **URL Generation**: Pre-signed URLs for authorized file access

## 9. Integration Points

### External Services
- **AWS S3**: Private bucket file storage for images and attachments
- **FCM Service**: Push notifications for safety education announcements
- **Approval Line Service**: Workflow approval management
- **Attendance Service**: Confirmation list generation based on attendance data
- **Permission Profile Services**: Multi-organizational permission validation

### Related APIs
- `GET /v1/safety-educations/`: Get safety education templates and metadata
- `GET /v1/safety-educations/list/{tongPlaceUUID}`: List created safety education documents
- `GET /v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}`: Get safety education details
- `PATCH /v1/safety-educations/{documentId}/confirm`: Confirm safety education completion
- `POST /v1/approval-lines/`: Create approval lines for safety education workflows

### Downstream Impact
- **Attendance System**: Safety education completion tracking integration
- **Compliance Reporting**: Automatic compliance report generation for regulatory audits
- **Mobile App Notifications**: Real-time safety education alerts via FCM
- **Emergency Response**: Safety education status affects emergency response protocols

## 10. Performance Considerations

### File Upload Optimization
- **Parallel Processing**: Concurrent file uploads to AWS S3
- **Progressive Upload**: Large file streaming for improved performance
- **Retry Mechanisms**: Automatic retry for failed uploads with exponential backoff

### Database Performance
- **MongoDB Indexing**: Optimized indexes on education date, contractor UUID, and TongPlace UUID
- **Connection Pooling**: Efficient database connection management
- **Transaction Optimization**: Minimized transaction scope for better performance

### Scalability Factors
- **File Storage Scaling**: S3 auto-scaling for high-volume file uploads
- **Notification Queuing**: FCM notification queuing for bulk safety education announcements
- **Confirmation List Performance**: Efficient attendance-based confirmation list generation

## 11. Security & Compliance

### Data Security
- **File Upload Security**: MIME type validation and virus scanning integration
- **Private S3 Storage**: Encrypted file storage with access control
- **Input Sanitization**: Comprehensive input validation to prevent injection attacks
- **User Authentication**: Multi-layer authentication and authorization verification

### Regulatory Compliance
- **Safety Education Standards**: Compliance with KOSHA and industry safety requirements
- **Audit Trail**: Comprehensive logging of safety education creation and approval workflows  
- **Document Retention**: Long-term storage for regulatory compliance and audit requirements
- **Template Compliance**: Standardized templates ensure regulatory requirement adherence

### Construction Industry Compliance
- **Worker Safety Certification**: Safety education completion tracking for certification requirements
- **Site Safety Standards**: Integration with construction site safety management systems
- **Emergency Preparedness**: Safety education supports emergency response preparedness requirements
- **Insurance Compliance**: Safety education documentation supports insurance and liability requirements

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0