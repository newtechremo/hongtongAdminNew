# MongoDB Validators Documentation

## Component Overview
**Path**: `./src/mongo-database/utils/validators/`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**Files**: 1  
**Purpose**: MongoDB Schema Property Validation Utilities

This component provides a centralized collection of custom validation functions specifically designed for MongoDB schema properties in the 현장통 (HongTong) API system. As a P0 priority component, it forms critical infrastructure that ensures data integrity across all MongoDB operations.

## Technical Architecture

### Module Structure
```
validators/
└── schema-property-validators.ts    # Core validation utilities
```

### Core Implementation Pattern
The validators follow a consistent functional pattern optimized for Mongoose schema integration:

```typescript
export const validatorName = {
  validator: function (value: Type) {
    // Validation logic
    return boolean;
  },
  message: (props: any) => `Error message with ${props.value}`,
} as const;
```

## Detailed Component Analysis

### 1. UUID Version 4 Validator (`uuidValidator`)

**Location**: `schema-property-validators.ts:3-8`

```typescript
export const uuidValidator = {
  validator: function (v: string) {
    return isUUID(v, 4);
  },
  message: (props: any) => `${props.value} is not a valid uuid version 4`,
} as const;
```

**Purpose**: Validates UUID version 4 format for MongoDB document identifiers

**Technical Details**:
- **Dependency**: Uses `isUUID` from `class-validator` library
- **Validation**: Specifically validates UUID version 4 format
- **Return Type**: `const` assertion for type safety
- **Error Handling**: Provides descriptive error message with actual value

**Integration Pattern**:
```typescript
// In MongoDB schema definition
const schema = new Schema({
  contractorUUID: {
    type: String,
    required: true,
    validate: uuidValidator
  }
});
```

**Use Cases**:
- ContractorSchema references to MySQL entities
- PartnerCompanySchema foreign key validation
- TongPlaceSchema identifier validation
- Cross-database referential integrity

### 2. Array Length Validator (`arrayLengthValidator`)

**Location**: `schema-property-validators.ts:10-18`

```typescript
export const arrayLengthValidator = <T>(maxLength: number) => {
  return {
    validator: function (v: T[]) {
      return v.length <= maxLength;
    },
    message: (props: any) =>
      `${props.value} exceeds the maximum length of ${maxLength}`,
  };
};
```

**Purpose**: Generic factory function for maximum array length validation

**Technical Details**:
- **Generic Type**: `<T>` allows validation of any array type
- **Factory Pattern**: Returns validator object configured with specific max length
- **Closure**: Captures `maxLength` parameter in validator function
- **Type Safety**: TypeScript generic ensures array element type consistency

**Configuration Examples**:
```typescript
// For attachment arrays
const maxAttachments = arrayLengthValidator<FileDocument>(10);

// For risk category arrays
const maxRiskCategories = arrayLengthValidator<RiskCategory>(50);
```

**Integration Pattern**:
```typescript
const schema = new Schema({
  attachments: {
    type: [FileSchema],
    validate: arrayLengthValidator<FileDocument>(10)
  }
});
```

### 3. Array Min-Max Length Validator (`arrayMinMaxLengthValidator`)

**Location**: `schema-property-validators.ts:19-30`

```typescript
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

**Purpose**: Generic factory function for minimum and maximum array length validation

**Technical Details**:
- **Dual Constraints**: Validates both minimum and maximum array length
- **Generic Type**: `<T>` supports any array element type
- **Factory Pattern**: Configurable with both min and max parameters
- **Comprehensive Validation**: Single validator handles range validation
- **Error Message**: Descriptive message includes both constraints

**Configuration Examples**:
```typescript
// For required attachment collections (1-5 items)
const requiredAttachments = arrayMinMaxLengthValidator<Document>(1, 5);

// For team member arrays (2-20 members)
const teamMembers = arrayMinMaxLengthValidator<TeamMember>(2, 20);
```

## Dependencies

### External Dependencies
- **class-validator**: `^0.14.0`
  - Used by: `uuidValidator`
  - Function: `isUUID(value, version)`
  - Purpose: Industry-standard UUID validation

### Internal Dependencies
- **None**: This is a utility module with no internal dependencies
- **Usage**: Consumed by MongoDB schema definitions throughout the system

## Integration Points

### 1. MongoDB Schema Integration
All validators are designed for direct integration with Mongoose schema definitions:

```typescript
import { uuidValidator, arrayLengthValidator } from '../validators/schema-property-validators';

const AnnouncementSchema = new Schema({
  contractorUUID: {
    type: String,
    required: false,
    validate: uuidValidator
  },
  attachments: {
    type: [FileSchema],
    validate: arrayLengthValidator<FileDocument>(10)
  }
});
```

### 2. Cross-Database Referential Integrity
The `uuidValidator` ensures MongoDB documents correctly reference MySQL entities:

```typescript
// MongoDB Document → MySQL Entity Reference
{
  contractorUUID: "123e4567-e89b-12d3-a456-426614174000", // Validated
  partnerCompanyUUID: "234e5678-e89b-12d3-a456-426614174001" // Validated
}
```

### 3. Business Logic Validation
Array validators enforce business rules across document collections:

```typescript
// Safety Education Documents
riskCategories: { // Min 1, Max 20 risk categories per document
  type: [RiskCategorySchema],
  validate: arrayMinMaxLengthValidator<RiskCategory>(1, 20)
}

