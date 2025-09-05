# Job Titles Constants Module Documentation

## Overview
The `job-titles/constants` module provides standardized TypeORM query selection configurations for JobTitle entities within the 현장통 (HongTong) construction site management system. This module implements the Select Pattern for optimizing database queries and ensuring consistent field selection across the application.

## Component Purpose
This constants module serves as a centralized repository for TypeORM `FindOptionsSelect` configurations, enabling:
- Consistent database field selection across queries
- Performance optimization through selective field retrieval  
- Standardized query patterns for JobTitle entities
- Reusable query configurations for different use cases

## Technical Architecture

### File Structure
```
src/handler/job-titles/constants/
└── job-title.default-select.ts    # JobTitle entity select configurations
```

### Dependencies
- **TypeORM**: Uses `FindOptionsSelect<T>` type for type-safe field selection
- **JobTitle Entity**: References `../entities/job-title.entity` for type definitions

## Core Implementation

### JobTitleDefaultSelect Constant

#### Purpose
A comprehensive field selection configuration for standard JobTitle queries, including all essential entity fields.

#### Structure
```typescript
export const JobTitleDefaultSelect: FindOptionsSelect<JobTitle> = {
  id: true,           // Primary key identifier
  uuid: true,         // Universal unique identifier
  createdAt: true,    // Entity creation timestamp
  updatedAt: true,    // Entity last update timestamp
  deletedAt: true,    // Soft delete timestamp (paranoid pattern)
  position: true,     // Job position name/title
  occupation: true,   // Occupation category
  category: true,     // Job title category classification
  default: true,      // Default job title flag
  version: true,      // Entity version for optimistic locking
};
```

#### Field Analysis
| Field | Type | Purpose | Business Logic |
|-------|------|---------|----------------|
| `id` | number | Primary key | Database-level unique identifier |
| `uuid` | string | UUID | API-level unique identifier for external references |
| `createdAt` | Date | Audit trail | Entity creation tracking |
| `updatedAt` | Date | Audit trail | Last modification tracking |
| `deletedAt` | Date | Soft delete | Paranoid deletion pattern support |
| `position` | string | Business data | Job position name (e.g., "현장관리자", "안전관리자") |
| `occupation` | string | Business data | Occupation classification |
| `category` | string | Business data | Job title category grouping |
| `default` | boolean | System flag | Indicates system-default job titles |
| `version` | number | Concurrency | Version for optimistic locking |

### JobTitleUUIDSelect Constant

#### Purpose
A minimal field selection configuration for operations requiring only UUID identification.

#### Structure
```typescript
export const JobTitleUUIDSelect: FindOptionsSelect<JobTitle> = {
  uuid: true,
};
```

#### Use Cases
- UUID-only lookups for validation
- Lightweight existence checks
- Reference resolution in relationships
- Performance-critical queries requiring minimal data transfer

## Business Logic

### Selection Strategy
The module implements a two-tier selection strategy:

1. **Full Selection** (`JobTitleDefaultSelect`): 
   - Used for comprehensive data retrieval
   - Includes audit fields for compliance tracking
   - Supports full entity operations and display

2. **Minimal Selection** (`JobTitleUUIDSelect`):
   - Used for lightweight operations
   - Optimizes performance for existence checks
   - Reduces data transfer overhead

### Audit Trail Support
The default selection includes complete audit trail fields:
- `createdAt`: Entity creation tracking for compliance
- `updatedAt`: Modification history for change management
- `deletedAt`: Soft delete support for data recovery and compliance

### Paranoid Deletion Pattern
Inclusion of `deletedAt` field supports the paranoid deletion pattern:
- Enables soft deletion without data loss
- Maintains referential integrity
- Supports data recovery and audit requirements

## Integration Points

### With JobTitle Entity
- Directly references `JobTitle` entity type for type safety
- Ensures field selections match entity definition
- Supports TypeORM query optimization

