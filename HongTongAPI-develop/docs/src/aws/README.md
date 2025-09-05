# AWS Module - Complete Analysis

## Overview

The AWS module provides comprehensive cloud service integration for the 현장통 (HongTong) application, offering file storage, email services, and user authentication through AWS services. This is a P0 critical infrastructure component that handles all external cloud operations and integrations.

## Component Purpose

**Primary Functions:**
- **S3 File Storage**: Public and private file upload, download, and management
- **SES Email Service**: Transactional email sending with templates
- **Cognito Identity**: User authentication and temporary token generation
- **Multer Integration**: File upload handling with AWS S3 backend
- **Security Management**: IAM-based access control and file permissions

## Technical Architecture

### Module Structure
```
src/aws/
├── aws.module.ts                           # Global AWS module definition
├── ses.service.ts                          # Email service implementation
├── s3.provider.ts                          # S3 client factory
├── ses.provider.ts                         # SES client factory  
├── cognito.provider.ts                     # Cognito client factory
├── multerStorageService/
│   ├── MulterStorageService.ts             # Core file operations service
│   ├── constants/
│   │   └── prefix-constant.ts              # File prefix constants
│   ├── dto/
│   │   ├── upload-file-params.dto.ts       # Upload operation DTOs
│   │   ├── delete-file-params.dto.ts       # Delete operation DTOs
│   │   └── copy-file-params.dto.ts         # Copy operation DTOs
│   └── file-filter.ts                      # File validation filters
├── dto/
│   └── generate-mail-template-welcome.dto.ts # Email template DTOs
├── email-templates/
│   └── send-sales-manager-welcome.ts       # Email template generators
├── responses/
│   └── sendRawEmailCommandOutput.success.response.ts # SES response types
├── generateObjectKey.ts                    # S3 key generation utilities
├── multerModule.ts                         # Multer configuration
└── multerStorageFactory.ts                 # Multer storage factory
```

### Dependencies

**Internal Dependencies:**
- `../constants/ProvideConstants` - Injection tokens (`S3`, `SES`, `COGNITO_IDENTITY`)
- `../constants/ErrorDescriptionConstants` - Error message constants
- `../constants/FileMimeConstants` - MIME type mappings
- `../handler/files/schemas/` - File schema definitions
- `../utils/fileNameConverter` - File name processing utilities

**External Dependencies:**
- `@aws-sdk/client-s3` v3.306.0 - S3 operations
- `@aws-sdk/client-ses` v3.316.0 - Email services
- `@aws-sdk/client-cognito-identity` v3.310.0 - Authentication
- `@aws-sdk/s3-request-presigner` v3.338.0 - Signed URL generation
- `multer-s3` v3.0.1 - S3 file upload integration
- `nodemailer` v6.10.1 - Email composition
- `libphonenumber-js` v1.10.37 - Phone number formatting

## Core Implementation Details

### 1. AWS Module (aws.module.ts)

```typescript
@Global()
@Module({
  providers: [
    ...s3Provider,
    ...cognitoProvider,
    sesProvider,
    MulterService,
    SESService,
  ],
  exports: [
    ...s3Provider,
    ...cognitoProvider,
    sesProvider,
    MulterService,
    SESService,
  ],
})
export class AwsModule {}
```

**Key Features:**
- **Global Module**: Available application-wide without explicit import
- **All AWS Services**: Centralized provider for S3, SES, and Cognito
- **File Operations**: Comprehensive file management through MulterService

### 2. S3 Provider (s3.provider.ts)

```typescript
export const s3Provider = [
  {
    provide: S3,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
      return new s3({
        apiVersion: '2006-03-01',
        region: configService.get('S3BUCKET_REGION'),
        credentials: fromEnv(),
      });
    },
  },
];
```

**Configuration:**
- **API Version**: `2006-03-01` (stable S3 API)
- **Region**: Configurable via `S3BUCKET_REGION`
- **Credentials**: Automatic AWS credential resolution
- **Authentication**: Uses IAM roles or environment variables

