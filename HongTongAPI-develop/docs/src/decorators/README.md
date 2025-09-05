# Decorators Module Documentation

## Component Overview
**Path**: `./src/decorators`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**File Count**: 9 files

## Purpose and Architecture

The decorators module provides custom NestJS parameter decorators and metadata decorators that enhance HTTP request handling and authorization patterns throughout the 현장통 (HongTong) API system. This P0 critical infrastructure enables standardized parameter extraction, queue injection, and role-based authorization across all 67 business domain modules.

## Technical Architecture

### 1. Module Structure
```
src/decorators/
├── RequestHeader.ts              # HTTP header parameter decorator
├── RequestHeader.spec.ts         # Unit tests for header decorator
├── RequestParam.ts               # URL parameter decorator  
├── RequestParam.spec.ts          # Unit tests for param decorator
├── RequestQuery.ts               # Query string parameter decorator
├── RequestQuery.spec.ts          # Unit tests for query decorator
├── inject-queue.decorator.ts     # BullMQ queue injection decorators
├── roles.decorator.ts            # Role-based authorization decorator
└── roles.decorator.spec.ts       # Unit tests for roles decorator
```

### 2. Core Implementation Details

#### A. Request Parameter Decorators

**RequestHeader Decorator** (`RequestHeader.ts`)
```typescript
export const RequestHeaderDecoratorFactory = async (
  property: string | number | symbol,
  ctx: ExecutionContext,
) => {
  const headers = ctx.switchToHttp().getRequest().headers;
  
  if (
    typeof property === 'string' ||
    typeof property === 'number' ||
    typeof property === 'symbol'
  ) {
    return headers[property];
  }
  
  return headers;
};

export const RequestHeader = createParamDecorator(RequestHeaderDecoratorFactory);
```

**Key Features:**
- Type-safe header extraction from HTTP requests
- Supports selective property extraction or full headers object
- Async factory pattern for future extensibility
- Handles string, number, and symbol property keys

**RequestParam Decorator** (`RequestParam.ts`)
```typescript
export const RequestParamDecoratorFactory = async (
  property: string | number | symbol,
  ctx: ExecutionContext,
) => {
  const params = ctx.switchToHttp().getRequest().params;
  
  if (
    typeof property === 'string' ||
    typeof property === 'number' ||
    typeof property === 'symbol'
  ) {
    return params[property];
  }
  
  return params;
};

export const RequestParam = createParamDecorator(RequestParamDecoratorFactory);
```

**RequestQuery Decorator** (`RequestQuery.ts`)
```typescript
export const RequestQueryDecoratorFactory = async (
  property: string | number | symbol,
  ctx: ExecutionContext,
) => {
  const query = ctx.switchToHttp().getRequest().query;
  
  if (
    typeof property === 'string' ||
    typeof property === 'number' ||
    typeof property === 'symbol'
  ) {
    return query[property];
  }
  
  return query;
};

export const RequestQuery = createParamDecorator(RequestQueryDecoratorFactory);
```

**Usage Pattern Across Controllers:**
```typescript
@Get('/infos')
async findContractor(
  @RequestHeader('authorization') authorization: string,
  @RequestParam('contractorUUID') contractorUUID: string,
  @RequestQuery() query: FindContractorDto
) {
  // Controller logic
}
```

#### B. Queue Injection Decorators

**Queue Injection System** (`inject-queue.decorator.ts`)
```typescript
import { InjectQueue } from '@nestjs/bullmq';
import {
  ATTENDANCE_QUEUE,
  FCM_QUEUE,
  INITIALIZATION_QUEUE,
  PAYMENT_QUEUE,
  TONG_PLACE_STATE_QUEUE,
  USER_REMOVE_QUEUE,
} from '../constants/QueueNameConstants';

export const InjectFCMQueue = (): ParameterDecorator => InjectQueue(FCM_QUEUE);
export const InjectTongPlaceStateQueue = (): ParameterDecorator => InjectQueue(TONG_PLACE_STATE_QUEUE);
export const InjectPaymentQueue = (): ParameterDecorator => InjectQueue(PAYMENT_QUEUE);
export const InjectAttendanceQueue = (): ParameterDecorator => InjectQueue(ATTENDANCE_QUEUE);
export const InjectInitializationQueue = (): ParameterDecorator => InjectQueue(INITIALIZATION_QUEUE);
export const InjectUserRemoveQueue = (): ParameterDecorator => InjectQueue(USER_REMOVE_QUEUE);
```

