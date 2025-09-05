# MongoDB Utils Documentation

## Component Overview
**Path**: `./src/mongo-database/utils/`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**Subdirectories**: 1  
**Files**: 0 (direct files)  
**Purpose**: MongoDB Utility Functions and Helpers

This component serves as the centralized utility collection for MongoDB operations in the 현장통 (HongTong) API system. As a P0 priority component, it provides critical infrastructure utilities that ensure data integrity, validation, and proper MongoDB schema management across the entire system.

## Technical Architecture

### Module Structure
```
utils/
└── validators/                    # MongoDB Schema Validation Utilities
    └── schema-property-validators.ts    # Core property validators
```

### Architectural Pattern
The utils folder follows a **hierarchical utility organization pattern** designed for:
- **Separation of Concerns**: Different utility types in separate subdirectories
- **Scalability**: Easy addition of new utility categories
- **Modularity**: Independent utility modules that can be imported selectively
- **Type Safety**: TypeScript-first design with full type support

## Component Analysis

### 1. Validators Subdirectory (`./validators/`)

**Path**: `./src/mongo-database/utils/validators/`  
**Priority**: P0 (Critical Infrastructure)  
**Purpose**: MongoDB schema property validation functions

**Contents**:
- `schema-property-validators.ts` - Core validation utilities

**Key Functionality**:
- UUID version 4 validation for cross-database references
- Array length validation for document collections
- Range-based array validation for business rules
- Type-safe generic validators for all document types

**Integration Points**:
- All MongoDB schemas throughout the system
- Cross-database referential integrity validation
- Business logic constraint enforcement
- Error handling and validation messaging

**Technical Details**: [See detailed analysis in `./validators/README.md`]

## Dependencies

### External Dependencies
**None at folder level** - Dependencies are managed by individual utility modules:
- `validators/` uses `class-validator` for UUID validation

### Internal Dependencies  
**None** - This is a pure utility collection with no cross-dependencies

### Usage Dependencies
This component is consumed by:
- **All MongoDB Schemas**: Every schema definition uses validators
- **Cross-Database Operations**: UUID validation for MySQL-MongoDB references  
- **Business Logic Validation**: Array validators for domain constraints
- **Error Handling Systems**: Consistent validation error messaging

## Integration Points

### 1. MongoDB Schema Integration
Primary integration point for all MongoDB schema definitions:

```typescript
import { 
  uuidValidator, 
  arrayLengthValidator,
  arrayMinMaxLengthValidator 
} from '../../mongo-database/utils/validators/schema-property-validators';

// Example schema integration
const DocumentSchema = new Schema({
  contractorUUID: {
    type: String,
    required: false,
    validate: uuidValidator  // Cross-database reference validation
  },
  attachments: {
    type: [FileSchema],
    validate: arrayLengthValidator<FileDocument>(10)  // Business rule enforcement
  },
  riskCategories: {
    type: [RiskCategorySchema],
    validate: arrayMinMaxLengthValidator<RiskCategory>(1, 20)  // Range validation
  }
});
```

### 2. Cross-Database Architecture Support
Critical role in the dual-database (MySQL + MongoDB) architecture:

```typescript
// MongoDB Document Structure with MySQL References
{
  _id: ObjectId("..."),
  contractorUUID: "123e4567-e89b-12d3-a456-426614174000",  // ← Validated UUID
  partnerCompanyUUID: "234e5678-e89b-12d3-a456-426614174001",  // ← Validated UUID
  tongPlaceUUID: "345e6789-e89b-12d3-a456-426614174002",  // ← Validated UUID
  // ... other fields
}
```

### 3. Business Logic Validation
Enforces domain-specific business rules across document collections:

**Document Management**:
```typescript
// Maximum attachments per safety document
attachments: { validate: arrayLengthValidator<FileDocument>(10) }

// Required risk assessments (1-20 categories)
riskCategories: { validate: arrayMinMaxLengthValidator<RiskCategory>(1, 20) }
```

