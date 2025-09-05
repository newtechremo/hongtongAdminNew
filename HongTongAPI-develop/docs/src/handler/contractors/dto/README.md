# Contractors DTO Module Documentation

## Overview
The contractors DTO (Data Transfer Object) module defines all API request and response data structures for the contractors domain. This module implements comprehensive input validation, type safety, and API documentation for contractor-related operations including creation, updates, queries, and file uploads.

## Module Purpose
- Defines type-safe API contracts for contractor operations
- Implements comprehensive input validation using class-validator
- Provides Swagger API documentation for all endpoints
- Supports both MySQL and MongoDB data structures
- Handles file upload operations for images and documents

## Technical Architecture

### Validation Strategy
- **class-validator**: Decorator-based validation rules
- **class-transformer**: Data transformation and type conversion
- **Custom Validators**: Business-specific validation logic
- **Swagger Integration**: Automatic API documentation generation

### Files Structure
```
dto/
├── create-contractor.dto.ts         # Contractor creation DTOs
├── find-contractor.dto.ts           # Query and search DTOs
├── getContractorByKeywordQuery.dto.ts # Keyword search with pagination
├── update-contractor.dto.ts         # Contractor update operations
└── upload-files-contractor.dto.ts   # File upload operations
```

## File Analysis

### create-contractor.dto.ts
**Purpose**: Defines DTOs for creating new contractor entities

#### Key Classes:

1. **CreateContractorBodyDto**
   - **Scope**: Main contractor data for creation
   - **Validation Features**:
     - Required fields: `name`, `businessRegisterNumber`
     - Optional fields: All location, contact, and media fields
     - Business logic: Korean business registration number validation
     - Geolocation: Longitude (-180 to 180), Latitude (-90 to 90)
     - Internationalization: Mobile locale support (170+ locales)
     - File handling: Logo and business certificate images

   - **Field Categories**:
     ```typescript
     // Identity & Business
     name: string (required, 1-NAME_LENGTH_CONSTANT chars)
     businessRegisterNumber: string (required, Korean format)
     dunsNumber?: string (optional, international business ID)
     
     // Location
     address?: string
     addressDetail?: string
     longitude?: number (-180 to 180)
     latitude?: number (-90 to 90)
     
     // Contact
     email?: string (validated email format)
     tel?: string (no hyphens, numbers only)
     phone?: string (no hyphens, numbers only)
     locale?: ValidatorJS.MobilePhoneLocale (170+ supported)
     
     // Configuration
     timeZoneLocale?: TIME_ZONE (IANA timezone, default: 'Asia/Seoul')
     
     // Media
     logoImg?: string (file upload)
     businessRegisterNumberImg?: string (file upload)
     ```

2. **CreateContractorDto**
   - **Scope**: Complete creation request wrapper
   - **Structure**: Combines body data with owner assignment
   - **Required Fields**: `body` (CreateContractorBodyDto), `ownerUUID`
   - **Business Logic**: Links contractor to specific user owner

3. **CreateContractorDocumentDto**
   - **Scope**: MongoDB document creation for contractors
   - **Inheritance**: Extends `ModifyRiskAssessmentMongoDBDocumentBaseDto`
   - **Purpose**: Creates contractor document in MongoDB with risk assessment data
   - **Geospatial**: Includes `contractorCoordinated` for location indexing
   - **Integration**: Links with documents/risk assessment system

#### Validation Rules:
- **Business Registration**: Custom validator `@IsBusinessRegistrationNumber()`
- **Mobile Locale**: Custom validator `@IsLocaleMobile()` supporting 170+ countries
- **Coordinates**: Strict geographic bounds validation
- **Timezone**: Enum validation against supported IANA timezones
- **File Types**: Binary file format specification for uploads

### find-contractor.dto.ts
**Purpose**: Defines query parameters for contractor search and retrieval

#### Key Classes:

1. **FindContractorDto**
   - **Scope**: Basic contractor search parameters
   - **Optional Fields**: `contractorUUID`, `businessRegisterNumber`, `name`
   - **Use Cases**: Single contractor lookup, business verification

