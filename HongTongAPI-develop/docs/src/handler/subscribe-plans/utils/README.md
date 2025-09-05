# Subscribe Plans Utils Documentation

## Component Overview

**Location**: `./src/handler/subscribe-plans/utils`  
**Type**: Utility Module (P2 Priority)  
**Purpose**: Supporting utilities for subscription plan management including search filtering and DTO factory functions  

This utils folder provides specialized utility functions for the subscribe-plans domain, focusing on query building for search functionality and DTO factory patterns for quota management.

## Architecture & Structure

### File Organization
```
utils/
├── findSubscribePlansByKeywordConditionBuilder.ts  # Search query builder
└── quota-dto-factory.ts                            # DTO factory for quota creation
```

### Technical Architecture
- **Pattern**: Builder Pattern + Factory Pattern
- **Dependencies**: TypeORM query utilities, quota type definitions
- **Integration**: Subscribe plans service layer, atomic quota management

## Core Components

### 1. FindSubscribePlansByKeywordConditionBuilder

**Purpose**: Builds TypeORM query conditions for keyword-based subscription plan searches

**Key Features**:
- Builder pattern implementation for constructing search conditions
- Supports keyword searching across multiple fields (name, description)
- Flexible where condition building with TypeORM `Like` operator

**Class Structure**:
```typescript
export class FindSubscribePlansByKeywordConditionBuilder {
  private where: FindOptionsWhere<SubscribePlan> | FindOptionsWhere<SubscribePlan>[];
  
  setKeywordFilterCondition(keyword: string): this
  build(): FindOptionsWhere<SubscribePlan> | FindOptionsWhere<SubscribePlan>[]
}
```

**Usage Pattern**:
```typescript
const builder = new FindSubscribePlansByKeywordConditionBuilder();
const conditions = builder
  .setKeywordFilterCondition(searchKeyword)
  .build();
```

**Search Logic**:
- Searches in `name` field with LIKE pattern
- Searches in `description` field with LIKE pattern  
- Combines conditions with OR logic through array structure
- Uses SQL `%keyword%` pattern for partial matching

### 2. Quota DTO Factory

**Purpose**: Factory function for creating atomic quota DTOs from organization quota records

**Key Features**:
- Transforms quota configuration records into DTO objects
- Supports multi-level quota hierarchy (Organization → Service → Plan → Atomic)
- Type-safe DTO creation with proper validation

**Function Signature**:
```typescript
export const createAtomicQuotaDTO = (
  DefaultQuotaRecord: TOrganizationQuotaRecord,
  targetOrganizationKey: TOrganizationResourceKey,
  targetServiceKey: TServiceCategoryKeyForQuota,
  targetPlanKey: TRemoSubscribePlanType,
) => { createSubscribePlanAtomicQuotaDto, childDTOList }
```

**Processing Flow**:
1. Extract organization-level quota record
2. Filter by target service category
3. Extract plan-specific quota configuration
4. Create parent SubscribePlanAtomicQuotaDto
5. Generate child AtomicQuotaDto array
6. Return structured DTO objects

## Dependencies

### Internal Dependencies
```typescript
// Entity Dependencies
import { SubscribePlan } from '../entities/subscribe-plan.entity'

// Type Dependencies  
import { TOrganizationQuotaRecord, TOrganizationResourceKey, TServiceCategoryKeyForQuota } from '../../../types/quota-type'
import { TRemoSubscribePlanType } from '../../../types/goods/subscribe-plan-type'

// DTO Dependencies
import { CreateSubscribePlanAtomicQuotaDto } from '../../subscribe-plan-atomic-quota/dto/create-subscribe-plan-atomic-quota.dto'
import { CreateAtomicQuotaDto } from '../../atomic-quota/dto/create-atomic-quota.dto'
```

### External Dependencies
```typescript
// TypeORM
import { FindOptionsWhere, Like } from 'typeorm'
```

## Business Logic & Rules

### Search Functionality
- **Case Sensitivity**: Uses SQL LIKE which may be case-insensitive depending on database collation
- **Partial Matching**: Supports substring search with `%keyword%` pattern
- **Multi-field Search**: Searches both name and description fields simultaneously
- **Empty Keyword Handling**: Gracefully handles empty/null keywords by returning unchanged conditions

### Quota DTO Factory Logic
- **Hierarchical Processing**: Processes quota data in Organization → Service → Plan → Atomic hierarchy
- **Error Handling**: Throws descriptive errors for missing organization quota records
- **Type Safety**: Uses strongly typed interfaces for quota record structures
- **Validation**: Ensures all required quota fields are properly mapped to DTOs

