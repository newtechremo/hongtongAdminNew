# PATCH /safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/all-properties

## Business Context
This API endpoint provides comprehensive safety education document management capabilities for Korean construction sites, enabling complete modification of all safety education properties in a single transaction. It serves as the cornerstone for regulatory compliance with KOSHA (Korea Occupational Safety and Health Agency) and MOEL (Ministry of Employment and Labor) by supporting complex safety education document lifecycle management.

**Critical Use Cases:**
- Complete safety education document updates with multi-component management
- Regulatory compliance document modification for KOSHA/MOEL reporting
- Multi-file upload coordination (images, attachments, metadata)
- Complex safety education workflow management across organizational hierarchies
- Comprehensive audit trail maintenance for 625,000+ construction worker safety education records

## Technical Implementation

**HTTP Method:** PATCH  
**Endpoint:** `/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/all-properties`  
**Content-Type:** `multipart/form-data`

### Security Framework
- **Authentication Guards:** 
  - `HealthStatusCheckGuard` - System health verification before document modification
  - `JWTUserGuard` - User authentication and token validation
  - `EmergencySirenGuard` - Emergency state verification and blocking
  - `RoleGuard` - Role-based access control with organizational hierarchy validation
- **Access Control:** OWNER, CO_OWNER, MANAGER roles with hierarchy strength = 1
- **Emergency Integration:** Blocked during active emergency situations for safety-critical operations
- **File Security:** S3 private bucket storage with contractor-specific permissions and encryption

### Request Parameters

#### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `safetyEducationId` | string (MongoDB ObjectId) | ✅ | Unique identifier of the safety education document |
| `tongPlaceUUID` | string (UUID v4) | ✅ | Construction site unique identifier |

#### Request Body (Form Data with File Upload)

##### Core Education Properties
| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `educationCategory` | enum | ✅ | SAFETY_EDUCATION_CATEGORY | Safety education type (GENERAL_SAFETY, SPECIAL_EDUCATION, etc.) |
| `educationDate` | string (ISO Date) | ✅ | Valid ISO date string | Education execution date |
| `educationTimes` | Array<EducationTime> | ✅ | Min 1 item | Education time periods with start/end times |
| `educationTarget` | string | ✅ | Max 255 characters | Target audience description |
| `educationInstructor` | string | ✅ | Max 255 characters | Education instructor/presenter information |
| `targetTypeOfWork` | string | ✅ | Max 255 characters | Target work type/construction category |
| `educationContent` | string | ✅ | Max 1000 characters | Detailed education content description |
| `educationalMethod` | enum | ✅ | SAFETY_EDUCATION_METHOD | Education delivery method |
| `placeOfEducation` | string | ✅ | Max 255 characters | Education venue/location |

##### Optional Enhancement Properties
| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `safetyEducationMetaData` | Array<MetaDataItem> | ❌ | Min 1, Max 50 items | Special education metadata (for special education category) |
| `safetyEducationMetaDataUUIDList` | Array<string> | ❌ | UUID v4 array | Predefined metadata references |
| `educationCategorySub` | string | ❌ | Text content | Sub-category education details |
| `userInputEducationCategory` | string | ❌ | Max 500 characters | Custom education category input |
| `notes` | Array<NoteItem> | ❌ | JSON string format | Education review notes and comments |
| `safetyEducationImages` | Array<string> | ❌ | Valid URLs | Existing education image URLs to retain |
| `attachments` | Array<AttachmentItem> | ❌ | Max 20 items | Existing attachments to retain |
| `timeZone` | enum | ❌ | TIME_ZONE (IANA format) | Client timezone for date processing |

##### File Upload Properties
| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `additionalSafetyEducationImages` | File[] | ❌ | Image files | New education images to add |
| `additionalAttachments` | File[] | ❌ | Any file type | New attachments to add |

### Complex Data Types

#### EducationTime Object
```typescript
{
  startedAt: string; // ISO date string
  endedAt: string;   // ISO date string
}
```

#### MetaDataItem Object
```typescript
{
  uuid: string;        // UUID v4
  sortingIndex: number;
  isSpecial: boolean;
  title: string;
  content: string;
  version: number;
}
```

