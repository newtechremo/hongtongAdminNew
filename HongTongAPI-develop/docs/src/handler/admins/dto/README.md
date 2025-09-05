# Admins DTO Module

## Overview

The admins/dto module contains Data Transfer Objects for admin-specific operations in the HongTong system. This P1 priority module defines the request structure for administrative analytics, contractor management, and construction type management operations. It serves as the input validation layer for backend administrative functions.

## Technical Architecture

### Module Location
- **Path**: `src/handler/admins/dto/`
- **Priority**: P1 (Core business functionality)
- **Module Type**: Input DTO collection for admin operations
- **Dependencies**: Class-validator, class-transformer, NestJS Swagger

### File Structure
```
admins/dto/
├── admins.dto.ts                    # Analytics and user metrics DTOs
├── update-contractor.dto.ts         # Contractor business registration updates
└── upsert-construction-types.dto.ts # Construction type Excel import management
```

## Core Components Analysis

### 1. Analytics & Metrics DTOs (admins.dto.ts)

#### User Activity Analytics
- **DAUQueryDto**: Single day active user queries
  - `date`: YYYY-MM-DD format validation
  - Required string input for specific date analysis

- **DAUPeriodDto**: Daily active user period analysis
  - `startDate`: Flexible format (YYYY-MM-DD, NdaysAgo, yesterday, today)
  - `endDate`: Default to 'today'
  - Default period: 7 days ago to today

- **MAUQueryDto**: Monthly active user queries
  - `year`: Default 2024, string validation
  - `month`: 01-12 format, default January
  - String-based date handling for flexibility

- **MAUPeriodDto**: Monthly active user period analysis
  - `startDate`: YYYY-MM-DD format, normalized to 1st of month
  - `endDate`: YYYY-MM-DD format, normalized to last day of month
  - Business logic: Automatic date normalization for month boundaries

- **YAUQueryDto**: Yearly active user queries
  - `year`: Default 2024, optional parameter
  - Simple year-based analytics

- **YAUPeriodDto**: Yearly active user period analysis
  - `startYear`: Required string parameter
  - `endYear`: Required string parameter
  - Multi-year analytics support

#### Google Analytics Integration
- **CheckGoogleAPIResponsesDto**: External API validation
  - `rows`: Array of checkDataRowDto objects
  - Optional nested validation structure
  - Designed for Google Analytics API response validation

- **checkDataRowDto**: Google Analytics row structure
  - `dimensionValues`: Array of dimension data with minimum 1 item
  - `metricValues`: Required array of metric data with minimum 1 item
  - Nested validation for API response integrity

- **checkDimensionValuesDto** & **checkMetricValuesDto**:
  - String value validation for Google Analytics data
  - Type safety for external API integration

### 2. Contractor Management (update-contractor.dto.ts)

#### Business Registration Updates
- **ReplaceContractorBusinessRegisterNumberImgParamsDto**:
  - `contractorUUID`: UUID validation for contractor identification
  - Path parameter for specific contractor targeting

- **ReplaceContractorBusinessRegisterNumberImgBodyDto**:
  - Extends CreateTongPlaceBodyDto using PickType
  - Reuses `businessRegisterNumberImg` field validation
  - Cross-module validation consistency

### 3. Construction Type Management (upsert-construction-types.dto.ts)

#### Excel Import System
- **InsertConstructionTypesFromExcelParamsDto**:
  - `uuid`: Target resource UUID (contractor or tongPlace)
  - `type`: Resource type validation ('contractors' | 'tong-places')
  - IsIn validation for type safety

- **InsertConstructionTypesFromExcelBodyDto**:
  - `sheetName`: Excel worksheet specification
  - `excelFile`: File upload field with binary format specification
  - Swagger file upload documentation

#### Core DTO Classes
- **InsertConstructionTypesFromExcelDto**:
  - Base class for Excel file processing
  - `excelFile`: Express.Multer.File type
  - `sheetName`: String specification
  - Constructor pattern for flexible instantiation

- **InsertConstructionTypesFromExcelToTongPlaceDto**:
  - Extends base class for TongPlace-specific operations
  - `tongPlaceUUID`: TongPlace target specification
  - Constructor inheritance pattern

- **InsertConstructionTypesFromExcelToContractorDto**:
  - Extends base class for Contractor-specific operations
  - `contractorUUID`: Contractor target specification
  - Parallel structure to TongPlace variant

## Integration Points

### External Dependencies
- **class-validator**: Input validation decorators
  - `@IsString()`, `@IsUUID()`, `@IsOptional()`, `@IsArray()`, `@ArrayMinSize()`, `@ValidateNested()`, `@IsIn()`
