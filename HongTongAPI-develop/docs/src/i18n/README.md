# Internationalization (i18n) Module Documentation

## Overview

The `src/i18n/` directory contains the internationalization (i18n) system for the HongTong API, providing localized message templates and text content for the application. This module enables the system to support multiple languages and regions, primarily focusing on Korean (ko-KR) and English (en-US) localization for user-facing messages, notifications, and communication templates.

## Purpose

- **Multi-language Support**: Provide localized content for Korean and English users
- **Message Templating**: Centralized message templates for consistent communication
- **Dynamic Content**: Template functions that accept parameters for personalized messages
- **Communication Standards**: Standardized messaging across SMS, email, and push notifications
- **Maintainability**: Centralized management of all user-facing text content

## Technical Architecture

### Module Structure
```
src/i18n/
└── i18n.ts                          # Main internationalization definitions
```

### Dependencies

#### Internal Dependencies
- None - This module provides foundational localization services

#### External Dependencies
- No external dependencies - pure TypeScript message definitions

## Core Implementation Details

### 1. Message Structure

The i18n system is organized as a nested object structure with language codes as top-level keys:

```typescript
export const i18nMessages = {
  'ko-KR': {
    // Korean messages
  },
  'en-US': {
    // English messages
  }
};
```

### 2. Supported Languages

#### Korean (ko-KR)
- **Primary Language**: Main language for the HongTong system
- **Business Context**: Targets Korean construction industry users
- **Cultural Adaptation**: Uses appropriate honorifics and formal language

#### English (en-US)
- **Secondary Language**: English support for international users
- **Business Context**: Enables international expansion
- **Translation Quality**: Professional translations maintaining business context

### 3. Message Categories

#### Static Messages
Messages that don't require dynamic content:

```typescript
// Korean
riskAssessmentFCMTitle: `[위험성 평가] 확인`,
riskAssessmentFCMBody: `위험성 평가 확인이 필요합니다.`,

// English
riskAssessmentFCMTitle: `[위험성 평가] 확인`,
riskAssessmentFCMBody: `위험성 평가 확인이 필요합니다.`,
```

**Note**: Currently, both Korean and English use the same Korean text for FCM messages, indicating potential for future localization improvement.

#### Dynamic Message Templates
Function-based templates that accept parameters for personalized content:

```typescript
method: {
  getAuthorizationSmsText: (authorizationCode: string) =>
    `가입을 위한 본인 인증 번호입니다. ${authorizationCode}`,
  
  getAuthorizationSmsTextForModifyProfile: (authorizationCode: string) =>
    `프로필 수정을 위한 본인 인증 번호입니다. ${authorizationCode}`,
  
  getAuthorizationSmsTextForResetPassword: (authorizationCode: string) =>
    `비밀번호를 재설정을 위한 본인 인증 번호입니다. ${authorizationCode}`,
  
  getAuthorizationEmailTitleForResetPassword: () =>
    `비밀번호를 재설정을 위한 본인 인증 번호입니다.`,
  
  getSignUpSubjectHongTong: () => `현장통 가입을 위한 링크입니다.`,
  
  sendSingUpLinkHongTong: (link: string, password: string) =>
    `${link}\n비밀번호 ${password}`,
}
```

## Business Logic and Rules

### 1. Authentication Messages

#### SMS Verification
**Purpose**: Provide verification codes for various authentication scenarios.

**Message Types**:
- **User Registration**: `getAuthorizationSmsText`
- **Profile Modification**: `getAuthorizationSmsTextForModifyProfile`
- **Password Reset**: `getAuthorizationSmsTextForResetPassword`

**Business Rules**:
- All SMS messages include clear context about their purpose
- Verification codes are dynamically inserted into message templates
- Messages use formal Korean language appropriate for business communication

#### Email Communication
**Purpose**: Provide email-based authentication and onboarding.

**Message Types**:
- **Password Reset Email**: `getAuthorizationEmailTitleForResetPassword`
- **Sign-up Link**: `getSignUpSubjectHongTong` and `sendSingUpLinkHongTong`

**Business Rules**:
- Email subjects clearly indicate the purpose
- Sign-up emails include both link and password for immediate access
- Professional tone maintained across all email communications

### 2. Push Notifications

#### Risk Assessment Notifications
**Purpose**: Alert users about pending risk assessment confirmations.

**Message Structure**:
- **Title**: `[위험성 평가] 확인` (Risk Assessment Confirmation)
- **Body**: `위험성 평가 확인이 필요합니다.` (Risk assessment confirmation is required)

**Business Context**:
- Critical for construction site safety compliance
- Immediate attention required from workers
- Consistent formatting for easy recognition

### 3. User Onboarding

#### Account Setup
**Purpose**: Guide new users through the registration process.

**Components**:
- **Sign-up Link**: Provides direct access to registration
- **Temporary Password**: Includes password for immediate access
- **Clear Instructions**: Step-by-step guidance in native language

## Integration Points

### 1. With Authentication System
- **SMS Service**: Used for sending verification codes
- **Email Service**: Used for password reset and onboarding
- **User Registration**: Provides templates for new user communications

