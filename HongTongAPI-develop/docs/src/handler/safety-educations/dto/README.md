# Safety Educations DTO Module

## Overview

The Safety Educations DTO module provides comprehensive data transfer object definitions for the safety education management system. This module contains 14 DTOs that handle the complete lifecycle of safety education documents including creation, updates, file management, notifications, and confirmations. The module supports multi-tenant access patterns and complex validation rules while integrating with external services like AWS S3 and Firebase Cloud Messaging.

## Purpose

This module serves as the API contract layer for safety education functionality:
- Define request/response schemas for all safety education operations
- Implement comprehensive validation rules for business logic
- Support multi-tenant access patterns (contractors vs partner companies)
- Integrate file upload and management capabilities
- Provide notification and confirmation workflows
- Enable complex querying and filtering operations

## Technical Architecture

### Design Patterns
The module implements several architectural patterns:

```typescript
// Inheritance Pattern
BaseParamsDto → PartnerCompanySpecificDto

// Validation Chain Pattern
@IsMongoId() → @IsUUID() → @IsEnum() → Custom Validators

// File Management Pattern
FileUploadDto → S3UrlValidationDto → AttachmentDto
```

### Module Structure
```
dto/
├── Core Operations
│   ├── create-safety-education.dto.ts          # Primary creation DTO
│   ├── update-safety-education.dto.ts          # Granular updates
│   ├── update-safety-education-all-properties.dto.ts  # Comprehensive updates
│   ├── find-safety-education.dto.ts            # Query operations
│   └── remove-safety-education.dto.ts          # Deletion operations
├── File Management
│   ├── add-safety-education-image.dto.ts       # Image/attachment uploads
│   └── delete-safety-education-image.dto.ts    # File deletion
├── Notes System
│   ├── create-note.dto.ts                      # Note creation
│   └── delete-note.dto.ts                      # Note deletion
├── Confirmation Workflow
│   ├── create-safety-education-latest-confirm.dto.ts      # Main confirmations
│   ├── create-safety-education-latest-confirm-user.dto.ts # User associations
│   ├── find-safety-education-latest-confirm.dto.ts        # Confirmation queries
│   └── update-safety-education-latest-confirm.ts          # Confirmation updates
└── Notifications
    └── send-safety-education-document.dto.ts   # FCM notifications
```

## Core Implementation

### 1. Primary Creation DTO (create-safety-education.dto.ts)

**Purpose**: Most comprehensive DTO for creating new safety education documents.

**Key Features**:
- **Extensive Validation**: 30+ validated properties with complex business rules
- **File Upload Support**: Handles both images and attachments with size limits
- **Multi-Entity Support**: Integrates contractor, partner company, and tong place data
- **Time Management**: Complex education time slot validation
- **Category System**: Safety education category enum integration
- **Review System**: Nested review and note creation support

**Critical Properties**:
```typescript
// Education Classification
@ApiProperty({ enum: SAFETY_EDUCATION_CATEGORY })
@IsEnum(SAFETY_EDUCATION_CATEGORY)
educationCategory: SAFETY_EDUCATION_CATEGORY;

// File Management (up to 10 images, 10 attachments)
@MaxLength(10)
@IsArray()
@IsOptional()
safetyEducationImages?: FileImageUploadDto[];

// Time Zone Support
@IsTimeZone()
timeZone: string;

// Complex Nested Validation
@IsArray()
@ValidateNested({ each: true })
@Type(() => CreateSafetyEducationEducationTimeItemDto)
educationTimes: CreateSafetyEducationEducationTimeItemDto[];
```

**Business Rules**:
- Education metadata validation against special education requirements
- File size limits: `ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT`
- Time slot validation with proper date/time constraints
- Category-specific validation logic

### 2. Comprehensive Update DTO (update-safety-education-all-properties.dto.ts)

**Purpose**: Handles complex partial updates with file management.

**Advanced Features**:
- **JSON Transformation**: Custom JSON parsing for complex objects
- **File Differentiation**: Separates existing files from new uploads
- **Error Handling**: Graceful JSON parsing with fallback logic
- **Selective Updates**: Partial property updates with validation

