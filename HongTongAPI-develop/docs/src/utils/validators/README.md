# Validators Utility Collection

## Overview

The `validators` utility collection provides custom validation decorators and functions for the HongTong API system. These validators extend the class-validator library with domain-specific validation logic tailored to Korean business requirements, payment processing, and construction site management needs.

## Technical Architecture

### Validation Strategy
- **Custom Decorators**: Extends class-validator with domain-specific validators
- **Async Support**: Supports both synchronous and asynchronous validation
- **RegExp-based**: Uses regular expressions for format validation
- **Business Logic**: Incorporates Korean business rules and formats
- **Error Messages**: Provides localized and descriptive error messages

### Common Validation Pattern
All validators follow a consistent pattern:
```typescript
export function is{ValidatorName}(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  // Validation logic
}

export function Is{ValidatorName}(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'Is{ValidatorName}',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args?: ValidationArguments): Promise<boolean> | boolean {
          // Validation implementation
        },
        defaultMessage(args?: ValidationArguments): string {
          // Error message generation
        },
      },
    });
  };
}
```

## Module Structure

### File Organization
```
src/utils/validators/
├── is-android-notification-data.validator.ts    # FCM notification data validation
├── is-business-registration-number.validator.ts # Korean business registration validation
├── is-card-expiration-year.validator.ts        # Credit card expiry validation
├── is-card-prefix-password.validator.ts        # Card prefix password validation
├── is-customer-identity-number.validator.ts    # Customer identity validation
├── localeValidator.ts                           # Mobile phone locale validation
├── passwordValidator.ts                         # HongTong password validation
├── *.spec.ts                                    # Test files for validators
```

## Core Implementation Details

### 1. Android Notification Data Validator (`is-android-notification-data.validator.ts`)
**Purpose**: Validates FCM (Firebase Cloud Messaging) notification data structure
**Validation Logic**:
- Ensures value is an object
- Validates all object values are strings
- Supports async validation context
**Usage**: FCM push notification data validation
```typescript
@IsAndroidNotificationData()
notificationData: Record<string, string>;
```

### 2. Business Registration Number Validator (`is-business-registration-number.validator.ts`)
**Purpose**: Validates Korean business registration numbers (사업자등록번호)
**RegExp Patterns**:
- `corporationFirstSerialNumberCodeRegExpString`: First 3 digits (101-999, excluding 100)
- `corporationCategoryCodeRegExpString`: Category code (01-99)
- `corporationSecondSerialNumberCodeRegExpString`: Second serial (0001-9999, excluding 0000)
- `corporationValidationNumberRegExpString`: Check digit (0-9)
**Combined Pattern**: `^((?!100$)([1-9][0-9][0-9]))(0[1-9]|[1-9][0-9])((?!0000$)([0-9][0-9][0-9][0-9]))([0-9])$`
**Usage**: Partner company and contractor registration validation
```typescript
@IsBusinessRegistrationNumber()
businessRegisterNumber: string;
```

### 3. Card Expiration Validator (`is-card-expiration-year.validator.ts`)
**Purpose**: Validates credit card expiration dates
**Validators Provided**:
- `IsCardExpirationYear`: YY format (00-99)
- `IsCardExpirationMonth`: MM format (01-12)
- `IsCardExpirationYearAndMonth`: MM/YY format
**RegExp Patterns**:
- Month: `^(0[1-9]|1[0-2])$`
- Year: `^([0-9][0-9])$`
- Combined: `^(0[1-9]|1[0-2])/([0-9][0-9])$`
**Usage**: Payment method validation
```typescript
@IsCardExpirationYearAndMonth()
cardExpiry: string; // "12/25"
```

### 4. Card Prefix Password Validator (`is-card-prefix-password.validator.ts`)
**Purpose**: Validates card prefix passwords for payment processing
**Pattern**: `^([0-9][0-9])$` (exactly 2 digits)
**Usage**: Secure payment processing
```typescript
@IsCardPrefixPassword()
cardPrefixPassword: string; // "12"
```

### 5. Customer Identity Number Validator (`is-customer-identity-number.validator.ts`)
**Purpose**: Validates customer identity numbers or business registration numbers
**Validation Logic**:
- Primary: YYMMDD format for personal identity (birth date)
- Fallback: Business registration number validation
**Pattern**: `^([0-9][0-9])(0[1-9]|1[0-2])(0[1-9]|1[0-9]|2[0-9]|3[0-1])$`
**Usage**: Customer identification in payment and registration
```typescript
@IsCustomerIdentityNumber()
customerIdentityNumber: string; // "901225" or business registration number
```

### 6. Locale Validator (`localeValidator.ts`)
**Purpose**: Validates mobile phone locale codes
**Supported Locales**: 102 locale codes including:
- `ko-KR`: Korean
- `en-US`: English (US)
- `ja-JP`: Japanese
- `zh-CN`: Chinese (Simplified)
- And 98 other international locales
**Implementation**: Uses constraint-based validation with locale map
**Usage**: Internationalization and mobile phone validation
```typescript
@IsLocaleMobile()
locale: string; // "ko-KR"
```

