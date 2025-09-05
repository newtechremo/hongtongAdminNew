# File Share Partner Company Permission Profiles Entities

## Component Overview

This folder contains the TypeORM entity definition for the file share partner company permission profiles feature. This is a **P2 (Supporting Module)** component that defines the database schema and relationships for file sharing permissions between files and partner company permission profiles.

## Location
- **Path**: `./src/handler/file-share-partner-company-permission-profiles/entities/`
- **Type**: Entity folder
- **Priority**: P2 (Supporting functionality)

## Files in This Component

### file-share-partner-company-permission-profile.entity.ts
- **Purpose**: Defines the junction table entity for file sharing permissions
- **Type**: TypeORM entity class
- **Pattern**: Many-to-many relationship resolver entity

## Technical Architecture

### Entity Definition

The `FileSharePartnerCompanyPermissionProfile` entity serves as a **junction table** that creates a many-to-many relationship between:
- **Files** (`File` entity)
- **Partner Company Permission Profiles** (`PartnerCompanyPermissionProfile` entity)

### Inheritance Hierarchy

```
RemoBaseWIthOutPKParanoidEntity
    ↓
HongTongFileShareEntity
    ↓
FileSharePartnerCompanyPermissionProfile
```

### Database Schema

#### Primary Key (Composite)
- `fileUUID` (string, UUID): References the shared file
- `partnerCompanyPermissionProfileUUID` (string, UUID): References the partner company permission profile

#### Inherited Fields (from HongTongFileShareEntity)
- `uuid`: Entity unique identifier
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp
- `deletedAt`: Soft deletion timestamp (paranoid pattern)
- `userUUID`: User who created the share
- `name`: File name
- `type`: File type (enum)
- `url`: File access URL
- `thumbnail_url`: Thumbnail image URL

#### Relationships
- `file`: ManyToOne relationship to `File` entity
- `partnerCompanyPermissionProfile`: ManyToOne relationship to `PartnerCompanyPermissionProfile` entity

## Dependencies

### Internal Dependencies
- `../../../base/hongTongFileBaseEntity`: Base entity class
- `../../files/entities/file.entity`: File entity
- `../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity`: Permission profile entity

### External Dependencies
- `typeorm`: ORM framework
- `@nestjs/swagger`: API documentation

## Business Logic

### Domain Context
This entity represents the **file sharing permission system** for partner companies, enabling:
- **Controlled File Access**: Files can be shared with specific partner company permission profiles
- **Permission-based Visibility**: Files are only visible to users with appropriate permission profiles
- **Audit Trail**: Tracks who shared files and when
- **Soft Deletion**: Allows revocation of file sharing permissions

### Key Business Rules

1. **Composite Primary Key**: Each file can be shared with multiple permission profiles, and each permission profile can access multiple files
2. **Cascade Deletion**: When a file or permission profile is deleted, associated shares are automatically removed
3. **User Association**: Each file share is associated with the user who created it
4. **Audit Tracking**: All shares include creation and modification timestamps
5. **Soft Deletion**: Uses paranoid pattern for share revocation without data loss

## Database Relationships

### Many-to-One Relationships

#### File Relationship
```typescript
@ManyToOne(() => File, (file) => file.fileSharePartnerCompanyPermissionProfileList, { onDelete: 'CASCADE' })
@JoinColumn({ referencedColumnName: 'uuid', name: 'fileUUID' })
file: File;
```

#### Permission Profile Relationship
```typescript
@ManyToOne(() => PartnerCompanyPermissionProfile, (profile) => profile.fileSharePartnerCompanyPermissionProfileList, { onDelete: 'CASCADE' })
@JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyPermissionProfileUUID' })
partnerCompanyPermissionProfile: PartnerCompanyPermissionProfile;
```

### Cascade Behavior
- **ON DELETE CASCADE**: When parent entities are deleted, file shares are automatically removed
- **Referential Integrity**: Ensures data consistency across related tables

## Usage Patterns