2. **FindOneContractorPermissionParamDto**
   - **Scope**: Permission-specific contractor lookup
   - **Required Fields**: `contractorUUID`, `userUUID`
   - **Use Cases**: Permission verification, access control

3. **FindOwnerParticipatedTongPlacePermissionListParamDto**
   - **Scope**: Cross-domain permission queries
   - **Purpose**: Find TongPlace participations for contractor owners
   - **Required Fields**: `contractorUUID`, `userUUID`
   - **Business Logic**: Links contractors to workplace permissions

4. **FindCountWithContractorDto**
   - **Scope**: Count-based queries
   - **Required Field**: `contractorUUID`
   - **Use Cases**: Statistics, dashboard metrics

5. **SetDateRangeWithKeywordDto**
   - **Scope**: Time-range analytics
   - **Fields**: `startDate` (ISO string), `dateRangeKeyword` (enum)
   - **Supported Ranges**: DAILY, WEEKLY, MONTHLY
   - **Use Cases**: Attendance analytics, reporting

#### Enums:
- **DateRangeKeywordEnum**: `DAILY | WEEKLY | MONTHLY`

### getContractorByKeywordQuery.dto.ts
**Purpose**: Advanced search with pagination and filtering

#### Key Classes:

1. **GetContractorQueryDto**
   - **Inheritance**: Extends `PageNation` base class
   - **Search Features**:
     - `keyword`: String search (0-1000 characters)
     - `allowState`: Permission state filtering
   - **Pagination**: Inherited from base PageNation class
   - **Documentation**: Auto-generated GFM table for permission states

#### Advanced Features:
- **Markdown Documentation**: Uses `generateGFMTable()` for enum documentation
- **Enum Utilities**: `getKenAndValueArrayFromEnum()` for type safety
- **Permission Integration**: Filters by `PERMISSION_STATE` enum

### update-contractor.dto.ts
**Purpose**: Contractor modification operations

#### Key Classes:

1. **UpdateContractorDto**
   - **Scope**: All updateable contractor fields
   - **Business Rule**: Business registration number is immutable (documented)
   - **Validation**: Same rules as creation but all fields optional
   - **Required Field**: `contractorUUID` for targeting
   - **File Handling**: Supports logo and business certificate updates

#### Business Logic:
- **Immutable Fields**: Business registration number cannot be changed
- **Optional Updates**: All fields can be selectively updated
- **File Management**: Supports image replacement operations
- **Validation Consistency**: Same rules as creation for data integrity

### upload-files-contractor.dto.ts
**Purpose**: File upload operations for contractor media

#### Key Classes:

1. **UploadLogoImageToContractorBodyDto**
   - **Scope**: Logo image upload
   - **File Type**: Binary file format specification
   - **Field**: `logoImg` (required for upload)

2. **UploadRequestBusinessRegisterNumberImageToContractorBodyDto**
   - **Scope**: Business registration certificate upload
   - **Field**: `requestBusinessRegisterNumberImg`
   - **Business Process**: Separate from approved certificate

3. **RemoveLogoImageToContractorBodyDto**
   - **Scope**: Logo removal operation
   - **Field**: `logoImgURL` for specific image targeting
   - **Use Case**: Image deletion workflow

4. **ModifyLogoImageToContractorParamDto**
   - **Scope**: Base class for logo operations
   - **Required Field**: `contractorUUID`
   - **Inheritance**: Extended by specific operation classes

5. **UploadLogoImageToContractorDto**
   - **Scope**: Complete logo upload request
   - **Fields**: `contractorUUID`, `logoImg` (S3/CloudFront URL)
   - **Integration**: AWS S3 + CloudFront CDN

6. **RemoveLogoImageToContractorDto**
   - **Scope**: Logo removal request
   - **Field**: `logoImg: null` (explicit null assignment)

7. **SetRequestBusinessRegisterNumberImageToContractorDto**
   - **Scope**: Business certificate image setting
   - **Purpose**: Handles pending business registration documents
   - **Integration**: Links to business verification workflow

