# Payments Interface Documentation

## Component Overview

**Path**: `./src/handler/payments/infterface`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)

The payments interface folder contains TypeScript interface definitions for the payment system's contract specifications. These interfaces define the functional contracts for subscription plan ordering within the HongTong (현장통) construction site management platform.

## Technical Architecture

### Module Structure
```
src/handler/payments/infterface/
└── order-subscribe-plan-handler.interface.ts    # Subscription order handler contract
```

### Dependencies

#### Internal Dependencies
- `../../tong-places/dto/order-subscribe-plan.dto` - Order data transfer object
- `../../../types/order-subscribe-plan-handler-types` - Return type definitions
- `typeorm` - QueryRunner for transaction support

#### Usage Context
- Implemented by subscription plan handlers
- Used in dependency injection containers
- Referenced by service layer contracts

## Core Implementation Details

### IOrderSubscribePlanHandler Interface

**File**: `order-subscribe-plan-handler.interface.ts`

```typescript
export interface IOrderSubscribePlanHandler {
  (params: OrderSubscribePlanDto, queryRunner?: QueryRunner):
    | Promise<OrderSubscribePlanHandlerReturnType>
    | OrderSubscribePlanHandlerReturnType;
}
```

#### Interface Specification

**Function Signature**: Functional interface (not class-based)
- **Pattern**: Function type definition
- **Purpose**: Defines contract for subscription plan ordering handlers
- **Flexibility**: Supports both sync and async implementations

#### Parameters

1. **params**: `OrderSubscribePlanDto`
   - **Source**: `../../tong-places/dto/order-subscribe-plan.dto`
   - **Type**: Data transfer object containing order parameters
   - **Purpose**: Encapsulates subscription plan order request data
   - **Required**: Yes

2. **queryRunner**: `QueryRunner` (optional)
   - **Source**: `typeorm`
   - **Type**: TypeORM transaction manager
   - **Purpose**: Enables transactional operations
   - **Required**: No (supports both transactional and non-transactional contexts)

#### Return Type

**Return**: `Promise<OrderSubscribePlanHandlerReturnType> | OrderSubscribePlanHandlerReturnType`

- **Source**: `../../../types/order-subscribe-plan-handler-types`
- **Flexibility**: Supports both synchronous and asynchronous implementations
- **Type Safety**: Strongly typed return contract

**Design Benefits**:
- Implementations can choose sync/async based on business needs
- Consistent return type across all implementations
- TypeScript compiler enforces contract compliance

## Business Logic and Rules

### Handler Contract Purpose
The interface defines a unified contract for different subscription plan ordering strategies:

1. **Plan Upgrades**: Moving from basic to premium plans
2. **Plan Downgrades**: Moving from premium to basic plans  
3. **Plan Changes**: Switching between different plan types
4. **New Subscriptions**: Initial plan activation

### Transaction Support
- **Optional QueryRunner**: Enables handlers to participate in larger transactions
- **Flexibility**: Handlers can operate in both transactional and standalone modes
- **Consistency**: Ensures data integrity across complex ordering operations

### Implementation Strategies
Different handler implementations may include:
- **Immediate Processing**: Synchronous plan activation
- **Async Processing**: Queue-based delayed activation
- **Validation Handlers**: Pre-processing validation logic
- **Billing Handlers**: Payment processing integration

## Integration Points

### With TongPlace Module
- **DTO Integration**: Uses `OrderSubscribePlanDto` from tong-places module
- **Business Context**: TongPlace entities subscribe to plans
- **Cross-Module**: Demonstrates modular architecture coordination

### With Type System
- **Return Types**: References centralized type definitions
- **Type Safety**: Ensures consistent data contracts
- **Shared Types**: Promotes reusability across modules

### With Service Layer
- **Dependency Injection**: Interface enables strategy pattern implementation
- **Testing**: Facilitates mock implementations for unit testing
- **Flexibility**: Multiple implementations can coexist

## Technical Specifications

### Interface Design Pattern
```typescript
// Functional interface pattern
interface IHandler {
  (params: InputType, context?: ContextType): OutputType | Promise<OutputType>;
}

// Usage in implementation
class ConcreteHandler implements IOrderSubscribePlanHandler {
  async call(params: OrderSubscribePlanDto, queryRunner?: QueryRunner) {
    // Implementation logic
    return result;
  }
}
```

### Type Safety Features
- **Input Validation**: DTO ensures structured input
- **Output Consistency**: Shared return type across implementations
- **Optional Parameters**: QueryRunner supports flexible transaction handling
- **Union Return Types**: Accommodates both sync and async patterns

### Transaction Patterns
```typescript
// Transactional usage
const result = await handler(orderParams, queryRunner);

// Standalone usage  
const result = await handler(orderParams);

// Synchronous usage (if implementation supports)
const result = handler(orderParams);
```

## Reconstruction Guidelines

### Interface Recreation Steps

1. **Define Dependencies**:
   ```typescript
   // Import required types
   import { OrderSubscribePlanDto } from '../../tong-places/dto/order-subscribe-plan.dto';
   import { OrderSubscribePlanHandlerReturnType } from '../../../types/order-subscribe-plan-handler-types';
   import { QueryRunner } from 'typeorm';
   ```

2. **Create Functional Interface**:
   ```typescript
   // Define function signature interface
   export interface IOrderSubscribePlanHandler {
     (params: OrderSubscribePlanDto, queryRunner?: QueryRunner):
       | Promise<OrderSubscribePlanHandlerReturnType>
       | OrderSubscribePlanHandlerReturnType;
   }
   ```

3. **Implement Strategy Pattern**:
   ```typescript
   // Create concrete implementations
   class UpgradeHandler implements IOrderSubscribePlanHandler {
     // Implementation for upgrades
   }
   
   class DowngradeHandler implements IOrderSubscribePlanHandler {
     // Implementation for downgrades
   }
   ```

4. **Register with DI Container**:
   ```typescript
   // Register implementations
   providers: [
     { provide: 'UpgradeHandler', useClass: UpgradeHandler },
     { provide: 'DowngradeHandler', useClass: DowngradeHandler },
   ]
   ```

### Implementation Requirements
- Must handle `OrderSubscribePlanDto` input parameters
- Should support optional transaction context
- Must return structured `OrderSubscribePlanHandlerReturnType`
- Should implement error handling for business rule violations

### Testing Strategy
```typescript
// Mock implementation for testing
const mockHandler: IOrderSubscribePlanHandler = jest.fn()
  .mockResolvedValue(expectedResult);

// Test contract compliance
expect(await mockHandler(testParams)).toEqual(expectedResult);
```

---

## Summary

The payments interface folder defines the functional contract for subscription plan ordering within the payment system. Key features include:

- **Functional Interface**: Clean function signature definition
- **Transaction Support**: Optional QueryRunner for transactional operations
- **Flexible Returns**: Supports both synchronous and asynchronous implementations
- **Type Safety**: Strong TypeScript typing with shared type definitions
- **Cross-Module Integration**: Coordinates with TongPlace and type system modules
- **Strategy Pattern**: Enables multiple handler implementations
- **Testing Support**: Interface facilitates mock implementations

This interface provides a clean contract for implementing various subscription plan ordering strategies while maintaining type safety and transaction support. The design promotes modularity and testability within the larger payment system architecture.