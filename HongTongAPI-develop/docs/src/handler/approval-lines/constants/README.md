# Approval Lines Constants Documentation

## Overview
The `approval-lines/constants` component defines TypeORM query selection constants for approval line operations. This P2 priority supporting module provides predefined field selection patterns for database queries, optimizing performance and ensuring consistent data retrieval across the approval workflow system.

## Component Purpose
- Defines TypeORM `FindOptionsSelect` constants for approval line entities
- Provides standardized field selection patterns for database queries
- Optimizes query performance through selective field loading
- Ensures consistent data retrieval across approval workflow operations

## Technical Architecture

### Component Structure
```
src/handler/approval-lines/constants/
├── approval-line.default-select.ts      # Basic field selection patterns
└── approval-line.relation-select.ts     # Relational field selection patterns
```

### Dependencies

#### Internal Dependencies
- `ApprovalLine` entity from `../entities/approval-line.entity`
- `ApprovalItemWithProfileOwnerSelect` and `ApprovalItemWithProfileSelect` from `../../approval-items/constants/approval-item.relation-select`

#### External Dependencies
- `typeorm` - `FindOptionsSelect` type definition

## Core Implementation

### Basic Selection Constants

#### ApprovalLineDefaultSelect
**Location:** `approval-line.default-select.ts:4`

```typescript
export const ApprovalLineDefaultSelect: FindOptionsSelect<ApprovalLine> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  category: true,
  name: true,
  pinState: true,
  contractorUUID: true,
  partnerCompanyUUID: true,
}
```

**Purpose:** Standard field selection for approval line basic operations

**Selected Fields:**
- `uuid` - Unique identifier
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp
- `deletedAt` - Soft deletion timestamp
- `category` - Approval line category
- `name` - Approval line name
- `pinState` - Pin/favorite state
- `contractorUUID` - Associated contractor reference
- `partnerCompanyUUID` - Associated partner company reference

#### ApprovalLineWithPKSelect
**Location:** `approval-line.default-select.ts:16`

```typescript
export const ApprovalLineWithPKSelect: FindOptionsSelect<ApprovalLine> = {
  ...ApprovalLineDefaultSelect,
  tongPlace: true,
}
```

**Purpose:** Extended selection including primary key relationships

**Additional Fields:**
- `tongPlace` - TongPlace entity relationship

### Relational Selection Constants

#### ApprovalLineWithRelationSelect
**Location:** `approval-line.relation-select.ts:9`

```typescript
export const ApprovalLineWithRelationSelect: FindOptionsSelect<ApprovalLine> = {
  ...ApprovalLineWithPKSelect,
  approvalItemList: ApprovalItemWithProfileSelect,
}
```

**Purpose:** Complete approval line with approval items and profiles

**Additional Fields:**
- `approvalItemList` - Related approval items with profile information

#### ApprovalLineWithProfileOwnerRelationSelect
**Location:** `approval-line.relation-select.ts:13`

```typescript
export const ApprovalLineWithProfileOwnerRelationSelect: FindOptionsSelect<ApprovalLine> = {
  ...ApprovalLineWithPKSelect,
  approvalItemList: ApprovalItemWithProfileOwnerSelect,
}
```

**Purpose:** Approval line with approval items including profile owner information

**Additional Fields:**
- `approvalItemList` - Related approval items with profile owner details

## Business Logic

### Query Optimization Strategy
The constants implement a hierarchical selection strategy:
1. **Basic Fields:** Core approval line information
2. **Primary Key Relations:** Include TongPlace reference
3. **Standard Relations:** Include approval items with profiles
4. **Extended Relations:** Include approval items with profile owners

### Performance Considerations
- Selective field loading reduces database overhead
- Nested selection patterns optimize joined queries
- Reusable constants prevent query duplication
- Consistent field selection across services

## Usage Patterns

### Basic Operations
```typescript
// Basic approval line data
const approvalLine = await repository.findOne({
  select: ApprovalLineDefaultSelect,
  where: { uuid: 'approval-line-uuid' }
});
```

### With Primary Key Relations
```typescript
// Approval line with TongPlace
const approvalLine = await repository.findOne({
  select: ApprovalLineWithPKSelect,
  where: { uuid: 'approval-line-uuid' }
});
```

### With Full Relations
```typescript
// Complete approval line with items and profiles
const approvalLine = await repository.findOne({
  select: ApprovalLineWithRelationSelect,
  where: { uuid: 'approval-line-uuid' }
});
```

### With Profile Owner Relations
```typescript
// Approval line with profile owner details
const approvalLine = await repository.findOne({
  select: ApprovalLineWithProfileOwnerRelationSelect,
  where: { uuid: 'approval-line-uuid' }
});
```

## Technical Specifications

### Type Safety
- All constants use TypeORM's `FindOptionsSelect<ApprovalLine>` type
- Compile-time validation of field names
- IntelliSense support for developers

### Selection Hierarchy
1. **ApprovalLineDefaultSelect** - Base fields
2. **ApprovalLineWithPKSelect** - Base + primary key relations
3. **ApprovalLineWithRelationSelect** - Base + PK + standard relations
4. **ApprovalLineWithProfileOwnerRelationSelect** - Base + PK + owner relations

### Field Categories

#### Core Fields
- `uuid`, `createdAt`, `updatedAt`, `deletedAt` - Standard entity fields
- `category`, `name`, `pinState` - Approval line specific fields

#### Reference Fields
- `contractorUUID`, `partnerCompanyUUID` - External entity references

#### Relational Fields
- `tongPlace` - Primary entity relationship
- `approvalItemList` - Child entity collection

## Integration Points

### ApprovalLine Entity
- Core entity for approval workflow container
- Contains multiple approval items
- Associated with TongPlace, Contractor, or PartnerCompany

### ApprovalItem Relations
- Uses approval item selection constants
- Includes profile information in selections
- Supports both standard and owner profile selections

### Service Layer
- Services use these constants for consistent queries
- Repository patterns leverage standardized selections
- Performance optimization through selective loading

## Reconstruction Guidelines

### Constants Recreation Steps
1. Import required TypeORM types and entity definitions
2. Define basic selection constant with core fields
3. Create extended selection with primary key relations
4. Add relational selections with nested entity selections
5. Ensure proper TypeScript typing for all constants

### Key Considerations
- Maintain field selection hierarchy (basic → PK → relations)
- Preserve UUID-based references for entity relationships
- Keep consistent naming patterns for selection constants
- Ensure proper nesting of approval item selections

### Dependencies to Establish
- ApprovalLine entity definition
- ApprovalItem selection constants
- TypeORM FindOptionsSelect types

## Domain Alignment

### Approval Workflow Domain
- **ApprovalLine:** Container for approval workflow
- **ApprovalItem:** Individual approval steps
- **Profile:** User information for approvers
- **TongPlace:** Construction site context

### System Integration
- Part of approval workflow supporting module (P2)
- Integrates with approval items and profiles
- Supports construction site approval processes
- Optimizes database query performance

## Performance Benefits

### Query Optimization
- Selective field loading reduces data transfer
- Nested selections optimize JOIN operations
- Reusable patterns prevent query duplication
- Consistent performance across services

### Memory Efficiency
- Only required fields loaded into memory
- Reduced object graph size
- Improved serialization performance
- Lower garbage collection pressure

## Security Considerations
- No sensitive data exposed in base selections
- UUID-based references maintain security
- Soft deletion fields included for audit trail
- Profile selections respect privacy boundaries

---

*This documentation covers the approval lines constants component of the HongTong API system. The component provides essential query optimization patterns for approval workflow operations.*