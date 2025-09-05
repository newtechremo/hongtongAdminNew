# Remove Images from TongPlace TBM Document

Removes a specific image from an existing TBM (Tool Box Meeting) assessment document for a TongPlace. This endpoint allows removing visual documentation that may have been incorrectly uploaded or is no longer relevant.

## Endpoint

```
DELETE /documents/tong-places/:tongPlaceUUID/tbm-assessments/:documentId/tbm-images
```

## Description

This endpoint removes a specific image from an existing TBM assessment document for a TongPlace. Image removal might be necessary when incorrect images are uploaded, when images become irrelevant due to changing conditions, or for compliance reasons. The operation permanently deletes the image from both the document and the S3 storage.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace containing the TBM document |
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the TBM document to update |

## Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tbmImage` | string | Yes | S3 URL of the image to be removed from the TBM document |

## Request Body

This endpoint does not require a request body.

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
    tbmImages: Array<{                    // Remaining TBM images (after removal)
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
    updatedAt: string;                    // Last update time (updated with image removal)
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Image removal validation failed",
  "error": "Bad Request",
  "details": [
    "Invalid image URL format",
    "Missing tbmImage query parameter",
    "Image URL does not match expected format"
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
  "message": "TBM document or image not found",
  "error": "Not Found",
  "details": [
    "TBM document with specified ID not found",
    "Image with specified URL not found in document"
  ]
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Cannot remove image from locked TBM document",
  "error": "Conflict"
}
```

## Business Rules

### Document State Requirements
1. **Active Document**: TBM document must be in active state (not deleted)
2. **Edit Permissions**: User must have edit permissions for the TongPlace
3. **Document Lock**: Cannot remove images from locked documents (certain approval states)
4. **Image Existence**: Image must exist in the document before removal

### Image Removal Constraints
1. **Valid Image URL**: Must provide valid S3 URL that exists in the document
2. **Permission Check**: User must have permission to modify the specific TBM document
3. **Audit Requirements**: Removal is logged for audit purposes
4. **Data Integrity**: Ensures referential integrity after image removal

### Permanent Deletion
1. **S3 Storage**: Image is permanently deleted from S3 storage
2. **Document Update**: Document is updated to remove image reference
3. **No Recovery**: Deleted images cannot be recovered (permanent operation)
4. **Atomic Operation**: Both database and S3 operations must succeed or both fail

## Integration Points

### File Management System
- **S3 Deletion**: Image permanently deleted from private S3 bucket
- **Metadata Cleanup**: All file metadata removed from system
- **Audit Logging**: Deletion operation logged with user attribution
- **Transaction Safety**: Database and S3 operations wrapped in transaction

### Document Management
- **Version Update**: Document version updated to reflect change
- **Integrity Checks**: Ensures document remains valid after image removal
- **Reference Cleanup**: All internal references to image are cleaned up

### Notification System
- **Update Notifications**: Stakeholders notified of document modifications
- **Real-time Sync**: Connected applications receive updated document state
- **Audit Alerts**: Security/audit systems notified of image deletions

## Usage Examples

### Remove Specific Image by URL

```bash
curl -X DELETE "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab/tbm-images?tbmImage=https://s3.amazonaws.com/private-bucket/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-images/image-123.jpg" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Remove Incorrectly Uploaded Image

```bash
curl -X DELETE "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab/tbm-images?tbmImage=https://s3.amazonaws.com/private-bucket/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-images/wrong-image-456.png" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Remove Outdated Safety Photo

```bash
curl -X DELETE "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-assessments/60f5e8b8c8a5d123456789ab/tbm-images?tbmImage=https://s3.amazonaws.com/private-bucket/tong-places/123e4567-e89b-12d3-a456-426614174000/tbm-images/outdated-setup-789.jpg" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

## Notes

### When to Remove Images

1. **Incorrect Upload**: Images uploaded by mistake or to wrong document
2. **Privacy Concerns**: Images containing sensitive or private information
3. **Quality Issues**: Blurry, unclear, or poor-quality images
4. **Relevance**: Images that become irrelevant due to changing conditions
5. **Compliance**: Regulatory requirements to remove certain images
6. **Storage Management**: Cleanup of unnecessary images to manage storage

### Important Considerations

#### Permanent Operation
- **No Undo**: Image removal is permanent and cannot be undone
- **S3 Deletion**: Image is immediately deleted from S3 storage
- **Data Loss**: All image data is permanently lost
- **Confirmation**: Consider implementing confirmation dialogs in client applications

#### Audit Trail
- **Complete Logging**: Full audit trail of who removed what and when
- **Compliance**: Audit logs support compliance and regulatory requirements
- **Security**: Helps identify unauthorized or suspicious deletions
- **Recovery Info**: Audit logs contain metadata about deleted images (not the images themselves)

### Best Practices

1. **Confirmation**: Always confirm intention before removing images
2. **Backup Strategy**: Consider backup procedures for critical images before removal
3. **Alternative Actions**: Consider moving images to different documents instead of deletion
4. **Documentation**: Document reasons for image removal in notes or comments
5. **Batch Operations**: For removing multiple images, consider the impact on document state

### Technical Implementation Details

#### Transaction Handling
- **Atomic Operations**: Database update and S3 deletion happen atomically
- **Rollback Support**: If either operation fails, the entire operation rolls back
- **Consistency**: Ensures data consistency between database and file storage
- **Error Recovery**: Robust error handling for partial failure scenarios

#### Performance Considerations
- **S3 Operation**: S3 deletion may take time, especially for large images
- **Database Update**: Document update is generally fast
- **Network Dependency**: Requires stable network connection to S3
- **Concurrent Access**: Handles concurrent modifications to same document

### Security Considerations

- **Permission Validation**: Strict validation of user permissions
- **URL Validation**: Ensures provided URL belongs to the specified document
- **Access Control**: Respects TongPlace-level access controls
- **Audit Compliance**: Full audit trail for security and compliance requirements