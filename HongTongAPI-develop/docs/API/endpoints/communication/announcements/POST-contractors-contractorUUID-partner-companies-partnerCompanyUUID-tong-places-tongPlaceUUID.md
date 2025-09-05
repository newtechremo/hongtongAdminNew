# POST /v1/announcements/contractors/{contractorUUID}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}

## Overview
Creates a new announcement from a partner company for a specific contractor and construction site (TongPlace). This endpoint enables partner companies to broadcast important information, updates, and notifications to teams working at specific construction sites under contractor oversight.

## Endpoint Details
- **Method**: POST
- **URL**: `/v1/announcements/contractors/{contractorUUID}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}`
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
| `partnerCompanyUUID` | string (UUID v4) | Yes | Unique identifier of the partner company creating the announcement |
| `tongPlaceUUID` | string (UUID v4) | Yes | Unique identifier of the construction site |

## Request Body

### Content-Type: multipart/form-data

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `isPublic` | boolean | Yes | - | Whether the announcement is public (true) or private (false) |
| `announcementType` | string | Yes | Enum: CONTRACTOR_ANNOUNCEMENT, TONG_PLACE_ANNOUNCEMENT, HEAD_QUARTERS_ANNOUNCEMENT | Type of announcement (limited types supported for partner companies) |
| `targetAudienceType` | string | No | Enum: TONG_PLACE_ALL_MEMBER, TONG_PLACE_ALL_MANAGER, EACH_AGENCY, ALL_TONG_PLACE | Target audience for the announcement |
| `eachAgencyParam` | object | No | Required if targetAudienceType is EACH_AGENCY | Agency-specific targeting parameters |
| `eachAgencyParam.uuid` | string (UUID v4) | No | - | UUID of target contractor or partner company |
| `eachAgencyParam.name` | string | No | - | Name of target contractor or partner company |
| `eachAgencyParam.organizationResourceType` | string | No | Enum: Contractor, PartnerCompany | Type of organization resource |
| `eachAgencyParam.targetAudienceType` | string | No | Enum: ALL, ALL_MANAGER, COMMON_MEMBER | Target audience within the agency |
| `title` | string | Yes | Max 100 characters | Announcement title |
| `description` | string | Yes | Max 1000 characters | Announcement content/description |
| `images` | file[] | No | Max 10 images | Array of image files to attach |
| `files` | file[] | No | Max 10 files | Array of additional files to attach |

