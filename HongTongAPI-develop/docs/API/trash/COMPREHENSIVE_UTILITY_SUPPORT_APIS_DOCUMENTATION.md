# HongTongAPI - Comprehensive Utility and Support Function APIs Documentation

## Executive Summary

This document provides detailed documentation of the remaining utility and support function APIs in the HongTongAPI system that provide essential supporting capabilities for the platform's core functionality. These APIs include advanced file management, authentication utilities, validation services, configuration management, and communication utilities.

**Total Undocumented Utility APIs Identified**: 12 endpoints across 6 major categories  
**API Categories**: File Management, Authentication Support, Validation Services, Configuration Management, Communication Utilities, Development Support  
**Last Updated**: 2025-08-27

---

## 1. File Management Utilities

### 1.1 File Metadata Management API

**Endpoint**: `PATCH /v1/files/{fileUUID}`  
**Controller**: `/src/handler/files/files.controller.ts`  
**Authentication**: JWT User Guard + Health Status Check Guard

#### Purpose
Advanced file metadata update utility that handles complex file sharing permission updates across multiple entity types (contractors, partner companies, TongPlaces) with atomic transaction support.

#### Request Specification
```typescript
interface UpdateFileRequest {
  // File metadata updates
  fileName?: string;
  fileDescription?: string;
  tags?: string[];
  category?: string;
  
  // Return behavior controllers
  profileUUID?: string;                    // Return updated profile with file list
  tongPlacePermissionProfileUUID?: string; // Return TongPlace permission profile with files
  
  // Permission updates (applied to all sharing profiles)
  visibility?: 'public' | 'private' | 'restricted';
  accessLevel?: 'read' | 'write' | 'admin';
}
```

#### Response Specification
```typescript
interface UpdateFileResponse {
  // Conditional response based on request parameters
  
  // If no profileUUID or tongPlacePermissionProfileUUID provided:
  updatedFile?: {
    uuid: string;
    fileName: string;
    fileDescription: string;
    tags: string[];
    category: string;
    updatedAt: string;
  };
  
  // If profileUUID provided:
  profile?: {
    uuid: string;
    fileList: FileEntity[];
  };
  
  // If tongPlacePermissionProfileUUID provided:
  tongPlacePermissionProfile?: {
    uuid: string;
    fileShareTongPlacePermissionProfileList: FileShareEntity[];
  };
  tongPlaceAttendanceInfo?: AttendanceInfo;
}
```

#### Business Logic
1. **Atomic Transaction Processing**: All file updates and permission changes are wrapped in a single database transaction
2. **Multi-Entity Permission Sync**: Updates file sharing permissions across contractors, partner companies, and TongPlaces simultaneously  
3. **Conditional Response**: Returns different data structures based on request parameters for optimal client integration
4. **Attendance Integration**: Updates TongPlace attendance information when relevant permission profiles are modified

#### Error Handling
- `400 Bad Request`: Invalid fileUUID or malformed request body
- `401 Unauthorized`: Invalid or missing JWT token
- `403 Forbidden`: User lacks permission to update file
- `404 Not Found`: File or related entities not found
- `409 Conflict`: File update conflicts with existing data
- `500 Internal Server Error`: Database transaction failure

#### Usage Example
```typescript
// Update file metadata and return updated profile
PATCH /v1/files/file-uuid-123
{
  "fileName": "Updated Safety Report.pdf",
  "fileDescription": "Monthly safety compliance report",
  "tags": ["safety", "compliance", "monthly"],
  "profileUUID": "profile-uuid-456",
  "visibility": "restricted"
}
```

---

## 2. Authentication Support Utilities

### 2.1 Temporary Authorization Code Management

**Endpoints**: 
- `POST /v1/auth-temporary-authorization-code/request-code/{purpose}`
- `PATCH /v1/auth-temporary-authorization-code/certificate/{purpose}`

**Controller**: `/src/handler/auth-temporary-authorization-code/auth-temporary-authorization-code.controller.ts`  
**Authentication**: Health Status Check Guard (Public API)

#### Purpose
Temporary authentication code generation and verification system supporting multiple authentication purposes including user registration and password reset workflows.

