# TypeORM Types Documentation

## Overview
The `src/types/type-orm` directory contains TypeScript type definitions for TypeORM-related functionality within the HongTong API system. This P3 priority module provides utility types for database query operations across both MySQL and MongoDB databases.

## Purpose
This module defines TypeScript utility types for TypeORM query criteria, enabling type-safe handling of database query parameters in the dual database architecture (MySQL + MongoDB).

## Files

### criteria-type.ts
**Location**: `src/types/type-orm/criteria-type.ts`
**Purpose**: Defines a union type for TypeORM query criteria that supports both MySQL and MongoDB operations

#### Exported Types

```typescript
export type criteriaType =
  | string
  | string[]
  | number
  | number[]
  | Date
  | Date[]
  | ObjectId
  | ObjectId[]
  | any;
```

#### Type Definition Analysis

**criteriaType** - A union type that encompasses all possible query criteria types:

1. **string** - Single string value for text-based queries
2. **string[]** - Array of strings for IN operations or multiple text values
3. **number** - Single numeric value for numeric queries
4. **number[]** - Array of numbers for IN operations or multiple numeric values
5. **Date** - Single date value for temporal queries
6. **Date[]** - Array of dates for date range or multiple date queries
7. **ObjectId** - MongoDB ObjectId for document references
8. **ObjectId[]** - Array of ObjectIds for multiple document references
9. **any** - Fallback type for complex or unknown criteria

## Dependencies

### External Dependencies
- `typeorm/driver/mongodb/typings`
  - Imports: `ObjectId`
  - Purpose: Provides MongoDB ObjectId type for document database operations

### Internal Dependencies
None - this is a standalone utility type definition.

## Technical Architecture

### Database Architecture Integration
- **Dual Database Support**: Handles criteria for both MySQL (string, number, Date) and MongoDB (ObjectId) operations
- **Type Safety**: Provides compile-time type checking for query parameters
- **Flexibility**: Supports both single values and arrays for different query patterns

### Design Patterns
- **Union Type Pattern**: Combines multiple possible types into a single type
- **Database Agnostic**: Works with both relational and document database types
- **Query Builder Support**: Compatible with TypeORM's query builder functionality

## Usage Examples

```typescript
// String criteria
const stringCriteria: criteriaType = "contractor-uuid-123";
const stringArrayCriteria: criteriaType = ["uuid-1", "uuid-2", "uuid-3"];

// Numeric criteria
const numericCriteria: criteriaType = 42;
const numericArrayCriteria: criteriaType = [1, 2, 3, 4, 5];

// Date criteria
const dateCriteria: criteriaType = new Date('2024-01-01');
const dateRangeCriteria: criteriaType = [
  new Date('2024-01-01'),
  new Date('2024-12-31')
];

// MongoDB ObjectId criteria
const objectIdCriteria: criteriaType = new ObjectId("65f1a2b3c4d5e6f7a8b9c0d1");
const objectIdArrayCriteria: criteriaType = [
  new ObjectId("65f1a2b3c4d5e6f7a8b9c0d1"),
  new ObjectId("65f1a2b3c4d5e6f7a8b9c0d2")
];

// Complex criteria (fallback to any)
const complexCriteria: criteriaType = {
  $gte: new Date('2024-01-01'),
  $lte: new Date('2024-12-31')
};
```

## Integration Points

### Connected Modules
1. **Database Module** (`src/database/`)
   - Uses criteria types for MySQL query operations
   - TypeORM repository methods

2. **MongoDB Module** (`src/mongo-database/`)
   - Uses ObjectId criteria for document queries
   - Mongoose operations

3. **Handler Modules** (`src/handler/*/`)
   - All business logic modules use criteria types
   - Service layer query methods

4. **Utils Module** (`src/utils/`)
   - Query building utilities
   - Database operation helpers

## Business Logic

### Query Operations
- **Find Operations**: Single and multiple entity lookups
- **Filter Operations**: Array-based filtering for IN/NOT IN queries
- **Range Operations**: Date and numeric range queries
- **Reference Operations**: MongoDB document references via ObjectId

### Database Abstraction
- Provides consistent type interface across different database types
- Enables generic query functions that work with both MySQL and MongoDB
- Supports migration between database systems

## Technical Specifications

### File Structure
```
src/types/type-orm/
└── criteria-type.ts  (12 lines)
```

### Code Characteristics
- **Lines of Code**: 12
- **Complexity**: Low
- **Dependencies**: 1 external import (TypeORM)
- **Exports**: 1 union type definition

### Performance Considerations
- Zero runtime overhead (compile-time only)
- No performance impact on application
- Purely type-level code

## Development Guidelines

### Usage Best Practices
1. **Type Safety**: Always prefer specific types over `any` when possible
2. **Array Handling**: Use array types for IN/NOT IN operations
3. **Date Operations**: Use Date objects for temporal queries
4. **MongoDB Integration**: Use ObjectId for document references

### Extending the Type
When extending criteriaType:
1. Add new types to the union
2. Consider both MySQL and MongoDB compatibility
3. Maintain type safety
4. Document new type usage

## Reconstruction Guidelines

### Prerequisites
1. Ensure TypeORM is installed with MongoDB driver support
2. Verify MongoDB typings are available
3. Confirm TypeScript configuration supports union types

### Recreation Steps
1. Create `src/types/type-orm/` directory
2. Create `criteria-type.ts` file
3. Import `ObjectId` from TypeORM MongoDB driver
4. Define union type with all supported criteria types
5. Export the type for use across the application

### Testing
- Compile TypeScript to verify type definitions
- Test type usage in query operations
- Verify compatibility with both MySQL and MongoDB operations

## Security Considerations

### Type Safety Benefits
- Prevents injection attacks through type validation
- Ensures query parameters are of expected types
- Compile-time validation reduces runtime errors

### Limitations
- The `any` type reduces type safety
- Should be used sparingly and with proper validation
- Consider replacing `any` with specific types where possible

## Related Documentation
- [Database Module](../../database/README.md)
- [MongoDB Module](../../mongo-database/README.md)
- [System Architecture](../../../0.%20SYSTEM_ARCHITECTURE.md)
- [Tech Stack](../../../3.%20TECH_STACK.md)

---

*This documentation covers the TypeORM types module within the HongTong API system. The module provides essential type utilities for database query operations with support for both MySQL and MongoDB databases.*