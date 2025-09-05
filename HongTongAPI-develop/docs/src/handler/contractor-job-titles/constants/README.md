# Contractor Job Titles Constants Module

## Overview

The contractor-job-titles constants module provides TypeORM field selection constants for contractor job title entities. This P1 priority module is part of the core individual contractor management domain, defining which database fields to retrieve in various query scenarios.

## Technical Architecture

### Module Structure
```
src/handler/contractor-job-titles/constants/
├── contractor-job-title.default-select.ts    # Basic field selection
├── contractor-job-title.relation-select.ts   # Relationship field selection
```

### Dependencies

#### Internal Dependencies
- `../entities/contractor-job-title.entity` - ContractorJobTitle entity definition
- `../../job-titles/constants/job-title.default-select` - JobTitle field selection constants
- `typeorm` - FindOptionsSelect type definition

#### External Dependencies
- `typeorm` (FindOptionsSelect) - TypeORM query field selection interface

## Core Implementation

### Default Selection Constant

#### ContractorJobTitleDefaultSelect
```typescript
export const ContractorJobTitleDefaultSelect: FindOptionsSelect<ContractorJobTitle> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};
```

**Purpose**: Defines basic entity fields for contractor job title queries

**Fields Selected**:
- `id` - Primary key identifier
- `uuid` - Unique universal identifier
- `createdAt` - Entity creation timestamp
- `updatedAt` - Last modification timestamp
- `deletedAt` - Soft delete timestamp (paranoid entity)

### Relationship Selection Constant

#### ContractorJobTitleWithJobTitleSelect
```typescript
export const ContractorJobTitleWithJobTitleSelect: FindOptionsSelect<ContractorJobTitle> = {
  ...ContractorJobTitleDefaultSelect,
  jobTitle: JobTitleDefaultSelect,
};
```

**Purpose**: Extends default selection to include related JobTitle entity data

**Architecture**:
- Spreads `ContractorJobTitleDefaultSelect` for base fields
- Adds `jobTitle` relationship using `JobTitleDefaultSelect`
- Provides efficient JOIN query field specification

## Business Logic and Rules

### Field Selection Strategy
- **Basic Queries**: Use `ContractorJobTitleDefaultSelect` for entity metadata only
- **Detailed Queries**: Use `ContractorJobTitleWithJobTitleSelect` for full job title context
- **Performance Optimization**: Explicit field selection reduces database transfer overhead

### Entity Relationship Mapping
- Contractor Job Title entity links contractors to specific job titles
- Each contractor can have multiple job titles (many-to-many through association entity)
- Job title information provides occupational categorization and role definition

### Selection Patterns
1. **Metadata-only**: Basic entity information for lists and references
2. **Relationship-included**: Complete job title details for business logic operations
3. **Cascading Selection**: JobTitle fields follow same pattern as ContractorJobTitle

## Integration Points

### TypeORM Query Integration
```typescript
// Usage in repository queries
const contractorJobTitles = await repository.find({
  select: ContractorJobTitleDefaultSelect,
  where: { contractorUUID: 'contractor-uuid' }
});

// Usage with relationships
const contractorJobTitlesWithTitles = await repository.find({
  select: ContractorJobTitleWithJobTitleSelect,
  relations: ['jobTitle'],
  where: { contractorUUID: 'contractor-uuid' }
});
```

### Entity Structure Integration
- **ContractorJobTitle Entity**: Association between contractors and job titles
  - `jobTitle: Promise<JobTitle>` - Lazy-loaded job title relationship
  - `contractor: Promise<Contractor>` - Lazy-loaded contractor relationship
  - Inherits from `RemoBaseParanoidEntity` (soft delete support)

### JobTitle Integration
- **JobTitleDefaultSelect**: Provides job title field selection
  - `position` - Job position name
  - `occupation` - Occupational category
  - `category` - Job category classification
  - `default` - Whether it's a default/template job title
  - `version` - Entity versioning support

## Technical Specifications

### Field Selection Types
```typescript
interface ContractorJobTitleSelection {
  // Base entity fields
  id: boolean;
  uuid: boolean;
  createdAt: boolean;
  updatedAt: boolean;
  deletedAt: boolean;
  
  // Optional relationship fields
  jobTitle?: JobTitleSelection;
}

interface JobTitleSelection {
  id: boolean;
  uuid: boolean;
  createdAt: boolean;
  updatedAt: boolean;
  deletedAt: boolean;
  position: boolean;
  occupation: boolean;
  category: boolean;
  default: boolean;
  version: boolean;
}
```

