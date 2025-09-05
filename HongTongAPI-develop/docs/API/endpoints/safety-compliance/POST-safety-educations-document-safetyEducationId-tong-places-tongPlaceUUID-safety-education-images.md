# POST /v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images

## 1. Endpoint Overview

The Safety Education Image Addition API enables adding photographic evidence and visual documentation to existing safety education documents. This endpoint supports comprehensive safety education compliance by allowing users to upload multiple images that serve as proof of conducted safety training, visual aids for educational content, and documentation for regulatory audit purposes.

**Key Features:**
- Multiple image upload support with size and format validation
- Safety education document integration with image metadata
- S3-based secure storage with construction site-specific file organization
- Image processing and optimization for web and mobile access
- Audit trail maintenance for safety compliance documentation
- Integration with safety education approval workflows
- Support for various image formats (JPEG, PNG, WebP, etc.)
- Automatic image compression and metadata extraction

## 2. HTTP Method & URL

```http
POST /v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images
```

**Path Parameters:**
- `safetyEducationId` (required): MongoDB ObjectId of the safety education document
- `tongPlaceUUID` (required): UUID of the construction site where safety education was conducted

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Required Permissions**: Safety education modification permissions for the document's organization
- **Access Control**: Users must have appropriate contractor or partner company permissions
- **Resource Validation**: System validates document ownership and modification rights

**Permission Matrix:**
| Document Owner Type | Required Permission | Access Level |
|-------------------|-------------------|--------------|
| Contractor Document | Contractor permissions for document's contractor | Full image management access |
| Partner Company Document | Partner company permissions for document's partner company | Full image management access |
| TongPlace Document | TongPlace access permissions | Limited image management access |

## 4. Request Parameters

### Path Parameters
```typescript
{
  safetyEducationId: string; // MongoDB ObjectId, existing safety education document
  tongPlaceUUID: string;     // UUID v4, construction site for file organization
}
```

### Request Body (Multipart Form Data)
```typescript
{
  // Image Files
  safetyEducationImages: File[]; // Required: Array of image files (max 10 files, 5MB each)
}
```

### File Upload Specifications
- **Supported Formats**: JPEG, PNG, WebP, GIF, BMP
- **File Size Limit**: 5MB per individual image file
- **Total Upload Limit**: 50MB total per request (10 images × 5MB max)
- **Image Resolution**: No specific resolution requirements (system handles optimization)
- **File Naming**: Original filenames preserved with timestamp appending

### Validation Rules
- `safetyEducationId` must be valid MongoDB ObjectId format
- `tongPlaceUUID` must be valid UUID v4 format
- Safety education document must exist and be accessible
- User must have modification permissions for the document
- At least one image file must be provided in the request
- Each image file must meet format and size requirements
- Total request size cannot exceed system limits

## 5. Request/Response Examples

### Request Example - Multiple Image Upload
```http
POST /v1/safety-educations/document/60f7b2c8e1b2a3d4e5f6g7h8/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8/safety-education-images
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="safetyEducationImages"; filename="safety-training-session-1.jpg"
Content-Type: image/jpeg

[JPEG image binary data]
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="safetyEducationImages"; filename="safety-equipment-demo.png"
Content-Type: image/png

[PNG image binary data]
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="safetyEducationImages"; filename="training-participants.jpg"
Content-Type: image/jpeg

[JPEG image binary data]
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

### Success Response Example
```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "uploadedImages": [
    {
      "originalName": "safety-training-session-1.jpg",
      "fileName": "contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-training-session-1-20240120-103000.jpg",
      "url": "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-training-session-1-20240120-103000.jpg",
      "sizeInBytes": 2048576,
      "mimeType": "image/jpeg",
      "uploadedAt": "2024-01-20T10:30:00.000Z",
      "imageMetadata": {
        "width": 1920,
        "height": 1080,
        "hasLocationData": false,
        "deviceInfo": "iPhone 12 Pro"
      }
    },
    {
      "originalName": "safety-equipment-demo.png",
      "fileName": "contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-equipment-demo-20240120-103001.png",
      "url": "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-equipment-demo-20240120-103001.png",
      "sizeInBytes": 1536000,
      "mimeType": "image/png",
      "uploadedAt": "2024-01-20T10:30:01.000Z",
      "imageMetadata": {
        "width": 1280,
        "height": 960,
        "hasLocationData": false,
        "deviceInfo": "Samsung Galaxy S21"
      }
    },
    {
      "originalName": "training-participants.jpg",
      "fileName": "contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/training-participants-20240120-103002.jpg",
      "url": "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/training-participants-20240120-103002.jpg",
      "sizeInBytes": 3072000,
      "mimeType": "image/jpeg",
      "uploadedAt": "2024-01-20T10:30:02.000Z",
      "imageMetadata": {
        "width": 2048,
        "height": 1536,
        "hasLocationData": true,
        "deviceInfo": "Canon EOS R5"
      }
    }
  ],
  "totalImagesAdded": 3,
  "totalImageCount": 5,
  "safetyEducationDocument": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7h8",
    "educationCategory": "NORMAL_EDUCATION",
    "educationDate": "2024-01-20T00:00:00.000Z",
    "safetyEducationImages": [
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/existing-image-1.jpg",
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/existing-image-2.jpg",
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-training-session-1-20240120-103000.jpg",
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-equipment-demo-20240120-103001.png",
      "https://s3-private-bucket.amazonaws.com/contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/training-participants-20240120-103002.jpg"
    ],
    "updatedAt": "2024-01-20T10:30:02.000Z"
  }
}
```

### Error Response Examples

**400 Bad Request - No Images Provided**
```json
{
  "statusCode": 400,
  "message": "At least one safety education image must be provided",
  "error": "Bad Request"
}
```

**404 Not Found - Safety Education Document**
```json
{
  "statusCode": 404,
  "message": "Safety education document not found",
  "error": "Not Found"
}
```

**413 Payload Too Large - File Size Exceeded**
```json
{
  "statusCode": 413,
  "message": "Image file size exceeds maximum limit of 5MB",
  "error": "Payload Too Large"
}
```

**422 Unprocessable Entity - Invalid Image Format**
```json
{
  "statusCode": 422,
  "message": "Unsupported image format. Supported formats: JPEG, PNG, WebP, GIF, BMP",
  "error": "Unprocessable Entity"
}
```

## 6. Business Logic

### Safety Education Image Processing Flow
```typescript
// 1. Document validation
const safetyEducation = await this.safetyEducationService.findById(safetyEducationId);
if (!safetyEducation) {
  throw new NotFoundException("Safety education document not found");
}