#### NoteItem Object (JSON String Format)
```typescript
{
  authorUUID?: string; // Optional - auto-filled from token if not provided
  text: string;        // Max 1000 characters
}
```

#### AttachmentItem Object
```typescript
{
  uuid: string;
  originalName: string;
  fileURL: string;
  fileSize: number;
  mimeType: string;
}
```

### Business Logic Implementation

#### Pre-Processing Validation
1. **Document Existence:** Validates safetyEducationId exists and is accessible
2. **Authorization Verification:** Confirms user has appropriate permissions for tongPlaceUUID
3. **Timezone Processing:** Handles education date transformation to construction site timezone
4. **File Upload Validation:** Validates new files and existing file references

#### Complex Update Workflow
```javascript
// Author assignment for notes
if (paramsDto.notes) {
  paramsDto.notes = paramsDto.notes.map((item) => {
    if (item.authorUUID) return item;
    item.authorUUID = requester.uuid; // Auto-assign from JWT token
    return item;
  });
}

// Timezone-aware date processing
paramsDto.educationDate = dateTransformToTongPlaceTimeZoneStartOf(
  tongPlace,
  isDateString(body.educationDate) ? new Date(body.educationDate) : body.educationDate,
  body.timeZone ? body.timeZone : tongPlace.timeZoneLocale,
);

// Metadata processing for special education
if (body.safetyEducationMetaDataUUIDList) {
  const safetyEducationMetaData = 
    this.safetyEducationsService.getSafetyEducationMetaDataListWithUUIDList(
      body.safetyEducationMetaDataUUIDList
    );
  paramsDto.safetyEducationMetaData = safetyEducationMetaData;
}
```

#### Multi-File Processing
1. **Image Upload:** S3 private bucket upload with contractor-specific prefixes
2. **Attachment Upload:** Extension-unlimited file upload with original filename preservation
3. **File Coordination:** Parallel upload processing with transaction coordination
4. **Storage Management:** Existing file retention with new file integration

### Response Schema

