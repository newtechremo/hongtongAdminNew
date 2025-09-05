# Approval Lines Enum Documentation

## Overview

The approval-lines enum module defines the category types and localization constants for approval workflow lines in the TongPlace system. This module provides type-safe enum definitions for different approval workflow categories and their human-readable Korean translations.

## Technical Architecture

### Domain Position
- **Domain**: Approval Workflow Management (P2 - Supporting Module)
- **Layer**: Type Definition Layer
- **Purpose**: Enum definitions and type safety
- **Usage**: Used across DTOs, entities, and services
- **Localization**: Korean language support

### Module Structure
```
src/handler/approval-lines/enum/
└── approval-line-category.enum.ts     # Category enum definitions
```

## Core Components

### 1. APPROVAL_LINE_CATEGORY Enum

**Purpose**: Defines the supported approval workflow categories.

**Values**:
```typescript
enum APPROVAL_LINE_CATEGORY {
  RISK_ASSESSMENT = 'RISK_ASSESSMENT',
  TBM = 'TBM',
  SAFETY_EDUCATION = 'SAFETY_EDUCATION',
  WORK_PLAN = 'WORK_PLAN',
  RISK_ASSESSMENT_MEETING_RECORD = 'RISK_ASSESSMENT_MEETING_RECORD',
}
```

### 2. ApprovalLineCategoryType

**Purpose**: Type alias for type-safe category usage.

**Definition**:
```typescript
export type ApprovalLineCategoryType = keyof typeof APPROVAL_LINE_CATEGORY;
```

**Usage**: Provides compile-time type checking for approval line categories.

### 3. APPROVAL_LINE_SWAGGER Enum

**Purpose**: Korean language translations for API documentation.

**Values**:
```typescript
enum APPROVAL_LINE_SWAGGER {
  RISK_ASSESSMENT = '위험성 평가',
  TBM = 'TBM',
  SAFETY_EDUCATION = '안전교육',
  WORK_PLAN = '작업계획서',
  RISK_ASSESSMENT_MEETING_RECORD = '위험성 평가 회의록',
}
```

## Business Categories

### 1. RISK_ASSESSMENT (위험성 평가)

**Purpose**: Risk assessment approval workflows
**Korean**: 위험성 평가
**Context**: Safety risk evaluation processes
**Approval Limit**: Maximum 7 approval items
**Common Use Cases**:
- Pre-work risk assessments
- Safety hazard evaluations
- Risk mitigation planning

### 2. TBM (Tool Box Meeting)

**Purpose**: Tool Box Meeting approval workflows
**Korean**: TBM
**Context**: Pre-work safety meetings
**Approval Limit**: Maximum 3 approval items
**Common Use Cases**:
- Daily safety briefings
- Work instruction meetings
- Safety reminders

### 3. SAFETY_EDUCATION (안전교육)

**Purpose**: Safety education approval workflows
**Korean**: 안전교육
**Context**: Safety training and education
**Approval Limit**: Maximum 3 approval items
**Common Use Cases**:
- Safety training programs
- Education completion verification
- Training record approvals

### 4. WORK_PLAN (작업계획서)

**Purpose**: Work plan approval workflows
**Korean**: 작업계획서
**Context**: Work planning and scheduling
**Approval Limit**: Maximum 7 approval items
**Common Use Cases**:
- Daily work plans
- Project scheduling
- Resource allocation plans

### 5. RISK_ASSESSMENT_MEETING_RECORD (위험성 평가 회의록)

**Purpose**: Risk assessment meeting record approval workflows
**Korean**: 위험성 평가 회의록
**Context**: Risk assessment meeting documentation
**Approval Limit**: Maximum 7 approval items
**Common Use Cases**:
- Risk assessment meetings
- Safety committee records
- Risk evaluation documentation

## Type Safety Implementation

### Compile-Time Type Checking
```typescript
// Type-safe usage
const category: ApprovalLineCategoryType = 'RISK_ASSESSMENT';  // Valid
const invalid: ApprovalLineCategoryType = 'INVALID';          // Compile error
```

### Runtime Validation
```typescript
// Used in class-validator decorators
@IsEnum(APPROVAL_LINE_CATEGORY)
category: ApprovalLineCategoryType;
```

### API Documentation
The enum is integrated with Swagger documentation to provide:
- Valid value constraints
- Human-readable descriptions
- GFM table generation for enum values

## Integration Points

### With DTOs
- Used in `CreateApprovalLineDto` for category validation
- Provides type safety for API requests/responses
- Enables enum-based validation

### With Entities
- Stored in database as string values
- Provides type safety for entity properties
- Used in relationship mapping

### With Services
- Business logic category handling
- Approval item limit enforcement
- Category-specific workflow logic

### With Documentation
- Swagger API documentation
- GFM table generation
- Multi-language support

## Localization Support

### Korean Translations
The `APPROVAL_LINE_SWAGGER` enum provides Korean translations for:
- API documentation
- User interface display
- Error messages
- System logs

### Translation Mapping
```typescript
const getKoreanName = (category: ApprovalLineCategoryType): string => {
  return APPROVAL_LINE_SWAGGER[category];
};
```

## Business Rules

### Category-Specific Limits
Each category has specific approval item limits:

