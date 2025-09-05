# Create TongPlaces Transaction DTO Module

## Overview

The DTO (Data Transfer Object) module for create-tong-places-transaction handles all API request and response data structures for the TongPlace creation workflow system. This module provides type-safe data validation, transformation, and documentation for the complex approval-based TongPlace creation process.

## Technical Architecture

### File Structure
```
dto/
├── create-create-tong-place-transaction.dto.ts    # Transaction creation request
├── find-create-tong-place-transaction.dto.ts      # Single transaction lookup
├── search-create-tong-place-transaction.dto.ts    # Multi-transaction search with pagination
└── update-create-tong-place-transaction.dto.ts    # State change and approval operations
```

### Core Implementation

#### Transaction Creation DTO
**File:** `create-create-tong-place-transaction.dto.ts`

```typescript
export class CreateCreateTongPlaceTransactionDto
```

Handles the initial creation of TongPlace creation requests with deferred processing pattern.

#### Transaction Lookup DTO
**File:** `find-create-tong-place-transaction.dto.ts`

```typescript
export class FindCreateTongPlaceTransactionDto
```

Provides flexible lookup capabilities for individual transactions with optional filtering.

#### Transaction Search DTO
**File:** `search-create-tong-place-transaction.dto.ts`

```typescript
export class SearchCreateTongPlaceTransactionQueryDto extends PageNation
```

Supports paginated search operations with admin/contractor role differentiation.

#### Transaction Update DTOs
**File:** `update-create-tong-place-transaction.dto.ts`

```typescript
export class ChangeTongPlaceTransactionAllowStateBodyDto
export class UpdateCreateTongPlaceTransactionDto
```

Manages state transitions and approval workflow operations.

## Dependencies

### Internal Dependencies
- `../../tong-places/dto/create-tong-place.dto` - TongPlace creation parameters
- `../../../base/pageNation` - Pagination utility base class
- `../../../settings/QuotaManager` - PERMISSION_STATE enum definitions
- `../../../utils/MarkDownUtils` - Documentation generation utilities
- `../../../utils/EnumUtil` - Enum manipulation utilities
- `../../../utils/transformWrapper` - Data transformation utilities

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `class-validator` - Data validation decorators
- `class-transformer` - Data transformation decorators

## Core Implementation Details

### Transaction Creation Pattern

#### Deferred Execution Architecture
The CreateCreateTongPlaceTransactionDto implements a sophisticated deferred execution pattern:

```typescript
@ApiProperty({
  description: `현장 생성 요청에 사용될 현장 생성 파라미터 DTO 를 instanceToPlain() 로 변환한 데이터.
  승인 될 시 createParams 를 plainToInstance() 로 다시 DTO 로 변환 하고 validate 한 후 생성에 사용한다.`,
  type: () => CreateTongPlaceBodyDto,
})
createParams: any;
```

**Key Features:**
- **Serialization Strategy** - Uses `instanceToPlain()` for storage
- **Deferred Validation** - Parameters validated only upon approval
- **Type Preservation** - Maintains reference to original DTO type

#### Actor Tracking
- `contractorUUID` - Identifies the requesting contractor organization
- `requesterUUID` - Tracks the individual user who initiated the request

### Transaction Lookup Pattern

#### Flexible Query Construction
The FindCreateTongPlaceTransactionDto supports multiple lookup strategies:

```typescript
constructor(params?: {
  tongPlaceTransactionUUID?: string;
  requesterUUID?: string;
  contractorUUID?: string;
  allowState?: PERMISSION_STATE;
})
```

**Query Capabilities:**
- **Direct Lookup** - By transaction UUID
- **User-Based** - By requester or contractor
- **State-Based** - By approval status
- **Composite Queries** - Multiple criteria combination

### Transaction Search Pattern

#### Admin/Contractor Role Differentiation
```typescript
@ApiProperty({
  description: `백오피스에서 요청 보내는 경우만 true 로 보내고 그 외에는 안보내거나 false 로 보낸다.`,
})
@IsBoolean()
isAdmin?: boolean;
```

#### Advanced State Filtering
```typescript
@Transform(({ value }) => (Array.isArray(value) ? value : [value]))
@IsIn(getKeysFromEnum(PERMISSION_STATE), { each: true })
@IsEnum(PERMISSION_STATE)
state?: PERMISSION_STATE[];
```

**Features:**
- **Multi-State Selection** - Array-based state filtering
- **Automatic Transformation** - Converts single values to arrays
- **Validation** - Ensures only valid states are accepted

### Transaction Update Pattern

#### State Transition Management
The update DTOs implement a comprehensive state machine:

```typescript
@ApiProperty({
  description: `
  ${PERMISSION_STATE.REQUESTED} 에서 상태가 변경 되는 경우에 대한 처리는 아래와 같이 처리 된다.
  
  - 승인시(${PERMISSION_STATE.ALLOWED} 로 변경시) 승인된 시간. UTC-0 시간을 저장한다.
  - 거부시(${PERMISSION_STATE.DISALLOWED} 로 변경시) 거부된 시간. UTC-0 시간을 저장한다.
  `,
})
```

**State Transition Rules:**
1. **REQUESTED → ALLOWED**: Set `allowedAt`, clear `deniedAt`
2. **REQUESTED → DISALLOWED**: Set `deniedAt`, clear `allowedAt`
3. **DISALLOWED → ALLOWED**: Set `allowedAt`, clear `deniedAt`
4. **DISALLOWED → REQUESTED**: Not permitted (one-way transition)

