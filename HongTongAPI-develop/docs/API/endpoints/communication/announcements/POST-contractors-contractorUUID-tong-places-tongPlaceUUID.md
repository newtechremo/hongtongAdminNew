# POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}

## Overview
Creates a new announcement for a specific contractor and construction site (TongPlace). This endpoint enables contractors to broadcast important information, safety notices, and operational updates to their teams working at specific construction sites.

## Endpoint Details
- **Method**: POST
- **URL**: `/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Content-Type**: `multipart/form-data`

## Authentication
- **Required**: Yes
- **Type**: Bearer Token (JWT)
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication
  - `EmergencySirenGuard` - Emergency status check
  - `RoleGuard` - Permission-based access control

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Unique identifier of the contractor organization |
| `tongPlaceUUID` | string (UUID v4) | Yes | Unique identifier of the construction site |

## Request Body

### Content-Type: multipart/form-data

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `partnerCompanyUUID` | string (UUID v4) | No | - | Partner company UUID (not sent for TONG_PLACE_ANNOUNCEMENT or HEAD_QUARTERS_ANNOUNCEMENT types) |
| `isPublic` | boolean | Yes | - | Whether the announcement is public (true) or private (false) |
| `announcementType` | string | Yes | Enum: CONTRACTOR_ANNOUNCEMENT, TONG_PLACE_ANNOUNCEMENT, HEAD_QUARTERS_ANNOUNCEMENT | Type of announcement:<br/>• `CONTRACTOR_ANNOUNCEMENT`: Basic announcement<br/>• `TONG_PLACE_ANNOUNCEMENT`: Site-specific announcement (pinned at top of site announcement list)<br/>• `HEAD_QUARTERS_ANNOUNCEMENT`: Headquarters announcement |
| `targetAudienceType` | string | No | Enum: TONG_PLACE_ALL_MEMBER, TONG_PLACE_ALL_MANAGER, EACH_AGENCY, ALL_TONG_PLACE | Target audience for the announcement:<br/>• `TONG_PLACE_ALL_MEMBER`: All roles at the site<br/>• `TONG_PLACE_ALL_MANAGER`: Only managers at the site<br/>• `EACH_AGENCY`: Specific agency (contractor/partner company)<br/>• `ALL_TONG_PLACE`: All sites under contractor |
| `eachAgencyParam` | object | No | Required if targetAudienceType is EACH_AGENCY | Agency-specific targeting parameters |
| `eachAgencyParam.uuid` | string (UUID v4) | No | - | UUID of target contractor or partner company |
| `eachAgencyParam.name` | string | No | - | Name of target contractor or partner company |
| `eachAgencyParam.organizationResourceType` | string | No | Enum: Contractor, PartnerCompany | Type of organization resource |
| `eachAgencyParam.targetAudienceType` | string | No | Enum: ALL, ALL_MANAGER, COMMON_MEMBER | Target audience within the agency |
| `title` | string | Yes | Max 100 characters | Announcement title |
| `description` | string | Yes | Max 1000 characters | Announcement content/description |
| `images` | file[] | No | Max 10 images | Array of image files to attach |
| `files` | file[] | No | Max 10 files | Array of additional files to attach |

### Enum Values

**AnnouncementType**:
- `CONTRACTOR_ANNOUNCEMENT`: Basic announcement
- `TONG_PLACE_ANNOUNCEMENT`: Site announcement (pinned to top of site announcement list)
- `HEAD_QUARTERS_ANNOUNCEMENT`: Headquarters announcement

**TargetAudienceType**:
- `TONG_PLACE_ALL_MEMBER`: All members at the site (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER)
- `TONG_PLACE_ALL_MANAGER`: All managers at the site (OWNER, CO_OWNER, MANAGER)
- `EACH_AGENCY`: Specific agency targeting
- `ALL_TONG_PLACE`: All sites under the contractor

**EachAgencyTargetAudienceType**:
- `ALL`: All members in the agency
- `ALL_MANAGER`: Only managers in the agency
- `COMMON_MEMBER`: Only workers in the agency

## Response

### Success Response (201 Created)

```json
{
  "_id": "60d5ecb8b392a72b0c123456",
  "contractor": {
    "_id": "60d5ecb8b392a72b0c789012",
    "name": "ABC Construction",
    "uuid": "123e4567-e89b-12d3-a456-426614174000"
  },
  "partnerCompany": {
    "_id": "60d5ecb8b392a72b0c345678",
    "name": "DEF Partners",
    "uuid": "987fcdeb-51a2-43e1-b234-567890123456"
  },
  "tongPlace": {
    "_id": "60d5ecb8b392a72b0c901234",
    "name": "Downtown Office Complex",
    "uuid": "456e7890-e12b-34c5-d678-901234567890"
  },
  "authorName": "John Doe",
  "authorUUID": "789e0123-e45b-67c8-d901-234567890123",
  "jobTitle": "Site Manager",
  "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER"],
  "isPublic": true,
  "announcementType": "CONTRACTOR_ANNOUNCEMENT",
  "targetAudienceType": "TONG_PLACE_ALL_MANAGER",
  "title": "Safety Meeting Tomorrow",
  "description": "Mandatory safety meeting for all managers at 9 AM in the main conference room.",
  "comments": [],
  "images": [
    {
      "_id": "60d5ecb8b392a72b0c567890",
      "fileName": "safety_diagram.jpg",
      "url": "https://s3.amazonaws.com/bucket/safety_diagram.jpg",
      "size": 234567,
      "mimeType": "image/jpeg"
    }
  ],
  "files": [
    {
      "_id": "60d5ecb8b392a72b0c678901",
      "fileName": "safety_checklist.pdf",
      "url": "https://s3.amazonaws.com/bucket/safety_checklist.pdf",
      "size": 145678,
      "mimeType": "application/pdf"
    }
  ],
  "createdAt": "2023-12-01T10:00:00Z",
  "updatedAt": "2023-12-01T10:00:00Z"
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request: unsupported announcement type. You can create this type announcement when if you are a Contractor Owner with other API",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found",
  "error": "Not Found"
}
```

## Business Logic

### File Upload Process
1. **Image Files**: Uploaded to S3 private bucket with contractor prefix
2. **Document Files**: Uploaded to S3 private bucket with contractor prefix
3. **File Validation**: Size and type constraints applied
4. **URL Generation**: Pre-signed URLs generated for file access

### Permission Resolution
- Target permissions are automatically calculated based on `targetAudienceType`
- For `TONG_PLACE_ALL_MEMBER`: All user types except ADMIN
- For `TONG_PLACE_ALL_MANAGER`: OWNER, CO_OWNER, MANAGER
- For `EACH_AGENCY`: Calculated based on `eachAgencyParam.targetAudienceType`

### FCM Notification
- Firebase Cloud Messaging notifications are sent to target audience
- Notification includes announcement title and author information
- Delivery based on user permissions and attendance status

## Usage Examples

### Basic Announcement
```bash
curl -X POST \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e12b-34c5-d678-901234567890' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: multipart/form-data' \
  -F 'title=Daily Safety Briefing' \
  -F 'description=All team members must attend the morning safety briefing' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=TONG_PLACE_ALL_MEMBER'
