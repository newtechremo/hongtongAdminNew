# Create TBM Assessment Document

Creates a TBM (Toolbox Meeting) assessment document for daily safety briefings and hazard communication. TBM documents are essential for ensuring all workers understand daily risks and safety measures before commencing work activities.

## Endpoint Details

- **URL**: `/v1/documents/contractors/:contractorUUID/tbm-assessments`
- **Method**: `POST`
- **Content Type**: `multipart/form-data`

## Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication
- `EmergencySirenGuard` - Emergency status check
- `RoleGuard` - Role-based access control

### Required Roles
User must have one of these roles for the specified contractor:
- `OWNER` - Full contractor access
- `CO_OWNER` - Co-ownership permissions  
- `MANAGER` - Management-level access

### Authorization Header
```
Authorization: Bearer <JWT_TOKEN>
```

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | UUID of the contractor for whom the TBM assessment is being created |

## Request Body (Multipart Form Data)

### File Upload Fields

| Field Name | Type | Required | Description | Constraints |
|------------|------|----------|-------------|-------------|
| `tbm_images` | file[] | No | TBM meeting photos and safety documentation | Max 10 files, 5MB each, JPG/PNG |

### JSON Data Fields

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the construction site | Valid UUID v4 |
| `partnerCompanyUUID` | string (UUID) | No | UUID of partner company (if applicable) | Valid UUID v4 |
| `approveLineUUID` | string (UUID) | Yes | UUID of the approval workflow | Valid UUID v4 |
| `riskAssessmentDocumentId` | string (ObjectId) | No | MongoDB ID of related risk assessment | MongoDB ObjectId |
| `taskDescription` | string | No | Description of work tasks | Max 2000 characters |
| `riskFactor` | string | No | Identified risk factors | Max 2000 characters |
| `safetyMeasure` | string | No | Safety measures to be implemented | Max 2000 characters |
| `constructionTypes` | array | No | Construction work categories (if importing from risk assessment) | Array of construction type objects |
| `notes` | array | No | Additional notes and remarks | Array of note objects |
| `aChaAccidents` | array | No | Near-miss accident reports | Array of accident objects |
| `riskLevelMode` | number (enum) | Yes | TBM risk level mode | 0=Default, 1=RiskLevel, 2=Frequency, 3=RiskAssessmentRegister |
| `workingDay` | string (ISO Date) | Yes | Date of TBM meeting | ISO 8601 format |
| `timeZone` | string (enum) | No | Client timezone identifier | IANA timezone |
| `etcDescription` | string | No | Additional safety education content | Max 10000 characters |

### TBM Risk Level Modes

| Value | Mode | Description |
|-------|------|-------------|
| 0 | `Default` | Standard TBM without risk assessment import |
| 1 | `RiskLevel` | TBM based on risk level assessment (HIGH/MEDIUM/LOW) |
| 2 | `Frequency` | TBM based on frequency-intensity risk assessment |
| 3 | `RiskAssessmentRegister` | TBM based on risk assessment register |

### Note Structure
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `authorUUID` | string (UUID) | Yes | Author user UUID |
| `text` | string | Yes | Note content |

### Near-miss Accident Structure
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `authorUUID` | string (UUID) | Yes | Reporter user UUID |
| `description` | string | Yes | Accident description |
| `createdAt` | string (ISO Date) | Yes | Report creation time |

## Example Request (Form Data)

### Form Fields
```
tongPlaceUUID: 550e8400-e29b-41d4-a716-446655440001
approveLineUUID: 550e8400-e29b-41d4-a716-446655440002
riskLevelMode: 0
workingDay: 2024-03-15T00:00:00.000Z
timeZone: Asia/Seoul
taskDescription: 철근 배근 및 콘크리트 타설 작업
riskFactor: 추락위험, 중량물 취급 위험, 콘크리트 알칼리 접촉 위험
safetyMeasure: 안전대 착용, 안전화 착용, 보호장갑 착용, 안전모 착용
etcDescription: 당일 날씨가 흐려 가시거리 확보에 주의 필요
```

### JSON Fields (as form data)
```
notes: [
  {
    "authorUUID": "550e8400-e29b-41d4-a716-446655440020",
    "text": "오늘 새로운 작업자 2명 추가 배정, 안전교육 실시 완료"
  }
]

aChaAccidents: [
  {
    "authorUUID": "550e8400-e29b-41d4-a716-446655440021",
    "description": "어제 철근 운반 중 발걸림 주의사항 공유",
    "createdAt": "2024-03-14T16:30:00.000Z"
  }
]
```

### File Upload
```
tbm_images[0]: safety_meeting_photo.jpg
tbm_images[1]: hazard_identification.jpg
tbm_images[2]: safety_equipment_check.jpg
```

