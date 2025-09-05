# Create TongPlace TBM Assessment Document

Creates a TBM (Tool Box Meeting) assessment document for a TongPlace. TBM documents are used for daily safety briefings and pre-work safety assessments on construction sites.

## Endpoint

```
POST /documents/tong-places/:tongPlaceUUID/tbm-assessments
```

## Description

This endpoint creates a TBM (Tool Box Meeting) assessment document for a specific TongPlace. TBM documents are essential for daily safety communication, capturing pre-work safety briefings, risk identification, and safety measures. These documents support the daily safety routine required on construction sites and help maintain continuous safety awareness among workers.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace where the TBM assessment will be created |

## Request Body

**Content-Type**: `multipart/form-data`

### Form Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | TongPlace UUID (must match path parameter) |
| `approveLineUUID` | string (UUID) | Yes | Approval line UUID for document workflow |
| `riskAssessmentDocumentId` | string (ObjectId) | No | Reference to existing risk assessment for import |
| `taskDescription` | string | No | TBM work task description (max chars limit) |
| `riskFactor` | string | No | Identified risk factors for the task |
| `safetyMeasure` | string | No | Safety measures and precautions |
| `riskLevelMode` | number | Yes | TBM risk level mode (enum value) |
| `workingDay` | string (ISO date) | Yes | TBM working day date |
| `timeZone` | string | No | Client timezone (IANA TZ identifier) |
| `etcDescription` | string | No | Additional safety information and regulations |
| `constructionTypes` | JSON string | No | Construction work types (when importing from risk assessment) |
| `notes` | JSON string | No | Array of TBM note objects |
| `aChaAccidents` | JSON string | No | Array of near-miss/accident information |

### File Upload Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `tbm_images` | File[] | No | TBM-related images (safety photos, diagrams, etc.) |

### JSON Field Structures

#### constructionTypes Structure (when provided)
```typescript
Array<{
  majorCategory: {
    uuid?: string;
    text: string;
    subCategories: Array<{
      uuid?: string;
      text: string;
      riskFactorCategories: Array<{
        uuid?: string;
        text: string;
        riskCounterMeasureCategory: {
          uuid?: string;
          text: string;
        };
        constructionStartDate: string;
        constructionEndDate: string;
        riskLevel: string;
      }>
    }>
  }
}>
```

#### notes Structure
```typescript
Array<{
  text: string;    // Note content
}>
```

#### aChaAccidents Structure
```typescript
Array<{
  text: string;    // Accident/near-miss description
}>
```

### Validation Rules

#### Required Fields
- `tongPlaceUUID`: Must be valid UUID v4 and match path parameter
- `approveLineUUID`: Must be valid UUID v4
- `riskLevelMode`: Must be valid TBMRiskLevelMode enum value
- `workingDay`: Must be valid ISO date string

#### Optional Field Limits
- `taskDescription`: Maximum length defined by TBM_TASK_DESCRIPTION_MAX_LENGTH
- `riskFactor`: Maximum length defined by TBM_TASK_DESCRIPTION_MAX_LENGTH  
- `safetyMeasure`: Maximum length defined by TBM_TASK_DESCRIPTION_MAX_LENGTH
- `etcDescription`: Maximum length defined by TBM_ETC_DESCRIPTION_MAX_LENGTH

#### File Upload Validation
- **Supported Formats**: Images (JPEG, PNG, etc.)
- **File Size**: Individual file size limits apply
- **Total Count**: Maximum number of images per TBM document
- **Security**: Files are uploaded to private S3 bucket with access controls

## Response

### Success Response (200)

