# TongPlace Attendances DTO Documentation

## Overview

The `tong-place-attendances/dto` directory contains Data Transfer Objects for TongPlace attendance management operations. These DTOs handle complex user registration and attendance queries specific to construction site (TongPlace) contexts, supporting both single and batch registration workflows.

## Component Purpose

This DTO collection manages:
- **User Registration for TongPlace**: Complex multi-step user registration with team assignment
- **Attendance Status Queries**: Current attendance verification for specific TongPlace sites
- **Batch Operations**: Support for both single and multiple user registration workflows

## Files Analysis

### 1. create-sign-up-user-register-task.dto.ts

**Purpose**: Handles complex user registration tasks for TongPlace sites, supporting both single and batch registration.

**Key Components:**
- `CreateSignUpUserRegisterTaskParamsDto`: Route parameters for TongPlace UUID
- `CreateSignUpUserRegisterTaskItemDto`: Individual user registration data
- `CreateSignUpUserRegisterTaskBodyDto`: Request body with batch/single mode control

**Core Features:**
```typescript
// Supports both single and batch registration
isSingleTask: boolean;

// Flexible team assignment (contractor or partner company)
teamUUID: string;
jobTitleUUID: string;

// Complete user information with validation
name: string;
phone: string;
gender: GENDER_ENUM;
locale: ValidatorJS.MobilePhoneLocale;
nationality?: string;
birthDay?: Date;

// Immediate attendance control
isToDayAttendance: boolean;

// Company affiliation (either contractor or partner company)
partnerCompanyUUID?: string;
contractorUUID?: string;
```

**Business Logic:**
- **Flexible Registration**: Single consent link vs. batch registration modes
- **Team Assignment**: Supports both contractor teams and partner company teams
- **Attendance Approval**: Immediate attendance approval option
- **Multi-language Support**: Locale-based phone validation (67 supported locales)
- **Validation**: Comprehensive input validation with array size limits (1-100 users)

**Integration Points:**
- `GENDER_ENUM` from QuotaManager settings
- `NAME_LENGTH_CONSTANT` for name validation
- Custom `IsLocaleMobile()` validator
- Markdown table generation for API documentation

### 2. get-is-today-attendance.dto.ts

**Purpose**: Simple query DTO for checking today's attendance status at a specific TongPlace.

**Key Components:**
- `GetIsTodayAttendanceQueryDto`: Query parameters (API route)
- `GetIsTodayAttendanceDto`: Internal service DTO with constructor

**Core Features:**
```typescript
// Query validation
@IsUUID(4)
tongPlaceUUID: string;

// Internal DTO with user context
userUUID: string;
tongPlaceUUID: string;

// Constructor pattern for easy instantiation
constructor(params?: { tongPlaceUUID: string; userUUID: string })
```

**Usage Pattern:**
- **API Layer**: `GetIsTodayAttendanceQueryDto` for route validation
- **Service Layer**: `GetIsTodayAttendanceDto` for internal processing
- **Constructor Pattern**: Convenient object creation with optional parameters

## Architecture Patterns

### 1. Validation Strategy
- **UUID Validation**: All entity references use `@IsUUID(4)` validation
- **Array Validation**: Batch operations with size constraints (1-100)
- **Phone Validation**: Locale-specific mobile phone validation
- **Enum Validation**: Gender and other enums with auto-generated documentation
- **Optional Fields**: Proper nullable/optional field handling

### 2. Documentation Generation
```typescript
// Auto-generated Swagger documentation tables
description: `유저 성별 ${generateGFMTable([
  ['키', '설명 '],
  ...getKenAndValueArrayFromEnum(GENDER_ENUM),
])}`;
```

### 3. Multi-mode Operations
- **Single vs Batch**: `isSingleTask` flag controls processing mode
- **Flexible Assignment**: Either contractor or partner company affiliation
- **Immediate Processing**: Optional same-day attendance approval

### 4. Internationalization Support
- **67 Locale Support**: Comprehensive mobile phone locale validation
- **UTF-8 Names**: Korean names with length constraints
- **Date Handling**: ISO date string validation

## Dependencies

### Internal Dependencies
- `../../../utils/MarkDownUtils`: Documentation generation utilities
- `../../../constants/VarcharConstants`: Length validation constants
- `../../../utils/validators/localeValidator`: Phone validation
- `../../../settings/QuotaManager`: Gender enum definitions
- `../../../utils/EnumUtil`: Enum processing utilities

### External Dependencies
- `@nestjs/swagger`: API documentation decorators
- `class-validator`: Validation decorators and rules
- `validator`: Phone number validation library

## Business Domain Context

### TongPlace Registration Workflow
1. **Site Selection**: User selects TongPlace for registration
2. **Company Affiliation**: Choose between contractor or partner company
3. **Team Assignment**: Select appropriate team and job title
4. **User Details**: Provide personal information with validation
5. **Attendance Control**: Optional immediate attendance approval
6. **Processing Mode**: Single consent link or batch registration

### Attendance Verification
- **Daily Checks**: Verify if user has already attended today
- **Site-specific**: Attendance tied to specific TongPlace
- **User Context**: Combines site and user information

## Integration with Broader System

### Related Modules
- **TongPlaces**: Core site management
- **Teams**: Team assignment and management
- **JobTitles**: Position/role assignment
- **Users**: User creation and management
- **Contractors**: Contractor company integration
- **PartnerCompanies**: Partner company integration

### Data Flow
```
Registration Request → DTO Validation → Service Processing → 
User Creation → Team Assignment → Attendance Setup → Response
```

## Technical Specifications

### Field Validations
- **UUID Fields**: Version 4 UUID validation
- **Phone Numbers**: Locale-specific format validation
- **Arrays**: Size limits (1-100 items for batch operations)
- **Strings**: Length constraints based on database schema
- **Booleans**: Type safety for control flags
- **Dates**: ISO 8601 date string format

### Error Handling
- Validation errors automatically generated by class-validator
- Custom validation messages for business rules
- Comprehensive field-level validation feedback

## Security Considerations

### Input Validation
- **UUID Validation**: Prevents injection attacks
- **Phone Validation**: Format verification prevents malformed data
- **Array Size Limits**: Prevents resource exhaustion
- **String Length Limits**: Database constraint compliance

### Data Sanitization
- Type coercion through class-transformer
- Enum validation for restricted values
- Optional field handling with proper null checks

## Reconstruction Guidelines

### Adding New Registration Fields
1. Add field to `CreateSignUpUserRegisterTaskItemDto`
2. Include validation decorators
3. Update API documentation with descriptions
4. Consider internationalization requirements
5. Update related service logic

### Extending Attendance Queries
1. Create new query DTO following naming pattern
2. Include appropriate validation
3. Add internal service DTO if needed
4. Implement constructor pattern for convenience
5. Update response types accordingly

### Best Practices
- **Validation First**: Always include appropriate validation decorators
- **Documentation**: Generate tables for enum values
- **Constructor Pattern**: Use for internal DTOs with multiple parameters
- **Separation**: Keep API DTOs separate from internal service DTOs
- **Type Safety**: Leverage TypeScript for compile-time checks

## Performance Considerations

### Batch Operations
- Array size limits prevent memory issues
- Single vs batch mode reduces processing overhead
- Validation occurs before business logic execution

### Phone Validation
- Locale-specific validation reduces false positives
- Pre-compiled regex patterns for performance
- Early validation failure prevents unnecessary processing

This DTO collection represents a sophisticated user registration and attendance system designed for construction site management, with strong validation, internationalization support, and flexible processing modes.