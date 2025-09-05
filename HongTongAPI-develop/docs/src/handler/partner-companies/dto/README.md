# Partner Companies DTO Documentation

## Overview
This folder contains Data Transfer Objects (DTOs) for the Partner Companies domain, which manages **협력업체** (partner companies) - external companies that collaborate with contractors and participate in construction sites (TongPlaces). These DTOs define the API contracts for creating, updating, finding, and managing partner company data.

## Module Context
- **Domain**: Partner Company Management (P1 Priority - Core Business Functionality)
- **Purpose**: API interface layer for partner company operations
- **Business Role**: Manages external collaborating companies in construction projects
- **Integration**: Works with TongPlaces, Contractors, Users, and Permission systems

## Technical Architecture

### DTO Structure Pattern
All DTOs follow the established NestJS validation pattern with:
- `@ApiProperty()` decorators for Swagger documentation
- Class-validator decorators for input validation
- Consistent naming conventions (kebab-case files, PascalCase classes)
- Separation of body DTOs and complete request DTOs

### File Organization
```
dto/
├── create-partner-company.dto.ts       # Creation operations
├── update-partner-company.dto.ts       # Update operations
├── find-partner-company.dto.ts         # Query operations
├── getPartnerCompanyByKeywordQuery.dto.ts  # Search operations
└── partner-companies-remove.dto.ts     # Deletion operations
```

## Core Implementation Details

### 1. Create Operations (`create-partner-company.dto.ts`)

#### CreatePartnerCompanyBodyDto
**Purpose**: Defines the data structure for creating a new partner company

**Key Features**:
- **Required Fields**: 
  - `name` (협력사 이름) - Company name with length validation
  - `businessRegisterNumber` - Business registration number (unique identifier)
  - `tongPlaceUUID` - Must be associated with a TongPlace
- **Optional Fields**: Location data (address, coordinates), contact info, file uploads
- **File Uploads**: Logo image and business registration certificate
- **Location Support**: Longitude/latitude with proper range validation (-180 to 180, -90 to 90)
- **Internationalization**: Timezone and locale support

**Validation Rules**:
```typescript
// Business validation
@IsBusinessRegistrationNumber()  // Custom validator
@IsLocaleMobile()               // Locale-aware phone validation
@IsTimeZone()                   // IANA timezone validation

// Geographic constraints
@Min(-180) @Max(180)           // Longitude
@Min(-90) @Max(90)             // Latitude
```

#### CreatePartnerCompanyDto
**Purpose**: Complete request wrapper with ownership validation
- Includes nested `CreatePartnerCompanyBodyDto`
- Requires `ownerUUID` for ownership assignment

#### CreatePartnerCompanyDocumentDto
**Purpose**: MongoDB document creation for partner company data
- Extends `ModifyRiskAssessmentMongoDBDocumentBaseDto` (dual database architecture)
- Includes coordinate data for geographic queries
- Supports risk assessment documentation integration

### 2. Update Operations (`update-partner-company.dto.ts`)

#### UpdatePartnerCompanyDto
**Purpose**: General partner company updates
- All fields optional except `partnerCompanyUUID`
- Maintains same validation rules as create operation
- **Note**: Cannot update `businessRegisterNumber` (business constraint)

#### UpdatePartnerCompanyNameDto & UpdatePartnerCompanyNameBodyDto
**Purpose**: Specialized name-only update operation
- Separate DTO for name changes only
- Requires owner authorization
- Maintains data integrity for critical business identifier

### 3. Query Operations (`find-partner-company.dto.ts`)

#### FindPartnerCompanyDto
**Purpose**: Basic partner company lookup
**Query Options**:
- `partnerCompanyUUID` - Direct UUID lookup
- `businessRegisterNumber` - Business registration lookup
- `name` - Name-based search

#### FindOnePartnerCompanyPermissionParamDto
**Purpose**: Permission-specific queries
- Links partner company with user permissions
- Used for authorization checks

#### FindOwnerParticipatedTongPlacePermissionListParamDto
**Purpose**: TongPlace participation queries
- Finds TongPlaces where partner company owner participates
- Critical for access control and navigation

### 4. Search Operations (`getPartnerCompanyByKeywordQuery.dto.ts`)

#### GetPartnerCompanyQueryDto
**Purpose**: Advanced search with pagination
**Features**:
- Extends `PageNation` base class for consistent pagination
- **Context Switching**: Either `contractorUUID` OR `tongPlaceUUID` (mutually exclusive)
- **Keyword Search**: Free-text search up to 1000 characters
- **Business Logic**: Prevents conflicting search contexts

**Usage Patterns**:
```typescript
// Search within contractor context
{ contractorUUID: "xxx", keyword: "search term" }

// Search within TongPlace context  
{ tongPlaceUUID: "yyy", keyword: "search term" }

// Invalid - both contexts
{ contractorUUID: "xxx", tongPlaceUUID: "yyy" } // Not allowed
```

### 5. Removal Operations (`partner-companies-remove.dto.ts`)

#### PartnerCompaniesRemoveDto
**Purpose**: Soft deletion with ownership validation
- Requires both `partnerCompanyUUID` and `ownerUUID`
- Implements soft delete pattern (sets `deletedAt`)
- Maintains data integrity through ownership verification

## Business Logic Integration

### Dual Database Architecture
Partner companies utilize both MySQL and MongoDB:
- **MySQL**: Core entity data, relationships, transactions
- **MongoDB**: Document storage, risk assessments, geographic data

