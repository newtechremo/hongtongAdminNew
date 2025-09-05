# File Share Contractor Permission Profiles Module

## Overview

The File Share Contractor Permission Profiles module manages the relationship between files and contractor permission profiles in the HongTong system. This module serves as a junction table implementation that enables files to be shared with specific contractor permission profiles, providing granular access control for contractor-specific file sharing within the permission system.

## Priority Classification
- **Priority Level**: P2 (Supporting Module)
- **Module Type**: Permission-Based File Sharing
- **Business Domain**: File Management & Contractor Permissions

## Technical Architecture

### Module Structure
```
src/handler/file-share-contractor-permission-profiles/
├── file-share-contractor-permission-profiles.module.ts        # NestJS module definition
├── file-share-contractor-permission-profiles.service.ts       # Business logic service
├── file-share-contractor-permission-profiles.provider.ts      # Database providers
├── file-share-contractor-permission-profiles.controller.ts    # Controller (minimal)
├── file-share-contractor-permission-profiles.controller.spec.ts # Controller tests
├── file-share-contractor-permission-profiles.service.spec.ts   # Service tests
├── constants/
│   └── file-share-contractor-permission-profile.default-select.ts # Query selections
└── entities/
    └── file-share-contractor-permission-profile.entity.ts     # Entity definition
```

### Database Architecture

#### Entity Definition
- **Table**: `file_share_contractor_permission_profiles`
- **Entity**: `FileShareContractorPermissionProfile extends HongTongFileShareEntity`
- **Type**: Junction/Bridge Table
- **Primary Key**: Composite key (`fileUUID`, `contractorPermissionProfileUUID`)

#### Composite Primary Key Structure
```typescript
{
  fileUUID: string;                      // UUID of the shared file
  contractorPermissionProfileUUID: string; // UUID of the contractor permission profile
}
```

#### Base Entity Inheritance
- **Parent Class**: `HongTongFileShareEntity`
- **Inherited Fields**: Standard file sharing properties (name, type, url, thumbnail_url, userUUID)
- **Timestamps**: createdAt, updatedAt, deletedAt (soft delete support)

## Core Implementation

### Entity Layer (file-share-contractor-permission-profile.entity.ts)
```typescript
@Entity()
export class FileShareContractorPermissionProfile extends HongTongFileShareEntity {
  // Composite Primary Key
  @Column({ name: 'fileUUID', type: 'uuid', primary: true })
  fileUUID: string;

  @Column({ name: 'contractorPermissionProfileUUID', type: 'uuid', primary: true })
  contractorPermissionProfileUUID: string;

  // Relationships
  @ManyToOne(() => File, (file) => file.fileShareContractorPermissionProfileList)
  file: File;

  @ManyToOne(() => ContractorPermissionProfile, (profile) => profile.fileShareContractorPermissionProfileList)
  contractorPermissionProfile: ContractorPermissionProfile;
}
```

### Service Layer (file-share-contractor-permission-profiles.service.ts)
The service provides standard CRUD operations for managing file-contractor permission profile relationships:

#### Core Operations:
1. **`createFileShareContractorPermissionProfile()`**: Creates new file sharing relationship
2. **`findOneFileShareContractorPermissionProfile()`**: Retrieves single sharing relationship
3. **`findAllFileShareContractorPermissionProfile()`**: Retrieves multiple sharing relationships
4. **`updateFileShareContractorPermissionProfile()`**: Updates existing sharing relationship

#### Transaction Support:
All operations support optional `QueryRunner` parameter for transaction-based execution, ensuring data consistency across related operations.

### Module Configuration (file-share-contractor-permission-profiles.module.ts)
- **Service-Only Module**: No controllers defined (service operations accessed via dependency injection)
- **Provider Integration**: Uses `fileShareContractorPermissionProfilesProviders` for database connectivity
- **Logging**: Integrated with `RemoLoggerModule` for structured logging

## Business Logic

### File Sharing Mechanism
The module implements a many-to-many relationship between files and contractor permission profiles:

1. **File Association**: Files can be shared with multiple contractor permission profiles
2. **Permission Profile Association**: Each contractor permission profile can have multiple shared files
3. **Granular Access**: Individual file access control per contractor permission profile
4. **Cascade Delete**: When files or permission profiles are deleted, sharing relationships are automatically removed

### Data Filtering Logic
The service implements smart filtering to prevent cross-entity data pollution:
```typescript
// Filters out non-contractor specific fields during creation
if (key.includes('tongPlace') || key.includes('partnerCompany')) return;
```

