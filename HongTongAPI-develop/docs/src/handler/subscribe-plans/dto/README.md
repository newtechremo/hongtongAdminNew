# Subscribe Plans DTO Documentation

## Overview

The `subscribe-plans/dto` folder contains Data Transfer Objects (DTOs) for the subscription plan management system. These DTOs define the structure and validation rules for API requests and data transfer operations within the subscribe plans domain.

## Component Analysis

### Priority Level: P2 (Supporting Module)
This is a supporting module within the payment system domain, providing standardized API interfaces for subscription plan operations.

## Technical Architecture

### File Structure
```
dto/
├── create-subscribe-plan.dto.ts         # DTO for subscription plan creation
├── find-subscribe-plan.dto.ts           # DTO for subscription plan queries
└── update-subscribe-plan.dto.ts         # DTO for subscription plan updates
```

### Core Implementation

#### Create Subscribe Plan DTO
**File**: `create-subscribe-plan.dto.ts`

```typescript
import { SubscribePlan } from '../entities/subscribe-plan.entity';

export class CreateSubscribePlanDto extends SubscribePlan {}
```

**Architecture Pattern**: Direct entity inheritance
- **Approach**: Inherits all fields from the SubscribePlan entity
- **Validation**: Leverages entity-level validation decorators
- **Type Safety**: Ensures structural consistency with database model

**Design Considerations**:
- Simplified approach for rapid development
- Inherits all entity fields including metadata
- May expose internal fields not suitable for API input

#### Find Subscribe Plan Query DTO
**File**: `find-subscribe-plan.dto.ts`

```typescript
export class FindSubscribePlanQueryDto extends PageNation {
  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
}
```

**Features**:
- **Pagination Support**: Extends base PageNation class
- **Search Functionality**: Keyword-based search capability
- **Korean Documentation**: Uses Korean language in API documentation
- **Validation Rules**: String length validation (0-1000 characters)

#### Update Subscribe Plan DTO
**File**: `update-subscribe-plan.dto.ts`

```typescript
export class UpdateSubscribePlanDto extends PartialType(CreateSubscribePlanDto) {}
```

**Architecture Pattern**: Partial type pattern
- **Inheritance Chain**: CreateSubscribePlanDto → SubscribePlan entity
- **Flexibility**: All fields optional for partial updates
- **Consistency**: Maintains type compatibility with creation DTO

## Dependencies

### Internal Dependencies
- `../entities/subscribe-plan.entity` - SubscribePlan entity definition
- `../../../base/pageNation` - Base pagination class

### External Dependencies
- **@nestjs/swagger**: API documentation decorators
- **class-validator**: Validation decorators
- **TypeScript**: Type system and decorators

## Business Logic

### Data Transfer Patterns

1. **Creation Pattern**
   - Direct entity inheritance
   - Full field exposure
   - Entity-level validation

2. **Query Pattern**
   - Pagination-aware
   - Keyword-based search
   - Optional parameters

3. **Update Pattern**
   - Partial update support
   - Optional field structure
   - Type-safe updates

### Validation Rules

#### Find Query Validation
- **keyword**: 
  - Type: Optional string
  - Length: 0-1000 characters
  - Purpose: Search term for filtering plans

#### Inherited Validations
- Inherits all validation rules from SubscribePlan entity
- Includes business rule validations for plan data

## Integration Points

### With API Layer
```typescript
// In controller
@Post()
async create(@Body() createDto: CreateSubscribePlanDto) {
  return this.service.create(createDto);
}

@Get()
async findAll(@Query() queryDto: FindSubscribePlanQueryDto) {
  return this.service.findAll(queryDto);
}

@Patch(':uuid')
async update(@Param('uuid') uuid: string, @Body() updateDto: UpdateSubscribePlanDto) {
  return this.service.update(uuid, updateDto);
}
```

### With Service Layer
- Type-safe parameter passing
- Validation enforcement at API boundary
- Structured data transformation

### With Database Layer
- Direct entity compatibility for Create/Update operations
- Query parameter structure for Find operations

## Technical Specifications

### API Documentation
- Swagger/OpenAPI integration through `@ApiProperty` decorators
- Korean language descriptions for business users
- Parameter optionality and nullability specifications

### Validation Framework
- class-validator integration for runtime validation
- Automatic validation pipeline through NestJS
- Type coercion and transformation support

### Type Safety
- Full TypeScript type checking
- Compile-time validation of field compatibility
- IntelliSense support for development

## Reconstruction Guidelines

### If This Component Needs to be Rebuilt

1. **Create DTO Files**
   ```typescript
   // create-subscribe-plan.dto.ts
   import { ApiProperty } from '@nestjs/swagger';
   import { IsString, IsNumber, IsOptional } from 'class-validator';
   
   export class CreateSubscribePlanDto {
     @ApiProperty({ description: '구독 플랜 이름' })
     @IsString()
     name: string;
   
     @ApiProperty({ description: '구독 플랜 설명', required: false })
     @IsOptional()
     @IsString()
     description?: string;
   
     @ApiProperty({ description: '가격' })
     @IsNumber()
     price: number;
   
     @ApiProperty({ description: '기간 (일)' })
     @IsNumber()
     duration: number;
   }
   ```

2. **Implement Find Query DTO**
   ```typescript
   // find-subscribe-plan.dto.ts
   import { PageNation } from '../../../base/pageNation';
   import { ApiProperty } from '@nestjs/swagger';
   import { IsOptional, IsString, Length } from 'class-validator';
   
   export class FindSubscribePlanQueryDto extends PageNation {
     @ApiProperty({ description: '검색 키워드', required: false })
     @IsOptional()
     @IsString()
     @Length(0, 1000)
     keyword?: string;
   }
   ```

3. **Create Update DTO**
   ```typescript
   // update-subscribe-plan.dto.ts
   import { PartialType } from '@nestjs/swagger';
   import { CreateSubscribePlanDto } from './create-subscribe-plan.dto';
   
   export class UpdateSubscribePlanDto extends PartialType(CreateSubscribePlanDto) {}
   ```

4. **Integration Requirements**
   - Register DTOs with controllers
   - Ensure validation pipe configuration
   - Test API documentation generation

## Design Patterns

### Current Pattern: Entity Inheritance
**Pros**:
- Rapid development
- Automatic validation inheritance
- Type consistency

**Cons**:
- Exposes internal entity fields
- Less control over API interface
- Potential security concerns

### Alternative Pattern: Explicit Field Definition
**Pros**:
- Fine-grained control
- Security-focused
- Clear API contracts

**Cons**:
- More code duplication
- Manual synchronization needed
- Higher maintenance overhead

## Domain Context

Within the **Payment System** domain hierarchy:
- **Parent Domain**: Payment Management
- **Related Modules**: payment-method, subscribe-plan-atomic-quota
- **Business Purpose**: Provides structured API interfaces for subscription plan management operations

This DTO module follows a simplified inheritance pattern that prioritizes development speed over API control, which is common in internal enterprise applications where security boundaries are well-defined at other layers.