### 3. SES Service (ses.service.ts)

#### Core Email Functions

**sendWelcomeSalesPartnerEmail(params, configService)**
- **Purpose**: Send welcome email to new sales partners
- **Template**: Korean language welcome message
- **Features**: HTML email with fallback text

**sendReferralCodeSalesPartnerEmail(params, configService)**
- **Purpose**: Notify sales partners of referral code registration
- **Template**: Referral code notification in Korean
- **Integration**: Links to sales manager system

**sendResetTemporaryPasswordEmailToSalesManager(params, configService)**
- **Purpose**: Send temporary password reset emails
- **Features**: 
  - Phone number formatting with `libphonenumber-js`
  - Dynamic host URL integration
  - Contact information inclusion

**sendEmailOwnerShipCheckEmailToSalesManagerForResetPassword(params, configService)**
- **Purpose**: Email ownership verification for password reset
- **Security**: Verification link generation
- **Integration**: API endpoint integration for verification

#### Email Composition Pattern
```typescript
const mailComposer = new MailComposer({
  from: `"현장통2.0" <${tongPeopleNoReplyEmail}>`,
  to: params.salesPartnerEmail,
  subject: '한국어 제목',
  html: htmlContent,
  text: '이메일을 HTML 형식으로 보지 못할 경우, 웹 브라우저에서 확인해 주세요.',
});
```

### 4. MulterStorageService (MulterStorageService.ts)

#### File Operation Categories

**Public File Operations:**
- `uploadPublicFile()` - CloudFront-optimized public uploads
- `deletePublicFile()` - Public file cleanup with CloudFront URL handling

**Private File Operations:**
- `uploadPrivateFile()` - Cognito Identity-secured uploads
- `uploadPrivateFileReturnDefaultFilePropsType()` - Upload with metadata
- `deletePrivateFile()` - Secure private file deletion
- `copyPrivateFile()` - Server-side file copying

**Specialized Operations:**
- `uploadFileWithReplacePrefixOriginalName()` - Prefix-based file naming
- `uploadFilesInCreateWorkPlanDocument()` - Bulk document upload
- `uploadExtensionNotLimitedWithOriginalNamePublicFile()` - Flexible public upload
- `uploadExtensionNotLimitedWithOriginalNamePrivateFile()` - Flexible private upload

#### Security Implementation

**Cognito Identity Integration:**
```typescript
const getOpenIdTokenForDeveloperIdentityCommand =
  new GetOpenIdTokenForDeveloperIdentityCommand({
    IdentityPoolId,
    Logins: {
      [cognitoDevProviderName]: `${params.resourceUUID}/${params.prefix}`,
    },
    TokenDuration: 15 * 60, // 15 minutes
  });
```

**File Path Security:**
- **Private Files**: `${IdentityId}/${prefix}/${fieldname}/${filename}`
- **Public Files**: `${prefix}/${resourceUUID}/${fieldname}/${filename}`
- **Identity Isolation**: Each resource gets unique Cognito identity

#### CloudFront Integration
```typescript
const urlObject = new URL(s3Url);
urlObject.hostname = this.PUBLIC_CLOUD_FRONT_URL; // 'd1rxmfxh2jh1k0.cloudfront.net'
```

**CDN Benefits:**
- **Global Distribution**: Fast content delivery worldwide
- **Cost Optimization**: Reduced S3 bandwidth costs
- **Caching**: Edge location caching for static files

## Business Logic and Rules

### 1. File Access Control

**Public Files:**
- Accessible via CloudFront CDN
- No authentication required
- Optimized for web delivery
- Used for: logos, public documents, marketing materials

**Private Files:**
- Cognito Identity-based access control
- 15-minute token expiration
- Resource-specific isolation
- Used for: contracts, personal documents, sensitive data

### 2. Email Service Rules

**Sales Partner Communication:**
- Korean language templates
- Corporate branding ("현장통2.0")
- Professional contact information
- Fallback text for accessibility

**Security Verification:**
- Email ownership verification required
- Time-limited verification links
- Password reset flow integration

