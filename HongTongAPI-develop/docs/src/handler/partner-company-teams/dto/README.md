# Partner Company Teams DTO Documentation

## 📋 Component Overview

**Path**: `./src/handler/partner-company-teams/dto`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Partner Company Management  

## 🎯 Purpose

The Partner Company Teams DTO folder contains Data Transfer Objects that define the structure and validation rules for managing relationships between partner companies and teams within the 현장통 (HongTong) construction site management system.

## 📁 Component Structure

```
dto/
└── create-partner-company-team.dto.ts    # PartnerCompany-Team relationship DTOs
```

**File Count**: 1 file  
**Primary DTO Classes**: 2 main DTOs  

## 🔧 Technical Architecture

### Core DTOs

#### 1. CreatePartnerCompanyTeamBodyDto
**File**: `create-partner-company-team.dto.ts:6-36`

```typescript
export class CreatePartnerCompanyTeamBodyDto extends CreateTeamBodyDto {
  @ApiProperty({
    description: `partnerCompanyUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}
```

**Purpose**: Extends team creation DTO to include partner company association  
**Inheritance**: Extends `CreateTeamBodyDto` from teams module  
**Key Features**:
- Inherits all team creation properties (name, address, contact info, etc.)
- Adds required `partnerCompanyUUID` field for partner company association
- Constructor supports comprehensive initialization parameters

#### 2. CreatePartnerCompanyTeamDto
**File**: `create-partner-company-team.dto.ts:38-55`

```typescript
export class CreatePartnerCompanyTeamDto {
  @IsUUID(4)
  @IsString()
  teamUUID: string;
  
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}
```

**Purpose**: Simple association DTO for linking existing teams to partner companies  
**Key Features**:
- Links pre-existing team to partner company
- Both fields are required UUID v4 format
- Minimal structure for relationship creation

## 🔗 Dependencies

### Internal Dependencies

1. **Teams Module Integration**
   ```typescript
   import { CreateTeamBodyDto } from '../../teams/dto/create-team.dto';
   ```
   - Inherits team creation functionality
   - Maintains consistency with team management patterns

2. **TongPlace Enums**
   ```typescript
   import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
   ```
   - Supports timezone configuration for teams

### External Dependencies

1. **NestJS Swagger**
   ```typescript
   import { ApiProperty } from '@nestjs/swagger';
   ```
   - API documentation decorators
   - OpenAPI specification support

2. **Class Validator**
   ```typescript
   import { IsUUID, IsString } from 'class-validator';
   ```
   - Input validation decorators
   - UUID v4 format validation

## 💼 Business Logic

### Team Creation Pattern

The DTOs support two distinct team creation patterns within partner companies:

1. **Full Team Creation**: `CreatePartnerCompanyTeamBodyDto`
   - Creates new team with complete details
   - Associates with partner company during creation
   - Supports comprehensive team metadata (address, contacts, business info)

2. **Relationship Creation**: `CreatePartnerCompanyTeamDto`
   - Links existing team to partner company
   - Minimal data requirements
   - Used for organizational restructuring

### Validation Rules

- **UUID Validation**: Both team and partner company identifiers must be valid UUID v4
- **Required Fields**: All relationship fields are mandatory
- **String Validation**: Additional string validation on UUID fields

## 🏗️ Integration Points

### With Teams Module
- Extends `CreateTeamBodyDto` for consistent team creation patterns
- Reuses team validation and structure definitions

### With Partner Companies Module
- Provides DTOs for partner company team management
- Enables hierarchical team organization within partner companies

### With TongPlace Module
- Supports timezone configuration through `TIME_ZONE` enum
- Maintains consistency with workplace management

## 📊 Technical Specifications

### API Documentation Support
- All DTOs include comprehensive `@ApiProperty` decorators
- Provides clear descriptions for API consumers
- Specifies required/optional fields and nullability

### Validation Strategy
- **UUID Validation**: Ensures proper entity relationships
- **Type Safety**: TypeScript strict typing for all properties
- **Runtime Validation**: Class-validator decorators for request validation

### Constructor Pattern
```typescript
constructor(params?: {
  // All team properties
  partnerCompanyUUID: string;
}) {
  super(params);
  if (params) {
    this.partnerCompanyUUID = params.partnerCompanyUUID;
  }
}
```

**Features**:
- Optional parameter object for flexible initialization
- Proper inheritance chain with super() call
- Conditional property assignment

## 🔄 Reconstruction Guidelines

### Creating New DTOs

1. **Follow Naming Convention**
   ```typescript
   // Pattern: {Action}{Entity}{Purpose}Dto
   export class CreatePartnerCompanyTeamDto { }
   export class UpdatePartnerCompanyTeamDto { }
   ```

2. **Apply Standard Validations**
   ```typescript
   @IsUUID(4)
   @IsString()
   entityUUID: string;
   ```

3. **Include API Documentation**
   ```typescript
   @ApiProperty({
     description: 'Clear description',
     required: true,
     nullable: false,
   })
   ```

### Extension Pattern

When extending from base DTOs:
```typescript
export class NewDto extends BaseDto {
  constructor(params?: NewDtoParams) {
    super(params);
    // Additional initialization
  }
  
  // Additional properties
}
```

### Validation Best Practices

- Always validate UUIDs with `@IsUUID(4)`
- Use `@IsString()` for additional type safety
- Mark required fields appropriately in `@ApiProperty`
- Provide meaningful validation error messages

## 📈 Business Impact

### Partner Company Organization
- Enables hierarchical team structure within partner companies
- Supports complex organizational charts
- Facilitates team-based permission management

### Team Management Efficiency
- Standardized team creation process
- Consistent validation across partner company teams
- Streamlined relationship management

### API Consistency
- Maintains uniform patterns across team-related operations
- Provides clear contract definitions for API consumers
- Ensures type safety throughout the application

---

**Note**: This DTO folder is part of the core business functionality (P1 priority) and should be maintained with careful attention to business requirements and API contract stability.