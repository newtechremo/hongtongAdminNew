# POST /v1/safety-educations/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}

## 1. Endpoint Overview

The Partner Company Safety Education Creation API enables partner companies to create comprehensive safety education documents for construction sites, supporting regulatory compliance and worker safety management. This endpoint provides full-featured safety education document creation with approval workflow integration, file attachments, educational content management, and multi-user confirmation tracking for partner company operations.

**Key Features:**
- Complete safety education document creation for partner companies
- Multi-category safety education support (normal, special, fall prevention, etc.)
- Educational content management with instructor and target tracking
- Time-based education scheduling with multiple time slots
- File attachment support for educational materials and documentation
- Image upload capabilities for safety education evidence
- Approval workflow integration with partner company approval lines
- Educational note and review system
- Comprehensive metadata integration for standardized education templates

## 2. HTTP Method & URL

```http
POST /v1/safety-educations/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}
```

**Path Parameters:**
- `partnerCompanyUUID` (required): UUID of the partner company creating the safety education
- `tongPlaceUUID` (required): UUID of the construction site where safety education will be conducted

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Required Permissions**: Partner company management permissions for the specified `partnerCompanyUUID`
- **Access Control**: Users must have valid partner company permissions in their JWT token
- **Resource Validation**: System validates partner company access rights and TongPlace permissions

**Permission Matrix:**
| User Role | Required Permission | Access Level |
|-----------|-------------------|--------------|
| Partner Company Owner | Full partner company permissions | Complete safety education creation |
| Partner Company Manager | Partner company management permissions | Standard safety education creation |
| Partner Company Member | Basic partner company permissions | Limited safety education creation |

## 4. Request Parameters

### Path Parameters
```typescript
{
  partnerCompanyUUID: string; // UUID v4, partner company creating safety education
  tongPlaceUUID: string;      // UUID v4, construction site for safety education
}
```

### Request Body
```typescript
{
  // Approval Configuration
  approveLineUUID: string;                           // Required: Approval line UUID for partner company workflow
  
  // Education Category and Classification
  educationCategory: SAFETY_EDUCATION_CATEGORY;      // Required: Education type (NORMAL_EDUCATION, SPECIAL_EDUCATION, etc.)
  safetyEducationMetaDataUUIDList?: string[];        // Optional: Template UUIDs for special education (required for SPECIAL_EDUCATION)
  educationCategorySub?: string;                     // Optional: Auto-generated subcategory from templates
  userInputEducationCategory?: string;               // Optional: Custom education category (max 100 chars)
  
  // Scheduling Information
  educationDate: string;                             // Required: ISO date string for education date
  educationTimes: Array<{                            // Required: Education time slots
    startedAt: string;                               // ISO datetime string for session start
    endedAt: string;                                 // ISO datetime string for session end
  }>;
  
  // Education Content
  educationTarget: string;                           // Required: Target audience (max 255 chars)
  educationInstructor: string;                       // Required: Instructor name (max 255 chars)
  targetTypeOfWork: string;                          // Required: Work type focus (max 255 chars)
  educationContent: string;                          // Required: Education content description (max 1000 chars)
  educationalMethod: SAFETY_EDUCATION_METHOD;       // Required: Method (CLASSROOM_EDUCATION, PRACTICAL_TRAINING, etc.)
  placeOfEducation: string;                          // Required: Education location (max 255 chars)
  
  // Additional Information
  notes?: Array<{                                    // Optional: Educational notes
    text: string;                                    // Note content (max 500 chars)
  }>;
  
  // File Attachments
  safetyEducationImages?: File[];                    // Optional: Educational images (max 10 files, 5MB each)
  attachments?: File[];                              // Optional: Document attachments (max 5 files, 20MB total)
  
  // System Configuration
  timeZone?: TIME_ZONE;                             // Optional: Client timezone (IANA identifier)
}
```

### Education Categories
- `NORMAL_EDUCATION`: Standard construction safety education
- `SPECIAL_EDUCATION`: High-risk activity safety education (requires template selection)
- `FALL_PREVENTION`: Fall prevention and height safety
- `FIRE_SAFETY`: Fire prevention and emergency procedures
- `ELECTRICAL_SAFETY`: Electrical hazard awareness
- `CHEMICAL_SAFETY`: Hazardous material handling
- `ETC`: Other safety education categories