**Complex Transformation Logic**:
```typescript
@Transform(({ value }) => {
  try {
    const parsed = JSON.parse(value);
    return plainToInstance(CreateSafetyEducationReviewItemDto, parsed);
  } catch (e) {
    return [];
  }
}, { toClassOnly: true })
@IsArray()
@ValidateNested({ each: true })
@Type(() => CreateSafetyEducationReviewItemDto)
@IsOptional()
notes?: CreateSafetyEducationReviewItemDto[];
```

### 3. Query System (find-safety-education.dto.ts)

**Purpose**: Comprehensive querying with advanced filtering and pagination.

**Query Types**:
- **List Queries**: Paginated results with filtering
- **Detail Queries**: Single document retrieval
- **Category-based Queries**: Latest documents by education category
- **Partner Company Queries**: Specialized multi-tenant queries

**Pagination Support**:
```typescript
export class FindSafetyEducationDto extends PageNation {
  @IsEnum(SAFETY_EDUCATION_CATEGORY)
  @IsOptional()
  educationCategory?: SAFETY_EDUCATION_CATEGORY;

  @IsBoolean()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsOptional()
  withDeleted?: boolean;
}
```

### 4. File Management System

**Image Upload (add-safety-education-image.dto.ts)**:
- **Multi-context Support**: Different DTOs for contractor vs partner company access
- **File Type Validation**: Supports both images and general attachments
- **S3 Integration**: URL generation for cloud storage
- **Size Constraints**: File size and count limitations

**File Deletion (delete-safety-education-image.dto.ts)**:
- **URL Validation**: S3 URL validation for secure deletion
- **Permission Validation**: Entity-specific deletion permissions
- **Batch Operations**: Multiple file deletion support

### 5. Confirmation Workflow

**Confirmation Creation (create-safety-education-latest-confirm.dto.ts)**:
- **Multi-Entity Linking**: Connects users, companies, and education documents
- **Permission Integration**: Links to `HongTongPermissionProfileEntity`
- **Flexible Assignment**: Optional contractor/partner company relationships

**Confirmation Queries (find-safety-education-latest-confirm.dto.ts)**:
- **Time-based Filtering**: Month-based confirmation tracking
- **Category Filtering**: Education category integration
- **Soft Delete Support**: Optional deleted record inclusion

### 6. Notification System (send-safety-education-document.dto.ts)

**FCM Integration**:
- **Push Notifications**: Extends `RemoFcmDataBaseDto` for Firebase messaging
- **Resource Typing**: Uses `AllResourceType` for message categorization
- **Multi-recipient Support**: Single or batch notification delivery

## Business Logic & Rules

### Validation Hierarchy
1. **Basic Validation**: Required fields, data types, format validation
2. **Business Rules**: Category-specific logic, education metadata validation
3. **Authorization Rules**: Entity ownership and permission validation
4. **File Constraints**: Size limits, type validation, count restrictions
5. **Complex Logic**: Time slot management, approval workflows

### Multi-tenancy Support
The DTOs implement sophisticated multi-tenant patterns:

```typescript
// Base Parameter DTO
export class BaseParamsDto {
  @IsMongoId()
  safetyEducationId: string;
  
  @IsUUID(4)
  tongPlaceUUID: string;
}

// Partner Company Extension
export class PartnerCompanyParamsDto extends BaseParamsDto {
  @IsUUID(4)
  partnerCompanyUUID: string;
}
```

### File Management Rules
- **Image Limits**: Maximum 10 images per education document
- **Attachment Limits**: Maximum 10 attachments with size constraints
- **Format Support**: Multiple file formats with proper MIME type validation
- **Storage Integration**: AWS S3 URLs for persistent storage

### Time and Date Management
- **Time Zone Support**: IANA time zone validation
- **Future Date Validation**: Education dates must be in the future for certain operations
- **Time Slot Management**: Complex start/end time validation with overlap detection

## Integration Points

### With Safety Education Entities
- **SafetyEducationMetaData**: Template and category validation
- **Education Documents**: MongoDB document creation and updates
- **Permission Systems**: Role-based access control integration

### With File Management System
- **AWS S3**: Cloud storage for images and attachments
- **File Validation**: Type, size, and format constraints
- **URL Generation**: Presigned URL creation for secure access

### With Notification System
- **Firebase FCM**: Push notification delivery
- **Message Categorization**: Resource type-based message routing
- **Multi-recipient**: Batch notification support