### 2. With Notification System
- **FCM Integration**: Push notification messages for mobile apps
- **Alert System**: Safety-related notifications for construction sites
- **User Engagement**: Automated messages for user actions

### 3. With Business Logic
- **Safety Compliance**: Risk assessment notification messages
- **User Management**: Account lifecycle communication
- **System Operations**: Operational notifications and alerts

## Technical Specifications

### 1. Message Template System

#### Function-based Templates
```typescript
// Template function signature
(parameter: string) => string

// Usage example
const message = i18nMessages['ko-KR'].method.getAuthorizationSmsText('123456');
// Result: "가입을 위한 본인 인증 번호입니다. 123456"
```

#### Static Message Access
```typescript
// Static message access
const title = i18nMessages['ko-KR'].riskAssessmentFCMTitle;
// Result: "[위험성 평가] 확인"
```

### 2. Type Safety

#### Message Interface
```typescript
interface I18nMessage {
  riskAssessmentFCMTitle: string;
  riskAssessmentFCMBody: string;
  method: {
    getAuthorizationSmsText: (authorizationCode: string) => string;
    getAuthorizationSmsTextForModifyProfile: (authorizationCode: string) => string;
    getAuthorizationSmsTextForResetPassword: (authorizationCode: string) => string;
    getAuthorizationEmailTitleForResetPassword: () => string;
    getSignUpSubjectHongTong: () => string;
    sendSingUpLinkHongTong: (link: string, password: string) => string;
  };
}
```

### 3. Performance Considerations

#### Memory Efficiency
- **Static Loading**: All messages loaded at application startup
- **No Runtime Compilation**: Template functions pre-compiled
- **Minimal Overhead**: Simple object lookup for message retrieval

#### Scalability
- **Language Addition**: Easy to add new languages by extending the structure
- **Message Growth**: Scalable structure for additional message types
- **Template Complexity**: Supports complex parameterized messages

## Current Limitations and Improvement Opportunities

### 1. Language Coverage
**Current State**: Limited to Korean and English
**Improvement**: Add support for additional languages as needed

### 2. Message Completeness
**Current State**: FCM messages not fully localized (Korean text in English section)
**Improvement**: Complete English translations for all messages

### 3. Template Complexity
**Current State**: Simple parameter substitution
**Improvement**: Support for pluralization, number formatting, date localization

### 4. Dynamic Loading
**Current State**: All messages loaded at startup
**Improvement**: Dynamic loading of language packs for better performance

## Reconstruction Guidelines

### 1. Adding New Languages
1. **Create Language Section**: Add new language code to `i18nMessages`
2. **Translate All Messages**: Ensure complete translation of all existing messages
3. **Test Templates**: Verify template functions work correctly with new language
4. **Update Types**: Add language code to type definitions

### 2. Adding New Messages
1. **Choose Appropriate Category**: Static message or template function
2. **Implement Both Languages**: Add to both Korean and English sections
3. **Follow Naming Convention**: Use descriptive, camelCase names
4. **Test Integration**: Verify message works in target components

### 3. Modifying Existing Messages
1. **Impact Analysis**: Check all usages before making changes
2. **Consistency Check**: Ensure changes are applied to all languages
3. **Business Review**: Verify message content with business stakeholders
4. **Translation Review**: Professional translation review for accuracy

### 4. Best Practices
1. **Professional Translation**: Use professional translators for business-critical messages
2. **Cultural Adaptation**: Adapt messages to cultural context, not just language
3. **Consistent Tone**: Maintain consistent tone across all messages
4. **Template Testing**: Test template functions with various parameter combinations

## Usage Examples

### 1. SMS Verification
```typescript
import { i18nMessages } from '../i18n/i18n';

// Send verification SMS
const verificationCode = '123456';
const message = i18nMessages['ko-KR'].method.getAuthorizationSmsText(verificationCode);
await smsService.send(phoneNumber, message);
```

### 2. Email Communication
```typescript
// Send password reset email
const subject = i18nMessages['ko-KR'].method.getAuthorizationEmailTitleForResetPassword();
const body = i18nMessages['ko-KR'].method.getAuthorizationSmsTextForResetPassword(resetCode);
await emailService.send(email, subject, body);
```

### 3. Push Notifications
```typescript
// Send risk assessment notification
const notification = {
  title: i18nMessages['ko-KR'].riskAssessmentFCMTitle,
  body: i18nMessages['ko-KR'].riskAssessmentFCMBody,
  data: { type: 'risk_assessment' }
};
await fcmService.send(deviceToken, notification);
```

### 4. User Onboarding
```typescript
// Send sign-up link
const signUpLink = 'https://app.hongtong.com/signup';
const tempPassword = 'temp123';
const subject = i18nMessages['ko-KR'].method.getSignUpSubjectHongTong();
const body = i18nMessages['ko-KR'].method.sendSingUpLinkHongTong(signUpLink, tempPassword);
await emailService.send(email, subject, body);
```

This i18n module provides essential localization capabilities for the HongTong API system, enabling effective communication with users in their preferred language while maintaining consistency and professionalism across all user touchpoints. The system is designed for easy expansion and maintenance as the application grows and requires additional language support.