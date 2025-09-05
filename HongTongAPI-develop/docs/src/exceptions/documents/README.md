# Document Exception Handler Module

## Overview

The `src/exceptions/documents` module provides specialized exception classes for document-related error handling, specifically focusing on Risk Assessment document modification operations. This module is part of the critical infrastructure (P0 priority) for ensuring robust error handling in document management workflows.

## Architecture

### Module Structure
```
src/exceptions/documents/
└── modify-risk-assessment.error.ts    # Risk assessment modification errors
```

### Component Classification
- **Type**: Error Handling Module
- **Priority**: P0 (Critical Infrastructure)
- **Domain**: Document Management
- **Framework**: Native TypeScript Error Classes

## Technical Implementation

### Error Class Hierarchy

```typescript
Error (Built-in)
└── ModifyRiskAssessmentError
    ├── InitializeConflictError
    └── NotInitializedError
```

### Core Classes

#### ModifyRiskAssessmentError
- **Purpose**: Base error class for risk assessment modification operations
- **Type**: Abstract base class extending native Error
- **Usage**: Parent class for specific risk assessment errors

**Implementation:**
```typescript
export class ModifyRiskAssessmentError extends Error {}
```

#### InitializeConflictError
- **Purpose**: Thrown when attempting to initialize a model that has already been initialized
- **Type**: Concrete error class
- **Trigger**: Duplicate model initialization attempts
- **Message**: "ModifyRiskAssessmentMongoDBDocumentBaseDto: model must be called once"

**Technical Details:**
- Prevents multiple model initializations
- Ensures singleton-like behavior for document models
- Critical for MongoDB document consistency

**Implementation:**
```typescript
export class InitializeConflictError extends ModifyRiskAssessmentError {
  message = 'ModifyRiskAssessmentMongoDBDocumentBaseDto: model must be called once';
}
```

#### NotInitializedError
- **Purpose**: Thrown when attempting to access document before model initialization
- **Type**: Concrete error class
- **Trigger**: Accessing getDocument() before setting model
- **Message**: "ModifyRiskAssessmentMongoDBDocumentBaseDto: getDocument must be executed after setting the model."

**Technical Details:**
- Enforces proper initialization sequence
- Prevents null pointer exceptions
- Ensures document operations follow correct lifecycle

**Implementation:**
```typescript
export class NotInitializedError extends ModifyRiskAssessmentError {
  message = 'ModifyRiskAssessmentMongoDBDocumentBaseDto: getDocument must be executed after setting the model.';
}
```

## Integration Points

### Related Components
Based on error messages and naming patterns, this module integrates with:

1. **ModifyRiskAssessmentMongoDBDocumentBaseDto**
   - Location: Likely in `src/handler/documents/dto/`
   - Purpose: Base DTO for risk assessment document modifications
   - Methods: `model()`, `getDocument()`

2. **Document Management System**
   - Module: `src/handler/documents/`
   - Purpose: Core document handling functionality
   - Integration: Error handling for MongoDB document operations

3. **Risk Assessment Workflow**
   - Module: Risk assessment within documents domain
   - Purpose: Workplace safety risk evaluation
   - Integration: Document lifecycle management

### Dependencies

#### Internal Dependencies
- **Base Error Class**: Extends native JavaScript `Error`
- **Document DTOs**: Used by ModifyRiskAssessmentMongoDBDocumentBaseDto
- **MongoDB Operations**: Error handling for document state management

#### External Dependencies
- **MongoDB/Mongoose**: Document database operations
- **TypeScript**: Static typing and class inheritance

## Business Logic

### Error Scenarios

#### 1. Model Initialization Conflict
**Scenario**: Developer attempts to call `model()` method multiple times
```typescript
// Triggers InitializeConflictError
dto.model(riskAssessmentModel);
dto.model(anotherModel); // Error thrown here
```

**Business Impact**:
- Prevents data corruption
- Ensures document consistency
- Maintains singleton pattern for model references

#### 2. Premature Document Access
**Scenario**: Developer attempts to access document before initialization
```typescript
// Triggers NotInitializedError
const document = dto.getDocument(); // Error thrown if model not set
```

**Business Impact**:
- Prevents null reference errors
- Enforces proper workflow sequence
- Ensures document operations are valid

### Risk Assessment Context