This ensures that only contractor-relevant data is stored in contractor permission profile sharing relationships.

### Query Optimization
- **Default Selection**: Optimized field selection for common queries
- **Primary Key Selection**: Separate selection set including composite primary key fields
- **Relationship Loading**: Efficient loading of related File and ContractorPermissionProfile entities

## Dependencies

### Internal Dependencies
- **Base Entity**: `HongTongFileShareEntity` - Provides common file sharing properties
- **File Entity**: `File` - Target file for sharing
- **ContractorPermissionProfile Entity**: `ContractorPermissionProfile` - Target permission profile
- **Database**: TypeORM with MySQL backend
- **Logging**: RemoLogger for structured logging

### External Dependencies
- **TypeORM**: Database ORM for entity management
- **NestJS**: Framework for dependency injection and module structure
- **class-validator**: For DTO validation (inherited from parent DTOs)

### Related Module Integration
- **Files Module**: Source of files to be shared
- **Contractor Permission Profiles Module**: Source of permission profiles
- **Files Service**: Primary consumer of this module's services

## Integration Points

### Files Module Integration
The module is tightly integrated with the Files module:
- **File Updates**: When files are updated, sharing relationships are automatically updated
- **Bulk Operations**: Supports bulk sharing operations for multiple permission profiles
- **Cascading Changes**: File property changes propagate to sharing relationships

### Permission System Integration
- **Contractor Permissions**: Integrates with contractor permission profiles
- **Access Control**: Provides file access control based on contractor permissions
- **Role-Based Sharing**: Supports role-based file sharing within contractor contexts

### Database Transaction Integration
All operations support transaction context for:
- **Atomic Operations**: Ensures data consistency across related entities
- **Rollback Support**: Automatic rollback on operation failures
- **Bulk Operations**: Efficient handling of multiple sharing relationships

## Technical Specifications

### Database Schema
```sql
CREATE TABLE file_share_contractor_permission_profiles (
  fileUUID VARCHAR(36) NOT NULL,
  contractorPermissionProfileUUID VARCHAR(36) NOT NULL,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  name VARCHAR(255),
  type VARCHAR(100),
  url VARCHAR(2048),
  thumbnail_url VARCHAR(2048),
  userUUID VARCHAR(36),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  PRIMARY KEY (fileUUID, contractorPermissionProfileUUID),
  FOREIGN KEY (fileUUID) REFERENCES files(uuid) ON DELETE CASCADE,
  FOREIGN KEY (contractorPermissionProfileUUID) REFERENCES contractor_permission_profiles(uuid) ON DELETE CASCADE
);
```

### Query Selection Constants
```typescript
// Default selection for common queries
export const FileShareContractorPermissionProfileDefaultSelect = {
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

// Extended selection including primary key fields
export const FileShareContractorPermissionProfileWithPKSelect = {
  ...FileShareContractorPermissionProfileDefaultSelect,
  fileUUID: true,
  contractorPermissionProfileUUID: true,
};
```

### Service Method Signatures
```typescript
// Create new sharing relationship
createFileShareContractorPermissionProfile(
  params: CreateFileShareDto,
  queryRunner?: QueryRunner
): Promise<FileShareContractorPermissionProfile>

// Find single sharing relationship
findOneFileShareContractorPermissionProfile(
  params: FindFileShareDto,
  queryRunner?: QueryRunner
): Promise<FileShareContractorPermissionProfile>

// Find multiple sharing relationships
findAllFileShareContractorPermissionProfile(
  params: FindFileShareDto,
  queryRunner?: QueryRunner
): Promise<FileShareContractorPermissionProfile[]>

// Update existing sharing relationship
updateFileShareContractorPermissionProfile(
  entity: FileShareContractorPermissionProfile,
  params: UpdateFileDto,
  queryRunner?: QueryRunner
): Promise<FileShareContractorPermissionProfile>
```

## Error Handling

### Common Error Scenarios
- **Not Found**: `NotFoundException` when sharing relationship doesn't exist
- **Constraint Violations**: Foreign key constraint failures for invalid UUIDs
- **Duplicate Entries**: Prevented by composite primary key constraint
- **Transaction Failures**: Automatic rollback with error logging

### Error Response Format
```typescript
{
  message: string;    // Error description
  statusCode: number; // HTTP status code
  timestamp: string;  // Error timestamp
  path: string;       // Request path
}
```