### Educational Methods
- `CLASSROOM_EDUCATION`: Traditional classroom-based training
- `PRACTICAL_TRAINING`: Hands-on practical training
- `MIXED_METHOD`: Combined classroom and practical training
- `ONLINE_EDUCATION`: Digital/online educational delivery
- `FIELD_TRAINING`: On-site field-based training

### Validation Rules
- All UUIDs must be valid UUID v4 format
- Partner company must exist and user must have permissions
- TongPlace must exist and be accessible
- Approval line must belong to the partner company
- Education date cannot be more than 1 year in the past or future
- Education times cannot overlap within the same day
- File size limits: Images 5MB each, attachments 20MB total
- Special education category requires safetyEducationMetaDataUUIDList

## 5. Request/Response Examples

### Request Example - Basic Normal Education
```http
POST /v1/safety-educations/partner-companies/550e8400-e29b-41d4-a716-446655440001/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

{
  "approveLineUUID": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
  "educationCategory": "NORMAL_EDUCATION",
  "educationDate": "2024-01-20T00:00:00Z",
  "educationTimes": [
    {
      "startedAt": "2024-01-20T09:00:00Z",
      "endedAt": "2024-01-20T10:00:00Z"
    },
    {
      "startedAt": "2024-01-20T14:00:00Z", 
      "endedAt": "2024-01-20T15:00:00Z"
    }
  ],
  "educationTarget": "All partner company workers on site",
  "educationInstructor": "Safety Manager Park Min-jung",
  "targetTypeOfWork": "Structural work and equipment operation",
  "educationContent": "Comprehensive safety education covering construction site hazards, personal protective equipment usage, emergency procedures, and partner company specific safety protocols.",
  "educationalMethod": "MIXED_METHOD",
  "placeOfEducation": "Partner Company Training Center",
  "notes": [
    {
      "text": "Focus on equipment safety due to heavy machinery operations"
    }
  ],
  "timeZone": "Asia/Seoul"
}
```

### Request Example - Special Education with Templates
```http
POST /v1/safety-educations/partner-companies/550e8400-e29b-41d4-a716-446655440001/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

{
  "approveLineUUID": "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
  "educationCategory": "SPECIAL_EDUCATION",
  "safetyEducationMetaDataUUIDList": [
    "template-001-high-risk",
    "template-002-crane-operation"
  ],
  "userInputEducationCategory": "High-altitude crane operation safety",
  "educationDate": "2024-01-25T00:00:00Z",
  "educationTimes": [
    {
      "startedAt": "2024-01-25T08:00:00Z",
      "endedAt": "2024-01-25T11:00:00Z"
    }
  ],
  "educationTarget": "Crane operators and high-altitude workers",
  "educationInstructor": "Senior Safety Specialist Kim",
  "targetTypeOfWork": "Crane operation and high-altitude structural work",
  "educationContent": "Specialized safety protocols for crane operations, fall protection systems, emergency evacuation procedures, and hazard identification in high-altitude environments.",
  "educationalMethod": "PRACTICAL_TRAINING",
  "placeOfEducation": "Construction Site Training Area"
}
```

### Success Response Example
```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "safetyEducation": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7h8",
    "educationCategory": "NORMAL_EDUCATION",
    "educationCategorySub": "General Construction Safety",
    "userInputEducationCategory": null,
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
    "educationTarget": "All partner company workers on site",
    "educationInstructor": "Safety Manager Park Min-jung",
    "targetTypeOfWork": "Structural work and equipment operation",
    "educationContent": "Comprehensive safety education covering construction site hazards...",
    "educationalMethods": "MIXED_METHOD",
    "placeOfEducation": "Partner Company Training Center",
    "authorName": "Partner Manager Lee",
    "jobTitle": "Partner Company Safety Manager",
    "partnerCompany": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "XYZ Partners Construction Ltd"
    },
    "tongPlace": {
      "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "name": "Downtown Office Complex Construction Site"
    },
    "contractor": null,
    "approvalLine": {
      "_id": "60f7b2c8e1b2a3d4e5f6g7hb",
      "tongPlaceUUID": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "partnerCompanyUUID": "550e8400-e29b-41d4-a716-446655440001",
      "approvalItemList": [
        {
          "_id": "60f7b2c8e1b2a3d4e5f6g7hc",
          "name": "Partner Safety Director",
          "profileUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
          "approvalState": false
        }
      ]
    },
    "isApproved": false,
    "safetyEducationImages": [],
    "attachments": [],
    "notes": [
      {
        "_id": "60f7b2c8e1b2a3d4e5f6g7he",
        "authorUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
        "text": "Focus on equipment safety due to heavy machinery operations"
      }
    ],
    "safetyEducationMetaData": [],
    "createdAt": "2024-01-20T10:30:00.000Z",
    "updatedAt": "2024-01-20T10:30:00.000Z"
  }
}
```