### Geographic Features
- **Coordinate Storage**: Decimal precision (11,8) for longitude, (10,8) for latitude
- **MongoDB GeoSpatial**: 2dsphere indexing for location-based queries
- **Address Management**: Structured address with detail fields

### File Management
- **Logo Images**: Company branding assets
- **Business Documents**: Registration certificates for compliance
- **AWS S3 Integration**: Secure file storage with CloudFront distribution

### Permission Integration
Partner companies integrate with the comprehensive permission system:
- **Owner Assignment**: Each partner company has a designated owner
- **Role-Based Access**: OWNER, CO_OWNER, MANAGER roles
- **TongPlace Participation**: Must be associated with at least one TongPlace
- **Team Management**: Support for partner company teams

## Dependencies

### Internal Dependencies
```typescript
// Core validation utilities
import { IsBusinessRegistrationNumber } from '../../../utils/validators/is-business-registration-number.validator';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import { transformWrapper } from '../../../utils/transformWrapper';

// Domain integrations
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from '../../documents/dto/update-document.dto';
import { PageNation } from '../../../base/pageNation';
```

### External Dependencies
```typescript
// NestJS ecosystem
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Transform } from 'class-transformer';

// Third-party validation
import ValidatorJS from 'validator';
```

## Integration Points

### 1. With TongPlaces Domain
- **Required Association**: Every partner company must be linked to a TongPlace
- **Geographic Coordination**: Shares location-based features
- **Timezone Management**: Inherits timezone settings from TongPlace

### 2. With Users Domain
- **Ownership Model**: Partner companies are owned by Users
- **Permission Management**: User permissions determine access levels
- **Authentication Flow**: Owner validation in all modification operations

### 3. With Documents Domain
- **Risk Assessment Integration**: Partner companies can have risk assessment documents
- **File Storage**: Document and image attachments
- **MongoDB Schema Sharing**: Consistent document structure

### 4. With Contractors Domain
- **Optional Association**: Partner companies can be linked to contractors
- **Hierarchical Relationships**: Support for contractor-partner company structures
- **Team Coordination**: Shared team management patterns

## API Usage Patterns

### Creation Flow
```typescript
// 1. Create partner company with basic info
POST /partner-companies
Body: CreatePartnerCompanyBodyDto
Headers: Authorization (owner verification)

// 2. Upload files (if needed)
POST /partner-companies/{uuid}/files
Files: logoImg, businessRegisterNumberImg

// 3. Create MongoDB document
Internal: CreatePartnerCompanyDocumentDto
```

### Query Patterns
```typescript
// Direct lookup
GET /partner-companies?partnerCompanyUUID={uuid}

// Business registration lookup
GET /partner-companies?businessRegisterNumber={number}

// Search with pagination
GET /partner-companies/search?keyword={term}&page=1&limit=10
```

### Update Flow
```typescript
// General update
PUT /partner-companies/{uuid}
Body: UpdatePartnerCompanyDto

// Name-only update (special case)
PUT /partner-companies/{uuid}/name
Body: UpdatePartnerCompanyNameBodyDto
```

## Technical Specifications

### Validation Standards
- **UUID v4**: All entity references use UUID version 4
- **Business Registration**: Custom validator ensures Korean business number format
- **Geographic Bounds**: Standard WGS84 coordinate system
- **Phone Numbers**: Locale-aware validation with international support
- **Email**: Standard RFC-compliant email validation
- **File Types**: Binary file support with type validation

### Performance Considerations
- **Pagination**: Built-in pagination support for large datasets
- **Index Strategy**: Business registration numbers indexed for fast lookup
- **Geographic Queries**: Optimized with MongoDB 2dsphere indexing
- **Caching Strategy**: UUID-based caching for frequently accessed data

### Error Handling
- **Validation Errors**: Comprehensive field-level validation with clear error messages
- **Business Rule Violations**: Custom validators for business logic
- **Duplicate Prevention**: Unique constraints on business registration numbers
- **Authorization Failures**: Owner verification at DTO level

## Reconstruction Guidelines

### Adding New DTOs
1. **Follow Naming Convention**: `{action}-partner-company.dto.ts`
2. **Use Standard Decorators**: Consistent with existing validation patterns
3. **Include Swagger Documentation**: Complete `@ApiProperty` definitions
4. **Validate Business Rules**: Add custom validators for domain-specific logic
5. **Consider Dual Database**: Plan for both MySQL and MongoDB if needed

### Modifying Existing DTOs
1. **Maintain Backward Compatibility**: Avoid breaking API changes
2. **Update Documentation**: Keep `@ApiProperty` descriptions current
3. **Test Validation Rules**: Ensure new validations don't break existing flows
4. **Consider Integration Impact**: Check dependent domains for side effects

### Best Practices
1. **Separation of Concerns**: Keep DTOs focused on data transfer only
2. **Validation at Boundary**: Validate all inputs at DTO level
3. **Type Safety**: Use TypeScript features for compile-time safety
4. **Documentation**: Maintain clear, business-focused descriptions
5. **Consistent Structure**: Follow established patterns across all DTOs

---

**Last Updated**: Based on codebase analysis as of current review
**Priority**: P1 (Core Business Functionality)
**Domain**: Partner Company Management
**Dependencies**: TongPlaces, Users, Documents, Contractors