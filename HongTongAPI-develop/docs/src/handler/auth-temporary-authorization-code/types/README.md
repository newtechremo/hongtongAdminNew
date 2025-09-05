# Auth Temporary Authorization Code - Types

## Component Overview

**Path**: `./src/handler/auth-temporary-authorization-code/types`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

This folder contains type definitions for the temporary authorization code authentication system, specifically focused on SMS-based authentication integration with Naver Cloud Platform's SENS (Simple & Easy Notification Service) API.

## Purpose and Context

The types in this folder define the data structures for:
- **SMS Authentication**: Type definitions for Naver SENS SMS API integration
- **Temporary Authorization**: Supporting temporary access code generation and validation
- **API Integration**: Request/response type definitions for external SMS service

This is part of the broader authentication system that supports temporary access codes sent via SMS for user verification and authorization.

## Technical Architecture

### File Structure
```
types/
├── SensType.ts          # Naver SENS SMS API type definitions
└── commonType.ts        # Common type definitions (currently commented)
```

### Dependencies
- **External**: Naver Cloud Platform SENS API v2
- **Domain**: Authentication and authorization system
- **Related Modules**: 
  - `auth-temporary-authorization-code/` parent module
  - SMS quota management system
  - User authentication flow

## Core Implementation Details

### 1. SensType.ts
**Purpose**: Type definitions for Naver SENS SMS API v2 integration

#### Key Type Definitions:

```typescript
// SMS Response Type
export type SensSendSMSResponseBodyTypeV2 = {
  requestId: string;      // Unique request identifier
  requestTime: string;    // Request timestamp
  statusCode: string;     // Response status code
  statusName: string;     // Human-readable status
};

// SMS Message Structure
export type SensMessageTypeV2 = {
  to: string;            // Recipient phone number
  subject?: string;      // SMS subject (optional)
  content?: string;      // SMS content (optional)
};

// File Attachment Structure
export type SensFileTypeV2 = {
  name?: string;         // File name (optional)
  body?: string;         // File content (optional)
};

// SMS Request Body Structure
export type SensSendSMSRequestBodyTypeV2 = {
  type: 'SMS' | 'LMS' | 'MMS' | 'sms' | 'lms' | 'mms';
  contentType?: 'COMM' | 'AD';  // Communication or Advertisement
  countryCode?: string;         // Country code for international SMS
  from: string;                 // Sender phone number
  subject?: string;             // SMS subject
  content: string;              // SMS content
  messages: [SensMessageTypeV2]; // Message array
  files?: SensFileTypeV2[];     // File attachments (for MMS)
  reserveTime?: string;         // Scheduled send time
  reserveTimeZone?: string;     // Timezone for scheduled send
  scheduleCode?: string;        // Schedule identifier
};
```

**SMS Types Supported**:
- **SMS**: Short Message Service (160 characters)
- **LMS**: Long Message Service (2000 characters)
- **MMS**: Multimedia Message Service (with file attachments)

### 2. commonType.ts
**Purpose**: Common type definitions (currently inactive)

```typescript
// Currently commented out - appears to be for authorization purpose types
// export type AuthorizationWithSMSPurposeType = 
//   keyof typeof AUTHORIZATION_PURPOSE_ENUM;
```

**Note**: This file contains commented-out type definitions that may be related to authorization purposes and SMS integration.

## Business Logic and Rules

### SMS Message Flow
1. **Request Formation**: Create SMS request using `SensSendSMSRequestBodyTypeV2`
2. **API Call**: Send to Naver SENS API v2
3. **Response Handling**: Process `SensSendSMSResponseBodyTypeV2`
4. **Status Tracking**: Monitor delivery status via statusCode/statusName

### Message Types
- **COMM**: Communication messages (standard notifications)
- **AD**: Advertisement messages (promotional content)

### Validation Rules
- `from` field is required (sender phone number)
- `content` field is required (message content)
- `messages` array must contain at least one message
- `type` must be one of the supported SMS types

## Integration Points

### With Other Components
- **Parent Module**: `auth-temporary-authorization-code/` uses these types
- **SMS Service**: Integrates with Naver Cloud Platform SENS
- **Quota System**: Related to SMS quota management (`settings/QuotaManager`)
- **User Authentication**: Supports temporary access code delivery

### External Services
- **Naver Cloud Platform SENS API v2**: Primary SMS service provider
- **Phone Validation**: Works with locale-based phone number validation
- **Authorization System**: Supports temporary authorization code flow

## Technical Specifications

### API Compatibility
- **Naver SENS API Version**: v2
- **Protocol**: HTTPS REST API
- **Authentication**: API Key based (configured in service layer)

### Data Formats
- **Phone Numbers**: E.164 format support
- **Timestamps**: ISO 8601 format
- **Content Encoding**: UTF-8 for international character support

### Error Handling
- Status codes are returned as strings
- Status names provide human-readable error descriptions
- Request IDs enable tracing and debugging

## Development Notes

### Usage Patterns
```typescript
// Example usage in service layer
const smsRequest: SensSendSMSRequestBodyTypeV2 = {
  type: 'SMS',
  from: '+82101234567',
  content: 'Your authorization code: 123456',
  messages: [{
    to: '+82109876543'
  }]
};
```

### Type Safety
- All types are strongly typed with TypeScript
- Optional fields are clearly marked with `?`
- Union types provide compile-time validation

### Future Enhancements
- Uncomment and implement `commonType.ts` for authorization purposes
- Add validation decorators for runtime type checking
- Consider adding response type definitions for error scenarios

## Reconstruction Guidelines

### Essential Files
1. **SensType.ts**: Core SMS API type definitions
2. **commonType.ts**: Common type definitions (when activated)

### Key Dependencies
- Naver Cloud Platform SENS API v2 documentation
- SMS quota management system
- Phone number validation utilities

### Implementation Steps
1. Define SMS request/response types based on API specification
2. Implement message type variants (SMS/LMS/MMS)
3. Add file attachment support for MMS
4. Integrate with authentication flow
5. Add error handling type definitions

### Testing Considerations
- Mock SMS API responses for unit testing
- Test all message type variants
- Validate phone number format handling
- Test error response scenarios

---

**Domain**: Authentication & Authorization  
**Related Terms**: SMS, SENS, 임시인증코드, 문자인증  
**External Dependencies**: Naver Cloud Platform SENS API v2  
**Last Updated**: Component analysis based on current implementation