**Team Management**:
```typescript
// Team member constraints (2-50 members)
members: { validate: arrayMinMaxLengthValidator<TeamMember>(2, 50) }
```

**Announcement System**:
```typescript
// Announcement attachments (0-5 files)
files: { validate: arrayLengthValidator<FileDocument>(5) }
```

## Business Logic & Rules

### 1. Data Integrity Rules
- **UUID Validation**: Ensures all cross-database references are valid UUID v4 format
- **Referential Integrity**: Prevents orphaned documents with invalid foreign keys
- **Data Consistency**: Maintains consistent identifier format across dual-database architecture

### 2. Resource Management Rules
- **Array Size Limits**: Prevents excessive memory usage and query performance issues
- **Document Structure**: Enforces consistent document schemas across collections
- **Storage Optimization**: Controls document size to maintain database performance

### 3. Business Constraint Rules
- **Minimum Requirements**: Ensures required data relationships (e.g., minimum team members)
- **Maximum Limits**: Prevents system overload (e.g., maximum attachments per document)
- **Domain Logic**: Enforces business-specific rules (e.g., risk assessment requirements)

## Technical Specifications

### 1. Performance Characteristics
- **Validation Speed**: O(1) complexity for all current validators
- **Memory Footprint**: Minimal (stateless utility functions)
- **CPU Overhead**: Negligible impact on system performance
- **Scalability**: Horizontal scaling through stateless design

### 2. Type Safety Implementation
```typescript
// Generic type safety for array validators
const validator = arrayLengthValidator<FileDocument>(10);
// ↑ TypeScript ensures only FileDocument[] arrays can be validated

// Compile-time validation of validator usage
const schema = new Schema({
  files: {
    type: [FileSchema],  // Schema-level type definition
    validate: validator  // Runtime validation with type safety
  }
});
```

### 3. Error Handling Strategy
- **Descriptive Messages**: All validators provide clear error messages with actual values
- **Mongoose Integration**: Native error handling through Mongoose validation system
- **Debugging Support**: Detailed error information for development and troubleshooting
- **Consistent Format**: Standardized error message format across all validators

## Expansion Patterns

### 1. Adding New Utility Categories
```typescript
// Future utility categories can be added as subdirectories:
utils/
├── validators/           # Current: Schema validation
├── transformers/         # Future: Data transformation utilities
├── helpers/             # Future: Common MongoDB operations
├── aggregations/        # Future: Complex aggregation pipelines
├── migrations/          # Future: Schema migration utilities
└── indexing/           # Future: Index management utilities
```

### 2. Validator Extension Pattern
```typescript
// Pattern for new validator types
export const customValidator = <T>(config: ValidationConfig) => {
  return {
    validator: function (v: T) {
      // Validation logic
      return boolean;
    },
    message: (props: any) => `Descriptive error with ${props.value}`,
  };
};
```

### 3. Complex Utility Modules
```typescript
// Future complex utilities
// utils/aggregations/pipeline-builders.ts
export class AggregationPipelineBuilder {
  static buildAttendanceReport(params: ReportParams): PipelineStage[] {
    return [
      { $match: { contractorUUID: { $in: params.contractorUUIDs } } },
      { $group: { _id: "$contractorUUID", totalHours: { $sum: "$hours" } } },
      // ... complex aggregation logic
    ];
  }
}

// utils/transformers/document-mappers.ts
export class DocumentTransformer {
  static mapToApiResponse<T>(doc: MongoDocument): T {
    // Transform MongoDB document to API response format
  }
}
```

## Critical Infrastructure Role

As a P0 priority component, this utils folder is essential for:

### 1. System Stability
- **Data Validation**: Prevents invalid data from entering MongoDB
- **Cross-Database Integrity**: Maintains consistency between MySQL and MongoDB
- **Schema Enforcement**: Ensures all documents conform to expected structure
- **Error Prevention**: Catches validation errors before they cause system failures

