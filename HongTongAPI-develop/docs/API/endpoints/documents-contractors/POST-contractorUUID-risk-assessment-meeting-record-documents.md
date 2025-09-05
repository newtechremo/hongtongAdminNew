# Create Contractor Risk Assessment Meeting Record Document

**Endpoint:** `POST /v1/documents/contractors/:contractorUUID/risk-assessment-meeting-record-documents`

**Description:** Creates a risk assessment meeting record document for a contractor. This document captures the proceedings, decisions, and outcomes of formal risk assessment meetings conducted for construction safety planning.

---

## Authentication & Authorization

- **Authentication:** JWT Bearer Token required
- **Authorization Roles:** 
  - OWNER (Contractor Owner)
  - CO_OWNER (Contractor Co-Owner)  
  - MANAGER (Contractor Manager)
- **Guards:** HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard

---

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ | UUID of the contractor for whom the meeting record document is being created |

### Request Body (Multipart Form Data)
| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ | UUID of the construction site/workplace | - |
| `partnerCompanyUUID` | string (UUID v4) | ❌ | UUID of partner company (only set when creating document for partner company) | - |
| `approveLineUUID` | string (UUID v4) | ✅ | UUID of the approval line for document approval workflow | - |
| `meetingPlaceName` | string | ✅ | Name/location where the meeting was held | Max length: RISK_ASSESSMENT_MEETING_RECORD_MEETING_PLACE_MAX_LENGTH |
| `description` | string | ✅ | Detailed description of meeting content and discussions | Max length: RISK_ASSESSMENT_MEETING_RECORD_MEETING_DESCRIPTION_MAX_LENGTH |
| `meetingDay` | string (ISO Date) | ✅ | Date and time when the meeting was conducted | ISO 8601 format |
| `timeZone` | enum | ❌ | Client timezone (IANA TZ identifier) | TIME_ZONE enum values |
| `notes` | JSON string | ❌ | Additional notes and observations from the meeting | JSON array of note objects |
| `files` | file[] | ❌ | Meeting record files (minutes, presentations, etc.) | Max RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH files |
| `attachments` | file[] | ❌ | Additional supporting documents | Max DOCUMENT_ATTACHMENT_MAX_LENGTH files |

### Notes Structure (JSON)
```typescript
[
  {
    "text": "string", // Note content
    "category": "string", // Note category (e.g., "Action Item", "Decision", "Discussion")
    "priority": "HIGH" | "MEDIUM" | "LOW", // Priority level
    "assignedTo": "string", // Who is responsible for this note/action
    "dueDate": "2024-01-15T00:00:00.000Z", // Due date for action items
    "createdAt": "2024-01-01T10:00:00.000Z" // When note was created
  }
]
```

### Request Example (Multipart Form Data)
```
POST /v1/documents/contractors/123e4567-e89b-12d3-a456-426614174000/risk-assessment-meeting-record-documents
Content-Type: multipart/form-data

--boundary123
Content-Disposition: form-data; name="tongPlaceUUID"

123e4567-e89b-12d3-a456-426614174000
--boundary123
Content-Disposition: form-data; name="approveLineUUID"

123e4567-e89b-12d3-a456-426614174001
--boundary123
Content-Disposition: form-data; name="meetingPlaceName"

Conference Room A, ABC Construction Headquarters
--boundary123
Content-Disposition: form-data; name="description"

Monthly risk assessment review meeting. Discussed recent incidents, updated risk matrices for high-rise construction activities, and reviewed effectiveness of current safety controls. Key decisions made regarding fall protection requirements and crane operation procedures. All department heads attended and provided input on risk mitigation strategies.
--boundary123
Content-Disposition: form-data; name="meetingDay"

2024-05-15T14:00:00.000Z
--boundary123
Content-Disposition: form-data; name="timeZone"

Asia/Seoul
--boundary123
Content-Disposition: form-data; name="notes"

[{"text": "Update fall protection SOP by end of month", "category": "Action Item", "priority": "HIGH", "assignedTo": "Safety Manager", "dueDate": "2024-05-31T23:59:59.000Z", "createdAt": "2024-05-15T14:30:00.000Z"}, {"text": "Agreed to increase crane inspection frequency to weekly", "category": "Decision", "priority": "MEDIUM", "assignedTo": "Equipment Manager", "dueDate": "2024-05-22T00:00:00.000Z", "createdAt": "2024-05-15T15:00:00.000Z"}]
--boundary123
Content-Disposition: form-data; name="files"; filename="meeting_minutes_2024_05_15.pdf"
Content-Type: application/pdf

[binary PDF data]
--boundary123
Content-Disposition: form-data; name="files"; filename="risk_matrix_updates.xlsx"
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet

[binary Excel data]
--boundary123
Content-Disposition: form-data; name="attachments"; filename="incident_reports_summary.pdf"
Content-Type: application/pdf

[binary PDF data]
--boundary123--
```

