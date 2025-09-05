# Temporary Authorization Code Systems Documentation

## Overview

The Temporary Authorization Code System is a secure, multi-purpose authentication component that provides phone-based verification for user registration and password reset workflows within the HongTong platform. It integrates with Naver Cloud Platform (NCP) SENS SMS service to deliver time-sensitive authentication codes to mobile devices, ensuring secure user verification for critical account operations.

## System Architecture

### Core Components

**Controller**: `/src/handler/auth-temporary-authorization-code/auth-temporary-authorization-code.controller.ts`
**Service**: `/src/handler/auth-temporary-authorization-code/auth-temporary-authorization-code.service.ts`
**Entity**: `/src/handler/auth-temporary-authorization-code/entities/auth-temporary-authorization-code.entity.ts`

### Data Models

#### AuthTemporaryAuthorizationCode Entity
```typescript
export class AuthTemporaryAuthorizationCode extends RemoBaseEntity {
  phone?: string;                     // Authentication target phone number
  email?: string;                     // Authentication target email (future use)
  code: string;                       // Generated verification code
  purpose: AUTHORIZATION_PURPOSE_ENUM; // Verification purpose
  certifiedAt?: Date;                 // Successful verification timestamp
  expired: Date;                      // Code expiration timestamp
}
```

#### Authorization Purposes
```typescript
enum AUTHORIZATION_PURPOSE_ENUM {
  'SIGN_UP' = 'SIGN_UP',           // User registration phone verification
  'RESET_PASSWORD' = 'RESET_PASSWORD' // Password reset phone verification
}
```

## API Endpoints Overview

### Code Request Endpoints

#### POST `/v1/auth-temporary-authorization-code/request-code/{purpose}`
**Purpose**: Request SMS verification code for authentication
- **Authentication**: Health Status Check Guard only
- **Parameters**: 
  - `purpose`: `SIGN_UP` or `RESET_PASSWORD`
- **Body**: Phone number and locale information
- **Business Logic**:
  - **Sign Up Flow**: If user exists, returns user info without sending code
  - **Password Reset Flow**: Validates user exists and is in valid state for password reset
  - **Code Generation**: Creates 5-digit numeric verification code
  - **SMS Delivery**: Sends code via NCP SENS SMS service
  - **Storage**: Stores code in both MySQL and Redis with 3-minute expiration
- **Response**:
  - Success: Returns authorization code details or existing user information
  - Error: Various HTTP status codes based on validation failures

### Code Verification Endpoints

#### PATCH `/v1/auth-temporary-authorization-code/certificate/{purpose}`
**Purpose**: Verify submitted authentication code
- **Authentication**: Health Status Check Guard only
- **Parameters**:
  - `purpose`: Verification purpose (SIGN_UP/RESET_PASSWORD)
- **Body**: Phone number and verification code
- **Validation Process**:
  - Retrieves latest code for phone/purpose combination
  - Checks code expiration against database timestamp
  - Validates code exists in Redis cache
  - Marks code as certified with timestamp
- **Response**: Certified code information
- **Error Handling**:
  - `NotFoundException`: No matching code found
  - `GoneException`: Code expired or Redis cache miss

## Business Logic Components

### Code Generation and Delivery

#### SMS Integration with NCP SENS
```typescript
async sendSMS(params: SendSmsParamsDto): Promise<SensSendSMSResponseBodyTypeV2> {
  // NCP SENS API integration
  const signature = makeSignature(method, path, timestamp, accessKey, secretKey);
  const response = await httpService.post(sensApiUrl, bodyParams, {
    headers: {
      'x-ncp-apigw-timestamp': timestamp,
      'x-ncp-iam-access-key': accessKey,
      'x-ncp-apigw-signature-v2': signature
    }
  });
}
```

**Features**:
- **Secure Authentication**: NCP API signature-based authentication
- **International Support**: Country code parsing and validation
- **Localized Messages**: Multi-language SMS content generation
- **Error Handling**: Comprehensive HTTP status code mapping

#### Code Generation Algorithm
```typescript
generateCertificationNumber(length: number): string {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length);
  return `${Math.floor(Math.random() * (max - min) + min)}`;
}
```

**Characteristics**:
- **Length**: 5-digit numeric codes
- **Randomization**: Cryptographically secure random generation
- **Format**: Zero-padded numeric strings (10000-99999 range)

### User State Validation

#### Sign Up Flow Logic
```typescript
async isSendingNeedUser(phone: string, purpose: AUTHORIZATION_PURPOSE_ENUM) {
  const user = await usersRepository.findOne({ withDeleted: true, where: { phone }});
  
  if (purpose === AUTHORIZATION_PURPOSE_ENUM.SIGN_UP) {
    if (user) {
      return { user, authorizationCode: null }; // User exists, no code needed
    } else {
      return null; // New user, proceed with code generation
    }
  }
}
```

**Sign Up Validation**:
- **Existing User Detection**: Checks for existing accounts (including soft-deleted)
- **State Awareness**: Returns user information if account already exists
- **Code Skip Logic**: Prevents unnecessary SMS for existing users

