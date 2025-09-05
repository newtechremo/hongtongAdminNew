# AWS DTO Documentation

## Component Overview
**Path**: `./src/aws/dto/`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**Files**: 1  
**Purpose**: AWS Service Integration Data Transfer Objects

This component provides critical data transfer objects (DTOs) for AWS service integrations in the 현장통 (HongTong) API system. As a P0 priority component, it forms essential infrastructure for AWS SES email service operations, specifically handling email template generation and sales partner management workflows.

## Technical Architecture

### Module Structure
```
dto/
└── generate-mail-template-welcome.dto.ts    # Email template DTOs and types
```

### Core Integration Pattern
The DTOs follow NestJS standard patterns optimized for AWS SES integration:

```typescript
// Type Definition → DTO Class → Constructor Pattern
export type PropsType = { /* properties */ };
export class Dto {
  @ApiProperty() @IsValidator() property: Type;
  constructor(props?: PropsType) { /* initialization */ }
}
```

## Detailed Component Analysis

### File: `generate-mail-template-welcome.dto.ts`

**Purpose**: Comprehensive DTO collection for AWS SES email template generation and sales partner management

**Size**: 209 lines  
**Classes**: 6 DTO classes  
**Types**: 4 TypeScript type definitions  
**Validators**: Email, JWT, String validation decorators

## Type Definitions Analysis

### 1. Base Props Type (`GenerateMailTemplateToSalesManagerDtoBasePropsType`)

**Location**: Lines 4-11

```typescript
export type GenerateMailTemplateToSalesManagerDtoBasePropsType = {
  salesPartnerCompanyName: string;
  salesPartnerEmail: string;
  phone: string;
  accessSiteURL: string;
  contactEmailAddress: string;
  contactPhone: string;
};
```

**Purpose**: Base type for all sales manager email templates

**Properties**:
- `salesPartnerCompanyName`: Sales partner company name
- `salesPartnerEmail`: Sales partner email address
- `phone`: Sales partner phone number
- `accessSiteURL`: URL for sales partner portal access
- `contactEmailAddress`: Contact email (info@tongpeoples.com)
- `contactPhone`: Contact phone number

**Usage Pattern**: Extended by specific email template types

### 2. Welcome Template Props (`GenerateMailTemplateWelcomeDtoPropsType`)

**Location**: Lines 12-15

```typescript
export type GenerateMailTemplateWelcomeDtoPropsType =
  GenerateMailTemplateToSalesManagerDtoBasePropsType & {
    password: string;
  };
```

**Purpose**: Type for welcome email template with temporary password

**Extension**: Adds `password` field to base props

**Business Context**: Used when onboarding new sales partners with temporary passwords

### 3. Referral Code Template Props (`GenerateMailTemplateReferralCodeDtoPropsType`)

**Location**: Lines 16-19

```typescript
export type GenerateMailTemplateReferralCodeDtoPropsType =
  GenerateMailTemplateToSalesManagerDtoBasePropsType & {
    referralCode: string;
  };
```

**Purpose**: Type for referral code email template

**Extension**: Adds `referralCode` field to base props

**Business Context**: Used when sending referral codes to sales partners

### 4. JWT Payload Type (`CheckSalesManagerEmailOwnerShipTokenPayloadTypes`)

**Location**: Lines 20-24

```typescript
export type CheckSalesManagerEmailOwnerShipTokenPayloadTypes = {
  salesPartnerCompanyName: string;
  salesPartnerEmail: string;
  salesManagerUUID: string;
};
```

**Purpose**: JWT token payload structure for email ownership verification

**Security Context**: Contains verified information for password reset flow

## DTO Class Analysis

### 1. GenerateMailTemplateWelcomeDto

**Location**: Lines 25-87  
**Purpose**: Welcome email template data transfer object

**Properties with Validation**:
```typescript
@ApiProperty({ description: `세일즈 파트너 회사 이름.` })
@IsString()
salesPartnerCompanyName: string;

@ApiProperty({ description: `세일즈 파트너 Email` })
@IsString()
salesPartnerEmail: string;

@ApiProperty({ description: `세일즈 파트너에게 전화번호` })
@IsString()
phone: string;

@ApiProperty({ description: `임시 비밀번호(홍통비밀번호 규칙)` })
@IsString()
password: string;

@ApiProperty({ description: `세일즈 파트너 페이지 URL` })
@IsString()
accessSiteURL: string;

@ApiProperty({ description: `리모 이메일. info@tongpeoples.com` })
@IsString()
contactEmailAddress: string;

@ApiProperty({ description: `리모 전화번호` })
@IsString()
contactPhone: string;
```

**Constructor Pattern**:
```typescript
constructor(props?: GenerateMailTemplateWelcomeDtoPropsType) {
  if (props) {
    // Property assignment for all fields
  }
}
```

**Business Logic**:
- **Temporary Password**: Follows 홍통(HongTong) password rules
- **Security Guidance**: Encourages users to change to strong passwords
- **Contact Information**: Provides support contact details