Risk Assessment documents are critical for workplace safety compliance:
- **Legal Requirement**: Mandatory for construction sites
- **Safety Impact**: Identifies workplace hazards
- **Compliance**: Required for TongPlace operations
- **Data Integrity**: Must maintain consistent state throughout modification

## Usage Patterns

### Exception Handling Pattern
```typescript
try {
  // Risk assessment modification operations
  await riskAssessmentDto.model(model);
  const document = await riskAssessmentDto.getDocument();
} catch (error) {
  if (error instanceof InitializeConflictError) {
    // Handle duplicate initialization
    logger.error('Model already initialized', error);
  } else if (error instanceof NotInitializedError) {
    // Handle premature access
    logger.error('Document accessed before initialization', error);
  } else if (error instanceof ModifyRiskAssessmentError) {
    // Handle other risk assessment errors
    logger.error('Risk assessment modification failed', error);
  }
  throw error;
}
```

### Service Integration Pattern
```typescript
// In documents.service.ts
async modifyRiskAssessment(params: ModifyRiskAssessmentDto) {
  try {
    const dto = new ModifyRiskAssessmentMongoDBDocumentBaseDto();
    dto.model(this.riskAssessmentModel);
    return await dto.getDocument();
  } catch (error) {
    if (error instanceof ModifyRiskAssessmentError) {
      throw new BadRequestException({
        message: 'Risk assessment modification failed',
        details: error.message
      });
    }
    throw error;
  }
}
```

## Error Flow Integration

### Controller Layer
Controllers should catch and transform these errors into appropriate HTTP responses:
- `InitializeConflictError` → 500 Internal Server Error
- `NotInitializedError` → 500 Internal Server Error
- Generic handling through NestJS exception filters

### Service Layer
Services use these errors to:
- Validate document modification sequences
- Ensure proper MongoDB document handling
- Maintain data integrity throughout operations

### Repository Layer
Repository operations that trigger these errors:
- MongoDB document model initialization
- Document state management
- Risk assessment data persistence

## Security Considerations

### Error Message Security
- Error messages contain implementation details
- Should not be exposed directly to API consumers
- Require transformation for public-facing responses

### Data Integrity
- Prevents race conditions in document modification
- Ensures atomic operations for risk assessment updates
- Maintains consistency in MongoDB document state

## Performance Impact

### Error Handling Overhead
- Minimal performance impact
- Native JavaScript error handling
- No external dependencies for error creation

### MongoDB Operations
- Prevents unnecessary MongoDB queries
- Ensures efficient document model usage
- Avoids duplicate initialization overhead

## Testing Considerations

### Unit Testing
```typescript
describe('ModifyRiskAssessmentError', () => {
  it('should throw InitializeConflictError on duplicate model call', () => {
    const dto = new ModifyRiskAssessmentMongoDBDocumentBaseDto();
    dto.model(mockModel);
    
    expect(() => dto.model(mockModel)).toThrow(InitializeConflictError);
  });

  it('should throw NotInitializedError on premature document access', () => {
    const dto = new ModifyRiskAssessmentMongoDBDocumentBaseDto();
    
    expect(() => dto.getDocument()).toThrow(NotInitializedError);
  });
});
```

### Integration Testing
- Test error propagation through service layers
- Verify proper HTTP status code mapping
- Ensure error logging functionality

## Reconstruction Guidelines

### Dependencies Required
1. **Core Dependencies**
   - TypeScript compiler
   - Native JavaScript Error class

2. **Integration Dependencies**
   - MongoDB/Mongoose for document operations
   - NestJS for service integration
   - Risk assessment DTO classes

### Implementation Steps
1. Create base `ModifyRiskAssessmentError` class
2. Implement specific error subclasses with appropriate messages
3. Integrate with document modification DTOs
4. Add error handling in service layers
5. Configure exception filters for HTTP responses

### Configuration Requirements
- Error message localization (if needed)
- Logging configuration for error tracking
- Exception filter setup in NestJS modules

## Related Documentation
- `src/handler/documents/` - Main document management module
- `src/handler/documents/dto/` - Document DTOs and validation
- `src/exceptions/http/` - HTTP-specific exception handling
- Risk assessment workflow documentation

---

**File References:**
- `src/exceptions/documents/modify-risk-assessment.error.ts:2` - InitializeConflictError class
- `src/exceptions/documents/modify-risk-assessment.error.ts:6` - NotInitializedError class
- `src/exceptions/documents/modify-risk-assessment.error.ts:1` - ModifyRiskAssessmentError base class