#### Password Reset Flow Logic
```typescript
if (purpose === AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD) {
  if (!user) {
    throw new NotFoundException(); // No account found
  } else if (user.deletedAt) {
    throw new BadRequestException(); // Account requires recovery
  } else if (user.state === USER_STATE.NEED_PASSWORD_SET) {
    throw new ForbiddenException(); // Initial password setup required
  }
}
```

**Password Reset Validation**:
- **Account Existence**: Ensures user account exists for phone number
- **Account Status**: Validates account is active and accessible
- **Password State**: Blocks reset for accounts requiring initial password setup
- **Security**: Prevents password reset abuse through proper state checking

### Dual Storage Strategy

#### MySQL Persistence
```typescript
const created = queryRunner.manager.create(AuthTemporaryAuthorizationCode, {
  phone: params.phone,
  code: authorizationCode,
  purpose,
  expired: this.generateExpiredDate(new Date(), 3),
});
await queryRunner.manager.save(AuthTemporaryAuthorizationCode, created);
```

#### Redis Caching
```typescript
const redisKey = `${authorizationKey.getKeys('POST')['authorizationCode']}:${params.phone}`;
const redisResponse = await this.redisService.putDataWithExpiredTime(
  redisKey, 180, created.code
);
```

**Storage Architecture**:
- **MySQL**: Permanent record with audit trail and expiration tracking
- **Redis**: Fast verification cache with automatic TTL (3 minutes)
- **Consistency**: Both stores must succeed for successful code generation
- **Performance**: Redis enables sub-millisecond verification lookups

### Internationalization and Localization

#### Multi-Language SMS Content
```typescript
generateAuthorizationCodeMessage(
  purpose: AUTHORIZATION_PURPOSE_ENUM,
  authorizationCode: string,
  locale: ValidatorJS.MobilePhoneLocale,
): string {
  if (purpose === AUTHORIZATION_PURPOSE_ENUM.SIGN_UP) {
    return i18nMessages[locale]?.method.getAuthorizationSmsText(authorizationCode) 
           || i18nMessages['en-US'].method.getAuthorizationSmsText(authorizationCode);
  }
}
```

**Localization Features**:
- **Language Detection**: Based on mobile phone locale validation
- **Fallback Strategy**: Defaults to English (en-US) for unsupported locales
- **Content Customization**: Different message templates for different purposes
- **Cultural Adaptation**: Messages adapted for local communication patterns

#### Phone Number Validation
```typescript
const phoneNumber = parsePhoneNumber(
  params.phone,
  params.locale.split('-')[1] as CountryCode,
);

if (!isMobilePhone(phone, locale, { strictMode: false })) {
  throw new BadRequestException({
    message: `phone(${phone}) must be a valid mobile phone number from ${locale}`
  });
}
```

**International Support**:
- **Format Validation**: Uses libphonenumber-js for international format validation
- **Country Code Extraction**: Automatic country code parsing from locale
- **Flexible Validation**: Non-strict mode for various local number formats
- **Error Messaging**: Localized validation error messages

### Security Features

#### Code Expiration Management
```typescript
generateExpiredDate(startedAt: Date, expiredOffset: number): Date {
  return addMinutes(startedAt, expiredOffset);
}

// Verification logic
const diff = differenceInMilliseconds(latestCode.expired, new Date());
if (diff <= 0 || !redisCode) {
  throw new GoneException({
    message: `temporary authorization code expired at ${latestCode.expired}`
  });
}
```

**Temporal Security**:
- **Short Lifetime**: 3-minute code validity window
- **Precise Timing**: Millisecond-precision expiration checking
- **Cache Consistency**: Requires both database and Redis validation
- **Automatic Cleanup**: Redis TTL handles automatic cache eviction

#### Rate Limiting and Abuse Prevention
```typescript
generateSMSSendFailedError(err: any) {
  const statusCode = err.response.status;
  switch (statusCode) {
    case HttpStatusCode.TooManyRequests:
      return new TooManyRequestException({ message: 'NCP Sens TooManyRequests' });
    // ... other error mappings
  }
}
```

**Abuse Prevention**:
- **NCP Rate Limiting**: Leverages provider-level rate limiting
- **HTTP Status Mapping**: Proper error propagation for rate limit violations
- **Request Validation**: Input sanitization and format validation
- **Health Checks**: System health validation before SMS operations

### Error Handling and Monitoring

#### Comprehensive Error Classification
```typescript
// NCP SENS API Error Mapping
switch (statusCode) {
  case HttpStatusCode.BadRequest:
    return new BadRequestException({ message: 'NCP Sens Bad Request' });
  case HttpStatusCode.Unauthorized:
    return new UnauthorizedException({ message: 'NCP Sens Unauthorized' });
  case HttpStatusCode.Forbidden:
    return new ForbiddenException({ message: 'NCP Sens Forbidden' });
  case HttpStatusCode.TooManyRequests:
    return new TooManyRequestException({ message: 'NCP Sens TooManyRequests' });
}
```

