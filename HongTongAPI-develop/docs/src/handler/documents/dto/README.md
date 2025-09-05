# Documents DTO Module

## Overview

The `documents/dto` folder contains the largest collection of Data Transfer Objects (DTOs) in the HongTong construction site management system, with **45 files** representing the most comprehensive API interface module. This component is classified as **P1 (Core Business)** functionality, providing critical data validation, transformation, and API contracts for the extensive document management ecosystem.

## Component Purpose

This DTO module defines the complete API contract for document management operations, covering risk assessments, TBM (Tool Box Meeting) documents, work plans, meeting records, and their associated workflows. It serves as the primary interface layer between external APIs and the complex document business logic.

## Technical Architecture

### DTO Organization Structure

The 45 DTO files are organized into the following functional categories:

#### 1. Core Document Operations (4 files)
- `create-document.dto.ts` - Main document creation interface (1,132 lines)
- `get-document.dto.ts` - Document retrieval and querying (448 lines) 
- `update-document.dto.ts` - Document modification operations (429 lines)
- `notify-document.dto.ts` - Document notification contracts

#### 2. Risk Assessment DTOs (13 files)
**Risk Assessment Creation:**
- `create-risk-assessment-check-user.dto.ts` - User verification for risk assessments
- `create-risk-assessment-confirm-list.dto.ts` - Confirmation list creation
- `find-risk-assessment-confirm-list.dto.ts` - Confirmation list queries
- `init-confirm-list-with-attendance-history.dto.ts` - Initialize with attendance data

**Risk Category Management:**
- `create-risk-category.dto.ts` - Risk category definitions (215 lines)
- `search-risk-category.dto.ts` - Risk category search operations
- `delete-risk-category.dto.ts` - Risk category removal

**Risk Assessment Workflow:**
- `send-risk-assessment.dto.ts` - Risk assessment distribution (80 lines)
- `delete-risk-assessment.dto.ts` - Risk assessment deletion
- `update-risk-assessment-record-meeting-document.dto.ts` - Meeting record updates

**Additional Risk Factors:**
- `create-additional-risk-factor.dto.ts` - Additional risk identification
- `update-additional-risk-factor.dto.ts` - Risk factor modifications
- `delete-additional-risk-factor.dto.ts` - Risk factor removal

#### 3. TBM (Tool Box Meeting) DTOs (7 files)
- `create-tbm-acha-accident.dto.ts` - Near-miss accident recording
- `create-tbm-image.dto.ts` - TBM image attachments
- `create-tbm-note.dto.ts` - TBM meeting notes
- `send-tbm-document.dto.ts` - TBM document distribution
- `update-tbm-document.dto.ts` - TBM document modifications
- `delete-tbm-acha-accident.dto.ts` - Near-miss deletion
- `delete-tbm-image.dto.ts` - TBM image removal
- `delete-tbm-note.dto.ts` - TBM note deletion

#### 4. Work Plan DTOs (3 files)
- `create-work-plan-document.dto.ts` - Work plan creation
- `create-work-plan-actor.dto.ts` - Work plan personnel assignment
- `update-work-plan-document.dto.ts` - Work plan modifications

#### 5. Safety and Review DTOs (5 files)
- `create-work-safety-check-list.dto.ts` - Safety checklist creation
- `create-work-safety-check-item.dto.ts` - Individual safety items
- `create-review-item.dto.ts` - Review item creation
- `delete-review-item.dto.ts` - Review item deletion
- `create-take-action-result.dto.ts` - Action result recording
- `update-take-action-result.dto.ts` - Action result updates
- `delete-take-action-result.dto.ts` - Action result deletion

#### 6. Optional Information DTOs (3 files)
- `create-optional-information.dto.ts` - Optional document data
- `delete-optional-information.dto.ts` - Optional data removal
- `create-preliminary-research.dto.ts` - Preliminary research data

#### 7. Utility and Support DTOs (10 files)
- `create-default-file.dto.ts` - File attachment handling
- `change-confirm-state.dto.ts` - Confirmation state management
- `delete-confirm-and-un-confirm.dto.ts` - Confirmation deletion
- `update-approval-line.dto.ts` - Approval workflow updates
- `update-occasional-document.dto.ts` - Occasional document updates
- `create-occasional-risk-frequency-assessment.dto.ts` - Frequency assessments
- `create-occasional-risk-level-assessment.dto.ts` - Risk level assessments

## Core Implementation Details

### Advanced DTO Patterns

#### 1. Multi-Entity Document Creation Pattern
**File**: `create-document.dto.ts:70-917`