### 3. File Processing Pipeline

**Upload Flow:**
1. File validation (MIME type, size)
2. Filename sanitization and uniqueness
3. Storage location determination (public/private)
4. AWS upload with appropriate permissions
5. URL generation (S3 direct or CloudFront)

**Deletion Flow:**
1. URL validation and parsing
2. S3 key extraction
3. Batch deletion support
4. Error handling for missing files

## Integration Points

### 1. With Business Modules

**Document Management (`/handler/documents/`):**
- Document upload and storage
- Risk assessment file handling
- Template file processing
- Work plan document management

**User Profile Management:**
- Profile image upload
- Signature image storage
- Identity verification documents

**File Sharing System:**
- Permission-based file access
- Team-based file sharing
- Contractor file management

### 2. External Service Integration

**Toss Payments Integration:**
- Receipt and invoice storage
- Payment verification documents

**Email Notification System:**
- Transactional emails
- System notifications
- User communication

**Mobile Application Support:**
- File upload from mobile apps
- Image compression and thumbnails
- Offline file synchronization

## Technical Specifications

### 1. File Storage Architecture

**S3 Bucket Configuration:**
```typescript
Environment Variables:
- S3BUCKET_REGION: AWS region
- S3BUCKET_PUBLIC: Public bucket name
- S3BUCKET_PRIVATE: Private bucket name
- COG_IDENTITY_POOL_ID: Cognito Identity Pool
- COG_DEV_PROVIDER_NAME: Developer provider name
```

**CloudFront Distribution:**
- Domain: `d1rxmfxh2jh1k0.cloudfront.net`
- Cache policies: Standard web content caching
- Origin: S3 public bucket

### 2. Email Service Configuration

**SES Setup:**
```typescript
Environment Variables:
- TONG_PEOPLE_NO_REPLY_EMAIL: Sender email address
- TONG_PEOPLE_CONTACT_EMAIL: Support contact
- TONG_PEOPLE_CONTACT_PHONE: Support phone (KR format)
- SALES_MANAGER_HOST: Sales manager portal URL
- HOST: Main API host
```

**Email Templates:**
- HTML with CSS styling
- Korean language content
- Responsive design principles
- Accessibility considerations

### 3. Security Architecture

**IAM Configuration:**
- S3 bucket policies for public/private access
- SES sending permissions
- Cognito Identity Pool configuration
- Least privilege access principles

**Cognito Identity Management:**
- Temporary credentials (15-minute expiration)
- Resource-specific identity mapping
- Developer-authenticated identities

## Reconstruction Guidelines

### 1. AWS Infrastructure Setup

**S3 Buckets:**
```bash
# Create public bucket
aws s3api create-bucket --bucket your-public-bucket --region us-west-2

# Create private bucket  
aws s3api create-bucket --bucket your-private-bucket --region us-west-2

# Configure bucket policies
aws s3api put-bucket-policy --bucket your-public-bucket --policy file://public-policy.json
aws s3api put-bucket-policy --bucket your-private-bucket --policy file://private-policy.json
```

**SES Configuration:**
```bash
# Verify sender email
aws ses verify-email-identity --email-address noreply@yourdomain.com

# Set up DKIM authentication
aws ses put-identity-dkim-attributes --identity yourdomain.com --dkim-enabled
```

**Cognito Identity Pool:**
```bash
# Create identity pool
aws cognito-identity create-identity-pool \
  --identity-pool-name "HongTongIdentityPool" \
  --allow-unauthenticated-identities false \
  --developer-provider-name "com.hongtong.developer"
```

### 2. Environment Configuration

```bash
# AWS Configuration
S3BUCKET_REGION=us-west-2
S3BUCKET_PUBLIC=hongtong-public-files
S3BUCKET_PRIVATE=hongtong-private-files

# Cognito Configuration  
COG_IDENTITY_POOL_ID=us-west-2:xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
COG_DEV_PROVIDER_NAME=com.hongtong.developer

# Email Configuration
TONG_PEOPLE_NO_REPLY_EMAIL=noreply@hongtong.com
TONG_PEOPLE_CONTACT_EMAIL=support@hongtong.com
TONG_PEOPLE_CONTACT_PHONE=+82-10-1234-5678
```

