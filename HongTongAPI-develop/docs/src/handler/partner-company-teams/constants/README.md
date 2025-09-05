# Partner Company Teams Constants

## Overview

The Partner Company Teams Constants module defines reusable TypeORM query selection patterns for partner company team entities. This module implements a consistent approach to database field selection, ensuring optimal query performance and standardized data retrieval patterns across the application.

## Component Purpose

This module provides predefined TypeORM `FindOptionsSelect` configurations that specify which database fields should be retrieved when querying partner company team entities. The constants ensure consistent data projection and help optimize database queries by selecting only necessary fields.

## Technical Architecture

### File Structure
```
constants/
└── partner-company-team.relation-select.ts    # TypeORM select field definitions
```

### Core Constant: PartnerCompanyTeamWithTeamSelect

**File**: `partner-company-team.relation-select.ts`

Defines a TypeORM select configuration that includes partner company team base fields along with related team information.

## Dependencies

### External Dependencies
- `typeorm` - ORM framework providing `FindOptionsSelect` type
  - `FindOptionsSelect<T>` - Type-safe field selection interface

### Internal Dependencies
- `PartnerCompanyTeam` entity - The main entity being queried
- `TeamDefaultSelect` - Reusable select pattern from teams module for consistent team data projection

### Module Dependencies
- `../../teams/constants/team.default-select` - Team selection constants for relationship loading

## Core Implementation Details

### Selection Pattern Definition

```typescript
export const PartnerCompanyTeamWithTeamSelect: FindOptionsSelect<PartnerCompanyTeam> = {
  // Base entity fields
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  
  // Related entity fields
  team: TeamDefaultSelect,
};
```

### Field Selection Strategy

#### Base Fields
| Field | Type | Purpose |
|-------|------|---------|
| `id` | number | Primary key for database operations |
| `uuid` | string | Public identifier for API responses |
| `createdAt` | Date | Entity creation timestamp |
| `updatedAt` | Date | Last modification timestamp |
| `deletedAt` | Date | Soft deletion timestamp (nullable) |

#### Relationship Fields
- **`team`**: Uses `TeamDefaultSelect` to include standardized team information
- **Consistent Selection**: Ensures team data is loaded with predefined fields across the application

## Business Logic and Rules

### Data Projection Strategy
1. **Core Identification**: Always include `id` and `uuid` for entity identification
2. **Audit Trail**: Include timestamps for data tracking and compliance
3. **Soft Deletion**: Include `deletedAt` for proper filtering of deleted records
4. **Relationship Consistency**: Use shared constants for related entity selection

### Performance Optimization
- **Selective Loading**: Only load required fields to reduce database I/O
- **Relationship Optimization**: Use predefined selects to avoid N+1 query problems
- **Memory Efficiency**: Minimize data transfer between database and application

## Integration Points

### With Partner Company Teams Service
```typescript
// Usage in service methods
const partnerCompanyTeams = await this.partnerCompanyTeamRepository.find({
  select: PartnerCompanyTeamWithTeamSelect,
  where: { partnerCompany: { uuid: partnerCompanyUUID } }
});
```

### With API Controllers
```typescript
// Response data structure optimization
@ApiOkResponse({
  description: 'Partner company teams with team details',
  type: PartnerCompanyTeamWithTeamResponse
})
async getPartnerCompanyTeams() {
  // Uses PartnerCompanyTeamWithTeamSelect for consistent data projection
}
```

### With Related Modules
- **Teams Module**: Leverages `TeamDefaultSelect` for consistent team data structure
- **Partner Companies Module**: Provides team relationship data for partner companies
- **Query Builders**: Used in complex query construction for standardized field selection

## Technical Specifications

### TypeORM Integration
```typescript
// Type-safe field selection
interface FindOptionsSelect<PartnerCompanyTeam> {
  id?: boolean;
  uuid?: boolean;
  createdAt?: boolean;
  updatedAt?: boolean;
  deletedAt?: boolean;
  team?: FindOptionsSelect<Team>;
}
```

### Query Optimization
- **Index Utilization**: Selected fields should align with database indexes
- **Join Efficiency**: Relationship selection optimizes JOIN operations
- **Projection Benefits**: Reduces network bandwidth and memory usage

### Relationship Loading
```sql
-- Generated SQL pattern
SELECT 
  pct.id,
  pct.uuid,
  pct.created_at,
  pct.updated_at,
  pct.deleted_at,
  t.id as team_id,
  t.uuid as team_uuid,
  -- Additional team fields from TeamDefaultSelect
FROM partner_company_teams pct
JOIN teams t ON pct.team_id = t.id
```

