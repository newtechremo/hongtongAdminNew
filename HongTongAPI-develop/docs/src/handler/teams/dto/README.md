# Teams DTO Module

## Overview

The `teams/dto` module defines Data Transfer Objects for team management operations in the HongTong construction management system. This P2 priority supporting module provides comprehensive input validation, API documentation, and type safety for all team-related API endpoints.

## Purpose

This module handles:
- **API Input Validation**: Comprehensive validation for team creation and updates
- **Type Safety**: TypeScript interfaces for API requests and responses
- **Documentation**: Swagger/OpenAPI documentation for all team endpoints
- **Business Rule Enforcement**: Validation constraints aligned with business requirements

## Technical Architecture

### Module Structure
```
teams/dto/
├── create-team.dto.ts           # Team creation DTOs
├── find-team.dto.ts             # Team query/search DTOs
├── getTeamByKeywordQuery.dto.ts # Keyword-based team search DTOs
└── update-team.dto.ts           # Team update DTOs
```

### DTO Categories

#### 1. Creation DTOs (`create-team.dto.ts`)
- `CreateTeamBodyDto`: Core team information for creation
- `CreateTeamDto`: Complete creation request with owner information

#### 2. Query DTOs (`find-team.dto.ts`)
- `FindTeamDto`: Basic team lookup by various identifiers

#### 3. Search DTOs (`getTeamByKeywordQuery.dto.ts`)
- `GetContractorTeamQueryDto`: Search teams within contractor context
- `GetPartnerCompanyTeamQueryDto`: Search teams within partner company context
- `GetTongPlaceTeamQueryDto`: Search teams within TongPlace context

#### 4. Update DTOs (`update-team.dto.ts`)
- `UpdateTeamInfoBodyDto`: Base team information updates
- Context-specific update DTOs for different organizational levels

## Core Implementation Details

### Team Creation DTOs

#### CreateTeamBodyDto
Comprehensive team creation with full business information:

```typescript
export class CreateTeamBodyDto {
  // Required Fields
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  
  // Configuration Flags
  @IsOptional()
  @IsBoolean()
  default?: boolean;
  
  @IsOptional()
  @IsBoolean()
  isTemplate?: boolean;
  
  // Geographic Information
  @IsOptional()
  @IsString()
  address?: string;
  
  @IsOptional()
  @IsString()
  addressDetail?: string;
  
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
  
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;
  
  // Contact Information
  @IsOptional()
  @IsEmail()
  @IsString()
  email?: string;
  
  @IsOptional()
  @IsString()
  tel?: string;
  
  @IsOptional()
  @IsString()
  phone?: string;
  
  @IsOptional()
  @IsLocaleMobile()
  locale?: ValidatorJS.MobilePhoneLocale;
  
  // Business Identifiers
  @IsOptional()
  @IsBusinessRegistrationNumber()
  @IsString()
  businessRegisterNumber?: string;
  
  @IsOptional()
  @IsString()
  dunsNumber?: string;
  
  // System Configuration
  @IsOptional()
  @IsTimeZone()
  @IsString()
  @IsEnum(TIME_ZONE)
  timeZoneLocale: TIME_ZONE;
  
  // Media Assets
  @IsOptional()
  @IsString()
  logoImg?: string;
  
  @IsOptional()
  @IsString()
  businessRegisterNumberImg?: string;
}
```

#### CreateTeamDto
Top-level creation request with ownership information:

```typescript
export class CreateTeamDto {
  @ValidateNested()
  body: CreateTeamBodyDto;
  
  @IsUUID(4)
  @IsString()
  ownerUUID: string;
}
```

### Query and Search DTOs

#### FindTeamDto
Simple team lookup by key identifiers:

```typescript
export class FindTeamDto {
  @IsOptional()
  @IsUUID(4)
  @IsString()
  teamUUID?: string;
  
  @IsOptional()
  @IsString()
  businessRegisterNumber?: string;
  
  @IsOptional()
  @IsString()
  name?: string;
}
```

