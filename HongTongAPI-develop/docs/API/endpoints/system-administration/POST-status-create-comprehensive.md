# POST /v1/status - Create System Status or Announcement

Creates a new system status record or general announcement with optional file attachments. This endpoint supports both system health status management and general platform communication.

## Endpoint Information

- **URL**: `/v1/status`
- **Method**: `POST`
- **Authentication**: `JWTBackOfficeAdminGuard` (Back-Office Admin required)
- **Content-Type**: `multipart/form-data`
- **Rate Limiting**: Applied via Redis-based throttling

## Business Context

### Platform Administration
This endpoint serves as the primary communication mechanism for the HongTong platform administration to:
- Communicate system health changes to 625,000+ construction workers
- Manage planned maintenance windows and emergency repairs  
- Distribute general announcements with document attachments
- Coordinate platform-wide operational communications

### Administrative Workflow
```
Admin Authentication → Status Creation → File Processing → Database Storage → User Notification
                                     ↓
                              Automatic status management logic applied
```

## Request

### Headers
```http
Authorization: Bearer <admin_jwt_token>
Content-Type: multipart/form-data
```

### Request Body (Form Data)

#### Core Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `description` | `string` | Yes | Status description or announcement content |
| `title` | `string` | No | Optional title for the status |
| `healthStatus` | `HealthStatusEnum` | Conditional | Required if not normal announcement |
| `isNormalAnnouncement` | `boolean` | No | `true` for announcements, `false` for health status |
| `issuedAt` | `string` (ISO 8601) | No | Status start time, defaults to current time |
| `estimatedCompletionTime` | `string` (ISO 8601) | No | Expected completion time for maintenance |
| `parentStatusUUID` | `string` (UUID) | No | Parent status UUID for extended operations |

#### File Upload Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `files` | `File[]` | No | Up to 5 files for announcements |

#### Health Status Enumeration
```typescript
enum HealthStatusEnum {
  'OperatingNormally' = 'OperatingNormally',      // System functioning normally
  'ApplyingHotfix' = 'ApplyingHotfix',            // Emergency maintenance active
  'InMaintenanceMode' = 'InMaintenanceMode'        // Planned maintenance active
}
```

### Example Requests

#### 1. System Health Status - Emergency Hotfix
```bash
curl -X POST "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: multipart/form-data" \
  -F "title=Emergency Database Hotfix" \
  -F "description=Critical database performance issue requires immediate hotfix. System may experience intermittent slowdowns." \
  -F "healthStatus=ApplyingHotfix" \
  -F "estimatedCompletionTime=2024-01-15T14:30:00Z"
```

#### 2. Planned Maintenance Announcement
```bash
curl -X POST "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: multipart/form-data" \
  -F "title=Scheduled System Maintenance" \
  -F "description=Regular database optimization and security updates. System will be unavailable for 2 hours." \
  -F "healthStatus=InMaintenanceMode" \
  -F "issuedAt=2024-01-15T02:00:00Z" \
  -F "estimatedCompletionTime=2024-01-15T04:00:00Z"
```

#### 3. Normal Announcement with File Attachments
```bash
curl -X POST "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: multipart/form-data" \
  -F "title=New Safety Guidelines Available" \
  -F "description=Updated construction safety guidelines are now available. Please review the attached documents." \
  -F "isNormalAnnouncement=true" \
  -F "files=@safety-guidelines-2024.pdf" \
  -F "files=@safety-checklist.xlsx"
```

#### 4. System Recovery Status
```bash
curl -X POST "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: multipart/form-data" \
  -F "title=System Operations Restored" \
  -F "description=Database hotfix completed successfully. All systems are now operating normally." \
  -F "healthStatus=OperatingNormally"
```

#### 5. Extended Maintenance (Child Status)
```bash
curl -X POST "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: multipart/form-data" \
  -F "title=Maintenance Window Extended" \
  -F "description=Additional database optimization required. Maintenance extended by 1 hour." \
  -F "healthStatus=InMaintenanceMode" \
  -F "parentStatusUUID=550e8400-e29b-41d4-a716-446655440000" \
  -F "estimatedCompletionTime=2024-01-15T05:00:00Z"
```

