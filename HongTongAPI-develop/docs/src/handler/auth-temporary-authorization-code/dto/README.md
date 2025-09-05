# Auth Temporary Authorization Code DTOs

## Component Overview

**Path**: `./src/handler/auth-temporary-authorization-code/dto`  
**Type**: Data Transfer Objects  
**Priority**: P2 (Supporting functionality)  
**Domain**: Authentication/Authorization  

This module contains the Data Transfer Objects (DTOs) for the temporary authorization code system, which handles two-factor authentication via SMS and email verification codes in the HongTong system.

## Purpose

The auth-temporary-authorization-code/dto component provides:
- API request/response contracts for temporary authorization code operations
- Input validation for authentication code generation and verification
- SMS/Email verification workflow data structures
- Type-safe interfaces for multi-channel authentication

## Technical Architecture

### File Structure
```
dto/
├── create-auth-temporary-authorization-code.dto.ts  # Code generation request
├── send-sms-dto.ts                                 # SMS sending data structures
└── update-auth-temporary-authorization-code.dto.ts # Code verification request
```

### Core Components

#### 1. CreateAuthTemporaryAuthorizationCodeDto
- **Purpose**: Handles requests to generate temporary authorization codes
- **Features**: 
  - Dual-channel support (SMS or Email)
  - Locale-specific phone number validation
  - Mutually exclusive phone/email validation

#### 2. SendSmsDto & SendSmsParamsDto
- **Purpose**: Naver SENS SMS API integration
- **Features**:
  - SMS/LMS/MMS message type support
  - Country code handling
  - Message payload structure

#### 3. UpdateAuthTemporaryAuthorizationCodeDto
- **Purpose**: Handles authorization code verification requests
- **Features**:
  - Code validation
  - Channel identification (phone or email)
  - Descriptive API documentation

## Dependencies

### Internal Dependencies
- `../types/SensType` - SMS service type definitions
- `../interfaces/SensV2` - SMS API interfaces
- `../../../utils/validators/localeValidator` - Custom phone validation
- `../../../utils/MarkDownUtils` - Documentation utilities

### External Dependencies
- `@nestjs/swagger` - API documentation
- `class-validator` - DTO validation decorators
- `validator` - Validation library

## Core Implementation Details

### CreateAuthTemporaryAuthorizationCodeDto

**Fields:**
- `locale` (required): Mobile phone locale (158 supported locales)
- `phone` (optional): Mobile number for SMS verification
- `email` (optional): Email address for email verification

**Validation Rules:**
- Exactly one of `phone` or `email` must be provided
- Phone numbers validated against specified locale
- Email addresses validated using standard format

**Usage Context:**
```typescript
// SMS verification request
{
  locale: 'ko-KR',
  phone: '01012345678'
}

// Email verification request  
{
  locale: 'ko-KR',
  email: 'user@example.com'
}
```

### SendSmsDto & SendSmsParamsDto

**SendSmsDto Interface:**
- `type`: Message type (SMS/LMS/MMS)
- `countryCode`: Country code for international messaging
- `content`: Message content
- `from`: Sender phone number
- `messages`: Array of recipient messages

**SendSmsParamsDto Extension:**
- Picks specific fields from SendSmsDto
- Adds `to` field for single recipient
- Simplifies API for single message sending

**Integration:**
- Implements `ISensSendSMSRequestBodyTypeV2` interface
- Compatible with Naver SENS SMS API v2
- Supports multiple message types and formats

### UpdateAuthTemporaryAuthorizationCodeDto

**Fields:**
- `phone` (optional): Phone number that received the code
- `email` (optional): Email address that received the code  
- `code` (required): The verification code to validate

**Validation Rules:**
- Exactly one of `phone` or `email` must be provided
- Code is required and must be string
- Matches the channel used for code generation

**Business Logic:**
- Used to verify codes sent via SMS or email
- Validates against stored temporary authorization codes
- Supports multiple authentication purposes

## Business Logic and Rules

### Authentication Flow
1. **Code Generation**: Client requests code via CreateDto
2. **Code Delivery**: System sends code via SMS/email
3. **Code Verification**: Client submits code via UpdateDto
4. **Code Validation**: System validates and marks as used

### Channel Selection Rules
- Mobile verification preferred for Korean users
- Email verification as fallback option
- Mutually exclusive channel selection
- Locale-specific validation for phone numbers

### Validation Rules
- Phone numbers must match specified locale format
- Email addresses must pass standard validation
- Verification codes are required for all operations
- Channel consistency between generation and verification

## Integration Points

