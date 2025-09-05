# Constants Module Documentation

## Overview

The `src/constants/` directory contains application-wide constant definitions that provide centralized configuration values, error messages, and system parameters used throughout the HongTong API system. This module serves as a single source of truth for all static values, ensuring consistency and maintainability across the entire application.

## Purpose

- **Centralized Configuration**: Store all application constants in one location
- **Type Safety**: Provide strongly-typed constant values for TypeScript
- **Maintainability**: Allow easy updates to system-wide values
- **Consistency**: Ensure uniform usage of constants across modules
- **Error Prevention**: Reduce magic numbers and hardcoded strings

## Technical Architecture

### Module Structure
```
src/constants/
├── ErrorDescriptionConstants.ts    # HTTP error response messages
├── FileMimeConstants.ts           # File handling and MIME type constants
├── FineFitSlackBotConstants.ts    # Slack bot integration constants
├── GoogleHolliDaysCalendarIDConstants.ts  # Google Calendar holiday metadata
├── HTTPModuleConstants.ts         # HTTP client configuration
├── MagicBusinessRegisterNumberConstants.ts  # Special business registration numbers
├── MongoConstraintConstants.ts    # MongoDB document constraints
├── MySQLErrorConstants.ts         # MySQL error code constants
├── PreparedTemplateFileConstants.ts  # Template file names
├── ProvideConstants.ts           # Dependency injection tokens
├── QueueNameConstants.ts         # BullMQ queue identifiers
├── RedisKeyConstants.ts          # Redis key patterns
├── RoleListForDocsConstants.ts   # Role-based access control
├── SystemLeaveConstants.ts       # System leave/checkout settings
└── VarcharConstants.ts           # String length constraints
```

### Dependencies

#### Internal Dependencies
- `../handler/tong-places/enum/tong-place-time-zone` - Time zone enums
- `../handler/users/enum/user-type.enum` - User type definitions
- `../types/magic-business-register-number-record-types` - Business registration types
- `../base/redisKey` - Redis key base classes

#### External Dependencies
- No external dependencies - pure constant definitions

## Core Implementation Details

### 1. Error Handling Constants (`ErrorDescriptionConstants.ts`)

**Purpose**: Standardized HTTP error response messages for API consistency.

**Key Constants**:
```typescript
export const BAD_REQUEST_RESPONSE_MESSAGE = 'Bad request. invalid parameter.';
export const UN_AUTHORIZED_RESPONSE_MESSAGE = 'Unauthorized.';
export const FORBIDDEN_RESPONSE_MESSAGE = 'Forbidden.';
export const NOT_FOUND_RESPONSE_MESSAGE = 'Not found.';
export const INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE = 'Internal server error.';
export const EXPIRED_TEMPORARY_AUTHORIZATION_CODE_RESPONSE_MESSAGE = 
  'Expired certification. retry sms authorization.';
```

**Usage Pattern**:
- Used in exception handlers and API responses
- Provides consistent error messaging across all endpoints
- Supports internationalization through standardized message keys

### 2. File Handling Constants (`FileMimeConstants.ts`)

**Purpose**: File upload, processing, and storage configuration.

**Key Features**:
- **MIME Type Mapping**: Bidirectional mapping between MIME types and file extensions
- **File Size Limits**: Maximum file sizes for different upload types
- **File Key Definitions**: Standardized keys for different file types in the system

**Critical Constants**:
```typescript
export const ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT = FILE_MEGA_BYTE_OFFSET * 20; // 20MB
export const FILE_KEY_PROFILE_IMG = 'profileImg';
export const FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG = 'businessRegisterNumberImg';
export const FILE_KEY_SAFETY_EDUCATION_IMAGES = 'safetyEducationImages';
export const FILE_KEY_TBM_IMAGES = 'tbm_images';
```

### 3. Dependency Injection Constants (`ProvideConstants.ts`)

**Purpose**: Type-safe dependency injection tokens for NestJS providers.

**Architecture Pattern**:
- **Repository Tokens**: Constants for TypeORM repository injection
- **Service Tokens**: Constants for external service providers
- **Template Tokens**: Constants for template data providers

