# Documents Schemas Module

## Overview

The Documents Schemas module (`src/handler/documents/schemas/`) contains 26 MongoDB schema files that define the document structures for the construction site safety management system. This is a core P1 business functionality that handles complex document workflows including risk assessments, TBM (Tool Box Meeting) documents, work plans, and safety check lists.

## Technical Architecture

### Schema Hierarchy and Inheritance

The schemas follow a sophisticated inheritance pattern with the `RiskAssessmentDocument` as the base discriminator:

```typescript
RiskAssessmentDocument (Base Schema)
├── FirstRiskAssessmentDocument
├── OccasionalRiskAssessmentDocument  
├── RegularRiskAssessmentDocument
├── TBMDocumentSchema
├── WorkPlanForVehicleOperationsDocumentSchema
└── RiskAssessmentMeetingRecordDocumentSchema
```

**Key Technical Features:**
- **Discriminator Pattern**: Uses MongoDB discriminators with `kind` field for polymorphic documents
- **Embedded Documents**: Complex nested structures with validation
- **Array Validation**: Custom validators for array length constraints
- **Timestamps**: Automatic `createdAt`/`updatedAt` management
- **Soft Delete**: `deletedAt` field for logical deletion

### Core Dependencies

**Internal Dependencies:**
- `RemoBaseSchema` - Base schema foundation
- `RemoBaseGetSchemaReturnType` - Schema factory return type
- Risk Categories schemas (`risk-categories/schemas/`)
- Contractor/Partner Company schemas for document association
- Files schemas for attachment management

**External Dependencies:**
- `mongoose` v8.2.1 - ODM framework
- `@nestjs/swagger` - API documentation decorators
- Custom validation utilities from `mongo-database/utils/validators/`

## Schema Catalog

### 1. Core Document Schemas

#### RiskAssessmentDocument (Base Schema)
- **File**: `risk-assessment-document.schema.ts`
- **Purpose**: Base discriminator schema for all document types
- **Key Fields**:
  - `isSingleTongPlaceDocument`: Boolean flag for site-specific documents
  - `approvalLine`: Embedded approval workflow data
  - `authorName`: Document author information
  - `contractor/partnerCompany/tongPlace`: Document associations
  - `kind`: Discriminator key for document types
  - `startedAt/endedAt`: Work period timestamps
  - `isApproved`: Approval status

#### FirstRiskAssessmentDocument
- **File**: `first-risk-assessment-document.schema.ts`
- **Purpose**: Initial risk assessment documentation
- **Business Logic**: 
  - Supports two risk evaluation modes: Risk Level (HIGH/MIDDLE/LOW) vs Frequency/Intensity
  - Contains construction type risk items with validation
  - Maximum array length: `FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH`

#### TBMDocumentSchema
- **File**: `tbm-document.schema.ts`
- **Purpose**: Tool Box Meeting documentation for daily safety briefings
- **Complex Features**:
  - Can reference source risk assessment documents
  - Four operational modes: RiskLevel, Frequency, RiskAssessmentRegister, Default
  - Safety measure tracking and image attachments
  - Extensive regulatory text in `etcDescription` field (construction safety regulations)

#### WorkPlanForVehicleOperationsDocumentSchema
- **File**: `work-plan-for-vehicle-operation-document.schema.ts`
- **Purpose**: Vehicle operation work planning and safety management
- **Business Model**:
  - Operator and flagger assignment with settlement status
  - Safety checklist integration
  - Attachment support with file validation
  - Working category classification

### 2. Component Schemas

#### ConstructionTypeItemSchema
- **File**: `construction-type-item.schema.ts`
- **Purpose**: Base schema for construction work types
- **Pattern**: Uses discriminator pattern for specialized construction types

#### WorkSafetyCheckListSchema
- **File**: `work-safety-check-list.schema.ts`
- **Purpose**: Safety inspection checklist structure
- **Validation**: Enforces minimum 1 item, maximum `WORK_PLAN_CHECK_ITEM_MAX_LENGTH`

