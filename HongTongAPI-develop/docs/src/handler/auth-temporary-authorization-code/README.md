# Auth Temporary Authorization Code

## 📋 Component Overview

**Path**: `./src/handler/auth-temporary-authorization-code`  
**Type**: P2 Supporting Module  
**Purpose**: Manages temporary authorization codes for user authentication and password reset

This module handles SMS-based authentication codes for user registration and password reset processes, integrating with Naver Cloud Platform (NCP) SENS for SMS delivery and Redis for code caching.

## 🏗️ Technical Architecture

### Module Structure
```
auth-temporary-authorization-code/
├── dto/
│   ├── create-auth-temporary-authorization-code.dto.ts
│   ├── send-sms-dto.ts
│   └── update-auth-temporary-authorization-code.dto.ts
├── entities/
│   ├── auth-temporary-authorization-code.entity.ts
│   └── auth-temporary-authorization-code.interface.ts
├── enum/
│   └── authorization-purpose.enum.ts
├── interfaces/
│   ├── IAuthTemporaryAuthorizationCodeService.ts
│   └── SensV2.ts
├── responses/
│   └── auth-temporary-authorization-code.success.response.ts
├── types/
│   ├── SensType.ts
│   └── commonType.ts
├── auth-temporary-authorization-code.module.ts
├── auth-temporary-authorization-code.controller.ts
├── auth-temporary-authorization-code.service.ts
├── auth-temporary-authorization-code.provider.ts
├── auth-temporary-authorization-code.controller.spec.ts
└── auth-temporary-authorization-code.service.spec.ts
```

### Layer Architecture
```
Controller → Service → Repository + External APIs (NCP SENS, Redis)
```

## 📊 Data Model

### Entity Structure
```typescript
@Entity()
export class AuthTemporaryAuthorizationCode extends RemoBaseEntity {
  @Column({ nullable: true })
  phone?: string;                    // Mobile phone number
  
  @Column({ nullable: true })
  email?: string;                    // Email address (future use)
  
  @Column({ nullable: false })
  code: string;                      // Authorization code
  
  @Column({ nullable: false })
  purpose: AUTHORIZATION_PURPOSE_ENUM; // SIGN_UP | RESET_PASSWORD
  
  @Column({ type: 'timestamp', precision: 6, nullable: true })
  certifiedAt?: Date;                // Certification timestamp
  
  @Column({ type: 'timestamp', precision: 6, nullable: false })
  expired: Date;                     // Expiration time
}
```

### Authorization Purposes
```typescript
export enum AUTHORIZATION_PURPOSE_ENUM {
  SIGN_UP = 'SIGN_UP',           // User registration
  RESET_PASSWORD = 'RESET_PASSWORD', // Password reset
}
```

## 🔧 Core Implementation

### Controller Layer (`auth-temporary-authorization-code.controller.ts`)

#### API Endpoints

1. **POST `/request-code/:purpose`** - Send Authorization Code
   - Purpose: Send SMS verification code
   - Parameters: `purpose` (SIGN_UP | RESET_PASSWORD)
   - Body: `CreateAuthTemporaryAuthorizationCodeDto`
   - Response: `AuthTemporaryAuthorizationCodeSuccessCreate`

2. **PATCH `/certificate/:purpose`** - Verify Authorization Code
   - Purpose: Verify received SMS code
   - Parameters: `purpose` (SIGN_UP | RESET_PASSWORD)
   - Body: `UpdateAuthTemporaryAuthorizationCodeDto`
   - Response: `AuthTemporaryAuthorizationCodeCreate`

#### Controller Features
- **Phone Validation**: Validates mobile phone numbers using `isMobilePhone()`
- **Purpose Routing**: Different logic for SIGN_UP vs RESET_PASSWORD
- **Comprehensive Error Handling**: Full range of HTTP status responses
- **Health Check Guard**: Uses `HealthStatusCheckGuard` for monitoring

### Service Layer (`auth-temporary-authorization-code.service.ts`)

#### Core Methods

