# Create Partner Company Risk Assessment Meeting Record Document

Creates a risk assessment meeting record document for a partner company. This document records formal meetings held to discuss and evaluate risk assessments, safety measures, and compliance issues.

## Endpoint Details

- **URL**: `/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessment-meeting-record-documents`
- **Method**: `POST`
- **Content Type**: `multipart/form-data` (supports file upload)
- **Controller**: `DocumentsPartnerCompaniesController.createPartnerCompanyRiskAssessmentMeetingRecordDocument`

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
| `partnerCompanyUUID` | string (UUID v4) | Yes | The UUID of the partner company for which the meeting record will be created |

### Request Body (Form Data)

```typescript
{
  // Required Fields
  "tongPlaceUUID": string,           // TongPlace UUID
  "approveLineUUID": string,         // Approval workflow UUID
  "meetingPlaceName": string,        // Meeting location name
  "description": string,             // Meeting content/description
  "meetingDay": string,              // Meeting date (ISO 8601)
  
  // Optional Fields
  "timeZone": string,               // Client timezone (IANA format)
  "notes": string,                  // JSON array of meeting notes
  
  // File Upload Fields
  "files": File[],                  // Meeting record files (max limit applies)
  "attachments": File[]             // General attachments (max 5 files, 20MB total)
}
```

#### Form Data Schema

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `tongPlaceUUID` | string | Yes | Valid UUID v4 | The construction site where meeting was held |
| `approveLineUUID` | string | Yes | Valid UUID v4 | The approval workflow for this document |
| `meetingPlaceName` | string | Yes | Max length limit | Name or description of meeting location |
| `description` | string | Yes | Max length limit | Detailed content of the meeting |
| `meetingDay` | string | Yes | ISO 8601 date | Date when the meeting was held |
| `timeZone` | string | No | IANA timezone | Client's timezone (defaults to TongPlace timezone) |
| `notes` | string | No | Valid JSON array | Additional meeting notes (JSON string) |
| `files` | File[] | No | File count and size limits | Meeting record files |
| `attachments` | File[] | No | Max 5 files, 20MB total | General purpose attachments |

#### Notes Array Structure (JSON)

```typescript
[
  {
    "text": string,              // Note content
    "author": string,           // Note author (optional, auto-filled)
    "timestamp": string         // Note timestamp (optional, auto-filled)
  }
]
```

### Request Example (Form Data)

```javascript
const formData = new FormData();

// Required fields
formData.append('tongPlaceUUID', '123e4567-e89b-12d3-a456-426614174000');
formData.append('approveLineUUID', '789e4567-e89b-12d3-a456-426614174002');
formData.append('meetingPlaceName', '현장 사무소 회의실 A');
formData.append('description', '2월 첫째 주 위험성 평가 결과 검토 및 개선사항 논의');
formData.append('meetingDay', '2024-02-05T14:00:00.000Z');
formData.append('timeZone', 'Asia/Seoul');

// Optional notes
formData.append('notes', JSON.stringify([
  {
    "text": "고소작업 안전장비 점검 주기를 주 1회에서 3일 1회로 변경 결정"
  },
  {
    "text": "신입 작업자 대상 추가 안전교육 실시 계획 수립"
  },
  {
    "text": "다음 회의 일정: 2024년 2월 12일 오후 2시"
  }
]));

// File uploads
formData.append('files', meetingMinutesFile);
formData.append('files', safetyChecklistFile);
formData.append('attachments', additionalDocumentFile);
```

## Response

### Success Response (200 OK)

Returns the created risk assessment meeting record document.

```typescript
{
  success: boolean,
  data: {
    meetingRecordDocument: {
      _id: string,                    // MongoDB document ID
      authorName: string,             // Document author name
      jobTitle: string,               // Author job title
      tongPlace: TongPlaceDocument,   // Associated TongPlace
      partnerCompany: PartnerCompanyDocument, // Associated partner company
      approvalLine: ApprovalLine,     // Approval workflow
      documentType: string,           // Document type
      meetingPlaceName: string,       // Meeting location name
      description: string,            // Meeting content
      meetingDay: Date,              // Meeting date
      timeZone: string,              // Meeting timezone
      notes: Array<NoteItem>,        // Meeting notes
      files: Array<FileInfo>,        // Meeting record files
      attachments: Array<FileInfo>,  // General attachments
      createdAt: Date,               // Document creation time
      updatedAt: Date,               // Last update time
      status: string                 // Document status
    }
  }
}
```

### Success Response Example

