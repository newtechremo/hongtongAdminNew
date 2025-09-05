# Subscribe Plan Atomic Quota DTOs Documentation

## Component Overview

**Location**: `./src/handler/subscribe-plan-atomic-quota/dto`  
**Type**: Data Transfer Objects (P2 Priority)  
**Purpose**: API interface definitions for subscription plan atomic quota operations  

This DTO collection provides type-safe interfaces for managing subscription plan atomic quota relationships, enabling CRUD operations through standardized data transfer objects.

## Architecture & Structure

### File Organization
```
dto/
├── create-subscribe-plan-atomic-quota.dto.ts  # Creation DTOs
├── find-subscribe-plan.dto.ts                 # Query DTOs  
└── remove-subscribe-plan.dto.ts               # Deletion DTOs
```

### Technical Architecture
- **Pattern**: DTO Pattern with NestJS PickType utility
- **Inheritance**: Entity-based DTO generation using PickType
- **Validation**: Inherits validation rules from base entity
- **Documentation**: Swagger-compatible for API documentation

## Core DTOs

### 1. Creation DTOs

#### CreateSubscribePlanAtomicQuotaDto
**Purpose**: Standard DTO for creating subscription plan atomic quota relationships

**Structure**:
```typescript
export class CreateSubscribePlanAtomicQuotaDto extends PickType(
  SubscribePlanAtomicQuota,
  ['type', 'atomicQuota'],
) {}
```

**Fields**:
- `type`: Subscription plan type identifier
- `atomicQuota`: Associated atomic quota configuration

**Usage Context**: Direct entity creation with existing atomic quota references

#### CreateSubscribePlanAtomicQuotaDefaultDto  
**Purpose**: Extended DTO for creating subscription plans with new atomic quotas

**Structure**:
```typescript
export class CreateSubscribePlanAtomicQuotaDefaultDto extends PickType(
  SubscribePlanAtomicQuota,
  ['type'],
) {
  atomicQuota: CreateAtomicQuotaDto[];
}
```

**Fields**:
- `type`: Subscription plan type identifier  
- `atomicQuota`: Array of new atomic quota DTOs to create

**Usage Context**: Bulk creation scenarios where atomic quotas are defined inline

### 2. Query DTOs

#### FindOneSubscribePlanDto
**Purpose**: DTO for querying specific subscription plan atomic quota records

**Structure**:
```typescript
export class FindOneSubscribePlanDto extends PickType(
  SubscribePlanAtomicQuota,
  ['uuid'],
) {}
```

**Fields**:
- `uuid`: Unique identifier for the subscription plan atomic quota

**Usage Context**: Single record retrieval operations

### 3. Deletion DTOs

#### RemoveOneSubscribePlanDto
**Purpose**: DTO for removing specific subscription plan atomic quota records

**Structure**:
```typescript
export class RemoveOneSubscribePlanDto extends PickType(
  SubscribePlanAtomicQuota,
  ['uuid'],
) {}
```

**Fields**:
- `uuid`: Unique identifier for the subscription plan atomic quota to remove

**Usage Context**: Safe deletion operations with explicit resource identification

## Dependencies

### Internal Dependencies
```typescript
// Entity Dependencies
import { SubscribePlanAtomicQuota } from '../entities/subscribe-plan-atomic-quota.entity'

// DTO Dependencies
import { CreateAtomicQuotaDto } from '../../atomic-quota/dto/create-atomic-quota.dto'
```

### External Dependencies
```typescript
// NestJS Utilities
import { PickType } from '@nestjs/swagger'
```

## Business Logic & Rules

### Creation Logic
- **Standard Creation**: Uses existing atomic quota references for plan association
- **Default Creation**: Supports creating new atomic quotas alongside plan association
- **Type Safety**: Ensures type field matches valid subscription plan types
- **Relationship Management**: Maintains proper associations between plans and quotas

### Query Logic
- **UUID-based Lookup**: Uses entity UUID for precise record identification
- **Single Record Focus**: Designed for individual record operations
- **Validation**: Inherits UUID validation from base entity

### Deletion Logic
- **Safe Deletion**: Requires explicit UUID specification for deletion operations
- **Cascade Considerations**: Deletion behavior depends on entity relationship configuration
- **Audit Trail**: UUID tracking enables deletion audit and rollback scenarios

## Integration Points

### With Subscribe Plan Atomic Quota Service
- Provides structured input validation for service layer operations
- Ensures consistent data format across API endpoints
- Supports service method parameter typing

### With API Controllers
- Serves as request/response body interfaces for REST endpoints
- Enables automatic request validation through NestJS validation pipes
- Provides Swagger documentation generation

