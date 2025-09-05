# Approval Lines Entities Documentation

## Overview

The approval-lines entities module provides the data model and interface definitions for managing approval workflow lines in the TongPlace system. This module defines the MySQL database schema and type contracts for approval lines used in document approval processes.

## Technical Architecture

### Domain Position
- **Domain**: Approval Workflow Management (P2 - Supporting Module)
- **Layer**: Data Model Layer
- **Primary Database**: MySQL (via TypeORM)
- **Related Modules**: approval-items, tong-places, documents
- **Dependencies**: Base entity classes, approval-line enums

### Module Structure
```
src/handler/approval-lines/entities/
├── approval-line.entity.ts         # TypeORM entity definition
└── approval-line.interface.ts      # Type interface contract
```

## Core Components

### 1. ApprovalLine Entity

**Purpose**: Defines the MySQL database schema for approval lines.

**Base Class**: `RemoBaseWithOutPKAndUUIDParanoidEntity`
- Provides standard fields: `id`, `createdAt`, `updatedAt`, `deletedAt`
- Implements paranoid deletion (soft delete)
- Excludes default primary key (uses custom UUID primary key)

**Table Structure**:
```sql
CREATE TABLE approval_line (
  uuid VARCHAR(36) PRIMARY KEY,
  category VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  pinState BOOLEAN NOT NULL DEFAULT false,
  contractorUUID VARCHAR(36) NULL,
  partnerCompanyUUID VARCHAR(36) NULL,
  tongPlaceUUID VARCHAR(36) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL
);
```

### 2. IApprovalLine Interface

**Purpose**: Defines the type contract for approval line objects.

**Properties**:
- `category`: ApprovalLineCategoryType - The workflow category
- `name`: string - Human-readable name
- `pinState`: boolean - Whether the line is pinned
- `contractorUUID`: string (optional) - Associated contractor
- `partnerCompanyUUID`: string (optional) - Associated partner company

## Entity Properties

### Primary Key
- **uuid**: Primary key with UUID v4 format
- **Generated**: Automatically generated UUID
- **Type**: `@PrimaryColumn({ name: 'uuid', type: 'uuid' })`

### Core Properties

#### category
- **Type**: `ApprovalLineCategoryType`
- **Column**: `@Column({ nullable: false })`
- **Description**: Workflow category (RISK_ASSESSMENT, TBM, SAFETY_EDUCATION, etc.)
- **Validation**: Must be valid enum value
- **Documentation**: Includes GFM table with enum values

#### name
- **Type**: `string`
- **Column**: `@Column({ nullable: false })`
- **Description**: Human-readable approval line name
- **Validation**: Required, non-null string

#### pinState
- **Type**: `boolean`
- **Column**: `@Column({ nullable: false, default: false })`
- **Description**: Whether the approval line is pinned/fixed
- **Default**: `false`

#### contractorUUID
- **Type**: `string` (optional)
- **Column**: `@Column({ nullable: true })`
- **Description**: Associated contractor identifier
- **Business Rule**: Either contractorUUID or partnerCompanyUUID should be set

#### partnerCompanyUUID
- **Type**: `string` (optional)
- **Column**: `@Column({ nullable: true })`
- **Description**: Associated partner company identifier
- **Business Rule**: Either contractorUUID or partnerCompanyUUID should be set

### Relationship Properties

#### tongPlace
- **Type**: `TongPlace | (TongPlace & string) | string`
- **Relationship**: `@ManyToOne(() => TongPlace, (tongPlace) => tongPlace.approvalLineList)`
- **Join**: `@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })`
- **Primary Key**: `@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })`
- **Cascade**: `{ onDelete: 'CASCADE' }`
- **Description**: Associated workplace/construction site

#### approvalItemList
- **Type**: `ApprovalItem[]`
- **Relationship**: `@OneToMany(() => ApprovalItem, (approvalItem) => approvalItem.approvalLine)`
- **Join**: `@JoinColumn({ referencedColumnName: 'uuid', name: 'approvalItemUUID' })`
- **Description**: List of approval items (approvers) in this line

## Database Relationships

### Primary Relationships

```
TongPlace (1) ──────── (N) ApprovalLine
                           │
                           │
                           ▼
ApprovalLine (1) ──────── (N) ApprovalItem
```

### Relationship Details

#### TongPlace → ApprovalLine
- **Type**: One-to-Many
- **Foreign Key**: `tongPlaceUUID`
- **Cascade**: CASCADE delete
- **Business Rule**: Approval lines belong to a workplace

#### ApprovalLine → ApprovalItem
- **Type**: One-to-Many
- **Foreign Key**: `approvalLineUUID` (in ApprovalItem)
- **Business Rule**: Approval lines contain ordered approval items

## Interface Contract

### IApprovalLine Interface Properties

```typescript
interface IApprovalLine {
  category: ApprovalLineCategoryType;      // Required workflow category
  name: string;                           // Required display name
  pinState: boolean;                      // Required pin state
  contractorUUID?: string;                // Optional contractor association
  partnerCompanyUUID?: string;            // Optional partner company association
}
```

### Type Safety
- Provides compile-time type checking
- Ensures consistent property definitions
- Enables interface-based programming

## API Documentation

### Swagger Integration
All entity properties include comprehensive Swagger documentation:

