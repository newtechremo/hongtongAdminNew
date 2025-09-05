# Multer Storage Service DTO Documentation

## Component Overview

**Location**: `./src/aws/multerStorageService/dto/`  
**Type**: Data Transfer Object Definitions  
**Priority**: P0 (Critical Infrastructure)  
**Purpose**: Type-safe parameter definitions for AWS S3 file operations

## Architecture Summary

### Core Structure
```
src/aws/multerStorageService/dto/
├── copy-file-params.dto.ts      (94 lines)
├── delete-file-params.dto.ts    (55 lines)
└── upload-file-params.dto.ts    (83 lines)
```

This component provides comprehensive DTO definitions for all S3 file operations including upload, copy, and delete operations with both single and bulk operation support.

## Technical Implementation

### Dependencies
- **@nestjs/swagger**: API documentation decorators
- **class-validator**: Input validation decorators
- **Express.Multer**: File upload type definitions

### DTO Architecture Patterns

#### Inheritance Hierarchy
```typescript
// Base → Specialized pattern
CopyFileParamsDto → CopySingleFileParamsDto
CopyFileParamsDto → CopyMultipleFileParamsDto

DeleteFileParamsDto → DeleteSingleFileParamsDto
DeleteFileParamsDto → DeleteMultipleFileParamsDto

UploadFileParamsDto → UploadSingleFileParamsDto
UploadFileParamsDto → UploadMultipleFileParamsDto
```

## File Operation DTOs

### 1. Upload Operations (`upload-file-params.dto.ts`)

#### Base Upload DTO
```typescript
export class UploadFileParamsDto {
  @IsString()
  prefix: string;              // Domain prefix (contractor, tong-place, etc.)
  
  @IsString()
  bucket: string;              // S3 bucket name
  
  @IsUUID(4)
  resourceUUID: string;        // Resource identifier for access control
}
```

#### Single File Upload
```typescript
export class UploadSingleFileParamsDto extends UploadFileParamsDto {
  @IsString()  // Note: Validation mismatch with Express.Multer.File type
  file: Express.Multer.File;   // Single file object
}
```

#### Multiple File Upload
```typescript
export class UploadMultipleFileParamsDto extends UploadFileParamsDto {
  @IsString()  // Note: Validation mismatch with Array type
  fileList: Express.Multer.File[];  // Array of file objects
}
```

### 2. Copy Operations (`copy-file-params.dto.ts`)

#### Base Copy DTO
```typescript
export class CopyFileParamsDto {
  @IsString()
  sourceBucket: string;        // Source S3 bucket
  
  @IsString()
  destinationBucket: string;   // Destination S3 bucket
  
  @IsUUID(4)
  resourceUUID: string;        // Resource for access control
  
  @IsUUID(4)  // Note: Should be @IsString() for prefix
  prefix: string;              // Path prefix for organization
}
```

#### Single File Copy
```typescript
export class CopySingleFileParamsDto extends CopyFileParamsDto {
  @IsString()
  fileUrl: string;             // Source file URL to copy
}
```

#### Multiple File Copy
```typescript
export class CopyMultipleFileParamsDto extends CopyFileParamsDto {
  @IsString()  // Note: Should be @IsArray() for array validation
  fileUrlList: string[];       // Array of source file URLs
}
```

### 3. Delete Operations (`delete-file-params.dto.ts`)

#### Base Delete DTO
```typescript
export class DeleteFileParamsDto {
  @IsString()
  bucket: string;              // S3 bucket name
}
```

#### Single File Delete
```typescript
export class DeleteSingleFileParamsDto extends DeleteFileParamsDto {
  @IsString()
  fileURL: string;             // File URL to delete
}
```

#### Multiple File Delete
```typescript
export class DeleteMultipleFileParamsDto extends DeleteFileParamsDto {
  @IsArray()
  fileURLList: Array<string>;  // Array of file URLs to delete
}
```

## Business Logic

### Resource-Based Access Control
All DTOs include `resourceUUID` for implementing resource-based access control:
```typescript
// File path construction
const s3Key = `${prefix}/${resourceUUID}/${filename}`;
```

### Domain Segregation
The `prefix` field ensures proper file organization by business domain:
- `contractor` - Individual worker files
- `partner-company` - Company documentation
- `tong-place` - Construction site files
- `team` - Team-specific files
- `user` - User profile files

### Operation Types
1. **Upload**: New files from client to S3
2. **Copy**: S3-to-S3 file operations (backup, migration)
3. **Delete**: File removal operations

## Validation Patterns

### Standard Validations
- **@IsString()**: String field validation
- **@IsUUID(4)**: UUID format validation (v4)
- **@IsArray()**: Array field validation