## Response

### Success Response (200 OK)

#### Schema: `CreateTBMDefaultDocumentSuccessResponse`

| Field | Type | Description |
|-------|------|-------------|
| `_id` | string | MongoDB document ID |
| `uuid` | string | Document UUID |
| `isSingleTongPlaceDocument` | boolean | Whether this is a single site document |
| `contractor` | object | Contractor information |
| `partnerCompany` | object | Partner company information (if applicable) |
| `tongPlace` | object | Construction site information |
| `kind` | string | Document type: `tbm-documents` |
| `riskLevelMode` | number | TBM risk level mode used |
| `workingDay` | string (ISO Date) | TBM meeting date |
| `startedAt` | string (ISO Date) | Document validity start (same as workingDay) |
| `endedAt` | string (ISO Date) | Document validity end (same as workingDay) |
| `isApproved` | boolean | Overall approval status |
| `taskDescription` | string | Work task description |
| `riskFactor` | string | Identified risk factors |
| `safetyMeasure` | string | Safety measures |
| `notes` | array | Additional notes |
| `aChaAccidents` | array | Near-miss accident reports |
| `tbmImages` | array | Uploaded image URLs |
| `etcDescription` | string | Additional safety education content |
| `createdAt` | string (ISO Date) | Document creation timestamp |
| `updatedAt` | string (ISO Date) | Last modification timestamp |

### Note Response Structure
| Field | Type | Description |
|-------|------|-------------|
| `_id` | string | MongoDB note ID |
| `authorUUID` | string | Author user UUID |
| `text` | string | Note content |
| `createdAt` | string (ISO Date) | Note creation time |
| `updatedAt` | string (ISO Date) | Note update time |

### Accident Response Structure
| Field | Type | Description |
|-------|------|-------------|
| `_id` | string | MongoDB accident ID |
| `authorUUID` | string | Reporter user UUID |
| `description` | string | Accident description |
| `createdAt` | string (ISO Date) | Report creation time |
| `updatedAt` | string (ISO Date) | Report update time |

### Example Success Response

```json
{
  "tbmDocument": {
    "_id": "65a1b2c3d4e5f6789abcdef7",
    "uuid": "550e8400-e29b-41d4-a716-446655440040",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "대한건설",
      "contractorCoordinated": [127.0276, 37.4979]
    },
    "tongPlace": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "서울역 재개발현장",
      "tongPlaceCoordinated": [126.9784, 37.5547]
    },
    "kind": "tbm-documents",
    "riskLevelMode": 0,
    "workingDay": "2024-03-15T00:00:00.000Z",
    "startedAt": "2024-03-15T00:00:00.000Z",
    "endedAt": "2024-03-15T23:59:59.000Z",
    "isApproved": false,
    "taskDescription": "철근 배근 및 콘크리트 타설 작업",
    "riskFactor": "추락위험, 중량물 취급 위험, 콘크리트 알칼리 접촉 위험",
    "safetyMeasure": "안전대 착용, 안전화 착용, 보호장갑 착용, 안전모 착용",
    "notes": [
      {
        "_id": "65a1b2c3d4e5f6789abcdef8",
        "authorUUID": "550e8400-e29b-41d4-a716-446655440020",
        "text": "오늘 새로운 작업자 2명 추가 배정, 안전교육 실시 완료",
        "createdAt": "2024-03-15T07:00:00.000Z",
        "updatedAt": "2024-03-15T07:00:00.000Z"
      }
    ],
    "aChaAccidents": [
      {
        "_id": "65a1b2c3d4e5f6789abcdef9",
        "authorUUID": "550e8400-e29b-41d4-a716-446655440021",
        "description": "어제 철근 운반 중 발걸림 주의사항 공유",
        "createdAt": "2024-03-14T16:30:00.000Z",
        "updatedAt": "2024-03-14T16:30:00.000Z"
      }
    ],
    "tbmImages": [
      "https://example.s3.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440001/tbm/safety_meeting_photo.jpg",
      "https://example.s3.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440001/tbm/hazard_identification.jpg",
      "https://example.s3.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440001/tbm/safety_equipment_check.jpg"
    ],
    "etcDescription": "당일 날씨가 흐려 가시거리 확보에 주의 필요",
    "createdAt": "2024-03-15T07:00:00.000Z",
    "updatedAt": "2024-03-15T07:00:00.000Z"
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "workingDay must be a valid ISO 8601 date string",
    "riskLevelMode must be between 0 and 3",
    "tbm_images exceeds maximum file size limit"
  ],
  "error": "Bad Request"
}
```

### 413 Payload Too Large
```json
{
  "statusCode": 413,
  "message": "File too large. Maximum file size is 5MB",
  "error": "Payload Too Large"
}
```