```json
{
  "success": true,
  "data": {
    "meetingRecordDocument": {
      "_id": "657123456789abcdef01234a",
      "authorName": "박회의",
      "jobTitle": "협력사 안전담당자",
      "tongPlace": {
        "uuid": "123e4567-e89b-12d3-a456-426614174000",
        "name": "서울 건설현장 A"
      },
      "partnerCompany": {
        "uuid": "789e4567-e89b-12d3-a456-426614174003",
        "name": "협력건설"
      },
      "documentType": "RISK_ASSESSMENT_MEETING_RECORD",
      "meetingPlaceName": "현장 사무소 회의실 A",
      "description": "2월 첫째 주 위험성 평가 결과 검토 및 개선사항 논의",
      "meetingDay": "2024-02-05T14:00:00.000Z",
      "timeZone": "Asia/Seoul",
      "notes": [
        {
          "text": "고소작업 안전장비 점검 주기를 주 1회에서 3일 1회로 변경 결정",
          "authorUUID": "user123",
          "createdAt": "2024-02-05T14:30:00.000Z"
        }
      ],
      "files": [
        {
          "url": "https://s3.amazonaws.com/bucket/partner-companies/uuid/meeting-minutes.pdf",
          "name": "회의록.pdf",
          "size": 1024000,
          "mimeType": "application/pdf"
        }
      ],
      "attachments": [
        {
          "url": "https://s3.amazonaws.com/bucket/partner-companies/uuid/safety-checklist.xlsx",
          "name": "안전점검표.xlsx",
          "size": 512000,
          "mimeType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        }
      ],
      "status": "PENDING_APPROVAL",
      "createdAt": "2024-02-05T14:30:00.000Z",
      "updatedAt": "2024-02-05T14:30:00.000Z"
    }
  }
}
```

### Error Responses

| Status Code | Response Type | Description |
|-------------|---------------|-------------|
| 400 | `BadRequestResponse` | Invalid parameters, file validation errors, or JSON parsing errors |
| 401 | `UnAuthorizationResponse` | Invalid or missing authentication token |
| 403 | `ForbiddenRequestResponse` | Insufficient permissions |
| 408 | - | Request timeout during file processing |
| 409 | `ConflictResponse` | Conflicting meeting record for the same date/location |
| 429 | `TooManyRequestResponse` | Rate limiting exceeded |
| 500 | `InternalServerRequestResponse` | Internal server error |
| 503 | `ServiceUnavailableResponse` | Temporary service unavailability |

## Business Logic

1. **File Validation**: Validates file counts and sizes for both meeting files and attachments
2. **Multi-File Upload**: Handles two categories of file uploads with different processing rules
3. **Permission Integration**: Generates job title from user's permission profile
4. **Entity Validation**: Validates TongPlace, approval line, and partner company existence
5. **Timezone Processing**: Handles meeting date timezone conversions
6. **Document Assembly**: Creates comprehensive meeting record with all components
7. **FCM Notifications**: Notifies approval line participants

## Implementation Details

### File Upload Categories

| Category | Max Files | Max Size | Storage | Description |
|----------|-----------|----------|---------|-------------|
| Meeting Files | Per constant limit | Standard limits | S3 Private | Official meeting documentation |
| Attachments | 5 files | 20MB total | S3 Private | Supporting documents and materials |

### Service Layer
- Uses `DocumentsService.createRiskAssessmentMeetingRecordDocument()`
- Multi-category file upload with validation
- Permission profile integration for job title generation
- Timezone-aware date processing

### Database Operations
- **S3**: Organized file storage with partner company prefixes
- **MongoDB**: Comprehensive meeting record document creation
- **MySQL**: Entity validation and approval line management

### Key Features
- **Dual File Categories**: Separate handling for meeting files and general attachments
- **Permission Integration**: Automatic job title generation from user permissions
- **Timezone Support**: Proper handling of meeting date timezones
- **Note Attribution**: Automatic user attribution for meeting notes

## Usage Examples

### JavaScript Form Data Example

```javascript
const formData = new FormData();
formData.append('tongPlaceUUID', '123e4567-e89b-12d3-a456-426614174000');
formData.append('approveLineUUID', '789e4567-e89b-12d3-a456-426614174002');
formData.append('meetingPlaceName', '현장 사무소 회의실');
formData.append('description', '위험성 평가 검토 회의');
formData.append('meetingDay', '2024-02-05T14:00:00.000Z');
formData.append('notes', JSON.stringify(notesArray));
formData.append('files', meetingFile);
formData.append('attachments', attachmentFile);

const response = await fetch('/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/risk-assessment-meeting-record-documents', {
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
  "https://api.hongtong.com/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/risk-assessment-meeting-record-documents" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000" \
  -F "approveLineUUID=789e4567-e89b-12d3-a456-426614174002" \
  -F "meetingPlaceName=현장 사무소 회의실" \
  -F "description=위험성 평가 검토 회의" \
  -F "meetingDay=2024-02-05T14:00:00.000Z" \
  -F "files=@meeting-minutes.pdf" \
  -F "attachments=@safety-checklist.xlsx"
```

## Related Endpoints

- [Update Meeting Record](./update-meeting-record.md)
- [Add Meeting Record Attachments](./add-meeting-attachments.md)
- [Create Risk Assessment](./03-create-first-risk-assessment.md)
- [Search Meeting Records](./search-meeting-records.md)

## Notes

- Meeting records provide formal documentation of safety discussions and decisions
- Dual file categories support both official meeting documentation and supporting materials
- Timezone support ensures accurate meeting scheduling across different locations
- Integration with approval workflows ensures proper review and authorization of meeting outcomes
- FCM notifications keep stakeholders informed of new meeting records requiring review