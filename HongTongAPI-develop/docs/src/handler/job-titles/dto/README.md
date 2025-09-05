# Job Titles DTO Module Documentation

## Overview
The `job-titles/dto` module provides Data Transfer Objects (DTOs) for JobTitle entity operations within the 현장통 (HongTong) construction site management system. This module implements comprehensive API interfaces for creating, updating, and querying job title data with proper validation and documentation.

## Component Purpose
This DTO module serves as the API contract layer for job title management, providing:
- Type-safe request/response interfaces for job title operations
- Comprehensive validation rules for data integrity
- Auto-generated Swagger API documentation with Korean descriptions
- Support for multiple job title contexts (system, contractor, construction site)

## Technical Architecture

### File Structure
```
src/handler/job-titles/dto/
├── create-job-title.dto.ts    # Job title creation DTOs
├── find-job-title.dto.ts      # Job title query/search DTOs  
├── update-job-title.dto.ts    # Job title modification DTOs
```

### Dependencies
- **NestJS Swagger**: `@nestjs/swagger` for API documentation
- **Class Validator**: `class-validator` for data validation
- **Utility Functions**: Custom utilities for GFM table generation and enum processing
- **Enums**: Job title category and creator enums

## Core Implementation

### CreateJobTitleDto Class

#### Purpose
Defines the data structure and validation rules for creating new job title entities.

#### Key Features
- **Constructor Support**: Accepts optional parameters for initialization
- **Flexible Ownership**: Supports system, contractor, and construction site contexts
- **Rich Documentation**: Korean descriptions with generated GFM tables
- **Comprehensive Validation**: UUID, string, boolean, number, and enum validation

#### Field Analysis
```typescript
export class CreateJobTitleDto {
  position?: string;          // 직책 (Job position name)
  occupation?: string;        // 직종 (Occupation category) 
  category: JOB_TITLE_CATEGORY;  // 직책/직종 카테고리 (Required category)
  default: boolean;           // 기본 job title 여부 (System default flag)
  version: number;            // 엑셀 version (Excel version tracking)
  contractorUUID?: string;    // 시공사 uuid (Contractor ownership)
  tongPlaceUUID?: string;     // 현장 uuid (Construction site ownership)
}
```

| Field | Type | Required | Validation | Purpose |
|-------|------|----------|------------|---------|
| `position` | string | No | `@IsString()` | Korean job position name (현장관리자, 안전관리자) |
| `occupation` | string | No | `@IsString()` | Occupation classification |
| `category` | enum | **Yes** | `@IsEnum(JOB_TITLE_CATEGORY)` | Job title category with GFM table docs |
| `default` | boolean | No | `@IsBoolean()` | System-provided default job title flag |
| `version` | number | No | `@IsNumber()` | Excel template version tracking |
| `contractorUUID` | string | No | `@IsUUID(4)` | Links job title to specific contractor |
| `tongPlaceUUID` | string | No | `@IsUUID(4)` | Links job title to specific construction site |

#### Business Logic
- **Ownership Context**: Either system-level (no UUIDs), contractor-specific, or site-specific
- **Template Versioning**: Version field tracks Excel template generations
- **Default System Titles**: Boolean flag identifies pre-defined system job titles
- **Localization**: All descriptions in Korean for user interface

#### Advanced Documentation Features
```typescript
@ApiProperty({
  description: `직책/직종 카테고리${generateGFMTable([
    ['키', '값'],
    ...getKenAndValueArrayFromEnum(JOB_TITLE_CATEGORY),
  ])}`,
  required: true,
  nullable: false,
})
```
- Uses `generateGFMTable()` utility for dynamic enum documentation
- Creates GitHub Flavored Markdown tables in Swagger docs
- Automatically updates when enums change

### JobTitleCreator Class

#### Purpose
Identifies the resource/entity type creating a job title for proper authorization and business logic routing.

#### Structure
```typescript
export class JobTitleCreator {
  creator: JOB_TITLE_CREATOR;  // Resource type creating the job title
}
```

#### Validation
- **Enum Constraint**: Must be valid `JOB_TITLE_CREATOR` value
- **String Type**: Enforced string representation
- **Required Field**: Cannot be optional for proper authorization

### FindJobTitleDto Class

#### Purpose
Provides flexible query parameters for searching and filtering job title entities.

#### Query Fields
```typescript
export class FindJobTitleDto {
  jobTitleUUID?: string;      // Exact UUID lookup
  position?: string;          // Position name search
  occupation?: string;        // Occupation filter
  category?: JOB_TITLE_CATEGORY; // Category filter
}
```

#### Search Capabilities
- **Exact Match**: UUID-based precise lookups
- **Text Search**: Position and occupation string filtering
- **Category Filter**: Enum-based category selection
- **Flexible Combinations**: All fields optional for complex queries

#### Validation Rules
- **UUID Format**: UUIDv4 validation for jobTitleUUID
- **String Safety**: Basic string validation for text fields
- **Enum Integrity**: Category must be valid enum value
- **Optional Parameters**: All fields optional for flexible querying

### UpdateJobTitleDto Class

#### Purpose
Extends CreateJobTitleDto for update operations using NestJS PartialType pattern.

#### Implementation
```typescript
export class UpdateJobTitleDto extends PartialType(CreateJobTitleDto) {}
```

#### Features
- **Partial Updates**: All fields from CreateJobTitleDto become optional
- **Type Safety**: Maintains type relationships with creation DTO
- **Validation Inheritance**: Inherits all validation decorators
- **API Documentation**: Automatically inherits Swagger documentation

## Business Logic