## Reconstruction Guidelines

### Adding New Fields
1. **Entity Updates**: Ensure new fields exist in `PartnerCompanyTeam` entity
2. **Selection Updates**: Add new fields to selection constant
3. **Response Types**: Update API response DTOs to include new fields
4. **Documentation**: Update API documentation with new field descriptions

```typescript
// Example extension
export const PartnerCompanyTeamExtendedSelect: FindOptionsSelect<PartnerCompanyTeam> = {
  ...PartnerCompanyTeamWithTeamSelect,
  newField: true,
  relationshipField: RelatedEntitySelect,
};
```

### Relationship Modifications
1. **New Relationships**: Add selection patterns for new entity relationships
2. **Nested Selection**: Define deep relationship loading patterns
3. **Conditional Loading**: Create context-specific selection variants

```typescript
// Deep relationship loading
export const PartnerCompanyTeamDetailedSelect: FindOptionsSelect<PartnerCompanyTeam> = {
  ...PartnerCompanyTeamWithTeamSelect,
  partnerCompany: PartnerCompanyDetailSelect,
  permissions: PermissionMinimalSelect,
};
```

### Performance Variants
1. **Minimal Select**: Create lightweight selection for list views
2. **Detailed Select**: Comprehensive selection for detail views
3. **Search Select**: Optimized selection for search operations

```typescript
// Lightweight variant
export const PartnerCompanyTeamMinimalSelect: FindOptionsSelect<PartnerCompanyTeam> = {
  uuid: true,
  team: { uuid: true, name: true },
};
```

## Usage Patterns

### Standard Query
```typescript
// Basic entity loading with team relationship
const teams = await repository.find({
  select: PartnerCompanyTeamWithTeamSelect,
  where: criteria
});
```

### Filtered Queries
```typescript
// Combine with WHERE conditions
const activeTeams = await repository.find({
  select: PartnerCompanyTeamWithTeamSelect,
  where: { 
    deletedAt: IsNull(),
    partnerCompany: { uuid: partnerCompanyUUID }
  }
});
```

### Pagination Support
```typescript
// Use with pagination
const [teams, total] = await repository.findAndCount({
  select: PartnerCompanyTeamWithTeamSelect,
  skip: (page - 1) * limit,
  take: limit
});
```

## Security Considerations

### Data Exposure Control
- **Field Filtering**: Only expose necessary fields to API consumers
- **Sensitive Data**: Exclude sensitive fields from default selections
- **Role-Based Selection**: Consider user permissions when selecting fields

### Performance Security
- **Query Limits**: Prevent excessive data loading through selection optimization
- **Relationship Depth**: Control relationship loading depth to prevent performance attacks
- **Index Alignment**: Ensure selected fields align with database indexes

## Common Issues and Solutions

### Performance Problems
- **Over-Selection**: Including unnecessary fields impacts performance
- **Under-Selection**: Missing required fields causes additional queries
- **Relationship Loading**: Improper relationship selection causes N+1 problems

### Maintenance Issues
- **Selection Drift**: Inconsistent field selection across different modules
- **Outdated Constants**: Selection constants not updated when entities change
- **Relationship Inconsistency**: Related entity selections become outdated

### Error Handling
```typescript
// Validation of selection constants
const validateSelection = (select: FindOptionsSelect<PartnerCompanyTeam>) => {
  // Ensure required fields are included
  if (!select.uuid) {
    throw new Error('UUID field must be selected');
  }
};
```

## Best Practices

### Naming Conventions
- **Descriptive Names**: Use clear, descriptive constant names
- **Consistent Patterns**: Follow established naming patterns across modules
- **Relationship Indication**: Include relationship context in names

### Module Organization
- **Single Responsibility**: Each constant serves a specific selection purpose
- **Reusability**: Design constants for reuse across different contexts
- **Documentation**: Clearly document the purpose and usage of each constant

### Performance Guidelines
- **Minimal Selection**: Always start with minimal required fields
- **Relationship Optimization**: Use shared relationship selections
- **Context Awareness**: Create context-specific selection variants

---

**Component Classification**: P1 (Core Business Functionality)
**Domain**: Partner Company Team Management
**Pattern**: Constant Definition / Data Projection
**Integration Level**: High (Cross-Module Dependencies)

✅ Created documentation: ./docs/src/handler/partner-company-teams/constants/README.md