### With JobTitle Service
- Used in service layer for consistent query patterns
- Optimizes database queries through selective field retrieval
- Standardizes data access patterns

### With Related Modules
- **Contractor Job Titles**: Uses selections for contractor-specific job title queries
- **TongPlace Job Titles**: Applied in construction site job title management
- **Permission Profiles**: Integrated with permission-based job title access

## Technical Specifications

### TypeORM Integration
```typescript
// Usage in repository/service layer
const jobTitles = await this.jobTitleRepository.find({
  select: JobTitleDefaultSelect,
  where: { category: 'MANAGEMENT' }
});

// UUID-only queries
const uuids = await this.jobTitleRepository.find({
  select: JobTitleUUIDSelect,
  where: { default: true }
});
```

### Type Safety
- Leverages TypeScript's type system through `FindOptionsSelect<JobTitle>`
- Prevents selection of non-existent fields at compile time
- Ensures consistency with entity definition changes

### Performance Benefits
- Reduces data transfer by selecting only required fields
- Optimizes database query execution
- Minimizes memory usage in application layer

## Usage Patterns

### Standard Data Retrieval
```typescript
import { JobTitleDefaultSelect } from './constants/job-title.default-select';

// Service method implementation
async findJobTitles(criteria: FindJobTitleDto) {
  return this.jobTitleRepository.find({
    select: JobTitleDefaultSelect,
    where: criteria
  });
}
```

### UUID-Based Operations
```typescript
import { JobTitleUUIDSelect } from './constants/job-title.default-select';

// Validation or existence checks
async validateJobTitleExists(uuid: string) {
  const result = await this.jobTitleRepository.findOne({
    select: JobTitleUUIDSelect,
    where: { uuid }
  });
  return !!result;
}
```

### Combined with Relations
```typescript
// Complex queries with relations
async findJobTitlesWithDetails() {
  return this.jobTitleRepository.find({
    select: JobTitleDefaultSelect,
    relations: ['contractorJobTitles', 'tongPlaceJobTitles']
  });
}
```

## Error Handling
- **Type Safety**: TypeScript prevents invalid field selections
- **Runtime Validation**: TypeORM validates field existence at runtime
- **Entity Changes**: Compile-time errors when entity fields are modified

## Reconstruction Guidelines

### Dependencies Setup
1. **TypeORM**: Ensure `typeorm` package is installed
2. **JobTitle Entity**: Verify entity exists at `../entities/job-title.entity`
3. **Type Definitions**: Confirm `FindOptionsSelect` type is available

### Implementation Requirements
1. **Type Safety**: Maintain strict TypeScript typing
2. **Field Consistency**: Ensure selected fields exist in entity
3. **Performance**: Keep selections minimal for intended use cases
4. **Maintainability**: Update selections when entity schema changes

### Best Practices
1. **Naming Convention**: Use descriptive names indicating selection scope
2. **Documentation**: Comment complex or business-specific field selections
3. **Versioning**: Consider versioning for backward compatibility
4. **Testing**: Validate selections work with actual database queries

### Extension Guidelines
```typescript
// Add new selection configurations as needed
export const JobTitleMinimalSelect: FindOptionsSelect<JobTitle> = {
  uuid: true,
  position: true,
  category: true,
};

export const JobTitleAuditSelect: FindOptionsSelect<JobTitle> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};
```

## Domain Context
Based on the 현장통 system architecture:
- **Priority Level**: P2 (Supporting functionality)
- **Domain**: Job title management constants
- **Integration**: Core part of job title management system
- **Usage**: Database optimization and query standardization

### Business Context
In construction site management:
- **Job Titles** represent roles and responsibilities within construction teams
- **Position** field contains Korean job title names (현장관리자, 안전관리자, etc.)
- **Category** groups similar job titles for organizational purposes
- **Default** flag identifies system-provided standard job titles

This constants module ensures efficient and consistent data access for job title operations across contractors, partner companies, and construction sites within the 현장통 ecosystem.