### Error Response Examples

**400 Bad Request - Missing Required Template Data**
```json
{
  "statusCode": 400,
  "message": "Special education category requires safetyEducationMetaDataUUIDList",
  "error": "Bad Request"
}
```

**403 Forbidden - Insufficient Partner Company Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST not allowed access this resource data. Not Partner Company User",
  "error": "Forbidden"
}
```

**404 Not Found - Invalid Approval Line**
```json
{
  "statusCode": 404,
  "message": "Approval line not found for specified partner company",
  "error": "Not Found"
}
```

## 6. Business Logic

### Partner Company Safety Education Creation Flow
```typescript
// 1. Permission validation
const hasPartnerCompanyPermission = req.decodedToken.user.permission.PartnerCompany?.[partnerCompanyUUID];
if (!hasPartnerCompanyPermission) {
  throw new ForbiddenException("Not Partner Company User");
}

// 2. Resource validation
const tongPlace = await this.tongPlaceService.findOne(tongPlaceUUID);
const partnerCompany = await this.partnerCompanyService.findOne(partnerCompanyUUID);
const approvalLine = await this.approvalLineService.findOne(approveLineUUID);

// 3. Template integration (for special education)
if (educationCategory === 'SPECIAL_EDUCATION') {
  const templates = await this.safetyEducationMetaDataService.findByUUIDs(safetyEducationMetaDataUUIDList);
  safetyEducationData.safetyEducationMetaData = templates;
  safetyEducationData.educationCategorySub = templates.map(t => t.name).join(', ');
}

// 4. File processing
const processedImages = await this.fileService.processImages(safetyEducationImages, partnerCompanyPrefix);
const processedAttachments = await this.fileService.processAttachments(attachments, partnerCompanyPrefix);

// 5. Document creation
const safetyEducation = await this.safetyEducationService.create({
  ...safetyEducationData,
  partnerCompany,
  tongPlace,
  approvalLine,
  safetyEducationImages: processedImages,
  attachments: processedAttachments
});
```

### Educational Content Processing
- **Template Integration**: Special education categories automatically integrate with predefined templates
- **Content Aggregation**: System combines user input with template content for comprehensive education materials
- **Scheduling Validation**: Education times are validated to prevent overlaps and ensure logical scheduling
- **Approval Workflow**: Created education documents enter partner company approval workflow

### Multi-Media File Handling
- **Image Processing**: Safety education images are uploaded to partner company-specific S3 folders
- **Attachment Management**: Document attachments support various file formats with size validation
- **File Organization**: Files are organized by partner company UUID and education document ID
- **Access Control**: File access is restricted based on partner company permissions

## 7. Error Handling

### HTTP Status Codes
- **201 Created**: Safety education document successfully created
- **400 Bad Request**: Invalid request parameters or validation failures
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient partner company permissions or access violations
- **404 Not Found**: Partner company, TongPlace, or approval line not found
- **413 Payload Too Large**: File size limits exceeded
- **422 Unprocessable Entity**: Business logic validation failures
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Server-side processing errors

### Validation Errors
1. **Missing Template Data**: Special education without required template UUIDs
2. **Invalid Partner Company Permissions**: User lacks access to specified partner company
3. **Approval Line Mismatch**: Approval line doesn't belong to partner company
4. **File Size Violations**: Images or attachments exceed size limits
5. **Schedule Conflicts**: Overlapping education time slots
6. **Content Length Violations**: Text fields exceed maximum character limits

## 8. Database Operations

### Primary Data Sources
- **MongoDB Collections**:
  - `SafetyEducation`: Main safety education document storage
  - `SafetyEducationMetaData`: Template data for special education
- **MySQL Tables**:
  - `partner_companies`: Partner company information validation
  - `tong_places`: Construction site information
  - `approval_lines`: Workflow approval configuration
  - `safety_education_meta_data`: Template metadata

### Document Creation Process
```javascript
// MongoDB document creation
const safetyEducationDocument = {
  educationCategory,
  educationCategorySub: calculatedSubCategory,
  userInputEducationCategory,
  educationDate: moment.tz(educationDate, tongPlace.timeZoneLocale).toDate(),
  educationTimes: processedEducationTimes,
  educationTarget,
  educationInstructor,
  targetTypeOfWork,
  educationContent,
  educationalMethods: educationalMethod,
  placeOfEducation,
  authorName: req.decodedToken.user.name,
  jobTitle: req.decodedToken.user.jobTitle,
  partnerCompany: {
    uuid: partnerCompany.uuid,
    name: partnerCompany.name
  },
  tongPlace: {
    uuid: tongPlace.uuid,
    name: tongPlace.name
  },
  approvalLine: transformedApprovalLine,
  safetyEducationImages: processedImageUrls,
  attachments: processedAttachments,
  notes: processedNotes,
  safetyEducationMetaData: templateData,
  createdAt: new Date(),
  updatedAt: new Date()
};

