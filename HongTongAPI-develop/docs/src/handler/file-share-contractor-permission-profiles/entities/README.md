# File Share Contractor Permission Profiles Entities Documentation

## Overview
The `file-share-contractor-permission-profiles/entities` folder contains the TypeORM entity definition for the FileShareContractorPermissionProfile junction table. This is a P2 supporting functionality that manages the many-to-many relationship between files and contractor permission profiles.

## Component Purpose
This entity module defines the database schema and ORM mapping for the file sharing relationship between files and contractor permission profiles, enabling controlled access to files based on contractor permissions within the construction site management system.

## Technical Architecture

### File Structure
```
src/handler/file-share-contractor-permission-profiles/entities/
└── file-share-contractor-permission-profile.entity.ts
```

### Core Implementation
The module contains a single entity class that extends the base file share entity and establishes relationships with both File and ContractorPermissionProfile entities.

## Dependencies

### Internal Dependencies
- `../../../base/hongTongFileBaseEntity` - HongTongFileShareEntity base class
- `../../contractor-permission-profiles/entities/contractor-permission-profile.entity` - ContractorPermissionProfile entity
- `../../files/entities/file.entity` - File entity

### External Dependencies
- `typeorm` - Column, Entity, JoinColumn, ManyToOne decorators
- `@nestjs/swagger` - ApiProperty decorator for API documentation

## Core Implementation Details

### Entity Definition

**Class**: `FileShareContractorPermissionProfile`

**Extends**: `HongTongFileShareEntity`

**Purpose**: Junction table for many-to-many relationship between files and contractor permission profiles

### Primary Key Configuration

**Composite Primary Key**:
- `fileUUID: string` - References File entity UUID
- `contractorPermissionProfileUUID: string` - References ContractorPermissionProfile entity UUID

**Column Configuration**:
```typescript
@Column({ name: 'fileUUID', type: 'uuid', primary: true })
fileUUID: string;

@Column({ name: 'contractorPermissionProfileUUID', type: 'uuid', primary: true })
contractorPermissionProfileUUID: string;
```

### Relationship Mapping

#### File Relationship
**Type**: Many-to-One
**Target**: File entity
**Configuration**:
- Foreign key: `fileUUID`
- Cascade delete: `CASCADE`
- Bidirectional relationship with `file.fileShareContractorPermissionProfileList`

```typescript
@ManyToOne(
  () => File,
  (file) => file.fileShareContractorPermissionProfileList,
  { onDelete: 'CASCADE' }
)
@JoinColumn({ referencedColumnName: 'uuid', name: 'fileUUID' })
file: File;
```

#### Contractor Permission Profile Relationship
**Type**: Many-to-One
**Target**: ContractorPermissionProfile entity
**Configuration**:
- Foreign key: `contractorPermissionProfileUUID`
- Cascade delete: `CASCADE`
- Bidirectional relationship with `contractorPermissionProfile.fileShareContractorPermissionProfileList`

```typescript
@ManyToOne(
  () => ContractorPermissionProfile,
  (contractorPermissionProfile) => contractorPermissionProfile.fileShareContractorPermissionProfileList,
  { onDelete: 'CASCADE' }
)
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorPermissionProfileUUID' })
contractorPermissionProfile: ContractorPermissionProfile;
```

## Business Logic and Rules

### File Access Control
This entity implements file access control by:
1. **Permission-Based Access**: Links files to specific contractor permission profiles
2. **Granular Control**: Allows fine-grained access control per file and permission profile
3. **Audit Trail**: Inherits audit fields from base entity (createdAt, updatedAt, deletedAt)

### Cascade Deletion Rules
- When a File is deleted, all related FileShareContractorPermissionProfile records are automatically deleted
- When a ContractorPermissionProfile is deleted, all related file shares are automatically deleted
- Maintains referential integrity without orphaned records

### Junction Table Pattern
Implements the standard many-to-many junction table pattern:
- Composite primary key from both foreign keys
- No additional business logic in the junction table
- Relationships managed through the junction entity

## Integration Points

### Connected Components
1. **File Entity**: Parent entity representing actual files
2. **ContractorPermissionProfile Entity**: Parent entity representing contractor permissions
3. **HongTongFileShareEntity**: Base class providing common file sharing functionality
4. **File Service**: Uses this entity for file access control queries
5. **Permission Service**: Manages file access through this relationship

### API Integration
- Used in file access validation endpoints
- Supports file permission queries
- Enables contractor-specific file listings
- Facilitates permission-based file operations

## Technical Specifications

