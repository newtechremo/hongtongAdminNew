# Approval Lines Utils Documentation

## Overview

The approval-lines utils folder contains utility functions for the approval line workflow system in the HongTong construction management platform. These utilities handle validation logic and business rule enforcement for approval line creation and management.

## Component Structure

```
utils/
└── create-approval-line-body-check.ts     # Validation utility for approval line creation
```

## Technical Architecture

### Utility Pattern

The approval lines utilities follow the established pattern of extracting complex validation logic into reusable functions that can be imported and used across controllers and services.

### Error Handling Integration

Utilities integrate with the standard error handling system using consistent error messages and exception types.

## Core Implementation Details

### createApprovalLineBodyCheck Function

**File**: `create-approval-line-body-check.ts:6-45`

Core validation function for approval line creation requests.

#### Function Signature

```typescript
export const createApprovalLineBodyCheck = (
  body: CreateApprovalLineWithApprovalItemsDto,
) => void
```

#### Validation Rules

##### 1. Mutual Exclusivity Validation

**Lines 10-20**: Ensures either contractor OR partner company is specified, but not both.

```typescript
// contractorUUID, partnerCompanyUUID 둘 다 없으면 에러
if (!body.contractorUUID && !body.partnerCompanyUUID) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is required.`,
  });
}

// contractorUUID, partnerCompanyUUID 둘 다 있어도 에러
if (body.contractorUUID && body.partnerCompanyUUID) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} only contractorUUID or partnerCompanyUUID is required.`,
  });
}
```

**Business Logic**: Approval lines must be associated with either a contractor (시공사) or partner company (협력사), but not both, ensuring clear ownership and responsibility.

##### 2. Minimum Approval Items Validation

**Lines 24-28**: Ensures at least 2 people are involved in the approval process.

```typescript
// item은 최소 2인
if (body.approvalItems.length < 2) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} approval item need at least two people.`,
  });
}
```

**Business Logic**: Approval workflows require at least 2 participants to ensure proper checks and balances in the approval process.

##### 3. Category-Based Maximum Limits

**Lines 29-44**: Enforces different maximum limits based on approval line category.

**Risk Assessment Categories** (최대 7인):
```typescript
if (
  body.category === APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT ||
  body.category === APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT_MEETING_RECORD
) {
  if (body.approvalItems.length > 7) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.category} approval item maximum of seven people.`,
    });
  }
}
```