```typescript
{
  tbmDocument: {
    _id: string;                          // MongoDB document ID
    isSingleTongPlaceDocument: boolean;   // Always true for TongPlace documents
    contractor?: null;                    // Always null for TongPlace documents
    partnerCompany?: null;                // Always null for TongPlace documents
    tongPlace: {                          // TongPlace information
      _id: string;
      uuid: string;
      name: string;
      tongPlaceCoordinated: [number, number]; // [longitude, latitude]
    };
    kind: string;                         // "TBMDocument"
    workingDay: string;                   // TBM working day (ISO date)
    isApproved: boolean;                  // Overall approval status
    approvalLine: {                       // Approval workflow information
      _id: string;
      uuid: string;
      name: string;
      approvalItemList: Array<{           // Approval chain details
        _id: string;
        uuid: string;
        ownerUUID: string;
        sequenceNo: number;
        name: string;
        approvalState: boolean;
        approvalItemPosition: string;
        workersRepresentationStatus: boolean;
        profileUUID: string;
        signImageURL: string;
        deletedAt?: string;
      }>;
      deletedAt?: string;
    };
    riskLevelMode: number;                // TBM risk level mode
    taskDescription?: string;             // Work task description
    riskFactor?: string;                  // Identified risk factors
    safetyMeasure?: string;               // Safety measures
    etcDescription?: string;              // Additional safety information
    riskAssessmentDocumentId?: string;    // Reference to imported risk assessment
    constructionTypes?: Array<{           // Work types (if imported from risk assessment)
      _id: string;
      majorCategory: {
        _id: string;
        uuid: string;
        text: string;
        subRiskCategories: Array<{
          _id: string;
          uuid: string;
          text: string;
          riskFactorCategories: Array<{
            _id: string;
            uuid: string;
            text: string;
            counterMeasureCategory: {
              _id: string;
              uuid: string;
              text: string;
            };
          }>;
        }>;
      };
      constructionStartDate: string;
      constructionEndDate: string;
    }>;
    tbmImages?: Array<{                   // Uploaded TBM images
      _id: string;
      url: string;                        // S3 URL for the image
      filename: string;                   // Original filename
      mimetype: string;                   // File MIME type
      size: number;                       // File size in bytes
    }>;
    notes?: Array<{                       // TBM notes
      _id: string;
      text: string;                       // Note content
      authorUUID: string;                 // Note author UUID
    }>;
    aChaAccidents?: Array<{               // Near-miss/accident information
      _id: string;
      text: string;                       // Accident description
      authorUUID: string;                 // Reporter UUID
    }>;
    riskAssessmentConfirmedList?: Array<{  // Worker confirmations
      // Confirmation details
    }>;
    riskAssessmentUnConfirmedList?: Array<{ // Pending worker confirmations
      // Unconfirmed worker details
    }>;
    deletedAt?: string;                   // Soft delete timestamp
    createdAt: string;                    // Document creation time
    updatedAt: string;                    // Last update time
  };
  approvalLine: {                         // Approval line details
    // Same structure as in tbmDocument.approvalLine
  };
  riskAssessmentUnConfirmedList?: Array<{ // Workers requiring confirmation
    // Worker confirmation tracking
  }>;
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "TBM document validation failed",
  "error": "Bad Request",
  "details": [
    "Invalid working day format",
    "Task description exceeds maximum length",
    "Invalid risk level mode"
  ]
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Authentication required",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for TBM document creation",
  "error": "Forbidden"
}
```

#### 413 Payload Too Large
```json
{
  "statusCode": 413,
  "message": "Uploaded files exceed size limit",
  "error": "Payload Too Large"
}
```

## Business Rules

### TBM Document Requirements
1. **Daily Scope**: TBM documents are typically created for daily work sessions
2. **Pre-Work Timing**: Should be created before work begins for the day
3. **Work-Specific**: Should address specific tasks and risks for the working day
4. **Image Documentation**: Visual documentation of safety conditions is encouraged

### Risk Assessment Integration
1. **Import Capability**: Can import risk data from existing risk assessments
2. **Selective Import**: Specific construction types can be selected for import
3. **Current Relevance**: Imported data should be relevant to current work
4. **Update Flexibility**: Imported data can be modified for current conditions

### Worker Confirmation Process
1. **Automatic Initialization**: System automatically creates confirmation lists based on attendance
2. **Real-time Tracking**: Tracks which workers have confirmed understanding
3. **Reminder System**: Sends reminders for pending confirmations
4. **Completion Monitoring**: Monitors completion rates for compliance

## Integration Points

### Attendance System Integration
- **Attendance Sync**: Automatically syncs with daily attendance records
- **Worker Lists**: Generates confirmation lists based on workers present
- **Role Assignment**: Considers worker roles and responsibilities