1. **sendAuthorizationSMS(params, purpose)**
   - Generates 5-digit authorization code
   - Checks user existence based on purpose
   - Sends SMS via NCP SENS
   - Stores code in database and Redis
   - Returns user info or authorization code

2. **isSendingNeedUser(phone, purpose)**
   - SIGN_UP: Returns existing user if found
   - RESET_PASSWORD: Validates user existence and state
   - Throws appropriate exceptions for invalid states

3. **sendSMS(params, subject?)**
   - Integrates with NCP SENS API
   - Handles authentication and signatures
   - Supports international phone numbers
   - Comprehensive error handling

4. **updateAuthTemporaryAuthorizationCode(dto, purpose)**
   - Verifies authorization code
   - Checks expiration against database and Redis
   - Updates certification timestamp
   - Returns verified code entity

5. **createShortUrl(shortUrlParams)**
   - Creates short URLs for user registration
   - Integrates with external URL shortening service

6. **sendMessageForCreateLinkUser(params, link, locale)**
   - Sends registration link via SMS
   - Supports localized messages
   - Includes initial password in message

#### Utility Methods

- **generateCertificationNumber(length)**: Creates random numeric codes
- **generateAuthorizationCodeMessage(purpose, code, locale)**: Localized SMS messages
- **generateSMSSendFailedError(err)**: Maps HTTP errors to NestJS exceptions
- **isSMSSendingSuccess(statusCode)**: Validates SMS delivery status
- **generateExpiredDate(startedAt, offset)**: Calculates expiration time

## 📡 API Interface

### DTOs

#### CreateAuthTemporaryAuthorizationCodeDto
```typescript
{
  locale: ValidatorJS.MobilePhoneLocale;  // e.g., 'ko-KR'
  phone?: string;                         // Mobile number
  email?: string;                         // Email (future use)
}
```

#### UpdateAuthTemporaryAuthorizationCodeDto
```typescript
{
  phone?: string;                         // Mobile number
  email?: string;                         // Email
  code: string;                           // Authorization code to verify
}
```

#### SendSmsParamsDto
```typescript
{
  type: 'SMS';
  countryCode: string;                    // Country calling code
  content: string;                        // SMS message content
  from: string;                           // Sender number
  to: string;                             // Recipient number
}
```

### Response Models

#### AuthTemporaryAuthorizationCodeSuccessCreate
```typescript
{
  authorizationCode: AuthTemporaryAuthorizationCodeCreate;
  user: ExistingUser | null;
}
```

#### AuthTemporaryAuthorizationCodeSuccessCertificate
```typescript
{
  latestCode: AuthTemporaryAuthorizationCodeCreate;
  temporaryAccessToken: string;
}
```

## 🔌 Dependencies

### Internal Dependencies
- `../../users/entities/user.entity`: User entity for existence checks
- `../../redis/redis.service`: Redis caching service
- `../../utils/JWTUtil`: JWT token utilities
- `../../utils/executeQueryWithTransaction`: Transaction wrapper
- `../../i18n/i18n`: Internationalization messages
- `../../constants/RedisKeyConstants`: Redis key management

### External Dependencies
- **NCP SENS**: SMS delivery service
- **Redis**: Code caching and expiration
- **libphonenumber-js**: Phone number parsing and validation
- **class-validator**: DTO validation
- **axios**: HTTP client for external API calls
- **date-fns**: Date manipulation utilities

## 💼 Business Logic

### Registration Flow (SIGN_UP)
1. **User Check**: Verify if phone number is already registered
2. **Code Generation**: Generate 5-digit random code
3. **SMS Delivery**: Send code via NCP SENS
4. **Storage**: Store in database and Redis with 3-minute expiration
5. **Response**: Return existing user info or authorization code

### Password Reset Flow (RESET_PASSWORD)
1. **User Validation**: Ensure user exists and is active
2. **State Check**: Verify user is not in NEED_PASSWORD_SET state
3. **Code Generation & Delivery**: Same as registration
4. **Verification**: Validate code and update certification timestamp

### Code Verification Process
1. **Lookup**: Find latest code by phone/email and purpose
2. **Expiration Check**: Verify against database and Redis
3. **Certification**: Update certifiedAt timestamp
4. **Response**: Return verified code information