```typescript
@ApiProperty({
  description: `결재 라인 카테고리 (위험성평가, TBM, 안전교육 등)${generateGFMTable(
    [['키, 설명'], ...getKenAndValueArrayFromEnum(APPROVAL_LINE_CATEGORY)],
  )}`,
  required: true,
  nullable: false,
})
```

### Documentation Features
- Multi-language descriptions (Korean)
- GFM table generation for enum values
- Required/nullable field specification
- Type information for relationships

## Database Constraints

### Primary Key Constraints
- **uuid**: Primary key, unique, not null
- **tongPlaceUUID**: Part of composite primary key structure

### Foreign Key Constraints
- **tongPlaceUUID**: References `tong_places.uuid`
- **Cascade Delete**: Approval lines are deleted when workplace is deleted

### Column Constraints
- **category**: NOT NULL, must be valid enum value
- **name**: NOT NULL, string
- **pinState**: NOT NULL, boolean with default false
- **contractorUUID**: NULL allowed
- **partnerCompanyUUID**: NULL allowed

### Business Rule Constraints
- Either `contractorUUID` or `partnerCompanyUUID` should be set (enforced at application level)
- Approval lines must belong to a workplace
- Category must match valid approval workflow types

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity class
- `../../tong-places/entities/tong-place.entity` - TongPlace entity
- `../../approval-items/entities/approval-item.entity` - ApprovalItem entity
- `../enum/approval-line-category.enum` - Category enum definition

### External Dependencies
- `typeorm` - ORM decorators and functionality
- `@nestjs/swagger` - API documentation
- `../../../utils/MarkDownUtils` - Documentation utilities
- `../../../utils/EnumUtil` - Enum processing utilities

## Business Logic

### Approval Line Categories
Supports all workflow categories defined in `APPROVAL_LINE_CATEGORY` enum:
- `RISK_ASSESSMENT` - Risk assessment workflows
- `TBM` - Tool Box Meeting workflows  
- `SAFETY_EDUCATION` - Safety education workflows
- `WORK_PLAN` - Work plan workflows
- `RISK_ASSESSMENT_MEETING_RECORD` - Risk assessment meeting records

### Pin State Behavior
- **Default**: `false` (unpinned)
- **Pinned Lines**: Prioritized in UI display
- **Update**: Can be modified independently of other properties

### Organization Association
- **Contractor Lines**: Associated with specific contractors
- **Partner Company Lines**: Associated with specific partner companies
- **Workplace Scope**: All lines are scoped to a workplace

## Performance Considerations

### Database Indexing
- Primary key index on `uuid`
- Foreign key index on `tongPlaceUUID`
- Consider composite index on `(tongPlaceUUID, category)` for common queries
- Consider index on `(contractorUUID, partnerCompanyUUID)` for organization queries

### Query Optimization
- Use UUID-based lookups for fast retrieval
- Leverage foreign key relationships for JOIN operations
- Consider eager/lazy loading for approval items

### Memory Management
- Soft delete implementation reduces hard delete overhead
- Relationship loading can be optimized based on use case

## Security Considerations

### Access Control
- Approval lines are scoped to workplaces
- Organization-level access control via UUIDs
- No direct user access - mediated through services

### Data Integrity
- Foreign key constraints ensure referential integrity
- Paranoid deletion prevents accidental data loss
- UUID format prevents ID enumeration attacks

## Technical Specifications

### TypeORM Configuration
- **Entity Decoration**: `@Entity()`
- **Connection**: Default database connection
- **Migration**: Managed through TypeORM migrations
- **Synchronization**: Schema synchronization supported

### Field Types
- **UUID Fields**: `uuid` type in database
- **String Fields**: `varchar` type with appropriate length
- **Boolean Fields**: `boolean` type with default values
- **Timestamp Fields**: `timestamp` type with automatic handling

### Relationship Configuration
- **Cascade Options**: DELETE cascade for workplace relationship
- **Join Columns**: Explicit column name mapping
- **Lazy Loading**: Supported for approval items relationship

## Integration Points

### With Approval Items
- One-to-many relationship with approval items
- Approval items define the actual approvers
- Ordered approval process through items

### With TongPlaces
- Many-to-one relationship with workplaces
- Workplace-scoped approval lines
- Cascade deletion with workplace

### With Documents
- Approval lines are used in document workflows
- Referenced in MongoDB document schemas
- Supports various document types (risk assessments, TBM, etc.)

## Error Handling

### Database Errors
- Foreign key constraint violations
- Unique constraint violations
- Not null constraint violations

### Application Errors
- Invalid category values
- Missing required relationships
- Business rule violations

## Reconstruction Guidelines

### Schema Modifications
1. Update entity definition with new properties
2. Add appropriate TypeORM decorators
3. Update interface contract
4. Create database migration
5. Update related DTOs and services

### Relationship Changes
1. Update TypeORM relationship decorators
2. Modify join column configurations
3. Update cascade options if needed
4. Create migration for foreign key changes
5. Update dependent entity classes

### Index Optimization
1. Analyze query patterns
2. Create appropriate database indexes
3. Update entity annotations if needed
4. Monitor query performance
5. Adjust indexes based on usage patterns

### Business Rule Extensions
1. Add validation decorators
2. Update interface contracts
3. Implement business logic in services
4. Add appropriate error handling
5. Update documentation

This entity module provides a solid foundation for approval line management with proper database design, type safety, and comprehensive documentation. The dual approach of entity class and interface ensures both runtime functionality and compile-time type checking.