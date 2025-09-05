# Create Partner Company TBM Document

Creates a TBM (Toolbox Meeting) document for a partner company. TBM documents are used to record safety briefings, hazard identification, and safety measures discussed before construction activities.

## Endpoint Details

- **URL**: `/v1/documents/partner-companies/{partnerCompanyUUID}/tbm-assessments`
- **Method**: `POST`
- **Content Type**: `multipart/form-data` (supports file upload)
- **Controller**: `DocumentsPartnerCompaniesController.createPartnerCompanyTBMDocument`

## Authentication & Authorization

- **Authentication**: Bearer token required (`JWTUserGuard`)
- **Authorization**: Role-based access (`RoleGuard`)
- **Allowed Roles**:
  - **Contractor Level** (hierarchy strength: 0): `OWNER`, `CO_OWNER`, `MANAGER`
  - **Partner Company Level** (hierarchy strength: 1): `OWNER`, `CO_OWNER`, `MANAGER`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

## Request

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | string (UUID v4) | Yes | The UUID of the partner company for which the TBM document will be created |

### Request Body (Form Data)

```typescript
{
  // Required Fields
  "tongPlaceUUID": string,           // TongPlace (construction site) UUID
  "approveLineUUID": string,         // Approval workflow UUID
  "riskLevelMode": string,          // TBM risk level mode
  "workingDay": string,             // Working day (ISO 8601)
  
  // Optional Fields
  "contractorUUID": string,          // Contractor UUID (site owner)
  "riskAssessmentDocumentId": string, // Reference risk assessment document ID
  "taskDescription": string,         // TBM task description
  "riskFactor": string,             // Risk factors identified
  "safetyMeasure": string,          // Safety measures to be taken
  "timeZone": string,               // Client timezone (IANA format)
  "etcDescription": string,         // Additional safety information
  
  // Array Fields (JSON strings in form data)
  "constructionTypes": string,       // JSON string of construction work categories
  "notes": string,                  // JSON string of notes array
  "aChaAccidents": string,          // JSON string of near-miss accidents array
  
  // File Field
  "tbm_images": File[]              // TBM images (max 10 files)
}
```

#### Form Data Schema

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `tongPlaceUUID` | string | Yes | Must be valid UUID v4 | The construction site where TBM is conducted |
| `contractorUUID` | string | No | Must be valid UUID v4 | The contractor UUID (site owner) |
| `approveLineUUID` | string | Yes | Must be valid UUID v4 | The approval workflow for this document |
| `riskAssessmentDocumentId` | string | No | Must be valid MongoDB ObjectId | Reference to risk assessment document |
| `riskLevelMode` | string | Yes | Must be valid TBMRiskLevelMode enum | TBM risk assessment mode |
| `workingDay` | string | Yes | Must be valid ISO 8601 date | Date of TBM meeting |
| `taskDescription` | string | No | Max length limit | Description of tasks to be performed |
| `riskFactor` | string | No | Max length limit | Risk factors identified in TBM |
| `safetyMeasure` | string | No | Max length limit | Safety measures discussed |
| `timeZone` | string | No | Must be valid IANA timezone | Client's timezone |
| `etcDescription` | string | No | Max length limit | Additional safety education content |
| `constructionTypes` | string | No | Valid JSON array | Construction work categories (JSON string) |
| `notes` | string | No | Valid JSON array | TBM notes (JSON string) |
| `aChaAccidents` | string | No | Valid JSON array | Near-miss accidents (JSON string) |
| `tbm_images` | File[] | No | Max 10 files | TBM meeting images |

#### Notes Array Structure (JSON)

```typescript
[
  {
    "text": string    // Note content
  }
]
```

#### Near-Miss Accidents Array Structure (JSON)

```typescript
[
  {
    "text": string    // Accident description
  }
]
```

### Request Example (Form Data)