// 2. Permission validation
const hasPermission = await this.validateImageUploadPermission(
  req.decodedToken.user,
  safetyEducation,
  tongPlaceUUID
);

// 3. File validation and processing
const validatedImages = await this.validateImageFiles(safetyEducationImages);
const processedImages = await Promise.all(
  validatedImages.map(async (image) => {
    const fileKey = this.generateImageFileKey(safetyEducation, image);
    const uploadResult = await this.s3Service.uploadFile(image, fileKey);
    const metadata = await this.extractImageMetadata(image);
    return { ...uploadResult, metadata };
  })
);

// 4. Document update
const updatedImageUrls = [
  ...safetyEducation.safetyEducationImages,
  ...processedImages.map(img => img.url)
];

await this.safetyEducationService.updateImages(safetyEducationId, updatedImageUrls);
```

### Image Organization Strategy
- **File Path Structure**: `{organizationType}/{organizationUUID}/safety-education/{documentId}/{filename}`
- **Timestamp Naming**: Original filename + timestamp to prevent conflicts
- **Metadata Extraction**: Image dimensions, device information, and GPS data (if present)
- **Security Processing**: GPS location data sanitization for privacy protection

### Image Processing Features
- **Format Validation**: Strict validation of supported image formats
- **Size Optimization**: Automatic compression for web and mobile display
- **Thumbnail Generation**: Automatic thumbnail creation for list views
- **Metadata Preservation**: Device and camera information preserved for audit purposes
- **Security Scanning**: Images scanned for malicious content before storage

## 7. Error Handling

### HTTP Status Codes
- **201 Created**: Images successfully uploaded and added to safety education
- **400 Bad Request**: Invalid request parameters or missing image files
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions to modify safety education document
- **404 Not Found**: Safety education document not found
- **413 Payload Too Large**: Image files exceed size limits
- **422 Unprocessable Entity**: Invalid image format or processing errors
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: S3 upload or database update errors
- **503 Service Unavailable**: File upload service temporarily unavailable

### File Processing Errors
1. **Invalid Image Format**: Unsupported file formats rejected
2. **File Size Violations**: Individual images or total upload size exceeded
3. **Corrupted Files**: Damaged or incomplete image files rejected
4. **Storage Quota Exceeded**: Organization storage limits reached
5. **Network Upload Failures**: S3 upload connectivity or timeout issues
6. **Metadata Extraction Errors**: Image metadata processing failures

## 8. Database Operations

### Primary Data Sources
- **MongoDB Collections**:
  - `SafetyEducation`: Main document with image URL array updates
  - `FileUploadLogs`: Upload audit trail and metadata storage
- **AWS S3**: Physical image file storage with organized folder structure

### Document Update Process
```javascript
// MongoDB document update for image URLs
const updateResult = await this.safetyEducationModel.updateOne(
  { _id: ObjectId(safetyEducationId) },
  { 
    $push: { 
      safetyEducationImages: { 
        $each: newImageUrls 
      } 
    },
    $set: { 
      updatedAt: new Date() 
    }
  }
);