**Key Sections**:
```typescript
// Database Repositories
export const USERS_REPOSITORY = 'USERS_REPOSITORY';
export const CONTRACTORS_REPOSITORY = 'CONTRACTORS_REPOSITORY';
export const TONG_PLACES_REPOSITORY = 'TONG_PLACES_REPOSITORY';

// External Services
export const S3 = 'S3';
export const REDIS = 'REDIS';
export const FCM = 'FCM';
export const TOSS = 'TOSS';
export const GPT = 'GPT';

// Template Data
export const DEFAULT_TEAM_TEMPLATES = 'DEFAULT_TEAM_TEMPLATES';
export const DEFAULT_RISK_META_CATEGORY_TEMPLATES = 'DEFAULT_RISK_META_CATEGORY_TEMPLATES';
```

### 4. Queue System Constants (`QueueNameConstants.ts`)

**Purpose**: BullMQ queue identification and configuration.

**Queue Types**:
- **PAYMENT_QUEUE**: Payment processing queue
- **ATTENDANCE_QUEUE**: Attendance processing queue
- **INITIALIZATION_QUEUE**: System initialization queue
- **USER_REMOVE_QUEUE**: User removal queue
- **TONG_PLACE_STATE_QUEUE**: TongPlace state management queue
- **FCM_QUEUE**: Firebase Cloud Messaging queue

**Pattern**:
```typescript
export const PAYMENT_QUEUE = 'cluster';
export const PAYMENT_QUEUE_PREFIX = '{PAYMENT_QUEUE}';
export const PAYMENT_PROCESSOR = 'PAYMENT_PROCESSOR';
export const BULL_QUEUE = `${DEFAULT_BULL_QUEUE_PREFIX}${PAYMENT_QUEUE}`;
```

### 5. Database Configuration Constants

#### MySQL Error Constants (`MySQLErrorConstants.ts`)
**Purpose**: MySQL error code mapping for proper error handling.

**Key Error Codes**:
```typescript
export const MYSQL_DUPLICATED_ERROR_NO = 1062;
export const MYSQL_CAN_NOT_NULL_ERROR_NO = 1048;
export const MYSQL_FK_NOT_EXIST_PARENT_ERROR_NO = 1216;
export const MYSQL_DATA_TOO_LONG_ERROR_NO = 1406;
```

#### MongoDB Constraints (`MongoConstraintConstants.ts`)
**Purpose**: MongoDB document size and array length constraints.

**Key Constraints**:
```typescript
export const CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH = 50;
export const SAFETY_EDUCATION_IMAGES_LIST_LENGTH = 4;
export const ANNOUNCEMENT_TITLE_LENGTH = 50;
export const ANNOUNCEMENT_DESCRIPTION_LENGTH = 1000;
export const DOCUMENT_ATTACHMENT_MAX_LENGTH = 5;
```

### 6. Redis Key Management (`RedisKeyConstants.ts`)

**Purpose**: Structured Redis key management using enum patterns.

**Key Structure**:
```typescript
export enum RedisKeyEnum {
  user = 'users',
  authorizations = 'authorizations',
  multer = 'multer',
}

export const userKey = new UserRedisKey(RedisKeyEnum.user);
export const authorizationKey = new AuthorizationRedisKey(RedisKeyEnum.authorizations);
export const multerKey = new MulterRedisKey(RedisKeyEnum.multer);
```

### 7. Role-Based Access Control (`RoleListForDocsConstants.ts`)

**Purpose**: Hierarchical role-based access control for document permissions.

**Role Hierarchy**:
```typescript
export const AccessAllowedRoleListForOwner = [
  USER_TYPE.OWNER,
  USER_TYPE.CO_OWNER,
  USER_TYPE.MANAGER,
  USER_TYPE.COMMON_MEMBER,
  USER_TYPE.VIEWER,
];

export const RoleHierarchyStrengthMap = {
  [USER_TYPE.OWNER]: 4,
  [USER_TYPE.CO_OWNER]: 3,
  [USER_TYPE.MANAGER]: 2,
  [USER_TYPE.COMMON_MEMBER]: 1,
  [USER_TYPE.VIEWER]: 0,
} as const;
```

### 8. System Configuration Constants

#### HTTP Module (`HTTPModuleConstants.ts`)
```typescript
export const HTTPModuleDefaultTimeOut = 1000 * 60 * 3; // 3 minutes
export const HTTPModuleDefaultMaxRedirect = 2;
```

#### System Leave Settings (`SystemLeaveConstants.ts`)
```typescript
export const PRODUCTION_SYSTEM_LEAVE_ALARM_HOUR = 9;
export const PRODUCTION_SYSTEM_LEAVE_ALARM_SEND_COUNT = 3;
export const PRODUCTION_SYSTEM_LEAVE_MINUTE = 15 * PRODUCTION_SYSTEM_LEAVE_ALARM_SEND_COUNT;
```