### 415 Unsupported Media Type
```json
{
  "statusCode": 415,
  "message": "Only JPEG and PNG image files are allowed",
  "error": "Unsupported Media Type"
}
```

## Business Logic

### TBM Meeting Purpose
1. **Daily Safety Communication**: Ensures all workers understand daily hazards and controls
2. **Risk Awareness**: Communicates specific risks for the day's work activities
3. **Safety Measure Review**: Confirms proper safety equipment and procedures
4. **Incident Learning**: Shares lessons from near-misses and incidents
5. **Regulatory Compliance**: Satisfies Korean construction safety law requirements

### TBM Risk Level Modes

#### Default Mode (0)
- **Basic TBM**: Simple task, risk, and safety measure documentation
- **Standalone**: Not linked to formal risk assessments
- **Quick Creation**: Minimal data entry for routine work
- **Educational Content**: Includes standard safety education text

#### Risk Level Mode (1)
- **Assessment Integration**: Links to HIGH/MEDIUM/LOW risk assessments
- **Construction Types**: Imports construction categories from risk assessments
- **Enhanced Detail**: More comprehensive risk and control documentation
- **Approval Required**: Formal approval process for high-risk activities

#### Frequency Mode (2)
- **Quantitative Analysis**: Uses frequency-intensity risk matrix
- **Detailed Calculations**: Risk scores based on probability and severity
- **Data-Driven**: More analytical approach to risk communication
- **Complex Scenarios**: Suitable for high-complexity construction activities

#### Risk Assessment Register Mode (3)
- **Comprehensive Documentation**: Full risk register integration
- **Historical Context**: Links to previous assessments and lessons learned
- **Regulatory Focus**: Designed for formal regulatory compliance
- **Audit Trail**: Complete documentation chain for inspections

### File Management

#### Image Upload Processing
1. **Validation**: File type, size, and count validation
2. **Virus Scanning**: Security scanning before storage
3. **Optimization**: Image compression and format standardization
4. **Storage**: AWS S3 storage with contractor-specific organization
5. **URL Generation**: Pre-signed URLs for secure access

#### File Organization
```
s3://bucket-name/contractors/{contractorUUID}/tbm/{date}/
├── safety_meeting_photo.jpg
├── hazard_identification.jpg
└── safety_equipment_check.jpg
```

### Near-miss Accident Reporting
- **Anonymous Reporting**: Supports anonymous near-miss reporting
- **Trend Analysis**: Contributes to safety trend analysis
- **Learning Integration**: Feeds into future risk assessments
- **Regulatory Reporting**: May trigger formal incident reporting processes

## Integration Points

### Risk Assessment Integration
- **Document Linking**: TBM can reference existing risk assessments
- **Data Import**: Automatically populates risks and controls from assessments
- **Version Control**: Tracks changes between assessments and TBM applications
- **Consistency Checking**: Ensures TBM content aligns with formal assessments

### Approval Workflow
- **Simple Approval**: Basic TBM documents may have simplified approval
- **Risk-Based Approval**: Higher risk activities require formal approval
- **Escalation Rules**: Automatic escalation for high-risk or urgent situations
- **Digital Signatures**: Electronic signature capture for formal approval

### Mobile Integration
- **Field Creation**: Designed for mobile device creation at job sites
- **Photo Integration**: Easy photo capture and upload from mobile devices
- **Offline Capability**: Basic functionality available without internet connection
- **Sync Capability**: Synchronizes data when connection is restored

### Notification System
- **Daily Reminders**: Reminders to create TBM before work starts
- **High-Risk Alerts**: Immediate notifications for high-risk TBM content
- **Completion Tracking**: Notifications when TBM approval is complete
- **Team Distribution**: Automatic distribution to relevant work teams

## Performance Considerations

### Daily Volume
- **High Frequency**: Multiple TBM documents created daily per contractor
- **Peak Times**: Heavy load during morning shift starts
- **Batch Processing**: Efficient handling of multiple file uploads
- **Cache Strategy**: Caching of common templates and user data

### Mobile Optimization
- **Bandwidth Efficiency**: Optimized for mobile data connections
- **Progressive Upload**: Incremental upload capability for large files
- **Compression**: Automatic image compression before upload
- **Retry Logic**: Robust retry mechanisms for mobile connectivity issues

### Storage Management
- **Archive Strategy**: Automatic archiving of older TBM documents
- **Cost Optimization**: Storage tiering based on access patterns
- **Cleanup Policies**: Automatic cleanup of temporary and failed uploads
- **Backup Systems**: Regular backup of critical safety documentation

This endpoint provides essential daily safety communication capabilities, ensuring that all workers are informed of risks and safety measures before commencing work activities, while maintaining comprehensive documentation for regulatory compliance and continuous safety improvement.