### Job Title Hierarchy
The DTO structure supports a three-tier job title hierarchy:
1. **System Default**: Global job titles (`default: true`, no UUIDs)
2. **Contractor Specific**: Company-level job titles (`contractorUUID` set)
3. **Site Specific**: Construction site job titles (`tongPlaceUUID` set)

### Template Management
- **Version Tracking**: `version` field manages Excel template lifecycles
- **Import/Export**: Supports job title data import from Excel templates
- **Backward Compatibility**: Version numbers ensure proper template handling

### Localization Strategy
- All field descriptions use Korean terminology
- Business context reflects Korean construction industry practices
- GFM table generation provides bilingual enum documentation

## Integration Points

### With Job Title Service
- Used as method parameters for service operations
- Provides validation layer before business logic execution
- Ensures data integrity through decorator-based validation

### With Job Title Controller
- Defines request body structures for REST endpoints
- Generates automatic API documentation
- Provides type safety for HTTP request handling

### With Related Modules
- **Contractor Job Titles**: Uses contractorUUID for ownership
- **TongPlace Job Titles**: Uses tongPlaceUUID for site-specific titles
- **Permission System**: Integrates with role-based job title access

## Technical Specifications

### Validation Strategy
- **Decorator-Based**: Uses class-validator decorators for validation
- **Type Safety**: TypeScript ensures compile-time type checking
- **Runtime Validation**: NestJS validation pipe handles request validation
- **Custom Rules**: Supports complex business validation requirements

### API Documentation
- **Swagger Integration**: Auto-generates OpenAPI specifications
- **Rich Descriptions**: Korean descriptions with technical details
- **Example Generation**: Provides realistic example values
- **Enum Documentation**: Dynamic GFM tables for enum values

### Error Handling
- **Validation Errors**: Class-validator provides detailed error messages
- **Type Errors**: TypeScript catches type mismatches at compile time
- **Business Logic**: Service layer handles business rule violations
- **UUID Validation**: Ensures proper UUID format for entity references

## Usage Patterns

### Creating Job Titles
```typescript
// System default job title
const systemJobTitle = new CreateJobTitleDto({
  position: '현장관리자',
  occupation: '관리직',
  category: JOB_TITLE_CATEGORY.MANAGEMENT,
  default: true,
  version: 1
});

// Contractor-specific job title
const contractorJobTitle = new CreateJobTitleDto({
  position: '안전관리자',
  category: JOB_TITLE_CATEGORY.SAFETY,
  contractorUUID: 'contractor-uuid-here',
  default: false
});
```

### Querying Job Titles
```typescript
// Category-based search
const findByCategory = new FindJobTitleDto();
findByCategory.category = JOB_TITLE_CATEGORY.TECHNICAL;

// Position name search
const findByPosition = new FindJobTitleDto();
findByPosition.position = '현장관리자';

// Exact UUID lookup
const findByUUID = new FindJobTitleDto();
findByUUID.jobTitleUUID = 'specific-job-title-uuid';
```

### Updating Job Titles
```typescript
// Partial update - only change position
const updateDto = new UpdateJobTitleDto();
updateDto.position = '수정된 직책명';

// Multiple field update
const updateMultiple = new UpdateJobTitleDto();
updateMultiple.position = '새로운 직책';
updateMultiple.occupation = '새로운 직종';
updateMultiple.version = 2;
```

## Error Scenarios

### Validation Failures
- **Invalid UUID**: Non-UUIDv4 format in contractorUUID/tongPlaceUUID
- **Missing Category**: Required category field not provided
- **Invalid Enum**: Category value not in JOB_TITLE_CATEGORY enum
- **Type Mismatch**: String provided for boolean/number fields

### Business Logic Conflicts
- **Duplicate Ownership**: Both contractorUUID and tongPlaceUUID provided
- **Invalid References**: UUID references non-existent entities
- **Permission Violations**: Creator lacks authority for specified context

## Reconstruction Guidelines

### Dependencies Setup
1. **NestJS Core**: Install `@nestjs/common`, `@nestjs/swagger`
2. **Validation**: Install `class-validator`, `class-transformer`
3. **Utilities**: Ensure MarkDownUtils and EnumUtil exist
4. **Enums**: Verify job title enums are properly defined

### Implementation Requirements
1. **Validation Decorators**: Apply appropriate class-validator decorators
2. **API Documentation**: Use @ApiProperty with Korean descriptions
3. **Type Safety**: Maintain strict TypeScript typing
4. **Constructor Pattern**: Support optional parameter initialization

### Testing Considerations
1. **Unit Tests**: Validate DTO instantiation and validation rules
2. **Integration Tests**: Test with actual API endpoints
3. **Edge Cases**: Test boundary conditions and invalid inputs
4. **Enum Changes**: Verify GFM table generation with enum updates

### Maintenance Guidelines
1. **Enum Updates**: Update GFM table generation when enums change
2. **Validation Rules**: Keep validation in sync with business requirements
3. **Documentation**: Maintain Korean descriptions for user clarity
4. **Version Compatibility**: Handle breaking changes in DTO structure

## Domain Context
Based on the 현장통 system architecture:
- **Priority Level**: P2 (Supporting functionality)
- **Domain**: Job title management API interface
- **Integration**: Core part of construction site human resource management
- **Users**: Contractors, construction site managers, system administrators

### Korean Construction Context
- **직책 (Position)**: Specific job titles like 현장관리자, 안전관리자, 기술관리자
- **직종 (Occupation)**: Broader categories like 관리직, 기술직, 작업직
- **카테고리 (Category)**: System classifications for organizing job titles
- **현장 (TongPlace)**: Construction site context for site-specific roles

This DTO module ensures type-safe and well-documented API interfaces for managing job titles across the complex hierarchy of Korean construction site organizations.