---

## Response Specification

### Success Response (200 OK)
```json
{
  "riskAssessmentMeetingRecordDocument": {
    "_id": "60d5ec49e8d4f73d8c8b45c0",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "_id": "60d5ec49e8d4f73d8c8b4560",
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "ABC Construction Co.",
      "contractorCoordinated": [126.9780, 37.5665]
    },
    "partnerCompany": null,
    "tongPlace": {
      "_id": "60d5ec49e8d4f73d8c8b4562",
      "uuid": "123e4567-e89b-12d3-a456-426614174002", 
      "name": "Seoul Construction Site",
      "tongPlaceCoordinated": [126.9780, 37.5665]
    },
    "approvalLine": {
      "_id": "60d5ec49e8d4f73d8c8b4563",
      "uuid": "123e4567-e89b-12d3-a456-426614174003",
      "name": "Construction Approval Line",
      "approvalItemList": [
        {
          "_id": "60d5ec49e8d4f73d8c8b4564",
          "uuid": "123e4567-e89b-12d3-a456-426614174004",
          "ownerUUID": "123e4567-e89b-12d3-a456-426614174005", 
          "sequenceNo": 1,
          "name": "John Doe",
          "approvalState": false,
          "approvalItemPosition": "Site Manager",
          "workersRepresentationStatus": false,
          "profileUUID": "123e4567-e89b-12d3-a456-426614174006",
          "signImageURL": "https://bucket.s3.amazonaws.com/signatures/sign1.png"
        }
      ]
    },
    "kind": "riskassessmentmeetingrecorddocuments",
    "meetingPlaceName": "Conference Room A, ABC Construction Headquarters",
    "description": "Monthly risk assessment review meeting. Discussed recent incidents, updated risk matrices for high-rise construction activities, and reviewed effectiveness of current safety controls. Key decisions made regarding fall protection requirements and crane operation procedures. All department heads attended and provided input on risk mitigation strategies.",
    "meetingDay": "2024-05-15T14:00:00.000Z",
    "isApproved": false,
    "notes": [
      {
        "_id": "60d5ec49e8d4f73d8c8b45c1",
        "text": "Update fall protection SOP by end of month",
        "category": "Action Item",
        "priority": "HIGH",
        "assignedTo": "Safety Manager",
        "dueDate": "2024-05-31T23:59:59.000Z",
        "createdAt": "2024-05-15T14:30:00.000Z"
      },
      {
        "_id": "60d5ec49e8d4f73d8c8b45c2",
        "text": "Agreed to increase crane inspection frequency to weekly",
        "category": "Decision", 
        "priority": "MEDIUM",
        "assignedTo": "Equipment Manager",
        "dueDate": "2024-05-22T00:00:00.000Z",
        "createdAt": "2024-05-15T15:00:00.000Z"
      }
    ],
    "files": [
      {
        "_id": "60d5ec49e8d4f73d8c8b45c3",
        "fileURL": "https://bucket.s3.amazonaws.com/meeting-records/meeting_minutes_2024_05_15.pdf",
        "fileName": "meeting_minutes_2024_05_15.pdf",
        "fileSize": 524288,
        "mimeType": "application/pdf",
        "uploadedAt": "2024-05-15T16:00:00.000Z"
      },
      {
        "_id": "60d5ec49e8d4f73d8c8b45c4",
        "fileURL": "https://bucket.s3.amazonaws.com/meeting-records/risk_matrix_updates.xlsx",
        "fileName": "risk_matrix_updates.xlsx", 
        "fileSize": 298765,
        "mimeType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "uploadedAt": "2024-05-15T16:00:00.000Z"
      }
    ],
    "attachments": [
      {
        "_id": "60d5ec49e8d4f73d8c8b45c5",
        "fileURL": "https://bucket.s3.amazonaws.com/meeting-records/incident_reports_summary.pdf",
        "fileName": "incident_reports_summary.pdf",
        "fileSize": 765432,
        "mimeType": "application/pdf",
        "uploadedAt": "2024-05-15T16:00:00.000Z"
      }
    ],
    "authorName": "Jane Smith",
    "jobTitle": "Safety Manager",
    "createdAt": "2024-05-15T16:00:00.000Z",
    "updatedAt": "2024-05-15T16:00:00.000Z"
  }
}
```