**Other Categories** (최대 3인):
```typescript
else {
  if (body.approvalItems.length > 3) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.category} approval item maximum of three people.`,
    });
  }
}
```

**Business Logic**: 
- Risk assessment processes require more participants (up to 7) due to complexity
- Standard processes (TBM, Safety Education, Work Plan) are limited to 3 participants for efficiency

## Dependencies

### Internal Dependencies

- `@nestjs/common` - NestJS exception classes
- `../../../constants/ErrorDescriptionConstants` - Standardized error messages
- `../dto/create-approval-line.dto` - DTO type definitions
- `../enum/approval-line-category.enum` - Approval line category constants

### Type Dependencies

- `CreateApprovalLineWithApprovalItemsDto` - Input validation type
- `APPROVAL_LINE_CATEGORY` - Enum for category validation
- `BadRequestException` - NestJS exception type

## Business Logic Rules

### Approval Line Categories

The utility handles different approval line categories with specific rules:

1. **RISK_ASSESSMENT**: 위험성 평가 (2-7 participants)
2. **RISK_ASSESSMENT_MEETING_RECORD**: 위험성 평가 회의록 (2-7 participants)
3. **TBM**: Tool Box Meeting (2-3 participants)
4. **SAFETY_EDUCATION**: 안전교육 (2-3 participants)
5. **WORK_PLAN**: 작업계획서 (2-3 participants)

### Validation Logic Flow

1. **Ownership Validation**: Ensure single ownership (contractor XOR partner company)
2. **Minimum Participants**: Validate at least 2 approval items
3. **Category-Based Limits**: Apply appropriate maximum limits based on category
4. **Error Handling**: Throw descriptive exceptions for validation failures

## Integration Points

### With Controllers

Used in `ApprovalLinesController.createApprovalLine()`:

```typescript
@Post('/:tongPlaceUUID')
async createApprovalLine(
  @RequestParam() params: FindTongPlaceDto,
  @Body() body: CreateApprovalLineWithApprovalItemsDto,
) {
  createApprovalLineBodyCheck(body);  // Validation call
  // ... rest of creation logic
}
```

### With DTOs

Validates `CreateApprovalLineWithApprovalItemsDto` structure:
- `contractorUUID` / `partnerCompanyUUID` mutual exclusivity
- `approvalItems` array length validation
- `category` enum validation

### With Error Handling

Integrates with standard error handling:
- Uses `BAD_REQUEST_RESPONSE_MESSAGE` constant
- Throws `BadRequestException` for consistency
- Provides descriptive error messages for client debugging

## Technical Specifications

### Performance Characteristics

- **O(1) Complexity**: All validations are constant time operations
- **Early Exit**: Validation stops at first failure
- **Minimal Memory**: No data transformation or copying
- **Stateless**: Pure function with no side effects

### Error Message Format

All error messages follow the pattern:
```typescript
`${BAD_REQUEST_RESPONSE_MESSAGE} specific validation error description.`
```

This ensures consistency across the application and proper error handling by clients.

## Reconstruction Guidelines

### Adding New Validation Rules

1. **Insert at Appropriate Location**: Add new validations in logical order
2. **Follow Error Pattern**: Use consistent error message format
3. **Document Business Logic**: Include comments explaining business rules
4. **Test Edge Cases**: Ensure comprehensive validation coverage

### Modifying Existing Rules

1. **Backward Compatibility**: Consider impact on existing APIs
2. **Business Impact**: Validate changes with business stakeholders
3. **Error Message Updates**: Update error messages to remain descriptive
4. **Documentation**: Update related documentation

### Category-Specific Rules

When adding new approval line categories:

1. **Update Enum**: Add new category to `APPROVAL_LINE_CATEGORY`
2. **Define Limits**: Determine appropriate participant limits
3. **Update Validation**: Add category-specific validation logic
4. **Test Integration**: Ensure proper integration with existing flow

## Security Considerations

### Input Validation

1. **DTO Validation**: Primary validation through NestJS DTO validation
2. **Business Rule Validation**: Secondary validation through utility functions
3. **Error Information**: Avoid exposing internal system details in error messages
4. **Data Integrity**: Ensure data consistency before database operations

### Error Handling

1. **Descriptive Errors**: Provide helpful error messages without exposing internals
2. **Consistent Format**: Use standardized error message format
3. **Logging**: Errors are logged through standard logging mechanisms
4. **Client Safety**: Error messages are safe for client consumption

## Best Practices

### Validation Design

1. **Single Responsibility**: Each validation function handles specific business rules
2. **Pure Functions**: Stateless functions with no side effects
3. **Early Validation**: Validate input before expensive operations
4. **Comprehensive Coverage**: Handle all possible validation scenarios

### Error Management

1. **Standardized Messages**: Use consistent error message constants
2. **Descriptive Errors**: Provide clear indication of validation failures
3. **Business Context**: Include business-relevant information in error messages
4. **Debugging Support**: Error messages help developers identify issues

### Code Organization

1. **Logical Grouping**: Group related validations together
2. **Clear Comments**: Document business logic and validation rules
3. **Maintainable Code**: Write code that's easy to understand and modify
4. **Consistent Style**: Follow established coding patterns

## Testing Strategies

### Unit Testing

1. **Validation Rules**: Test each validation rule independently
2. **Edge Cases**: Test boundary conditions and edge cases
3. **Error Messages**: Verify correct error messages are thrown
4. **Category Coverage**: Test all approval line categories

### Integration Testing

1. **Controller Integration**: Test validation within controller context
2. **DTO Integration**: Test with actual DTO validation
3. **Error Handling**: Test error handling through full request cycle
4. **Business Scenarios**: Test realistic business scenarios

---

*This documentation provides a comprehensive guide to the approval-lines utilities, their validation logic, and integration patterns within the HongTong construction management system.*