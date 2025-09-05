# File Share TongPlace Permission Profiles - Entities

## Overview
This directory contains the TypeORM entity definition for managing file sharing permissions specifically for TongPlace permission profiles. This entity establishes the many-to-many relationship between files and TongPlace permission profiles, enabling controlled file access based on permission levels.

## Component Architecture

### Entity Structure
```
FileShareTongPlacePermissionProfile
├── fileUUID (Primary Key)
├── tongPlacePermissionProfileUUID (Primary Key)
├── file (ManyToOne → File)
└── tongPlacePermissionProfile (ManyToOne → TongPlacePermissionProfile)
```

### Primary Key Composition
- **Composite Primary Key**: `(fileUUID, tongPlacePermissionProfileUUID)`
- **Database Type**: UUID columns for both components
- **Relationship**: Junction table for many-to-many association

## File Analysis

### file-share-tong-place-permission-profile.entity.ts:1-51
This entity serves as a junction table between files and TongPlace permission profiles, implementing the file sharing permission system.

**Key Features:**
- **Composite Primary Key**: Uses both `fileUUID` and `tongPlacePermissionProfileUUID` as primary keys
- **Cascade Deletion**: Both relationships use `onDelete: 'CASCADE'` for data integrity
- **Bidirectional Relations**: Maintains references to both File and TongPlacePermissionProfile entities
- **Base Class**: Extends `HongTongFileShareEntity` for common file sharing functionality

**Entity Structure:**
```typescript
@Entity()
export class FileShareTongPlacePermissionProfile extends HongTongFileShareEntity {
  @Column({ name: 'fileUUID', type: 'uuid', primary: true })
  fileUUID: string;
  
  @Column({ name: 'tongPlacePermissionProfileUUID', type: 'uuid', primary: true })
  tongPlacePermissionProfileUUID: string;
  
  @ManyToOne(() => File, (file) => file.fileShareTongPlacePermissionProfileList)
  file: File;
  
  @ManyToOne(() => TongPlacePermissionProfile, (profile) => profile.fileShareTongPlacePermissionProfileList)
  tongPlacePermissionProfile: TongPlacePermissionProfile;
}
```

## Dependencies

### Internal Dependencies
- `../../files/entities/file.entity` - File entity for file references
- `../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity` - TongPlace permission profile entity
- `../../../base/hongTongFileBaseEntity` - Base entity for file sharing functionality

### External Dependencies
- `typeorm` - ORM decorators and functionality
- `@nestjs/swagger` - API documentation decorators

## Business Logic

### Permission-Based File Access
This entity implements the core logic for TongPlace-specific file sharing:

1. **File Association**: Links files to specific TongPlace permission profiles
2. **Access Control**: Enables permission-based file access within TongPlace context
3. **Hierarchical Permissions**: Supports different permission levels for file access
4. **Cascade Management**: Automatically manages relationships when files or profiles are deleted

### Database Relationships
- **File Relationship**: Many-to-one with File entity, supporting multiple permission profiles per file
- **Permission Profile Relationship**: Many-to-one with TongPlacePermissionProfile, supporting multiple files per profile
- **Junction Table**: Resolves the many-to-many relationship between files and permission profiles

## Integration Points

### File Management System
- **File Entity**: Integrates with the core file management system
- **Permission Profiles**: Works with TongPlace permission profile system
- **Access Control**: Supports role-based file access within TongPlace contexts

### TongPlace Permission System
- **Permission Profiles**: Leverages existing TongPlace permission profile infrastructure
- **Role-Based Access**: Enables different file access levels based on user roles
- **Hierarchical Control**: Supports nested permission structures

## Technical Specifications

### Database Schema
```sql
CREATE TABLE file_share_tong_place_permission_profile (
  fileUUID UUID NOT NULL,
  tongPlacePermissionProfileUUID UUID NOT NULL,
  -- Base entity fields from HongTongFileShareEntity
  PRIMARY KEY (fileUUID, tongPlacePermissionProfileUUID),
  FOREIGN KEY (fileUUID) REFERENCES files(uuid) ON DELETE CASCADE,
  FOREIGN KEY (tongPlacePermissionProfileUUID) REFERENCES tong_place_permission_profiles(uuid) ON DELETE CASCADE
);
```

### API Documentation
- **Swagger Integration**: Entity properties are documented with `@ApiProperty` decorators
- **Type Safety**: TypeScript type definitions ensure compile-time type safety
- **Validation**: Uses TypeORM decorators for database-level validation

## Usage Patterns

### File Sharing Workflow
1. **File Upload**: Files are uploaded and associated with TongPlace permission profiles
2. **Permission Assignment**: Permission profiles determine who can access specific files
3. **Access Control**: Users can only access files through their assigned permission profiles
4. **Cascade Cleanup**: When files or profiles are deleted, associations are automatically removed

### Permission Management
- **Profile-Based Access**: Files are accessible based on user's permission profile
- **Dynamic Permissions**: Permission changes automatically affect file access
- **Audit Trail**: Base entity provides tracking of file sharing activities

## Reconstruction Guidelines

### Entity Recreation
1. **Base Class**: Ensure `HongTongFileShareEntity` is properly imported and extended
2. **Primary Key**: Implement composite primary key with both UUID fields
3. **Relationships**: Establish proper many-to-one relationships with cascade deletion
4. **Naming**: Follow the established naming convention for file share entities

### Database Migration
```typescript
// Migration example for entity recreation
await queryRunner.createTable(
  new Table({
    name: 'file_share_tong_place_permission_profile',
    columns: [
      { name: 'fileUUID', type: 'uuid', isPrimary: true },
      { name: 'tongPlacePermissionProfileUUID', type: 'uuid', isPrimary: true },
      // Additional base entity columns
    ],
    foreignKeys: [
      {
        columnNames: ['fileUUID'],
        referencedTableName: 'files',
        referencedColumnNames: ['uuid'],
        onDelete: 'CASCADE',
      },
      {
        columnNames: ['tongPlacePermissionProfileUUID'],
        referencedTableName: 'tong_place_permission_profiles',
        referencedColumnNames: ['uuid'],
        onDelete: 'CASCADE',
      },
    ],
  }),
);
```

### Key Considerations
- **Data Integrity**: Composite primary key ensures unique file-profile associations
- **Performance**: Consider indexing for frequently queried UUID combinations
- **Scalability**: Junction table design supports large-scale file sharing operations
- **Maintenance**: Cascade deletion simplifies data lifecycle management

This entity is classified as **P2 (Supporting Module)** in the system architecture, providing essential file sharing functionality for TongPlace permission management while supporting the core business operations.