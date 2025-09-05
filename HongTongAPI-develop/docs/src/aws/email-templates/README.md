# Email Templates Component Documentation

## Component Overview

**Location**: `./src/aws/email-templates/`  
**Type**: Static Template Generators  
**Priority**: P0 (Critical Infrastructure)  
**Purpose**: HTML email template generation for sales partner communications

## Architecture Summary

### Core Structure
```
src/aws/email-templates/
└── send-sales-manager-welcome.ts  (406 lines)
```

This component provides four specialized email template generators for sales partner management workflow, each generating complete HTML email messages with bilingual content (Korean/English).

## Technical Implementation

### Dependencies
- **class-transformer**: `instanceToPlain()` for DTO sanitization
- **AWS DTO Types**: Email template parameter definitions

### Template Functions

#### 1. Welcome Message Generator
```typescript
generateEmailTemplateWelcomeMessageToSalesManager(params: GenerateMailTemplateWelcomeDto)
```
**Purpose**: Initial partner welcome with login credentials
**Template Data**:
- `salesPartnerCompanyName`: Partner company name
- `phone`: Partner ID (mobile number)
- `password`: Temporary password
- `accessSiteURL`: Login portal URL
- `contactEmailAddress`: Support email
- `contactPhone`: Support phone

#### 2. Referral Code Notification
```typescript
generateEmailTemplateNotifyReferralCodeToSalesManager(params: GenerateMailTemplateReferralCodeDto)
```
**Purpose**: Referral code delivery for partner program
**Template Data**:
- `referralCode`: Unique partner referral code
- Additional fields identical to welcome template

#### 3. Email Ownership Verification
```typescript
generateEmailTemplateForCheckEmailOwnerShipToSalesManager(params, accessSiteURL, accessSiteHost, contactPhone, contactEmailAddress)
```
**Purpose**: Email verification for password reset flow
**Template Data**:
- `salesPartnerEmail`: Partner email address
- `temporaryToken`: Verification token
- `accessSiteURL`: Verification link with token parameter

#### 4. Temporary Password Reset
```typescript
generateEmailTemplateForSendTemporaryPasswordToSalesManager(params, accessSiteURL, contactPhone, contactEmailAddress)
```
**Purpose**: New temporary password delivery after verification
**Template Data**:
- `salesPartnerCompanyName`: Company name
- `password`: New temporary password
- `accessSiteURL`: Login portal

## Business Logic

### Partner Onboarding Workflow
1. **Registration**: Welcome email with initial credentials
2. **Referral Setup**: Referral code notification for partner program
3. **Password Reset**: Email verification → temporary password delivery
4. **Security**: Password change requirement on first login

### Template Features
- **Bilingual Content**: Korean primary, English secondary
- **Corporate Branding**: 현장통2.0 theme with #E61F17 brand color
- **Responsive Design**: HTML email best practices
- **Security Emphasis**: Password change requirements highlighted
- **Contact Information**: Support channels included

## Email Template Structure

### Standard Layout
```html
<!DOCTYPE html>
<html lang="ko">
  <head><meta charset="utf-8" /></head>
  <body>
    <!-- Header: Brand banner with slogan -->
    <div style="background-color: #E61F17; ...">
      현장통2.0 - 단 하나로, 건설현장 안전보건 관리체계 구축 가능!
    </div>
    
    <!-- Korean Content Section -->
    <div style="padding: 24px; ...">
      <h2>안녕하세요, {partnerName}님!</h2>
      <!-- Template-specific content -->
    </div>
    
    <!-- Separator -->
    <hr style="border-top: 1px solid #E61F17;" />
    
    <!-- English Content Section -->
    <div>
      <h2>Hello, {partnerName}!</h2>
      <!-- English translation -->
    </div>
    
    <!-- Footer: Copyright -->
    <div style="background-color: #F2F2F2; ...">
      © 2023 현장통2.0. All rights reserved.
    </div>
  </body>
</html>
```

## Integration Points

### Input Sources
- **AWS DTO Module**: Template parameter definitions
- **Sales Partner Service**: Partner registration/management
- **Authentication System**: Password reset flows
- **Contact Configuration**: Support channel information

### Output Consumers
- **AWS SES Service**: Email delivery
- **Partner Management Controllers**: Registration/reset endpoints
- **Authentication Guards**: Email verification workflow

## Security Considerations

### Data Sanitization
- `instanceToPlain()` used to prevent prototype pollution
- Template parameters properly escaped in HTML context

### Sensitive Information
- Temporary passwords transmitted via secure email
- Verification tokens with limited lifespan
- Password change enforcement messaging

### Access Control
- Templates only used by authenticated services
- No direct public exposure of template functions

## Business Domain Context

### Sales Partner Management
- **현장통 2.0**: Construction site safety management platform
- **세일즈파트너**: Partner program for service distribution
- **추천코드**: Referral system for partner attribution
- **임시 비밀번호**: Security-first credential management

### Communication Strategy
- **Professional Tone**: Formal business communication
- **Clear Instructions**: Step-by-step security guidance
- **Brand Consistency**: Corporate identity reinforcement
- **Accessibility**: Bilingual support for international partners

## Technical Specifications

### Template Generation
- **Input**: DTO parameters + configuration strings
- **Processing**: String interpolation with HTML structure
- **Output**: Complete HTML email ready for delivery
- **Error Handling**: Dependent on calling service validation

### Performance Characteristics
- **Lightweight**: Pure string generation, no external calls
- **Synchronous**: Immediate template return
- **Memory Efficient**: No template caching required
- **Stateless**: No side effects or persistent state

## Reconstruction Guidelines

### File Organization
```typescript
// Single file exports all template generators
export const generateEmailTemplateWelcomeMessageToSalesManager = (params) => { /* */ };
export const generateEmailTemplateNotifyReferralCodeToSalesManager = (params) => { /* */ };
export const generateEmailTemplateForCheckEmailOwnerShipToSalesManager = (params, ...) => { /* */ };
export const generateEmailTemplateForSendTemporaryPasswordToSalesManager = (params, ...) => { /* */ };
```

### Template Pattern
- HTML5 doctype with Korean locale
- Inline CSS for email client compatibility  
- Brand color (#E61F17) for headers and accents
- Structured content sections (header, Korean, separator, English, footer)
- Template variable interpolation using `${variable}` syntax

### Dependency Requirements
- Import DTO types from `../dto/generate-mail-template-welcome.dto`
- Use `instanceToPlain` from `class-transformer` for security
- Maintain parameter consistency across template variations

### Business Requirements
- Bilingual content (Korean primary, English secondary)
- Corporate branding and professional presentation
- Security messaging for password handling
- Contact information inclusion for support
- Copyright and legal footer inclusion

This component serves as the critical communication infrastructure for the 현장통 2.0 sales partner ecosystem, ensuring professional, secure, and accessible partner onboarding and management communications.