### API Documentation
All fields include comprehensive Swagger documentation:
```typescript
@ApiProperty({
  description: '업로드할 파일의 권한가지는 리소스(유저, 시공사, 협력사, 현장) 에 따라 각각 맞게 세팅한다.',
  required: false,
  nullable: false,
})
```

## Integration Points

### File Upload Controllers
- **Multer Middleware**: File parsing and validation
- **S3 Service**: Storage operations
- **Permission Guards**: Access control validation

### Business Domain Services
- **Contractor Service**: Profile images, documents
- **Partner Company Service**: Logos, contracts
- **TongPlace Service**: Site photos, blueprints
- **Document Service**: File attachments

### AWS S3 Operations
```typescript
// Example service usage
async uploadFile(params: UploadSingleFileParamsDto) {
  const s3Key = `${params.prefix}/${params.resourceUUID}/${params.file.originalname}`;
  return await this.s3Client.upload({
    Bucket: params.bucket,
    Key: s3Key,
    Body: params.file.buffer
  });
}
```

## Technical Issues & Improvements

### Validation Mismatches
1. **File Validation**: `@IsString()` used for `Express.Multer.File` (should be custom validator)
2. **Array Validation**: Missing `@IsArray()` on some array fields
3. **Prefix Validation**: `@IsUUID(4)` used for string prefix (should be `@IsString()`)

### Constructor Pattern
All DTOs implement optional constructor pattern:
```typescript
constructor(params?: {
  field1: Type1;
  field2: Type2;
}) {
  if (params) {
    this.field1 = params.field1;
    this.field2 = params.field2;
  }
}
```

## Business Domain Context

### File Management Strategy
- **Resource Ownership**: Files tied to specific business entities
- **Access Control**: UUID-based permission management
- **Organization**: Domain-based folder structure
- **Operations**: CRUD operations with batch support

### Security Considerations
- **Resource Validation**: UUID-based access control
- **Bucket Isolation**: Separate buckets for different environments
- **File Validation**: Type and size restrictions (handled by multer)

## Performance Characteristics

### Operation Efficiency
- **Single Operations**: Direct S3 API calls
- **Batch Operations**: Optimized for multiple file processing
- **Memory Management**: Stream-based file handling

### Scalability
- **Horizontal Scaling**: Stateless DTO design
- **Resource Partitioning**: UUID-based file organization
- **Cache Optimization**: Predictable file paths

## Reconstruction Guidelines

### DTO Structure Pattern
```typescript
// Base DTO with common fields
export class BaseOperationDto {
  @ApiProperty({ description: '...', required: true, nullable: false })
  @IsString()
  commonField: string;
  
  constructor(params?: { commonField: string }) {
    if (params) {
      this.commonField = params.commonField;
    }
  }
}

// Specialized DTOs extending base
export class SpecificOperationDto extends BaseOperationDto {
  @ApiProperty({ description: '...', required: true, nullable: false })
  @IsString()
  specificField: string;
  
  constructor(params?: { commonField: string; specificField: string }) {
    super(params);
    if (params) {
      this.specificField = params.specificField;
    }
  }
}
```

### Validation Best Practices
```typescript
// Correct validation decorators
@IsString()           // For string fields
@IsUUID(4)           // For UUID fields  
@IsArray()           // For array fields
@IsOptional()        // For optional fields
@ValidateNested()    // For nested objects
@Type(() => Class)   // For type transformation
```

### API Documentation Standards
```typescript
@ApiProperty({
  description: 'Clear, descriptive field purpose',
  required: boolean,
  nullable: boolean,
  example: 'example-value',        // Add examples
  type: ExplicitType,              // Explicit typing
})
```

### Constructor Implementation
```typescript
constructor(params?: Partial<ThisClass>) {
  if (params) {
    Object.assign(this, params);  // Simplified assignment
  }
}
```

## Required Fixes

### 1. Validation Corrections
```typescript
// Fix file validation
@ValidateNested()
@Type(() => FileDto)
file: Express.Multer.File;

// Fix array validation  
@IsArray()
@IsString({ each: true })
fileUrlList: string[];

// Fix prefix validation
@IsString()
prefix: string;
```

### 2. Type Safety
```typescript
// Add proper file type interface
interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}
```

### 3. Enhanced Documentation
```typescript
@ApiProperty({
  description: 'S3 bucket prefix for file organization (contractor, tong-place, etc.)',
  required: true,
  nullable: false,
  example: 'contractor',
  enum: ['contractor', 'partner-company', 'tong-place', 'team', 'user']
})
```

This component serves as the critical type safety layer for all file operations in the 현장통 system, ensuring consistent parameter validation and API documentation across upload, copy, and delete operations.