## Business Logic Rules

### Status Type Determination
The endpoint automatically determines status behavior based on the `isNormalAnnouncement` field:

#### Normal Announcements (`isNormalAnnouncement: true`)
- No impact on system health status
- Support file attachments (up to 5 files)
- `healthStatus` field ignored/null
- Used for general platform communications

#### System Health Status (`isNormalAnnouncement: false` or not set)
- Affects operational system status
- `healthStatus` field required
- Triggers automatic status management logic
- Used for operational health tracking

### Automatic Status Management

#### Operating Normally Status Creation
When creating a status with `healthStatus: 'OperatingNormally'`:
1. **Auto-Close Logic**: Automatically closes all open maintenance/hotfix statuses
2. **Database Transaction**: Updates existing open statuses to `isClosed: true`
3. **Historical Preservation**: Previous statuses remain in database for audit trail

#### Parent-Child Status Relationships
- **Parent Status**: Original maintenance or hotfix operation
- **Child Status**: Extensions or updates to ongoing operations
- **Automatic Linking**: Child statuses automatically link to parent via `parentStatusUUID`

### File Processing Workflow
1. **File Upload**: Files uploaded to AWS S3 with status prefix
2. **URL Generation**: S3 URLs automatically generated for distribution
3. **Metadata Storage**: File information stored in database as JSON
4. **Encoding Support**: Full UTF-8 filename support for international characters

## Response

### Success Response (200 OK)

#### System Health Status Response
```json
{
  "status": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "authorName": "관리자",
    "title": "Emergency Database Hotfix",
    "description": "Critical database performance issue requires immediate hotfix.",
    "isNormalAnnouncement": false,
    "isClosed": false,
    "healthStatus": "ApplyingHotfix",
    "issuedAt": "2024-01-15T12:00:00.000Z",
    "closedAt": null,
    "estimatedCompletionTime": "2024-01-15T14:30:00.000Z",
    "parentStatusUUID": null,
    "createdAt": "2024-01-15T12:00:00.000Z",
    "updatedAt": "2024-01-15T12:00:00.000Z"
  }
}
```

#### Normal Announcement Response with Files
```json
{
  "status": {
    "uuid": "550e8400-e29b-41d4-a716-446655440001",
    "authorName": "관리자",
    "title": "New Safety Guidelines Available",
    "description": "Updated construction safety guidelines are now available.",
    "isNormalAnnouncement": true,
    "isClosed": false,
    "healthStatus": null,
    "issuedAt": "2024-01-15T12:00:00.000Z",
    "closedAt": null,
    "estimatedCompletionTime": null,
    "files": [
      {
        "name": "safety-guidelines-2024.pdf",
        "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440001/safety-guidelines-2024.pdf",
        "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440001/safety-guidelines-2024.pdf"
      },
      {
        "name": "safety-checklist.xlsx",
        "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440001/safety-checklist.xlsx",
        "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440001/safety-checklist.xlsx"
      }
    ],
    "parentStatusUUID": null,
    "createdAt": "2024-01-15T12:00:00.000Z",
    "updatedAt": "2024-01-15T12:00:00.000Z"
  }
}
```

### Error Responses

