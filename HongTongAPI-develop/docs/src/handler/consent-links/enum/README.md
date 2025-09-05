# Consent Links Enum Documentation

## Component Overview
**Path**: `./src/handler/consent-links/enum`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

This folder contains enumeration definitions for the consent links module, which manages the state and lifecycle of consent notification links sent to users during the registration and onboarding process.

## Purpose and Context

The consent links system is part of the user onboarding workflow in the HongTong construction site management system. It tracks the delivery and interaction status of consent/agreement links sent to users via SMS or other messaging channels.

## Technical Architecture

### File Structure
```
src/handler/consent-links/enum/
└── consent-link.enum.ts        # Main enumeration definitions
```

### Dependencies
- **Internal**: None (pure enumeration definitions)
- **External**: None (TypeScript enum declarations)

## Core Implementation

### ConsentLinkStateEnum
Primary enumeration defining the lifecycle states of consent links:

```typescript
export enum ConsentLinkStateEnum {
  'SENDING' = 'SENDING',           // Link is being sent
  'ARRIVED' = 'ARRIVED',           // Link was delivered and clicked
  'SENDING_FAILURE' = 'SENDING_FAILURE',  // Failed to send
  'EXPIRED' = 'EXPIRED',           // Link expired or not accessed
}
```

### ConsentLinkStateEnumForSwagger
Korean language descriptions for API documentation:

```typescript
export enum ConsentLinkStateEnumForSwagger {
  'SENDING' = '전송됨.',
  'ARRIVED' = '전송된 메시지 받아서 클릭 함.',
  'SENDING_FAILURE' = '전송 실패.',
  'EXPIRED' = '메시지 전송에 성공했으나 받지 않았거나 만료됨',
}
```

### ConsentLinkStateEnumIndex
Numeric index enumeration (likely for database storage efficiency):

```typescript
export enum ConsentLinkStateEnumIndex {
  'SENDING',           // 0
  'ARRIVED',           // 1
  'SENDING_FAILURE',   // 2
  'EXPIRED',           // 3
}
```

## Business Logic and Rules

### State Transition Flow
1. **SENDING**: Initial state when consent link is being transmitted
2. **ARRIVED**: User successfully received and clicked the link
3. **SENDING_FAILURE**: Technical failure in message delivery
4. **EXPIRED**: Link timeout or user inaction

### User Onboarding Context
Based on the detailed comments in the file, the consent link system is integrated with a complex user registration flow:

1. **NEED_PASSWORD_SET**: User account created, password setup required
2. **ACCOUNT_INITIALIZED**: Password set after account creation
3. **PROFILE_SETTING_INITIALIZED**: User profile created
4. **PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE**: Admin-registered user with attendance
5. **TERMS_OF_SERVICE_AGREEMENT**: User agreed to terms
6. **TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE**: Admin-registered user agreed to terms
7. **REGISTER_INITIALIZED_NOW_ATTENDANCE**: Same-day attendance approval without signature
8. **SIGNATURE_INITIALIZED_AND_COMPLETED**: Registration complete with signature

## Integration Points

### Database Integration
- Used in consent-links entity for state management
- Supports both string and numeric representations for different storage needs

### API Documentation
- `ConsentLinkStateEnumForSwagger` provides localized descriptions for API docs
- Supports Korean language interface requirements

### External Systems
- Integrates with SMS/messaging services for link delivery
- Tracks delivery status for compliance and auditing

## Technical Specifications

### Enum Pattern
- Follows TypeScript string enum pattern for type safety
- Provides multiple representations (string, localized, numeric)
- Maintains backward compatibility with index-based systems

### Localization
- Korean language support via dedicated Swagger enum
- Consistent with system-wide localization patterns

### Data Types
- Primary: String-based enums for clarity
- Secondary: Numeric indexes for performance
- Tertiary: Localized strings for user interfaces

## Usage Guidelines

### In Controllers
```typescript
@ApiProperty({
  enum: ConsentLinkStateEnum,
  description: ConsentLinkStateEnumForSwagger.SENDING
})
state: ConsentLinkStateEnum;
```

### In Services
```typescript
// Check if link is still valid
if (consentLink.state === ConsentLinkStateEnum.EXPIRED) {
  // Handle expired link
}
```

### In Database Queries
```typescript
// Find failed consent links
const failedLinks = await repository.find({
  where: { state: ConsentLinkStateEnum.SENDING_FAILURE }
});
```

## Reconstruction Guidelines

### When Extending States
1. Add new state to all three enum definitions
2. Update state transition logic in service layer
3. Add corresponding Korean description
4. Update API documentation

### When Modifying Existing States
1. Consider backward compatibility
2. Update database migration if needed
3. Review integration points
4. Test state transition workflows

### Performance Considerations
- Use numeric indexes for high-volume operations
- String enums for API responses and logging
- Consider enum caching for frequently accessed states

## Related Components

### Within consent-links module
- **consent-links.service.ts**: Implements state management logic
- **consent-links.controller.ts**: Exposes state information via API
- **consent-links.entity.ts**: Stores state in database

### Cross-module dependencies
- **users module**: User registration workflow
- **auth module**: Authentication state management
- **notifications module**: Message delivery tracking

## Domain Knowledge

### Terms Used
- **동의서 (Consent)**: User agreement documents
- **링크 (Link)**: Notification links sent to users
- **전송 (Sending)**: Message transmission process
- **만료 (Expired)**: Link expiration handling

### Business Context
The consent link system is critical for:
- Legal compliance with user consent requirements
- Audit trail for user registration process
- Reliable message delivery tracking
- User experience optimization

## Maintenance Notes

### Testing Requirements
- State transition validation
- Enum value consistency checks
- Localization accuracy verification
- Database compatibility testing

### Monitoring Points
- State distribution metrics
- Transition success rates
- Expired link ratios
- Delivery failure patterns

---

✅ **Created documentation**: `./docs/src/handler/consent-links/enum/README.md`