### Performance Characteristics
- **Basic Selection**: ~5 fields, minimal database overhead
- **Relationship Selection**: ~12 fields total, includes JobTitle data
- **Query Optimization**: Explicit field selection prevents N+1 queries

## Domain Context

### Position in System Map
- **Domain**: Individual Contractor Management (개인 근로자 관리)
- **Subdomain**: Contractor Job Titles (개인 직책)
- **Priority**: P1 (Core Business Functionality)

### Related Modules
- `contractor-job-titles/` - Parent module for contractor job title management
- `job-titles/` - Master job title definitions
- `contractors/` - Individual contractor management
- `tong-place-job-titles/` - Workplace-specific job titles

### Business Context
- **직책 (JobTitle)**: Occupational roles and positions in construction projects
- **시공사 직책**: Contractor-specific job title assignments
- **근로자 관리**: Individual worker role and capability tracking

## Reconstruction Guidelines

### File Recreation Steps
1. **Create default selection constant**:
   ```bash
   touch src/handler/contractor-job-titles/constants/contractor-job-title.default-select.ts
   ```

2. **Implement basic field selection**:
   ```typescript
   import { FindOptionsSelect } from 'typeorm';
   import { ContractorJobTitle } from '../entities/contractor-job-title.entity';
   
   export const ContractorJobTitleDefaultSelect: FindOptionsSelect<ContractorJobTitle> = {
     id: true,
     uuid: true,
     createdAt: true,
     updatedAt: true,
     deletedAt: true,
   };
   ```

3. **Create relationship selection constant**:
   ```bash
   touch src/handler/contractor-job-titles/constants/contractor-job-title.relation-select.ts
   ```

4. **Implement relationship selection**:
   ```typescript
   import { FindOptionsSelect } from 'typeorm';
   import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
   import { ContractorJobTitle } from '../entities/contractor-job-title.entity';
   import { ContractorJobTitleDefaultSelect } from './contractor-job-title.default-select';
   
   export const ContractorJobTitleWithJobTitleSelect: FindOptionsSelect<ContractorJobTitle> = {
     ...ContractorJobTitleDefaultSelect,
     jobTitle: JobTitleDefaultSelect,
   };
   ```

### Integration Requirements
- Ensure ContractorJobTitle entity exists with proper relationship definitions
- Verify JobTitleDefaultSelect import path and compatibility
- Maintain TypeORM FindOptionsSelect type safety
- Keep consistent naming patterns with other modules

### Usage Guidelines
- Use default selection for simple queries and entity lists
- Use relationship selection when job title details are needed
- Consider performance implications of relationship loading
- Follow paranoid entity patterns for soft delete support

## Performance Considerations

### Query Optimization
- **Field Selection**: Reduces database column transfer overhead
- **Relationship Loading**: Explicit field selection for related entities
- **Index Usage**: Selected fields should align with database indexes

### Memory Management
- Smaller field selection reduces memory footprint
- Lazy loading supported for unselected relationships
- Efficient for large result sets with limited field requirements

### Caching Strategy
- Field selection constants are compile-time, no runtime overhead
- Query results can be cached based on selection pattern
- Relationship data follows separate cache invalidation patterns

## Security Considerations

### Data Exposure Control
- Constants define maximum fields available for selection
- Sensitive fields excluded from default selections
- Relationship data requires explicit selection

### Access Pattern Analysis
- Default selections indicate commonly accessed fields
- Relationship selections show data coupling requirements
- Field patterns reveal business logic dependencies

## Common Usage Patterns

### Repository Queries
```typescript
// List contractor job titles (basic info only)
const basicList = await repository.find({
  select: ContractorJobTitleDefaultSelect,
  where: { contractorUUID }
});

// Get contractor job titles with full job title details
const detailedList = await repository.find({
  select: ContractorJobTitleWithJobTitleSelect,
  relations: ['jobTitle'],
  where: { contractorUUID }
});
```

### Service Layer Integration
```typescript
// Service method using selection constants
async findContractorJobTitles(contractorUUID: string, includeJobTitle = false) {
  const select = includeJobTitle 
    ? ContractorJobTitleWithJobTitleSelect 
    : ContractorJobTitleDefaultSelect;
    
  return await this.repository.find({
    select,
    ...(includeJobTitle && { relations: ['jobTitle'] }),
    where: { contractorUUID }
  });
}
```

---

*This documentation provides comprehensive analysis of the contractor-job-titles constants module, covering its role in query optimization and data access patterns within the individual contractor management domain.*