#### SimpleTextItemSchema
- **File**: `simple-text-item-schema.ts`
- **Purpose**: Reusable text item with author tracking
- **Usage**: Used in notes, accidents, and comment systems
- **Validation**: UUID validation for author, text length limits

### 3. Tracking and Confirmation Schemas

#### RiskAssessmentConfirmedListSchema
- **File**: `risk-assessment-confirmed-list.schema.ts`
- **Purpose**: Document confirmation tracking system
- **Features**:
  - Polymorphic document references via `refPath`
  - Unique compound index on date and document
  - Supports both risk assessments and safety education confirmations

#### RiskAssessmentCheckUserSchema
- **File**: `risk-assessment-check-user.schema.ts`
- **Purpose**: Individual user confirmation tracking

## Business Logic Implementation

### Risk Assessment Workflow

1. **Document Creation**: Base `RiskAssessmentDocument` with approval line setup
2. **Type-Specific Data**: Discriminator determines specific schema (First/Occasional/Regular)
3. **Risk Evaluation**: Configurable modes (Level vs Frequency-based)
4. **Approval Process**: Embedded approval line with status tracking
5. **Confirmation Tracking**: Separate confirmation list for user acknowledgments

### TBM (Tool Box Meeting) Process

1. **Source Integration**: Can inherit from existing risk assessments
2. **Daily Safety Brief**: Working day association with task descriptions
3. **Risk Management**: Dynamic risk factors and safety measures
4. **Image Documentation**: Photo evidence with array validation
5. **Regulatory Compliance**: Built-in regulatory text for compliance

### Work Plan Management

1. **Resource Assignment**: Operators and flaggers with settlement tracking
2. **Safety Integration**: Mandatory safety checklist completion
3. **Documentation**: Preliminary research and method documentation
4. **File Attachments**: Comprehensive attachment system

## Technical Specifications

### Validation Constraints

| Constant | Value | Purpose |
|----------|-------|---------|
| `FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH` | Configurable | Max construction types in first assessment |
| `TBM_IMAGES_LIST_LENGTH` | Configurable | Max images in TBM documents |
| `TBM_TASK_DESCRIPTION_MAX_LENGTH` | Configurable | Max task description length |
| `DOCUMENT_ATTACHMENT_MAX_LENGTH` | Configurable | Max attachments per document |
| `RISK_ASSESSMENT_CONFIRM_LIST_LENGTH` | Configurable | Max users in confirmation list |

### Index Strategy

**Performance Indexes:**
- `{ checkWorkingDate: -1, document: -1 }` (unique) - Confirmation queries
- `{ checkWorkingDate: -1 }` - Date-based queries
- Automatic MongoDB indexes on embedded document fields

### Schema Pattern Analysis

**Discriminator Usage:**
```typescript
// Base document with discriminator key
collection: 'riskassessmentdocuments',
discriminatorKey: 'kind'

// Derived schemas extend base with additional fields
FirstRiskAssessmentDocument extends RiskAssessmentDocument
TBMDocumentSchema extends RiskAssessmentDocument
```

**Embedded Document Pattern:**
```typescript
approvalLine: {
  type: ApprovalLine.getSchema().schema,
  required: true,
}
```

**Array Validation Pattern:**
```typescript
constructionTypes: {
  type: [FirstConstructionRiskLevelTypeItemSchema.getSchema().schema],
  validate: arrayLengthValidator<T>(MAX_LENGTH),
}
```

## Integration Points

### With Other Modules

1. **Risk Categories** (`/risk-categories/schemas/`):
   - Provides risk classification data
   - MajorRiskCategoryItemDocument integration

2. **Approval Lines** (`/approval-lines/schemas/`):
   - Embedded approval workflow
   - Document approval state management

