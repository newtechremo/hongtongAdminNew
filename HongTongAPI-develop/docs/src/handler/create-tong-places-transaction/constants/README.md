# Create TongPlaces Transaction Constants Module

## Overview

The constants module for create-tong-places-transaction provides standardized field selection configurations for TypeORM queries. This module ensures consistent data retrieval patterns when querying CreateTongPlacesTransactionEntity across the application.

## Technical Architecture

### File Structure
```
constants/
└── create-tong-places-transaction.default-select.ts
```

### Core Implementation

#### Default Select Configuration
**File:** `create-tong-places-transaction.default-select.ts`

```typescript
export const CreateTongPlacesTransactionDefaultSelect: FindOptionsSelect<CreateTongPlacesTransactionEntity>
```

This constant defines the standard set of fields to retrieve when querying CreateTongPlacesTransactionEntity records, providing consistent data access patterns across all services.

## Dependencies

### Internal Dependencies
- `../entities/create-tong-places-transaction.entity` - References the entity type for type safety

### External Dependencies
- `typeorm` - Uses FindOptionsSelect type for query field selection

## Core Implementation Details

### Selected Fields Configuration

The default select includes all essential fields for TongPlace creation transaction tracking:

#### Core Transaction Fields
- `uuid` - Unique identifier for the transaction
- `allowState` - Current approval state of the transaction
- `allowStateSorting` - Sorting value for state-based queries
- `createParams` - JSON configuration parameters for TongPlace creation

#### Timeline Fields
- `allowedAt` - Timestamp when transaction was approved
- `deniedAt` - Timestamp when transaction was denied
- `createdAt` - Transaction creation timestamp
- `updatedAt` - Last modification timestamp

#### Actor References
- `requesterUUID` - UUID of user who initiated the transaction
- `reviewerUUID` - UUID of user who reviewed/approved the transaction
- `contractorUUID` - UUID of contractor associated with the transaction

## Business Logic and Rules

### Query Optimization Strategy
The default select pattern ensures:
1. **Consistent Performance** - Always retrieves the same set of fields
2. **Security** - Excludes sensitive fields that might exist but aren't needed
3. **Type Safety** - Enforced through TypeScript typing
4. **Maintainability** - Centralized field selection logic

### State Management Integration
The inclusion of both `allowState` and `allowStateSorting` supports:
- State-based filtering operations
- Efficient sorting by approval status
- Workflow tracking capabilities

### Audit Trail Support
Timeline fields (`allowedAt`, `deniedAt`, `createdAt`, `updatedAt`) enable:
- Complete transaction history tracking
- Performance monitoring
- Compliance reporting

## Integration Points

### Service Layer Integration
Services use this constant for consistent data retrieval:
```typescript
// Example usage in service methods
const transaction = await repository.findOne({
  select: CreateTongPlacesTransactionDefaultSelect,
  where: { uuid: transactionUUID }
});
```

### Cross-Module Dependencies
This constant is likely used by:
- `CreateTongPlacesTransactionService` - Core business logic
- `CreateTongPlacesTransactionController` - API endpoints
- Related permission and approval services

## Technical Specifications

### Type Safety
- **Input Type:** `FindOptionsSelect<CreateTongPlacesTransactionEntity>`
- **Return Type:** Configured field selection object
- **Validation:** Compile-time type checking through TypeScript

### Performance Characteristics
- **Memory:** Minimal footprint - simple object literal
- **Query Impact:** Reduces data transfer by selecting only required fields
- **Caching:** Static constant, no runtime computation required

## Reconstruction Guidelines

### Adding New Fields
When adding fields to the entity:
1. Update the default select if the field should be included in standard queries
2. Consider whether the field contains sensitive data
3. Evaluate performance impact of additional field selection

### Modifying Selection Strategy
For changes to field selection:
1. Analyze impact on existing service methods
2. Ensure backward compatibility
3. Update related query patterns consistently

### Testing Strategy
- Unit tests should verify field selection completeness
- Integration tests should validate query performance
- Type tests should ensure entity compatibility

## Domain Context

### TongPlace Creation Workflow
This module supports the complex workflow of TongPlace (현장) creation:
1. **Transaction Initiation** - Contractor requests TongPlace creation
2. **Parameter Storage** - Creation parameters stored in `createParams`
3. **Review Process** - Transaction goes through approval workflow
4. **State Tracking** - Progress tracked through `allowState` and timestamps

### Business Value
- **Workflow Management** - Enables structured TongPlace creation process
- **Audit Compliance** - Maintains complete transaction history
- **Performance Optimization** - Ensures efficient data retrieval patterns
- **Data Consistency** - Standardizes field access across services

## Related Components

### Entity Layer
- `CreateTongPlacesTransactionEntity` - Main entity definition

### Service Layer
- `CreateTongPlacesTransactionService` - Business logic implementation

### DTO Layer
- Transaction DTOs that may reference these selected fields

### Utils Layer
- Query utilities that may leverage this selection pattern

---

*This documentation covers the constants module for create-tong-places-transaction, focusing on the standardized field selection patterns used throughout the TongPlace creation workflow.*