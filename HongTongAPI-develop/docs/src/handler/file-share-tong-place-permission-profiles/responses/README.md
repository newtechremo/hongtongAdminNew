# File Share TongPlace Permission Profiles - Responses

## Overview
This directory contains the API response classes for file sharing operations within TongPlace permission profiles. These response classes define the structure and documentation for data returned by file sharing endpoints, providing consistent API responses for client applications.

## Component Architecture

### Response Class Hierarchy
```
BaseResponseWithOutPKParanoid
└── FileShareTongPlacePermissionProfileDefaultSuccessResponse
    └── FileShareTongPlacePermissionProfileWithPKSuccessResponse
```

### Response Structure
- **Default Response**: Contains file metadata and sharing information
- **With Primary Key Response**: Extends default response with composite primary key fields
- **Base Class Integration**: Inherits common response fields from base class

## File Analysis

### file-share-tong-place-permission-profile.success.response.ts:1-65
This file defines two response classes for file sharing operations within TongPlace permission profiles.

**Key Features:**
- **Hierarchical Response Structure**: Base response with extended variant
- **Swagger Documentation**: Comprehensive API documentation with auto-generated tables
- **File Type Integration**: Leverages file enum system for type safety
- **Thumbnail Support**: Includes optional thumbnail URL for image files

**Response Classes:**

#### FileShareTongPlacePermissionProfileDefaultSuccessResponse
```typescript
export class FileShareTongPlacePermissionProfileDefaultSuccessResponse extends BaseResponseWithOutPKParanoid {
  userUUID: string;           // User identifier
  name: string;               // File name (VARCHAR with length constant)
  type: FileEnumType;         // File type enum with GFM table documentation
  url: string;                // Original file URL
  thumbnail_url?: string;     // Optional thumbnail URL
}
```

#### FileShareTongPlacePermissionProfileWithPKSuccessResponse
```typescript
export class FileShareTongPlacePermissionProfileWithPKSuccessResponse extends FileShareTongPlacePermissionProfileDefaultSuccessResponse {
  fileUUID: string;                           // File UUID (Primary Key)
  tongPlacePermissionProfileUUID: string;     // Permission Profile UUID (Primary Key)
}
```

## Dependencies

### Internal Dependencies
- `../../../base/responseBaseClass` - Base response class with common fields
- `../../../constants/VarcharConstants` - Database length constants
- `../../../utils/EnumUtil` - Enum manipulation utilities
- `../../../utils/MarkDownUtils` - Markdown table generation
- `../../files/enum/file.enum` - File type enumerations and Swagger documentation

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `typeorm` - Database column decorators

## Business Logic

### File Sharing Response Structure
The responses are designed to support different API endpoints:

1. **Default Response**: Used for simple file sharing operations
2. **With Primary Key Response**: Used for operations requiring explicit relationship identifiers
3. **User Context**: Includes user UUID to track file sharing context
4. **File Metadata**: Complete file information including type, URLs, and thumbnails

### API Documentation Features
- **Auto-Generated Tables**: File type enums are displayed as GitHub Flavored Markdown tables
- **Comprehensive Descriptions**: Korean descriptions for all fields
- **Type Safety**: Enum-based file type validation
- **Nullability**: Clear indication of required vs optional fields

## Integration Points

### File Management System
- **File Types**: Integrates with file enumeration system
- **URL Management**: Supports both original and thumbnail URLs
- **Metadata**: Includes file name and type information

### Permission System
- **User Context**: Includes user UUID for permission validation
- **Profile Association**: Links files to specific permission profiles
- **Access Control**: Supports permission-based file access

### API Endpoints
- **GET Operations**: Returns file sharing information
- **List Operations**: Can be used in array responses
- **Detail Operations**: Supports both with and without primary key variants

## Technical Specifications

### Response Schema
```typescript
interface FileShareResponse {
  // Base fields from BaseResponseWithOutPKParanoid
  uuid: string;
  createdAt: Date;
  updatedAt: Date;
  
  // File sharing specific fields
  userUUID: string;
  name: string;
  type: FileEnumType;
  url: string;
  thumbnail_url?: string;
  
  // Optional primary key fields
  fileUUID?: string;
  tongPlacePermissionProfileUUID?: string;
}
```

### File Type Documentation
The file type field includes auto-generated documentation:
```typescript
@ApiProperty({
  description: `파일 타입 ${generateGFMTable([
    ['키', '설명 '],
    ...getKenAndValueArrayFromEnum(FILE_SWAGGER),
  ])}`,
  enum: FILE_ENUM,
})
type: FileEnumType;
```

## Usage Patterns

### API Response Examples
```typescript
// Default response for file sharing list
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "userUUID": "user-uuid",
  "name": "document.pdf",
  "type": "PDF",
  "url": "https://s3.amazonaws.com/bucket/document.pdf",
  "thumbnail_url": "https://s3.amazonaws.com/bucket/document_thumb.jpg",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}

// With primary key response for specific operations
{
  ...defaultResponse,
  "fileUUID": "file-uuid",
  "tongPlacePermissionProfileUUID": "profile-uuid"
}
```

### Swagger Integration
- **Auto-Generated Tables**: File type enums are displayed as formatted tables
- **Response Examples**: Swagger automatically generates response examples
- **Type Validation**: Compile-time type checking for response consistency

## Reconstruction Guidelines

### Response Class Creation
1. **Base Class**: Extend `BaseResponseWithOutPKParanoid` for common fields
2. **File Fields**: Include file metadata (name, type, url, thumbnail_url)
3. **User Context**: Add userUUID for permission tracking
4. **Primary Keys**: Create extended class with composite primary key fields

### Documentation Integration
```typescript
// File type documentation with auto-generated table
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

### Database Column Integration
```typescript
// Use consistent column definitions
@Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
name: string;
```

### Key Considerations
- **Response Consistency**: Use consistent field names and types across all responses
- **Documentation Quality**: Provide clear Korean descriptions for all fields
- **Type Safety**: Leverage TypeScript enums for type validation
- **Extensibility**: Design responses to support future feature additions
- **Performance**: Consider thumbnail generation for image files
- **Localization**: Support both Korean and English documentation

This response system is classified as **P2 (Supporting Module)** in the system architecture, providing essential API response structures for file sharing operations within TongPlace permission profiles while maintaining consistency with the overall system design.