# Exceptions Component Documentation

## Component Overview

**Location**: `./src/exceptions`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**Files**: 3 files total across 2 subdirectories

The exceptions component provides custom exception classes for specialized error handling scenarios in the HongTong API system. This module implements domain-specific and HTTP-specific exceptions that extend the standard error handling capabilities.

## Architecture and Structure

### Directory Structure
```
src/exceptions/
├── documents/
│   └── modify-risk-assessment.error.ts   # Document-specific risk assessment errors
└── http/
    ├── tooManyRequestException.ts         # Custom HTTP 429 exception
    └── TooManyRequestException.spec.ts    # Test suite for TooManyRequestException
```

### Technical Architecture

The exceptions component follows a hierarchical error structure with domain-specific and protocol-specific exception categories. It integrates with NestJS's exception handling system while providing custom error semantics.

#### Core Dependencies
- **NestJS Framework**: `@nestjs/common` for HttpException base class
- **Native Error**: Extends JavaScript's native Error class
- **HTTP Status Codes**: Uses standard HTTP status codes for web API compliance

## Component Analysis

### 1. Document Risk Assessment Exceptions (`documents/modify-risk-assessment.error.ts`)

#### Purpose
Domain-specific exceptions for handling MongoDB document modification errors in risk assessment workflows, providing granular error semantics for document state management.

#### Class Hierarchy
```typescript
Error (Native)
└── ModifyRiskAssessmentError
    ├── InitializeConflictError
    └── NotInitializedError
```

#### Implementation Details

##### Base Exception Class
```typescript
export class ModifyRiskAssessmentError extends Error {}
```

##### Initialization Conflict Exception
```typescript
export class InitializeConflictError extends ModifyRiskAssessmentError {
  message = 'ModifyRiskAssessmentMongoDBDocumentBaseDto: model must be called once';
}
```

##### Not Initialized Exception
```typescript
export class NotInitializedError extends ModifyRiskAssessmentError {
  message = 'ModifyRiskAssessmentMongoDBDocumentBaseDto: getDocument must be executed after setting the model.';
}
```

#### Key Features
- **Domain-Specific**: Tailored for risk assessment document workflows
- **MongoDB Integration**: Specifically handles MongoDB document state errors
- **State Management**: Enforces proper initialization and usage patterns
- **Clear Error Messages**: Provides specific guidance for error resolution

#### Business Context
These exceptions are critical for maintaining data integrity in risk assessment workflows, which are essential for construction safety management in the TongPlace system.

#### Error Scenarios
1. **InitializeConflictError**: 
   - Triggers when model initialization is attempted multiple times
   - Prevents duplicate initialization that could corrupt document state
   - Enforces singleton pattern for document model instances

2. **NotInitializedError**:
   - Triggers when document operations are attempted before proper initialization
   - Ensures proper initialization sequence for MongoDB document operations
   - Prevents undefined behavior in document processing

### 2. HTTP Too Many Requests Exception (`http/tooManyRequestException.ts`)

#### Purpose
Custom HTTP 429 (Too Many Requests) exception implementation that extends NestJS's HttpException with enhanced message handling and proper status code semantics.

#### Implementation Details
```typescript
export class TooManyRequestException extends HttpException {
  constructor(message: string | Record<string, any>) {
    // Constructor implementation with multiple message formats
  }
}
```

#### Key Features
- **Flexible Message Handling**: Supports both string and object message formats
- **Proper HTTP Status**: Uses HTTP 429 (TOO_MANY_REQUESTS) status code
- **NestJS Integration**: Extends HttpException for framework compatibility
- **Error Body Creation**: Properly formats error responses for API consumers

#### Message Handling Logic
1. **String Messages**: Prepends "Too Many Requests. " to provided message
2. **Object Messages**: Uses HttpException.createBody() for structured responses
3. **Fallback**: Defaults to "Too Many Requests." for invalid/empty messages
4. **Validation**: Checks for message property existence in object format