### Entity Configuration
```typescript
@Entity()
export class FileShareContractorPermissionProfile extends HongTongFileShareEntity {
  // Composite primary key
  @Column({ name: 'fileUUID', type: 'uuid', primary: true })
  fileUUID: string;
  
  @Column({ name: 'contractorPermissionProfileUUID', type: 'uuid', primary: true })
  contractorPermissionProfileUUID: string;
  
  // Relationships
  @ManyToOne(() => File, (file) => file.fileShareContractorPermissionProfileList, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'fileUUID' })
  file: File;
  
  @ManyToOne(() => ContractorPermissionProfile, (contractorPermissionProfile) => contractorPermissionProfile.fileShareContractorPermissionProfileList, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorPermissionProfileUUID' })
  contractorPermissionProfile: ContractorPermissionProfile;
}
```

### Inherited Fields from HongTongFileShareEntity
- `uuid: string` - Unique identifier
- `createdAt: Date` - Creation timestamp
- `updatedAt: Date` - Last update timestamp
- `deletedAt: Date` - Soft deletion timestamp
- `userUUID: string` - User who created the share
- `name: string` - File name
- `type: FileEnumType` - File type
- `url: string` - File URL
- `thumbnail_url: string` - Thumbnail URL

### Database Schema
```sql
CREATE TABLE file_share_contractor_permission_profile (
  fileUUID UUID NOT NULL,
  contractorPermissionProfileUUID UUID NOT NULL,
  uuid UUID NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  userUUID UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(100) NOT NULL,
  url VARCHAR(2083) NOT NULL,
  thumbnail_url VARCHAR(2083) NULL,
  PRIMARY KEY (fileUUID, contractorPermissionProfileUUID),
  FOREIGN KEY (fileUUID) REFERENCES files(uuid) ON DELETE CASCADE,
  FOREIGN KEY (contractorPermissionProfileUUID) REFERENCES contractor_permission_profiles(uuid) ON DELETE CASCADE
);
```

## Database Query Patterns

### Common Query Operations

#### Find Files by Contractor Permission Profile
```typescript
const files = await fileShareRepository.find({
  where: { contractorPermissionProfileUUID: profileUUID },
  relations: ['file']
});
```

#### Find Permission Profiles by File
```typescript
const profiles = await fileShareRepository.find({
  where: { fileUUID: fileUUID },
  relations: ['contractorPermissionProfile']
});
```

#### Check File Access Permission
```typescript
const hasAccess = await fileShareRepository.findOne({
  where: { 
    fileUUID: fileUUID,
    contractorPermissionProfileUUID: profileUUID 
  }
});
```

## Reconstruction Guidelines

### To Recreate This Component

1. **Create the entity file**:
   ```typescript
   // file-share-contractor-permission-profile.entity.ts
   import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
   import { HongTongFileShareEntity } from '../../../base/hongTongFileBaseEntity';
   import { ApiProperty } from '@nestjs/swagger';
   import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';
   import { File } from '../../files/entities/file.entity';
   ```

2. **Define entity class**:
   ```typescript
   @Entity()
   export class FileShareContractorPermissionProfile extends HongTongFileShareEntity {
     // Composite primary key
     // Relationships
   }
   ```

3. **Configure relationships**:
   - Set up ManyToOne relationships with File and ContractorPermissionProfile
   - Configure cascade delete behavior
   - Use proper JoinColumn configurations

### Key Implementation Points
- Use composite primary key for junction table
- Implement cascade delete for referential integrity
- Extend base file share entity for common functionality
- Include proper API documentation with @ApiProperty
- Follow TypeORM relationship conventions

## Domain Context
This entity operates within the **File Sharing** and **Permission Management** domains, specifically handling contractor-level file access control. It's part of the broader security and compliance system for construction site document management.

## Performance Considerations
- Composite primary key enables efficient queries
- Cascade delete prevents orphaned records
- Indexing on foreign key columns improves query performance
- Junction table pattern optimizes many-to-many relationships

## Security Considerations
- Implements fine-grained access control
- Supports audit trails through inherited timestamp fields
- Enables permission-based file access validation
- Maintains data integrity through foreign key constraints

## Pattern Consistency
This entity follows established patterns in the codebase:
- Consistent naming convention: `FileShare{Entity}PermissionProfile`
- Standard junction table implementation
- Proper use of cascade delete options
- Integration with base entity hierarchy
- Swagger documentation for API endpoints

## Error Handling Note
There's a minor documentation inconsistency in the code where line 37 shows:
```typescript
type: () => File, // Should be ContractorPermissionProfile
```
This appears to be a copy-paste error in the ApiProperty decorator but doesn't affect functionality since the actual relationship is correctly defined.