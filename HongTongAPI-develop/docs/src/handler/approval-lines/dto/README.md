# Approval Lines DTO Documentation

## Overview

The approval-lines DTO module provides data transfer objects for managing approval workflow lines in the TongPlace system. These DTOs handle the creation, querying, and modification of approval lines that are used for document approval processes such as risk assessments, TBM (Tool Box Meetings), safety education, and work plans.

## Technical Architecture

### Domain Position
- **Domain**: Approval Workflow Management (P2 - Supporting Module)
- **Layer**: API Data Transfer Layer
- **Dependencies**: approval-items, documents, base utilities
- **Primary Database**: MySQL (via TypeORM entities)
- **Secondary Database**: MongoDB (for document storage)

### Module Structure
```
src/handler/approval-lines/dto/
├── create-approval-line.dto.ts         # Creation DTOs
├── find-approval-line.dto.ts          # Query DTOs
├── search-partner-companies.dto.ts     # Search DTOs
└── update-approval-line.dto.ts        # Update DTOs
```

## Core Components

### 1. CreateApprovalLineDto

**Purpose**: Creates basic approval lines without approval items.

**Properties**:
- `category`: Approval line category (RISK_ASSESSMENT, TBM, SAFETY_EDUCATION, WORK_PLAN, RISK_ASSESSMENT_MEETING_RECORD)
- `name`: Approval line name
- `pinState`: Whether the line is pinned/fixed
- `tongPlaceUUID`: Required workplace identifier
- `contractorUUID`: Optional contractor identifier  
- `partnerCompanyUUID`: Optional partner company identifier

**Validation**:
- Category must be valid enum value
- All UUIDs must be valid v4 format
- Name is required string
- Pin state is required boolean

### 2. CreateApprovalLineWithApprovalItemsDto

**Purpose**: Creates approval lines with embedded approval items.

**Key Features**:
- Includes approval items array (2-7 items)
- Category-specific item limits (TBM/Safety: max 3, Risk Assessment: max 7)
- Optional pin state (defaults to false)
- Constructor support for programmatic creation

**Business Rules**:
- Minimum 2 approval items required
- Maximum 7 approval items allowed
- Pin state is optional during creation

### 3. CreateApprovalLineDocumentDto

**Purpose**: Creates approval line documents in MongoDB.

**Inheritance**: Extends `ModifyRiskAssessmentMongoDBDocumentBaseDto<ApprovalLineDocument>`

**MongoDB Integration**:
- Stores approval line metadata
- Links to approval items collection
- Supports both contractor and partner company lines

### 4. FindApprovalLineDto

**Purpose**: Query individual approval lines.

**Query Options**:
- By approval line UUID
- By workplace UUID
- By contractor UUID
- By partner company UUID
- All parameters are optional for flexible querying

### 5. FindApprovalLineQueryDto

**Purpose**: Query approval lines with filtering.

**Filtering Options**:
- By category (enum validation)
- By contractor UUID (required for contractor lines)
- By partner company UUID (required for partner company lines)

### 6. SearchPartnerCompaniesForCreateApproveLineDto

**Purpose**: Search partner companies for approval line creation.

**Components**:
- `SearchPartnerCompaniesForCreateApproveLineParamsDto`: URL parameters
- `SearchPartnerCompaniesForCreateApproveLineQueryDto`: Query parameters
- `SearchPartnerCompaniesForCreateApproveLineDto`: Combined search DTO

**Search Features**:
- Keyword search in company names
- Pagination support (default 20 items, page 1)
- Workplace-scoped search

### 7. UpdatePinStateApprovalLineDto

**Purpose**: Updates the pin state of approval lines.

**Properties**:
- `approvalLineUUID`: Target approval line
- `tongPlaceUUID`: Workplace context
- `pinState`: New pin state

## Dependencies

### Internal Dependencies
- `../../approval-items/dto/create-approval-item.dto` - Approval item DTOs
- `../../documents/dto/update-document.dto` - Document modification base
- `../enum/approval-line-category.enum` - Category definitions
- `../schemas/approval-line.schema` - MongoDB schema
- `../../../base/pageNation` - Pagination utilities

### External Dependencies
- `@nestjs/swagger` - API documentation
- `class-validator` - DTO validation
- `../../../utils/EnumUtil` - Enum utilities
- `../../../utils/MarkDownUtils` - Documentation utilities
- `../../../types/dto/document/risk-assessment-document` - Type definitions

## Business Logic

