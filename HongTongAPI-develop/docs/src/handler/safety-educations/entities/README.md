# Safety Educations Entities Module

## Overview

The Safety Educations Entities module defines the MySQL/TypeORM data model for safety education metadata management. This module contains the `SafetyEducationMetaData` entity which serves as the template and configuration system for safety education documents. The entity provides a standardized structure for education content, categorization, and versioning within the construction site safety management system.

## Purpose

This module serves as the persistent data layer for safety education templates:
- Define standardized safety education content templates
- Provide versioning and sorting capabilities for education materials
- Support special education category management
- Enable content management for reusable safety education templates
- Maintain audit trails for education content changes

## Technical Architecture

### Entity Design Pattern
The module follows the established HongTong entity architecture pattern:

```typescript
RemoBaseWithOutPKAndUUIDParanoidVersioningEntity
    ↓ (inheritance)
SafetyEducationMetaData
    ↓ (usage)
Safety Education Documents (MongoDB)
```

### Database Integration
- **Primary Database**: MySQL 8.0+ with TypeORM
- **Secondary Usage**: Referenced by MongoDB safety education documents
- **Indexing Strategy**: Non-unique index on sortingIndex for performance
- **Primary Key**: UUID-based primary key generation

## Core Implementation

### SafetyEducationMetaData Entity (safetyEducationMetaData.entity.ts:9-21)

**Purpose**: Template and metadata storage for safety education content.

**Inheritance**: Extends `RemoBaseWithOutPKAndUUIDParanoidVersioningEntity`

**Inherited Features**:
- **Paranoid Deletion**: Soft delete functionality with `deletedAt` timestamp
- **Versioning**: Built-in version tracking for content changes
- **Audit Trail**: `createdAt` and `updatedAt` timestamps
- **Base Structure**: Standard HongTong entity foundation

**Entity Specifications**:
```typescript
@Entity()
export class SafetyEducationMetaData extends RemoBaseWithOutPKAndUUIDParanoidVersioningEntity
```

### Field Definitions

#### 1. Primary Identifier (safetyEducationMetaData.entity.ts:10-11)
```typescript
@Column({ name: 'uuid', type: 'uuid', primary: true, generated: 'uuid' })
uuid: string;
```
- **Type**: UUID v4 string
- **Purpose**: Primary key and external reference identifier
- **Generation**: Automatic UUID generation by database
- **Usage**: Referenced in MongoDB documents and API operations

#### 2. Sorting Index (safetyEducationMetaData.entity.ts:12-14)
```typescript
@Index({ unique: false })
@Column({ nullable: true })
sortingIndex: number;
```
- **Type**: Nullable number
- **Purpose**: Ordering and ranking of education templates
- **Index**: Non-unique index for query performance
- **Business Logic**: Lower numbers typically indicate higher priority

#### 3. Special Education Flag (safetyEducationMetaData.entity.ts:15-16)
```typescript
@Column({ nullable: false, default: false })
isSpecial: boolean;
```
- **Type**: Boolean with default false
- **Purpose**: Identifies special education requirements
- **Business Logic**: Special educations may have different validation rules
- **Usage**: Referenced in DTO validation and business logic

#### 4. Education Title (safetyEducationMetaData.entity.ts:17-18)
```typescript
@Column({ nullable: false, length: TITLE_LENGTH_CONSTANT })
title: string;
```
- **Type**: Non-nullable string
- **Length Constraint**: `TITLE_LENGTH_CONSTANT` from shared constants
- **Purpose**: Human-readable name for the education template
- **Usage**: Displayed in UI and referenced in documents

#### 5. Education Content (safetyEducationMetaData.entity.ts:19-20)
```typescript
@Column({ nullable: false, length: DESCRIPTION_LENGTH_CONSTANT })
content: string;
```
- **Type**: Non-nullable string
- **Length Constraint**: `DESCRIPTION_LENGTH_CONSTANT` from shared constants
- **Purpose**: Detailed description or content of the education
- **Usage**: Template content for safety education documents

## Business Logic & Rules

### Data Integrity Rules
1. **Required Fields**: Title and content are mandatory
2. **Length Constraints**: Title and content have maximum length limits
3. **Versioning**: Automatic version tracking on updates
4. **Soft Delete**: Records are marked as deleted, not physically removed

### Sorting and Organization
- **Sorting Index**: Numeric ordering for template presentation
- **Special Education**: Flag-based categorization for special requirements
- **Version Control**: Track changes to education content over time

### Template Management
- **Reusability**: Templates can be used across multiple education documents
- **Standardization**: Ensures consistent education content across the organization
- **Content Evolution**: Version tracking allows content updates while maintaining history

## Integration Points

