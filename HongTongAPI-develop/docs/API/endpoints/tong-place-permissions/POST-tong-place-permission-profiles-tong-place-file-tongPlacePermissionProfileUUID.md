# POST /v1/tong-place-permission-profiles/tong-place-file/:tongPlacePermissionProfileUUID

## 📋 Overview
**Upload Construction Site Safety Documents**

This endpoint allows construction workers to upload mandatory safety compliance documents directly to their construction site (TongPlace) permission profile. It handles the complete workflow of safety document registration, including file upload to S3, agreement form processing, and automatic compliance tracking integration.

- **Method**: `POST`
- **Path**: `/v1/tong-place-permission-profiles/tong-place-file/:tongPlacePermissionProfileUUID`
- **Content Type**: `multipart/form-data`
- **Controller**: `TongPlacePermissionProfilesController.uploadTongPlacePermissionProfileFile`

## 🔒 Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation
- `EmergencySirenGuard` - Emergency response state validation

### Authentication Requirements
- **Bearer Token**: Required in `Authorization` header
- **Token Type**: Access token with subject `ACCESS_TOKEN`
- **User Status**: Active user account required
- **Site Access**: User must have valid TongPlace permission profile

## 📥 Request Specification

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlacePermissionProfileUUID` | `string` | ✅ | UUID v4 of the user's TongPlace permission profile |

### Request Body (Form Data)
```typescript
{
  name: string,                    // Document display name
  type: SafetyDocumentType,       // Document type (see allowed types below)
  userUUID: string,               // UUID of document owner
  url: File,                      // Document file (required)
  thumbnail_url?: File,           // Optional thumbnail image
  agreementJson: string           // Agreement form data (JSON string)
}
```

### Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | `string` | ✅ | Display name for the safety document |
| `type` | `FILE_ENUM` | ✅ | Document type (see allowed types) |
| `userUUID` | `string` | ✅ | UUID v4 of the document owner |
| `url` | `File` | ✅ | Document file (original) |
| `thumbnail_url` | `File` | ❌ | Optional low-quality thumbnail image |
| `agreementJson` | `string` | ✅ | Agreement form data as JSON string |

### Allowed Document Types
```typescript
enum AllowedSafetyDocuments {
  CONSENT_TO_PERSONAL_INFORMATION = 'CONSENT_TO_PERSONAL_INFORMATION',
  TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION = 'TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION', 
  SAFETY_MANAGEMENT_PLEDGE = 'SAFETY_MANAGEMENT_PLEDGE',
  HEALTH_QUESTIONNAIRE = 'HEALTH_QUESTIONNAIRE'
}
```

#### Document Type Details
| Type | Korean Name | Description |
|------|-------------|-------------|
| `CONSENT_TO_PERSONAL_INFORMATION` | 개인정보 수집 이용 및 제공 동의서 | Personal information collection and usage consent |
| `TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION` | 교육 이수 및 보호구 수령 확인서 | Training completion and safety gear receipt confirmation |
| `SAFETY_MANAGEMENT_PLEDGE` | 안전관리 서약서 | Safety management pledge |
| `HEALTH_QUESTIONNAIRE` | 건강문진표 | Health questionnaire |

### Agreement JSON Structure
```json
{
  "personalInformationConsent": true,
  "safetyTrainingConfirmation": true,
  "healthDeclarationComplete": true,
  "emergencyContactProvided": true,
  "signatureDate": "2024-01-15T09:30:00.000Z",
  "workerSignature": "김철수",
  "witnessSignature": "현장관리자"
}
```

## 📤 Response Specification

### Success Response (201 Created)
Returns the complete TongPlace permission profile with updated file information and attendance details.

```json
{
  "tongPlacePermissionProfile": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "userUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "789e4567-e89b-12d3-a456-426614174001",
    "profileImg": "https://s3.amazonaws.com/bucket/user/profile.jpg",
    "signature": "https://s3.amazonaws.com/bucket/user/signature.jpg",
    "name": "김철수",
    "phone": {
      "phone": "+821012345678", 
      "locale": "ko-KR"
    },
    "fileList": [
      {
        "uuid": "file-uuid-new",
        "name": "개인정보 수집 동의서",
        "type": "CONSENT_TO_PERSONAL_INFORMATION",
        "url": "https://s3.amazonaws.com/bucket/user/consent.pdf",
        "thumbnail_url": "https://s3.amazonaws.com/bucket/user/consent_thumb.jpg",
        "createdAt": "2024-01-15T09:30:00.000Z",
        "updatedAt": "2024-01-15T09:30:00.000Z"
      }
    ],
    "createdAt": "2024-01-10T08:00:00.000Z",
    "updatedAt": "2024-01-15T09:30:00.000Z"
  },
  "tongPlaceAttendanceInfo": {
    "uuid": "attendance-info-uuid",
    "userUUID": "550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "789e4567-e89b-12d3-a456-426614174001",
    "firstAttendanceDate": "2024-01-10T08:00:00.000Z",
    "lastAttendanceDate": "2024-01-20T17:00:00.000Z",
    "totalAttendanceDays": 8,
    "affiliatedCompanyType": "CONTRACTOR"
  }
}
```

### Response Schema
- **Type**: `TongPlacePermissionProfileWithAttendanceInfo`
- **Contains**: Updated permission profile with new file and attendance information

## 🚨 Error Responses

### 400 Bad Request - Invalid File Type
```json
{
  "message": "Bad request. file type.",
  "statusCode": 400,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

### 400 Bad Request - Missing Agreement JSON
```json
{
  "message": "Bad request. agreementJson param is required.",
  "statusCode": 400,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

### 400 Bad Request - Invalid Agreement JSON
```json
{
  "message": [
    {
      "property": "personalInformationConsent",
      "constraints": {
        "isBoolean": "personalInformationConsent must be a boolean value"
      }
    }
  ],
  "statusCode": 400,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized request.",
  "statusCode": 401,
  "type": "COMMON_MEMBER"
}
```

### 409 Conflict - Emergency Siren Active
```json
{
  "message": "Emergency siren is active. Document upload restricted.",
  "statusCode": 409,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

## 🏗️ Business Logic & Workflow

### 1. Complete Document Upload Process
```mermaid
graph TD
    A[Document Upload Request] --> B[Validate File Type & Agreement JSON]
    B --> C[Check Emergency Siren State]
    C --> D[Remove Existing Document of Same Type]
    D --> E[Upload File to S3 Private Bucket]
    E --> F[Upload Thumbnail if Provided]
    F --> G[Create File Record]
    G --> H[Create File Share Association]
    H --> I[Validate Agreement JSON Structure]
    I --> J[Create Agreement Record]
    J --> K[Return Updated Profile with Attendance Info]
```

### 2. Document Replacement Logic
```typescript
// Automatic replacement of existing documents of same type
const existFile = await this.filesService.findAllFiles(
  new FindFileDto({
    userUUID: body.userUUID,
    type: body.type,
  }),
  queryRunner,
);

if (existFile.length !== 0) {
  await this.filesService.removePrivateFile(
    new FindFileDto({
      fileUUID: existFile[0].uuid,
    }),
    queryRunner,
  );
}
```

### 3. Agreement Processing
```typescript
// Agreement JSON validation and processing
const agreementInstance = plainToInstance(
  AgreementTemplate,
  JSON.parse(body.agreementJson as any),
);

const isValidAgreement = await validate(agreementInstance);

if (isValidAgreement.length)
  throw new BadRequestException(isValidAgreement);

// Create agreement record
const agreementParams = new CreateAgreementDto({
  ...body,
  fileUUID: file.uuid,
  resource: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
  resourcePermissionProfileUUID: params.tongPlacePermissionProfileUUID,
  agreementJson: agreementInstance,
});

await this.agreementsService.createAgreement(agreementParams, queryRunner);
```

### 4. File Storage and Association
```typescript
// S3 upload process
const urlParams = new UploadSingleFileParamsDto({
  bucket: this.configService.get('S3BUCKET_PRIVATE'),
  file: files.url[0],
  prefix: USER_PREFIX,
  resourceUUID: body.userUUID,
});

body.url = await this.multerService.uploadPrivateFile(urlParams);

// Create file share for TongPlace
const fileShareParams = new CreateFileShareDto({
  ...body,
  tongPlacePermissionProfileUUID: params.tongPlacePermissionProfileUUID,
  fileUUID: file.uuid,
});

await this.fileShareTongPlacePermissionProfilesService
  .createFileShareTongPlacePermissionProfile(fileShareParams, queryRunner);
```

## 🔄 Integration Points

### Database Transaction
- **Atomicity**: Complete operation (file upload + agreement + file share) in single transaction
- **Error Handling**: Rollback on any failure to maintain data consistency
- **Performance**: Optimized queries with proper error serialization

### File Storage Integration
- **AWS S3 Private Bucket**: Secure storage for sensitive safety documents
- **User-Prefixed Paths**: Organized storage structure for access control
- **Thumbnail Support**: Optional thumbnail generation for document preview

### Agreement System Integration
- **Agreement Templates**: Structured agreement forms for different document types
- **Validation Engine**: Class-validator integration for agreement data validation
- **Audit Trail**: Complete agreement history for compliance tracking

### Attendance System Integration
- **Attendance Info Retrieval**: Returns current attendance information with profile
- **Company Type Tracking**: Records affiliated company type for the document
- **Compliance Integration**: Links safety documents to attendance records

## 🛡️ Security Considerations

### File Security
- **Private S3 Storage**: All safety documents stored in private bucket with access controls
- **User-Scoped Access**: Files accessible only to document owner and authorized site personnel
- **Document Validation**: File type and content validation before storage

### Agreement Security
- **JSON Structure Validation**: Comprehensive validation of agreement data structure
- **Digital Signatures**: Support for worker and witness signatures in agreement
- **Timestamp Verification**: Agreement timestamps validated for authenticity

### Access Control
- **Permission Profile Validation**: Ensures user has valid access to TongPlace
- **Emergency State Handling**: Prevents document upload during emergency situations
- **Multi-Tenant Isolation**: Documents scoped to specific TongPlace and user combinations

## 📊 Safety Compliance Integration

### Document Management
- **Mandatory Document Types**: Four core safety compliance document types supported
- **Document Replacement**: Automatic replacement ensures current document versions
- **Compliance Tracking**: Integration with site-wide safety compliance systems

### Agreement Form System
- **Structured Agreements**: Consistent agreement format across all document types
- **Legal Compliance**: Agreement forms meet Korean construction safety regulations
- **Digital Signatures**: Support for electronic signatures on safety documents

### Regulatory Compliance
- **Audit Trail**: Complete history of document uploads and agreements
- **Document Availability**: Safety documents accessible for regulatory inspections
- **Version Control**: Document replacement maintains compliance with latest requirements

## 🔧 Implementation Notes

### File Processing
- **Multer Integration**: Secure file upload handling with validation
- **S3 Configuration**: Private bucket storage with user-specific prefixes
- **Thumbnail Generation**: Optional thumbnail creation for document preview

### Performance Considerations
- **Single Transaction**: Entire operation wrapped in database transaction for consistency
- **Parallel Processing**: File upload and database operations optimized for performance
- **Error Recovery**: Comprehensive error handling with transaction rollback

### Validation Strategy
- **Multi-Layer Validation**: File validation, agreement JSON validation, and business rule validation
- **Class-Validator Integration**: Structured validation with detailed error messages
- **Type Safety**: TypeScript integration ensures type safety throughout the process

## 📋 Usage Examples

### Basic Document Upload
```bash
curl -X POST \
  'https://api.example.com/v1/tong-place-permission-profiles/tong-place-file/123e4567-e89b-12d3-a456-426614174000' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: multipart/form-data' \
  -F 'name=개인정보 수집 동의서' \
  -F 'type=CONSENT_TO_PERSONAL_INFORMATION' \
  -F 'userUUID=550e8400-e29b-41d4-a716-446655440000' \
  -F 'url=@consent-form.pdf' \
  -F 'thumbnail_url=@consent-form-thumb.jpg' \
  -F 'agreementJson={"personalInformationConsent":true,"signatureDate":"2024-01-15T09:30:00.000Z","workerSignature":"김철수"}'
```

### JavaScript Implementation
```javascript
const uploadSafetyDocument = async (
  tongPlacePermissionProfileUUID,
  documentData,
  agreementData
) => {
  const formData = new FormData();
  
  // Document information
  formData.append('name', documentData.name);
  formData.append('type', documentData.type);
  formData.append('userUUID', documentData.userUUID);
  formData.append('url', documentData.file);
  
  if (documentData.thumbnail) {
    formData.append('thumbnail_url', documentData.thumbnail);
  }
  
  // Agreement JSON
  formData.append('agreementJson', JSON.stringify(agreementData));

  const response = await fetch(
    `/v1/tong-place-permission-profiles/tong-place-file/${tongPlacePermissionProfileUUID}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
        // Don't set Content-Type - let browser set it with boundary
      },
      body: formData
    }
  );

  if (response.ok) {
    return await response.json();
  }
  
  throw new Error('Failed to upload safety document');
};