#### 400 Bad Request - Validation Error
```json
{
  "statusCode": 400,
  "message": [
    "healthStatus must be a valid enum value",
    "description should not be empty"
  ],
  "error": "Bad Request",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 401 Unauthorized - Invalid Token
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 413 Payload Too Large - File Size Limit
```json
{
  "statusCode": 413,
  "message": "File size exceeds maximum limit",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 500 Internal Server Error - System Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

## Technical Implementation Details

### File Upload Processing
```typescript
// File processing workflow
const fileURLList = await Promise.all(
  files.files.map((file) =>
    multerService.uploadPublicFile({
      bucket: configService.get('S3BUCKET_PUBLIC'),
      file,
      prefix: STATUS_PREFIX,
      resourceUUID: requester.uuid,
    })
  )
);

// File metadata creation
const fileMetadata = files.files.map((file, index): StatusFileType => ({
  name: Buffer.from(file.originalname, 'latin1').toString('utf-8'),
  srcURL: fileURLList[index],
  distURL: fileURLList[index],
}));
```

### Status Creation Logic
```typescript
// Normal announcement creation
if (createStatusDto.isNormalAnnouncement) {
  status = await statusService.createNormalAnnouncementStatus(createStatusDto);
}

// Health status creation with automatic management
switch (createStatusDto.healthStatus) {
  case HealthStatusEnum.ApplyingHotfix:
  case HealthStatusEnum.InMaintenanceMode:
    status = await statusService.createUnNormalOperatingStatus(createStatusDto);
    break;
  case HealthStatusEnum.OperatingNormally:
    status = await statusService.createOperatingNormallyStatus(createStatusDto);
    break;
}
```

### Database Transaction Safety
```typescript
// Operating normally status with auto-close logic
if (healthStatus === HealthStatusEnum.OperatingNormally) {
  await statusRepository.update(
    {
      isClosed: false,
      healthStatus: Not(HealthStatusEnum.OperatingNormally),
      isNormalAnnouncement: false,
    },
    { isClosed: true }
  );
}
```

## Security Considerations

### Authentication & Authorization
- **Admin-Only Access**: Endpoint restricted to back-office administrators
- **JWT Validation**: Token authentication with role-based access control
- **Permission Verification**: User role validation before status creation

### File Upload Security
- **File Type Validation**: Restricted to allowed file types and extensions
- **Size Limits**: Maximum 5 files per request with size restrictions
- **S3 Security**: Files stored in public bucket with controlled access
- **Virus Scanning**: Files processed through security scanning (implementation dependent)

### Input Validation
- **DTO Validation**: All input fields validated using class-validator
- **SQL Injection Prevention**: TypeORM provides SQL injection protection
- **XSS Protection**: Text fields sanitized to prevent cross-site scripting
- **UUID Validation**: Parent status UUID validated for format and existence

## Platform Integration Points

### User Notification System
Status creation triggers automatic notifications to:
- Mobile application users (push notifications)
- Web dashboard users (real-time updates)
- Email subscribers (for critical maintenance)
- Third-party monitoring systems (via webhooks)

### Monitoring System Integration
- Health status changes trigger monitoring alerts
- Maintenance windows integrated with scheduling systems
- Performance metrics updated based on operational status
- Audit logs created for compliance tracking

### Business Process Integration
- Project management systems check maintenance schedules
- Payroll systems account for system availability
- Safety compliance systems monitor operational status
- Reporting systems track maintenance patterns and impact

## Best Practices

### Status Creation Guidelines
1. **Clear Communication**: Use descriptive titles and detailed descriptions
2. **Accurate Timing**: Provide realistic estimated completion times
3. **Appropriate Classification**: Choose correct health status for operational impact
4. **File Relevance**: Only attach files directly relevant to the status
5. **Update Frequency**: Create regular updates for long-running operations

### Maintenance Management
1. **Pre-Planning**: Create maintenance statuses before work begins
2. **Progress Updates**: Use child statuses for extended operations
3. **Clear Resolution**: Create "OperatingNormally" status when work completes
4. **Documentation**: Include relevant technical details in descriptions

### Emergency Communication
1. **Immediate Creation**: Create emergency statuses as soon as issues are detected
2. **Impact Assessment**: Clearly communicate expected user impact
3. **Regular Updates**: Provide frequent progress updates during resolution
4. **Post-Incident**: Document lessons learned in final status updates

This endpoint serves as the foundation for all platform-wide system health communication and administrative announcements, ensuring operational transparency and effective stakeholder communication across the HongTong construction workforce management platform.