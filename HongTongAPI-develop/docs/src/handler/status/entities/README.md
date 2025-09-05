# Status Entities Documentation

## Overview
The status entities folder contains the core data model for the system status tracking functionality. This module is responsible for managing server health statuses, maintenance announcements, and operational status information for the HongTong platform.

## Priority Level
**P2 (Supporting Functionality)** - This is a supporting module that provides system status information for monitoring and maintenance purposes.

## Technical Architecture

### Core Entity Structure
```typescript
Status extends RemoBaseParanoidEntity
```

**Location**: `src/handler/status/entities/status.entity.ts`

### Entity Definition

#### Status Entity
The `Status` entity represents system status records including maintenance windows, hotfixes, and general announcements.

**Key Properties:**
- `authorName`: String - Name of the status author (backoffice admin)
- `title`: String (optional) - Status title
- `description`: String - Status description content
- `isNormalAnnouncement`: Boolean - Whether this is a normal announcement (default: true)
- `isClosed`: Boolean - Whether the status work is completed (default: false)
- `healthStatus`: HealthStatusEnum - Current server health status
- `issuedAt`: Date - Start time of maintenance/hotfix
- `closedAt`: Date - End time of maintenance/hotfix
- `estimatedCompletionTime`: Date - Estimated completion time
- `files`: StatusFilesType - File attachments for announcements
- `parentStatusUUID`: String - Parent status UUID for extensions

#### TypeScript Type Definitions
```typescript
export type StatusFileType = {
  name: string;
  srcURL: string;
  distURL: string;
};

export type StatusFilesType = Array<StatusFileType>;
```

## Dependencies

### Internal Dependencies
- `RemoBaseParanoidEntity` - Base entity providing UUID, timestamps, and soft delete
- `HealthStatusEnum` - Enumeration of health status types
- `NullableJsonTransformer` - JSON transformer for file data
- `STATUS_DESCRIPTION_LENGTH_CONSTANT` - Length constraint for descriptions

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `typeorm` - ORM decorators and functionality

## Core Implementation Details

### Database Schema
**Table**: `status`
**Inheritance**: Uses soft delete pattern via `RemoBaseParanoidEntity`

**Columns:**
- `authorName`: VARCHAR, NOT NULL
- `title`: VARCHAR, NULLABLE
- `description`: VARCHAR(STATUS_DESCRIPTION_LENGTH_CONSTANT), NULLABLE
- `isNormalAnnouncement`: BOOLEAN, DEFAULT TRUE
- `isClosed`: BOOLEAN, DEFAULT FALSE
- `healthStatus`: ENUM, NULLABLE
- `issuedAt`: TIMESTAMP(6), NULLABLE, INDEXED
- `closedAt`: TIMESTAMP(6), NULLABLE, INDEXED
- `estimatedCompletionTime`: TIMESTAMP(6), NULLABLE
- `files`: JSON, NULLABLE
- `parentStatusUUID`: UUID, NULLABLE

### Relationships
```typescript
// Self-referential relationship for status extensions
@ManyToOne(() => Status, (status) => status.childStatusHistoryList)
parentStatus: Relation<Status> | null;

@OneToMany(() => Status, (status) => status.parentStatus)
childStatusHistoryList: Relation<Status[]> | null;
```

### Business Logic Features

#### Status Types
1. **Normal Announcements**: General system announcements (`isNormalAnnouncement: true`)
2. **Health Status Updates**: Server health status changes
3. **Maintenance Windows**: Scheduled maintenance periods
4. **Hotfixes**: Emergency fixes and patches

#### Status Lifecycle
1. **Creation**: Status is created with `issuedAt` timestamp
2. **Extension**: Child statuses can be created via `parentStatusUUID`
3. **Closure**: Status is closed with `closedAt` timestamp and `isClosed: true`
4. **Auto-closure**: When health status becomes `OperatingNormally`, active statuses are automatically closed

#### File Attachment System
- Supports multiple file attachments via `files` field
- Each file contains `name`, `srcURL`, and `distURL`
- Uses `NullableJsonTransformer` for JSON serialization
- Files are typically stored in AWS S3

## Integration Points

### Database Integration
- **Primary Database**: MySQL via TypeORM
- **Soft Delete**: Inherits paranoid deletion from base entity
- **Indexing**: Optimized for time-based queries on `issuedAt` and `closedAt`