#### Context-Specific Search DTOs
Specialized search DTOs for different organizational contexts:

```typescript
// Contractor Team Search
export class GetContractorTeamQueryDto extends PageNation {
  @IsString()
  @IsUUID(4)
  contractorUUID: string;
  
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
}

// Partner Company Team Search
export class GetPartnerCompanyTeamQueryDto extends PageNation {
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID: string;
  
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
}

// TongPlace Team Search
export class GetTongPlaceTeamQueryDto extends PageNation {
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
  
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
}
```

### Update DTOs

#### Base Update DTO
```typescript
export class UpdateTeamInfoBodyDto {
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  
  @IsUUID(4)
  @IsString()
  teamUUID: string;
}
```

#### Context-Specific Update DTOs
```typescript
export class UpdateContractorTeamInfoBodyDto extends UpdateTeamInfoBodyDto {
  @IsUUID(4)
  contractorUUID: string;
}

export class UpdatePartnerCompanyTeamInfoBodyDto extends UpdateTeamInfoBodyDto {
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class UpdateTongPlaceTeamInfoBodyDto extends UpdateTeamInfoBodyDto {
  @IsUUID(4)
  tongPlaceUUID: string;
}
```

## Validation Strategy

### Core Validation Patterns

#### Geographic Coordinates
```typescript
// Longitude: -180 to 180 degrees
@Min(-180)
@Max(180)
longitude?: number;

// Latitude: -90 to 90 degrees  
@Min(-90)
@Max(90)
latitude?: number;
```

#### Business Identifiers
```typescript
// Custom business registration number validation
@IsBusinessRegistrationNumber()
businessRegisterNumber?: string;

// Standard string validation for D-U-N-S number
@IsString()
dunsNumber?: string;
```

#### Contact Information
```typescript
// Email with built-in validation
@IsEmail()
email?: string;

// Mobile phone locale validation
@IsLocaleMobile()
locale?: ValidatorJS.MobilePhoneLocale;

// Time zone validation
@IsTimeZone()
@IsEnum(TIME_ZONE)
timeZoneLocale: TIME_ZONE;
```

#### String Length Constraints
```typescript
// Team name with business-appropriate length
@MinLength(1)
@MaxLength(NAME_LENGTH_CONSTANT)
name: string;

// Keyword search with reasonable limits
@Length(0, 1000)
keyword?: string;
```

### Transform Operations
```typescript
// Safe number transformation for coordinates
@Transform(transformWrapper(Number), { toClassOnly: true })
@IsNumber()
longitude?: number;
```

## API Documentation Features

### Swagger Integration
All DTOs include comprehensive Swagger documentation:

#### Required vs Optional Fields
```typescript
@ApiProperty({
  description: `팀 이름`,
  required: true,
  nullable: false,
})
name: string;

@ApiProperty({
  description: `팀 주소`,
  required: false,
  nullable: true,
})
address?: string;
```

#### File Upload Support
```typescript
@ApiProperty({
  description: `팀 로고 이미지`,
  required: false,
  nullable: false,
  type: 'file',
  items: {
    type: 'string',
    format: 'binary',
  },
})
logoImg?: string;
```

#### Enum Documentation
```typescript
@ApiProperty({
  description: "핸드폰 지역코드. one of ['ko-KR', 'en-US', ...]",
  required: false,
  nullable: true,
})
locale?: ValidatorJS.MobilePhoneLocale;
```

## Business Logic Integration

### Team Configuration
- **Default Teams**: Support for marking teams as default for organizations
- **Template Teams**: Template functionality for rapid team creation
- **Ownership**: Clear ownership tracking with UUID validation

### Geographic Features
- **Address Management**: Full address with detail support
- **Coordinate Validation**: Precise GPS coordinate constraints
- **Time Zone Support**: International time zone management

