# File Share TongPlace Permission Profiles

## 📋 Component Overview

**Path**: `./src/handler/file-share-tong-place-permission-profiles`  
**Type**: P2 Supporting Module  
**Purpose**: Manages file sharing permissions for TongPlace (현장) permission profiles

This module provides a junction table and service layer for associating files with TongPlace permission profiles, enabling granular file access control within construction sites.

## 🏗️ Technical Architecture

### Module Structure
```
file-share-tong-place-permission-profiles/
├── constants/
│   └── file-share-tong-place-permission-profile.default-select.ts
├── entities/
│   └── file-share-tong-place-permission-profile.entity.ts
├── responses/
│   └── file-share-tong-place-permission-profile.success.response.ts
├── file-share-tong-place-permission-profiles.module.ts
├── file-share-tong-place-permission-profiles.controller.ts
├── file-share-tong-place-permission-profiles.service.ts
├── file-share-tong-place-permission-profiles.provider.ts
├── file-share-tong-place-permission-profiles.controller.spec.ts
└── file-share-tong-place-permission-profiles.service.spec.ts
```

### Layer Architecture
```
Controller (Empty) → Service → Repository → Entity (Junction Table)
```

## 📊 Data Model

### Entity Structure
The `FileShareTongPlacePermissionProfile` entity serves as a junction table:

```typescript
@Entity()
export class FileShareTongPlacePermissionProfile extends HongTongFileShareEntity {
  // Composite Primary Key
  @Column({ name: 'fileUUID', type: 'uuid', primary: true })
  fileUUID: string;
  
  @Column({ name: 'tongPlacePermissionProfileUUID', type: 'uuid', primary: true })
  tongPlacePermissionProfileUUID: string;

  // Relations
  @ManyToOne(() => File, (file) => file.fileShareTongPlacePermissionProfileList)
  file: File;
  
  @ManyToOne(() => TongPlacePermissionProfile, 
    (profile) => profile.fileShareTongPlacePermissionProfileList)
  tongPlacePermissionProfile: TongPlacePermissionProfile;
}
```

### Base Entity Inheritance
- **HongTongFileShareEntity**: Provides common file sharing fields
  - `uuid`: Unique identifier
  - `createdAt`, `updatedAt`, `deletedAt`: Timestamps
  - `type`: File type (using FILE_ENUM)
  - `name`: File name
  - `url`: Original file URL
  - `thumbnail_url`: Thumbnail URL
  - `userUUID`: User who shared the file

## 🔧 Core Implementation

### Service Layer (`file-share-tong-place-permission-profiles.service.ts`)

#### Key Methods
1. **createFileShareTongPlacePermissionProfile**
   - Creates new file sharing permission
   - Supports both direct and transaction-based operations
   - Filters out contractor and partnerCompany fields

2. **findOneFileShareTongPlacePermissionProfile**
   - Retrieves single file sharing permission record
   - Uses predefined select configurations
   - Supports QueryRunner for transactions

3. **findAllFileShareTongPlacePermissionProfile**
   - Retrieves multiple file sharing permission records
   - Dynamic where clause construction
   - Consistent selection fields

4. **updateFileShareTongPlacePermissionProfile**
   - Updates existing file sharing permissions
   - Prevents UUID field modifications
   - Throws NotFoundException for missing records

### Provider Pattern
```typescript
export const fileShareTongPlacePermissionProfilesProvider = [
  {
    provide: FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(FileShareTongPlacePermissionProfile),
    inject: [DATA_SOURCE],
  },
];
```

## 📡 API Interface

### Response Models
- **FileShareTongPlacePermissionProfileDefaultSuccessResponse**: Basic response without primary keys
- **FileShareTongPlacePermissionProfileWithPKSuccessResponse**: Complete response with primary keys

### Response Fields
```typescript
{
  uuid: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  userUUID: string;
  name: string;
  type: FileEnumType;
  url: string;
  thumbnail_url?: string;
  // With PK version also includes:
  fileUUID: string;
  tongPlacePermissionProfileUUID: string;
}
```

## 🔌 Dependencies