```javascript
const formData = new FormData();
formData.append('tongPlaceUUID', '123e4567-e89b-12d3-a456-426614174000');
formData.append('contractorUUID', '456e4567-e89b-12d3-a456-426614174001');
formData.append('approveLineUUID', '789e4567-e89b-12d3-a456-426614174002');
formData.append('riskLevelMode', '1');
formData.append('workingDay', '2024-02-05T09:00:00.000Z');
formData.append('taskDescription', '고소작업 안전 TBM');
formData.append('riskFactor', '추락 위험, 장비 충돌 위험');
formData.append('safetyMeasure', '안전벨트 착용, 헬멧 착용, 작업 구역 격리');
formData.append('etcDescription', '근로자 안전교육 실시 및 안전수칙 준수');

// JSON arrays as strings
formData.append('notes', JSON.stringify([
  { "text": "날씨가 좋아 작업 진행 예정" },
  { "text": "신입 작업자 2명 추가 안전교육 실시" }
]));

formData.append('aChaAccidents', JSON.stringify([
  { "text": "어제 인근 현장에서 안전벨트 미착용으로 인한 아차사고 발생" }
]));

// File upload
formData.append('tbm_images', imageFile1);
formData.append('tbm_images', imageFile2);
```

## Response

### Success Response (200 OK)

Returns the created TBM document with approval line information.

```typescript
{
  success: boolean,
  data: {
    tbmDocument: {
      _id: string,                    // MongoDB document ID
      authorName: string,             // Document author name
      jobTitle: string,               // Author job title
      tongPlace: TongPlaceDocument,   // Associated TongPlace
      contractor: ContractorDocument, // Associated contractor
      partnerCompany: PartnerCompanyDocument,  // Associated partner company
      approvalLine: ApprovalLine,     // Approval workflow
      documentType: string,           // Document type
      riskLevelMode: number,         // TBM risk level mode
      workingDay: Date,              // TBM meeting date
      taskDescription: string,        // Task description
      riskFactor: string,            // Risk factors
      safetyMeasure: string,         // Safety measures
      etcDescription: string,        // Additional content
      constructionTypes: Array<ConstructionTypeItem>,  // Work categories
      notes: Array<NoteItem>,        // TBM notes
      aChaAccidents: Array<AccidentItem>,  // Near-miss accidents
      tbmImages: Array<string>,       // S3 file URLs
      createdAt: Date,               // Document creation time
      updatedAt: Date,               // Last update time
      status: string                 // Document status
    },
    approvalLine: ApprovalLine       // Approval workflow details
  }
}
```

### Success Response Example

```json
{
  "success": true,
  "data": {
    "tbmDocument": {
      "_id": "657123456789abcdef012348",
      "authorName": "김안전",
      "jobTitle": "협력사 안전관리자",
      "tongPlace": {
        "uuid": "123e4567-e89b-12d3-a456-426614174000",
        "name": "서울 건설현장 A"
      },
      "contractor": {
        "uuid": "456e4567-e89b-12d3-a456-426614174001",
        "name": "대한건설"
      },
      "partnerCompany": {
        "uuid": "789e4567-e89b-12d3-a456-426614174003",
        "name": "협력건설"
      },
      "documentType": "TBM_DOCUMENT",
      "riskLevelMode": 1,
      "workingDay": "2024-02-05T00:00:00.000Z",
      "taskDescription": "고소작업 안전 TBM",
      "riskFactor": "추락 위험, 장비 충돌 위험",
      "safetyMeasure": "안전벨트 착용, 헬멧 착용, 작업 구역 격리",
      "etcDescription": "근로자 안전교육 실시 및 안전수칙 준수",
      "notes": [
        {
          "text": "날씨가 좋아 작업 진행 예정",
          "authorUUID": "user123"
        }
      ],
      "aChaAccidents": [
        {
          "text": "어제 인근 현장에서 안전벨트 미착용으로 인한 아차사고 발생",
          "authorUUID": "user123"
        }
      ],
      "tbmImages": [
        "https://s3.amazonaws.com/bucket/partner-companies/uuid/tbm/image1.jpg",
        "https://s3.amazonaws.com/bucket/partner-companies/uuid/tbm/image2.jpg"
      ],
      "status": "PENDING_APPROVAL",
      "createdAt": "2024-02-05T09:30:00.000Z",
      "updatedAt": "2024-02-05T09:30:00.000Z"
    },
    "approvalLine": {
      "uuid": "789e4567-e89b-12d3-a456-426614174002",
      "name": "TBM 승인 라인",
      "steps": []
    }
  }
}
```