```typescript
// Base document creation
export class CreateDocumentDto {
  @IsEnum(DOCUMENT_TYPE_ENUM)
  type: DocumentTypeEnumType;
}

// Multi-stakeholder parameter DTOs
export class CreateContractorDocumentParamsDto {
  @IsUUID(4) contractorUUID: string;
}

export class CreatePartnerCompanyDocumentParamsDto {
  @IsUUID(4) partnerCompanyUUID: string;
}

export class CreateTongPlaceDocumentParamsDto {
  @IsUUID(4) tongPlaceUUID: string;
}
```

#### 2. Complex Risk Assessment Structure
**File**: `create-document.dto.ts:197-315`

The risk assessment DTOs implement a hierarchical structure:
```
CreateRiskAssessmentConstructionTypeItemDto
├── majorCategory: CreateRiskAssessmentMajorCategoryItemDto
    ├── subCategories: Array<CreateRiskAssessmentSubCategoryItemDto>
        ├── riskFactorCategories: Array<CreateRiskAssessmentRiskFactorCategoryItemDto>
            ├── riskCounterMeasureCategory: CreateRiskAssessmentConstructionTypeItemPropertyDto
            ├── constructionStartDate: Date
            ├── constructionEndDate: Date
            └── riskLevel: RiskLevel
```

#### 3. TBM Document Integration Pattern
**File**: `create-document.dto.ts:367-558`

```typescript
export class CreateTBMBodyBaseDto {
  @IsUUID(4) tongPlaceUUID: string;
  @IsUUID(4) approveLineUUID: string;
  @IsOptional() @IsMongoId() riskAssessmentDocumentId?: string;
  @MaxLength(TBM_TASK_DESCRIPTION_MAX_LENGTH) taskDescription?: string;
  @ValidateNested({ each: true }) notes?: Array<CreateNoteItemDto>;
  @ValidateNested({ each: true }) aChaAccidents?: Array<CreateAChaAccidentItemDto>;
  @IsEnum(TBMRiskLevelMode) riskLevelMode: TBMRiskLevelMode;
}
```

#### 4. Work Plan Vehicle Operations Pattern
**File**: `create-document.dto.ts:559-784`

Complex work plan with multiple file upload fields:
```typescript
export class CreateContractorWorkPlanForVehicleDocumentBodyDto {
  @Type(() => Number) @IsNumber() workingCategory: WorkPlanWorkingCategoryType;
  @MaxLength(TITLE_LENGTH_CONSTANT) workingName: string;
  @ValidateNested({ each: true }) operators: Array<CreateWorkPlanActorDto>;
  @ValidateNested({ each: true }) flaggers: Array<CreateWorkPlanActorDto>;
  
  // Multiple file upload fields with specialized naming conventions
  @Exclude({ toPlainOnly: true }) operator_certification_images?: string[];
  @Exclude({ toPlainOnly: true }) flagger_certification_images?: string[];
  @Exclude({ toPlainOnly: true }) preliminary_research_files?: string[];
}
```

### Advanced Query and Retrieval Patterns

#### Document Query DTO
**File**: `get-document.dto.ts:51-207`

```typescript
export class GetAllDocumentQueryDto extends PageNation {
  @IsUUID(4) tongPlaceUUID: string;
  @IsOptional() kind?: string; // Document discriminator
  @IsOptional() partnerCompanyUUID?: string;
  @IsOptional() contractorUUID?: string;
  @IsOptional() workingDay?: Date; // TBM-specific
  @IsIn(['workingDay', 'meetingDay', 'createdAt']) sortKey?: string;
  @IsOptional() withDeleted?: boolean;
}
```

#### Complex Range Query Pattern
**File**: `get-document.dto.ts:264-409`

```typescript
export class GetOneRiskAssessmentDocumentWithRangeQueryDto {
  @IsOptional() @IsDateString() cursor?: Date;
  @IsOptional() @IsDateString() startedAt?: Date;
  @IsOptional() @IsDateString() endedAt?: Date;
}
```

### MongoDB Document Update Pattern

#### Base Document Modification
**File**: `update-document.dto.ts:157-224`

```typescript
export class ModifyRiskAssessmentMongoDBDocumentBaseDto<
  T extends ModifyRiskAssessmentModelType
> {
  @IsOptional() @IsMongoId() _id?: string;
  @IsOptional() @IsDateString() createdAt?: Date;
  @IsOptional() @IsDateString() updatedAt?: Date;
  
  @Expose({ toPlainOnly: true }) private _initialized = false;
  @Expose({ toPlainOnly: true }) private _model: Model<T>;
  
  getDocument(): T {
    if (!this._model) throw new NotInitializedError();
    return new this._model({ ...instanceToPlain(this, {}) });
  }
  
  initialize(model: Model<T>): void {
    if (this.isInitialized) throw new InitializeConflictError();
    this._model = model;
    this._initialized = true;
  }
}
```