| Category | Korean Name | Max Items | Purpose |
|----------|-------------|-----------|---------|
| RISK_ASSESSMENT | 위험성 평가 | 7 | Complex risk evaluation |
| TBM | TBM | 3 | Simple safety meeting |
| SAFETY_EDUCATION | 안전교육 | 3 | Training verification |
| WORK_PLAN | 작업계획서 | 7 | Detailed work planning |
| RISK_ASSESSMENT_MEETING_RECORD | 위험성 평가 회의록 | 7 | Meeting documentation |

### Workflow Characteristics
- **Simple Workflows** (TBM, SAFETY_EDUCATION): 3-person approval
- **Complex Workflows** (RISK_ASSESSMENT, WORK_PLAN, RISK_ASSESSMENT_MEETING_RECORD): 7-person approval

## Usage Patterns

### DTO Validation
```typescript
export class CreateApprovalLineDto {
  @IsEnum(APPROVAL_LINE_CATEGORY)
  @IsString()
  category: ApprovalLineCategoryType;
}
```

### Entity Definition
```typescript
@Entity()
export class ApprovalLine {
  @Column({ nullable: false })
  category: ApprovalLineCategoryType;
}
```

### Service Logic
```typescript
getMaxApprovalItems(category: ApprovalLineCategoryType): number {
  switch (category) {
    case 'TBM':
    case 'SAFETY_EDUCATION':
      return 3;
    case 'RISK_ASSESSMENT':
    case 'WORK_PLAN':
    case 'RISK_ASSESSMENT_MEETING_RECORD':
      return 7;
    default:
      throw new Error(`Unknown category: ${category}`);
  }
}
```

## API Documentation Integration

### Swagger Description Generation
```typescript
@ApiProperty({
  description: `결재 라인 카테고리 ${generateGFMTable(
    [['키', '설명'], ...getKenAndValueArrayFromEnum(APPROVAL_LINE_CATEGORY)],
  )}`,
  enum: APPROVAL_LINE_CATEGORY,
})
```

### GFM Table Output
```markdown
| 키 | 설명 |
|---|---|
| RISK_ASSESSMENT | 위험성 평가 |
| TBM | TBM |
| SAFETY_EDUCATION | 안전교육 |
| WORK_PLAN | 작업계획서 |
| RISK_ASSESSMENT_MEETING_RECORD | 위험성 평가 회의록 |
```

## Performance Considerations

### Enum Optimization
- String-based enum values for database storage
- Compile-time resolution for performance
- No runtime overhead for type checking

### Database Storage
- Stored as VARCHAR in database
- Indexed for fast lookups
- Supports efficient WHERE clauses

## Security Considerations

### Input Validation
- Enum validation prevents invalid category values
- Type safety prevents injection attacks
- Runtime validation ensures data integrity

### Access Control
- Category-based access control possible
- Audit trail for category changes
- Business rule enforcement

## Technical Specifications

### TypeScript Configuration
- **Enum Type**: String enum
- **Type Alias**: `keyof typeof` pattern
- **Compile Target**: ES2015+

### Database Considerations
- **Storage Type**: VARCHAR(50)
- **Index**: Consider index on category column
- **Constraints**: NOT NULL, check constraint possible

### API Standards
- **Request Validation**: class-validator integration
- **Response Format**: String values
- **Documentation**: Swagger enum support

## Error Handling

### Invalid Category Errors
- Compile-time type checking prevents most errors
- Runtime validation catches invalid values
- Clear error messages for debugging

### Business Rule Violations
- Category-specific item limit enforcement
- Workflow state validation
- Error codes for specific violations

## Reconstruction Guidelines

### Adding New Categories
1. Add new enum value to `APPROVAL_LINE_CATEGORY`
2. Add corresponding Korean translation to `APPROVAL_LINE_SWAGGER`
3. Update business logic for approval item limits
4. Update API documentation
5. Create database migration if needed
6. Update related DTOs and validation

### Modifying Existing Categories
1. Update enum value (breaking change)
2. Update Korean translation
3. Update business logic
4. Update API documentation
5. Create migration for existing data
6. Update client applications

### Removing Categories
1. Mark as deprecated first
2. Update business logic to handle removal
3. Remove from enum definition
4. Clean up database data
5. Update API documentation
6. Notify client applications

### Localization Extensions
1. Add new translation enum
2. Update documentation generation
3. Add translation mapping functions
4. Update API responses
5. Test with different locales

## Dependencies

### Internal Dependencies
- Used by DTOs in `../dto/` directory
- Referenced by entities in `../entities/` directory
- Integrated with utility functions

### External Dependencies
- `class-validator` for validation decorators
- `@nestjs/swagger` for API documentation
- TypeScript for type safety

## Best Practices

### Enum Design
- Use descriptive, consistent naming
- Maintain backward compatibility
- Document business purpose
- Provide translations

### Type Safety
- Use type aliases for better IDE support
- Leverage compile-time checking
- Validate at runtime boundaries
- Handle edge cases gracefully

### Documentation
- Keep translations up to date
- Document business rules
- Provide usage examples
- Maintain API documentation

### Performance
- Use string enums for database efficiency
- Consider indexing in database
- Optimize validation logic
- Cache translation mappings

This enum module provides a robust foundation for approval workflow categorization with comprehensive type safety, localization support, and proper documentation integration.