## Performance Considerations

### Database Optimization
- **Composite Primary Key**: Efficient querying on file-permission profile combinations
- **Index Strategy**: Optimized indexes for common query patterns
- **Cascade Operations**: Efficient cascade deletes for maintaining referential integrity

### Query Optimization
- **Selective Loading**: Only loads necessary fields through default selections
- **Batch Operations**: Supports bulk operations for multiple sharing relationships
- **Transaction Batching**: Efficient batch processing within transactions

### Memory Management
- **Lazy Loading**: Relationships loaded on-demand
- **Connection Pooling**: Efficient database connection management
- **Query Result Caching**: Optimized caching for frequently accessed relationships

## Security Considerations

### Access Control
- **Permission-Based Access**: File access controlled by contractor permission profiles
- **Cascading Security**: Security policies inherit from parent entities
- **Audit Trail**: All operations logged for compliance and debugging

### Data Protection
- **Soft Delete**: Preserves data history while supporting logical deletion
- **Foreign Key Constraints**: Prevents orphaned relationships
- **Transaction Integrity**: Ensures data consistency across operations

## Testing Strategy

### Unit Tests
- **Service Tests**: Complete coverage of all service methods
- **Controller Tests**: Minimal controller testing (service-focused module)
- **Entity Tests**: Validation of entity relationships and constraints

### Integration Tests
- **Database Integration**: Testing with real database connections
- **Transaction Testing**: Verification of transaction rollback behavior
- **Cross-Module Integration**: Testing with Files and ContractorPermissionProfiles modules

### Test Data Management
- **Fixture Creation**: Automated creation of test file and permission profile data
- **Cleanup Procedures**: Automatic cleanup of test data after test execution
- **Mock Strategies**: Mocking of external dependencies for isolated testing

## Reconstruction Guidelines

### Module Setup
1. **Install Dependencies**: TypeORM, NestJS common packages
2. **Configure Database**: Set up MySQL connection and entity registration
3. **Import Base Classes**: Ensure `HongTongFileShareEntity` is available
4. **Set up Relationships**: Configure relationships with File and ContractorPermissionProfile entities

### Key Implementation Steps
1. **Entity Creation**: Define composite primary key entity with proper relationships
2. **Service Implementation**: Implement CRUD operations with transaction support
3. **Provider Configuration**: Set up database providers for dependency injection
4. **Module Registration**: Register module with appropriate imports and providers
5. **Testing**: Create comprehensive unit and integration tests

### Configuration Requirements
- **Database**: MySQL 8.0+ with TypeORM configuration
- **Entity Registration**: Register entity in TypeORM entity list
- **Provider Setup**: Configure repository providers for dependency injection
- **Module Dependencies**: Ensure Files and ContractorPermissionProfiles modules are available

### Migration Considerations
- **Table Creation**: Create junction table with composite primary key
- **Foreign Key Constraints**: Set up proper foreign key relationships
- **Index Creation**: Create indexes for optimal query performance
- **Data Migration**: Migrate existing file-contractor relationships if applicable

## Usage Examples

### Creating File Sharing Relationship
```typescript
const shareDto = new CreateFileShareDto({
  fileUUID: 'file-uuid-123',
  contractorPermissionProfileUUID: 'profile-uuid-456',
  name: 'Shared Document',
  type: 'CONTRACTOR_FILE',
  url: 'https://s3.amazonaws.com/bucket/file.pdf',
  userUUID: 'user-uuid-789'
});

const relationship = await service.createFileShareContractorPermissionProfile(
  shareDto,
  queryRunner
);
```

### Finding Shared Files
```typescript
const findDto = new FindFileShareDto({
  contractorPermissionProfileUUID: 'profile-uuid-456'
});

const sharedFiles = await service.findAllFileShareContractorPermissionProfile(
  findDto,
  queryRunner
);
```

### Updating Sharing Relationship
```typescript
const updateDto = new UpdateFileDto({
  name: 'Updated Document Name'
});

const updatedRelationship = await service.updateFileShareContractorPermissionProfile(
  existingRelationship,
  updateDto,
  queryRunner
);
```

---

This documentation provides a comprehensive overview of the File Share Contractor Permission Profiles module, covering its role as a junction table for managing file sharing relationships between files and contractor permission profiles. The module is essential for implementing granular access control in the HongTong system's file management infrastructure, ensuring that files can be securely shared with specific contractor permission profiles while maintaining data integrity and performance.