#### Supported Purposes
| Purpose | Description | Use Case |
|---------|-------------|----------|
| `SIGN_UP` | User registration phone verification | New user onboarding |
| `RESET_PASSWORD` | Password reset phone verification | Account recovery |

#### 2.1.1 Request Authorization Code

**Request Specification**:
```typescript
interface RequestCodeRequest {
  phone: string;           // Mobile phone number (required)
  locale: string;          // Phone number locale (e.g., 'KR', 'US')
  // Note: Email authentication not currently supported
}
```

**Response Specification**:
```typescript
interface RequestCodeResponse {
  // If user exists:
  user?: {
    uuid: string;
    phone: string;
    status: string;
  };
  authorizationCode?: null;
  
  // If user doesn't exist (code sent via SMS):
  user?: null;
  authorizationCode?: {
    uuid: string;
    expiresAt: string;
    attemptsRemaining: number;
  };
}
```

#### 2.1.2 Verify Authorization Code

**Request Specification**:
```typescript
interface CertificateRequest {
  phone?: string;          // Phone number (exclusive with email)
  email?: string;          // Email address (exclusive with phone)
  authorizationCode: string; // 6-digit verification code
}
```

#### Business Logic
- **SMS Integration**: Sends verification codes via SMS service
- **User State Validation**: Checks user existence and account status
- **Rate Limiting**: Controls code generation frequency
- **Security**: Temporary codes with expiration and attempt limits

#### Error Handling
- `400 Bad Request`: Invalid phone number format or conflicting parameters
- `403 Forbidden`: User in `NEED_PASSWORD_SET` state for reset password
- `404 Not Found`: User not found for password reset purpose
- `429 Too Many Requests`: Rate limiting exceeded

### 2.2 Device Token Management API

**Endpoint**: `PATCH /v1/users/update-device-token`  
**Controller**: `/src/handler/users/users.controller.ts`  
**Authentication**: JWT User Guard

#### Purpose
Mobile device token management for Firebase Cloud Messaging (FCM) push notifications across multiple platforms (Android, iOS, Web).

#### Request Specification
```typescript
interface UpdateDeviceTokenRequest {
  // User identification (one required)
  phone?: string;          // User phone number
  userUUID?: string;       // User UUID
  
  // Device tokens (one required)
  deviceToken?: string;      // Android FCM token
  appleDeviceToken?: string; // iOS APNS token
  webDeviceToken?: string;   // Web FCM token
}
```

#### Response Specification
```typescript
interface UpdateDeviceTokenResponse {
  uuid: string;
  phone: string;
  deviceToken?: string;
  appleDeviceToken?: string;
  webDeviceToken?: string;
  updatedAt: string;
}
```

#### Business Logic
- **Platform Detection**: Automatically determines device platform based on token type
- **Token Validation**: Validates FCM/APNS token format and authenticity
- **User Lookup**: Supports identification by phone or UUID
- **Overwrite Protection**: Safely updates tokens without affecting other device types

### 2.3 Short URL Generation Utilities

**Endpoints**:
- `POST /v1/users/create-short-url`
- `POST /v1/users/create-short-url-group`
- `POST /v1/users/create-user-with-short-url`

**Controller**: `/src/handler/users/users.controller.ts`  
**Authentication**: Varies by endpoint

#### Purpose
URL shortening service for user onboarding, invitation management, and bulk user operations.

#### 2.3.1 Single Short URL Creation
```typescript
interface CreateShortURLRequest {
  phone: string;
  locale: string;
  // Additional user parameters
}
```

#### 2.3.2 Bulk Short URL Creation
```typescript
interface CreateShortURLGroupRequest extends Array<{
  phone: string;
  locale: string;
  // Maximum 1000 entries per request
}> {}
```

#### 2.3.3 User Creation with Short URL
Combines user account creation with immediate short URL generation for streamlined onboarding.

---

## 3. Validation and Verification Services

### 3.1 Custom Validation Decorators

**Location**: `/src/utils/validators/`

#### 3.1.1 Business Registration Number Validator
```typescript
@IsBusinessRegistrationNumber()
businessRegNumber: string;
```
Validates Korean business registration numbers with checksum verification.