### Creating File Shares
```typescript
const fileShare = new FileSharePartnerCompanyPermissionProfile();
fileShare.fileUUID = file.uuid;
fileShare.partnerCompanyPermissionProfileUUID = profile.uuid;
fileShare.userUUID = user.uuid;
fileShare.name = file.name;
fileShare.type = file.type;
fileShare.url = file.url;
```

### Querying File Shares
```typescript
const shares = await repository.find({
  where: { partnerCompanyPermissionProfileUUID: profileUUID },
  relations: ['file', 'partnerCompanyPermissionProfile']
});
```

## Integration Points

### File Management System
- **File Entity**: Direct relationship to shared files
- **File Service**: Used by file services to manage sharing permissions
- **File Access Control**: Determines which files users can access

### Permission System
- **Permission Profiles**: Integrates with partner company permission system
- **Role-based Access**: Supports hierarchical permission structures
- **Dynamic Permissions**: Allows runtime permission changes

### API Layer
- **Swagger Documentation**: Fully documented with OpenAPI annotations
- **DTO Validation**: Used in file sharing API endpoints
- **Response Formatting**: Included in API responses for file listings

## Technical Specifications

### Data Types
- **UUID Fields**: Uses TypeORM's `uuid` type for foreign keys
- **Composite Primary Key**: Two UUID fields form the primary key
- **Inherited Types**: Inherits common fields from base entity

### Performance Considerations
- **Indexed Keys**: Primary key columns are automatically indexed
- **Cascade Operations**: Efficient cascade deletion for cleanup
- **Selective Loading**: Can be loaded with or without relations

### Security Features
- **User Association**: Tracks who created each file share
- **Audit Trail**: Maintains complete history of sharing actions
- **Soft Deletion**: Allows safe removal of shares without data loss

## File Type Integration

### File Type Enum
The entity uses `FileEnumType` from the files module, supporting various file types:
- Document files
- Image files  
- Video files
- Other supported formats

### Thumbnail Support
- **Original URL**: Full-resolution file access
- **Thumbnail URL**: Optimized thumbnail for quick loading
- **Optional Field**: Thumbnails are optional depending on file type

## API Documentation

### Swagger Integration
All fields are documented with `@ApiProperty` decorators:
- **Field Descriptions**: Human-readable descriptions
- **Type Information**: Explicit type definitions
- **Validation Rules**: Required/optional field specifications

### Response Types
The entity is used in API responses for:
- File sharing operations
- Permission profile file listings
- File access validation

## Reconstruction Guidelines

### Adding New Fields
1. **Entity Update**: Add field to entity with appropriate TypeORM decorators
2. **Base Entity**: Consider if field should be in base entity for reuse
3. **Migration**: Create TypeORM migration for database schema changes
4. **API Update**: Update Swagger documentation and DTOs

### Modifying Relationships
1. **Cascade Rules**: Carefully consider cascade behavior changes
2. **Performance Impact**: Analyze query performance implications
3. **Data Consistency**: Ensure referential integrity is maintained
4. **Migration Strategy**: Plan for safe relationship modifications

### Best Practices
- **Consistent Naming**: Follow established UUID naming conventions
- **Documentation**: Update API documentation when fields change
- **Testing**: Include comprehensive relationship testing
- **Performance**: Monitor query performance with new relationships

## Related Components

### Parent Module
- `file-share-partner-company-permission-profiles/`: Main module container
- `constants/`: Field selection constants
- `services/`: Business logic implementation

### Related Entities
- `files/entities/file.entity`: File entity definition
- `partner-company-permission-profiles/entities/`: Permission profile entities
- `base/hongTongFileBaseEntity`: Base entity with common file fields

### Similar Patterns
- `file-share-contractor-permission-profiles/`: Similar pattern for contractors
- `file-share-tong-place-permission-profiles/`: Similar pattern for tong places

## Notes

- This is a **junction table entity** that resolves many-to-many relationships
- The entity follows the **paranoid pattern** for soft deletion
- **Composite primary keys** are used for efficient relationship mapping
- The inheritance hierarchy provides consistent file sharing behavior across different entity types
- **Cascade deletion** ensures data consistency when parent entities are removed
- API documentation issue: Line 37 has incorrect type annotation (should be `PartnerCompanyPermissionProfile` not `File`)