### FCM Notification Integration

#### Document Notification Pattern
**File**: `send-risk-assessment.dto.ts:8-79`

```typescript
export class SendFirstRiskAssessmentDto extends RemoFcmDataBaseDto<FirstRiskAssessmentDocumentDocument> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: FirstRiskAssessmentDocumentDocument;
  }) {
    super();
    // FCM notification setup for document distribution
  }
}
```

## Dependencies

### Internal Dependencies
- **Base Classes**: `../../../base/pageNation`, `../../../base/remoBaseSchema`
- **Schema Integration**: 26 MongoDB schemas from `../schemas/`
- **Entity Integration**: TongPlace, ApprovalLine entities
- **Constants**: Validation constants from `../../../constants/`
- **Utilities**: Enum utilities, markdown utilities, transform wrappers
- **Error Handling**: Custom document-specific exceptions

### External Dependencies
- **NestJS**: `@nestjs/swagger` for API documentation
- **class-validator**: Comprehensive validation decorators
- **class-transformer**: Object transformation and type conversion  
- **Mongoose**: MongoDB integration (`Types.ObjectId`, `Model`)

## Business Logic and Rules

### Multi-Stakeholder Document Creation
Documents can be created by three different entity types:
1. **Contractors** (individual construction companies)
2. **Partner Companies** (subcontractor organizations)
3. **TongPlaces** (construction sites directly)

Each stakeholder type has specific parameter DTOs to handle their context and permissions.

### Risk Assessment Workflow
1. **Construction Type Hierarchy**: Major → Sub → Risk Factor → Counter Measure
2. **Risk Level Assessment**: Each risk factor assigned a risk level (LOW, MEDIUM, HIGH, VERY_HIGH)
3. **Date Range Validation**: Construction periods with start/end date validation
4. **Approval Integration**: All documents require approval line assignment

### TBM Meeting Management
1. **Source Integration**: TBM documents can be created from existing risk assessments
2. **Image Management**: Specialized file upload handling for TBM photos
3. **Near-Miss Recording**: A-Cha accident tracking within TBM workflow
4. **Risk Level Modes**: Different assessment modes (frequency, intensity, basic)

### Work Plan Vehicle Operations
1. **Personnel Assignment**: Separate operators and flaggers with certification tracking
2. **Multi-File Support**: Different file types for certifications, research, specifications
3. **Safety Checklists**: Integrated safety verification requirements
4. **Working Category**: Predefined work types with Korean descriptions

## Integration Points

### Document Management Ecosystem
- **MongoDB Schemas**: Direct integration with 26 schema types
- **File Management**: AWS S3 integration through multer configuration
- **Approval Workflow**: Integration with approval-lines module
- **Risk Categories**: Deep integration with risk-categories module (37 files)

### Notification System
- **FCM Integration**: Push notification support for document distribution
- **WebSocket Events**: Real-time document updates via message-gateway
- **Email Notifications**: Integration with AWS SES for document alerts

### Construction Site Integration
- **Multi-Site Support**: Single and multi-site document handling
- **Timezone Management**: IANA timezone support for global operations
- **Attendance Integration**: Document confirmation linked to attendance records

## Technical Specifications

### Validation Complexity Analysis
| Category | Files | Validation Decorators | Specialized Features |
|----------|-------|----------------------|---------------------|
| Risk Assessment | 13 | 180+ | Hierarchical validation, risk level enums |
| TBM Documents | 7 | 90+ | File upload validation, image handling |
| Work Plans | 3 | 85+ | Multi-file upload, personnel certification |
| Core Operations | 4 | 120+ | Complex nested object validation |
| Utility DTOs | 18 | 200+ | Specialized business rule validation |

### File Upload Patterns
The DTOs support multiple file upload patterns:
- **Single Files**: `tbm_images: string`
- **Array Files**: `attachments?: string[]`
- **Named Files**: `operator_certification_images?: string[]`
- **Excluded Files**: `@Exclude({ toPlainOnly: true })` for transform safety

### MongoDB Integration Features
- **ObjectId Validation**: `@IsMongoId()` for MongoDB document references
- **Document Transformation**: `instanceToPlain()` for clean document creation
- **Model Initialization**: Lazy loading pattern for MongoDB models
- **Type Safety**: Generic type constraints for schema validation

## Performance Characteristics

### Large File Analysis
**Largest DTOs by Line Count:**
1. `create-document.dto.ts` - 1,132 lines (comprehensive document creation)
2. `get-document.dto.ts` - 448 lines (complex query operations)
3. `update-document.dto.ts` - 429 lines (modification operations)
4. `create-risk-category.dto.ts` - 215 lines (risk hierarchy management)