#### String Length Constraints (`VarcharConstants.ts`)
```typescript
export const URL_LENGTH_CONSTANT = 2000;
export const NAME_LENGTH_CONSTANT = 500;
export const DESCRIPTION_LENGTH_CONSTANT = 4000;
export const FILE_NAME_LENGTH_CONSTANT = 512;
```

## Business Logic and Rules

### 1. Magic Business Registration Numbers
Special handling for specific business registration numbers with predefined credentials:
```typescript
export const magicBusinessRegisterNumberRecord = {
  '1308553770': {
    name: '계룡건설산업',
    staticRandomPassword: '136900',
  },
  // Additional magic numbers...
} as const;
```

### 2. Template File Management
Standardized template file names for system initialization:
```typescript
export const PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_FILE_NAME = 'jobPositionAndOccupationTemplate.json';
export const PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME = 'risk-category-template-v1.xlsx';
export const AGREEMENT_TEMPLATE_FILE_NAME_KR = 'agreementTemplate-KR.json';
```

### 3. Google Holiday Calendar Integration
Metadata structure for international holiday calendar support:
```typescript
export type GoogleHolliDayMetaDataType = {
  nationalName: string;
  calendarId: string;
  nationalCode?: string | null;
  timeZone?: TIME_ZONE | null;
};
```

### 4. Slack Bot Integration
Slack message formatting constants for approval workflows:
```typescript
export const approveHostField = { type: 'mrkdwn', text: '*승인 위치*' };
export const approveStartField = { type: 'mrkdwn', text: '*사용 시작일*' };
export const createGoToButton = (text: string, url: string) => ({ /* ... */ });
```

## Integration Points

### 1. With Database Layer
- **Repository Injection**: `ProvideConstants.ts` provides tokens for all repository injections
- **Error Handling**: MySQL and MongoDB error constants used in exception filters
- **Constraint Validation**: MongoDB constraints used in schema validation

### 2. With Queue System
- **Queue Naming**: `QueueNameConstants.ts` provides standardized queue identifiers
- **Processor Registration**: Queue processor constants used in worker registration

### 3. With File System
- **File Upload**: MIME type constants used in multer configuration
- **Template Processing**: Template file constants used in initialization scripts

### 4. With External Services
- **AWS Integration**: S3, SES, Cognito provider constants
- **Redis Integration**: Structured key management for caching
- **FCM Integration**: Firebase Cloud Messaging constants

## Technical Specifications

### 1. Type Safety
- All constants use TypeScript `const` assertions
- Enum-based patterns for structured values
- Generic type definitions for complex constant structures

### 2. Performance Considerations
- **Compile-time Constants**: All values resolved at compile time
- **Memory Efficiency**: Shared constant references across modules
- **No Runtime Overhead**: Pure constant definitions without computation

### 3. Security Considerations
- **Magic Numbers**: Special business registration numbers require secure handling
- **Token Management**: Dependency injection tokens prevent naming conflicts
- **Error Messages**: Standardized error messages prevent information leakage

### 4. Maintainability Features
- **Single Source of Truth**: All constants centralized in one location
- **Consistent Naming**: Standardized naming patterns across all constants
- **Documentation**: Clear purpose and usage for each constant file

## Reconstruction Guidelines

### 1. Adding New Constants
1. **Choose Appropriate File**: Place constants in the most relevant existing file
2. **Follow Naming Conventions**: Use descriptive, uppercase names with underscores
3. **Add Type Safety**: Use `const` assertions and TypeScript types
4. **Update Documentation**: Document purpose and usage patterns

### 2. Modifying Existing Constants
1. **Impact Analysis**: Check all usages before making changes
2. **Version Compatibility**: Consider backward compatibility for API changes
3. **Testing**: Ensure all dependent modules still function correctly
4. **Migration Strategy**: Plan for gradual migration of deprecated constants

### 3. File Organization
1. **Logical Grouping**: Group related constants together
2. **Size Management**: Split large files into logical submodules
3. **Dependencies**: Minimize inter-constant dependencies
4. **Export Strategy**: Use named exports for better tree-shaking

### 4. Best Practices
1. **Immutability**: Use `const` assertions for object constants
2. **Type Definitions**: Provide TypeScript types for complex structures
3. **Documentation**: Include usage examples and context
4. **Testing**: Include constants in unit tests for validation

This constants module serves as the foundational configuration layer for the entire HongTong API system, providing type-safe, maintainable, and centralized constant management across all application domains.