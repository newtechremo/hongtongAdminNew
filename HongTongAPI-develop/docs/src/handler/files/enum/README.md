# Files Enum Component Documentation

## Component Overview
**Path**: `./src/handler/files/enum/`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

The files enum component provides type definitions and enumeration values for file classification and management within the HongTong file system. This component serves as a centralized location for file type definitions used across the application.

## Technical Architecture

### Files Structure
```
src/handler/files/enum/
└── file.enum.ts        # File type enumerations and utilities
```

### Core Components

#### 1. FILE_ENUM
Primary enumeration defining all file types supported by the system:

```typescript
export enum FILE_ENUM {
  OTHER_FILE = 'OTHER_FILE',
  CONTRACTOR_OTHER_FILE = 'CONTRACTOR_OTHER_FILE',
  PARTNER_COMPANY_OTHER_FILE = 'PARTNER_COMPANY_OTHER_FILE',
  TONG_PLACE_OTHER_FILE = 'TONG_PLACE_OTHER_FILE',
  CONSENT_TO_PERSONAL_INFORMATION = 'CONSENT_TO_PERSONAL_INFORMATION',
  TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION = 'TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION',
  SAFETY_MANAGEMENT_PLEDGE = 'SAFETY_MANAGEMENT_PLEDGE',
  HEALTH_QUESTIONNAIRE = 'HEALTH_QUESTIONNAIRE',
  BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE = 'BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE',
  CONTRACTOR_FILE = 'CONTRACTOR_FILE',
  PARTNER_COMPANY_FILE = 'PARTNER_COMPANY_FILE',
  TONG_PLACE_FILE = 'TONG_PLACE_FILE',
}
```

#### 2. FILE_SWAGGER
Korean description enumeration for API documentation:

```typescript
export enum FILE_SWAGGER {
  OTHER_FILE = '기본 프로필 기타 서류 (10개 제한)',
  CONTRACTOR_OTHER_FILE = '시공사 프로필 기타 서류 (10개 제한)',
  PARTNER_COMPANY_OTHER_FILE = '협력사 프로필 기타 서류 (10개 제한)',
  TONG_PLACE_OTHER_FILE = '현장 프로필 기타 서류 (10개 제한)',
  CONSENT_TO_PERSONAL_INFORMATION = '개인정보 수집 이용 및 제공 동의서',
  // ... other safety and regulatory documents
}
```

#### 3. FileEnumType
Type definition for type-safe file enumeration usage:

```typescript
export type FileEnumType = keyof typeof FILE_ENUM;
```

## Dependencies

### Internal Dependencies
- **MarkDownUtils**: `../../../utils/MarkDownUtils`
  - Used for generating GFM tables for documentation
  - Provides `generateGFMTable` function

### External Dependencies
- **TypeScript**: Native enum and type system support

## Core Implementation Details

### File Classification System

#### 1. Basic File Categories
- **OTHER_FILE**: Generic file uploads (10 file limit)
- **CONTRACTOR_FILE**: Contractor-specific documents
- **PARTNER_COMPANY_FILE**: Partner company documents
- **TONG_PLACE_FILE**: Site-specific documents

#### 2. Safety and Regulatory Documents
- **CONSENT_TO_PERSONAL_INFORMATION**: Privacy consent forms
- **TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION**: Training completion certificates
- **SAFETY_MANAGEMENT_PLEDGE**: Safety commitment documents
- **HEALTH_QUESTIONNAIRE**: Health assessment forms
- **BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE**: Basic safety training certificates

#### 3. Entity-Specific File Types
- **CONTRACTOR_OTHER_FILE**: Contractor-specific miscellaneous files
- **PARTNER_COMPANY_OTHER_FILE**: Partner company miscellaneous files
- **TONG_PLACE_OTHER_FILE**: Site-specific miscellaneous files

### Documentation Generation Functions

#### 1. getBasicSafetyAndHealthTrainingCertificateForDocumentation()
```typescript
export const getBasicSafetyAndHealthTrainingCertificateForDocumentation = () => {
  return generateGFMTable([
    ['type', '설명'],
    [
      FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
      FILE_SWAGGER.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
    ],
  ]);
};
```