### Validation Performance
- **Nested Validation**: Deep object validation with `@ValidateNested()`
- **Array Constraints**: Size limits with `@ArrayMinSize()` and `@ArrayMaxSize()`
- **String Constraints**: Length validation with custom constants
- **Enum Validation**: Type-safe enum constraints with Swagger documentation

## Usage Patterns

### Document Creation Flow
```typescript
// 1. Parameter validation
const params = new CreateContractorDocumentParamsDto({ contractorUUID });

// 2. Body validation
const body = new CreateContractorFirstRiskAssessmentDocumentBodyDto({
  tongPlaceUUID,
  approveLineUUID,
  type: DOCUMENT_API_PATH_ENUM.FIRST_RISK_ASSESSMENT,
  constructionTypes: [...] // Hierarchical risk data
});

// 3. Service processing with validation
const result = await documentsService.createRiskAssessment(params, body);
```

### Query and Retrieval Pattern
```typescript
// Complex multi-parameter query
const query = new GetAllDocumentQueryDto({
  tongPlaceUUID,
  kind: 'first-risk-assessments',
  partnerCompanyUUID,
  workingDay: new Date(),
  sortKey: 'workingDay',
  withDeleted: false
});

const documents = await documentsService.findDocuments(query);
```

### Update and Modification Pattern
```typescript
// Initialize modifiable DTO with MongoDB model
const updateDto = new ModifyRiskAssessmentDocumentBodyBaseDto({
  constructionTypes: [...]
});
updateDto.initialize(RiskAssessmentModel);

// Get MongoDB document for update
const document = updateDto.getDocument();
await document.save();
```

## Reconstruction Guidelines

### If Rebuilding This Component
1. **Maintain Hierarchy**: Preserve the risk assessment hierarchical structure (Major → Sub → Factor → Measure)
2. **File Upload Patterns**: Keep specialized file upload naming conventions and validation
3. **Multi-Stakeholder Support**: Maintain separate parameter DTOs for Contractor/PartnerCompany/TongPlace contexts
4. **MongoDB Integration**: Preserve the model initialization pattern for type safety
5. **Validation Completeness**: Maintain comprehensive validation with business rule constraints

### Extension Patterns
```typescript
// Adding new document type
export class CreateNewDocumentTypeDto extends CreateRiskAssessmentBodyBaseDto {
  @ApiProperty({ description: 'New field description' })
  @IsString()
  @MaxLength(NEW_FIELD_MAX_LENGTH)
  newField: string;
  
  @ValidateNested({ each: true })
  newComplexField: Array<NewComplexFieldDto>;
}

// Adding new query parameter
export class GetNewDocumentQueryDto extends GetAllDocumentQueryDto {
  @IsOptional()
  @IsEnum(NewFilterEnum)
  newFilter?: NewFilterEnum;
}
```

### Performance Optimization Opportunities
1. **DTO Splitting**: Consider splitting large DTOs into focused smaller ones
2. **Validation Caching**: Implement validation result caching for repeated operations
3. **Lazy Loading**: Extend lazy loading patterns for heavy nested validations
4. **Selective Validation**: Implement conditional validation based on document types

## Security Considerations

### Input Validation
- **UUID Validation**: All entity references validated as UUIDs
- **File Size Limits**: Controlled through constants (`DOCUMENT_ATTACHMENT_MAX_LENGTH`)
- **String Length Limits**: All text fields have maximum length constraints
- **Enum Constraints**: Type-safe enum validation prevents invalid values

### Data Sanitization
- **Transform Patterns**: Safe object transformation with `class-transformer`
- **Exclude Patterns**: Sensitive fields excluded from plain object conversion
- **Nested Validation**: Deep validation prevents injection through nested objects

## Related Components

### Document Management Ecosystem
- `documents/schemas` - MongoDB schema definitions (26 files)
- `documents/entities` - MySQL entity definitions (2 files)
- `documents/constants` - Query optimization constants
- `documents/responses` - API response types (14 files)
- `documents/services` - Business logic implementation
- `documents/controllers` - API endpoint handlers

### Cross-Module Integration
- `risk-categories` - Risk assessment taxonomy (37 files)
- `approval-lines` - Document approval workflow
- `emergency-sirens` - FCM notification base classes
- `tong-places` - Construction site context
- `contractors` & `partner-companies` - Stakeholder management

---

*This documentation represents the P1 core business functionality for document management DTOs in the HongTong construction management system. With 45 files and over 5,000 lines of validation logic, this module provides the most comprehensive API interface in the entire system, supporting complex document workflows, multi-stakeholder operations, and extensive business rule validation.*