### With Atomic Quota Module
- Integrates with atomic quota DTOs for nested creation scenarios
- Supports cross-module data consistency through shared DTO patterns
- Enables quota configuration management

## Technical Specifications

### DTO Characteristics
- **Size**: Minimal DTOs with focused field selection
- **Performance**: Lightweight objects optimized for API operations
- **Memory**: Efficient memory usage through selective field picking
- **Validation**: Inherits entity-level validation rules

### Type Safety Features
```typescript
// Compile-time type checking
type CreateFields = 'type' | 'atomicQuota';
type QueryFields = 'uuid';
type DeleteFields = 'uuid';

// Runtime validation inheritance
// Inherits from SubscribePlanAtomicQuota entity validation
```

### API Compatibility
- **Swagger Integration**: Automatic API documentation generation
- **Validation Pipes**: Compatible with NestJS class-validator
- **Serialization**: JSON-compatible for REST API consumption
- **TypeScript**: Full type safety for development

## Usage Examples

### 1. Creating with Existing Atomic Quota
```typescript
const createDto = new CreateSubscribePlanAtomicQuotaDto();
createDto.type = "PREMIUM";
createDto.atomicQuota = existingAtomicQuotaReference;

await service.create(createDto);
```

### 2. Creating with New Atomic Quotas
```typescript
const createDefaultDto = new CreateSubscribePlanAtomicQuotaDefaultDto();
createDefaultDto.type = "PREMIUM";
createDefaultDto.atomicQuota = [
  {
    quotaType: "MONTHLY_USAGE",
    type: "COUNT", 
    value: 100,
    unitOfValue: "개"
  }
];

await service.createWithDefaults(createDefaultDto);
```

### 3. Finding Specific Record
```typescript
const findDto = new FindOneSubscribePlanDto();
findDto.uuid = "123e4567-e89b-12d3-a456-426614174000";

const result = await service.findOne(findDto);
```

### 4. Removing Record
```typescript
const removeDto = new RemoveOneSubscribePlanDto();
removeDto.uuid = "123e4567-e89b-12d3-a456-426614174000";

await service.remove(removeDto);
```

## Validation Rules

### Inherited from SubscribePlanAtomicQuota Entity
- **UUID Validation**: Must be valid v4 UUID format
- **Type Validation**: Must match valid subscription plan type enumeration
- **AtomicQuota Validation**: Must reference valid atomic quota records

### Additional DTO-specific Rules
- **Required Fields**: All PickType selected fields are required unless explicitly optional
- **Array Validation**: CreateSubscribePlanAtomicQuotaDefaultDto.atomicQuota must be non-empty array
- **Type Consistency**: Atomic quota types must be compatible with subscription plan requirements

## Reconstruction Guidelines

### For create-subscribe-plan-atomic-quota.dto.ts
1. **Import Dependencies**: Include entity and NestJS PickType
2. **Define Standard DTO**: Use PickType with 'type' and 'atomicQuota' fields
3. **Define Default DTO**: Extend PickType with custom atomicQuota array field
4. **Add Validation**: Ensure proper validation decorators if needed
5. **Export Classes**: Make DTOs available for service and controller use

### For find-subscribe-plan.dto.ts
1. **Import Dependencies**: Include entity and PickType utility
2. **Create Query DTO**: Select UUID field for record identification
3. **Extend PickType**: Inherit validation and documentation from entity
4. **Export Class**: Provide for service method parameters

### For remove-subscribe-plan.dto.ts
1. **Import Dependencies**: Include entity and PickType utility
2. **Create Deletion DTO**: Select UUID field for safe deletion
3. **Inherit Validation**: Use entity validation for UUID format
4. **Export Class**: Enable safe deletion operations

### Key Implementation Considerations
- **Field Selection**: Choose minimal necessary fields for each operation type
- **Validation Inheritance**: Leverage entity validation rules through PickType
- **Documentation**: Ensure Swagger compatibility for API documentation
- **Type Safety**: Maintain compile-time type checking for all operations
- **Consistency**: Follow established DTO naming and structure patterns

## Domain Context

Within the HongTong subscription management system, these DTOs facilitate:

- **Quota Management**: Enable precise control over subscription plan quota allocations
- **Plan Configuration**: Support flexible subscription plan setup with varying quota limits
- **API Consistency**: Provide standardized interfaces for subscription plan atomic quota operations
- **Data Integrity**: Ensure type-safe operations across the subscription management workflow

The DTOs follow the established patterns from the system architecture and provide a clean interface layer between the API controllers and the business logic services.