### 7. Password Validator (`passwordValidator.ts`)
**Purpose**: Validates HongTong-specific password requirements
**Validation Rules**:
- **Option 1**: 6-digit numeric string (simple PIN)
- **Option 2**: Strong password with:
  - Minimum 8 characters
  - At least 1 lowercase letter
  - At least 1 number
  - At least 1 symbol
  - No uppercase requirement
**Usage**: User authentication and security
```typescript
@IsHongTongPassword()
password: string; // "123456" or "password123!"
```

## Dependencies

### External Dependencies
- `class-validator`: Core validation framework
- `lodash`: Utility functions (isString, isObject)

### Internal Dependencies
- Cross-references between validators (customer identity ↔ business registration)

## Business Logic and Rules

### Korean Business Compliance
- **Business Registration Numbers**: Follows Korean government format specifications
- **Customer Identity**: Supports both personal (birth date) and business identifiers
- **Reference Documentation**: Includes government reference links for validation rules

### Payment Processing
- **Card Validation**: Supports Korean payment card formats
- **Security**: Implements secure validation for sensitive payment data
- **Compliance**: Follows payment industry validation standards

### International Support
- **Locale Validation**: Supports 102 international locales
- **Mobile Standards**: Validates international mobile phone formats
- **Extensibility**: Easy to add new locale support

### Security Requirements
- **Password Flexibility**: Supports both simple PIN and complex passwords
- **Input Sanitization**: Validates and sanitizes all input data
- **Error Handling**: Provides secure error messages without exposing sensitive information

## Integration Points

### DTO Validation
```typescript
export class CreatePartnerCompanyDto {
  @IsBusinessRegistrationNumber()
  businessRegisterNumber: string;

  @IsLocaleMobile()
  locale: string;

  @IsHongTongPassword()
  password: string;
}
```

### Payment Processing
```typescript
export class CreatePaymentMethodDto {
  @IsCardExpirationYearAndMonth()
  cardExpiry: string;

  @IsCardPrefixPassword()
  cardPrefix: string;

  @IsCustomerIdentityNumber()
  customerIdentity: string;
}
```

### Notification System
```typescript
export class SendNotificationDto {
  @IsAndroidNotificationData()
  androidData: Record<string, string>;

  @IsLocaleMobile()
  locale: string;
}
```

## Technical Specifications

### Performance Considerations
- **RegExp Caching**: Regular expressions are pre-compiled for performance
- **Async Support**: Supports both sync and async validation contexts
- **Memory Efficiency**: Validators are stateless and reusable

### Error Handling
- **Descriptive Messages**: Provides clear validation error messages
- **Localization Support**: Error messages can be customized via ValidationOptions
- **Debug Information**: Includes constraint information in error messages

### Type Safety
- **TypeScript Support**: Full TypeScript type definitions
- **Generic Constraints**: Proper type constraints for validation functions
- **Null Safety**: Handles null/undefined inputs gracefully

## Reconstruction Guidelines

### Adding New Validators
1. **File Creation**: Create `is-{validator-name}.validator.ts`
2. **Pattern Implementation**: Follow the established dual-function pattern
3. **RegExp Definition**: Define validation patterns as exported constants
4. **Test Coverage**: Create corresponding `.spec.ts` file
5. **Documentation**: Update this README with new validator details

### Modifying Existing Validators
1. **Backward Compatibility**: Ensure existing usages continue to work
2. **Pattern Updates**: Update RegExp patterns if business rules change
3. **Error Messages**: Update error messages for clarity
4. **Test Updates**: Update test cases for new validation rules

### Best Practices
1. **Consistency**: Follow the established pattern for all validators
2. **Performance**: Use pre-compiled RegExp patterns
3. **Security**: Validate input thoroughly before processing
4. **Internationalization**: Support multiple locales where applicable
5. **Documentation**: Provide clear usage examples and business context

## Testing Strategy

### Test Coverage
- Unit tests for each validator function
- Edge case testing for boundary conditions
- Performance testing for complex patterns
- Integration testing with class-validator

### Test Files
- `*.spec.ts` files for each validator
- Mock data for realistic testing scenarios
- Error case validation
- Performance benchmarks

## Domain Context

### Business Domain Integration
- **User Management**: Password validation for user authentication
- **Partner Management**: Business registration validation for companies
- **Payment Processing**: Card and customer identity validation
- **Notification System**: Locale and notification data validation
- **International Operations**: Multi-locale support for global expansion

### System Integration
These validators are fundamental to the HongTong API's data integrity, supporting secure and compliant data processing across all business domains while maintaining compatibility with Korean business regulations and international standards.