# PATCH /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}

## Overview
Updates an existing announcement with new information. This endpoint allows modification of announcement details including title, description, target audience, and announcement type while preserving the original creation metadata and file attachments.

## Endpoint Details
- **Method**: PATCH
- **URL**: `/v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}`
- **Content-Type**: `application/json`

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
| `announcementId` | string (MongoDB ObjectId) | Yes | Unique identifier of the announcement to update |

## Request Body

### Content-Type: application/json

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `isPublic` | boolean | No | - | Whether the announcement is public (true) or private (false) |
| `announcementType` | string | No | Enum: CONTRACTOR_ANNOUNCEMENT, TONG_PLACE_ANNOUNCEMENT, HEAD_QUARTERS_ANNOUNCEMENT | Type of announcement |
| `targetAudienceType` | string | No | Enum: TONG_PLACE_ALL_MEMBER, TONG_PLACE_ALL_MANAGER, EACH_AGENCY, ALL_TONG_PLACE | Target audience for the announcement |
| `eachAgencyParam` | object | No | Required if targetAudienceType is EACH_AGENCY | Agency-specific targeting parameters |
| `eachAgencyParam.uuid` | string (UUID v4) | No | - | UUID of target contractor or partner company |
| `eachAgencyParam.name` | string | No | - | Name of target contractor or partner company |
| `eachAgencyParam.organizationResourceType` | string | No | Enum: Contractor, PartnerCompany | Type of organization resource |
| `eachAgencyParam.targetAudienceType` | string | No | Enum: ALL, ALL_MANAGER, COMMON_MEMBER | Target audience within the agency |
| `title` | string | No | Max 100 characters | Updated announcement title |
| `description` | string | No | Max 1000 characters | Updated announcement content/description |

### Update Rules
- **Partial Updates**: Only provided fields are updated
- **Null/Empty Values**: Fields set to null or empty strings will update the announcement
- **Validation**: All provided values must pass validation constraints
- **Permission Recalculation**: Target permissions are automatically recalculated based on `targetAudienceType`

## Response

### Success Response (200 OK)

```json
{
  "_id": "60d5ecb8b392a72b0c123456",
  "contractor": {
    "_id": "60d5ecb8b392a72b0c789012",
    "name": "ABC Construction",
    "uuid": "123e4567-e89b-12d3-a456-426614174000"
  },
  "tongPlace": {
    "_id": "60d5ecb8b392a72b0c901234",
    "name": "Downtown Office Complex",
    "uuid": "456e7890-e12b-34c5-d678-901234567890"
  },
  "authorName": "John Doe",
  "authorUUID": "789e0123-e45b-67c8-d901-234567890123",
  "jobTitle": "Site Manager",
  "targetPermissions": ["OWNER", "CO_OWNER", "MANAGER", "COMMON_MEMBER", "VIEWER"],
  "isPublic": true,
  "announcementType": "CONTRACTOR_ANNOUNCEMENT",
  "targetAudienceType": "TONG_PLACE_ALL_MEMBER",
  "title": "Updated: Safety Meeting Tomorrow",
  "description": "Updated description: Mandatory safety meeting for all team members at 9 AM in the main conference room. Please bring safety equipment.",
  "comments": ["60d5ecb8b392a72b0c567890"],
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
  "updatedAt": "2023-12-01T14:30:00Z"
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed: title exceeds maximum length",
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
  "message": "Forbidden: Insufficient permissions to update announcement",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Announcement not found",
  "error": "Not Found"
}
```

## Business Logic

### Update Permissions
- **Role Validation**: User must have appropriate role permissions for the contractor
- **Author Check**: Typically only the author or users with elevated permissions can update
- **Content Validation**: All updated content must pass validation rules

### Automatic Recalculation
1. **Target Permissions**: Automatically recalculated when `targetAudienceType` changes
2. **Public Status**: Set to `true` automatically (business rule)
3. **Agency Parameters**: Processed when `targetAudienceType` is `EACH_AGENCY`