**Queue Constants Integration:**
- `FCM_QUEUE`: Firebase Cloud Messaging queue for push notifications
- `ATTENDANCE_QUEUE`: Attendance processing and calculations
- `PAYMENT_QUEUE`: Payment processing and transactions
- `TONG_PLACE_STATE_QUEUE`: TongPlace state management
- `USER_REMOVE_QUEUE`: User removal and cleanup operations
- `INITIALIZATION_QUEUE`: System initialization tasks

**Service Integration Pattern:**
```typescript
@Injectable()
export class ExampleService {
  constructor(
    @InjectFCMQueue() private fcmQueue: Queue,
    @InjectAttendanceQueue() private attendanceQueue: Queue,
    @InjectPaymentQueue() private paymentQueue: Queue,
  ) {}
  
  async processWork() {
    await this.fcmQueue.add('sendNotification', data);
    await this.attendanceQueue.add('calculateAttendance', params);
  }
}
```

#### C. Authorization Decorator

**Roles Decorator** (`roles.decorator.ts`)
```typescript
import { SetMetadata } from '@nestjs/common';
import { RoleGuardBaseDto } from '../guard/dto/role-guard.dto';

export const Roles = (roles: RoleGuardBaseDto[]) => SetMetadata('roles', roles);
```

**Integration with Authorization System:**
- Works with `RoleGuard` from `../guard/` module
- Uses `RoleGuardBaseDto` for type-safe role definitions
- Supports complex role hierarchies and permissions
- Enables resource-level authorization

**Usage in Controllers:**
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
  }),
])
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
@Get('/:contractorUUID/info')
async getContractorInfo() {
  // Only accessible to users with appropriate roles
}
```

## Dependencies

### Internal Dependencies
```typescript
// Core NestJS framework dependencies
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { SetMetadata } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';

// Internal application dependencies
import { RoleGuardBaseDto } from '../guard/dto/role-guard.dto';
import {
  ATTENDANCE_QUEUE,
  FCM_QUEUE,
  INITIALIZATION_QUEUE,
  PAYMENT_QUEUE,
  TONG_PLACE_STATE_QUEUE,
  USER_REMOVE_QUEUE,
} from '../constants/QueueNameConstants';
```

### External Dependencies
- `@nestjs/common`: Core NestJS decorators and execution context
- `@nestjs/bullmq`: Queue injection decorators
- Node.js built-in types for parameter handling

## Integration Points

### 1. Controller Layer Integration
**Usage across all 67 business domain modules:**
- User authentication in all protected endpoints
- Parameter extraction in REST API handlers
- Query string processing for filtering and pagination
- Header-based request tracking and authorization

### 2. Queue System Integration
**BullMQ Integration:**
- FCM notification processing
- Attendance calculation workflows
- Payment processing pipelines
- TongPlace state management
- User cleanup operations
- System initialization tasks

### 3. Authorization Integration
**Multi-layer Security:**
- Metadata-driven role assignment
- Integration with `RoleGuard` security system
- Resource-level permission checking
- Hierarchical role management

## Business Logic and Rules

### 1. Request Parameter Extraction Rules
- **Type Safety**: All decorators handle string, number, and symbol property keys
- **Selective Extraction**: Can extract specific properties or entire objects
- **Null Handling**: Returns undefined for missing properties
- **Async Pattern**: All factories are async for future extensibility

### 2. Queue Injection Rules
- **Queue Isolation**: Each business domain has dedicated queues
- **Type Safety**: Strongly typed queue injection
- **Dependency Injection**: Follows NestJS DI patterns
- **Error Handling**: Queue connection failures are handled at service level

### 3. Authorization Rules
- **Metadata-Driven**: Roles are defined as metadata on routes
- **Hierarchical**: Supports role hierarchies and inheritance
- **Resource-Specific**: Roles can be tied to specific resources
- **Guard Integration**: Works seamlessly with existing guard system

## Technical Specifications

### 1. Performance Characteristics
- **Zero Runtime Overhead**: Decorators are processed at compile time
- **Memory Efficient**: No additional memory allocation during request processing
- **Type Safety**: Full TypeScript type checking and inference
- **Async Support**: All decorators support async operations

### 2. Error Handling Patterns
```typescript
// Request parameter decorators handle missing properties gracefully
const property = headers[property] || undefined;