### Business Compliance
- **Registration Numbers**: Korean business registration validation
- **D-U-N-S Integration**: International business identifier support
- **Contact Validation**: Phone and email validation with locale support

### Search Optimization
- **Keyword Search**: Flexible text-based team discovery
- **Context Filtering**: Organization-specific team filtering
- **Pagination**: Built-in pagination support for large datasets

## Error Prevention

### Type Safety
```typescript
// Constructor provides type-safe object creation
constructor(params?: {
  name: string;
  default?: boolean;
  // ... other fields
}) {
  if (params) {
    this.name = params.name;
    this.default = params.default;
    // ... assign other fields
  }
}
```

### Validation Chaining
```typescript
// Multiple validators ensure data integrity
@IsOptional()
@IsBusinessRegistrationNumber()
@IsString()
businessRegisterNumber?: string;
```

### Boundary Validation
```typescript
// Explicit coordinate boundaries prevent invalid data
@Min(-180)
@Max(180)
longitude?: number;
```

## Integration Points

### With Team Entity
DTOs map directly to Team entity structure:
- All DTO fields correspond to entity properties
- Validation constraints match database constraints
- Optional fields align with nullable entity columns

### With Related Modules
- **Users Module**: Owner UUID validation and relationship
- **TongPlaces Module**: Time zone enum integration
- **Base Module**: Pagination and common patterns
- **Validation Utils**: Custom validator integration

### With API Layer
- **Controllers**: DTOs provide request/response typing
- **Services**: DTOs ensure validated input parameters
- **Documentation**: Automatic Swagger generation

## Performance Considerations

### Validation Efficiency
- **Selective Validation**: Optional fields skip validation when not provided
- **Early Termination**: Validation fails fast on first constraint violation
- **Transform Optimization**: Minimal transformation operations

### Memory Management
- **Optional Constructors**: Efficient object creation patterns
- **Inheritance Patterns**: Shared validation logic through inheritance
- **Minimal Dependencies**: Focused imports reduce bundle size

### Network Efficiency
- **Precise Types**: Only necessary fields are transmitted
- **Pagination Support**: Large datasets handled efficiently
- **File Upload**: Proper binary file handling

## Security Considerations

### Input Sanitization
- **String Validation**: Prevents injection attacks
- **Length Limits**: Prevents buffer overflow attempts
- **Type Validation**: Ensures expected data types

### Business Logic Security
- **UUID Validation**: Ensures valid resource references
- **Ownership Validation**: Clear ownership requirements
- **Context Isolation**: Organization-specific search constraints

### Data Validation
- **Email Validation**: Prevents malformed email addresses
- **Phone Validation**: Locale-aware phone number validation
- **Business ID Validation**: Custom business registration validation

## Reconstruction Guidelines

### Adding New DTOs
1. **Define Purpose**: Clear use case and endpoint mapping
2. **Extend Patterns**: Use established inheritance patterns
3. **Add Validation**: Comprehensive constraint definition
4. **Document API**: Complete Swagger documentation
5. **Test Coverage**: Validation and transformation tests

### Validation Best Practices
1. **Chain Validators**: Use multiple validators for comprehensive validation
2. **Custom Validators**: Create domain-specific validators when needed
3. **Transform Safely**: Use transform wrappers for type conversion
4. **Error Messages**: Provide clear validation error messages

### API Documentation
1. **Complete Descriptions**: Detailed field descriptions
2. **Examples**: Provide example values where helpful
3. **Constraints**: Document validation constraints
4. **Optional Clarity**: Clear required vs optional field marking

### Inheritance Patterns
1. **Base Classes**: Extract common patterns to base DTOs
2. **Context Extensions**: Extend base DTOs for specific contexts
3. **Shared Validation**: Reuse validation logic across related DTOs
4. **Type Safety**: Maintain strict typing throughout inheritance

This DTOs module provides comprehensive input validation and API documentation for team management operations, ensuring data integrity, type safety, and clear API contracts across all team-related endpoints.