3. **Files Module** (`/files/schemas/`):
   - DefaultFileDocument for attachments
   - File metadata and access control

4. **Safety Education** (`/safety-educations/schemas/`):
   - Cross-referenced in confirmation lists
   - Shared validation patterns

5. **User Management**:
   - Author UUID tracking
   - User confirmation systems

### Database Relationships

**Collection Strategy:**
- All risk assessment documents in single collection: `riskassessmentdocuments`
- Discriminator-based type separation
- Embedded vs referenced data based on access patterns

**Reference Patterns:**
- Embedded: Small, frequently accessed data (approval lines, construction types)
- Referenced: Large, independently managed data (source documents, files)

## Reconstruction Guidelines

### Adding New Document Types

1. **Extend Base Schema**:
   ```typescript
   export class NewDocumentSchema extends RemoBaseSchema implements IRiskAssessmentDocument {
     // Additional fields specific to new document type
   }
   ```

2. **Add to Discriminators Array**:
   ```typescript
   export const DocumentDiscriminators = [
     // existing discriminators...
     NewDocumentSchema,
   ];
   ```

3. **Define Collection Name**:
   ```typescript
   static getCollectionName = () => NewDocumentSchema.name.toLowerCase() + 's';
   ```

### Schema Modification Best Practices

1. **Maintain Backward Compatibility**: Use optional fields for new properties
2. **Validation Updates**: Update constants file for new length constraints  
3. **Index Considerations**: Add indexes for new query patterns
4. **API Documentation**: Update Swagger descriptions for new fields

### Performance Optimization

1. **Query Optimization**: 
   - Use discriminator queries: `{ kind: 'specific_type' }`
   - Leverage compound indexes for date-based filtering

2. **Memory Management**:
   - Limit array sizes with validators
   - Use projection for large embedded documents

3. **Validation Efficiency**:
   - Custom validators run only when needed
   - UUID validation for critical reference fields

## Development Standards

### Naming Conventions

- **Schema Classes**: PascalCase with 'Schema' suffix
- **Collection Names**: lowercase with 's' suffix
- **Field Names**: camelCase following domain terminology
- **Discriminator Values**: Collection name format

### Code Quality Requirements

- **API Documentation**: All fields must have Swagger decorators
- **Validation**: Required/optional status clearly defined
- **Type Safety**: HydratedDocument types for all schemas
- **Error Handling**: Meaningful validation error messages

## Monitoring and Maintenance

### Health Checks

1. **Schema Validation**: Ensure all discriminators properly registered
2. **Index Performance**: Monitor query performance on dated collections
3. **Validation Compliance**: Track validation failures for tuning

### Migration Considerations

1. **Schema Evolution**: Use MongoDB schema versioning for major changes
2. **Data Migration**: Plan for discriminator changes and field additions
3. **Rollback Strategy**: Maintain backward-compatible validation

---

*This module represents the document management core of the construction safety system, handling complex workflows from risk assessment creation through approval and confirmation tracking. The schema design supports extensibility while maintaining data integrity and performance.*

## File Summary

| Schema | Lines | Purpose | Complexity |
|--------|-------|---------|------------|
| risk-assessment-document.schema.ts | 227 | Base discriminator | High |
| first-risk-assessment-document.schema.ts | 144 | Initial risk assessment | Medium |
| tbm-document.schema.ts | 261 | Tool Box Meeting docs | High |
| work-plan-for-vehicle-operation-document.schema.ts | 284 | Vehicle work planning | High |
| simple-text-item-schema.ts | 66 | Reusable text component | Low |
| construction-type-item.schema.ts | 66 | Construction type base | Medium |
| work-safety-check-list.schema.ts | 64 | Safety checklist | Medium |
| risk-assessment-confirmed-list.schema.ts | 116 | Confirmation tracking | Medium |

**Total**: 26 schema files implementing comprehensive document management system for construction site safety operations.