### Error Responses

#### 400 Bad Request
- Invalid UUID format
- Missing required fields
- Meeting description too long
- Meeting place name too long
- Invalid date format
- JSON parsing errors for notes

#### 401 Unauthorized
- Missing or invalid JWT token
- Token expired

#### 403 Forbidden
- User lacks required role permissions
- Access denied to contractor resource

#### 413 Payload Too Large
- Uploaded files exceed size limits
- Total request body too large

#### 415 Unsupported Media Type
- Invalid file formats
- Unsupported file types

#### 429 Too Many Requests
- Rate limit exceeded

#### 500 Internal Server Error
- File upload failure
- Database operation failure
- Document processing errors

---

## Business Logic

### Meeting Record Purpose
- **Formal Documentation**: Official record of risk assessment meetings and decisions
- **Compliance**: Demonstrates systematic approach to safety management
- **Action Tracking**: Records decisions, assignments, and follow-up requirements
- **Knowledge Management**: Preserves institutional safety knowledge and lessons learned

### Meeting Documentation Requirements
- **Comprehensive Recording**: Detailed description of meeting content and outcomes
- **Participant Information**: Implied tracking through approval line and author information
- **Decision Tracking**: Notes system captures key decisions and action items
- **Supporting Materials**: Files and attachments provide evidence and reference materials

### Notes System Features
- **Categorization**: Different types of notes (Action Items, Decisions, Discussions)
- **Priority Levels**: HIGH/MEDIUM/LOW priority assignment for action items
- **Assignment Tracking**: Responsibility assignment for follow-up actions
- **Due Date Management**: Deadline tracking for action items and decisions
- **Chronological Record**: Creation timestamps for audit trail

### File Management
- **Meeting Files**: Official meeting documents (minutes, presentations, analyses)
- **Attachments**: Supporting documentation and references
- **Size Limits**: Enforced to prevent system overload
- **File Type Validation**: Supports common document and presentation formats

---

## File Upload Constraints

### Meeting Files
- **Supported Formats**: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX
- **Maximum File Size**: 10MB per file
- **Maximum Count**: RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH files
- **Purpose**: Official meeting documentation

### Attachments
- **Maximum Count**: DOCUMENT_ATTACHMENT_MAX_LENGTH files
- **Total Size Limit**: 20MB for all attachments
- **Purpose**: Supporting documentation and references

### File Processing
- **Virus Scanning**: All uploaded files scanned for security
- **Metadata Extraction**: File information captured for tracking
- **S3 Storage**: Secure cloud storage with access control
- **Audit Trail**: Upload timestamps and user tracking

---

## Notes System Guidelines

### Action Items
- Should include specific deliverables and deadlines
- Assign clear responsibility to individuals or roles
- Set appropriate priority levels
- Include measurable outcomes where possible

### Decisions
- Document key safety decisions made during meeting
- Include rationale and supporting information
- Reference any policy or procedure changes
- Track implementation requirements

### Discussion Points
- Capture important topics discussed
- Record differing viewpoints or concerns raised
- Note any unresolved issues requiring follow-up
- Include expert recommendations or advice

---

## Compliance and Audit

### Regulatory Requirements
- Meets construction safety meeting documentation requirements
- Provides evidence of systematic safety management
- Supports regulatory inspections and audits
- Demonstrates due diligence in safety planning

### Quality Assurance
- Approval workflow ensures document review and validation
- Author information provides accountability
- Timestamp tracking creates audit trail
- File integrity maintained through secure storage

---

## Notes

- This endpoint requires multipart/form-data due to file upload requirements
- Notes must be properly formatted JSON strings in form data
- Meeting records should be comprehensive and detailed for compliance
- File uploads support common business document formats
- Timezone handling ensures accurate meeting scheduling records
- Action item tracking supports follow-up and accountability

---

## Related Operations

- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessment-meeting-record-documents/:documentId` - Update meeting record
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessment-meeting-record-documents/:documentId/images` - Add images
- `DELETE /v1/documents/contractors/:contractorUUID/risk-assessment-meeting-record-documents/:documentId/images` - Remove images
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessment-meeting-record-documents/:documentId/notes` - Add notes
- `GET /v1/documents/risk-assessment-meeting-record-documents/:tongPlaceUUID` - List meeting records