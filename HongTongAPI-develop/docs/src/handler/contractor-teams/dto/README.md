# Contractor Teams DTO Documentation

## Component Overview

**Path**: `./src/handler/contractor-teams/dto`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Contractor Team Management  

The contractor-teams DTO module provides Data Transfer Object definitions for contractor team creation operations, including both direct team association and comprehensive team creation workflows. This module ensures type safety and validation for all contractor team management API interactions.

## Purpose and Functionality

This DTO module serves as the API contract layer for contractor team operations, defining structured data formats for:

1. **Team Creation with Contractor Association**: Creating new teams directly associated with contractors
2. **Team-Contractor Relationship Establishment**: Linking existing teams with contractors
3. **Data Validation**: Ensuring all incoming data meets business requirements
4. **API Documentation**: Providing Swagger/OpenAPI specifications for client integration

## Technical Architecture

### Module Structure
```
dto/
└── create-contractor-team.dto.ts    # Team creation and association DTOs
```

### Dependencies

#### Internal Dependencies
- `../../teams/dto/create-team.dto` - Base team creation DTO (CreateTeamBodyDto)
- `../../tong-places/enum/tong-place-time-zone` - Timezone enumeration (TIME_ZONE)

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators (ApiProperty)
- `class-validator` - Validation decorators (IsUUID, IsString)

## Core Implementation Details

### create-contractor-team.dto.ts

**Purpose**: Defines DTOs for contractor team creation and association operations.

#### CreateContractorTeamBodyDto

**Inheritance**: Extends `CreateTeamBodyDto` from teams module  
**Purpose**: Comprehensive team creation with contractor association

**Key Features**:
- **Team Data**: Inherits all team creation fields (name, address, contact info, etc.)
- **Contractor Association**: Adds contractor UUID for immediate association
- **Constructor Pattern**: Supports object initialization with optional parameters
- **Validation**: UUID validation for contractor association
- **API Documentation**: Complete Swagger documentation

**Fields**:
```typescript
contractorUUID: string  // Required contractor UUID for association
```

**Inherited Fields** (from CreateTeamBodyDto):
- `name: string` - Team name
- `address?: string` - Team address
- `addressDetail?: string` - Detailed address
- `longitude?: number` - Geographic longitude
- `latitude?: number` - Geographic latitude
- `email?: string` - Team contact email
- `tel?: string` - Team telephone
- `phone?: string` - Team mobile phone
- `businessRegisterNumber?: string` - Business registration
- `dunsNumber?: string` - DUNS identifier
- `timeZoneLocale?: TIME_ZONE` - Timezone setting
- `logoImg?: string` - Team logo image URL
- `businessRegisterNumberImg?: string` - Business registration document

#### CreateContractorTeamDto

**Purpose**: Simple team-contractor association for existing entities

**Key Features**:
- **Minimal Data**: Only essential UUIDs for relationship creation
- **Validation**: Strict UUID v4 validation
- **API Documentation**: Clear field descriptions
- **Type Safety**: Strong typing for both identifiers

**Fields**:
```typescript
teamUUID: string       // Required existing team UUID
contractorUUID: string // Required existing contractor UUID
```

## Business Logic and Rules

### Team Creation Workflow
1. **Comprehensive Creation**: `CreateContractorTeamBodyDto` supports full team creation with immediate contractor association
2. **Validation**: All UUIDs must be valid v4 format
3. **Inheritance**: Leverages established team creation patterns for consistency
4. **Optional Fields**: Most team details are optional except name and contractor association

### Association Workflow
1. **Simple Association**: `CreateContractorTeamDto` creates relationships between existing entities
2. **Entity Validation**: Both team and contractor must exist before association
3. **Unique Constraints**: System should prevent duplicate associations

### Data Validation Rules
- **UUID Format**: All UUIDs must conform to v4 specification
- **Required Fields**: contractorUUID is mandatory in both DTOs
- **String Validation**: All string fields validated for proper format
- **Inheritance Validation**: Team creation fields follow teams module validation rules

## Integration Points

### With Other Components

#### Teams Module Integration
- **DTO Inheritance**: Extends `CreateTeamBodyDto` for consistency
- **Enum Usage**: Utilizes `TIME_ZONE` enum from tong-places module
- **Pattern Consistency**: Follows established team creation patterns

