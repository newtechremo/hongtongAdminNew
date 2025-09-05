# Add Images to TongPlace TBM Document

Adds images to an existing TBM (Tool Box Meeting) assessment document for a TongPlace. This endpoint allows adding visual documentation to TBM documents after they have been created.

## Endpoint

```
PATCH /documents/tong-places/:tongPlaceUUID/tbm-assessments/:documentId/tbm-images
```

## Description

This endpoint adds images to an existing TBM assessment document for a specific TongPlace. Images can include safety setup photos, hazard documentation, equipment inspection photos, or any other visual information relevant to the TBM session. This functionality supports the iterative nature of TBM documentation where images may be added throughout the workday.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace containing the TBM document |
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the TBM document to update |

## Request Body

**Content-Type**: `multipart/form-data`

### File Upload Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `tbm_images` | File | Yes | Single image file to add to the TBM document |

### Body Fields

The request body includes an empty body object (AddTBMImageBodyDto) which is currently unused but maintained for consistency with the API structure.

### File Upload Validation

- **File Count**: Only one image can be added per request
- **Supported Formats**: Common image formats (JPEG, PNG, GIF, etc.)
- **File Size**: Individual file size limits apply based on system configuration
- **Security**: Files are scanned for malware and validated for type
- **Storage**: Images are stored in private S3 bucket with restricted access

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
    tbmImages: Array<{                    // All TBM images (including newly added)
      _id: string;
      url: string;                        // S3 URL for the image
      filename: string;                   // Original filename
      mimetype: string;                   // File MIME type
      size: number;                       // File size in bytes
      uploadedAt: string;                 // Upload timestamp
    }>;
    notes?: Array<{                       // TBM notes
      _id: string;
      text: string;
      authorUUID: string;
    }>;
    aChaAccidents?: Array<{               // Near-miss/accident information
      _id: string;
      text: string;
      authorUUID: string;
    }>;
    riskAssessmentConfirmedList?: Array<{ // Worker confirmations
      // Confirmation details
    }>;
    riskAssessmentUnConfirmedList?: Array<{ // Pending worker confirmations
      // Unconfirmed worker details
    }>;
    deletedAt?: string;                   // Soft delete timestamp
    createdAt: string;                    // Document creation time
    updatedAt: string;                    // Last update time (updated with image addition)
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Image upload validation failed",
  "error": "Bad Request",
  "details": [
    "Invalid image format",
    "File size exceeds maximum limit",
    "No image file provided"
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
  "message": "Insufficient permissions to modify TBM document",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "TBM document not found",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "TBM document is locked for editing",
  "error": "Conflict"
}
```

#### 413 Payload Too Large
```json
{
  "statusCode": 413,
  "message": "Image file size exceeds limit",
  "error": "Payload Too Large"
}
```

## Business Rules

### Document State Requirements
1. **Active Document**: TBM document must be in active state (not deleted)
2. **Edit Permissions**: User must have edit permissions for the TongPlace
3. **Approval State**: Images can be added to approved or unapproved documents
4. **Document Lock**: Some documents may be locked for editing after approval

### Image Addition Constraints
1. **Single Image**: Only one image can be added per request
2. **File Format**: Must be a valid image format
3. **Size Limits**: Must comply with system file size limits
4. **Duplicate Prevention**: System may check for duplicate images (optional)

### Storage and Security
1. **Private Storage**: Images stored in private S3 bucket
2. **Access Control**: Image access tied to TongPlace permissions
3. **Audit Trail**: Image addition is logged and tracked
4. **Retention**: Images follow document retention policies

## Integration Points

### File Management System
- **S3 Storage**: Images uploaded to private S3 bucket with TongPlace prefix
- **URL Generation**: Secure, time-limited URLs generated for image access
- **Metadata Tracking**: Complete file metadata stored with document
- **Backup**: Automatic backup and versioning in S3

### Audit System
- **Change Logging**: Image additions logged in audit trail
- **User Attribution**: Image uploads attributed to specific users
- **Timestamp Tracking**: Precise timing of image additions
- **Version Control**: Document version updated with image changes

### Notification System
- **Update Notifications**: Stakeholders notified of document updates
- **Mobile Sync**: Mobile applications receive updated document data
- **Real-time Updates**: WebSocket notifications for real-time collaboration

## Usage Examples

### Add Safety Setup Photo

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab/tbm-images" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -F "tbm_images=@/path/to/safety-setup-photo.jpg"
```

### Add Equipment Inspection Photo

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab/tbm-images" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -F "tbm_images=@/path/to/crane-inspection.png"
```

### Add Hazard Documentation Photo

```bash
curl -X PATCH "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab/tbm-images" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -F "tbm_images=@/path/to/hazard-area-photo.jpeg"
```

## Notes

### Best Practices for TBM Images

1. **Documentation Purpose**: Each image should serve a clear documentation purpose
2. **Quality Standards**: Use clear, well-lit images that effectively communicate safety information
3. **Timing**: Add images as close to real-time as possible during TBM sessions
4. **Context**: Consider adding notes to provide context for images

### Technical Considerations

- **Mobile Optimization**: Endpoint optimized for mobile users in field conditions
- **Async Processing**: Image upload and processing handled asynchronously
- **Error Recovery**: Robust error handling for network issues in field environments
- **Compression**: Consider image compression for mobile data efficiency

### Use Cases

1. **Safety Equipment Setup**: Document proper setup of safety equipment
2. **Hazard Identification**: Visual documentation of identified hazards
3. **Equipment Inspection**: Photos of equipment inspection results
4. **Work Progress**: Before/after photos of work areas
5. **Compliance Documentation**: Evidence of regulatory compliance
6. **Training Materials**: Images for future TBM sessions and training

### Integration with Mobile Apps

- **Camera Integration**: Direct camera capture from mobile apps
- **Offline Support**: Queue images for upload when connectivity is restored
- **GPS Integration**: Optional GPS tagging for location-specific images
- **Batch Operations**: Support for adding multiple images efficiently

### Compliance and Legal Considerations

- **Evidence Documentation**: Images may serve as legal evidence in case of incidents
- **Privacy Protection**: Ensure worker privacy in photos
- **Regulatory Compliance**: Images may be required for regulatory documentation
- **Retention Policies**: Follow organizational and legal retention requirements