#### Audit Trail Support
- `allowedAt` - Approval timestamp in UTC
- `deniedAt` - Denial timestamp in UTC
- `reviewerUUID` - Identity of approving/denying user
- `allowStateSorting` - Numeric value for efficient sorting (REQUESTED:0, ALLOWED:1, DISALLOWED:2)

## Business Logic and Rules

### Approval Workflow Rules

#### State Machine Constraints
1. **Initial State** - All transactions start in REQUESTED state
2. **Terminal States** - ALLOWED and DISALLOWED are generally terminal
3. **Reviewer Tracking** - All state changes must record reviewer identity
4. **Timestamp Integrity** - UTC-0 timestamps for all audit events

#### Role-Based Access Patterns
- **Contractors** - Can create and view their own transactions
- **Admins** - Can view and approve/deny all transactions
- **Reviewers** - Identity tracked for accountability

### Data Validation Strategy

#### UUID Validation
- All UUID fields use version 4 validation (`@IsUUID(4)`)
- Optional fields allow flexible query construction
- Required fields enforce business constraints

#### Date Handling
- ISO 8601 date strings for API compatibility (`@IsDateString()`)
- UTC timezone enforcement for consistency
- Nullable dates for optional workflow steps

#### Enum Validation
- Dynamic validation using enum utility functions
- Automatic documentation generation with GFM tables
- Array transformation for multi-value selections

## Integration Points

### Cross-Module Dependencies

#### TongPlace Creation Integration
```typescript
import { CreateTongPlaceBodyDto } from '../../tong-places/dto/create-tong-place.dto';
```

The transaction system serves as a wrapper around the standard TongPlace creation process, adding approval workflow capabilities.

#### Permission System Integration
The PERMISSION_STATE enum provides standardized state management across the entire permission system:
- Consistent state representation
- Shared validation logic
- Unified audit patterns

#### Pagination System Integration
```typescript
export class SearchCreateTongPlaceTransactionQueryDto extends PageNation
```

Inherits standard pagination capabilities for consistent API behavior across the platform.

### API Documentation Generation

#### Automatic Documentation
The DTOs leverage utility functions for dynamic documentation:

```typescript
${generateGFMTable([
  ['키', '설명 '],
  ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
])}
```

**Benefits:**
- **Dynamic Updates** - Documentation updates automatically with enum changes
- **Consistent Formatting** - Standardized table generation
- **Multi-language Support** - Korean/English descriptions

## Technical Specifications

### Validation Framework
- **Input Validation** - Class-validator decorators for all fields
- **Transformation** - Class-transformer for data normalization
- **Type Safety** - TypeScript enforcement at compile time
- **Runtime Validation** - NestJS validation pipe integration

### Performance Characteristics
- **Memory Efficiency** - DTO classes are lightweight data structures
- **Serialization** - Optimized for JSON API transport
- **Caching Friendly** - Immutable data structures where possible

### Error Handling
- **Validation Errors** - Detailed field-level error messages
- **Type Errors** - Compile-time prevention of type mismatches
- **Business Rule Validation** - Custom validators for complex rules

## Reconstruction Guidelines

### Adding New Transaction Types
When extending the transaction system:
1. **Follow Naming Convention** - Use action-resource pattern
2. **Implement Full CRUD** - Create, Find, Search, Update DTOs
3. **Document State Transitions** - Clearly define allowed state changes
4. **Add Validation Rules** - Comprehensive input validation

### Modifying State Machine
For state machine changes:
1. **Update PERMISSION_STATE Enum** - Add new states as needed
2. **Document Transitions** - Update DTO documentation
3. **Implement Validation** - Add business rule validation
4. **Test Edge Cases** - Verify all transition scenarios

### Performance Optimization
- **Query Optimization** - Add indexes for frequently searched fields
- **Pagination Tuning** - Optimize page sizes for response time
- **Caching Strategy** - Consider Redis caching for frequent lookups

## Domain Context

### TongPlace Creation Workflow
This DTO module supports the complex TongPlace creation approval workflow:

1. **Request Initiation** - Contractor submits creation parameters
2. **Parameter Serialization** - Creation data stored for later processing
3. **Review Process** - Admin/system reviews and approves/denies
4. **Execution** - Upon approval, parameters are deserialized and validated
5. **Audit Trail** - Complete history maintained for compliance

### Business Value
- **Controlled Creation** - Prevents unauthorized TongPlace creation
- **Audit Compliance** - Maintains complete transaction history
- **Quality Assurance** - Validates parameters before execution
- **Resource Management** - Enables quota and permission checking

### Stakeholder Benefits
- **Contractors** - Structured request process with status tracking
- **Administrators** - Efficient review and approval workflows
- **System** - Deferred execution prevents resource waste
- **Compliance** - Complete audit trail for regulatory requirements

## Related Components

### Entity Layer
- `CreateTongPlacesTransactionEntity` - Database representation

### Service Layer
- `CreateTongPlacesTransactionService` - Business logic implementation

### Controller Layer
- `CreateTongPlacesTransactionController` - API endpoint handlers

### Utils Layer
- Transaction processing utilities
- State transition handlers
- Validation helpers

---

*This documentation covers the DTO module for create-tong-places-transaction, focusing on the data structures that enable the sophisticated TongPlace creation approval workflow system.*