```

### Announcement with Files
```bash
curl -X POST \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e12b-34c5-d678-901234567890' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: multipart/form-data' \
  -F 'title=Updated Safety Protocols' \
  -F 'description=Please review the updated safety protocols attached' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=TONG_PLACE_ALL_MANAGER' \
  -F 'images=@safety_diagram.jpg' \
  -F 'files=@safety_protocols.pdf'
```

### Agency-Specific Announcement
```bash
curl -X POST \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e12b-34c5-d678-901234567890' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: multipart/form-data' \
  -F 'title=Partner Company Meeting' \
  -F 'description=Quarterly review meeting for partner company managers' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=EACH_AGENCY' \
  -F 'eachAgencyParam[uuid]=987fcdeb-51a2-43e1-b234-567890123456' \
  -F 'eachAgencyParam[name]=DEF Partners' \
  -F 'eachAgencyParam[organizationResourceType]=PartnerCompany' \
  -F 'eachAgencyParam[targetAudienceType]=ALL_MANAGER'
```

## Implementation Notes

### Constraints
- Title: Maximum 100 characters
- Description: Maximum 1000 characters
- Images: Maximum 10 files
- Files: Maximum 10 files
- File uploads are stored in private S3 bucket

### Permission Validation
- User must have appropriate role permissions for the contractor
- Emergency siren status is checked before allowing announcement creation
- System health status is verified

### Data Storage
- Announcements are stored in MongoDB
- File metadata is embedded in the announcement document
- Actual files are stored in AWS S3 with private access

### Real-time Features
- WebSocket notifications sent to connected users
- FCM push notifications delivered to mobile devices
- Comment system supports real-time updates

## Related Endpoints
- `GET /v1/announcements/contractors/{contractorUUID}/search/page` - Search announcements
- `PATCH /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Update announcement
- `DELETE /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Delete announcement