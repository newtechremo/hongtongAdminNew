# File Management System

## Overview
The HongTong API file management system provides comprehensive file operations supporting all business domains through AWS S3 integration with permission-based access controls and CloudFront CDN delivery.

## Architecture Components

### Core Services
- **FilesService**: Core file CRUD operations and database management
- **MulterService**: AWS S3 upload/download operations with Cognito identity management
- **File Entity**: Database entity for file metadata and relationships
- **Permission Profile Services**: Domain-specific file sharing and access control

### Storage Infrastructure
- **AWS S3**: Primary file storage with public and private buckets
- **AWS CloudFront**: CDN for optimized file delivery
- **AWS Cognito Identity**: Secure access for private files
- **MySQL Database**: File metadata, relationships, and permission tracking

## API Endpoints

### Direct File Operations
| Method | Endpoint | Description |
|--------|----------|-------------|
| PATCH | `/v1/files/{fileUUID}` | Update file metadata and get optional profile data |

### Domain-Specific Upload Endpoints
| Domain | Method | Endpoint | Description |
|--------|--------|----------|-------------|
| Profiles | PATCH | `/v1/profiles/update` | Upload profile images, signatures, and documents |
| Contractors | POST | `/v1/contractors/upload-files/{contractorUUID}` | Upload contractor-specific files |
| Partner Companies | Various | Domain-specific endpoints | Partner company file uploads |
| Documents | Various | Document management endpoints | Document file uploads with risk assessment |
| TongPlaces | Various | TongPlace permission endpoints | Site-specific file uploads |
| Announcements | POST | `/v1/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}` | Announcement attachments |
| Employee Feedback | POST | `/v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back` | Feedback file attachments |
| Emergency Sirens | POST | `/v1/emergency-sirens` | Emergency response file uploads |

## File Types and Categories

### Document Categories
```typescript
enum FILE_ENUM {
  // Basic Profile Files
  OTHER_FILE = 'OTHER_FILE',                                    // 기본 프로필 기타 서류 (10개 제한)
  
  // Domain-Specific Files  
  CONTRACTOR_OTHER_FILE = 'CONTRACTOR_OTHER_FILE',              // 시공사 프로필 기타 서류 (10개 제한)
  PARTNER_COMPANY_OTHER_FILE = 'PARTNER_COMPANY_OTHER_FILE',    // 협력사 프로필 기타 서류 (10개 제한)
  TONG_PLACE_OTHER_FILE = 'TONG_PLACE_OTHER_FILE',             // 현장 프로필 기타 서류 (10개 제한)
  
  // Regulatory Documents
  CONSENT_TO_PERSONAL_INFORMATION = 'CONSENT_TO_PERSONAL_INFORMATION',                           // 개인정보 수집 이용 및 제공 동의서
  TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION = 'TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION', // 교육 이수 및 보호구 수령 확인서
  SAFETY_MANAGEMENT_PLEDGE = 'SAFETY_MANAGEMENT_PLEDGE',        // 안전관리 서약서
  HEALTH_QUESTIONNAIRE = 'HEALTH_QUESTIONNAIRE',               // 건강문진표
  
  // Certification Documents
  BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE = 'BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE', // 기초안전보건교육증
  
  // Organization Files
  CONTRACTOR_FILE = 'CONTRACTOR_FILE',                          // 시공사 서류
  PARTNER_COMPANY_FILE = 'PARTNER_COMPANY_FILE',               // 협력사 서류
  TONG_PLACE_FILE = 'TONG_PLACE_FILE'                          // 현장 서류
}
```

### File Limits
- **Basic Profile Other Files**: 10 files maximum
- **Contractor Other Files**: 10 files maximum  
- **Partner Company Other Files**: 10 files maximum
- **TongPlace Other Files**: 10 files maximum
- **Safety Training Certificate**: 1 file per profile
- **Site Registration Documents**: 4 files per profile

## File Upload Patterns

### 1. Multipart Form Data Upload
```typescript
// Example: Profile file upload
@UseInterceptors(FileFieldsInterceptor([
  { name: 'profileImg', maxCount: 1 },
  { name: 'profileImg_thumbnail', maxCount: 1 },
  { name: 'signature', maxCount: 1 },
  { name: 'signature_thumbnail', maxCount: 1 },
  { name: 'otherFiles', maxCount: 10 },
  { name: 'otherFile_thumbnails', maxCount: 10 }
]))
async updateProfile(
  @UploadedFiles() files: FileFieldsType,
  @Body() body: UpdateProfileDto
) {
  // File processing logic
}
```

### 2. S3 Upload Process
```typescript
// Public file upload
const uploadParams = new UploadSingleFileParamsDto({
  bucket: configService.get('S3BUCKET_PUBLIC'),
  file: files.profileImg[0],
  prefix: USER_PREFIX,
  resourceUUID: userUUID
});
const fileUrl = await multerService.uploadPublicFile(uploadParams);

// Private file upload  
const privateParams = new UploadSingleFileParamsDto({
  bucket: configService.get('S3BUCKET_PRIVATE'),
  file: files.signature[0],
  prefix: USER_PREFIX,
  resourceUUID: userUUID
});
const privateUrl = await multerService.uploadPrivateFile(privateParams);
```

### 3. File Metadata Storage
```typescript
// Create file entity
const fileDto = new CreateFileDto({
  name: fileNameConverter(file),
  type: FILE_ENUM.OTHER_FILE,
  url: uploadedUrl,
  thumbnail_url: thumbnailUrl,
  userUUID: userUUID
});
const createdFile = await filesService.createFile(fileDto, queryRunner);
```