### SMS Integration
- **NCP SENS Integration**: Full API integration with authentication
- **Localized Messages**: Support for multiple languages
- **Error Handling**: Comprehensive error mapping
- **Rate Limiting**: Built-in throttling support

## 🔄 Integration Points

### User Management Integration
- Checks user existence for registration validation
- Validates user state for password reset
- Integrates with user authentication flow

### Redis Integration
- Caches authorization codes with TTL
- Provides fast expiration checks
- Supports distributed architecture

### External Service Integration
- **NCP SENS**: SMS delivery
- **Short URL Service**: Registration link generation
- **JWT Service**: Token generation for temporary access

## 📋 Technical Specifications

### Code Generation
- **Length**: 5 digits
- **Algorithm**: Math.random() based
- **Format**: Numeric string (e.g., "12345")

### Expiration Management
- **Database**: Stored as timestamp
- **Redis**: 3-minute TTL (180 seconds)
- **Validation**: Checked against both sources

### Phone Number Handling
- **Validation**: libphonenumber-js for international support
- **Formatting**: Automatic formatting and parsing
- **Country Codes**: Support for multiple locales

### SMS Message Templates
```typescript
// Korean example
"[현장통] 인증번호는 [12345]입니다. 3분 이내 입력해주세요."

// Password reset
"[현장통] 비밀번호 재설정 인증번호는 [12345]입니다."
```

### Error Handling
- **NCP SENS Errors**: Mapped to appropriate HTTP exceptions
- **Validation Errors**: DTO validation with detailed messages
- **Business Logic Errors**: Custom exceptions for user states
- **External Service Errors**: Graceful degradation

## 🛠️ Reconstruction Guidelines

### 1. Module Registration
```typescript
// In app.module.ts
@Module({
  imports: [AuthTemporaryAuthorizationCodeModule],
})
```

### 2. Environment Variables
```env
# NCP SENS Configuration
NCP_SNS_SERVICE_ID=your_service_id
NCP_FROM_NO=your_sender_number
NCP_API_ACCESSKEY_ID=your_access_key
NCP_API_SECRETKEY=your_secret_key

# JWT Configuration
JWT_SECRET=your_jwt_secret
JWT_ALG=HS256
HOST=your_host

# Short URL Service
SHORT_URL_HOST=your_short_url_host
GUARD_IGNORE_KEY=your_guard_key
```

### 3. Service Usage
```typescript
// Send authorization code
const result = await this.authService.sendAuthorizationSMS(
  {
    locale: 'ko-KR',
    phone: '010-1234-5678',
  },
  AUTHORIZATION_PURPOSE_ENUM.SIGN_UP
);

// Verify code
const verified = await this.authService.updateAuthTemporaryAuthorizationCode(
  {
    phone: '010-1234-5678',
    code: '12345',
  },
  AUTHORIZATION_PURPOSE_ENUM.SIGN_UP
);
```

### 4. Redis Integration
```typescript
// Code storage pattern
const redisKey = `authorizationCode:${phone}`;
await this.redisService.putDataWithExpiredTime(redisKey, 180, code);

// Code retrieval
const cachedCode = await this.redisService.getData(redisKey);
```

## 🎯 Domain Context

**Domain**: Authentication & Authorization  
**Subdomain**: Temporary Code Management  
**Bounded Context**: SMS-based user verification for registration and password reset

This module serves as a critical security component for user onboarding and account recovery processes.

## 🔍 Key Insights

1. **Dual Storage Strategy**: Database for persistence, Redis for fast expiration
2. **Comprehensive Validation**: Multiple layers of phone number and user state validation
3. **Localization Support**: Multi-language SMS messages and validation
4. **External Service Integration**: Robust NCP SENS integration with error handling
5. **Security Considerations**: Time-based expiration, rate limiting, and secure code generation
6. **Transaction Support**: Atomic operations for code generation and storage
7. **Purpose-Based Logic**: Different flows for registration vs password reset

---

**Note**: This module is primarily SMS-focused with email support prepared for future implementation. The system includes comprehensive error handling for external service integration and supports international phone number formats.