# File Share Tong Place Permission Profiles Constants

## Component Overview

This folder contains constants for the file share tong place permission profiles feature, specifically TypeORM field selection configurations. This is a **P2 (Supporting Module)** component that provides predefined field selection patterns for database queries related to file sharing permissions for tong places (construction sites).

## Location
- **Path**: `./src/handler/file-share-tong-place-permission-profiles/constants/`
- **Type**: Constants folder
- **Priority**: P2 (Supporting functionality)

## Files in This Component

### file-share-tong-place-permission-profile.default-select.ts
- **Purpose**: Defines TypeORM field selection constants for database queries
- **Type**: TypeScript constants file
- **Dependencies**: TypeORM, parent entity

## Technical Architecture

### Core Implementation

The constants define two main field selection patterns:

1. **Default Selection Pattern** (`FileShareTongPlacePermissionProfileDefaultSelect`)
   - Includes standard entity fields and business-specific fields
   - Excludes primary key fields for general queries

2. **With Primary Key Selection** (`FileShareTongPlacePermissionProfileWithPKSelect`)
   - Extends default selection with primary key fields
   - Used for queries requiring complete entity identification

### Field Selection Structure

#### Default Fields Selected:
- `uuid`: Entity unique identifier
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp
- `deletedAt`: Soft deletion timestamp
- `type`: File type information
- `name`: File name
- `url`: File access URL
- `thumbnail_url`: Thumbnail image URL
- `userUUID`: Associated user identifier

#### Additional Fields in WithPK Selection:
- `fileUUID`: File entity foreign key
- `tongPlacePermissionProfileUUID`: Tong place permission profile foreign key

## Dependencies

### Internal Dependencies
- `../entities/file-share-tong-place-permission-profile.entity`: Entity definition
- TypeORM framework for database operations

### External Dependencies
- `typeorm`: For `FindOptionsSelect` type definition

## Business Logic

### Domain Context
This component is part of the **file sharing permission system** for tong places (construction sites), allowing:
- **Site-specific File Access**: Files can be shared based on tong place permission profiles
- **Project Document Management**: Construction site documents with controlled access
- **Permission-based Visibility**: Files are only visible to users with appropriate site permissions
- **Audit Trail**: Complete tracking of file sharing activities
- **Thumbnail Support**: Visual file previews for better UX

### Key Business Rules
1. **Site-based Permissions**: Files are shared within the context of specific construction sites
2. **Permission Profile Access**: Access is controlled through tong place permission profiles
3. **Audit Tracking**: All file sharing activities include creation and modification timestamps
4. **Soft Deletion**: Uses `deletedAt` field for safe removal without data loss
5. **User Association**: Links file shares to specific users (`userUUID`)

## Usage Patterns

### Query Selection Usage
```typescript
// Default selection for general queries
const files = await repository.find({
  select: FileShareTongPlacePermissionProfileDefaultSelect
});

// Full selection including primary keys
const fileWithKeys = await repository.findOne({
  select: FileShareTongPlacePermissionProfileWithPKSelect,
  where: { uuid: fileUUID }
});
```

### Performance Considerations
- **Selective Loading**: Only loads necessary fields to optimize query performance
- **Relationship Optimization**: Excludes heavy relationship data in default selection
- **Standardized Patterns**: Provides consistent field selection across the application
- **Memory Efficiency**: Reduces object footprint in memory

## Integration Points

### Database Layer
- **TypeORM Integration**: Uses TypeORM's `FindOptionsSelect` for type-safe field selection
- **Entity Relationship**: Connected to `FileShareTongPlacePermissionProfile` entity
- **Query Optimization**: Optimizes database queries through selective field loading

### Service Layer
- **Repository Pattern**: Used by repository and service classes for consistent data access
- **Business Logic**: Supports file sharing business logic implementation
- **Performance Optimization**: Reduces data transfer and processing overhead

### API Layer
- **Response Formatting**: Selected fields directly influence API response structure
- **Security**: Prevents accidental exposure of sensitive database fields
- **Consistency**: Ensures consistent API response format across endpoints

## Technical Specifications

### Type Safety
- **TypeScript**: Fully typed with TypeORM's `FindOptionsSelect<T>` generic
- **Compile-time Validation**: Ensures selected fields exist on target entity
- **IDE Support**: Provides autocomplete and validation during development
- **Type Inference**: Automatic type inference for selected fields

### Performance Optimization
- **Minimal Data Transfer**: Only selects necessary fields from database
- **Database Efficiency**: Reduces query payload and network transfer
- **Memory Management**: Smaller object footprint in application memory
- **Query Performance**: Faster query execution with fewer columns

## Security Considerations

### Access Control
- **Field-level Security**: Controls which fields are accessible through queries
- **User Context**: Maintains user association through `userUUID` field
- **Audit Trail**: Preserves complete history of file sharing activities
- **Permission Boundaries**: Respects tong place permission boundaries

### Data Protection
- **Selective Exposure**: Prevents accidental inclusion of sensitive fields
- **Consistent Patterns**: Standardizes data access across the application
- **Safe Defaults**: Uses secure default field selection patterns

## Domain-Specific Features

### Tong Place Context
- **Construction Site Focus**: Specifically designed for construction site file sharing
- **Site-based Permissions**: Integrates with tong place permission system
- **Project Management**: Supports construction project document management
- **Multi-site Support**: Handles file sharing across multiple construction sites

### File Management
- **Construction Documents**: Supports various construction-related file types
- **Version Control**: Supports file versioning through timestamps
- **Access Control**: Fine-grained access control for sensitive construction documents
- **Thumbnail Support**: Visual previews for construction plans and documents

## Reconstruction Guidelines

### Adding New Fields
1. **Entity Update**: First add field to the entity definition
2. **Selection Update**: Add field to appropriate selection constant
3. **Type Validation**: Ensure TypeScript compilation succeeds
4. **Impact Analysis**: Check all usages of the selection constant
5. **Testing**: Verify queries work with new field selection

### Modifying Existing Selection
1. **Usage Analysis**: Check all components using the selection constant
2. **Migration Planning**: Consider database migration requirements
3. **API Compatibility**: Ensure API response compatibility
4. **Performance Impact**: Validate query performance implications
5. **Documentation**: Update related documentation

### Best Practices
- **Consistent Naming**: Follow established naming conventions
- **Performance Testing**: Monitor query performance after changes
- **Security Review**: Ensure new fields don't expose sensitive data
- **Documentation**: Keep documentation updated with changes

## Related Components

### Parent Module
- `file-share-tong-place-permission-profiles/`: Main module container
- `entities/`: Entity definitions
- `services/`: Business logic implementation

### Related Modules
- `tong-places/`: Tong place management system
- `tong-place-permission-profiles/`: Permission profile management
- `files/`: File management system
- `permissions/`: General permission system

### Similar Patterns
- `file-share-contractor-permission-profiles/constants/`: Similar pattern for contractors
- `file-share-partner-company-permission-profiles/constants/`: Similar pattern for partner companies

## Notes

- This is a **supporting module** that provides infrastructure for the tong place file sharing system
- The constants follow the standard TypeORM field selection pattern used throughout the application
- The dual selection pattern (default vs. with-PK) is a common optimization strategy in the codebase
- **Tong place** refers to construction sites in the domain terminology
- Field selection is crucial for API performance and security in construction site file sharing
- The pattern is consistent across all file-share-*-permission-profiles modules