// File upload audit logging
await this.fileUploadLogModel.insertMany(
  processedImages.map(img => ({
    safetyEducationId,
    tongPlaceUUID,
    originalFileName: img.originalName,
    storedFileName: img.fileName,
    fileSize: img.sizeInBytes,
    mimeType: img.mimeType,
    uploadedBy: req.decodedToken.user.uuid,
    uploadedAt: new Date(),
    imageMetadata: img.metadata
  }))
);
```

### Image URL Management
```typescript
// S3 URL generation with proper prefix structure
const generateImageUrl = (organizationType: string, organizationUUID: string, documentId: string, fileName: string) => {
  const prefix = organizationType === 'contractor' ? CONTRACTOR_PREFIX : PARTNER_COMPANY_PREFIX;
  return `${prefix}/${organizationUUID}/safety-education/${documentId}/${fileName}`;
};

// Pre-signed URL generation for secure access
const generatePresignedUrl = async (imageUrl: string) => {
  return await this.s3Service.getSignedUrl('getObject', {
    Bucket: process.env.AWS_S3_PRIVATE_BUCKET,
    Key: imageUrl,
    Expires: 3600 // 1 hour expiration
  });
};
```

## 9. Integration Points

### External Services
- **AWS S3**: Secure image storage with construction industry file organization
- **Image Processing Service**: Thumbnail generation and metadata extraction
- **Safety Education Service**: Document management and validation
- **Permission Service**: User permission validation for document modification
- **Audit Service**: Upload activity logging and compliance tracking

### Related APIs
- `DELETE /v1/safety-educations/document/{safetyEducationId}/tong-places/{tongPlaceUUID}/safety-education-images`: Remove images
- `GET /v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}`: View safety education with images
- `POST /v1/safety-educations/document/{safetyEducationId}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/safety-education-images`: Partner company image upload
- `PATCH /v1/safety-educations/document/{safetyEducationId}/...`: Update other document properties

### Workflow Integration
- **Approval Process**: Image additions may trigger re-approval in some workflow configurations
- **Notification System**: Stakeholders notified of image additions to safety education documents
- **Mobile App Sync**: New images synchronized to mobile applications for offline access
- **Dashboard Updates**: Safety education completion metrics updated with visual evidence tracking

## 10. Performance Considerations

### Upload Optimization Strategies
- **Concurrent Upload Processing**: Multiple images processed simultaneously for faster uploads
- **Image Compression**: Automatic compression to reduce storage costs and transfer times
- **CDN Integration**: Images served through CloudFront for global performance optimization
- **Progress Tracking**: Upload progress monitoring for large files or multiple images

### Scalability Factors
- **S3 Storage Scaling**: Unlimited storage capacity with proper folder organization
- **Connection Pool Management**: Efficient database connection handling during high upload volumes
- **Memory Management**: Streaming upload processing to handle large image files efficiently
- **Cache Strategy**: Image metadata and frequently accessed images cached for performance

### Performance Monitoring Metrics
- **Upload Success Rate**: Track successful vs failed image uploads
- **Processing Time**: Monitor image processing and S3 upload duration
- **Storage Utilization**: Track storage usage by organization and construction site
- **Bandwidth Usage**: Monitor data transfer costs and optimization opportunities

## 11. Security & Compliance

### Image Security Measures
- **File Content Validation**: Deep inspection of image files to prevent malicious uploads
- **Metadata Sanitization**: GPS and personal information removal from image metadata
- **Virus Scanning**: Uploaded images scanned for malware before storage
- **Access Control**: Image URLs protected with pre-signed URL authentication

### Privacy Protection
- **Location Data Removal**: GPS coordinates automatically stripped from image metadata
- **Personal Information Protection**: Facial recognition and personal data blurring options
- **Consent Management**: Image usage consent tracking for workers appearing in photos
- **Data Retention Policies**: Automatic image deletion after regulatory retention periods

### Construction Safety Compliance
- **Visual Evidence Documentation**: Images serve as proof of conducted safety training
- **Regulatory Audit Support**: Visual documentation supports safety compliance audits
- **Quality Assurance**: Image evidence ensures safety training quality and completeness
- **Worker Protection**: Visual documentation protects both workers and organizations

### Data Security
- **Encryption in Transit**: All image uploads encrypted during transmission
- **Encryption at Rest**: Images encrypted in S3 storage with organization-specific keys
- **Access Logging**: Complete audit trail of image access and modifications
- **Backup and Recovery**: Images included in disaster recovery and backup procedures

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0