#### Constructor Behavior
```typescript
constructor(message: string | Record<string, any>) {
  const isString = typeof message === 'string';
  if (isString) {
    super(`Too Many Requests. ${message}`, HttpStatus.TOO_MANY_REQUESTS);
    return;
  }
  if (!message['message']) {
    super(`Too Many Requests.`, HttpStatus.TOO_MANY_REQUESTS);
    return;
  }
  super(HttpException.createBody(message), HttpStatus.TOO_MANY_REQUESTS);
}
```

#### Integration with Rate Limiting
This exception is designed to work with the throttling system defined in the application's rate limiting middleware, providing consistent error responses when request limits are exceeded.

### 3. Test Suite (`http/TooManyRequestException.spec.ts`)

#### Test Coverage
- **Class Definition**: Validates exception class is properly exported and defined
- **Instance Creation**: Tests various constructor parameter combinations
- **Inheritance**: Verifies proper inheritance from HttpException and base Exception
- **Message Handling**: Tests all message format scenarios
- **Status Code**: Validates proper HTTP 429 status code assignment
- **Error Body**: Tests structured error response creation

#### Test Scenarios
1. **String Parameter**: Tests simple string message formatting
2. **Object Parameter with Message**: Tests structured error object handling
3. **Object Parameter without Message**: Tests fallback behavior
4. **Complex Error Body**: Tests rich error object with additional properties

#### Test Implementation Details
```typescript
describe('TooManyRequestException spec', () => {
  it('should exported & defined', function () {
    expect(TooManyRequestException).toBeDefined();
  });
  
  it('should return instance with message', function () {
    // Comprehensive test scenarios
  });
});
```

## Integration Points

### Internal Dependencies
- **HttpException**: From `@nestjs/common` for HTTP error handling
- **HttpStatus**: For standard HTTP status code constants
- **Error**: Native JavaScript Error class for base exception functionality

### External Dependencies
- **NestJS Framework**: Core exception handling integration
- **Jest**: Testing framework for exception validation
- **TypeScript**: Type safety for exception parameters and inheritance

### Usage Context
- **Risk Assessment Module**: Document exceptions used in risk assessment workflows
- **Rate Limiting**: HTTP exceptions used with throttling middleware
- **Global Exception Handlers**: Integrated with NestJS exception filters

## Business Logic and Rules

### Document Exception Rules
1. **Initialization Integrity**: MongoDB document models must be initialized exactly once
2. **Operation Sequence**: Document operations must follow proper initialization sequence
3. **State Consistency**: Prevents operations on uninitialized or corrupted document state
4. **Error Clarity**: Provides clear guidance for resolving initialization issues

### HTTP Exception Rules
1. **Rate Limiting Compliance**: Provides standard HTTP 429 responses for rate limiting
2. **Message Flexibility**: Supports both simple and complex error message formats
3. **API Consistency**: Ensures consistent error response structure across the API
4. **Client Guidance**: Provides clear indication of rate limiting violations

## Technical Specifications

### Performance Characteristics
- **Exception Creation**: O(1) operation with minimal overhead
- **Memory Usage**: Minimal additional memory for error message storage
- **Stack Trace**: Maintains full stack trace for debugging
- **Error Propagation**: Efficient error propagation through exception chain

### Error Message Formats
- **Document Errors**: Fixed descriptive messages with context
- **HTTP Errors**: Flexible message format supporting structured data
- **Localization**: Currently English-only (potential i18n opportunity)
- **Debugging**: Includes specific class and method context in messages

### Integration Patterns
- **Exception Filters**: Designed to work with NestJS exception filters
- **Logging**: Compatible with RemoLogger for error logging
- **Monitoring**: Supports error tracking and monitoring systems
- **API Documentation**: Can be documented in Swagger/OpenAPI specifications

## Security Considerations

