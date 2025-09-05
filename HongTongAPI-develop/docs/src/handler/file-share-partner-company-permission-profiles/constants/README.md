# File Share Partner Company Permission Profiles Constants

## Component Overview

This folder contains constants for the file share partner company permission profiles feature, specifically TypeORM field selection configurations. This is a **P2 (Supporting Module)** component that provides predefined field selection patterns for database queries related to file sharing permissions for partner companies.

## Location
- **Path**: `./src/handler/file-share-partner-company-permission-profiles/constants/`
- **Type**: Constants folder
- **Priority**: P2 (Supporting functionality)

## Files in This Component

### file-share-partner-company-permission-profile.default-select.ts
- **Purpose**: Defines TypeORM field selection constants for database queries
- **Type**: TypeScript constants file
- **Dependencies**: TypeORM, parent entity

## Technical Architecture

### Core Implementation

The constants define two main field selection patterns:

1. **Default Selection Pattern** (`FileSharePartnerCompanyPermissionProfileDefaultSelect`)
   - Includes standard entity fields and business-specific fields
   - Excludes primary key fields for general queries

2. **With Primary Key Selection** (`FileSharePartnerCompanyPermissionProfileWithPKSelect`)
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
- `partnerCompanyPermissionProfileUUID`: Partner company permission profile foreign key

## Dependencies

### Internal Dependencies
- `../entities/file-share-partner-company-permission-profile.entity`: Entity definition
- TypeORM framework for database operations

### External Dependencies
- `typeorm`: For `FindOptionsSelect` type definition

## Business Logic

### Domain Context
This component is part of the **file sharing permission system** for partner companies, allowing:
- Controlled access to shared files
- Permission-based file visibility
- Audit trail maintenance through timestamps
- Thumbnail support for visual file previews

### Key Business Rules
1. **Permission-based Access**: Files are shared based on partner company permission profiles
2. **Audit Tracking**: All access includes creation and modification timestamps
3. **Soft Deletion**: Uses `deletedAt` field for soft deletion pattern
4. **User Association**: Links file shares to specific users (`userUUID`)

## Usage Patterns

### Query Selection Usage
```typescript
// Default selection for general queries
const files = await repository.find({
  select: FileSharePartnerCompanyPermissionProfileDefaultSelect
});

// Full selection including primary keys
const fileWithKeys = await repository.findOne({
  select: FileSharePartnerCompanyPermissionProfileWithPKSelect,
  where: { uuid: fileUUID }
});
```

### Performance Considerations
- **Selective Loading**: Only loads necessary fields to optimize query performance
- **Relationship Loading**: Excludes heavy relationship data in default selection
- **Standardized Patterns**: Provides consistent field selection across the application

## Integration Points

### Database Layer
- **TypeORM Integration**: Uses TypeORM's `FindOptionsSelect` for type-safe field selection
- **Entity Relationship**: Connected to `FileSharePartnerCompanyPermissionProfile` entity

### Service Layer
- **Repository Pattern**: Used by repository and service classes for consistent data access
- **Performance Optimization**: Reduces data transfer and memory usage

### API Layer
- **Response Formatting**: Selected fields directly influence API response structure
- **Security**: Prevents accidental exposure of sensitive database fields

## Technical Specifications

### Type Safety
- **TypeScript**: Fully typed with TypeORM's `FindOptionsSelect<T>` generic
- **Compile-time Validation**: Ensures selected fields exist on target entity
- **IDE Support**: Provides autocomplete and validation in development

### Performance Optimization
- **Minimal Data Transfer**: Only selects necessary fields
- **Database Efficiency**: Reduces query payload and network transfer
- **Memory Management**: Smaller object footprint in application memory

## Security Considerations

### Access Control
- **Field-level Security**: Controls which fields are accessible through queries
- **User Association**: Maintains user context through `userUUID` field
- **Audit Trail**: Preserves creation and modification history

### Data Protection
- **Selective Exposure**: Prevents accidental inclusion of sensitive fields
- **Consistent Patterns**: Standardizes data access across the application

## Reconstruction Guidelines

### Adding New Fields
1. **Entity Update**: First add field to the entity definition
2. **Selection Update**: Add field to appropriate selection constant
3. **Type Validation**: Ensure TypeScript compilation succeeds
4. **Testing**: Verify queries work with new field selection

### Modifying Existing Selection
1. **Impact Analysis**: Check all usages of the selection constant
2. **Migration Planning**: Consider database migration requirements
3. **API Compatibility**: Ensure API response compatibility
4. **Performance Testing**: Validate query performance impact

### Best Practices
- **Consistent Naming**: Follow established naming conventions
- **Documentation**: Update documentation when modifying selections
- **Testing**: Include unit tests for selection constant usage
- **Performance**: Monitor query performance after changes

## Related Components

### Parent Module
- `file-share-partner-company-permission-profiles/`: Main module container
- `entities/`: Entity definitions
- `services/`: Business logic implementation

### Related Modules
- `partner-companies/`: Partner company management
- `files/`: File management system
- `permissions/`: Permission system

## Notes

- This is a **supporting module** that provides infrastructure for the file sharing system
- The constants follow the standard TypeORM field selection pattern used throughout the application
- The dual selection pattern (default vs. with-PK) is a common optimization strategy in the codebase
- Field selection is crucial for API performance and security in the file sharing context