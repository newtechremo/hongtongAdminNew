# AWS Services Implementation Guide

## Overview

This guide provides comprehensive implementation details for AWS services integration in the HongTong construction management platform, including S3 storage, SES email services, and Cognito identity management.

## Table of Contents
1. [S3 File Storage Implementation](#s3-file-storage-implementation)
2. [SES Email Service Implementation](#ses-email-service-implementation)  
3. [Cognito Identity Management](#cognito-identity-management)
4. [Configuration and Environment Setup](#configuration-and-environment-setup)
5. [Error Handling and Best Practices](#error-handling-and-best-practices)
6. [Troubleshooting Guide](#troubleshooting-guide)

## S3 File Storage Implementation

### Architecture Overview

The platform implements a dual-bucket S3 architecture with CloudFront CDN integration for optimized file delivery and Cognito-based access control for sensitive documents.

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/aws/s3.provider.ts
import { S3Client } from '@aws-sdk/client-s3';
import { fromEnv } from '@aws-sdk/credential-providers';

export const s3Provider = [
  {
    provide: S3,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
      const region = configService.get('S3BUCKET_REGION');
      return new S3Client({
        apiVersion: '2006-03-01',
        region,
        credentials: fromEnv(),
      });
    },
  },
];
```

### File Upload Patterns

#### Public File Upload (CloudFront Distribution)

```typescript
// Implementation Example from MulterStorageService
async uploadPublicFile(params: UploadSingleFileParamsDto) {
  const Region = this.configService.get('S3BUCKET_REGION');
  const s3BaseURL = `https://${params.bucket}.s3.${Region}.amazonaws.com`;
  
  // Generate unique filename with extension handling
  let ext = path.extname(params.file.originalname);
  if (!ext) ext = mime2ext[params.file.mimetype];
  
  const filename = `${Date.now()}-${Math.floor(Math.random() * 900 + 100)}${ext}`;
  const newKey = `${params.prefix}/${params.resourceUUID}/${params.file.fieldname}/${filename}`;
  
  const putObjectCommand = new PutObjectCommand({
    Bucket: params.bucket,
    Key: newKey,
    Body: params.file.buffer,
  });
  
  await this.s3.send(putObjectCommand);
  
  // Return CloudFront URL for optimized delivery
  const s3Url = `${s3BaseURL}/${newKey}`;
  const urlObject = new URL(s3Url);
  urlObject.hostname = this.PUBLIC_CLOUD_FRONT_URL;
  return urlObject.href;
}
```

#### Private File Upload (Cognito-Secured)

```typescript
async uploadPrivateFile(params: UploadSingleFileParamsDto) {
  // Generate Cognito identity for access control
  const getOpenIdTokenCommand = new GetOpenIdTokenForDeveloperIdentityCommand({
    IdentityPoolId: this.configService.get('COG_IDENTITY_POOL_ID'),
    Logins: {
      [this.configService.get('COG_DEV_PROVIDER_NAME')]: 
        `${params.resourceUUID}/${params.prefix}`,
    },
    TokenDuration: 15 * 60, // 15 minutes
  });
  
  const { IdentityId } = await this.cognitoIdentityClient.send(getOpenIdTokenCommand);
  
  // Create secure path with Cognito identity
  const newKey = `${IdentityId}/${params.prefix}/${params.file.fieldname}/${filename}`;
  
  const putObjectCommand = new PutObjectCommand({
    Bucket: params.bucket,
    Key: newKey,
    Body: params.file.buffer,
  });
  
  await this.s3.send(putObjectCommand);
  return `${s3BaseURL}/${newKey}`;
}
```

### File Management Operations

#### File Deletion (Bulk Operations)

```typescript
async deletePublicFile(params: DeleteFileParamsDto) {
  if (params instanceof DeleteMultipleFileParamsDto) {
    const keyList = params.fileURLList
      .map((url) => url.replace(this.PUBLIC_CLOUD_FRONT_URL, s3BaseURL))
      .map((url) => url.split(splitToken)[1])
      .filter((key) => key !== undefined);
    
    const command = new DeleteObjectsCommand({
      Bucket: params.bucket,
      Delete: {
        Objects: keyList.map(key => ({ Key: key })),
      },
    });
    
    await this.s3.send(command);
  }
}
```

#### File Copy Operations

```typescript
async copyPrivateFile(params: CopySingleFileParamsDto) {
  const { IdentityId } = await this.cognitoIdentityClient.send(
    getOpenIdTokenCommand
  );
  
  const copyParams = {
    Bucket: params.destinationBucket,
    CopySource: `${params.sourceBucket}/${sourceKey}`,
    Key: `${IdentityId}/${params.prefix}/${fieldname}/${filename}`,
  };
  
  await this.s3.send(new CopyObjectCommand(copyParams));
}
```

### Configuration Requirements

```typescript
// Required Environment Variables
S3BUCKET_REGION=ap-northeast-2
S3BUCKET_PUBLIC=hongtong-public-files
S3BUCKET_PRIVATE=hongtong-private-files
```

## SES Email Service Implementation

### Architecture Overview

The SES service provides transactional email capabilities with Korean localization and template management for construction industry communications.

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/aws/ses.service.ts
@Injectable()
export class SESService {
  constructor(
    @Inject(SES) private sesClient: SESClient,
  ) {}
}
```

### Email Template System

#### Welcome Email Implementation

```typescript
async sendWelcomeSalesPartnerEmail(
  params: GenerateMailTemplateWelcomeDto,
  configService: ConfigService,
) {
  const tongPeopleNoReplyEmail = configService.get('TONG_PEOPLE_NO_REPLY_EMAIL');
  
  // Generate Korean localized HTML content
  const htmlContent = generateEmailTemplateWelcomeMessageToSalesManager(params);
  
  const mailComposer = new MailComposer({
    from: `"현장통2.0" <${tongPeopleNoReplyEmail}>`,
    to: params.salesPartnerEmail,
    subject: '현장통 2.0 세일즈파트너 등록을 환영합니다',
    html: htmlContent,
    text: '이메일을 HTML 형식으로 보지 못할 경우, 웹 브라우저에서 확인해 주세요.',
  });
  
  const message = await mailComposer.compile().build();
  
  const commandInput: SendRawEmailCommandInput = {
    RawMessage: { Data: message },
  };
  
  return await this.sendEmail(new SendRawEmailCommand(commandInput));
}
```

#### Password Reset Email

```typescript
async sendResetTemporaryPasswordEmailToSalesManager(
  params: GenerateSalesManagerResetTemporaryPasswordDto,
  configService: ConfigService,
) {
  const salesManagerHost = configService.get('SALES_MANAGER_HOST');
  const tongContactPhone = configService.get('TONG_PEOPLE_CONTACT_PHONE');
  
  // Korean phone number formatting
  const tongContactPhoneNumberInstance = parsePhoneNumber(tongContactPhone, 'KR');
  
  const htmlContent = generateEmailTemplateForSendTemporaryPasswordToSalesManager(
    params,
    `https://${salesManagerHost}`,
    tongContactPhoneNumberInstance.formatInternational(),
    configService.get('TONG_PEOPLE_CONTACT_EMAIL'),
  );
  
  // Send with Korean subject line
  const mailComposer = new MailComposer({
    subject: '현장통 2.0 세일즈파트너 임시 비밀번호 발급',
    html: htmlContent,
  });
}
```

### Email Delivery Monitoring

```typescript
private async sendEmail(
  sendCommand: SendRawEmailCommand,
): Promise<SendRawEmailCommandOutput> {
  try {
    const response = await this.sesClient.send(sendCommand);
    
    // Log successful delivery with MessageId for tracking
    this.logger.log(`Email sent successfully: ${response.MessageId}`);
    return response;
    
  } catch (error) {
    // Comprehensive error logging for troubleshooting
    this.logger.error(`Email delivery failed: ${error.message}`, error.stack);
    throw error;
  }
}
```

### Configuration Requirements

```typescript
// Required Environment Variables
TONG_PEOPLE_NO_REPLY_EMAIL=noreply@hongtong.co.kr
TONG_PEOPLE_CONTACT_EMAIL=contact@hongtong.co.kr
TONG_PEOPLE_CONTACT_PHONE=+82-2-1234-5678
SALES_MANAGER_HOST=admin.hongtong.co.kr
```

## Cognito Identity Management

### Architecture Overview

Cognito provides secure, temporary access tokens for private document access with developer identity integration for custom authentication flows.

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/aws/cognito.provider.ts
export const cognitoProvider = [
  {
    provide: COGNITO_IDENTITY,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
      return new CognitoIdentityClient({
        region: configService.get('S3BUCKET_REGION'),
        credentials: fromEnv(),
      });
    },
  },
];
```

### Identity Token Generation

```typescript
async getOpenIdTokenForDeveloperIdentityCommand(
  command: GetOpenIdTokenForDeveloperIdentityCommand,
) {
  try {
    const { IdentityId, Token } = await this.cognitoIdentityClient.send(command);
    
    // Log token generation for audit trail
    this.logger.log(`Identity token generated: ${IdentityId}`);
    return { IdentityId, Token };
    
  } catch (error) {
    throw new InternalServerErrorException({
      message: `Cognito token generation failed: ${error.message}`,
    });
  }
}
```

### Access Control Pattern

```typescript
// Generate temporary access for specific resources
const getOpenIdTokenCommand = new GetOpenIdTokenForDeveloperIdentityCommand({
  IdentityPoolId: this.configService.get('COG_IDENTITY_POOL_ID'),
  Logins: {
    [this.configService.get('COG_DEV_PROVIDER_NAME')]: 
      `${resourceUUID}/${prefix}`,
  },
  TokenDuration: 15 * 60, // 15 minutes for security
});
```

### Configuration Requirements

```typescript
// Required Environment Variables
COG_IDENTITY_POOL_ID=ap-northeast-2:xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
COG_DEV_PROVIDER_NAME=hongtong.developer
```

## Configuration and Environment Setup

### Module Configuration

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/aws/aws.module.ts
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

### Environment Variable Validation

```typescript
// Environment validation pattern
const requiredVars = [
  'S3BUCKET_REGION',
  'S3BUCKET_PUBLIC',
  'S3BUCKET_PRIVATE',
  'COG_IDENTITY_POOL_ID',
  'TONG_PEOPLE_NO_REPLY_EMAIL',
];

requiredVars.forEach(varName => {
  if (!process.env[varName]) {
    throw new Error(`Required environment variable ${varName} is missing`);
  }
});
```

### AWS Credentials Setup

```bash
# Option 1: Environment Variables
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key

# Option 2: AWS Profile (recommended for development)
aws configure --profile hongtong
```

## Error Handling and Best Practices

### Service-Specific Error Handling

```typescript
// S3 Error Handling
try {
  await this.s3.send(putObjectCommand);
} catch (error) {
  if (error.name === 'NoSuchBucket') {
    throw new BadRequestException('Invalid bucket configuration');
  } else if (error.name === 'AccessDenied') {
    throw new ForbiddenException('Insufficient S3 permissions');
  }
  throw new InternalServerErrorException('S3 upload failed');
}

// SES Error Handling
try {
  await this.sesClient.send(sendCommand);
} catch (error) {
  if (error.name === 'MessageRejected') {
    throw new BadRequestException('Email content rejected');
  } else if (error.name === 'SendingQuotaExceeded') {
    throw new TooManyRequestsException('Email sending quota exceeded');
  }
  throw new InternalServerErrorException('Email delivery failed');
}
```

### Retry Logic Implementation

```typescript
// Exponential backoff for AWS operations
const retryOperation = async (operation: () => Promise<any>, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, attempt - 1) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};
```

### Security Best Practices

1. **Credential Management**
   - Use IAM roles in production
   - Rotate access keys regularly
   - Apply least privilege principle

2. **S3 Security**
   - Enable bucket encryption
   - Configure CORS policies
   - Use pre-signed URLs for temporary access

3. **SES Security**
   - Verify sender domains
   - Monitor bounce rates
   - Implement sending quotas

## Troubleshooting Guide

### Common Issues and Solutions

#### S3 Upload Failures

```typescript
// Issue: Upload timeout
const putObjectCommand = new PutObjectCommand({
  Bucket: params.bucket,
  Key: newKey,
  Body: params.file.buffer,
  ContentType: params.file.mimetype, // Ensure correct MIME type
});

// Solution: Add timeout and retry logic
const uploadWithTimeout = Promise.race([
  this.s3.send(putObjectCommand),
  new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Upload timeout')), 30000)
  )
]);
```

#### CloudFront Cache Issues

```typescript
// Issue: Stale content delivery
// Solution: Implement cache invalidation
const invalidationParams = {
  DistributionId: 'YOUR_DISTRIBUTION_ID',
  InvalidationBatch: {
    Paths: {
      Quantity: 1,
      Items: ['/path/to/file/*']
    },
    CallerReference: Date.now().toString()
  }
};
```

#### SES Delivery Issues

```typescript
// Issue: Emails marked as spam
// Solution: Implement DKIM and SPF records
// Add these DNS records to your domain:

// SPF Record
// "v=spf1 include:amazonses.com ~all"

// DKIM Records (generated by AWS SES)
// Configure in Route 53 or your DNS provider
```

#### Cognito Token Expiration

```typescript
// Issue: Expired identity tokens
// Solution: Implement token refresh logic
const isTokenExpired = (tokenTimestamp: number) => {
  const now = Date.now();
  const tokenAge = now - tokenTimestamp;
  return tokenAge > (15 * 60 * 1000); // 15 minutes
};

if (isTokenExpired(lastTokenTime)) {
  const newToken = await this.getOpenIdTokenForDeveloperIdentityCommand(command);
  // Update cached token
}
```

### Performance Optimization

#### Connection Pooling

```typescript
// Optimize S3 client with connection pooling
const s3Client = new S3Client({
  region: 'ap-northeast-2',
  maxAttempts: 3,
  requestHandler: {
    connectionTimeout: 5000,
    socketTimeout: 30000,
  },
});
```

#### Batch Operations

```typescript
// Optimize bulk file operations
const batchDeleteObjects = async (keys: string[]) => {
  const batches = chunks(keys, 1000); // S3 limit is 1000 objects per request
  
  await Promise.all(
    batches.map(batch => 
      this.s3.send(new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: batch.map(Key => ({ Key })) }
      }))
    )
  );
};
```

### Monitoring and Alerting

```typescript
// CloudWatch metrics integration
const putMetricData = {
  Namespace: 'HongTong/AWS',
  MetricData: [
    {
      MetricName: 'S3Uploads',
      Value: 1,
      Unit: 'Count',
      Dimensions: [
        { Name: 'Environment', Value: process.env.NODE_ENV }
      ]
    }
  ]
};
```

This implementation guide provides comprehensive coverage of AWS services integration patterns, enabling developers to implement, maintain, and troubleshoot the AWS infrastructure components effectively within the HongTong construction management platform.