### File Management System
- **Secure Storage**: TBM images stored in private S3 bucket
- **Access Control**: File access tied to TongPlace permissions
- **Metadata Tracking**: Complete file metadata and audit trails

### Notification System
- **Approval Notifications**: Automatic notifications to approval chain
- **Worker Alerts**: Notifications to workers requiring confirmation
- **Completion Updates**: Status updates for management

## Usage Examples

### Basic TBM Document with Task Description

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -F "tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000" \
  -F "approveLineUUID=987fcdeb-51a2-43d7-8912-123456789abc" \
  -F "riskLevelMode=1" \
  -F "workingDay=2024-03-15T09:00:00.000Z" \
  -F "taskDescription=Daily concrete pouring for foundation Level 1" \
  -F "riskFactor=Heavy machinery operation, concrete truck access, weather conditions" \
  -F "safetyMeasure=All workers wear safety vests, designated spotter for concrete truck, weather monitoring" \
  -F "etcDescription=제103조(안전교육) 준수 - 당일 공사작업자 대상 매일 공사 착수 전 안전교육 실시"
```

### TBM Document with Images and Notes

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -F "tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000" \
  -F "approveLineUUID=987fcdeb-51a2-43d7-8912-123456789abc" \
  -F "riskLevelMode=2" \
  -F "workingDay=2024-03-16T08:00:00.000Z" \
  -F "timeZone=Asia/Seoul" \
  -F "taskDescription=Steel beam installation on Level 5" \
  -F "riskFactor=Working at height, crane operations, wind conditions" \
  -F "safetyMeasure=Fall protection equipment mandatory, wind speed monitoring, trained riggers only" \
  -F 'notes=[{"text": "Weather conditions favorable for crane operations"}, {"text": "All safety equipment inspected this morning"}]' \
  -F 'aChaAccidents=[{"text": "Near miss yesterday - crane load swing, increased safety zone implemented"}]' \
  -F "tbm_images=@/path/to/safety-setup-photo.jpg" \
  -F "tbm_images=@/path/to/crane-inspection-photo.jpg"
```

### TBM Document Importing from Risk Assessment

```bash
curl -X POST "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -F "tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000" \
  -F "approveLineUUID=987fcdeb-51a2-43d7-8912-123456789abc" \
  -F "riskAssessmentDocumentId=60f5e8b8c8a5d123456789ab" \
  -F "riskLevelMode=3" \
  -F "workingDay=2024-03-17T07:30:00.000Z" \
  -F "taskDescription=Electrical conduit installation based on approved risk assessment" \
  -F 'constructionTypes=[{"majorCategory": {"text": "Electrical Work", "subCategories": [{"text": "Conduit Installation", "riskFactorCategories": [{"text": "Electrical shock hazard", "riskCounterMeasureCategory": {"text": "Lockout/tagout procedures"}, "constructionStartDate": "2024-03-17T07:30:00.000Z", "constructionEndDate": "2024-03-17T17:00:00.000Z", "riskLevel": "HIGH"}]}]}}]'
```

## Notes

### TBM Best Practices

1. **Timing**: Create TBM documents before work begins, ideally during morning safety meetings
2. **Specificity**: Address specific tasks and risks for the current working day
3. **Visual Documentation**: Include photos of safety setups, hazard areas, and equipment
4. **Worker Engagement**: Ensure workers understand and confirm their acknowledgment

### File Upload Considerations

- **Image Quality**: High-quality images help document safety conditions effectively
- **File Organization**: Use descriptive filenames for easier identification
- **Storage Efficiency**: Consider file sizes for mobile users uploading from construction sites
- **Backup Strategy**: Files are automatically backed up in S3 with versioning

### Performance Considerations

- **Async Processing**: File uploads and worker confirmation initialization happen asynchronously
- **Mobile Optimization**: Designed for mobile users in construction environments
- **Offline Capability**: Consider offline scenarios for field workers
- **Batch Operations**: Large worker lists are processed efficiently

### Compliance Notes

- **Daily Requirements**: Many jurisdictions require daily safety briefings
- **Documentation Standards**: TBM documents help meet regulatory documentation requirements
- **Audit Trail**: Complete audit trail for safety inspections and regulatory compliance
- **Legal Protection**: Proper documentation provides legal protection in case of incidents