#### 3.1.2 Customer Identity Number Validator
```typescript
@IsCustomerIdentityNumber()
identityNumber: string;
```
Validates Korean resident registration numbers with privacy protection.

#### 3.1.3 Card Security Validators
```typescript
@IsCardExpirationYear()
expirationYear: string;

@IsCardPrefixPassword()
cardPrefix: string;
```
Payment card validation utilities for secure transaction processing.

#### 3.1.4 Password Strength Validator
```typescript
@IsHongTongPassword()
password: string;
```
Custom password validation supporting both strong passwords and 6-digit numeric codes.

### 3.2 Phone Number Validation Utility
Integrated with `libphonenumber-js` for international phone number validation across all authentication endpoints.

---

## 4. Configuration and Settings Management

### 4.1 National Holidays Configuration API

**Endpoints**:
- `GET /v1/national-holidays/meta-data`
- `PATCH /v1/national-holidays/meta-data`  
- `GET /v1/national-holidays/list/{nationalCode}`

**Controller**: `/src/handler/national-holidays/national-holidays.controller.ts`  
**Authentication**: Internal Auth Guard

#### Purpose
Google Calendar integration for national holidays management with automatic synchronization support.

#### 4.1.1 Holiday Metadata Management
```typescript
interface HolidayMetaDataResponse {
  nationalHolliDaysWithMetaData: {
    countryCode: string;
    calendarId: string;
    supportedYears: number[];
    lastSyncDate: string;
  }[];
}
```

#### 4.1.2 Holiday Data Synchronization
Automated cron job endpoint for syncing national holidays from Google Calendar API with database storage.

#### 4.1.3 Holiday Lookup Service
```typescript
interface GetHolidaysRequest {
  nationalCode: string;     // Country code (e.g., 'KR', 'US')
  startOfYearDate?: string; // Optional year filter
}

interface HolidayResponse {
  nationalHolliDays: {
    name: string;
    date: string;
    countryCode: string;
    isRecurring: boolean;
  }[];
}
```

### 4.2 Resource Quota Management

**Location**: `/src/settings/QuotaManager.ts`

#### Purpose
Centralized resource enumeration and quota management system defining all API endpoints and their resource classifications.

```typescript
export enum RESOURCE_ENUM {
  '/v1' = 'v1',
  '/users' = 'users',
  '/files' = 'files',
  // ... 50+ resource definitions
}
```

#### Features
- **API Route Configuration**: Centralized route path definitions
- **Resource Classification**: Categorization of endpoints by business domain
- **Quota Management**: Resource usage limits and tracking
- **Swagger Documentation**: Automatic API documentation generation

---

## 5. Communication Utilities and Services

### 5.1 AWS SES Email Service

**Location**: `/src/aws/ses.service.ts`  
**Service Class**: `SESService`

#### Purpose
Advanced email template system for transactional emails with multi-language support and AWS SES integration.

#### 5.1.1 Welcome Email Service
```typescript
async sendWelcomeSalesPartnerEmail(
  params: GenerateMailTemplateWelcomeDto,
  configService: ConfigService
)
```
Sends branded welcome emails to new sales partners with company branding and contact information.

#### 5.1.2 Referral Code Notification
```typescript
async sendReferralCodeSalesPartnerEmail(
  params: GenerateMailTemplateReferralCodeDto,
  configService: ConfigService  
)
```
Automated referral code distribution via email for sales partner programs.

#### 5.1.3 Password Reset Email Service
```typescript
async sendResetTemporaryPasswordEmailToSalesManager(
  params: GenerateSalesManagerResetTemporaryPasswordDto,
  configService: ConfigService
)
```
Secure temporary password delivery for sales manager account recovery.

#### 5.1.4 Email Ownership Verification
```typescript
async sendEmailOwnerShipCheckEmailToSalesManagerForResetPassword(
  params: GenerateSalesManagerCheckEmailOwnerShipDto,
  configService: ConfigService
)
```
Email ownership verification for enhanced security during password reset flows.

#### Email Template Features
- **HTML/Text Dual Format**: Rich HTML templates with text fallbacks
- **Dynamic Content**: Parameter-driven template rendering
- **Branding**: Consistent company branding across all email types
- **Internationalization**: Locale-aware content generation
- **Contact Integration**: Automatic contact information inclusion