### 3. Service Integration

```typescript
// File upload usage
const uploadResult = await this.multerService.uploadPublicFile(
  new UploadSingleFileParamsDto({
    bucket: this.configService.get('S3BUCKET_PUBLIC'),
    file: uploadedFile,
    prefix: 'profile-images',
    resourceUUID: user.uuid,
  })
);

// Email sending usage
await this.sesService.sendWelcomeSalesPartnerEmail(
  {
    salesPartnerEmail: 'partner@example.com',
    partnerName: '홍길동',
    loginUrl: 'https://manager.hongtong.com',
  },
  this.configService
);
```

### 4. Error Handling Strategy

```typescript
// File operation error handling
try {
  const result = await this.multerService.uploadPrivateFile(params);
  return result;
} catch (error) {
  if (error.code === 'NoSuchBucket') {
    throw new InternalServerErrorException('Storage configuration error');
  }
  throw new BadRequestException('File upload failed');
}

// Email sending error handling
try {
  await this.sesService.sendEmail(command);
} catch (error) {
  this.logger.error('SES Error:', error);
  throw new InternalServerErrorException('Email sending failed');
}
```

## Critical Implementation Notes

### 1. Security Considerations

**File Access Security:**
- Private files require valid Cognito tokens
- Token expiration prevents long-term access
- Resource isolation via identity mapping

**Email Security:**
- DKIM authentication for sender reputation
- SPF records for domain validation
- Rate limiting for abuse prevention

### 2. Performance Optimizations

**File Operations:**
- CloudFront CDN for public file delivery
- Multipart upload for large files
- Batch operations for bulk file management
- Lazy loading for file metadata

**Email Performance:**
- Async email sending (non-blocking)
- Template compilation caching
- Batch email operations for notifications

### 3. Cost Management

**S3 Storage Classes:**
- Standard for frequently accessed files
- IA (Infrequent Access) for archived documents
- Lifecycle policies for cost optimization

**Data Transfer:**
- CloudFront reduces S3 bandwidth costs
- Regional optimization for Korean users
- Compression for text-based files

### 4. Monitoring and Logging

**CloudWatch Integration:**
```typescript
// Add CloudWatch metrics
const s3Client = new S3Client({
  region: region,
  credentials: fromEnv(),
  // Add custom request handlers for monitoring
});
```

**Application Logging:**
- File operation audit logs
- Email delivery confirmation
- Error tracking and alerting

## Integration with System Architecture

### Alignment with Patterns (2. PATTERNS.md)
- ✅ **Service Layer Pattern**: Clean abstraction over AWS SDKs
- ✅ **DTO Pattern**: Structured parameter objects for all operations
- ✅ **Error Handling**: Consistent exception transformation
- ✅ **Configuration Management**: Environment-based AWS configuration

### Domain Placement (1. SYSTEM_MAP.md)
- **Category**: Core Infrastructure
- **Layer**: External Service Integration
- **Dependencies**: Configuration service
- **Dependents**: All file and email operations across business modules

### Technology Stack Integration (3. TECH_STACK.md)
- ✅ **AWS SDK v3**: Latest AWS JavaScript SDK
- ✅ **Multer Integration**: File upload middleware
- ✅ **NodeMailer**: Email composition library
- ✅ **TypeScript**: Full type safety with AWS types

### Business Domain Integration
- **Documents**: Risk assessment file storage
- **Users**: Profile image and signature management
- **Payments**: Receipt and invoice storage
- **Communications**: Email notifications and alerts

---

**Analysis Status**: ✅ Complete P0 Analysis  
**Component Priority**: P0 - Critical Infrastructure  
**Last Updated**: 2025-07-14  
**Reconstruction Complexity**: High (requires AWS infrastructure setup and configuration)