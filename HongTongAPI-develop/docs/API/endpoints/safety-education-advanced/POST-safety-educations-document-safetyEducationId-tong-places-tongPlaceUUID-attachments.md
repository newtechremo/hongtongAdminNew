# POST /safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/attachments

## Business Context
This API endpoint manages critical file attachment uploads for safety education documents in Korean construction sites. It supports regulatory compliance with KOSHA (Korea Occupational Safety and Health Agency) and MOEL (Ministry of Employment and Labor) requirements by enabling contractors to attach supporting documentation to safety education records.

**Critical Use Cases:**
- Attach safety education completion certificates 
- Upload regulatory compliance documentation
- Store safety training materials and evidence
- Maintain audit trails for safety education compliance
- Support multi-contractor safety education workflows across 625,000+ construction workers

## Technical Implementation

**HTTP Method:** POST  
**Endpoint:** `/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/attachments`  
**Content-Type:** `multipart/form-data`

### Security Framework
- **Authentication Guards:** 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication validation
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based access control
- **Access Control:** OWNER, CO_OWNER, MANAGER roles with hierarchy strength validation
- **Emergency Integration:** Blocked during active emergency situations
- **File Security:** S3 private bucket storage with contractor-specific permissions

### Request Parameters

#### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `safetyEducationId` | string (MongoDB ObjectId) | ✅ | Unique identifier of the safety education document |
| `tongPlaceUUID` | string (UUID v4) | ✅ | Construction site unique identifier |

#### Request Body (Form Data)
| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ | Valid UUID format | Contractor organization identifier |
| `attachments` | File[] | ❌ | Max 20 files per request | Safety education supporting documents |

**File Upload Constraints:**
- **File Limit:** Maximum 20 attachments per request (configurable via `ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT`)
- **Storage:** AWS S3 private bucket with contractor-specific access permissions
- **File Types:** No extension restrictions (supports all document types)
- **Processing:** Original filename preservation with S3 private file upload

### Business Logic Implementation

#### Pre-Processing Validation
1. **Safety Education Verification:** Validates safetyEducationId exists and is accessible
2. **Construction Site Authorization:** Verifies tongPlaceUUID permissions for requesting user
3. **Contractor Validation:** Confirms contractorUUID authorization and organizational hierarchy
4. **File Upload Validation:** Ensures attachments array is provided and non-empty

#### File Processing Workflow
```javascript
// Multi-file upload processing with S3 integration
const attachments = await Promise.all(
  files.attachments.map((attachment) =>
    multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile({
      bucket: S3BUCKET_PRIVATE,
      file: attachment,
      prefix: CONTRACTOR_PREFIX,
      resourceUUID: contractorUUID,
    })
  )
);
```

#### Database Transaction Management
- **Transaction Scope:** MySQL + MongoDB coordinated operations
- **Atomicity:** All file uploads and database updates within single transaction
- **Rollback Strategy:** S3 cleanup on transaction failure
- **Performance:** Parallel file upload processing with transaction coordination

### Response Schema

#### Success Response (200 OK)
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174001",
  "educationDate": "2024-01-15T09:00:00.000Z",
  "safetyEducationMetaData": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174002",
      "title": "작업안전교육",
      "category": "GENERAL_SAFETY"
    }
  ],
  "attachments": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174003",
      "originalName": "safety_certificate.pdf",
      "fileURL": "https://s3.amazonaws.com/private-bucket/contractor-prefix/...",
      "fileSize": 2048576,
      "mimeType": "application/pdf",
      "uploadedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "notes": [],
  "safetyEducationImages": []
}
```

#### Error Responses

**400 Bad Request - Missing Attachments**
```json
{
  "statusCode": 400,
  "message": "요청이 올바르지 않습니다. must be provided safety education attachments",
  "error": "Bad Request"
}
```

**401 Unauthorized - Authentication Failed**
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 요청입니다.",
  "error": "Unauthorized"
}
```

**403 Forbidden - Role/Permission Denied**
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다.",
  "error": "Forbidden"
}
```

**404 Not Found - Safety Education Not Found**
```json
{
  "statusCode": 404,
  "message": "안전교육 문서를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

## Data Flow Architecture

### Multi-Database Operations
1. **MySQL Operations:**
   - User authentication and role verification
   - Construction site and contractor validation
   - Organizational hierarchy verification

2. **MongoDB Operations:**
   - Safety education document retrieval
   - Attachment metadata storage
   - Document state updates

3. **AWS S3 Operations:**
   - Private file upload with encryption
   - Contractor-specific resource organization
   - Original filename preservation

### Performance Optimizations
- **Parallel File Processing:** Concurrent S3 uploads for multiple attachments
- **Connection Pooling:** Optimized database connections
- **Transaction Coordination:** MySQL-MongoDB consistency management
- **File Validation:** Pre-upload validation to prevent unnecessary S3 operations

## Regulatory Compliance Features

### KOSHA Compliance Integration
- **Document Traceability:** Full audit trail for safety education attachments
- **Regulatory Reporting:** Structured data for KOSHA inspection requirements
- **Evidence Management:** Secure storage of compliance documentation

### MOEL Integration
- **Worker Safety Records:** Individual safety education tracking
- **Organizational Compliance:** Construction site-level safety documentation
- **Inspection Support:** Ready access to safety education evidence

## Integration Points

### Emergency Protocol Integration
- **Emergency State Blocking:** Prevents non-critical operations during emergency situations
- **Priority Access Control:** Emergency responders bypass standard attachment workflows
- **System Health Dependencies:** Coordinated with overall platform emergency management

### Construction Site Management
- **Multi-Contractor Coordination:** Supports complex organizational hierarchies
- **Site-Specific Compliance:** Construction site-specific safety education requirements
- **Workflow Integration:** Connects with approval and confirmation workflows

## Example Usage

### cURL Example
```bash
curl -X POST \
  'https://api.hongtong.kr/safety-educations/document/507f1f77bcf86cd799439011/tong-places/123e4567-e89b-12d3-a456-426614174000/attachments' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: multipart/form-data' \
  -F 'contractorUUID=123e4567-e89b-12d3-a456-426614174001' \
  -F 'attachments=@safety_certificate.pdf' \
  -F 'attachments=@training_completion.pdf'
```

### JavaScript Example
```javascript
const formData = new FormData();
formData.append('contractorUUID', '123e4567-e89b-12d3-a456-426614174001');
formData.append('attachments', file1);
formData.append('attachments', file2);

const response = await fetch(`/safety-educations/document/${safetyEducationId}/tong-places/${tongPlaceUUID}/attachments`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});
```

## Business Impact
- **Regulatory Compliance:** Essential for KOSHA and MOEL safety education documentation requirements
- **Audit Trail Management:** Maintains comprehensive safety education evidence
- **Multi-Contractor Workflow:** Enables complex organizational safety education coordination
- **Emergency Integration:** Supports platform-wide emergency response protocols
- **Scale Management:** Handles 625,000+ construction worker safety education documentation needs