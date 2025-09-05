# Profiles Utils Documentation

## Component Overview

**Path**: `./src/handler/profiles/utils`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: User Management - Profile Management Utilities  

This folder contains utility functions for profile-related operations in the HongTong construction site management system. It provides specialized functions for file handling, parameter validation, and data processing specific to user profile management.

## Technical Architecture

### File Structure
```
utils/
├── profile-files-create.ts        # File creation utilities
├── update-profile-param-check.ts   # Parameter validation utilities
└── profile-utils.spec.ts          # Unit tests
```

### Dependencies

#### Internal Dependencies
- `../../files/files.service` - File management service
- `../../files/dto/create-file.dto` - File creation DTO
- `../../files/enum/file.enum` - File type enumerations
- `../../../aws/multerStorageService/MulterStorageService` - AWS S3 upload service
- `../../../aws/multerStorageService/dto/upload-file-params.dto` - Upload parameters DTO
- `../../../aws/multerStorageService/constants/prefix-constant` - S3 path prefixes
- `../../../constants/ErrorDescriptionConstants` - Error message constants
- `../dto/update-profile.dto` - Profile update DTO

#### External Dependencies
- `@nestjs/config` - Configuration service
- `@nestjs/common` - NestJS common utilities (BadRequestException)
- `typeorm` - Database QueryRunner
- `class-validator` - Phone number validation (isMobilePhone)

## Core Implementation Details

### 1. profile-files-create.ts

#### Function: createOtherFile
**Purpose**: Handles batch creation of other files (documents) associated with user profiles

**Parameters**:
- `otherFiles: Express.Multer.File[]` - Array of original files
- `otherFile_thumbnails: Express.Multer.File[]` - Array of thumbnail files
- `userUUID: string` - User identifier
- `multerService: MulterService` - S3 upload service
- `filesService: FilesService` - File management service
- `configService: ConfigService` - Environment configuration
- `queryRunner?: QueryRunner` - Optional database transaction

**Key Features**:
- **Batch Processing**: Handles multiple files simultaneously
- **Thumbnail Pairing**: Automatically pairs original files with their thumbnails
- **S3 Integration**: Uploads files to private S3 bucket
- **Database Recording**: Creates file records in the database
- **Transaction Support**: Optional QueryRunner for transactional operations

**Process Flow**:
1. Creates upload parameters for each file pair (original + thumbnail)
2. Uploads files to S3 private bucket with user-specific prefixes
3. Processes uploads in parallel using Promise.all
4. Creates database records for each uploaded file
5. Associates files with the user profile

**Error Handling**:
- Relies on underlying services for S3 and database error handling
- Uses Promise.all for concurrent operations

### 2. update-profile-param-check.ts

#### Function: updateProfileFileCheck
**Purpose**: Validates file upload parameters for profile updates

**Parameters**:
- `files` object containing optional file fields:
  - `profileImg?: Express.Multer.File` - Profile image
  - `profileImg_thumbnail?: Express.Multer.File` - Profile image thumbnail
  - `signature?: Express.Multer.File` - Digital signature
  - `signature_thumbnail?: Express.Multer.File` - Signature thumbnail
  - `otherFiles?: Express.Multer.File[]` - Additional documents
  - `otherFile_thumbnails?: Express.Multer.File[]` - Document thumbnails

**Validation Rules**:

1. **Profile Image Validation**:
   - Both original and thumbnail must be provided together
   - Cannot have one without the other

2. **Signature Validation**:
   - Both original and thumbnail must be provided together
   - Cannot have one without the other

3. **Other Files Validation**:
   - Both arrays must be provided together
   - Arrays must have equal length
   - Each original file must have a corresponding thumbnail
   - Thumbnail names must include "_thumbnail" before file extension
   - Thumbnail base name must match original file base name

**Error Messages**:
- Clear, descriptive error messages for each validation failure
- Uses standardized error message constants
- Includes specific context for debugging

#### Function: updateProfileParamEmergencyCheck
**Purpose**: Validates emergency contact information completeness

**Parameters**:
- `body: UpdateProfileDto` - Profile update data

**Validation Rules**:
1. **Required Fields**:
   - `emergencyContactName` - Must be provided
   - `emergencyContactGender` - Must be provided
   - `emergencyContactRelation` - Must not be null or undefined (handles 0 as valid)
   - `emergencyContactPhone` - Must be provided
   - `emergencyContactLocale` - Must be provided

2. **Phone Validation**:
   - Uses class-validator's `isMobilePhone` function
   - Validates against specified locale
   - Non-strict mode for flexibility

