# Risk Categories DTO Documentation

## Component Overview
**Path**: `./src/handler/risk-categories/dto/`  
**Type**: Data Transfer Objects (DTO)  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Safety & Risk Management  

## Purpose and Functionality

The Risk Categories DTO module defines the data structures for creating default risk categories in the construction safety management system. This module is essential for generating standardized risk assessment templates for contractors and construction sites (TongPlace).

## Technical Architecture

### File Structure
```
dto/
└── create-risk-category.dto.ts (1 file)
```

### Core Components

#### 1. CreateDefaultRiskCategoryParamsBaseDto
**Base class** for all risk category creation DTOs.

```typescript
export class CreateDefaultRiskCategoryParamsBaseDto {
  @ApiProperty({
    description: `default 생성 파라미터.(false 이면 에러 처리됨)`,
    required: false,
    nullable: true,
  })
  @IsBoolean()
  default: boolean;
}
```

**Key Features:**
- **Boolean validation** using `@IsBoolean()` decorator
- **Swagger documentation** with Korean description
- **Error handling** - throws error if `default` is false
- **Nullable parameter** - allows optional usage

#### 2. CreateDefaultContractorRiskCategoryParamsDto
**Contractor-specific** risk category creation DTO.

```typescript
export class CreateDefaultContractorRiskCategoryParamsDto extends CreateDefaultRiskCategoryParamsBaseDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}
```

**Validation Features:**
- **UUID v4 validation** using `@IsUUID(4)`
- **String type validation** using `@IsString()`
- **Contractor relationship** via contractorUUID
- **Inheritance pattern** from base DTO

#### 3. CreateDefaultTongPlaceRiskCategoryParamsDto
**TongPlace-specific** risk category creation DTO.

```typescript
export class CreateDefaultTongPlaceRiskCategoryParamsDto extends CreateDefaultRiskCategoryParamsBaseDto {
  @ApiProperty({
    description: `현장 uuid(단독현장인 경우에만 보내며 개별 현장에 대해서 default risk category 생성됨)`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
```

**Business Logic:**
- **Site-specific risk categories** for individual construction sites
- **Conditional usage** - only for standalone sites (단독현장)
- **UUID validation** for TongPlace identification
- **Nullable parameter** for flexible usage

## Dependencies

### Internal Dependencies
- **Base entities** - `HongTongRiskMajorCategoryBaseEntity` (assumed from naming pattern)
- **Contractor module** - For contractor UUID validation
- **TongPlace module** - For site UUID validation

### External Dependencies
- **@nestjs/swagger** - API documentation (`@ApiProperty`)
- **class-validator** - Data validation (`@IsBoolean`, `@IsUUID`, `@IsString`)

## Business Logic and Rules

### 1. Default Parameter Logic
```typescript
default: boolean;
```
- **Error condition**: If `default` is `false`, the system processes it as an error
- **Purpose**: Ensures only valid default risk categories are created
- **Usage pattern**: Must be `true` for successful category creation

### 2. Entity Targeting
- **Contractor level**: Creates risk categories for specific contractors
- **TongPlace level**: Creates risk categories for specific construction sites
- **Inheritance pattern**: Both types inherit common validation from base class

### 3. UUID Validation Strategy
- **Version 4 UUIDs**: Ensures proper UUID format
- **String type checking**: Double validation for type safety
- **Nullable fields**: Allows flexible API usage

## Integration Points

### 1. Risk Category Entities
Integrates with the comprehensive risk category entity hierarchy:
- **ContractorRiskMajorCategory** - Contractor-level major risk categories
- **TongPlaceRiskMajorCategory** - Site-level major risk categories
- **Meta categories** - Template risk categories

### 2. API Endpoints
Used by risk category creation endpoints:
- **POST** `/api/v1/risk-categories/contractor/default` (assumed)
- **POST** `/api/v1/risk-categories/tong-place/default` (assumed)

### 3. Business Process Integration
- **Safety education workflow** - Risk categories feed into safety training
- **Document management** - Risk assessments reference these categories
- **Attendance tracking** - Risk categories may influence safety check processes

## Technical Specifications

### Validation Rules
| Field | Type | Validation | Required | Nullable |
|-------|------|------------|----------|----------|
| default | boolean | @IsBoolean() | false | true |
| contractorUUID | string | @IsUUID(4), @IsString() | false | true |
| tongPlaceUUID | string | @IsUUID(4), @IsString() | false | true |

### API Documentation
- **Swagger integration** - Full API documentation with Korean descriptions
- **Error descriptions** - Clear error handling documentation
- **Parameter descriptions** - Detailed field explanations

### Naming Conventions
- **DTO suffix** - All classes end with `Dto`
- **Descriptive naming** - Clear purpose identification
- **Korean comments** - Business context in Korean language
- **camelCase** - Standard TypeScript naming

## Reconstruction Guidelines

### 1. File Organization
```bash
# Create DTO directory
mkdir -p src/handler/risk-categories/dto

# Create main DTO file
touch src/handler/risk-categories/dto/create-risk-category.dto.ts
```

### 2. Implementation Steps
1. **Import dependencies** - NestJS Swagger, class-validator
2. **Define base class** - Common validation logic
3. **Extend for entities** - Contractor and TongPlace specific DTOs
4. **Add validation decorators** - Type safety and format validation
5. **Document with Swagger** - API documentation

### 3. Testing Considerations
- **Validation testing** - Test UUID format validation
- **Error handling** - Test default parameter error conditions
- **Inheritance testing** - Verify base class functionality
- **API integration** - Test with actual endpoints

### 4. Extension Points
- **Additional entity types** - New DTO classes for other entities
- **Enhanced validation** - Custom validators for business rules
- **Localization** - Multi-language API descriptions
- **Audit fields** - Created/updated timestamp DTOs

## Security Considerations

### 1. Input Validation
- **UUID format validation** - Prevents injection attacks
- **Type checking** - Ensures data type integrity
- **Boolean validation** - Prevents unexpected values

### 2. Authorization Context
- **Contractor access** - Only authorized users can create contractor categories
- **TongPlace access** - Site-specific permissions required
- **Default creation** - System-level operation with proper guards

## Performance Impact

### 1. Validation Overhead
- **Minimal impact** - Simple validation decorators
- **UUID parsing** - Standard library performance
- **Type checking** - Compile-time validation

### 2. Memory Usage
- **Lightweight DTOs** - Small object footprint
- **No complex operations** - Simple data transfer
- **Garbage collection** - Short-lived objects

## Related Documentation
- **Risk Categories Entities** - `./entities/README.md`
- **Risk Categories Migrations** - `./migrations/README.md`
- **Safety Education Module** - Integration documentation
- **Document Management** - Risk assessment integration
- **System Architecture** - Overall system design patterns

---

**Generated**: 2025-07-14  
**Version**: 1.0  
**Status**: ✅ P1 Core Business Functionality Documentation Complete