### 2. GenerateMailTemplateReferralCodeDto

**Location**: Lines 88-150  
**Purpose**: Referral code email template data transfer object

**Key Differences from Welcome DTO**:
- Replaces `password` with `referralCode` field
- Same validation and constructor pattern
- Similar business context properties

**Validation**:
```typescript
@ApiProperty({ description: `세일즈 파트너에게 발급된 추천코드 코드 값` })
@IsString()
referralCode: string;
```

**Business Context**: Used for referral program management and partner acquisition

### 3. GenerateSalesManagerCheckEmailOwnerShipQueryDto

**Location**: Lines 151-164  
**Purpose**: Query DTO for email ownership verification

**Critical Security Field**:
```typescript
@ApiProperty({ description: `Email 소유권 확인 후 비밀번호 재발행을 위한 토큰` })
@IsJWT()
temporaryToken: string;
```

**Security Features**:
- **JWT Validation**: Uses `@IsJWT()` decorator for token format validation
- **API Server Issued**: Token must be issued by the API server
- **Purpose-Specific**: Designed specifically for password reset flows

### 4. GenerateSalesManagerCheckEmailOwnerShipBodyDto

**Location**: Lines 165-178  
**Purpose**: Request body DTO for email ownership verification

**Email Validation**:
```typescript
@ApiProperty({ description: `세일즈 파트너 Email` })
@IsEmail()
email: string;
```

**Validation Features**:
- **Email Format**: Uses `@IsEmail()` for proper email validation
- **Required Field**: Non-nullable email requirement

### 5. GenerateSalesManagerCheckEmailOwnerShipDto

**Location**: Lines 179-188  
**Purpose**: Combined DTO for email ownership check operations

**Properties**:
```typescript
salesPartnerEmail: string;
temporaryToken: string;
```

**Note**: No validation decorators - likely used for internal service operations

### 6. GenerateSalesManagerResetTemporaryPasswordDto

**Location**: Lines 189-208  
**Purpose**: DTO for resetting sales manager temporary passwords

**Properties**:
```typescript
@IsString()
salesPartnerCompanyName: string;

@IsString()
salesPartnerEmail: string;

@IsString()
password: string;
```

**Security Context**: Part of password reset workflow after email verification

## Dependencies

### External Dependencies
- **@nestjs/swagger**: `^6.1.4`
  - Used for: `@ApiProperty` decorators for Swagger documentation
  - Purpose: API documentation generation
- **class-validator**: `^0.14.0`
  - Used for: `@IsEmail`, `@IsJWT`, `@IsString` validation decorators
  - Purpose: Request validation and data integrity

### Internal Dependencies
**None** - This is a pure DTO module with no internal dependencies

### Usage Dependencies
This component is consumed by:
- **AWS SES Service**: Email template generation and sending
- **Sales Partner Management**: Partner onboarding workflows
- **Authentication System**: Password reset and email verification flows
- **API Controllers**: Request/response data validation

## Integration Points

### 1. AWS SES Integration
Primary integration with AWS Simple Email Service:

```typescript
// Email service usage pattern
import { GenerateMailTemplateWelcomeDto } from '../dto/generate-mail-template-welcome.dto';

class AwsEmailService {
  async sendWelcomeEmail(dto: GenerateMailTemplateWelcomeDto) {
    const template = this.generateWelcomeTemplate(dto);
    return await this.sesClient.sendEmail({
      Source: 'no-reply@tongpeoples.com',
      Destination: { ToAddresses: [dto.salesPartnerEmail] },
      Message: {
        Subject: { Data: '현장통 세일즈 파트너 환영합니다' },
        Body: { Html: { Data: template } }
      }
    });
  }
}
```

### 2. Sales Partner Onboarding Flow
```typescript
// Complete onboarding workflow
const onboardingFlow = async (partnerData: PartnerRegistrationData) => {
  // 1. Create temporary password
  const tempPassword = generateTemporaryPassword();
  
  // 2. Send welcome email
  const welcomeDto = new GenerateMailTemplateWelcomeDto({
    salesPartnerCompanyName: partnerData.companyName,
    salesPartnerEmail: partnerData.email,
    phone: partnerData.phone,
    password: tempPassword,
    accessSiteURL: 'https://partner.tongpeoples.com',
    contactEmailAddress: 'info@tongpeoples.com',
    contactPhone: process.env.SUPPORT_PHONE
  });
  
  await emailService.sendWelcomeEmail(welcomeDto);
  
  // 3. Generate referral code
  const referralCode = generateReferralCode();
  const referralDto = new GenerateMailTemplateReferralCodeDto({
    ...welcomeDto,
    referralCode
  });
  
  await emailService.sendReferralCode(referralDto);
};
```