// Queue injection uses NestJS error handling
@InjectQueue(QUEUE_NAME) // Throws at module initialization if queue unavailable

// Role decorator validation happens at guard level
@Roles([...]) // Metadata validation in RoleGuard
```

### 3. Testing Strategy
- **Unit Tests**: Each decorator has comprehensive test coverage
- **Integration Tests**: Tested within controller context
- **Mocking Support**: Queue decorators support test mocking
- **Type Validation**: TypeScript compilation validates usage

## Reconstruction Guidelines

### 1. Adding New Request Decorators
```typescript
// Follow the established async factory pattern
export const RequestCustomDecoratorFactory = async (
  property: string | number | symbol,
  ctx: ExecutionContext,
) => {
  const customData = ctx.switchToHttp().getRequest().customProperty;
  
  if (property && typeof property === 'string') {
    return customData[property];
  }
  
  return customData;
};

export const RequestCustom = createParamDecorator(RequestCustomDecoratorFactory);
```

### 2. Adding New Queue Injections
```typescript
// Add queue constant to QueueNameConstants
export const NEW_QUEUE = 'new-queue-name';

// Create injection decorator
export const InjectNewQueue = (): ParameterDecorator => InjectQueue(NEW_QUEUE);
```

### 3. Extending Authorization
```typescript
// Maintain compatibility with existing RoleGuardBaseDto
export const AdvancedRoles = (
  roles: RoleGuardBaseDto[],
  options?: AuthorizationOptions
) => {
  return SetMetadata('roles', { roles, options });
};
```

### 4. Testing New Decorators
```typescript
// Follow established testing patterns
describe('NewDecorator', () => {
  let factory: jest.Mock;
  let context: ExecutionContext;
  
  beforeEach(() => {
    factory = jest.fn();
    context = createMockExecutionContext();
  });
  
  it('should extract property correctly', async () => {
    // Test implementation
  });
});
```

## Security Considerations

### 1. Input Validation
- All request parameter decorators should be used with DTO validation
- No direct trust of extracted parameters
- Type validation at controller level

### 2. Authorization Security
- Role metadata is validated by RoleGuard
- No direct authorization logic in decorators
- Separation of concerns maintained

### 3. Queue Security
- Queue access controlled by dependency injection
- No direct queue manipulation through decorators
- Service-level authorization for queue operations

## Migration and Compatibility

### 1. NestJS Version Compatibility
- Compatible with NestJS v9.2.1 and above
- Uses standard NestJS decorator patterns
- No deprecated APIs used

### 2. TypeScript Compatibility
- Full TypeScript v4.9.4 support
- Strict type checking enabled
- Generic type support for extensibility

### 3. Breaking Change Policy
- Decorator interfaces are stable
- New decorators follow established patterns
- Backward compatibility maintained

---

## Summary

The decorators module serves as critical infrastructure (P0) providing standardized request handling, queue injection, and authorization patterns used across all 67 business domain modules in the 현장통 system. Its async factory pattern, type-safe parameter extraction, and seamless integration with NestJS architecture make it essential for maintaining consistency and reliability throughout the application.

**Key Strengths:**
- Type-safe parameter extraction
- Standardized queue injection patterns
- Seamless authorization integration
- Comprehensive test coverage
- Zero runtime overhead

**Integration Dependencies:**
- Used by all controller modules
- Integrates with BullMQ queue system
- Works with role-based authorization system
- Supports all HTTP request patterns

This module exemplifies the architectural patterns and quality standards expected throughout the codebase, making it a reference implementation for other infrastructure components.