#### Success Response (200 OK)
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174001",
  "educationCategory": "GENERAL_SAFETY",
  "educationDate": "2024-01-15T00:00:00.000Z",
  "educationTimes": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "startedAt": "2024-01-15T09:00:00.000Z",
      "endedAt": "2024-01-15T11:00:00.000Z"
    }
  ],
  "educationTarget": "현장 전체 근로자",
  "educationInstructor": "김안전 안전관리자",
  "targetTypeOfWork": "일반건축공사",
  "educationContent": "건설현장 안전수칙 및 개인보호구 착용법 교육",
  "educationalMethod": "FACE_TO_FACE",
  "placeOfEducation": "현장 안전교육장",
  "safetyEducationMetaData": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "uuid": "123e4567-e89b-12d3-a456-426614174004",
      "title": "개인보호구 착용법",
      "content": "헬멧, 안전화, 안전벨트 착용 방법",
      "isSpecial": false,
      "sortingIndex": 1,
      "version": 1
    }
  ],
  "notes": [
    {
      "_id": "507f1f77bcf86cd799439015",
      "authorUUID": "123e4567-e89b-12d3-a456-426614174003",
      "authorName": "김안전",
      "text": "전체 교육 내용 업데이트 완료. 최신 안전 기준 반영됨.",
      "createdAt": "2024-01-15T12:00:00.000Z"
    }
  ],
  "safetyEducationImages": [
    "https://s3.amazonaws.com/private-bucket/contractor-prefix/education-image-1.jpg",
    "https://s3.amazonaws.com/private-bucket/contractor-prefix/education-image-2.jpg"
  ],
  "attachments": [
    {
      "_id": "507f1f77bcf86cd799439016",
      "uuid": "123e4567-e89b-12d3-a456-426614174005",
      "originalName": "safety_guidelines_2024.pdf",
      "fileURL": "https://s3.amazonaws.com/private-bucket/contractor-prefix/safety_guidelines_2024.pdf",
      "fileSize": 2048576,
      "mimeType": "application/pdf",
      "uploadedAt": "2024-01-15T12:00:00.000Z"
    }
  ],
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T12:00:00.000Z"
}
```

#### Error Responses

**400 Bad Request - Invalid Data Structure**
```json
{
  "statusCode": 400,
  "message": "요청이 올바르지 않습니다. notes must be a json string",
  "error": "Bad Request"
}
```

**422 Unprocessable Entity - Validation Failure**
```json
{
  "statusCode": 422,
  "message": [
    "educationTimes must contain at least 1 elements",
    "educationContent must be shorter than or equal to 1000 characters"
  ],
  "error": "Unprocessable Entity"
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
  "message": "권한이 없습니다. OWNER, CO_OWNER, MANAGER 역할이 필요합니다.",
  "error": "Forbidden"
}
```

## Data Flow Architecture

### Multi-Database Coordination
1. **MySQL Operations:**
   - User authentication and role verification
   - Construction site and contractor validation
   - Organizational hierarchy confirmation

2. **MongoDB Operations:**
   - Safety education document retrieval and comprehensive update
   - Metadata processing and validation
   - Note management with author attribution
   - Complex nested document structure management

3. **AWS S3 Operations:**
   - Multi-file upload coordination (images + attachments)
   - Private bucket management with contractor-specific organization
   - File retention management with existing file preservation

### Advanced Processing Features
- **Timezone-Aware Date Processing:** Construction site-specific timezone handling
- **Metadata Resolution:** UUID-based metadata lookup and integration
- **Author Auto-Assignment:** JWT token-based automatic note author assignment
- **File Coordination:** Parallel upload processing with transaction management
- **Validation Pipeline:** Multi-stage validation for complex data structures

## Regulatory Compliance Features

### KOSHA Compliance Integration
- **Comprehensive Documentation:** Complete safety education record management
- **Multi-Component Updates:** Simultaneous update of all education components
- **Audit Trail Management:** Full modification history with author tracking
- **Evidence Integration:** File and image evidence coordination with education records

### MOEL Integration
- **Worker Safety Records:** Individual and organizational safety education management
- **Regulatory Reporting:** Structured data format for MOEL compliance reporting
- **Inspection Support:** Complete safety education documentation for regulatory review
- **Compliance Verification:** Multi-component verification for safety education standards

## Integration Points

### Emergency Protocol Integration
- **Emergency State Blocking:** Comprehensive blocking during emergency situations
- **System Health Dependencies:** Coordinated emergency state management
- **Priority Operations:** Emergency responders bypass standard update workflows

### Construction Site Management
- **Multi-Organizational Support:** Complex contractor and partner company hierarchies
- **Site-Specific Processing:** Construction site-specific timezone and configuration management
- **Workflow Integration:** Integration with approval, confirmation, and document workflows

### File Management Integration
- **S3 Bucket Management:** Private storage with organizational access control
- **File Lifecycle Management:** Existing file preservation with new file integration
- **Storage Optimization:** Efficient file organization and access management

## Example Usage

### cURL Example (Complex Multi-Part Request)
```bash
curl -X PATCH \
  'https://api.hongtong.kr/safety-educations/document/507f1f77bcf86cd799439011/tong-places/123e4567-e89b-12d3-a456-426614174000/all-properties' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: multipart/form-data' \
  -F 'educationCategory=GENERAL_SAFETY' \
  -F 'educationDate=2024-01-15T09:00:00.000Z' \
  -F 'educationTimes=[{"startedAt":"2024-01-15T09:00:00.000Z","endedAt":"2024-01-15T11:00:00.000Z"}]' \
  -F 'educationTarget=현장 전체 근로자' \
  -F 'educationInstructor=김안전 안전관리자' \
  -F 'targetTypeOfWork=일반건축공사' \
  -F 'educationContent=건설현장 안전수칙 및 개인보호구 착용법 교육' \
  -F 'educationalMethod=FACE_TO_FACE' \
  -F 'placeOfEducation=현장 안전교육장' \
  -F 'notes=[{"text":"전체 교육 내용 업데이트 완료. 최신 안전 기준 반영됨."}]' \
  -F 'additionalSafetyEducationImages=@new_education_image.jpg' \
  -F 'additionalAttachments=@updated_safety_manual.pdf'