## Implementation Patterns

### Validation Pattern Hierarchy
```typescript
// Base validation decorators
@IsString() @IsOptional() @IsUUID(4)

// Business validation
@IsBusinessRegistrationNumber() // Korean business ID
@IsLocaleMobile() // International phone locales
@IsTimeZone() @IsEnum(TIME_ZONE) // Timezone validation

// Numeric constraints
@Transform(transformWrapper(Number))
@IsNumber() @Min(-180) @Max(180) // Geographic bounds

// File handling
type: 'file', items: { type: 'string', format: 'binary' }
```

### DTO Composition Patterns
```typescript
// Nested validation
CreateContractorDto {
  body: CreateContractorBodyDto // @ValidateNested()
  ownerUUID: string
}

// Inheritance patterns
CreateContractorDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto

// Parameter + body separation
ModifyLogoImageToContractorParamDto → UploadLogoImageToContractorDto
```

## Integration Points

### With Domain Entities
- **Contractor Entity**: Primary entity mapping for MySQL storage
- **ContractorDocument Schema**: MongoDB document for extended data
- **User Entity**: Owner relationship through `ownerUUID`

### With Business Logic
- **Risk Assessment**: Integration with documents domain
- **Permission System**: Access control through permission DTOs
- **File Management**: AWS S3 integration for media storage
- **Geolocation**: 2dsphere indexing for location queries

### With External Systems
- **AWS S3**: File upload and storage
- **CloudFront CDN**: Image delivery optimization
- **Google Maps**: Coordinate validation and geocoding
- **Business Registries**: Korean business number validation

## Validation Specifications

### Custom Validators Used
1. **@IsBusinessRegistrationNumber()**
   - Purpose: Validates Korean business registration format
   - Pattern: 10-digit number with specific checksum rules
   - Location: `../../../utils/validators/is-business-registration-number.validator`

2. **@IsLocaleMobile()**
   - Purpose: Validates international phone locale codes
   - Supported: 170+ country/region codes
   - Location: `../../../utils/validators/localeValidator`

3. **@transformWrapper()**
   - Purpose: Safe type transformation with error handling
   - Usage: String to Number conversion for coordinates
   - Location: `../../../utils/transformWrapper`

### Field Constraints
```typescript
// String length constraints
name: 1 to NAME_LENGTH_CONSTANT characters
keyword: 0 to 1000 characters

// Numeric ranges
longitude: -180 to 180 (inclusive)
latitude: -90 to 90 (inclusive)

// Format validation
email: RFC 5322 email format
businessRegisterNumber: Korean 10-digit format
UUID: Version 4 UUID format
dateString: ISO 8601 date format
```

## File Upload Specifications

### Supported File Operations
1. **Logo Image Management**
   - Upload: Binary file → S3 → CloudFront URL
   - Update: Replace existing logo
   - Remove: Set to null, cleanup S3 object

2. **Business Registration Certificate**
   - Upload: Pending verification document
   - Approval: Moves to permanent businessRegisterNumberImg
   - Request: Separate field for pending documents

### File Storage Strategy
- **Storage**: AWS S3 buckets
- **CDN**: CloudFront for image delivery
- **Security**: Presigned URLs for temporary access
- **Cleanup**: Orphaned file removal on entity deletion

## Business Context

### Contractor Lifecycle
1. **Creation**: Owner creates contractor with basic info
2. **Verification**: Business registration document upload
3. **Profile Completion**: Logo, contact details, location data
4. **Operation**: Permission assignments, TongPlace participation
5. **Maintenance**: Updates, file management, status changes

### Permission Integration
- **Owner Assignment**: `ownerUUID` links to User entity
- **Access Control**: Permission DTOs support role-based access
- **Cross-Domain**: TongPlace participation queries
- **State Management**: `allowState` controls contractor status

### Internationalization Support
- **Locales**: 170+ mobile phone locales supported
- **Timezones**: IANA timezone database integration
- **Addresses**: International address format support
- **Business IDs**: Korean business registration, DUNS number support