**Special Handling**:
- Handles `emergencyContactRelation` with special logic for value 0 (self)
- Uses null/undefined check instead of truthy check

### 3. profile-utils.spec.ts

#### Test Coverage
**Purpose**: Comprehensive unit tests for profile utility functions

**Test Categories**:

1. **Profile Image Tests**:
   - Success case with both files
   - Error case with missing original
   - Error case with missing thumbnail

2. **Signature Tests**:
   - Success case with both files
   - Error case with missing original
   - Error case with missing thumbnail

3. **Other Files Tests**:
   - Success case with matching pairs
   - Error case with missing originals
   - Error case with missing thumbnails
   - Error case with mismatched array lengths
   - Error case with mismatched filenames

**Test Structure**:
- Uses Jest testing framework
- Mock Multer.File objects for testing
- Validates exception types and messages
- Comprehensive edge case coverage

## Business Logic and Rules

### File Management Strategy
1. **Dual File System**: Every image requires both original and thumbnail versions
2. **Naming Convention**: Thumbnails must include "_thumbnail" in filename
3. **S3 Organization**: Files stored in user-specific prefixes in private buckets
4. **Database Integration**: All uploaded files are recorded in the database

### Validation Strategy
1. **Fail-Fast Approach**: Validation occurs before any processing
2. **Atomic Operations**: All files in a batch must be valid
3. **Clear Error Messages**: Specific error descriptions for debugging
4. **Type Safety**: Leverages TypeScript for compile-time validation

### Emergency Contact Requirements
1. **Complete Information**: All emergency contact fields required together
2. **Phone Validation**: Locale-specific phone number validation
3. **Special Value Handling**: Proper handling of enumerated values including 0

## Integration Points

### With Other Components

#### AWS/S3 Integration
- Uses MulterStorageService for file uploads
- Integrates with S3 private bucket configuration
- Utilizes user-specific path prefixes

#### Files Module
- Creates file records through FilesService
- Uses FILE_ENUM.OTHER_FILE type classification
- Supports transactional file creation

#### Database Integration
- Optional QueryRunner support for transactional operations
- Ensures data consistency across file uploads and database records

#### Configuration Management
- Uses ConfigService for S3 bucket configuration
- Environment-specific settings support

## Technical Specifications

### File Processing
- **Concurrent Uploads**: Uses Promise.all for parallel S3 uploads
- **Memory Efficiency**: Streams files directly to S3
- **Error Resilience**: Individual file failures don't affect entire batch
- **Filename Handling**: Proper URI decoding for international filenames

### Validation Performance
- **Early Exit**: Stops validation on first failure
- **Regex Optimization**: Efficient pattern matching for thumbnail detection
- **Type Guards**: TypeScript type checking for runtime safety

### Testing Strategy
- **Unit Test Coverage**: Comprehensive test suite for all functions
- **Mock Objects**: Realistic mock data for testing
- **Error Path Testing**: Validates all error conditions
- **Edge Case Coverage**: Tests boundary conditions and special values

## Reconstruction Guidelines

### Adding New File Types
1. Update file validation logic in `updateProfileFileCheck`
2. Add corresponding test cases in `profile-utils.spec.ts`
3. Consider if new file type needs thumbnail support
4. Update error messages and validation rules

### Modifying Validation Rules
1. Update validation functions with new rules
2. Update corresponding test cases
3. Ensure backward compatibility where possible
4. Update error message constants if needed

### Performance Optimization
1. Consider batch size limits for large file uploads
2. Implement progress tracking for long-running operations
3. Add retry logic for transient failures
4. Consider caching for repeated validation operations

### Best Practices
1. Maintain consistent error message formatting
2. Use TypeScript strict mode for type safety
3. Write comprehensive tests for new validation rules
4. Follow existing naming conventions for files and functions

## System Context

### Domain Placement
- Located in `src/handler/profiles/utils/` following domain-driven design
- Part of User Management domain within the HongTong system
- Supports core profile management functionality

### Priority Classification
- P1 priority as core business functionality
- Essential for user profile completeness and safety compliance
- Critical for document management in construction site operations

### Technology Alignment
- Follows NestJS patterns with service injection
- Aligns with TypeScript best practices
- Integrates with AWS S3 for file storage
- Uses Jest for comprehensive testing

---

**Created**: Analysis of profile file creation utilities, parameter validation functions, and comprehensive test suite

**Key Insights**: This component implements a robust file management system with strict validation rules, ensuring data integrity and user safety compliance through comprehensive emergency contact validation and dual-file (original + thumbnail) requirements.