### Data Transformation Rules
```typescript
// Quota Record Structure
TOrganizationQuotaRecord → {
  [organizationKey]: {
    [serviceKey]: {
      [planKey]: {
        [atomicQuotaKey]: {
          type: string,
          value: number,
          unitOfValue: string
        }
      }
    }
  }
}
```

## Integration Points

### With Subscribe Plans Service
- Provides search condition building for plan lookup operations
- Supports service layer query construction through builder pattern

### With Quota Management System
- Transforms quota configuration into operational DTOs
- Integrates with atomic quota and subscribe plan atomic quota modules
- Supports quota template processing and plan configuration

### With TypeORM Repository Layer
- Generates TypeORM-compatible where conditions for database queries
- Supports complex query building through condition chaining

## Technical Specifications

### Search Performance Characteristics
- **Query Type**: LIKE operations with wildcard patterns
- **Index Requirements**: Consider indexes on `name` and `description` fields for performance
- **Memory Usage**: Builds condition arrays in memory before query execution

### DTO Factory Performance
- **Processing Complexity**: O(n) where n is number of atomic quotas in plan
- **Memory Allocation**: Creates new DTO instances for each quota record
- **Type Validation**: Runtime type checking for quota record structure

### Error Handling Patterns
```typescript
// Missing Organization Record
throw new Error('Something was wrong. not exist organization quota in DefaultQuotaRecord')

// Graceful Service Record Handling
if (!subscribePlanQuotaRecord) return;
```

## Usage Examples

### 1. Building Search Conditions
```typescript
const builder = new FindSubscribePlansByKeywordConditionBuilder();

// With keyword
const conditions = builder
  .setKeywordFilterCondition("premium")
  .build();
// Results in: [{ name: Like('%premium%') }, { description: Like('%premium%') }]

// Without keyword
const emptyConditions = builder
  .setKeywordFilterCondition("")
  .build();
// Results in: {} (no additional conditions)
```

### 2. Creating Quota DTOs
```typescript
const quotaData = {
  "CONTRACTOR": {
    "SAFETY_EDUCATION": {
      "PREMIUM": {
        "MONTHLY_SAFETY_EDUCATION_COUNT": {
          type: "COUNT",
          value: 50,
          unitOfValue: "개"
        }
      }
    }
  }
};

const result = createAtomicQuotaDTO(
  quotaData,
  "CONTRACTOR",
  "SAFETY_EDUCATION", 
  "PREMIUM"
);

// Returns:
// {
//   createSubscribePlanAtomicQuotaDto: CreateSubscribePlanAtomicQuotaDto,
//   childDTOList: [CreateAtomicQuotaDto]
// }
```

## Reconstruction Guidelines

### For findSubscribePlansByKeywordConditionBuilder.ts
1. **Initialize Builder**: Create builder instance with empty where conditions
2. **Implement Builder Pattern**: Add chainable methods for condition building
3. **Support Multi-field Search**: Configure LIKE conditions for name and description
4. **Handle Condition Merging**: Properly merge existing conditions with new keyword conditions
5. **Return TypeORM Compatible**: Ensure output works with TypeORM repository.find()

### For quota-dto-factory.ts
1. **Define Function Signature**: Accept quota record and target keys as parameters
2. **Implement Hierarchical Extraction**: Navigate Organization → Service → Plan structure
3. **Add Error Handling**: Validate existence of organization and service records
4. **Create Parent DTO**: Initialize SubscribePlanAtomicQuotaDto with plan type
5. **Generate Child DTOs**: Map atomic quota records to CreateAtomicQuotaDto instances
6. **Return Structured Result**: Provide both parent and child DTOs for consumption

### Key Implementation Considerations
- **Type Safety**: Maintain strong typing throughout the transformation process
- **Error Resilience**: Handle missing or malformed quota records gracefully
- **Performance**: Consider caching strategies for frequently accessed quota configurations
- **Extensibility**: Design factory pattern to support additional quota types and structures

## Domain Context

Within the HongTong system, this utils module supports the subscription management domain by providing:

- **Search Capabilities**: Enables users to find subscription plans through keyword searches
- **Quota Configuration**: Facilitates the setup and management of plan-specific quotas
- **Data Transformation**: Bridges between quota configuration records and operational DTOs
- **Query Optimization**: Provides efficient database query building for plan searches

The utilities follow established patterns from the system architecture and integrate seamlessly with the broader subscription and quota management ecosystem.