#### 2. getTongPlaceFilePurposeTableForDocumentation()
```typescript
export const getTongPlaceFilePurposeTableForDocumentation = () => {
  return generateGFMTable([
    ['type', '설명'],
    [FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION, FILE_SWAGGER.CONSENT_TO_PERSONAL_INFORMATION],
    [FILE_ENUM.TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION, FILE_SWAGGER.TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION],
    [FILE_ENUM.SAFETY_MANAGEMENT_PLEDGE, FILE_SWAGGER.SAFETY_MANAGEMENT_PLEDGE],
    [FILE_ENUM.HEALTH_QUESTIONNAIRE, FILE_SWAGGER.HEALTH_QUESTIONNAIRE],
  ]);
};
```

## Business Logic and Rules

### File Upload Limitations
- **Generic Files**: 10 file limit per category
- **Safety Documents**: 1 file per type (특히 기초안전보건교육증)
- **Site Registration**: 4 documents required for site registration

### File Type Validation
- Each file type has specific validation rules
- Type safety enforced through TypeScript enum system
- Consistent naming convention across all file types

## Integration Points

### 1. File Management System
- Used by file upload controllers for type validation
- Integrated with file entity definitions
- Connected to file storage services

### 2. API Documentation
- FILE_SWAGGER enum provides Korean descriptions for Swagger documentation
- Documentation generation functions create formatted tables for API docs

### 3. Business Domain Integration
- **Contractor Module**: Uses CONTRACTOR_FILE and CONTRACTOR_OTHER_FILE
- **Partner Company Module**: Uses PARTNER_COMPANY_FILE and PARTNER_COMPANY_OTHER_FILE
- **TongPlace Module**: Uses TONG_PLACE_FILE and TONG_PLACE_OTHER_FILE
- **Safety Module**: Uses safety-related document types

## Technical Specifications

### Type System
- **Enum Pattern**: String-based enums for better serialization
- **Type Safety**: FileEnumType provides compile-time type checking
- **Dual Enum System**: Separate enums for internal codes and user-facing descriptions

### Documentation Integration
- **GFM Table Generation**: Automated table creation for documentation
- **Bilingual Support**: English enum keys with Korean descriptions
- **Structured Documentation**: Consistent table format for API documentation

## Reconstruction Guidelines

### 1. Adding New File Types
```typescript
// 1. Add to FILE_ENUM
export enum FILE_ENUM {
  // ... existing types
  NEW_FILE_TYPE = 'NEW_FILE_TYPE',
}

// 2. Add description to FILE_SWAGGER
export enum FILE_SWAGGER {
  // ... existing descriptions
  NEW_FILE_TYPE = '새로운 파일 타입 설명',
}

// 3. Update documentation functions if needed
export const getNewFileTypeDocumentation = () => {
  return generateGFMTable([
    ['type', '설명'],
    [FILE_ENUM.NEW_FILE_TYPE, FILE_SWAGGER.NEW_FILE_TYPE],
  ]);
};
```

### 2. Modifying File Limitations
```typescript
// Update FILE_SWAGGER descriptions to reflect new limits
export enum FILE_SWAGGER {
  OTHER_FILE = '기본 프로필 기타 서류 (새로운 제한)',
  // ... other types
}
```

### 3. Integration with New Modules
```typescript
// Import and use in new modules
import { FILE_ENUM, FileEnumType } from './enum/file.enum';

// Use in validation logic
const validateFileType = (fileType: FileEnumType) => {
  return Object.values(FILE_ENUM).includes(fileType);
};
```

### 4. Testing Considerations
- Test enum value consistency between FILE_ENUM and FILE_SWAGGER
- Validate documentation generation functions
- Test type safety with FileEnumType
- Ensure proper integration with file upload workflows

## Domain Terminology
- **File**: 파일 - Generic file entity
- **Document**: 문서 - Formal business documents
- **Certificate**: 증서 - Official certifications
- **Consent**: 동의서 - Consent forms
- **Pledge**: 서약서 - Commitment documents
- **Questionnaire**: 문진표 - Assessment forms

## Notes
- This component follows the P2 priority level as supporting functionality
- The dual enum system provides excellent separation between internal codes and user-facing descriptions
- Documentation generation functions demonstrate good practices for automated API documentation
- File type limitations are embedded in the descriptions for easy reference
- The component maintains consistency with the overall file management architecture

✅ Created documentation: ./docs/src/handler/files/enum/README.md