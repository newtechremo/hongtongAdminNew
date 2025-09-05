# Risk Categories Schemas Documentation

## Component Overview

**Path**: `./src/handler/risk-categories/schemas`  
**Type**: MongoDB Schema Collection  
**Priority**: P1 (Core Business Functionality)  
**Purpose**: MongoDB schema definitions for the hierarchical risk assessment system in construction safety management

## Technical Architecture

### Core Schema Hierarchy

The risk categories system implements a comprehensive 4-tier hierarchical structure for safety risk management:

```
MajorRiskCategory (대분류)
├── SubRiskCategory (소분류)
    ├── RiskFactorCategory (위험요인)
        └── CounterMeasureCategory (개선대책)
```

### Schema Files Structure

| Schema File | Purpose | Entity Level | Key Features |
|-------------|---------|--------------|---------------|
| `risk-category-item.schema.ts` | Base risk category | Root/Generic | UUID validation, text content |
| `major-risk-category-item.schema.ts` | Major category | Level 1 | Contains sub-categories array |
| `sub-risk-category-item.schema.ts` | Sub category | Level 2 | Discriminator pattern, risk factors |
| `risk-factor-category-item.schema.ts` | Risk factors | Level 3 | Counter-measures, discriminators |
| `risk-counter-measure-category-item.schema.ts` | Counter measures | Level 4 | Improvement actions |
| `first-sub-risk-category-item.schema.ts` | Initial assessment sub | Discriminator | Extends SubRiskCategory |
| `occasional-sub-risk-category-item.schema.ts` | Periodic assessment sub | Discriminator | Adds action tracking |
| `first-assessment-risk-factor-category-item.schema.ts` | Initial risk factor | Discriminator | Construction timeline |
| `occasional-assessment-level-risk-factor-category-item.schema.ts` | Periodic level assessment | Discriminator | Risk level tracking |
| `occasional-assessment-frequency-risk-factor-category-item.schema.ts` | Periodic frequency assessment | Discriminator | Frequency tracking |
| `take-action-risk-category-item.schema.ts` | Action tracking | Reference | Links to document categories |

## Core Implementation Details

### 1. Base Schema Pattern (RiskCategoryItemSchema)

```typescript
export class RiskCategoryItemSchema extends RemoBaseSchema {
  uuid?: string;              // Optional UUID for predefined categories
  text: string;               // Content text (varies by level)
  createdAt: Date;           // Automatic timestamp
  updatedAt: Date;           // Automatic timestamp
}
```

**Key Features:**
- Extends `RemoBaseSchema` for consistent base functionality
- Optional UUID for referencing standard risk categories
- Flexible text content that changes meaning based on hierarchy level
- Automatic MongoDB timestamps

### 2. Hierarchical Structure Implementation

#### Major Category (Level 1)
```typescript
export class MajorRiskCategoryItemSchema extends RemoBaseSchema {
  uuid?: string;
  text: string;                                    // 대분류 텍스트
  subRiskCategories: Array<SubRiskCategoryItemDocument>;  // 하위 소분류들
}
```

#### Sub Category (Level 2) - Discriminator Pattern
```typescript
export class SubRiskCategoryItemSchema extends RemoBaseSchema {
  uuid?: string;
  text: string;                                    // 소분류 텍스트
  kind: string;                                    // Discriminator key
  riskFactorCategories: Array<RiskFactorCategoryItemDocument>;
}
```

**Discriminator Types:**
- `FirstSubRiskCategoryItemSchema`: Initial safety assessments
- `OccasionalSubRiskCategoryItemSchema`: Periodic assessments with action tracking

#### Risk Factor (Level 3) - Multiple Assessment Types
```typescript
export class RiskFactorCategoryItemSchema extends RemoBaseSchema {
  uuid?: string;
  text: string;                                    // 위험요인 텍스트
  counterMeasureCategory: RiskCounterMeasureCategoryItemDocument;
}
```

**Assessment Discriminators:**
- `FirstAssessmentRiskFactorCategoryItemSchema`: Initial risk level assessment
- `OccasionalAssessmentLevelRiskFactorCategoryItemSchema`: Periodic level monitoring
- `OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema`: Frequency-based monitoring

### 3. Advanced Features

#### Discriminator Pattern Implementation
The schemas use MongoDB's discriminator pattern for polymorphic document handling:

```typescript
static getSchema = (): RemoBaseGetSchemaReturnType => {
  const discriminators = [
    OccasionalSubRiskCategoryItemSchema,
    FirstSubRiskCategoryItemSchema,
  ];
  // ... schema definition with discriminatorKey: 'kind'
  return { schema, options, discriminators };
};
```