## API Documentation Features

### Swagger Integration
- **Automatic Generation**: All DTOs generate OpenAPI specs
- **Rich Descriptions**: Korean business context descriptions
- **Enum Documentation**: GFM tables for complex enums
- **File Upload Specs**: Binary file format specifications
- **Validation Rules**: Constraint documentation in API docs

### Error Response Handling
- **Validation Errors**: class-validator integration
- **Business Logic Errors**: Custom validator messages
- **File Upload Errors**: Media-specific error handling
- **Cross-Reference Errors**: Foreign key constraint violations

## Performance Considerations

### Query Optimization
- **Selective Fields**: Optional field querying reduces data transfer
- **Indexed Searches**: UUID and business number optimized lookups
- **Pagination**: Built-in pagination for large result sets
- **Date Range Queries**: Optimized for analytics workloads

### File Handling Optimization
- **CDN Integration**: CloudFront for global image delivery
- **Lazy Loading**: File URLs generated on-demand
- **Size Constraints**: Implied through validation rules
- **Format Optimization**: Binary format specifications

## Security Considerations

### Input Validation
- **Injection Prevention**: Parameterized queries through validation
- **Size Limits**: String and numeric bounds prevent DoS
- **Format Validation**: Strict type checking and format rules
- **Business Logic**: Custom validators for business rules

### File Upload Security
- **Type Validation**: Binary format specifications
- **Size Limits**: Implied through API constraints
- **Storage Security**: S3 bucket access controls
- **URL Security**: Presigned URLs with expiration

### Data Privacy
- **Owner Isolation**: UUID-based owner assignment
- **Permission-Based Access**: Role-specific data exposure
- **Audit Trail**: Creation/update timestamp tracking
- **Soft Deletion**: DeletedAt field for data retention

## Dependencies

### Internal Dependencies
- `../entities/contractor.entity.ts` - Contractor entity definition
- `../schemas/contractor.schema.ts` - MongoDB schema
- `../../documents/dto/update-document.dto.ts` - Risk assessment base
- `../../users/constants/` - User-related constants
- `../../tong-places/enum/tong-place-time-zone.ts` - Timezone enums
- `../../../constants/VarcharConstants.ts` - Length constraints
- `../../../settings/QuotaManager.ts` - Permission state enums
- `../../../base/pageNation.ts` - Pagination base class

### External Dependencies
- `@nestjs/swagger` - API documentation
- `class-validator` - Validation decorators
- `class-transformer` - Data transformation
- `validator` - Additional validation utilities

### Utility Dependencies
- `../../../utils/validators/` - Custom validation logic
- `../../../utils/transformWrapper.ts` - Safe transformations
- `../../../utils/EnumUtil.ts` - Enum processing utilities
- `../../../utils/MarkDownUtils.ts` - Documentation generation

## Reconstruction Guidelines

### Adding New DTOs
1. **Follow Naming Convention**: `{Action}{Entity}Dto` pattern
2. **Validation Strategy**: Use appropriate class-validator decorators
3. **API Documentation**: Include comprehensive Swagger descriptions
4. **Business Logic**: Implement custom validators for domain rules
5. **Security Review**: Validate all input constraints and permissions

### Modifying Existing DTOs
1. **Backward Compatibility**: Avoid breaking existing API contracts
2. **Optional Fields**: Make new fields optional to maintain compatibility
3. **Validation Updates**: Enhance validation without breaking existing data
4. **Documentation**: Update Swagger descriptions for any changes
5. **Testing**: Ensure validation changes don't break existing flows

### Best Practices
- **Principle of Least Privilege**: Validate all inputs strictly
- **Business Context**: Include domain-specific validation rules
- **Performance**: Consider validation performance for high-frequency operations
- **Maintainability**: Use composition over inheritance where possible
- **Documentation**: Keep Swagger descriptions current and detailed

✅ **Created documentation**: ./docs/src/handler/contractors/dto/README.md