```

### JavaScript Example (FormData Management)
```javascript
const formData = new FormData();

// Core education properties
formData.append('educationCategory', 'GENERAL_SAFETY');
formData.append('educationDate', '2024-01-15T09:00:00.000Z');
formData.append('educationTimes', JSON.stringify([
  {
    startedAt: '2024-01-15T09:00:00.000Z',
    endedAt: '2024-01-15T11:00:00.000Z'
  }
]));
formData.append('educationTarget', '현장 전체 근로자');
formData.append('educationInstructor', '김안전 안전관리자');
formData.append('targetTypeOfWork', '일반건축공사');
formData.append('educationContent', '건설현장 안전수칙 및 개인보호구 착용법 교육');
formData.append('educationalMethod', 'FACE_TO_FACE');
formData.append('placeOfEducation', '현장 안전교육장');

// Notes (JSON string format required)
formData.append('notes', JSON.stringify([
  { text: '전체 교육 내용 업데이트 완료. 최신 안전 기준 반영됨.' }
]));

// File uploads
if (newEducationImages.length > 0) {
  newEducationImages.forEach(image => {
    formData.append('additionalSafetyEducationImages', image);
  });
}

if (newAttachments.length > 0) {
  newAttachments.forEach(attachment => {
    formData.append('additionalAttachments', attachment);
  });
}

const response = await fetch(
  `/safety-educations/document/${safetyEducationId}/tong-places/${tongPlaceUUID}/all-properties`,
  {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  }
);

const updatedSafetyEducation = await response.json();
```

### TypeScript Example (Type-Safe Implementation)
```typescript
interface SafetyEducationUpdateRequest {
  educationCategory: 'GENERAL_SAFETY' | 'SPECIAL_EDUCATION' | 'NEW_WORKER_EDUCATION';
  educationDate: string;
  educationTimes: Array<{
    startedAt: string;
    endedAt: string;
  }>;
  educationTarget: string;
  educationInstructor: string;
  targetTypeOfWork: string;
  educationContent: string;
  educationalMethod: 'FACE_TO_FACE' | 'ONLINE' | 'HYBRID';
  placeOfEducation: string;
  notes?: Array<{
    text: string;
    authorUUID?: string;
  }>;
  safetyEducationImages?: string[];
  additionalSafetyEducationImages?: File[];
  additionalAttachments?: File[];
  timeZone?: string;
}

const updateSafetyEducationAllProperties = async (
  safetyEducationId: string,
  tongPlaceUUID: string,
  updateData: SafetyEducationUpdateRequest
) => {
  const formData = new FormData();
  
  // Add all form fields
  Object.entries(updateData).forEach(([key, value]) => {
    if (key === 'additionalSafetyEducationImages' || key === 'additionalAttachments') {
      if (Array.isArray(value)) {
        value.forEach(file => formData.append(key, file));
      }
    } else if (typeof value === 'object') {
      formData.append(key, JSON.stringify(value));
    } else if (value !== undefined) {
      formData.append(key, value.toString());
    }
  });

  const response = await fetch(
    `/safety-educations/document/${safetyEducationId}/tong-places/${tongPlaceUUID}/all-properties`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    }
  );

  if (!response.ok) {
    throw new Error(`Safety education update failed: ${response.statusText}`);
  }

  return response.json();
};
```

## Business Impact
- **Regulatory Excellence:** Comprehensive KOSHA and MOEL compliance document management
- **Operational Efficiency:** Single-transaction updates for complex safety education workflows
- **Multi-Component Coordination:** Unified management of education content, files, metadata, and audit trails
- **Emergency Integration:** Safety-critical operation coordination with platform-wide emergency protocols
- **Scale Management:** Handles comprehensive safety education management for 625,000+ construction workers
- **Quality Assurance:** Complete safety education lifecycle management with audit trail excellence
- **Workflow Optimization:** Reduces multiple API calls to single comprehensive update operation