### Transaction Safety
- **Database Transaction**: Update operations wrapped in MongoDB transaction
- **Rollback Support**: Automatic rollback on validation or operation failure
- **Consistency**: Ensures data consistency during update operations

### Notification Impact
- **FCM Notifications**: Updated announcements may trigger new notifications
- **Target Audience Changes**: Notifications sent to new target audiences
- **Real-time Updates**: WebSocket notifications for connected users

## Usage Examples

### Update Title and Description
```bash
curl -X PATCH \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e12b-34c5-d678-901234567890/announcements/60d5ecb8b392a72b0c123456' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "Updated: Safety Meeting Tomorrow",
    "description": "Updated mandatory safety meeting for all team members at 9 AM."
  }'
```

### Change Target Audience
```bash
curl -X PATCH \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e12b-34c5-d678-901234567890/announcements/60d5ecb8b392a72b0c123456' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "targetAudienceType": "TONG_PLACE_ALL_MEMBER"
  }'
```

### Update Announcement Type
```bash
curl -X PATCH \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e12b-34c5-d678-901234567890/announcements/60d5ecb8b392a72b0c123456' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "announcementType": "TONG_PLACE_ANNOUNCEMENT",
    "title": "Updated Site-Wide Announcement"
  }'
```

### Update with Agency Targeting
```bash
curl -X PATCH \
  'https://api.example.com/v1/announcements/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e12b-34c5-d678-901234567890/announcements/60d5ecb8b392a72b0c123456' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "targetAudienceType": "EACH_AGENCY",
    "eachAgencyParam": {
      "uuid": "987fcdeb-51a2-43e1-b234-567890123456",
      "name": "DEF Partners",
      "organizationResourceType": "PartnerCompany",
      "targetAudienceType": "ALL_MANAGER"
    }
  }'
```

## Implementation Notes

### File Management
- **Existing Files**: File attachments are preserved during updates
- **File Updates**: Use separate endpoints for adding/removing files
- **URL Validity**: File URLs remain valid after announcement updates

### Validation Rules
- **Field Constraints**: Same validation rules as creation apply to updates
- **Business Rules**: Announcement type restrictions may apply based on user role
- **Data Integrity**: Related data (comments, files) maintained during updates

### Performance Considerations
- **Selective Updates**: Only modified fields are updated in the database
- **Index Updates**: Search indexes updated to reflect changes
- **Cache Invalidation**: Relevant caches cleared after successful updates

### Audit Trail
- **Update Timestamp**: `updatedAt` field automatically updated
- **Change Tracking**: System may log what specific fields were changed
- **Version History**: Previous versions may be maintained for audit purposes

## Field Update Behavior

| Field | Behavior | Notes |
|-------|----------|-------|
| `title` | Direct update | Validates length constraints |
| `description` | Direct update | Validates length constraints |
| `isPublic` | Always set to `true` | Business rule override |
| `announcementType` | Direct update | May require elevated permissions |
| `targetAudienceType` | Triggers permission recalculation | Updates `targetPermissions` |
| `eachAgencyParam` | Conditional processing | Only processed if `targetAudienceType` is `EACH_AGENCY` |

## Related Endpoints
- `POST /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` - Create announcement
- `DELETE /v1/announcements/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/announcements/{announcementId}` - Delete announcement
- `GET /v1/announcements/contractors/{contractorUUID}/announcements/{announcementId}/page` - Get announcement details
- File management endpoints for updating attachments

## Best Practices

### Update Strategy
1. **Minimal Updates**: Only send fields that need to be changed
2. **Validation First**: Validate changes client-side before sending
3. **User Confirmation**: Confirm significant changes like target audience modifications
4. **Error Handling**: Implement proper error handling for validation failures

### User Experience
1. **Real-time Updates**: Update UI immediately on successful response
2. **Optimistic Updates**: Consider optimistic UI updates with rollback capability
3. **Change Indicators**: Show users what fields have been modified
4. **Notification Management**: Inform users about notification implications of changes