#### Action Tracking Schema
```typescript
export class OccasionalSubRiskCategoryItemSchema extends RemoBaseSchema {
  takeActionDate: Date;                           // 조치일
  takeActor: TakeActorDocument;                   // 조치자
  takeActionChecker: TakeActorDocument;           // 조치확인자
  reviewItems: ReviewItemDocument[];              // 검토내용 리스트
}
```

#### Risk Assessment Data
```typescript
export class FirstAssessmentRiskFactorCategoryItemSchema extends RemoBaseSchema {
  constructionStartDate: Date;                    // 작업기간 시작일
  constructionEndDate: Date;                      // 작업기간 종료일
  riskLevel: RiskLevel;                          // 위험성 수준 (HIGH/MEDIUM/LOW)
}
```

## Business Logic and Rules

### 1. Risk Category Management
- **UUID System**: Predefined categories have UUIDs, custom additions don't
- **Text Flexibility**: Same `text` field represents different content based on hierarchy level
- **Validation**: String length limited by `MAJOR_CATEGORY_LENGTH_CONSTANT`
- **Array Limits**: Sub-categories limited by `SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH`

### 2. Assessment Types
- **Initial Assessment**: One-time setup for construction projects
- **Periodic Assessment**: Ongoing monitoring with action tracking
- **Action Tracking**: Documents who took action and when
- **Review System**: Structured review items with validation

### 3. Risk Level System
```typescript
enum RiskLevel {
  HIGH,    // 고위험
  MEDIUM,  // 중위험  
  LOW      // 저위험
}
```

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseSchema` - Base schema foundation
- `../../../mongo-database/mongodb.module` - MongoDB configuration
- `../../../mongo-database/utils/validators/schema-property-validators` - Validation utilities
- `../../../constants/VarcharConstants` - Length constraints
- `../../../constants/MongoConstraintConstants` - Array limits
- `../../../utils/MarkDownUtils` - Documentation utilities
- `../../documents/schemas/take-actor.schema` - Actor tracking
- `../../documents/schemas/review-item.schema` - Review system

### External Dependencies
- `mongoose` v8.2.1 - MongoDB ODM
- `@nestjs/swagger` v6.1.4 - API documentation

## Integration Points

### 1. Document System Integration
- Links with `documents` module for risk assessment forms
- Shares `TakeActorSchema` and `ReviewItemSchema` for consistency
- References document categories via `categoryId` in action tracking

### 2. MongoDB Collections
- Collection naming: `{schemaname}s` (lowercase + 's')
- Auto-indexing enabled for performance
- Timestamp tracking for audit trails

### 3. API Documentation
- All schemas fully documented with `@ApiProperty` decorators
- Swagger integration for API documentation
- Markdown table generation for complex enums

## Technical Specifications

### Collection Configuration
```typescript
const options = {
  collection: SchemaName.getCollectionName(),
  autoCreate: true,           // Automatically create collections
  autoIndex: true,           // Create indexes automatically
  discriminatorKey: 'kind',  // For polymorphic documents
  timestamps: {              // Automatic timestamp management
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
  },
};
```

### Validation Rules
- **UUID Validation**: Custom validator for UUID format
- **Text Length**: 0 to `MAJOR_CATEGORY_LENGTH_CONSTANT` characters
- **Array Length**: Maximum items controlled by constants
- **Required Fields**: Strict validation for critical data
- **Date Validation**: Construction date ranges

### Schema Relationships
- **Embedded Documents**: Sub-categories embedded in major categories
- **Reference Links**: Action tracking references original categories
- **Polymorphic Relations**: Discriminator pattern for assessment types

## Reconstruction Guidelines

### 1. Schema Creation Pattern
```typescript
export class NewRiskSchema extends RemoBaseSchema {
  // Define properties with @ApiProperty decorators
  
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () => NewRiskSchema.name.toLowerCase() + 's';
  
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = { /* collection options */ };
    const schema = new Schema({ /* field definitions */ }, options);
    return { schema, options };
  };
}
```

### 2. Discriminator Implementation
```typescript
const discriminators = [SubSchema1, SubSchema2];
// Include discriminators in return
return { schema, options, discriminators };
```

### 3. Embedded Schema Usage
```typescript
fieldName: {
  type: [RelatedSchema.getSchema().schema],
  required: true,
  default: [],
  validate: arrayLengthValidator<DocumentType>(MAX_LENGTH),
}
```

### 4. Integration Requirements
- Follow `RemoBaseSchema` extension pattern
- Implement static methods for injection and collection naming
- Use consistent validation patterns
- Maintain discriminator relationships
- Document all fields with `@ApiProperty`

### 5. Testing Considerations
- Validate discriminator inheritance works correctly
- Test array length constraints
- Verify UUID validation
- Check timestamp functionality
- Ensure collection creation and indexing

This schema system provides a flexible and scalable foundation for comprehensive construction safety risk management, supporting both standardized and custom risk categories with detailed assessment tracking capabilities.