# Agreements - Constants

## Overview
This directory contains constant definitions for the agreements module, specifically database query optimization constants. These constants define the default field selection patterns for Agreement entity queries, ensuring consistent data retrieval and performance optimization across the application.

## Component Architecture

### Constant Structure
```
AgreementDefaultSelect
├── Base Entity Fields (id, uuid, timestamps)
├── File Reference (fileUUID)
├── User Context (userUUID)
├── Resource Association (resource, resourcePermissionProfileUUID)
├── Agreement Type (type)
└── Agreement Data (agreementJson)
```

### Query Optimization Pattern
- **Selective Field Loading**: Only loads required fields to improve query performance
- **Consistent Selection**: Standardizes field selection across different query contexts
- **TypeORM Integration**: Uses TypeORM's `FindOptionsSelect` for type safety

## File Analysis

### agreement.default-select.ts:1-17
This file defines the default field selection constant for Agreement entity queries.

**Key Features:**
- **Type Safety**: Uses TypeORM's `FindOptionsSelect<Agreement>` for compile-time validation
- **Complete Field Coverage**: Includes all essential Agreement entity fields
- **Performance Optimization**: Enables selective field loading to reduce query overhead
- **Consistency**: Ensures uniform field selection across different service methods

**Constant Definition:**
```typescript
export const AgreementDefaultSelect: FindOptionsSelect<Agreement> = {
  id: true,                              // Primary key
  uuid: true,                            // Unique identifier
  createdAt: true,                       // Creation timestamp
  updatedAt: true,                       // Last update timestamp
  deletedAt: true,                       // Soft deletion timestamp
  fileUUID: true,                        // Associated file reference
  userUUID: true,                        // User who created/signed agreement
  resource: true,                        // Resource type this agreement applies to
  resourcePermissionProfileUUID: true,   // Permission profile association
  type: true,                            // Agreement type (terms, privacy, etc.)
  agreementJson: true,                   // Agreement content in JSON format
};
```

## Dependencies

### Internal Dependencies
- `../entities/agreement.entity` - Agreement entity definition for type safety

### External Dependencies
- `typeorm` - TypeORM's `FindOptionsSelect` type for query optimization

## Business Logic

### Query Optimization Strategy
This constant implements a performance optimization pattern:

1. **Selective Loading**: Only loads explicitly required fields
2. **Consistent Queries**: Standardizes field selection across all Agreement queries
3. **Type Safety**: Ensures selected fields exist on the Agreement entity
4. **Maintenance**: Centralizes field selection logic for easier maintenance

### Field Selection Logic
The constant includes all core Agreement fields:
- **Base Fields**: Standard entity fields (id, uuid, timestamps)
- **Reference Fields**: External entity references (fileUUID, userUUID, resourcePermissionProfileUUID)
- **Business Fields**: Agreement-specific data (resource, type, agreementJson)
- **Audit Fields**: Tracking fields for compliance and debugging

## Integration Points

### Service Layer Integration
```typescript
// Usage in service methods
async findAgreements(criteria: FindAgreementDto): Promise<Agreement[]> {
  return this.agreementRepository.find({
    select: AgreementDefaultSelect,
    where: criteria,
  });
}
```

### Repository Pattern
- **Consistent Queries**: All repository methods use the same field selection
- **Performance Benefits**: Reduces data transfer and memory usage
- **Type Safety**: TypeScript ensures selected fields are valid

### Query Performance
- **Reduced Payload**: Only loads necessary fields
- **Network Efficiency**: Minimizes data transfer between database and application
- **Memory Optimization**: Reduces memory footprint of loaded entities

## Technical Specifications

### TypeORM Field Selection
```typescript
interface FindOptionsSelect<Entity> {
  [P in keyof Entity]?: boolean | FindOptionsSelect<Entity[P]>;
}
```

### Agreement Entity Fields
Based on the constant definition, the Agreement entity includes:
- **id**: Primary key (number)
- **uuid**: Unique identifier (string)
- **createdAt**: Creation timestamp (Date)
- **updatedAt**: Last update timestamp (Date)
- **deletedAt**: Soft deletion timestamp (Date, nullable)
- **fileUUID**: Associated file reference (string)
- **userUUID**: User identifier (string)
- **resource**: Resource type (enum/string)
- **resourcePermissionProfileUUID**: Permission profile reference (string)
- **type**: Agreement type (enum/string)
- **agreementJson**: Agreement content (JSON)

## Usage Patterns

### Service Method Integration
```typescript
// Basic query with default selection
const agreements = await this.agreementRepository.find({
  select: AgreementDefaultSelect,
  where: { userUUID: userId },
});

// Complex query with default selection
const agreementsByType = await this.agreementRepository.find({
  select: AgreementDefaultSelect,
  where: { type: agreementType, resource: resourceType },
  order: { createdAt: 'DESC' },
});
```

### Custom Selection Extensions
```typescript
// Extended selection for specific use cases
const ExtendedAgreementSelect = {
  ...AgreementDefaultSelect,
  // Add related entity fields if needed
  file: { name: true, url: true },
  user: { name: true, email: true },
};
```

## Reconstruction Guidelines

### Constant Recreation
1. **Entity Analysis**: Examine Agreement entity to identify all fields
2. **Field Selection**: Include all business-critical fields
3. **Type Safety**: Use TypeORM's `FindOptionsSelect<Agreement>` type
4. **Performance**: Balance between completeness and query performance

### Best Practices
```typescript
// Template for default select constants
export const EntityDefaultSelect: FindOptionsSelect<EntityType> = {
  // Base entity fields
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  
  // Entity-specific fields
  specificField1: true,
  specificField2: true,
  
  // Reference fields
  foreignKeyUUID: true,
  relationshipId: true,
};
```

### Maintenance Considerations
- **Field Additions**: Update constant when new fields are added to entity
- **Performance Monitoring**: Monitor query performance and adjust field selection
- **Documentation**: Update documentation when field purposes change
- **Testing**: Ensure all selected fields are actually used in business logic

### Key Considerations
- **Performance Impact**: Consider the cost of loading each field
- **Business Requirements**: Ensure all necessary fields are included
- **Type Safety**: Leverage TypeScript for compile-time validation
- **Consistency**: Use the same selection pattern across all service methods
- **Maintenance**: Centralize field selection logic for easier updates
- **Testing**: Verify that selected fields meet all use case requirements

This constant system is classified as **P2 (Supporting Module)** in the system architecture, providing essential query optimization infrastructure for the agreements module while maintaining consistency with the overall system design patterns.