const result = await this.safetyEducationModel.create(safetyEducationDocument);
```

## 9. Integration Points

### External Services
- **Partner Company Service**: Partner company information and validation
- **TongPlace Service**: Construction site information and timezone handling
- **Approval Line Service**: Workflow configuration and validation
- **File Upload Service**: S3 file upload and management
- **Safety Education Metadata Service**: Template data management

### Related APIs
- `GET /v1/safety-educations/`: Get safety education templates for partner companies
- `GET /v1/safety-educations/list/{tongPlaceUUID}`: List partner company safety education records
- `PATCH /v1/safety-educations/document/{documentId}/partner-companies/{partnerCompanyUUID}/...`: Update partner company education
- `DELETE /v1/safety-educations/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/documents/{documentId}`: Remove partner company education

### Workflow Integration
- **Approval Process**: Created documents automatically enter partner company approval workflow
- **Notification System**: Relevant stakeholders notified of new safety education creation
- **Compliance Tracking**: Documents feed into regulatory compliance monitoring systems
- **Dashboard Updates**: Safety education metrics updated in real-time dashboards

## 10. Performance Considerations

### Optimization Strategies
- **File Upload Optimization**: Concurrent file processing for images and attachments
- **Template Caching**: Safety education templates cached for fast retrieval
- **Database Indexing**: Optimized indexes for partner company and TongPlace lookups
- **Validation Caching**: Approval line and permission validation results cached

### Scalability Factors
- **S3 Integration**: Scalable file storage with partner company partitioning
- **MongoDB Performance**: Optimized document creation with bulk operations where possible
- **Connection Pooling**: Efficient database connection management
- **Memory Management**: Efficient handling of file uploads and template data

## 11. Security & Compliance

### Access Control Security
- **Multi-Layer Permission Validation**: JWT token plus partner company-specific permission checks
- **Resource Boundary Enforcement**: Strict validation of partner company and TongPlace access rights
- **File Access Control**: Partner company-specific file storage and access patterns
- **Approval Workflow Security**: Approval line validation ensures proper workflow security

### Data Protection
- **Partner Company Data Isolation**: Clear separation of partner company safety education data
- **File Security**: Secure file upload and storage with access control
- **Personal Data Protection**: Author information and user data properly protected
- **Audit Trail**: Comprehensive logging of safety education creation activities

### Construction Safety Compliance
- **Regulatory Template Integration**: Safety education templates aligned with industry regulations
- **Documentation Standards**: Created documents meet construction industry safety documentation requirements
- **Compliance Tracking**: Partner company safety education completion tracking for regulatory audits
- **Worker Safety Certification**: Education records support worker safety certification processes

### Business Compliance
- **Partner Company Liability**: Proper documentation supports liability protection for partner companies
- **Insurance Requirements**: Safety education documentation supports insurance compliance
- **Audit Support**: Complete safety education records available for regulatory and internal audits
- **Quality Assurance**: Template-based education ensures consistent quality and compliance

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0