### With Parent Module
- Used by `auth-temporary-authorization-code.controller.ts`
- Validated by `auth-temporary-authorization-code.service.ts`
- Related to `auth-temporary-authorization-code.entity.ts`

### With SMS Service
- SendSmsDto integrates with Naver SENS API
- Type-safe SMS payload construction
- Error handling for SMS delivery

### With Validation System
- Custom locale validator for phone numbers
- Standard email validation
- Class-validator integration for automatic validation

### With API Documentation
- Swagger decorators for API documentation
- Comprehensive field descriptions
- Usage examples and validation rules

## Technical Specifications

### Supported Locales (158 total)
Key locales include:
- `ko-KR` (South Korea) - Primary target
- `en-US`, `en-GB` (English variants)
- `ja-JP` (Japan)
- `zh-CN`, `zh-TW` (Chinese variants)
- And 150+ additional locales

### SMS Message Types
- **SMS**: Short messages (up to 90 bytes)
- **LMS**: Long messages (up to 2000 bytes)
- **MMS**: Multimedia messages (with attachments)

### Validation Constraints
- Phone numbers: Locale-specific format validation
- Email addresses: RFC 5322 compliance
- Verification codes: String type, non-empty

## Error Handling

### Validation Errors
- Invalid phone format for specified locale
- Invalid email format
- Missing required fields
- Conflicting channel specifications

### Business Logic Errors
- Code expiration handling
- Invalid purpose specification
- Channel mismatch between generation and verification

## Usage Examples

### Generate SMS Code
```typescript
const createDto = new CreateAuthTemporaryAuthorizationCodeDto();
createDto.locale = 'ko-KR';
createDto.phone = '01012345678';
// email field remains undefined
```

### Generate Email Code
```typescript
const createDto = new CreateAuthTemporaryAuthorizationCodeDto();
createDto.locale = 'ko-KR';
createDto.email = 'user@example.com';
// phone field remains undefined
```

### Verify Code
```typescript
const updateDto = new UpdateAuthTemporaryAuthorizationCodeDto();
updateDto.phone = '01012345678';  // or email
updateDto.code = '123456';
```

### SMS Payload
```typescript
const smsDto = new SendSmsDto();
smsDto.type = 'SMS';
smsDto.countryCode = '82';
smsDto.content = 'Your verification code is: 123456';
smsDto.from = '01012345678';
smsDto.messages = [{ to: '01087654321' }];
```

## Reconstruction Guidelines

### Setting Up DTOs
1. Install validation dependencies
2. Configure custom validators
3. Set up Swagger documentation
4. Implement error handling

### Adding New Channels
1. Add new optional field to CreateDto
2. Update validation logic
3. Add corresponding field to UpdateDto
4. Update documentation

### Extending SMS Features
1. Add new fields to SendSmsDto
2. Update interface compatibility
3. Test with SMS service provider
4. Update type definitions

### Localization Support
1. Add new locales to validation
2. Update locale documentation
3. Test phone number formats
4. Update API documentation

## Related Components

### Entity Layer
- `../entities/auth-temporary-authorization-code.entity.ts`
- `../entities/auth-temporary-authorization-code.interface.ts`

### Service Layer
- `../auth-temporary-authorization-code.service.ts`
- SMS service integration
- Email service integration

### Type Definitions
- `../types/SensType.ts` - SMS type definitions
- `../interfaces/SensV2.ts` - SMS API interfaces
- `../enum/authorization-purpose.enum.ts` - Purpose enumeration

### External Services
- Naver SENS SMS API
- Email delivery service
- Phone number validation service

## Future Enhancements

### Potential Improvements
1. **Multi-language Support**: Localized error messages
2. **Enhanced Validation**: Custom validation rules per locale
3. **Biometric Integration**: Support for fingerprint/face ID
4. **Rate Limiting**: Built-in rate limiting for code generation
5. **Analytics**: Usage tracking and analytics integration

### Technical Debt
1. **Hardcoded Locale List**: Should be configurable
2. **SMS Provider Coupling**: Tight coupling to Naver SENS
3. **Validation Complexity**: Complex mutual exclusion logic

## Security Considerations

### Data Protection
- No sensitive data stored in DTOs
- Codes are validated, not stored
- Channel information properly sanitized

### Validation Security
- Prevents code reuse attacks
- Locale validation prevents format attacks
- Channel verification prevents cross-channel attacks

### API Security
- Input validation on all fields
- Type safety for all operations
- Proper error message handling

---

*This DTO module provides the foundation for secure, multi-channel temporary authorization code authentication in the HongTong system.*