// Usage example
const documentUpload = await uploadSafetyDocument(
  '123e4567-e89b-12d3-a456-426614174000',
  {
    name: '개인정보 수집 동의서',
    type: 'CONSENT_TO_PERSONAL_INFORMATION',
    userUUID: '550e8400-e29b-41d4-a716-446655440000',
    file: selectedFile,
    thumbnail: thumbnailFile
  },
  {
    personalInformationConsent: true,
    safetyTrainingConfirmation: true,
    healthDeclarationComplete: true,
    emergencyContactProvided: true,
    signatureDate: new Date().toISOString(),
    workerSignature: '김철수',
    witnessSignature: '현장관리자'
  }
);
```

### Complete Safety Document Workflow
```javascript
class SafetyDocumentManager {
  constructor(apiClient, tongPlacePermissionProfileUUID) {
    this.apiClient = apiClient;
    this.profileUUID = tongPlacePermissionProfileUUID;
  }

  async uploadPersonalInfoConsent(file, agreementData) {
    return await this.uploadDocument({
      name: '개인정보 수집 이용 동의서',
      type: 'CONSENT_TO_PERSONAL_INFORMATION',
      file: file
    }, agreementData);
  }

  async uploadSafetyPledge(file, agreementData) {
    return await this.uploadDocument({
      name: '안전관리 서약서', 
      type: 'SAFETY_MANAGEMENT_PLEDGE',
      file: file
    }, agreementData);
  }