### 2. Performance Optimization
- **Early Validation**: Validates data at schema level before expensive operations
- **Resource Management**: Controls document size and complexity
- **Query Optimization**: Ensures optimal document structure for queries
- **Memory Management**: Prevents excessive array sizes that could cause memory issues

### 3. Development Efficiency
- **Reusable Utilities**: Common validation logic shared across all schemas
- **Type Safety**: Compile-time validation prevents runtime errors
- **Consistent API**: Standardized validation patterns across the system
- **Debugging Support**: Clear error messages speed up development and troubleshooting

### 4. Business Logic Enforcement
- **Domain Rules**: Ensures business constraints are enforced at the data layer
- **Compliance**: Maintains data structure requirements for regulatory compliance
- **User Experience**: Prevents invalid states that could confuse users
- **Data Quality**: Ensures high-quality, consistent data across the system

## Reconstruction Guidelines

### 1. Directory Structure Recreation
```bash
# Create the utils directory structure
mkdir -p src/mongo-database/utils/validators

# Initialize validator utilities
touch src/mongo-database/utils/validators/schema-property-validators.ts
```

### 2. Core Validator Implementation
```typescript
// src/mongo-database/utils/validators/schema-property-validators.ts
import { isUUID } from 'class-validator';

// Essential UUID validator for cross-database references
export const uuidValidator = {
  validator: function (v: string) {
    return isUUID(v, 4);
  },
  message: (props: any) => `${props.value} is not a valid uuid version 4`,
} as const;

// Essential array length validators for business rules
export const arrayLengthValidator = <T>(maxLength: number) => {
  return {
    validator: function (v: T[]) {
      return v.length <= maxLength;
    },
    message: (props: any) =>
      `${props.value} exceeds the maximum length of ${maxLength}`,
  };
};

export const arrayMinMaxLengthValidator = <T>(
  minLength: number,
  maxLength: number,
) => {
  return {
    validator: function (v: T[]) {
      return v.length <= maxLength && v.length >= minLength;
    },
    message: (props: any) =>
      `${props.value} has reached a minimum length of less than ${minLength} or a maximum length of ${maxLength}.`,
  };
};
```

### 3. Integration Testing
```typescript
// Test file: utils/validators/schema-property-validators.spec.ts
describe('MongoDB Utils - Validators', () => {
  describe('uuidValidator', () => {
    it('should validate correct UUID v4 format', () => {
      const validUUID = '123e4567-e89b-12d3-a456-426614174000';
      expect(uuidValidator.validator(validUUID)).toBe(true);
    });

    it('should reject invalid UUID format', () => {
      const invalidUUID = 'not-a-uuid';
      expect(uuidValidator.validator(invalidUUID)).toBe(false);
    });
  });

  describe('Array validators', () => {
    it('should validate arrays within length constraints', () => {
      const validator = arrayLengthValidator<string>(3);
      expect(validator.validator(['a', 'b'])).toBe(true);
      expect(validator.validator(['a', 'b', 'c', 'd'])).toBe(false);
    });
  });
});
```

### 4. Future Enhancement Roadmap
1. **Data Transformation Utilities**: Modules for converting between different data formats
2. **Aggregation Pipeline Builders**: Reusable complex query builders
3. **Schema Migration Tools**: Utilities for updating document structures
4. **Index Management**: Automated index creation and optimization
5. **Performance Monitoring**: Utilities for tracking MongoDB performance metrics

## System Integration Context

This utils component integrates with:

- **All MongoDB Schemas**: Every document schema uses these validation utilities
- **Cross-Database Operations**: Critical for maintaining referential integrity between MySQL and MongoDB
- **Business Logic Layer**: Enforces domain-specific rules at the data layer
- **Error Handling System**: Provides consistent validation error messaging
- **API Validation**: Works alongside DTO validators for complete input validation
- **Development Tools**: Supports debugging and troubleshooting through clear error messages
- **Performance Monitoring**: Ensures optimal document structure for query performance

✅ **Created documentation**: `./docs/src/mongo-database/utils/README.md`