### Important Notes for Partner Companies
- Partner companies have restricted `announcementType` options
- Certain announcement types (like `HEAD_QUARTERS_ANNOUNCEMENT`) may not be available
- Authorization is based on partner company permission profiles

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
  "authorName": "Jane Smith",
  "authorUUID": "789e0123-e45b-67c8-d901-234567890123",
  "jobTitle": "Partner Company Project Manager",
  "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER", "COMMON_MEMBER", "VIEWER"],
  "isPublic": true,
  "announcementType": "CONTRACTOR_ANNOUNCEMENT",
  "targetAudienceType": "TONG_PLACE_ALL_MEMBER",
  "title": "Equipment Delivery Update",
  "description": "New safety equipment will be delivered tomorrow morning. All team members should be aware of the delivery schedule.",
  "comments": [],
  "images": [
    {
      "_id": "60d5ecb8b392a72b0c567890",
      "fileName": "equipment_photo.jpg",
      "url": "https://s3.amazonaws.com/bucket/equipment_photo.jpg",
      "size": 234567,
      "mimeType": "image/jpeg"
    }
  ],
  "files": [
    {
      "_id": "60d5ecb8b392a72b0c678901",
      "fileName": "delivery_schedule.pdf",
      "url": "https://s3.amazonaws.com/bucket/delivery_schedule.pdf",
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
  "message": "Partner company not found",
  "error": "Not Found"
}
```

## Business Logic

### Permission Validation
1. **Partner Company Profile Check**: Validates user has appropriate permissions for the partner company
2. **Job Title Generation**: Automatically generates job title based on partner company permission profile
3. **Role-Based Access**: Ensures user has proper role within the partner company organization

### File Upload Process
- Files uploaded to S3 private bucket with contractor prefix
- File metadata embedded in announcement document
- Pre-signed URLs generated for secure access

### Authorization Flow
1. Validates JWT token and user authentication
2. Checks partner company permission profile for the requesting user
3. Verifies user has announcement creation permissions
4. Validates contractor and TongPlace relationships

### FCM Notification
- Firebase notifications sent to target audience
- Message includes announcement details and author information
- Delivery based on user permissions and current attendance status

## Usage Examples

### Basic Partner Company Announcement
```bash
curl -X POST \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/partner-companies/987fcdeb-51a2-43e1-b234-567890123456/tong-places/456e7890-e12b-34c5-d678-901234567890' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: multipart/form-data' \
  -F 'title=Material Delivery Notice' \
  -F 'description=Construction materials will be delivered at 2 PM today' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=TONG_PLACE_ALL_MEMBER'
```

### Partner Company Announcement with Attachments
```bash
curl -X POST \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/partner-companies/987fcdeb-51a2-43e1-b234-567890123456/tong-places/456e7890-e12b-34c5-d678-901234567890' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: multipart/form-data' \
  -F 'title=Quality Inspection Report' \
  -F 'description=Please review the attached quality inspection report for Phase 2' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=TONG_PLACE_ALL_MANAGER' \
  -F 'images=@inspection_photo.jpg' \
  -F 'files=@quality_report.pdf'
```

### Targeted Partner Company Announcement
```bash
curl -X POST \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/partner-companies/987fcdeb-51a2-43e1-b234-567890123456/tong-places/456e7890-e12b-34c5-d678-901234567890' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: multipart/form-data' \
  -F 'title=Team-Specific Update' \
  -F 'description=Important update for specific partner company team members' \
  -F 'isPublic=true' \
  -F 'announcementType=CONTRACTOR_ANNOUNCEMENT' \
  -F 'targetAudienceType=EACH_AGENCY' \
  -F 'eachAgencyParam[uuid]=987fcdeb-51a2-43e1-b234-567890123456' \
  -F 'eachAgencyParam[name]=DEF Partners' \
  -F 'eachAgencyParam[organizationResourceType]=PartnerCompany' \
  -F 'eachAgencyParam[targetAudienceType]=ALL'
```

## Implementation Notes

### Partner Company Restrictions
- Limited announcement types compared to contractor announcements
- Cannot create `HEAD_QUARTERS_ANNOUNCEMENT` or certain site-level announcements
- Permissions validated through partner company permission profiles

### File Storage
- Files stored in contractor's private S3 bucket space
- Partner company has read access through permission profiles
- File URLs generated with appropriate access controls

### Permission Profile Requirements
- User must have valid partner company permission profile
- Profile determines available announcement types and targets
- Job title extracted from permission profile for author information

### Validation Rules
1. **Announcement Type Validation**: Certain types restricted for partner companies
2. **Target Audience Validation**: Must have permission to target specific audiences
3. **File Upload Validation**: Standard file size and type restrictions apply
4. **Business Logic Validation**: Partner company must be associated with the contractor and TongPlace

## Related Endpoints
- `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` - Create contractor announcement
- `GET /v1/announcements/contractors/{contractorUUID}/search/page` - Search announcements
- `PATCH /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Update announcement
- `DELETE /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Delete announcement

## Differences from Contractor Announcements
1. **Additional Path Parameter**: Requires `partnerCompanyUUID` in the URL
2. **Permission Validation**: Uses partner company permission profiles instead of contractor profiles
3. **Job Title Resolution**: Job title derived from partner company permission profile
4. **Announcement Type Restrictions**: Some announcement types may not be available
5. **File Storage**: Uses contractor's S3 bucket but with partner company context