### Information Disclosure
- **Document Errors**: Error messages reveal internal implementation details
- **HTTP Errors**: Rate limiting errors may reveal system behavior
- **Stack Traces**: Full stack traces in development (should be filtered in production)
- **Sensitive Data**: Ensure error messages don't leak sensitive information

### Rate Limiting Security
- **DoS Protection**: TooManyRequestException supports anti-DoS measures
- **Resource Protection**: Helps protect backend resources from abuse
- **Client Education**: Educates clients about proper API usage patterns
- **Monitoring**: Enables monitoring of potential abuse patterns

## Reconstruction Guidelines

### File Structure Recreation
1. **Domain Exceptions**: Create domain-specific exception hierarchies
2. **HTTP Exceptions**: Implement custom HTTP exceptions for specific status codes
3. **Test Coverage**: Ensure comprehensive test coverage for all exception scenarios
4. **Documentation**: Document exception usage patterns and integration points

### Implementation Dependencies
1. **NestJS Integration**: Ensure proper integration with NestJS exception handling
2. **Error Hierarchy**: Maintain proper exception inheritance chains
3. **Message Standards**: Establish consistent error message formats
4. **Testing Strategy**: Implement thorough testing for all exception paths

### Critical Implementation Notes
1. **Message Consistency**: Maintain consistent error message formats
2. **HTTP Compliance**: Ensure HTTP exceptions follow standard status code semantics
3. **Documentation Context**: Include specific context in error messages
4. **Backward Compatibility**: Maintain compatibility with existing error handling

## Integration with System Architecture

### Priority Classification (P0 Justification)
- **Error Handling**: Critical for system reliability and user experience
- **Data Integrity**: Document exceptions protect risk assessment data integrity
- **API Compliance**: HTTP exceptions ensure proper API behavior
- **System Stability**: Proper exception handling prevents system crashes

### Alignment with System Patterns
- **Error Strategy**: Follows structured error handling patterns from PATTERNS.md
- **Domain Modeling**: Document exceptions align with domain-driven design
- **HTTP Standards**: HTTP exceptions follow REST API standards
- **Testing Strategy**: Comprehensive testing aligns with system quality standards

### Domain Integration
- **Document Domain**: Risk assessment exceptions support document management workflows
- **Cross-Domain**: HTTP exceptions used across all API domains
- **Safety Domain**: Risk assessment exceptions critical for safety management
- **Infrastructure**: Supports overall system reliability and error handling

## Recommendations

### Error Handling Enhancements
1. **Error Codes**: Consider adding standardized error codes for programmatic handling
2. **Localization**: Implement i18n support for error messages
3. **Context Enrichment**: Add more context information to error objects
4. **Error Analytics**: Implement error tracking and analytics

### Security Improvements
1. **Message Sanitization**: Ensure error messages don't leak sensitive information
2. **Production Filtering**: Filter detailed error information in production
3. **Rate Limiting**: Enhance rate limiting error handling with retry guidance
4. **Audit Logging**: Log security-relevant exceptions for audit purposes

### Monitoring and Observability
1. **Error Metrics**: Implement metrics collection for exception occurrence
2. **Alert Integration**: Integrate exceptions with monitoring and alerting systems
3. **Performance Impact**: Monitor performance impact of exception handling
4. **Error Correlation**: Correlate exceptions with business operations

## System Context

This exceptions component provides the foundational error handling infrastructure for the HongTong API system. It ensures proper error semantics for critical business operations (risk assessment document management) and standard HTTP API behavior (rate limiting compliance).

The component integrates with the broader system architecture by providing domain-specific error handling for the document management system (critical for construction safety compliance) and infrastructure-level HTTP error handling that supports the rate limiting and security measures implemented across all API endpoints.

These exceptions are essential for maintaining data integrity in safety-critical workflows and providing proper API behavior for clients, making this component critical infrastructure with P0 priority.