### Internal Dependencies
- `../../files/entities/file.entity`: File entity for file relationship
- `../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity`: Permission profile entity
- `../../files/dto/`: DTOs for file operations (CreateFileShareDto, FindFileShareDto, UpdateFileDto)
- `../../../base/hongTongFileBaseEntity`: Base entity for file sharing
- `../../constants/ProvideConstants`: Repository injection constants

### External Dependencies
- **TypeORM**: Database ORM operations
- **NestJS**: Framework components (@nestjs/common)
- **Swagger**: API documentation (@nestjs/swagger)

## 💼 Business Logic

### File Sharing Permissions
1. **Many-to-Many Relationship**: Files can be shared with multiple TongPlace permission profiles
2. **Cascade Deletion**: When files or permission profiles are deleted, sharing records are automatically removed
3. **User Tracking**: Each sharing action is tracked by the user who initiated it
4. **Type Safety**: File types are validated using predefined enums

### Permission Control
- File access is controlled through TongPlace permission profiles
- Each permission profile can have multiple files associated
- Supports thumbnail generation for image files
- User-based access tracking

## 🔄 Integration Points

### File Management Integration
- Connects to the main files module for file metadata
- Inherits file handling capabilities from HongTongFileShareEntity
- Supports file type validation and URL management

### Permission System Integration
- Integrates with tong-place-permission-profiles module
- Supports role-based file access control
- Enables granular permission management at the TongPlace level

## 📋 Technical Specifications

### Database Schema
```sql
-- Junction table with composite primary key
CREATE TABLE file_share_tong_place_permission_profile (
  fileUUID VARCHAR(36) NOT NULL,
  tongPlacePermissionProfileUUID VARCHAR(36) NOT NULL,
  uuid VARCHAR(36) NOT NULL UNIQUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  type ENUM(...) NOT NULL,
  name VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  userUUID VARCHAR(36) NOT NULL,
  PRIMARY KEY (fileUUID, tongPlacePermissionProfileUUID),
  FOREIGN KEY (fileUUID) REFERENCES files(uuid) ON DELETE CASCADE,
  FOREIGN KEY (tongPlacePermissionProfileUUID) REFERENCES tong_place_permission_profiles(uuid) ON DELETE CASCADE
);
```

### Query Optimization
- Uses predefined select configurations to minimize data transfer
- Implements composite primary key for efficient lookups
- Supports both transactional and non-transactional operations

## 🛠️ Reconstruction Guidelines

### 1. Module Registration
```typescript
// In app.module.ts
@Module({
  imports: [FileShareTongPlacePermissionProfilesModule],
})
```

### 2. Service Integration
```typescript
// In consuming service
constructor(
  private readonly fileShareService: FileShareTongPlacePermissionProfilesService,
) {}
```

### 3. Entity Relationships
```typescript
// In File entity
@OneToMany(() => FileShareTongPlacePermissionProfile, 
  (share) => share.file)
fileShareTongPlacePermissionProfileList: Promise<FileShareTongPlacePermissionProfile[]>;

// In TongPlacePermissionProfile entity
@OneToMany(() => FileShareTongPlacePermissionProfile, 
  (share) => share.tongPlacePermissionProfile)
fileShareTongPlacePermissionProfileList: Promise<FileShareTongPlacePermissionProfile[]>;
```

### 4. Transaction Support
```typescript
// Using with QueryRunner
await this.fileShareService.createFileShareTongPlacePermissionProfile(
  params, queryRunner
);
```

## 🎯 Domain Context

**Domain**: File Management & Permission System  
**Subdomain**: TongPlace (현장) File Sharing  
**Bounded Context**: Permission-based file access control within construction sites  

This module bridges the gap between file management and permission systems, enabling secure file sharing within TongPlace contexts while maintaining proper access control and audit trails.

## 🔍 Key Insights

1. **Junction Table Pattern**: Clean implementation of many-to-many relationships
2. **Transaction Support**: Consistent transaction handling across all operations
3. **Selective Querying**: Optimized data retrieval with predefined select configurations
4. **Type Safety**: Strong typing with enum validation and TypeScript interfaces
5. **Cascade Protection**: Automatic cleanup of sharing records when parent entities are deleted

---

**Note**: This module currently has an empty controller but provides full service layer functionality, suggesting it may be used internally by other modules rather than exposed as direct API endpoints.