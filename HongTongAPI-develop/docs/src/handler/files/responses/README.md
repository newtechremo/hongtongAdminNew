# Files Responses Component Documentation

## Component Overview
**Path**: `./src/handler/files/responses/`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

The files responses component provides API response type definitions for file-related operations within the HongTong system. This component defines the structure and format of HTTP responses returned by file management endpoints.

## Technical Architecture

### Files Structure
```
src/handler/files/responses/
├── file.success.response.ts                    # Core file response types
└── file-emergency-siren.success.response.ts   # Emergency siren specific response
```

### Core Components

#### 1. FileDefaultSuccessResponse
Main response type for file operations extending BaseParanoidResponse:

```typescript
export class FileDefaultSuccessResponse extends BaseParanoidResponse {
  name: string;                    // File name
  type: FileEnumType;              // File type from FILE_ENUM
  url: string;                     // Original file URL
  thumbnail_url?: string;          // Optional thumbnail URL
}
```

#### 2. DefaultFileDefaultSuccessResponse
MongoDB-based file response extending MongoDBModelBaseResponse:

```typescript
export class DefaultFileDefaultSuccessResponse extends MongoDBModelBaseResponse {
  name: string;                    // Original file name
  url: string;                     // File URL (S3/CloudFront)
  sizeInBytes?: number;            // File size in bytes
  createdAt: Date;                 // Creation timestamp
  updatedAt: Date;                 // Last update timestamp
  deletedAt?: Date;                // Soft deletion timestamp
}
```

#### 3. FileEmergencySirenSuccessResponse
Specialized response for emergency siren file operations:

```typescript
export class FileEmergencySirenSuccessResponse extends FileDefaultSuccessResponse {
  employeeFeedBackUUID: string;                      // Employee feedback identifier
  emergencySirenSettingContractorUUID: string;       // Contractor emergency siren setting
  emergencySirenSettingTongPlaceUUID: string;        // TongPlace emergency siren setting
}
```

## Dependencies

### Internal Dependencies
- **Base Response Classes**: `../../../base/responseBaseClass`
  - `BaseParanoidResponse` - Standard paranoid deletion response
  - `MongoDBModelBaseResponse` - MongoDB document response base
- **Enum Utilities**: `../../../utils/EnumUtil`
  - `getKenAndValueArrayFromEnum` - Enum to array conversion
- **Markdown Utilities**: `../../../utils/MarkDownUtils`
  - `generateGFMTable` - GFM table generation for documentation
- **File Enum**: `../enum/file.enum`
  - `FILE_ENUM` - File type enumeration
  - `FILE_SWAGGER` - File type descriptions
  - `FileEnumType` - Type-safe file type

### External Dependencies
- **@nestjs/swagger**: API documentation decorators
  - `@ApiProperty` - Property documentation decorator

## Core Implementation Details

### Response Type Hierarchy

#### 1. BaseParanoidResponse Extension
```typescript
export class FileDefaultSuccessResponse extends BaseParanoidResponse {
  // Inherits: id, uuid, createdAt, updatedAt, deletedAt
  // Adds: name, type, url, thumbnail_url
}
```

#### 2. MongoDBModelBaseResponse Extension
```typescript
export class DefaultFileDefaultSuccessResponse extends MongoDBModelBaseResponse {
  // Inherits: MongoDB document structure
  // Adds: name, url, sizeInBytes, timestamps
}
```

#### 3. Specialized Response Extension
```typescript
export class FileEmergencySirenSuccessResponse extends FileDefaultSuccessResponse {
  // Inherits: All FileDefaultSuccessResponse properties
  // Adds: Emergency siren specific UUIDs
}
```

### API Documentation Integration

#### 1. Dynamic Enum Documentation
```typescript
@ApiProperty({
  description: `파일 타입 ${generateGFMTable([
    ['키', '설명 '],
    ...getKenAndValueArrayFromEnum(FILE_SWAGGER),
  ])}`,
  required: true,
  nullable: false,
  enum: FILE_ENUM,
})
type: FileEnumType;
```

#### 2. Property Documentation Patterns
- **Korean descriptions**: User-friendly Korean descriptions
- **Required/nullable flags**: Clear API contract definition
- **Type constraints**: Enum-based type validation
- **Documentation tables**: GFM table integration for Swagger

## Business Logic and Rules

### File Response Structure
- **Standard Files**: Use `FileDefaultSuccessResponse` for basic file operations
- **MongoDB Files**: Use `DefaultFileDefaultSuccessResponse` for document-based files
- **Emergency Sirens**: Use `FileEmergencySirenSuccessResponse` for emergency system files

