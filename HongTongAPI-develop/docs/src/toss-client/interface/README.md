# Toss Client Interface Module

## Overview

The `toss-client/interface` module provides TypeScript interface definitions for the Toss payment system integration within the HongTong (현장통) construction site management platform. This module defines the contract specifications for billing key management and automatic billing functionality through the Toss Payments API.

## Module Information

- **Path**: `./src/toss-client/interface`
- **Type**: FOLDER (TypeScript Interface Definitions)
- **Priority**: P0 (Critical Infrastructure)
- **Files**: 1 file (`toss-client.inerface.ts`)
- **Domain**: Payment System Integration
- **External Dependency**: Toss Payments API

## Technical Architecture

### Structure
```
src/toss-client/interface/
└── toss-client.inerface.ts    # Main interface definitions
```

### Dependencies
The interface module imports from sibling modules:
- `../responses/` - Response type definitions
- `../dto/` - Data transfer object definitions

## Core Implementation Details

### 1. Interface Definitions (toss-client.inerface.ts:1-31)

#### ITossClientGetBillingKeyWithCustomerKeyMethod
```typescript
export interface ITossClientGetBillingKeyWithCustomerKeyMethod {
  (
    bodyData: GetTossBillingKeyWithCustomerKeyBodyDto,
  ): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>;
}
```

**Purpose**: Defines method signature for retrieving billing keys using customer key
**Parameters**: 
- `bodyData`: Customer key request data
**Returns**: Promise resolving to billing key response

#### ITossClientGetBillingKeyWithAuthKeyMethod
```typescript
export interface ITossClientGetBillingKeyWithAuthKeyMethod {
  (
    bodyData: GetTossBillingKeyWithAuthKeyBodyDto,
  ): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>;
}
```

**Purpose**: Defines method signature for retrieving billing keys using auth key
**Parameters**: 
- `bodyData`: Auth key request data
**Returns**: Promise resolving to billing key response

#### ITossClientAcceptCardAutoBillingMethod
```typescript
export interface ITossClientAcceptCardAutoBillingMethod {
  (
    pathData: AcceptCardAutoBillingParamDto,
    bodyData: AcceptCardAutoBillingBodyDto,
  ): Promise<AcceptTossCardAutoBillingResponse>;
}
```

**Purpose**: Defines method signature for accepting automatic card billing
**Parameters**: 
- `pathData`: URL path parameters
- `bodyData`: Request body data
**Returns**: Promise resolving to auto billing response

#### ITossClientMethodInterface (Main Interface)
```typescript
export interface ITossClientMethodInterface {
  getBillingKeyWithCustomerKey: ITossClientGetBillingKeyWithCustomerKeyMethod;
  getBillingKeyWithAuthKey: ITossClientGetBillingKeyWithAuthKeyMethod;
  acceptCardAutoBilling: ITossClientAcceptCardAutoBillingMethod;
}
```

**Purpose**: Aggregates all Toss client methods into a single interface contract
**Composition**: Contains three billing-related method definitions

## Business Logic and Rules

### 1. Payment System Integration
- **Billing Key Management**: Supports two methods for obtaining billing keys (customer key and auth key)
- **Automatic Billing**: Enables recurring payment setup through card auto-billing
- **API Contract Enforcement**: Ensures type safety for Toss Payments API integration

### 2. Method Categorization
- **Billing Key Retrieval**: Two alternative methods based on available credentials
- **Auto Billing Setup**: Separate method for configuring automatic payments
- **Unified Interface**: Single contract for all Toss client operations

### 3. Error Handling Strategy
- **Promise-based**: All methods return promises for async error handling
- **Type Safety**: Strong typing prevents runtime errors
- **Response Validation**: Typed responses ensure data structure consistency

## Integration Points

### 1. Internal Dependencies
- **DTO Module** (`../dto/`): Provides request data type definitions
- **Responses Module** (`../responses/`): Provides response data type definitions
- **Service Implementation**: Used by `toss-client.service.ts` for implementation

### 2. External API Integration
- **Toss Payments API**: Defines contract for external payment service
- **HTTP Client**: Methods designed for HTTP request/response patterns
- **Authentication**: Supports both customer key and auth key authentication methods

### 3. Domain Integration
- **Payment Handler** (`src/handler/payments/`): Primary consumer of these interfaces
- **Subscription System**: Used for recurring billing setup
- **Transaction Processing**: Supports payment processing workflows

## Technical Specifications

### Type System
- **Strict Typing**: All method signatures use strongly typed parameters
- **Generic Responses**: Reuses response types between similar methods
- **Promise-based**: Async operations return typed promises

### Method Signatures
- **Consistent Naming**: Methods follow `getX` and `acceptX` naming patterns
- **Parameter Organization**: Clear separation between path and body parameters
- **Return Type Clarity**: Explicit promise return types for all methods

### Interface Design
- **Single Responsibility**: Each interface serves one specific method
- **Composition Pattern**: Main interface composes smaller interfaces
- **Contract Definition**: Clear API contract for implementation classes

## Reconstruction Guidelines

### 1. File Structure Recreation
```bash
mkdir -p src/toss-client/interface/
touch src/toss-client/interface/toss-client.inerface.ts
```

### 2. Interface Implementation Order
1. Import required DTO and response types
2. Define individual method interfaces
3. Compose main interface from individual methods
4. Export all interfaces for consumption

### 3. Type Dependencies
- Ensure DTO module exists with required request types
- Ensure responses module exists with required response types
- Maintain consistent naming between interface and implementation

### 4. Integration Requirements
- Interface must be implemented by TossClientService
- Methods must align with Toss Payments API endpoints
- Error handling must be consistent with NestJS patterns

## Usage Patterns

### Implementation Reference
```typescript
@Injectable()
export class TossClientService implements ITossClientMethodInterface {
  async getBillingKeyWithCustomerKey(
    bodyData: GetTossBillingKeyWithCustomerKeyBodyDto
  ): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse> {
    // Implementation logic
  }
  
  async getBillingKeyWithAuthKey(
    bodyData: GetTossBillingKeyWithAuthKeyBodyDto
  ): Promise<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse> {
    // Implementation logic
  }
  
  async acceptCardAutoBilling(
    pathData: AcceptCardAutoBillingParamDto,
    bodyData: AcceptCardAutoBillingBodyDto
  ): Promise<AcceptTossCardAutoBillingResponse> {
    // Implementation logic
  }
}
```

### Consumer Pattern
```typescript
constructor(
  private readonly tossClient: ITossClientMethodInterface
) {}

async setupAutoBilling() {
  const billingKey = await this.tossClient.getBillingKeyWithCustomerKey(data);
  const result = await this.tossClient.acceptCardAutoBilling(pathData, bodyData);
  return result;
}
```

## Critical Infrastructure Notes

As a P0 critical infrastructure component, this module:

- **Defines Payment API Contract**: Essential for all payment operations
- **Ensures Type Safety**: Prevents runtime errors in payment processing
- **Supports Business Operations**: Enables recurring billing for subscriptions
- **Maintains API Consistency**: Provides stable contract for service implementations

The interface definitions are foundational to the payment system and any changes must be carefully coordinated with the implementation service and consuming handlers.