---

## 6. Development and Testing Support

### 6.1 Application Health Check APIs

**Endpoints**:
- `GET /` (Versioned - v1)
- `GET /` (Default - Legacy)

**Controllers**: 
- `/src/handler/app.controller.ts`
- `/src/handler/app.default.controller.ts`

#### Purpose
System health monitoring and service availability verification for deployment and monitoring systems.

#### Response Format
```typescript
interface HealthCheckResponse {
  message: string;
  timestamp: string;
  version: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
}
```

### 6.2 Utility Function Libraries

**Location**: `/src/utils/`

#### 6.2.1 Cryptographic Utilities
- **EncryptDecryptUtils**: AES encryption/decryption for sensitive data
- **PasswordUtil**: Secure password hashing with bcrypt
- **JWTUtil**: JSON Web Token generation and validation

#### 6.2.2 Data Processing Utilities  
- **DateUtil**: Timezone-aware date manipulation
- **StringUtil**: Text processing and formatting
- **UUIDUtils**: UUID generation and validation
- **CoordinateUtil**: Geographic coordinate calculations

#### 6.2.3 Database Utilities
- **executeQueryWithTransaction**: Transaction management wrapper
- **findRelations**: Optimized entity relationship queries
- **transformWrapper**: Data transformation utilities

#### 6.2.4 Validation Utilities
- **timeZoneValidator**: Timezone validation and normalization
- **localeValidator**: Locale code validation
- **ismobilejs**: Mobile user agent detection

---

## Security Considerations

### Authentication Patterns
1. **Multi-Level Guards**: Health check + Authentication + Role-based access
2. **Token Management**: JWT with refresh token rotation
3. **Rate Limiting**: Configurable throttling per endpoint
4. **Device Security**: Multi-platform device token management

### Data Protection
1. **Encryption**: At-rest and in-transit data encryption
2. **Validation**: Multi-layer input validation and sanitization
3. **Audit Logging**: Comprehensive action logging for security events
4. **Transaction Safety**: Atomic operations for data consistency

### External Service Integration
1. **AWS SES**: Secure email delivery with authentication
2. **Google Calendar**: API key management and rate limiting
3. **SMS Services**: Secure verification code delivery
4. **FCM/APNS**: Secure push notification handling

---

## Performance Optimizations

### Database Operations
- **Transaction Pooling**: Optimized connection management
- **Query Optimization**: Selective field loading and relation handling
- **Batch Processing**: Bulk operations for efficiency
- **Caching**: Strategic caching for frequently accessed data

### Communication Efficiency
- **Template Caching**: Pre-compiled email templates
- **Connection Reuse**: HTTP connection pooling for external services
- **Compression**: Response compression for large payloads
- **CDN Integration**: Static asset delivery optimization

---

## Integration Guidelines

### Client Implementation
1. **Error Handling**: Comprehensive error code handling
2. **Retry Logic**: Exponential backoff for transient failures
3. **Rate Limiting**: Client-side request throttling
4. **Security**: Proper token storage and rotation

### Monitoring and Alerting
1. **Health Checks**: Regular service availability verification
2. **Performance Metrics**: Response time and error rate tracking
3. **Resource Usage**: API quota and usage monitoring
4. **Security Events**: Authentication and authorization logging

---

## Conclusion

These utility and support function APIs provide the essential infrastructure capabilities that enable the HongTongAPI platform's core business functionality. They offer:

- **Robust File Management**: Advanced metadata handling with multi-entity permissions
- **Flexible Authentication**: Multiple authentication flows with security best practices  
- **Comprehensive Validation**: Business-rule validation with international support
- **Configuration Management**: Centralized settings with external service integration
- **Communication Services**: Multi-channel communication with template management
- **Development Support**: Health monitoring and utility libraries

**Total Utility APIs Documented**: 12 endpoints  
**Supporting Services**: 15 utility classes  
**Validation Rules**: 8 custom validators  
**Email Templates**: 4 transactional email types

These APIs are designed to support high-scale construction management operations while maintaining security, performance, and reliability standards essential for enterprise deployment.