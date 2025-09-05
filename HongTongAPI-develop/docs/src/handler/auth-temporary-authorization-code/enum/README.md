# Auth Temporary Authorization Code - Enum Component

## 📋 Component Overview

**Path**: `./src/handler/auth-temporary-authorization-code/enum`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Domain**: Authentication & Authorization  

This folder contains enumeration definitions for the auth-temporary-authorization-code module, specifically defining the purposes for which temporary authorization codes can be used.

## 🏗️ Technical Architecture

### Structure
```
enum/
└── authorization-purpose.enum.ts    # Authorization purpose enumeration
```

### Dependencies
- **Internal**: None (standalone enum)
- **External**: None (pure TypeScript enum)

## 📚 Core Implementation

### Authorization Purpose Enum
**File**: `authorization-purpose.enum.ts`

```typescript
export enum AUTHORIZATION_PURPOSE_ENUM {
  SIGN_UP = 'SIGN_UP',
  RESET_PASSWORD = 'RESET_PASSWORD',
}
```

**Purpose**: Defines the valid purposes for temporary authorization codes in the system.

**Values**:
- `SIGN_UP`: Used for user registration process
- `RESET_PASSWORD`: Used for password reset functionality

## 🔄 Business Logic

### Use Cases
1. **User Registration**: When a new user signs up, a temporary code is sent for phone/email verification
2. **Password Reset**: When a user requests password reset, a temporary code is sent for identity verification

### Integration Points
- **Service Layer**: Used by `AuthTemporaryAuthorizationCodeService` to validate authorization purposes
- **DTOs**: Referenced in request/response objects to ensure type safety
- **Database**: Stored in `AuthTemporaryAuthorizationCode` entity as purpose field

## 🔗 System Integration

### Referenced By
- `IAuthTemporaryAuthorizationCodeService.ts` - Interface definitions
- `auth-temporary-authorization-code.success.response.ts` - Response types
- `AuthTemporaryAuthorizationCodeService` - Business logic implementation
- `AuthTemporaryAuthorizationCode` entity - Database persistence

### Domain Relationships
- **Users Module**: Related to user authentication flow
- **SMS Service**: Purpose determines SMS template and validation logic
- **JWT Service**: Purpose affects token generation and expiration

## 📊 Technical Specifications

### Enum Characteristics
- **Type**: String-based enumeration
- **Immutable**: Values cannot be changed at runtime
- **Validation**: Ensures only valid purposes are accepted
- **Serialization**: JSON-serializable for API responses

### Naming Convention
- **Pattern**: `{ACTION}_{CONTEXT}` format
- **Case**: UPPER_SNAKE_CASE following project standards
- **Descriptive**: Clear, unambiguous purpose identification

## 🔄 Usage Patterns

### Service Integration
```typescript
// Example usage in service
async sendAuthorizationSMS(
  params: CreateAuthTemporaryAuthorizationCodeDto,
  purpose: AUTHORIZATION_PURPOSE_ENUM
): Promise<Result> {
  // Purpose-specific logic
  if (purpose === AUTHORIZATION_PURPOSE_ENUM.SIGN_UP) {
    // Handle signup verification
  } else if (purpose === AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD) {
    // Handle password reset verification
  }
}
```

### API Integration
```typescript
// Example in API response
{
  authorizationCode: {
    // ... other fields
    purpose: AUTHORIZATION_PURPOSE_ENUM.SIGN_UP
  }
}
```

## 🛠️ Reconstruction Guidelines

### File Structure
1. **Create** `authorization-purpose.enum.ts`
2. **Define** string-based enum with descriptive values
3. **Export** enum for module consumption
4. **Ensure** naming follows project conventions

### Key Implementation Points
- Use string literals for values (not numeric)
- Follow UPPER_SNAKE_CASE naming convention
- Keep enum focused on authorization purposes only
- Ensure values are self-documenting and clear

### Integration Requirements
- Must be importable by service layer
- Should be included in API documentation
- Values must be serializable for database storage
- Enum should be extensible for future purposes

## 📈 Extension Points

### Future Enhancements
1. **Additional Purposes**: Email verification, 2FA setup, account recovery
2. **Purpose Metadata**: Add description, timeout, retry limits per purpose
3. **Validation Rules**: Purpose-specific validation logic
4. **Localization**: Multi-language support for purpose descriptions

### Compatibility
- **Backward Compatible**: New enum values can be added without breaking existing code
- **Database Migration**: Purpose field in database supports new values
- **API Versioning**: Enum changes require API version consideration

## 📚 Domain Context

### Authentication Flow
This enum is central to the temporary authorization code system, which handles:
- Phone number verification during signup
- Email verification for password reset
- Multi-factor authentication challenges
- Identity verification for sensitive operations

### Business Rules
- Each purpose has specific validation requirements
- Different purposes may have different code expiration times
- Purpose determines the SMS/email template used
- Audit logging includes purpose for compliance

---

**Note**: This enum is foundational to the authorization system and should be modified carefully to maintain system integrity and backward compatibility.