// File Attachments
attachments: { // Max 10 files per document
  type: [FileSchema], 
  validate: arrayLengthValidator<FileDocument>(10)
}
```

## Business Logic & Rules

### 1. UUID Validation Rules
- **Format**: Must be valid UUID version 4
- **Purpose**: Ensures referential integrity between MongoDB and MySQL
- **Critical Systems**: All cross-database references
- **Failure Impact**: Data inconsistency, broken foreign key relationships

### 2. Array Length Rules
- **Maximum Limits**: Prevent excessive data storage and performance issues
- **Business Constraints**: Enforce document structure limits
- **Resource Management**: Control memory usage and query performance
- **User Experience**: Prevent overwhelming UI with too many items

### 3. Range Validation Rules
- **Minimum Requirements**: Ensure required data presence
- **Maximum Limits**: Prevent system overload
- **Business Logic**: Enforce meaningful data relationships
- **Data Quality**: Maintain consistent document structure

## Technical Specifications

### 1. Performance Characteristics
- **Validation Speed**: O(1) for UUID, O(1) for array length
- **Memory Usage**: Minimal (function closures only)
- **CPU Impact**: Negligible validation overhead
- **Scalability**: Stateless validators scale horizontally

### 2. Error Handling Strategy
- **Descriptive Messages**: Include actual value in error message
- **Type Safety**: TypeScript ensures compile-time validation
- **Mongoose Integration**: Native error handling through Mongoose
- **Debugging Support**: Clear error messages for development

### 3. Type Safety Implementation
```typescript
// Compile-time type checking
const validator = arrayLengthValidator<FileDocument>(10);
// TypeScript ensures only FileDocument[] can be validated

// Runtime type safety through Mongoose schema
const schema = new Schema({
  files: {
    type: [FileSchema], // Schema-level type enforcement
    validate: validator  // Runtime validation
  }
});
```

## Reconstruction Guidelines

### 1. Adding New Validators
```typescript
// Pattern for new validators
export const newValidator = <T>(param: Type) => {
  return {
    validator: function (v: T) {
      // Validation logic
      return boolean;
    },
    message: (props: any) => `Error message with ${props.value}`,
  };
};
```

### 2. Extending Existing Validators
```typescript
// Enhanced UUID validator with custom versions
export const customUuidValidator = (version: number = 4) => {
  return {
    validator: function (v: string) {
      return isUUID(v, version);
    },
    message: (props: any) => `${props.value} is not a valid uuid version ${version}`,
  };
};
```

### 3. Complex Validation Patterns
```typescript
// Conditional validation based on document state
export const conditionalArrayValidator = <T>(
  condition: (doc: any) => boolean,
  minLength: number,
  maxLength: number
) => {
  return {
    validator: function (v: T[]) {
      if (!condition(this)) return true; // Skip validation if condition not met
      return v.length >= minLength && v.length <= maxLength;
    },
    message: (props: any) => `Conditional validation failed for ${props.value}`,
  };
};
```

### 4. Testing Strategy
```typescript
// Unit test structure
describe('schema-property-validators', () => {
  describe('uuidValidator', () => {
    it('should validate correct UUID v4', () => {
      const result = uuidValidator.validator('123e4567-e89b-12d3-a456-426614174000');
      expect(result).toBe(true);
    });

    it('should reject invalid UUID', () => {
      const result = uuidValidator.validator('invalid-uuid');
      expect(result).toBe(false);
    });
  });

  describe('arrayLengthValidator', () => {
    it('should validate array within limit', () => {
      const validator = arrayLengthValidator<string>(3);
      const result = validator.validator(['a', 'b', 'c']);
      expect(result).toBe(true);
    });
  });
});
```

## Critical Infrastructure Role

As a P0 priority component, this validator module is essential for:

1. **Data Integrity**: Ensures all MongoDB documents maintain referential integrity with MySQL entities
2. **System Stability**: Prevents invalid data from causing system failures
3. **Performance**: Validates data at the schema level before database operations
4. **Security**: Prevents injection attacks through validated UUID formats
5. **Scalability**: Enables consistent validation across all MongoDB operations

## System Integration Context

This component integrates with:
- **All MongoDB Schemas**: Every schema in the system uses these validators
- **Cross-Database Operations**: Critical for dual-database architecture integrity
- **Business Logic**: Enforces domain-specific constraints
- **Error Handling**: Provides consistent error messages across the system
- **API Validation**: Works in conjunction with DTO validators for complete validation coverage

✅ **Created documentation**: `./docs/src/mongo-database/utils/validators/README.md`