### Approval Line Categories
```typescript
enum APPROVAL_LINE_CATEGORY {
  RISK_ASSESSMENT = 'RISK_ASSESSMENT',
  TBM = 'TBM', 
  SAFETY_EDUCATION = 'SAFETY_EDUCATION',
  WORK_PLAN = 'WORK_PLAN',
  RISK_ASSESSMENT_MEETING_RECORD = 'RISK_ASSESSMENT_MEETING_RECORD'
}
```

### Approval Item Limits
- **TBM**: Maximum 3 approval items
- **Safety Education**: Maximum 3 approval items  
- **Risk Assessment**: Maximum 7 approval items
- **Work Plan**: Maximum 7 approval items
- **Risk Assessment Meeting Record**: Maximum 7 approval items

### Pin State Behavior
- **Creation**: Pin state defaults to false
- **Update**: Pin state can be modified independently
- **Business Rule**: Pinned lines are prioritized in UI

## Integration Points

### With Approval Items
- Approval lines contain approval items
- Items define the actual approvers and their order
- Validation ensures proper item count per category

### With Documents
- Approval lines are used in document approval workflows
- MongoDB document storage for approval metadata
- Links to risk assessment documents

### With Organizations
- Contractor-specific approval lines
- Partner company-specific approval lines
- Workplace-scoped approval lines

## API Documentation Features

### Swagger Integration
- Comprehensive API documentation
- GFM table generation for enum values
- Detailed property descriptions
- Validation constraint documentation

### Enum Documentation
Uses `generateGFMTable` utility to create markdown tables for enum values:
```
| 키 | 설명 |
|---|---|
| RISK_ASSESSMENT | 위험성 평가 |
| TBM | TBM |
| SAFETY_EDUCATION | 안전교육 |
```

## Validation Patterns

### Standard Validations
- `@IsString()` - String type validation
- `@IsUUID(4)` - UUID v4 format validation
- `@IsBoolean()` - Boolean type validation
- `@IsEnum()` - Enum value validation
- `@IsOptional()` - Optional field validation

### Array Validations
- `@ArrayMinSize(2)` - Minimum array size
- `@ArrayMaxSize(7)` - Maximum array size
- Applied to approval items arrays

### Custom Validations
- `@Length(0, 1000)` - String length validation for search keywords
- Category-specific business rule validation in service layer

## Error Handling

### Validation Errors
- Invalid UUID format
- Invalid enum values
- Array size violations
- Required field violations

### Business Rule Errors
- Exceeding category-specific item limits
- Invalid organization associations
- Duplicate approval line names

## Performance Considerations

### Query Optimization
- UUID-based lookups for fast retrieval
- Optional parameters for flexible querying
- Pagination for large result sets

### Database Interaction
- Separate MySQL and MongoDB operations
- Efficient relationship loading
- Minimal data transfer in DTOs

## Security Considerations

### Access Control
- Organization-scoped approval lines
- UUID-based resource identification
- Input validation prevents injection

### Data Validation
- All user inputs are validated
- Enum constraints prevent invalid categories
- UUID format validation prevents malformed IDs

## Technical Specifications

### Supported Operations
- Create approval lines (with/without items)
- Query approval lines (flexible filtering)
- Update pin state
- Search partner companies
- MongoDB document creation

### Data Types
- `ApprovalLineCategoryType` - Category enum type
- `CreateApprovalItemWithLineDto[]` - Approval items array
- `CreateApprovalItemDocumentDto[]` - Document items array
- `ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType` - Document properties

### Constructor Support
All DTOs provide optional constructor parameters for programmatic creation:
```typescript
new CreateApprovalLineDto({
  category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
  name: "Risk Assessment Line",
  pinState: false,
  tongPlaceUUID: "workplace-uuid"
})
```

## Reconstruction Guidelines

### Adding New Categories
1. Update `APPROVAL_LINE_CATEGORY` enum
2. Add category to GFM table documentation
3. Update validation in service layer
4. Update item count limits if needed

### Extending DTOs
1. Add new properties with proper validation
2. Update constructor parameters
3. Add Swagger documentation
4. Update related response DTOs

### Database Schema Changes
1. Update TypeORM entities
2. Update MongoDB schemas
3. Create appropriate migrations
4. Update DTO type definitions

### Integration Changes
1. Update dependent modules
2. Update API documentation
3. Update test cases
4. Update error handling

This DTO module provides a comprehensive foundation for approval line management in the TongPlace system, supporting flexible workflow creation and management with proper validation and documentation.