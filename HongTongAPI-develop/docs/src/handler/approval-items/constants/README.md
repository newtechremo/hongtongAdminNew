# Approval Items Constants

## Component Overview
The approval-items constants module provides TypeORM FindOptionsSelect configurations for querying ApprovalItem entities with different levels of data inclusion. This module is part of the approval workflow system that manages document approval processes in the HongTong construction site management platform.

## Technical Architecture

### File Structure
```
src/handler/approval-items/constants/
├── approval-item.default-select.ts    # Basic select configurations
└── approval-item.relation-select.ts   # Relation-aware select configurations
```

### Core Dependencies
- **TypeORM**: `FindOptionsSelect` for query optimization
- **ApprovalItem Entity**: Main entity for approval item data
- **Profile Module**: For user profile relations
- **Approval Lines Module**: For approval line relationships

## Core Implementation

### 1. Default Select Configuration (approval-item.default-select.ts)

#### ApprovalItemDefaultSelect
```typescript
export const ApprovalItemDefaultSelect: FindOptionsSelect<ApprovalItem> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  sequenceNo: true,
  approvalState: true,
  approvalItemPosition: true,
  workersRepresentationStatus: true,
};
```

**Purpose**: Defines the basic fields to select when querying ApprovalItem entities
**Fields Selected**:
- `uuid`: Unique identifier
- `createdAt`, `updatedAt`, `deletedAt`: Audit timestamps
- `sequenceNo`: Approval sequence order
- `approvalState`: Approval status (boolean)
- `approvalItemPosition`: Position/title in approval line
- `workersRepresentationStatus`: Worker representative status

#### ApprovalItemWithPKSelect
```typescript
export const ApprovalItemWithPKSelect: FindOptionsSelect<ApprovalItem> = {
  ...ApprovalItemDefaultSelect,
  profile: true,
};
```

**Purpose**: Extends default select to include profile reference
**Usage**: When profile UUID is needed but not full profile data

### 2. Relation Select Configuration (approval-item.relation-select.ts)

#### ApprovalItemWithProfileSelect
```typescript
export const ApprovalItemWithProfileSelect: FindOptionsSelect<ApprovalItem> = {
  ...ApprovalItemWithPKSelect,
  profile: ProfileDefaultSelect,
};
```

**Purpose**: Includes full profile data using ProfileDefaultSelect
**Dependencies**: `ProfileDefaultSelect` from profiles module

#### ApprovalItemWithProfileOwnerSelect
```typescript
export const ApprovalItemWithProfileOwnerSelect: FindOptionsSelect<ApprovalItem> = {
  ...ApprovalItemWithPKSelect,
  profile: ProfileWithUserSelect,
};
```

**Purpose**: Includes profile with user relationship data
**Dependencies**: `ProfileWithUserSelect` from profiles module

## Business Logic

### Approval Workflow Context
The constants support the approval workflow system where:
1. **ApprovalItem** represents individual approvers in an approval line
2. **sequenceNo** determines approval order
3. **approvalState** tracks approval status
4. **workersRepresentationStatus** identifies worker representatives
5. **Profile** links to user information

### Usage Patterns
- **List Views**: Use `ApprovalItemDefaultSelect` for basic approval item lists
- **Detail Views**: Use `ApprovalItemWithProfileSelect` for full approver information
- **User Context**: Use `ApprovalItemWithProfileOwnerSelect` when user details are needed

## Integration Points

### With Approval Lines Module
- ApprovalItem entities belong to ApprovalLine entities
- Constants used in approval line queries to fetch related approval items

### With Profiles Module
- Reuses profile select constants for consistent query patterns
- Maintains profile data consistency across modules

### With Documents Module
- Approval items used in document approval workflows
- Constants support document approval queries

## Technical Specifications

### Query Optimization
- **Field Selection**: Only necessary fields selected to reduce query overhead
- **Relation Loading**: Configurable relation depth based on use case
- **Consistent Patterns**: Reuses existing select configurations from related modules

### Performance Considerations
- **Minimal Data**: Default select includes only essential fields
- **Lazy Loading**: Profile relations loaded only when needed
- **Reusable Configs**: Consistent select patterns across the application

## Reconstruction Guidelines

### Adding New Select Configurations
1. Follow existing naming pattern: `ApprovalItemWith{Feature}Select`
2. Extend from `ApprovalItemDefaultSelect` or `ApprovalItemWithPKSelect`
3. Import required select configurations from related modules
4. Document the purpose and use case

### Modifying Existing Configurations
1. Ensure backward compatibility with existing queries
2. Update related modules if field changes affect their functionality
3. Consider performance impact of additional fields

### Best Practices
- Use spread operator for extending existing configurations
- Import external select configurations rather than duplicating
- Keep select configurations focused and purpose-specific
- Document the intended use case for each configuration

## Domain Terminology
- **결재 라인**: Approval Line - sequence of approvers
- **결재 아이템**: Approval Item - individual approver in the line
- **근로자 대표**: Worker Representative - employee representative in approval
- **결재 순서**: Approval Sequence - order of approval process
- **결재 상태**: Approval State - approval status (approved/pending)

✅ **Created documentation**: ./docs/src/handler/approval-items/constants/README.md