### With Safety Education Documents (MongoDB)
The metadata entity is referenced in MongoDB safety education documents:
```typescript
// In MongoDB Schema
safetyEducationMetaData: {
  type: SafetyEducationMetaDataSchema,
  required: true
}
```

### With Safety Education DTOs
Referenced in various DTO operations:
- **Creation DTOs**: Validation against available metadata
- **Query DTOs**: Filtering and selection based on metadata properties
- **Update DTOs**: Metadata updates and version management

### With Constants Module
Utilizes shared constants for field length validation:
- **TITLE_LENGTH_CONSTANT**: Maximum title length
- **DESCRIPTION_LENGTH_CONSTANT**: Maximum content length

### With Base Entity System
Inherits comprehensive functionality from the base entity hierarchy:
- **Audit Capabilities**: Creation and modification tracking
- **Soft Delete**: Paranoid deletion with recovery capabilities
- **Versioning**: Content change management
- **UUID Management**: Consistent identifier patterns

## Database Schema

### Table Structure
```sql
CREATE TABLE safety_education_meta_data (
    uuid UUID PRIMARY KEY,
    sorting_index INTEGER,
    is_special BOOLEAN NOT NULL DEFAULT FALSE,
    title VARCHAR(TITLE_LENGTH_CONSTANT) NOT NULL,
    content VARCHAR(DESCRIPTION_LENGTH_CONSTANT) NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    INDEX idx_sorting_index (sorting_index)
);
```

### Indexing Strategy
- **Primary Key**: UUID for efficient lookups
- **Sorting Index**: Non-unique index for ordering queries
- **Deleted At**: Implicit index for soft delete queries (from base entity)

## Usage Patterns

### Template Creation
```typescript
const metadata = new SafetyEducationMetaData();
metadata.title = '기본 안전교육';
metadata.content = '건설현장 기본 안전수칙 및 절차';
metadata.isSpecial = false;
metadata.sortingIndex = 1;
```

### Template Queries
```typescript
// Find active templates ordered by sorting index
const templates = await repository.find({
  where: { deletedAt: IsNull() },
  order: { sortingIndex: 'ASC' }
});

// Find special education templates
const specialTemplates = await repository.find({
  where: { isSpecial: true, deletedAt: IsNull() }
});
```

### Version Management
The entity automatically handles versioning through the base class:
- Version increments on each update
- Previous versions can be tracked through audit systems
- Content evolution can be monitored over time

## Security Considerations

### Data Access Control
- **Entity-level Security**: Works with existing guard systems
- **Field Validation**: Length constraints prevent overflow attacks
- **Soft Delete**: Maintains audit trail while removing from active use

### Content Integrity
- **Required Field Validation**: Prevents incomplete template creation
- **Length Constraints**: Protects against excessive content storage
- **Version Tracking**: Maintains content change audit trail

## Performance Considerations

### Query Optimization
- **Sorting Index**: Indexed for efficient ordering operations
- **UUID Primary Key**: Optimized for lookup operations
- **Soft Delete Queries**: Efficient filtering of active records

### Storage Efficiency
- **Appropriate Field Types**: UUID and boolean types for efficiency
- **Length Constraints**: Prevents excessive storage usage
- **Index Strategy**: Minimal indexing for performance without overhead

## Maintenance Guidelines

### Schema Evolution
1. **New Fields**: Add as nullable initially for backward compatibility
2. **Index Management**: Monitor query patterns for additional indexing needs
3. **Constraint Updates**: Update length constants if business requirements change
4. **Migration Strategy**: Use TypeORM migrations for schema changes

### Content Management
1. **Template Updates**: Use versioning system for content changes
2. **Categorization**: Utilize sorting index for organization
3. **Special Designations**: Carefully manage isSpecial flag changes
4. **Cleanup**: Implement periodic cleanup of very old versions

## Reconstruction Guidelines

To rebuild this entity:

1. **Analyze Base Requirements**: Review base entity inheritance structure
2. **Define Core Fields**: Identify essential template properties
3. **Implement Constraints**: Add appropriate length and validation constraints
4. **Set Up Indexing**: Create indexes for common query patterns
5. **Configure Relationships**: Establish connections with related entities
6. **Test Integration**: Validate with existing service and DTO layers
7. **Migration Scripts**: Create TypeORM migrations for deployment

## Domain Context

Within the Safety Management domain, this entity serves as:
- **Content Foundation**: Base for all safety education document creation
- **Standardization Tool**: Ensures consistent education content across the organization
- **Template Management**: Provides reusable templates for common safety topics
- **Version Control**: Tracks evolution of safety education content
- **Organization System**: Supports categorization and prioritization of education materials

The entity plays a crucial role in maintaining consistency and quality in safety education delivery while providing the flexibility to adapt content over time through proper versioning and management systems.