### With External Systems
- **Google APIs**: Time zone validation support
- **Authentication Systems**: JWT token integration
- **Audit Systems**: Creation and update tracking

## Technical Specifications

### Validation Framework
- **class-validator**: Comprehensive validation decorators
- **class-transformer**: Object transformation and type safety
- **Custom Validators**: Business-specific validation rules

### Documentation Integration
- **Swagger/OpenAPI**: Comprehensive API documentation
- **Markdown Generation**: Dynamic enum table generation
- **Multi-language Support**: Korean descriptions with English code

### Error Handling
- **Validation Errors**: Detailed field-level error messages
- **Business Logic Errors**: Custom error responses for business rule violations
- **File Upload Errors**: Specific error handling for file operations

## Usage Examples

### Creating Safety Education
```typescript
const createDto: CreateSafetyEducationDto = {
  educationCategory: SAFETY_EDUCATION_CATEGORY.BASIC_SAFETY,
  educationDate: '2024-01-15',
  educationTimes: [{
    startTime: '09:00',
    endTime: '10:00'
  }],
  educationTarget: '신입 근로자',
  timeZone: 'Asia/Seoul',
  // ... additional properties
};
```

### Querying with Filters
```typescript
const queryDto: FindSafetyEducationDto = {
  page: 1,
  size: 20,
  educationCategory: SAFETY_EDUCATION_CATEGORY.SPECIAL_SAFETY,
  withDeleted: false
};
```

### File Upload
```typescript
const imageDto: AddSafetyEducationImageDto = {
  safetyEducationImages: [fileUploadDto],
  attachments: [attachmentDto]
};
```

## Security Considerations

### Input Validation
- **SQL Injection Prevention**: MongoDB ID validation prevents injection
- **XSS Protection**: Text field sanitization and length limits
- **File Upload Security**: Type and size validation for uploaded files

### Authorization Integration
- **Entity Ownership**: UUID validation ensures proper resource access
- **Permission Profiles**: Integration with role-based access control
- **Multi-tenant Security**: Proper isolation between contractors and partner companies

### Data Privacy
- **Field Selection**: Only necessary fields exposed in DTOs
- **Audit Trail**: Creation and update tracking for compliance
- **Soft Delete Support**: Data retention with privacy considerations

## Maintenance Guidelines

### Adding New Operations
1. **Follow Naming Conventions**: Use consistent verb-noun patterns
2. **Extend Base Classes**: Utilize inheritance for common patterns
3. **Implement Validation**: Add appropriate validation decorators
4. **Document APIs**: Include comprehensive Swagger documentation
5. **Test Integration**: Verify with existing service layer

### Updating Existing DTOs
1. **Backward Compatibility**: Maintain existing API contracts where possible
2. **Version Control**: Track breaking changes carefully
3. **Validation Updates**: Ensure business rule changes are reflected
4. **Documentation Sync**: Keep Swagger docs updated

### Performance Optimization
1. **Validation Efficiency**: Optimize complex validation rules
2. **Transformation Logic**: Minimize expensive object transformations
3. **File Handling**: Optimize file upload and validation processes

## Reconstruction Guidelines

To rebuild this module:

1. **Analyze Business Requirements**: Review safety education workflow requirements
2. **Define Entity Relationships**: Map DTOs to underlying entities and schemas
3. **Implement Validation Rules**: Apply business logic constraints
4. **Design File Management**: Implement upload/download workflows
5. **Create Query Patterns**: Build flexible query and filtering systems
6. **Add Notification Support**: Integrate with FCM and messaging systems
7. **Test Integration**: Validate with controller and service layers
8. **Document APIs**: Generate comprehensive Swagger documentation

## Domain Context

Within the Safety Management domain, this DTO module enables:
- **Compliance Management**: Structured safety education tracking
- **Multi-tenant Operations**: Support for contractors and partner companies
- **Document Lifecycle**: Complete CRUD operations for education documents
- **File Management**: Image and attachment handling for education materials
- **Approval Workflows**: Confirmation and authorization processes
- **Notification Systems**: Real-time updates and reminders

This module represents a sophisticated API layer that balances flexibility with strict validation, supporting complex business workflows while maintaining security and performance standards.