### 3. Password Reset Security Flow
```typescript
// Secure password reset workflow
const passwordResetFlow = async (email: string) => {
  // 1. Verify email ownership
  const verificationDto = new GenerateSalesManagerCheckEmailOwnerShipBodyDto({ email });
  
  // 2. Generate secure JWT token
  const tokenPayload: CheckSalesManagerEmailOwnerShipTokenPayloadTypes = {
    salesPartnerCompanyName: partner.companyName,
    salesPartnerEmail: email,
    salesManagerUUID: partner.uuid
  };
  
  const temporaryToken = jwt.sign(tokenPayload, process.env.JWT_SECRET, { 
    expiresIn: '1h' 
  });
  
  // 3. Send verification email
  const queryDto = new GenerateSalesManagerCheckEmailOwnerShipQueryDto({ temporaryToken });
  
  // 4. After verification, reset password
  const resetDto = new GenerateSalesManagerResetTemporaryPasswordDto({
    salesPartnerCompanyName: partner.companyName,
    salesPartnerEmail: email,
    password: newTemporaryPassword
  });
};
```

## Business Logic & Rules

### 1. Sales Partner Management Rules
- **Company Information**: Required company name and email for all operations
- **Contact Details**: Mandatory phone numbers for support and communication
- **Access Control**: Specific portal URL for sales partner access
- **Support Integration**: Consistent contact information (info@tongpeoples.com)

### 2. Security Rules
- **Temporary Passwords**: Must follow 홍통(HongTong) password rules
- **JWT Tokens**: Server-issued tokens for email verification
- **Email Validation**: Strict email format validation
- **Password Reset**: Secure two-step verification process

### 3. Communication Rules
- **Welcome Flow**: Immediate welcome email with temporary credentials
- **Referral System**: Separate referral code distribution
- **Support Channels**: Consistent contact information across all templates
- **Language**: Korean language descriptions for UI elements

## Technical Specifications

### 1. Validation Strategy
```typescript
// Comprehensive validation decorators
@IsString()     // String format validation
@IsEmail()      // Email format validation  
@IsJWT()        // JWT token format validation
@ApiProperty()  // Swagger documentation
```

### 2. Constructor Pattern
```typescript
// Consistent constructor pattern across all DTOs
constructor(props?: TypeDefinition) {
  if (props) {
    // Property assignment with null-safety
    Object.assign(this, props);
  }
}
```

### 3. Type Safety Implementation
```typescript
// Type-safe prop definitions
export type SpecificPropsType = BasePropsType & {
  additionalField: string;
};

// Type-safe constructor usage
const dto = new SpecificDto(typedProps);
```

## Reconstruction Guidelines

### 1. Essential DTO Structure
```typescript
// Basic DTO template
export class NewAwsDto {
  @ApiProperty({
    description: 'Korean description for property',
    required: true,
    nullable: false,
  })
  @IsString() // or appropriate validator
  property: string;

  constructor(props?: { property: string }) {
    if (props) {
      this.property = props.property;
    }
  }
}
```

### 2. Type Definition Pattern
```typescript
// Accompanying type definition
export type NewAwsDtoPropsType = {
  property: string;
  // Additional properties
};
```

### 3. Validation Requirements
```typescript
// Required validation decorators
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsJWT } from 'class-validator';

// Apply appropriate validators based on data type:
// @IsString() - for text fields
// @IsEmail() - for email addresses
// @IsJWT() - for JWT tokens
// @IsUrl() - for URLs (if needed)
```

### 4. AWS Service Integration
```typescript
// Service integration pattern
class AwsService {
  async processEmailTemplate(dto: GenerateMailTemplateWelcomeDto) {
    // 1. Validate DTO (handled by NestJS validation pipe)
    // 2. Generate email template content
    // 3. Call AWS SES API
    // 4. Handle response and errors
  }
}
```

## Critical Infrastructure Role

As a P0 priority component, this AWS DTO module is essential for:

### 1. Sales Partner Operations
- **Onboarding**: Welcome email generation for new partners
- **Communication**: Referral code distribution and management  
- **Support**: Consistent contact information across all communications
- **Access Management**: Portal URL and credential distribution

### 2. Security Operations
- **Authentication**: JWT token validation for secure operations
- **Password Management**: Secure temporary password distribution
- **Email Verification**: Ownership verification for password resets
- **Data Validation**: Comprehensive input validation for all operations

### 3. AWS Service Integration
- **SES Integration**: Email template data structure for AWS SES
- **Template Management**: Consistent email template generation
- **Error Handling**: Validation prevents malformed AWS API calls
- **Performance**: Optimized data structures for AWS service calls

### 4. Business Process Support
- **Partner Acquisition**: Automated onboarding email workflows
- **Customer Support**: Standardized contact information distribution
- **Compliance**: Consistent data handling for regulatory requirements
- **User Experience**: Professional email templates with proper formatting

## System Integration Context

This component integrates with:
- **AWS SES Service**: Email sending and template generation
- **Sales Partner Management System**: Partner onboarding and management
- **Authentication System**: Secure token validation and password management
- **API Controllers**: Request/response data validation and documentation
- **Error Handling System**: Validation error generation and handling
- **Swagger Documentation**: Automatic API documentation generation
- **NestJS Validation Pipeline**: Request validation and transformation

✅ **Created documentation**: `./docs/src/aws/dto/README.md`