### API Integration
- **Swagger Documentation**: Comprehensive API documentation via decorators
- **Validation**: Built-in validation through TypeORM and class-validator
- **Serialization**: Automatic JSON serialization of file data

### External Services
- **AWS S3**: File storage for announcements
- **Monitoring Systems**: Health status tracking
- **Notification Systems**: Status change notifications

## Technical Specifications

### Data Validation
```typescript
// Length constraints
description: VARCHAR(STATUS_DESCRIPTION_LENGTH_CONSTANT)

// Timestamp precision
issuedAt: TIMESTAMP(6)
closedAt: TIMESTAMP(6)
estimatedCompletionTime: TIMESTAMP(6)

// JSON validation
files: Uses NullableJsonTransformer<StatusFilesType>
```

### Performance Optimizations
- **Indexed Timestamps**: `issuedAt` and `closedAt` are indexed for efficient queries
- **Nullable Fields**: Optional fields are properly nullable to avoid unnecessary storage
- **JSON Transformer**: Efficient JSON serialization for file data

### Security Considerations
- **Soft Delete**: Paranoid deletion prevents accidental data loss
- **UUID References**: Uses UUID for parent-child relationships
- **Input Validation**: Built-in validation via TypeORM decorators

## Usage Examples

### Creating a Status Record
```typescript
const status = new Status();
status.authorName = "Admin Name";
status.title = "Scheduled Maintenance";
status.description = "System maintenance from 2AM to 4AM";
status.isNormalAnnouncement = false;
status.healthStatus = HealthStatusEnum.InMaintenanceMode;
status.issuedAt = new Date();
status.estimatedCompletionTime = new Date(Date.now() + 2 * 60 * 60 * 1000);
```

### Querying Status Records
```typescript
// Find active statuses
const activeStatuses = await statusRepository.find({
  where: { isClosed: false },
  order: { issuedAt: 'DESC' }
});

// Find maintenance records
const maintenanceRecords = await statusRepository.find({
  where: { healthStatus: HealthStatusEnum.InMaintenanceMode },
  relations: ['parentStatus', 'childStatusHistoryList']
});
```

## Reconstruction Guidelines

### Entity Recreation Steps
1. **Create Base Entity**: Extend `RemoBaseParanoidEntity`
2. **Add Core Fields**: Include all required fields with proper types
3. **Configure Relationships**: Set up self-referential parent-child relationships
4. **Add Constraints**: Apply length constraints and nullability rules
5. **Create Indexes**: Add indexes on timestamp fields for performance
6. **Configure Transformers**: Set up JSON transformer for file data
7. **Add Documentation**: Include comprehensive Swagger documentation

### Database Migration
```sql
CREATE TABLE status (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  authorName VARCHAR(255) NOT NULL,
  title VARCHAR(255) NULL,
  description VARCHAR(STATUS_DESCRIPTION_LENGTH_CONSTANT) NULL,
  isNormalAnnouncement BOOLEAN DEFAULT TRUE,
  isClosed BOOLEAN DEFAULT FALSE,
  healthStatus ENUM('OperatingNormally', 'ApplyingHotfix', 'InMaintenanceMode') NULL,
  issuedAt TIMESTAMP(6) NULL,
  closedAt TIMESTAMP(6) NULL,
  estimatedCompletionTime TIMESTAMP(6) NULL,
  files JSON NULL,
  parentStatusUUID VARCHAR(36) NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  INDEX idx_issuedAt (issuedAt),
  INDEX idx_closedAt (closedAt),
  FOREIGN KEY (parentStatusUUID) REFERENCES status(uuid)
);
```

### Testing Requirements
- **Unit Tests**: Test entity creation, validation, and relationships
- **Integration Tests**: Test database operations and constraints
- **Performance Tests**: Test query performance with indexes
- **Data Integrity Tests**: Test soft delete and relationship integrity

## Domain Context
Within the HongTong system architecture, the status entities serve as the foundation for:
- **System Health Monitoring**: Track server operational status
- **Maintenance Communication**: Communicate planned and emergency maintenance
- **User Notifications**: Inform users about system availability
- **Audit Trail**: Maintain historical records of system status changes

This entity is part of the **System Operations** domain and integrates with monitoring, notification, and admin management systems.