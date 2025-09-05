# Safety Educations Constants Module

## Overview

The Safety Educations Constants module provides standardized field selection and projection configurations for safety education data queries across both MySQL (TypeORM) and MongoDB (Mongoose) databases. This module ensures consistent data retrieval patterns for safety education metadata and documents throughout the system.

## Purpose

This module centralizes query configuration constants to:
- Standardize field selection for TypeORM entities
- Define MongoDB document projections
- Ensure consistent data exposure across different database operations
- Maintain data access patterns for safety education functionality

## Technical Architecture

### Database Integration Pattern
The module implements a dual-database query configuration pattern:

```typescript
// MySQL/TypeORM Configuration
FindOptionsSelect<SafetyEducationMetaData>

// MongoDB/Mongoose Configuration  
ProjectionType<SafetyEducationDocument>
```

### Module Structure
```
constants/
├── safety-education-meta-data.default-select.ts    # TypeORM field selection
└── safety-education.default-projection.ts          # MongoDB projection
```

## Core Implementation

### 1. SafetyEducationMetaDataDefaultSelect (safety-education-meta-data.default-select.ts:4-15)

**Purpose**: Defines default field selection for TypeORM SafetyEducationMetaData entity queries.

**Type**: `FindOptionsSelect<SafetyEducationMetaData>`

**Selected Fields**:
- `uuid`: Unique identifier for safety education metadata
- `isSpecial`: Boolean flag indicating special education requirements
- `sortingIndex`: Numeric value for ordering/ranking education items
- `title`: Education title/name
- `content`: Education content/description
- `version`: Version tracking for education materials
- `createdAt`, `updatedAt`, `deletedAt`: Standard audit timestamps

**Dependencies**:
- TypeORM `FindOptionsSelect`
- SafetyEducationMetaData entity from `../entities/safetyEducationMetaData.entity`

### 2. SAFETY_EDUCATION_DEFAULT_PROJECTION (safety-education.default-projection.ts:4-25)

**Purpose**: Defines MongoDB projection for SafetyEducation document queries.

**Type**: `ProjectionType<SafetyEducationDocument>`

**Projected Fields**:

**Core Identifiers**:
- `_id`: MongoDB document identifier
- `contractor`: Associated contractor information
- `tongPlace`: Workplace/construction site reference

**Education Metadata**:
- `safetyEducationMetaData`: Reference to education template/metadata
- `educationCategory`: Primary education classification
- `educationCategorySub`: Secondary education classification
- `userInputEducationCategory`: Custom/user-defined category

**Education Details**:
- `educationDate`: When education was conducted
- `educationTimes`: Duration or frequency of education
- `educationTarget`: Target audience/participants
- `educationalMethod`: Teaching methodology used
- `placeOfEducation`: Physical location where education occurred

**Workflow & Authorization**:
- `approvalLine`: Approval workflow reference
- `authorName`: Education conductor/author
- `jobTitle`: Author's job title/position
- `isApproved`: Approval status flag

**Audit Fields**:
- `createdAt`, `updatedAt`, `deletedAt`: Standard timestamps

**Dependencies**:
- Mongoose `ProjectionType`
- SafetyEducationDocument from `../schemas/safety-education.schema`

## Business Logic & Rules

### Data Access Patterns
1. **Metadata Queries**: Use `SafetyEducationMetaDataDefaultSelect` for template/reference data
2. **Document Queries**: Use `SAFETY_EDUCATION_DEFAULT_PROJECTION` for actual education records
3. **Version Control**: Metadata includes version tracking for education content updates
4. **Approval Workflow**: Documents include approval line and status tracking

### Field Selection Strategy
- **Security**: Excludes sensitive internal fields not needed for business operations
- **Performance**: Optimizes queries by selecting only necessary fields
- **Consistency**: Provides standardized field sets across different query contexts
- **Audit Trail**: Maintains complete timestamp tracking for compliance

## Integration Points

### With Other Components

**Safety Education Entities** (`../entities/`):
- SafetyEducationMetaData: Template/metadata entity for education types
- Provides structure for metadata field selections

**Safety Education Schemas** (`../schemas/`):
- SafetyEducationDocument: MongoDB document schema for education records
- Defines document structure for projections

**Safety Education Services**:
- Used in service layer for consistent data retrieval
- Applied in repository pattern implementations

**Safety Education DTOs** (`../dto/`):
- Projection fields align with response DTO structures
- Ensures API consistency between database queries and responses

## Technical Specifications

### Type Safety
- Full TypeScript type safety with generic constraints
- Compile-time validation of field selections
- IDE autocomplete support for available fields

### Query Optimization
- Reduces data transfer by selecting only needed fields
- Improves query performance in both MySQL and MongoDB
- Supports database-specific optimization patterns

### Database Compatibility
- **MySQL/TypeORM**: Uses `FindOptionsSelect` for SQL field selection
- **MongoDB/Mongoose**: Uses `ProjectionType` for document field projection
- Maintains consistency across dual database architecture

## Usage Examples

### TypeORM Query with Default Selection
```typescript
const metaData = await repository.findOne({
  select: SafetyEducationMetaDataDefaultSelect,
  where: { uuid: metaDataUUID }
});
```

### MongoDB Query with Default Projection
```typescript
const educations = await model.find(
  { tongPlace: tongPlaceId },
  SAFETY_EDUCATION_DEFAULT_PROJECTION
);
```

## Maintenance Guidelines

### Field Addition
1. Add new fields to appropriate constant
2. Ensure field exists in underlying entity/schema
3. Update related DTOs if exposed in API
4. Verify query performance impact

### Version Management
- Track changes to field selections
- Maintain backward compatibility where possible
- Document breaking changes in field access patterns

## Security Considerations

### Data Exposure
- Constants exclude internal system fields
- Approval workflow data is included for business logic
- Audit fields are exposed for transparency and compliance

### Access Control
- Field selection works with existing guard/permission systems
- No sensitive authentication data in projections
- Maintains principle of least privilege for data access

## Reconstruction Guidelines

To rebuild this module:

1. **Analyze Entity Structure**: Review SafetyEducationMetaData entity fields
2. **Review Schema Definition**: Examine SafetyEducationDocument schema
3. **Determine Business Requirements**: Identify needed fields for each use case
4. **Create Selection Constants**: Define TypeORM and MongoDB projections
5. **Validate Integration**: Test with existing service layer queries
6. **Update Documentation**: Reflect any changes in field selections

## Domain Context

Within the Safety Management domain, this module supports:
- **Safety Education Templates**: Standardized education content management
- **Education Record Tracking**: Individual education session documentation
- **Compliance Reporting**: Audit trail for safety training requirements
- **Approval Workflows**: Integration with organizational approval processes

This component is essential for maintaining data consistency and query performance in the safety education management system, supporting both template-based education delivery and comprehensive record keeping for compliance purposes.