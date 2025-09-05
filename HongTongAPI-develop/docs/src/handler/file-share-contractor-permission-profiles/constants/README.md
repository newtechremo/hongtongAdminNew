# File Share Contractor Permission Profiles Constants Documentation

## Overview
The `file-share-contractor-permission-profiles/constants` folder contains TypeORM query selection constants for the FileShareContractorPermissionProfile entity. This is a P2 supporting functionality that provides standardized field selection patterns for database queries.

## Component Purpose
This constants module defines TypeORM `FindOptionsSelect` configurations for querying FileShareContractorPermissionProfile entities, ensuring consistent field selection across the application and optimizing database queries by selecting only necessary fields.

## Technical Architecture

### File Structure
```
src/handler/file-share-contractor-permission-profiles/constants/
└── file-share-contractor-permission-profile.default-select.ts
```

### Core Implementation
The module exports two pre-configured select objects for different query scenarios:
1. Default select (without primary key fields)
2. Select with primary key fields

## Dependencies

### Internal Dependencies
- `../entities/file-share-contractor-permission-profile.entity` - FileShareContractorPermissionProfile entity type
- `typeorm` - FindOptionsSelect interface

### External Dependencies
- `typeorm` - TypeORM database ORM

## Core Implementation Details

### Default Select Configuration

**Constant**: `FileShareContractorPermissionProfileDefaultSelect`

**Purpose**: Provides standard field selection for basic query operations

**Selected Fields**:
- `uuid: true` - Universal unique identifier
- `createdAt: true` - Creation timestamp
- `updatedAt: true` - Last update timestamp
- `deletedAt: true` - Soft deletion timestamp (paranoid delete)
- `type: true` - File type
- `name: true` - File name
- `url: true` - File URL
- `thumbnail_url: true` - Thumbnail URL
- `userUUID: true` - User identifier

**Excluded Fields**: Primary key fields (`fileUUID`, `contractorPermissionProfileUUID`)

### Primary Key Select Configuration

**Constant**: `FileShareContractorPermissionProfileWithPKSelect`

**Purpose**: Extends default select to include primary key fields for complete entity queries

**Additional Fields**:
- `fileUUID: true` - File UUID (primary key)
- `contractorPermissionProfileUUID: true` - Contractor permission profile UUID (primary key)

**Implementation**: Uses spread operator to extend default select with primary key fields

## Business Logic and Rules

### Field Selection Strategy
The constants implement a two-tier selection strategy:

1. **Default Select**: For most API responses and general queries
   - Includes all user-facing fields
   - Excludes technical primary key fields
   - Optimizes for API response size

2. **With Primary Key Select**: For internal operations and relationship queries
   - Includes all default fields plus primary keys
   - Enables entity relationship loading
   - Supports complex query operations

### Soft Delete Support
Both select configurations include `deletedAt` field to support paranoid (soft) deletion patterns, allowing the system to track deleted records without physical removal.

### Type Safety
Uses TypeScript generics with `FindOptionsSelect<FileShareContractorPermissionProfile>` to ensure type safety and IDE support.

## Integration Points

### Connected Components
1. **FileShareContractorPermissionProfile Entity**: The target entity for these selections
2. **Service Layer**: Used in repository queries and service methods
3. **Controller Layer**: Applied in API endpoint data fetching
4. **Database Layer**: Optimizes TypeORM queries

### Usage Patterns
```typescript
// Repository query with default select
const result = await repository.find({
  select: FileShareContractorPermissionProfileDefaultSelect,
  where: { userUUID: uuid }
});

// Query with primary keys for relationship loading
const resultWithPK = await repository.find({
  select: FileShareContractorPermissionProfileWithPKSelect,
  relations: ['file', 'contractorPermissionProfile']
});
```

## Technical Specifications

### TypeORM Integration
```typescript
export const FileShareContractorPermissionProfileDefaultSelect: FindOptionsSelect<FileShareContractorPermissionProfile> = {
  // Field definitions
};
```

### Field Mapping
| Field | Type | Purpose |
|-------|------|---------|
| uuid | string | Entity identifier |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Modification timestamp |
| deletedAt | Date | Soft deletion timestamp |
| type | FileEnumType | File type classification |
| name | string | Human-readable file name |
| url | string | File storage URL |
| thumbnail_url | string | Thumbnail image URL |
| userUUID | string | Associated user identifier |
| fileUUID | string | File entity reference (PK only) |
| contractorPermissionProfileUUID | string | Permission profile reference (PK only) |

## Database Query Optimization

### Performance Benefits
- **Reduced Data Transfer**: Only selects necessary fields
- **Bandwidth Optimization**: Smaller result sets
- **Memory Efficiency**: Less object allocation
- **Index Utilization**: Optimized for database indexes

### Query Patterns
1. **API Responses**: Use default select for client-facing data
2. **Internal Operations**: Use with-PK select for business logic
3. **Relationship Loading**: Combine with-PK select with relations
4. **Bulk Operations**: Use default select for large datasets

## Reconstruction Guidelines

### To Recreate This Component

1. **Create the constants file**:
   ```typescript
   // file-share-contractor-permission-profile.default-select.ts
   import { FindOptionsSelect } from 'typeorm';
   import { FileShareContractorPermissionProfile } from '../entities/file-share-contractor-permission-profile.entity';
   ```

2. **Define default select**:
   ```typescript
   export const FileShareContractorPermissionProfileDefaultSelect: FindOptionsSelect<FileShareContractorPermissionProfile> = {
     uuid: true,
     createdAt: true,
     updatedAt: true,
     deletedAt: true,
     type: true,
     name: true,
     url: true,
     thumbnail_url: true,
     userUUID: true,
   };
   ```

3. **Define extended select**:
   ```typescript
   export const FileShareContractorPermissionProfileWithPKSelect: FindOptionsSelect<FileShareContractorPermissionProfile> = {
     ...FileShareContractorPermissionProfileDefaultSelect,
     fileUUID: true,
     contractorPermissionProfileUUID: true,
   };
   ```

### Key Implementation Points
- Use TypeScript generics for type safety
- Follow consistent field naming conventions
- Implement paranoid delete support
- Use spread operator for configuration extension

## Domain Context
This constants module operates within the **File Sharing** domain, specifically handling contractor permission profile file associations. It's part of the broader permission management system for construction site file access control.

## Performance Considerations
- Optimizes database queries by selecting only required fields
- Reduces memory usage in large result sets
- Improves API response times
- Enables efficient pagination and filtering

## Security Considerations
- Excludes sensitive primary key fields from default API responses
- Supports access control through field-level selection
- Maintains audit trail with timestamp fields
- Enables soft deletion for compliance requirements

## Pattern Consistency
This constants module follows the established pattern seen throughout the codebase:
- Consistent naming convention: `{Entity}DefaultSelect` and `{Entity}WithPKSelect`
- TypeORM integration best practices
- Separation of concerns between API and internal operations
- Type safety through TypeScript generics