  async uploadHealthQuestionnaire(file, agreementData) {
    return await this.uploadDocument({
      name: '건강문진표',
      type: 'HEALTH_QUESTIONNAIRE', 
      file: file
    }, agreementData);
  }

  async uploadTrainingConfirmation(file, agreementData) {
    return await this.uploadDocument({
      name: '교육 이수 및 보호구 수령 확인서',
      type: 'TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION',
      file: file
    }, agreementData);
  }

  async uploadDocument(documentData, agreementData) {
    const formData = new FormData();
    formData.append('name', documentData.name);
    formData.append('type', documentData.type);
    formData.append('userUUID', this.userUUID);
    formData.append('url', documentData.file);
    formData.append('agreementJson', JSON.stringify(agreementData));

    return await this.apiClient.post(
      `/v1/tong-place-permission-profiles/tong-place-file/${this.profileUUID}`,
      formData
    );
  }
}
```

## 📈 Monitoring & Analytics

### Document Upload Metrics
- **Upload Success Rate**: Track successful document uploads by type
- **Agreement Validation Errors**: Monitor common agreement validation failures
- **File Processing Time**: Measure time from upload to completion

### Compliance Tracking
- **Document Completion Rates**: Track percentage of workers with complete documentation
- **Document Type Distribution**: Monitor which document types are uploaded most frequently
- **Replacement Frequency**: Track how often workers update their safety documents

### Security Monitoring
- **Failed Upload Attempts**: Monitor failed document uploads and reasons
- **Emergency State Violations**: Track attempts to upload during emergency situations
- **Agreement Tampering**: Monitor for invalid or suspicious agreement JSON data

---

**Related Endpoints:**
- `GET /v1/tong-place-permission-profiles/agreement-form` - Get agreement form templates
- `GET /v1/tong-place-permission-profiles/agreement/:fileUUID` - Get agreement details
- `GET /v1/tong-place-permission-profiles/search/workers-with-files` - Search workers with documents
- `GET /v1/tong-place-permission-profiles/get-user-permission-profile` - Get profile with files
- `POST /v1/profiles/basic-safety-and-health-training-certificate` - Upload basic safety certificate