- **class-transformer**: Object transformation
  - `@Type()` decorator for nested validation
- **@nestjs/swagger**: API documentation
  - `@ApiProperty()` for endpoint documentation
  - `@PickType()` for DTO composition

### Internal Dependencies
- **CreateTongPlaceBodyDto**: Reused validation patterns
- **Express.Multer.File**: File upload type definitions

### Cross-Module Integration
- **TongPlace Module**: Construction type insertion
- **Contractor Module**: Business registration and construction types
- **File Upload System**: Excel processing workflow

## Business Logic & Rules

### 1. Analytics Time Periods
- **Flexible Date Formats**: Support for relative dates (NdaysAgo, yesterday, today)
- **Default Periods**: 7-day lookback for DAU, current year/month for MAU/YAU
- **Date Normalization**: Automatic month/year boundary adjustments
- **Multi-Period Analysis**: Support for custom start/end periods

### 2. File Upload Validation
- **Excel File Processing**: .xlsx/.xls file handling
- **Sheet Specification**: Named worksheet targeting
- **Binary File Transfer**: Proper file upload configuration

### 3. Resource Type Safety
- **UUID Validation**: Strict UUID v4 format enforcement
- **Type Constraints**: Limited enum values for resource types
- **Cross-Reference Validation**: Ensuring UUID matches specified type

### 4. Google Analytics Integration
- **API Response Validation**: Structured validation for external data
- **Nested Array Validation**: Multi-level data structure validation
- **Minimum Data Requirements**: Array size constraints for data integrity

## Technical Specifications

### Validation Patterns
1. **String Validation**: Basic string type checking with length constraints
2. **UUID Validation**: UUID v4 format validation for resource identifiers
3. **Array Validation**: Minimum size constraints and nested object validation
4. **Enum Validation**: Restricted value sets for type safety
5. **File Validation**: Binary file upload with format specifications

### Date Handling Standards
- **Format**: YYYY-MM-DD for absolute dates
- **Relative**: NdaysAgo, yesterday, today for dynamic dates
- **Defaults**: Current period defaults (today, current month/year)
- **Normalization**: Automatic boundary adjustment for periods

### Constructor Patterns
```typescript
export class BaseDto {
  field: Type;
  
  constructor(props?: PropsType) {
    if (props) {
      this.field = props.field;
    }
  }
}
```

## Reconstruction Guidelines

### 1. Adding Analytics DTOs
```typescript
export class NewAnalyticsDto {
  @ApiProperty({
    description: 'Clear business purpose',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  parameter?: string = 'defaultValue';
}
```

### 2. File Upload DTOs
```typescript
export class FileUploadDto {
  @ApiProperty({
    description: 'File description',
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  file: string; // Swagger representation
  
  // Internal processing type
  actualFile: Express.Multer.File;
}
```

### 3. Nested Validation Patterns
```typescript
export class ParentDto {
  @Type(() => ChildDto)
  @IsArray()
  @ValidateNested({ each: true })
  children: ChildDto[];
}
```

### 4. Resource Targeting DTOs
```typescript
export class ResourceOperationDto {
  @IsUUID()
  resourceUUID: string;
  
  @IsIn(['type1', 'type2'])
  resourceType: 'type1' | 'type2';
}
```

## Performance Considerations

### 1. Validation Efficiency
- **Minimal Validation**: Only necessary constraints applied
- **Early Validation**: Input validation before business logic
- **Type Safety**: Compile-time type checking for runtime efficiency

### 2. File Processing
- **Stream Handling**: Large Excel file processing considerations
- **Memory Management**: File size limitations and cleanup
- **Async Processing**: Non-blocking file operations

### 3. Analytics Query Optimization
- **Date Range Limits**: Reasonable period constraints
- **Default Values**: Sensible defaults to reduce computation
- **Caching Strategies**: Consider caching for repeated analytics queries

## Security Considerations

### 1. Input Validation
- **UUID Format**: Strict format validation prevents injection
- **File Type Validation**: Limited to specific file formats
- **Size Limits**: File upload size restrictions

### 2. Resource Access Control
- **UUID Verification**: Validate user access to specified resources
- **Type Checking**: Ensure resource type matches UUID
- **Permission Validation**: Admin-only operation enforcement

### 3. Data Sanitization
- **String Cleaning**: Input sanitization for analytics parameters
- **File Content Validation**: Excel file structure verification
- **External Data Validation**: Google Analytics response validation

This module provides the critical input validation layer for administrative operations, ensuring data integrity and type safety across analytics, contractor management, and construction type operations in the HongTong construction management platform.