## Permission System

### File Access Control
1. **User Ownership**: Files linked to user entities with ownership validation
2. **Profile Association**: Files associated with specific profiles (basic, contractor, partner company, TongPlace)
3. **Permission Profiles**: Role-based access through permission profile entities
4. **Share Permissions**: Granular sharing control across different entity types

### Permission Profile Types
- **FileShareContractorPermissionProfile**: Contractor-level file sharing
- **FileSharePartnerCompanyPermissionProfile**: Partner company file sharing  
- **FileShareTongPlacePermissionProfile**: TongPlace (worksite) file sharing

### Access Patterns
```typescript
// File access through permission profiles
const fileShareTongPlace = await fileShareTongPlacePermissionProfilesService
  .findAllFileShareTongPlacePermissionProfile(
    new FindFileShareDto({ fileUUID: params.fileUUID }),
    queryRunner
  );
```

## Security Features

### AWS S3 Security
- **Bucket Separation**: Public and private buckets for different access levels
- **Cognito Identity**: Secure token-based access for private files
- **IAM Policies**: Fine-grained permissions for bucket operations
- **Encryption**: S3 server-side encryption for data at rest

### Application Security
- **JWT Authentication**: All file operations require valid JWT tokens
- **User Validation**: File ownership verified through user relationships
- **Permission Checks**: Role-based access control before file operations
- **Input Validation**: File type, size, and format validation

### File Validation
```typescript
// File type validation
const allowedMimeTypes = ['image/jpeg', 'image/png', 'application/pdf'];
if (!allowedMimeTypes.includes(file.mimetype)) {
  throw new BadRequestException('Invalid file type');
}

// File size validation  
const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
if (file.size > maxSizeInBytes) {
  throw new BadRequestException('File size exceeds limit');
}
```

## File Storage Structure

### S3 Key Patterns
```
Public Bucket:
  {prefix}/{resourceUUID}/{fieldname}/{timestamp-random}.{ext}
  
Private Bucket:
  {cognitoIdentityId}/{prefix}/{fieldname}/{timestamp-random}.{ext}
  
Example:
  Public:  user/123e4567-e89b-12d3-a456-426614174000/profileImg/1640995200000-456.jpg
  Private: us-east-1:987fcdeb-51a2-43d1-8901-234567890abc/user/signature/1640995200000-789.png
```

### URL Patterns
```
Public Files (CloudFront):
  https://d1rxmfxh2jh1k0.cloudfront.net/{path}
  
Private Files (S3 Direct):
  https://{bucket}.s3.{region}.amazonaws.com/{path}
```

## Performance Optimizations

### Upload Optimization
- **Parallel Processing**: Multiple file uploads processed concurrently
- **Stream Processing**: Large files uploaded via streams to reduce memory usage
- **Thumbnail Generation**: Automatic thumbnail creation for images
- **Progress Tracking**: Upload progress monitoring for large files

### Delivery Optimization  
- **CloudFront CDN**: Global content delivery for public files
- **Presigned URLs**: Temporary access URLs for private files
- **Caching**: Intelligent caching strategies for frequently accessed files
- **Compression**: Automatic file compression for bandwidth optimization

### Database Optimization
- **Selective Loading**: File entities loaded with specific field selections
- **Batch Operations**: Multiple file operations batched for efficiency
- **Index Strategy**: Optimized database indexes for file queries
- **Transaction Management**: Efficient transaction handling for consistency

## Error Handling

### Common Error Scenarios
1. **File Not Found**: Invalid file UUID or deleted files
2. **Access Denied**: Insufficient permissions for file operations
3. **Upload Failures**: S3 connectivity or quota issues
4. **Validation Errors**: Invalid file types or sizes
5. **Storage Quota**: User or organization storage limits exceeded

### Error Response Format
```json
{
  "statusCode": 400,
  "message": "File upload failed: invalid file type",
  "error": "Bad Request",
  "details": {
    "allowedTypes": ["image/jpeg", "image/png", "application/pdf"],
    "receivedType": "text/plain"
  }
}
```

## Monitoring and Analytics

### File Operations Metrics
- Upload success/failure rates
- File access patterns and frequency
- Storage usage by domain and user
- Performance metrics (upload/download times)

### Audit Trail
- File creation, modification, and deletion events
- User access logs for sensitive files
- Permission changes and sharing activities
- System health and error monitoring

## Integration Guidelines

### Client Implementation
1. **Authentication**: Include valid JWT token in all requests
2. **File Validation**: Validate files client-side before upload
3. **Progress Tracking**: Implement upload progress indicators
4. **Error Handling**: Handle all error scenarios gracefully
5. **Retry Logic**: Implement exponential backoff for failed uploads

### API Usage Best Practices
1. **Batch Operations**: Group related file operations when possible
2. **Efficient Queries**: Use specific field selections to reduce payload
3. **Caching**: Cache file metadata to reduce API calls
4. **Connection Pooling**: Reuse connections for multiple operations
5. **Rate Limiting**: Respect API rate limits and implement throttling

## Migration and Backup

### Data Migration
- Batch migration tools for moving files between buckets
- Metadata synchronization during migrations
- Zero-downtime migration strategies
- Rollback procedures for failed migrations

### Backup Strategy
- Daily automated backups of file metadata
- S3 cross-region replication for file content
- Point-in-time recovery capabilities
- Disaster recovery procedures and testing