### Response Field Validation
- **Required Fields**: `name`, `type`, `url` always required
- **Optional Fields**: `thumbnail_url`, `sizeInBytes`, `deletedAt` optional
- **Size Tracking**: `sizeInBytes` may be 0 or missing for legacy files
- **Timestamps**: Consistent timestamp handling across all response types

### URL Management
- **Original URLs**: Direct S3 or CloudFront URLs
- **Thumbnails**: Optional low-quality thumbnail URLs
- **Legacy Support**: Handles files processed before size tracking

## Integration Points

### 1. File Management Controllers
- Used by file upload/download endpoints
- Integrated with file CRUD operations
- Connected to file validation services

### 2. Emergency Siren System
- `FileEmergencySirenSuccessResponse` integrates with emergency siren settings
- Links files to contractor and TongPlace emergency configurations
- Supports employee feedback file association

### 3. API Documentation System
- Auto-generated Swagger documentation
- Dynamic enum table generation
- Consistent response format across all file endpoints

### 4. Base Response Architecture
- Inherits from system-wide base response classes
- Maintains consistency with paranoid deletion patterns
- Supports both MySQL and MongoDB response formats

## Technical Specifications

### Response Format Standards
- **JSON Structure**: Consistent JSON response format
- **Timestamp Format**: ISO 8601 date format
- **UUID Format**: Standard UUID v4 format
- **Error Handling**: Inherits from base response error handling

### File Size Handling
- **Byte Precision**: File sizes stored in bytes
- **Legacy Compatibility**: Handles files without size information
- **Optional Tracking**: Size tracking is optional for backward compatibility

### URL Security
- **Secure URLs**: All URLs are validated and secure
- **CDN Support**: Supports both S3 and CloudFront URLs
- **Thumbnail Generation**: Optional thumbnail URL generation

## Reconstruction Guidelines

### 1. Adding New Response Types
```typescript
// Create new specialized response
export class FileNewFeatureSuccessResponse extends FileDefaultSuccessResponse {
  @ApiProperty({
    description: `새로운 기능 관련 필드`,
    required: true,
    nullable: false,
  })
  newFeatureField: string;
}
```

### 2. Extending Base Response
```typescript
// Add new common fields to base response
export class FileDefaultSuccessResponse extends BaseParanoidResponse {
  // ... existing fields
  
  @ApiProperty({
    description: `새로운 공통 필드`,
    required: false,
    nullable: true,
  })
  newCommonField?: string;
}
```

### 3. MongoDB Response Extension
```typescript
// Add MongoDB-specific fields
export class DefaultFileDefaultSuccessResponse extends MongoDBModelBaseResponse {
  // ... existing fields
  
  @ApiProperty({
    description: `MongoDB 전용 필드`,
    required: false,
    nullable: true,
  })
  mongoSpecificField?: any;
}
```

### 4. Documentation Enhancement
```typescript
// Add dynamic documentation
@ApiProperty({
  description: `필드 설명 ${generateGFMTable([
    ['키', '설명'],
    ['VALUE1', '설명1'],
    ['VALUE2', '설명2'],
  ])}`,
  required: true,
  nullable: false,
})
fieldName: string;
```

### 5. Testing Guidelines
- Test response type inheritance
- Validate API documentation generation
- Test enum integration and documentation
- Verify timestamp and UUID handling
- Test optional field behavior

## Domain Terminology
- **File**: 파일 - Digital file entity
- **Response**: 응답 - API response structure
- **Thumbnail**: 썸네일 - Low-quality preview image
- **Emergency Siren**: 위급사이렌 - Emergency alert system
- **Employee Feedback**: 종사자 의견청취 - Employee opinion collection
- **Size**: 크기 - File size in bytes

## Integration with Other Components
- **File Enum**: Imports and uses FILE_ENUM and FILE_SWAGGER
- **Base Classes**: Extends system-wide base response classes
- **Utilities**: Uses enum and markdown utilities
- **Swagger**: Integrates with API documentation system
- **Emergency Sirens**: Specialized response for emergency siren files

## Notes
- This component follows the P2 priority level as supporting functionality
- Response types provide clear API contracts for file operations
- Dynamic documentation generation ensures up-to-date API documentation
- The inheritance hierarchy maintains consistency across response types
- File size tracking includes backward compatibility for legacy files
- Emergency siren integration demonstrates specialized response handling
- All responses maintain consistent timestamp and UUID handling

✅ Created documentation: ./docs/src/handler/files/responses/README.md