# Files Utils Documentation

## Overview
The `files/utils` folder contains utility functions for file validation and parameter checking within the file management system. This is a P2 supporting functionality that provides essential validation logic for TongPlace (현장) file upload workflows.

## Component Purpose
This utility module provides validation functions for file upload operations, specifically focusing on permission profile file parameter validation for TongPlace (workplace) document submissions.

## Technical Architecture

### File Structure
```
src/handler/files/utils/
└── tong-place-permission-profile-file-param-check.ts
```

### Core Implementation
The module contains a single utility function that validates file types allowed for TongPlace permission profile uploads.

## Dependencies

### Internal Dependencies
- `../dto/create-file.dto` - CreateFileBodyDto interface
- `../enum/file.enum` - FILE_ENUM constants
- `../../../constants/ErrorDescriptionConstants` - Error message constants

### External Dependencies
- `@nestjs/common` - BadRequestException for error handling

## Core Implementation Details

### Main Function: `uploadTongPlacePermissionProfileFileBodyCheck`

**Purpose**: Validates file types and required parameters for TongPlace permission profile file uploads

**Parameters**:
- `body: CreateFileBodyDto` - File creation request body containing type and agreementJson

**Validation Rules**:
1. **Required Parameter Check**: Validates `agreementJson` is provided
2. **File Type Validation**: Allows only 4 specific file types:
   - `CONSENT_TO_PERSONAL_INFORMATION` (개인정보 수집 이용 및 제공 동의서)
   - `TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION` (교육 이수 및 보호구 수령 확인서)
   - `SAFETY_MANAGEMENT_PLEDGE` (안전관리 서약서)
   - `HEALTH_QUESTIONNAIRE` (건강문진표)

**Return Value**: 
- `true` if validation passes
- Throws `BadRequestException` if validation fails

**Error Handling**:
- Missing `agreementJson`: Returns specific error message
- Invalid file type: Returns generic file type error message

## Business Logic and Rules

### Document Type Restrictions
The function enforces strict document type limitations for TongPlace permission profiles:
- Only safety and health-related documents are allowed
- All documents require agreement JSON data
- These documents are essential for workplace safety compliance

### Required Fields
- `agreementJson`: Must be present for all TongPlace permission profile files
- `type`: Must match one of the four allowed FILE_ENUM values

### Error Messages
Uses standardized error messages from `BAD_REQUEST_RESPONSE_MESSAGE` constant to ensure consistent API responses.

## Integration Points

### Connected Components
1. **Files Module**: Used in file upload controllers and services
2. **CreateFileBodyDto**: Validates against this DTO structure
3. **FILE_ENUM**: References file type enumeration
4. **Permission Profiles**: Specifically validates TongPlace permission profile files

### Usage Context
- Called during file upload validation
- Integrated into TongPlace document submission workflow
- Used in permission profile management systems

## Technical Specifications

### Function Signature
```typescript
export const uploadTongPlacePermissionProfileFileBodyCheck = (
  body: CreateFileBodyDto,
) => boolean | never
```

### Validation Logic Flow
1. Check if `agreementJson` exists
2. Verify file type against allowed enum values
3. Return success or throw appropriate exception

### Error Response Format
```typescript
{
  message: string // Standardized error message
}
```

## Reconstruction Guidelines

### To Recreate This Component

1. **Create the utility file**:
   ```typescript
   // tong-place-permission-profile-file-param-check.ts
   import { BadRequestException } from '@nestjs/common';
   import { CreateFileBodyDto } from '../dto/create-file.dto';
   import { FILE_ENUM } from '../enum/file.enum';
   import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
   ```

2. **Implement validation function**:
   - Add agreementJson requirement check
   - Validate against 4 specific file types
   - Use standardized error messages

3. **Export function**:
   ```typescript
   export const uploadTongPlacePermissionProfileFileBodyCheck = (body: CreateFileBodyDto) => {
     // Implementation
   };
   ```

### Key Implementation Points
- Use consistent error handling patterns
- Reference shared constants for error messages
- Maintain strict file type validation
- Ensure agreementJson is required for all uploads

## Domain Context
This utility operates within the **File Management** domain, specifically handling TongPlace (현장/workplace) permission profile validations. It's part of the broader safety and compliance documentation system for construction site management.

## Performance Considerations
- Lightweight validation function with minimal overhead
- Early exit on validation failures
- Simple enum comparison for type checking
- No external API calls or database queries

## Security Considerations
- Validates file types to prevent unauthorized document uploads
- Ensures required compliance data (agreementJson) is present
- Uses standard NestJS exception handling for consistent error responses