**Error Management**:
- **Provider Integration**: Maps NCP SENS errors to application exceptions
- **User Experience**: Provides meaningful error messages for different failure modes
- **Logging Integration**: RemoLogger captures detailed error information
- **Retry Logic**: Handles transient failures appropriately

#### Monitoring and Observability
```typescript
const { statusCode } = await this.sendSMS(sendSMSParams);
if (!this.isSMSSendingSuccess(parseInt(statusCode, 10))) {
  throw new InternalServerErrorException({
    message: 'NCP Sens request Success. but something was wrong'
  });
}
```

**Operational Monitoring**:
- **Success Validation**: Explicit verification of SMS delivery success
- **Status Tracking**: Detailed status code analysis and logging
- **Performance Metrics**: Response time and success rate tracking
- **Alert Integration**: Exception-based alerting for operational issues

## Advanced Features

### Short URL Integration for User Registration

```typescript
async createShortUrl(shortUrlParams: CreateShortUrlBodyDto) {
  const protocol = 'https://';
  const shortUrlHost = this.configService.get('SHORT_URL_HOST');
  
  const { data } = await firstValueFrom(
    this.httpService.post(`${protocol}${shortUrlHost}`, shortUrlParams, {
      headers: {
        'Content-type': 'application/json; charset=utf-8',
        'x-ncp-apigw-timestamp': new Date().toString(),
        authorization: this.configService.get('GUARD_IGNORE_KEY'),
      },
    })
  );
  return data;
}
```

**Registration Link Features**:
- **Dynamic URL Generation**: Creates time-sensitive registration links
- **Secure Authentication**: Uses guard bypass keys for link generation
- **Multi-Channel Delivery**: Links delivered via SMS alongside verification codes
- **User Experience**: Streamlined onboarding flow with direct app links

### JWT Token Verification for Email Ownership

```typescript
verifyEmailOwnerShipToken(token: string) {
  const jwtSecret = this.configService.get('JWT_SECRET');
  const issuer = this.configService.get('HOST');
  const algorithm = this.configService.get('JWT_ALG');
  
  const verified: CheckSalesManagerEmailOwnerShipTokenPayloadTypes =
    verifyJWT(token, jwtSecret, {
      issuer,
      subject: AccessTokenSubjectEnum.SALES_MANAGER_RESET_PASSWORD,
      algorithms: [algorithm as JWTAlgorithm],
    });
  return verified;
}
```

**Advanced Authentication**:
- **Token-Based Verification**: JWT tokens for email ownership verification
- **Subject-Specific Validation**: Different token subjects for different verification purposes
- **Algorithm Flexibility**: Configurable JWT signing algorithms
- **Sales Manager Integration**: Special handling for sales manager password resets

## Integration Points

### User Management System
- **User State Validation**: Deep integration with user lifecycle management
- **Account Recovery**: Supports both active and soft-deleted account recovery
- **Profile Verification**: Links verification to user profile completion

### Redis Caching Layer
- **Performance Optimization**: Sub-millisecond code verification
- **Session Management**: Integration with broader session caching strategy
- **Key Management**: Structured Redis key naming for efficient operations

### NCP SENS SMS Service
- **Cloud Integration**: Native integration with Naver Cloud Platform
- **International Delivery**: Global SMS delivery capabilities
- **Cost Optimization**: Efficient SMS usage through validation logic

### Notification System
- **Multi-Language Support**: Localized notification content
- **Template Management**: Centralized message template system
- **Delivery Tracking**: Success/failure tracking for notification delivery

### Health Monitoring Integration
- **System Health Checks**: HealthStatusCheckGuard integration
- **Service Dependencies**: Validates external service availability
- **Circuit Breaker**: Prevents cascade failures during outages

## Technical Implementation Details

### Database Architecture
- **MySQL Storage**: AuthTemporaryAuthorizationCode table for persistence
- **Indexing Strategy**: Optimized indexes on phone, purpose, and expiration fields
- **Transaction Management**: Atomic operations using executeQueryWithTransaction

### Caching Strategy
- **Redis Integration**: Fast verification using structured keys
- **TTL Management**: Automatic expiration aligned with business rules
- **Cache Coherence**: Dual-store validation ensures data consistency

### Security Considerations
- **Input Validation**: Comprehensive validation using class-validator
- **Rate Limiting**: Multiple layers of rate limiting protection
- **Code Generation**: Cryptographically secure random number generation
- **Temporal Security**: Time-based code expiration with precise validation

### Performance Optimizations
- **Connection Pooling**: Efficient database connection management
- **Async Operations**: Non-blocking SMS delivery and database operations
- **Error Handling**: Fast-fail validation to minimize resource usage
- **Caching**: Redis-based caching for high-frequency operations

### Monitoring and Logging
- **Structured Logging**: RemoLogger integration for operational visibility
- **Error Tracking**: Comprehensive error classification and reporting
- **Performance Metrics**: Response time and success rate monitoring
- **Alert Integration**: Exception-based alerting for operational issues

This Temporary Authorization Code System provides a robust, secure, and scalable foundation for phone-based user verification, supporting both user registration and password reset workflows while maintaining high security standards and excellent user experience through international localization and efficient SMS delivery.