### Error Responses

| Status Code | Response Type | Description |
|-------------|---------------|-------------|
| 400 | `BadRequestResponse` | Invalid request parameters, validation errors, or file upload issues |
| 401 | `UnAuthorizationResponse` | Invalid or missing authentication token |
| 403 | `ForbiddenRequestResponse` | Insufficient permissions for the operation |
| 408 | - | Request timeout during processing |
| 409 | `ConflictResponse` | Resource conflict or duplicate TBM for the same working day |
| 429 | `TooManyRequestResponse` | Too many requests - rate limiting exceeded |
| 500 | `InternalServerRequestResponse` | Internal server error |
| 503 | `ServiceUnavailableResponse` | Temporary service unavailability |

## Business Logic

1. **File Upload Processing**: Uploads TBM images to S3 with partner company prefix
2. **Permission Profile Integration**: Generates job title from user's permission profile
3. **User Attribution**: Associates notes and accidents with creating user
4. **Entity Validation**: Validates contractor, TongPlace, and approval line existence
5. **Document Creation**: Creates comprehensive TBM document in MongoDB
6. **FCM Notifications**: Notifies approval line participants

## Implementation Details

### Service Layer
- Uses `DocumentsService.createTBMDocument()`
- Uses `MulterService.uploadPrivateFile()` for image uploads
- Permission profile validation and job title generation

### File Upload
- **Maximum Files**: 10 TBM images
- **Storage**: AWS S3 private bucket
- **Prefix**: Partner company specific prefix
- **Validation**: File type and size validation

### Database Operations
- **S3**: Image file storage
- **MongoDB**: TBM document creation
- **MySQL**: Entity validation and approval line lookup

## Usage Examples

### JavaScript Form Data Example

```javascript
const formData = new FormData();
formData.append('tongPlaceUUID', '123e4567-e89b-12d3-a456-426614174000');
formData.append('approveLineUUID', '789e4567-e89b-12d3-a456-426614174002');
formData.append('riskLevelMode', '1');
formData.append('workingDay', '2024-02-05T09:00:00.000Z');
formData.append('taskDescription', 'Daily safety briefing');
formData.append('tbm_images', file1);
formData.append('tbm_images', file2);

const response = await fetch('/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/tbm-assessments', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
  },
  body: formData
});

const result = await response.json();
```

### cURL Example

```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/tbm-assessments" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000" \
  -F "approveLineUUID=789e4567-e89b-12d3-a456-426614174002" \
  -F "riskLevelMode=1" \
  -F "workingDay=2024-02-05T09:00:00.000Z" \
  -F "taskDescription=Daily safety briefing" \
  -F "tbm_images=@image1.jpg" \
  -F "tbm_images=@image2.jpg"
```

## Related Endpoints

- [Update TBM Document](./07-update-tbm-document.md)
- [Add TBM Images](./08-add-tbm-images.md)
- [Add TBM Notes](./09-add-tbm-notes.md)
- [Add TBM Accidents](./10-add-tbm-accidents.md)

## Notes

- TBM documents support comprehensive safety briefing documentation
- Images are uploaded to private S3 bucket with proper access controls
- Notes and accidents are automatically attributed to the creating user
- The document integrates with the approval workflow for formal review processes
- FCM notifications ensure timely review by approval line participants