# Job Titles Utils Component

## Overview

The `job-titles/utils` component provides validation utilities for job title creation operations within the HongTong construction site management platform. This component implements business logic validation to ensure data integrity when creating job titles for different creator types and categories.

**Component Type**: Validation Utility (P2 Priority - Supporting Functionality)  
**Domain**: Job Title Management  
**Location**: `./src/handler/job-titles/utils/`  

## Architecture and Structure

### File Structure
```
utils/
└── create-job-title-param-check.ts
```

### Component Purpose
- Validates job title creation parameters based on creator type
- Enforces business rules for position vs occupation categorization
- Provides early validation to prevent invalid job title configurations
- Ensures data consistency across different job title types

## Technical Implementation

### Core Validation Function

#### createJobTitleParamCheck
**Location**: `create-job-title-param-check.ts:9-43`

**Signature**:
```typescript
export const createJobTitleParamCheck = async (
  body: CreateJobTitleDto,
  param: JobTitleCreator,
) => Promise<void>
```

**Purpose**: Validates job title creation requests based on creator type and category constraints.

### Validation Logic

#### Creator Type Validation
**Lines**: 13-25

```typescript
if (param.creator === JOB_TITLE_CREATOR.CONTRACTOR) {
  if (!body.contractorUUID) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractor job title need contractorUUID.`,
    });
  }
} else if (param.creator === JOB_TITLE_CREATOR.TONG_PLACE) {
  if (!body.tongPlaceUUID) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} tong place job title need tongPlaceUUID.`,
    });
  }
}
```

**Business Rules**:
- **Contractor Job Titles**: Must include `contractorUUID` for association
- **TongPlace Job Titles**: Must include `tongPlaceUUID` for workplace association

#### Category-Based Field Validation
**Lines**: 26-42

```typescript
if (body.category === 0) {
  if (body.occupation) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} position category not need occupation.`,
    });
  }
} else if (body.category === 1 || body.category === 2 || body.category === 3) {
  if (body.position) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} occupation category not need position.`,
    });
  }
}
```

**Business Rules**:
- **Position Category (0)**: Cannot include occupation field
- **Occupation Categories (1, 2, 3)**: Cannot include position field

## Dependencies

### Internal Dependencies
- `../dto/create-job-title.dto` - Request DTO types and creator definitions
- `../enum/job-title-category.enum` - Job title creator enumeration
- `../../../constants/ErrorDescriptionConstants` - Standardized error messages

### External Dependencies
- `@nestjs/common` - NestJS exception classes

## Business Logic and Rules

### Creator Type System

#### JOB_TITLE_CREATOR.CONTRACTOR
- **Purpose**: Job titles specific to individual contractors
- **Requirements**: Must provide `contractorUUID`
- **Use Case**: Personal job titles, specialized contractor roles
- **Validation**: Ensures contractor association exists

#### JOB_TITLE_CREATOR.TONG_PLACE  
- **Purpose**: Job titles specific to workplace/construction sites
- **Requirements**: Must provide `tongPlaceUUID`
- **Use Case**: Site-specific roles, workplace organizational structure
- **Validation**: Ensures workplace association exists

### Category System

#### Position Category (0)
- **Type**: Management/administrative roles
- **Fields**: Only `position` field allowed
- **Examples**: 현장소장, 안전관리자, 품질관리자
- **Restriction**: Cannot specify occupation

#### Occupation Categories (1, 2, 3)
- **Type**: Technical/skilled trade roles
- **Fields**: Only `occupation` field allowed
- **Categories**:
  - **1**: Architecture occupations
  - **2**: Civil Engineering occupations  
  - **3**: Plant occupations
- **Restriction**: Cannot specify position

### Data Integrity Rules

1. **Mutual Exclusivity**: Position and occupation fields are mutually exclusive
2. **Creator Association**: Every job title must be associated with a creator entity
3. **Category Consistency**: Field presence must match category type
4. **UUID Requirements**: Creator-specific UUID must be provided

## Integration Points

### Job Title Creation Flow
```
API Request → Validation (this component) → Service Layer → Database
```

### Related Components
- **Controllers**: Called before service layer processing
- **DTOs**: Validates `CreateJobTitleDto` structure
- **Services**: Prevents invalid data from reaching business logic
- **Entities**: Ensures database constraints are respected

### Error Handling
- Throws `BadRequestException` for validation failures
- Uses standardized error messages for consistent API responses
- Provides detailed error context for debugging

## Technical Specifications

### Error Response Format
```typescript
{
  message: string,
  // Additional context varies by error type
}
```

### Validation Timing
- **Synchronous**: Immediate parameter validation
- **Async Function**: Prepared for future asynchronous validations
- **Early Validation**: Prevents unnecessary processing

### Type Safety
- Strongly typed with TypeScript interfaces
- DTO validation ensures runtime type safety
- Enum constraints prevent invalid category values

## Reconstruction Guidelines

### Adding New Creator Types
1. Update `JOB_TITLE_CREATOR` enum
2. Add validation logic for new creator type
3. Define UUID requirement pattern
4. Update error messages for new type

### Modifying Category Rules
1. Update category number constants
2. Modify field exclusion logic
3. Update validation error messages
4. Coordinate with DTO and entity changes

### Extending Validation Logic
1. Add new validation functions to this component
2. Maintain consistent error message patterns
3. Follow async function signature for future compatibility
4. Update related test cases

## Error Handling Patterns

### Standardized Messages
- Uses `BAD_REQUEST_RESPONSE_MESSAGE` constant
- Consistent error format across the platform
- Descriptive context for specific validation failures

### Exception Types
- `BadRequestException`: Invalid request parameters
- HTTP 400 status code for client errors
- NestJS exception filter compatibility

## Performance Considerations

### Validation Efficiency
- Early validation prevents expensive operations
- Simple conditional logic for fast execution
- No external service calls required

### Memory Usage
- Minimal memory footprint
- No data caching or storage
- Stateless validation function

## Security Considerations

### Input Validation
- Prevents malformed job title creation
- Enforces business rule compliance
- Validates creator associations

### Data Integrity
- Ensures referential integrity constraints
- Prevents orphaned job titles
- Maintains category-field consistency

## Testing Strategy

### Unit Testing
- Test all creator type scenarios
- Verify category validation rules
- Validate error message generation

### Integration Testing
- Test with actual DTO objects
- Verify error handling flow
- Validate integration with service layer

## Best Practices

### Validation Design
1. **Early Validation**: Validate at the earliest possible point
2. **Clear Messages**: Provide descriptive error messages
3. **Type Safety**: Leverage TypeScript for compile-time safety
4. **Consistency**: Follow platform error handling patterns

### Code Organization
1. **Single Responsibility**: Focus only on parameter validation
2. **Reusability**: Design for use across multiple endpoints
3. **Maintainability**: Clear, readable validation logic
4. **Documentation**: Comprehensive inline documentation

### Error Handling
1. **Standardization**: Use consistent error message formats
2. **Context**: Provide specific validation failure details
3. **HTTP Compliance**: Appropriate status codes and responses
4. **Debugging**: Include enough context for troubleshooting

---

*This component ensures data integrity and business rule compliance for job title creation operations by providing comprehensive parameter validation with clear error reporting.*