#### Validation Framework
- **Class Validator**: Uses standard validation decorators
- **UUID Validation**: Strict v4 UUID format enforcement
- **String Validation**: Basic string type checking
- **API Documentation**: Swagger integration for client generation

#### Service Layer Integration
- **Type Safety**: Provides compile-time type checking for service methods
- **Data Structure**: Ensures consistent data format in service layer
- **Validation Pipeline**: Integrates with NestJS validation pipeline

### API Integration
- **Swagger Documentation**: Complete API specification generation
- **Client Generation**: Enables automatic client code generation
- **Field Documentation**: Detailed descriptions for each field
- **Required/Optional**: Clear specification of mandatory fields

## Technical Specifications

### Validation Strategy
- **UUID Validation**: `@IsUUID(4)` ensures proper UUID v4 format
- **String Validation**: `@IsString()` for type safety
- **Required Fields**: All contractor associations are mandatory
- **Optional Fields**: Inherited team fields maintain optional status

### API Documentation
- **Swagger Integration**: `@ApiProperty()` decorators on all fields
- **Field Descriptions**: Korean language descriptions for clarity
- **Required Indicators**: Proper required/nullable specifications
- **Type Information**: Complete type information for client generation

### Constructor Patterns
```typescript
// Flexible object initialization
constructor(params?: { 
  // All team creation fields plus contractor association
  contractorUUID: string;
})
```

## Usage Examples

### Comprehensive Team Creation
```typescript
const createTeamDto = new CreateContractorTeamBodyDto({
  name: "건설팀 A",
  contractorUUID: "123e4567-e89b-12d3-a456-426614174000",
  address: "서울시 강남구",
  email: "team-a@contractor.com",
  phone: "010-1234-5678"
});
```

### Simple Team Association
```typescript
const associateDto = new CreateContractorTeamDto();
associateDto.teamUUID = "existing-team-uuid";
associateDto.contractorUUID = "existing-contractor-uuid";
```

### API Controller Usage
```typescript
@Post('/teams')
async createContractorTeam(@Body() createTeamDto: CreateContractorTeamBodyDto) {
  return await this.contractorTeamsService.createTeamWithContractor(createTeamDto);
}

@Post('/associations')
async associateTeam(@Body() associateDto: CreateContractorTeamDto) {
  return await this.contractorTeamsService.createContractorTeam(associateDto);
}
```

## Reconstruction Guidelines

### Adding New DTOs
1. **Naming Convention**: Follow pattern `{Action}ContractorTeam{Type}Dto`
2. **Validation**: Include appropriate class-validator decorators
3. **Documentation**: Add comprehensive ApiProperty decorators
4. **Type Safety**: Use strict TypeScript typing

### Modifying Existing DTOs
1. **Backward Compatibility**: Ensure API contract compatibility
2. **Validation Updates**: Update validation rules as needed
3. **Documentation Updates**: Keep Swagger documentation current
4. **Testing**: Update integration tests for modified DTOs

### Extension Patterns
1. **Inheritance**: Use inheritance for related DTOs (as shown with CreateTeamBodyDto)
2. **Composition**: Include related DTOs as properties when appropriate
3. **Validation Consistency**: Maintain consistent validation patterns
4. **Documentation Standards**: Follow established documentation patterns

## Domain Context

Within the contractor team management domain, these DTOs facilitate:

1. **Team Creation**: Comprehensive team setup with contractor association
2. **Relationship Management**: Simple team-contractor association operations
3. **Data Integrity**: Strong validation ensuring data quality
4. **API Consistency**: Standardized data formats across team operations

### Business Impact
- **Operational Efficiency**: Streamlined team creation and association processes
- **Data Quality**: Robust validation preventing invalid data entry
- **Integration Support**: Clear API contracts for frontend and third-party integration
- **Maintainability**: Consistent patterns reducing development complexity

## Dependencies Integration

### Teams Domain Integration
- Inherits and extends teams module DTOs for consistency
- Maintains compatibility with existing team creation workflows
- Leverages established validation and documentation patterns

### TongPlace Integration
- Utilizes timezone enumerations for geographic team management
- Supports location-based team configuration
- Maintains consistency with broader workplace management

### Validation Framework Integration
- Integrates with NestJS validation pipeline
- Provides type-safe data transformation
- Supports automated API documentation generation

This DTO module exemplifies the system's commitment to type safety, validation consistency, and API contract clarity while supporting both simple and complex contractor team management operations.