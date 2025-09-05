# Status Component Documentation

## Overview
The Status component manages system health status and announcements for the HongTong construction site management system. It provides functionality to create, read, update, and delete system status messages and general announcements, enabling administrators to communicate system maintenance, issues, and general information to users.

## Component Priority
**Priority Level**: P2 (Supporting functionality)

## Component Structure

### Module Organization
```
src/handler/status/
├── status.module.ts           # NestJS module definition
├── status.controller.ts       # REST API endpoints
├── status.service.ts          # Business logic
├── status.provider.ts         # Database repository providers
├── constants/
│   ├── status.default-select.ts     # Default field selections
│   └── status.relation-select.ts    # Relation field selections
├── dto/
│   ├── create-status-body.dto.ts    # Create status request DTO
│   ├── delete-status.dto.ts         # Delete status request DTO
│   ├── find-status.dto.ts           # Find status request DTO
│   └── update-status.dto.ts         # Update status request DTO
├── entities/
│   └── status.entity.ts             # TypeORM entity definition
├── enums/
│   └── health-status-enum.ts        # Health status enumeration
├── response/
│   └── createStatusResponse.ts      # API response types
├── status.controller.spec.ts        # Controller tests
└── status.service.spec.ts           # Service tests
```

## Technical Architecture

### Dependencies
- **Internal Dependencies**:
  - `RemoLoggerModule` - Logging system
  - `AwsModule` - AWS S3 integration for file uploads
  - `statusProviders` - Database providers from group-providers
  - `MulterService` - File upload handling
  - `ConfigService` - Configuration management

- **External Dependencies**:
  - `@nestjs/common` - Core NestJS functionality
  - `@nestjs/swagger` - API documentation
  - `typeorm` - Database ORM
  - `class-validator` - DTO validation
  - `class-transformer` - Object transformation
  - `date-fns` - Date manipulation

### Database Schema
```typescript
// Status Entity (MySQL)
export class Status extends RemoBaseParanoidEntity {
  uuid: string;                           // Primary UUID
  authorName: string;                     // Status author name
  title?: string;                         // Optional title
  description: string;                    // Status description
  isNormalAnnouncement: boolean;          // Type flag (announcement vs system status)
  isClosed: boolean;                      // Status completion flag
  healthStatus: HealthStatusEnum;         // System health status
  issuedAt: Date;                         // Status issue time
  closedAt: Date;                         // Status completion time
  estimatedCompletionTime: Date;          // Estimated completion time
  files: StatusFilesType;                 // Attached files (JSON)
  parentStatusUUID: string;               // Parent status for extensions
  
  // Relations
  parentStatus: Status;                   // Parent status relation
  childStatusHistoryList: Status[];       // Child status history
}
```

## Core Implementation Details

### Health Status Types
The system supports three health status types:

```typescript
export enum HealthStatusEnum {
  'OperatingNormally' = 'OperatingNormally',      // Normal operation
  'ApplyingHotfix' = 'ApplyingHotfix',            // Hotfix in progress
  'InMaintenanceMode' = 'InMaintenanceMode',      // Maintenance mode
}
```

### Status Types
1. **System Status** (`isNormalAnnouncement: false`):
   - Maintenance notifications
   - Hotfix announcements
   - System health updates
   - Has `healthStatus` field

2. **General Announcements** (`isNormalAnnouncement: true`):
   - General user notifications
   - Service announcements
   - No `healthStatus` field
   - Supports file attachments

### Key Business Logic

#### Status Creation Process
1. **Normal Announcements**:
   - Created with `isNormalAnnouncement: true`
   - No health status validation
   - Supports file uploads to S3
   - Files stored with metadata (name, srcURL, distURL)

2. **System Status**:
   - Created with `isNormalAnnouncement: false`
   - Requires health status validation
   - Automatic closure of previous non-normal statuses when creating "OperatingNormally"

3. **Status Extensions**:
   - Supports parent-child relationships via `parentStatusUUID`
   - Used for maintenance/hotfix extensions
   - Transactional creation ensuring data consistency

#### Status State Management
- **Auto-closure**: When creating "OperatingNormally" status, all open non-normal statuses are automatically closed
- **Transactional updates**: Complex operations use `executeQueryWithTransaction` utility
- **Soft deletion**: Uses paranoid entity pattern with `deletedAt` field
- **Hierarchical structure**: Parent-child relationships for status extensions

### Service Methods

#### Core Operations
- `createNormalAnnouncementStatus()` - Creates general announcements
- `createOperatingNormallyStatus()` - Creates normal operation status
- `createUnNormalOperatingStatus()` - Creates maintenance/hotfix status
- `findAllOperatingStatus()` - Retrieves system status list
- `findAllNormalStatus()` - Retrieves announcement list
- `deleteOne()` - Soft deletes status
- `modifyStatus()` - Updates existing status
- `isOperatingNormally()` - Checks current system health

#### Transaction Handling
```typescript
// Example of transactional status creation
return await executeQueryWithTransaction(
  this.dataSource,
  this.getCreateChildStatusTask(createStatusDto, now, estimatedCompletionTime),
  (e) => {
    this.logger.error(e);
    return new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE}`,
    });
  }
);
```

### API Endpoints

#### Status Management
- `POST /api/v1/status` - Create new status (Admin only)
- `GET /api/v1/status` - Get system status list
- `GET /api/v1/status/normal-announcements` - Get announcements
- `DELETE /api/v1/status` - Delete status (Admin only)
- `PATCH /api/v1/status` - Update status (Admin only)

#### Authentication & Authorization
- **Admin Operations**: `JWTBackOfficeAdminGuard`
- **User Operations**: `JWTUserGuard`
- **File Upload**: Supports multipart/form-data with file validation
- **Rate Limiting**: Applied at application level

### File Upload Integration
- **Storage**: AWS S3 with public access
- **Prefix**: `STATUS_PREFIX` for organization
- **Validation**: Maximum 5 files per status
- **Metadata**: Stores original filename, source URL, and distribution URL
- **Encoding**: Handles UTF-8 filename encoding for Korean characters

## Integration Points

### With Other Components
1. **AWS Module**: S3 file storage and management
2. **Logger Module**: Structured logging for all operations
3. **Authentication System**: JWT-based user and admin authentication
4. **Database Module**: MySQL connection and transaction management
5. **File Upload System**: Multer-based file handling

### External Services
- **AWS S3**: File storage and CDN distribution
- **MySQL Database**: Primary data storage
- **Redis**: Session management and caching (via authentication)

## Technical Specifications

### Database Specifications
- **Table**: `statuses`
- **Indexes**: 
  - `issuedAt` (non-unique)
  - `closedAt` (non-unique)
- **Constraints**:
  - UUID primary key
  - Foreign key to self (parent-child relationship)
  - JSON field for file metadata

### Performance Considerations
- **Pagination**: Implemented for both status and announcement lists
- **Selective Loading**: Uses TypeORM select options for optimized queries
- **Soft Deletion**: Maintains data integrity while allowing logical deletion
- **Transaction Management**: Ensures data consistency for complex operations

### Data Validation
- **DTO Validation**: Comprehensive validation using class-validator
- **File Validation**: Type and size restrictions for uploads
- **Business Logic Validation**: Mutual exclusivity between announcement and system status
- **Date Validation**: Proper date formatting and timezone handling

## Reconstruction Guidelines

### Setup Requirements
1. **Database Setup**:
   - Create `statuses` table with proper indexes
   - Set up foreign key constraints for parent-child relationships
   - Configure JSON field support for file metadata

2. **AWS Configuration**:
   - S3 bucket with public read access
   - IAM permissions for file upload
   - CloudFront distribution for file serving

3. **Module Dependencies**:
   - Register `RemoLoggerModule` with proper context
   - Import `AwsModule` for file operations
   - Configure `statusProviders` in group-providers

### Implementation Steps
1. **Entity Creation**: Define Status entity with all required fields and relationships
2. **Service Implementation**: Implement business logic with proper transaction handling
3. **Controller Setup**: Create REST endpoints with proper authentication guards
4. **File Upload**: Configure multer interceptors for file handling
5. **Testing**: Implement comprehensive tests for all scenarios

### Configuration Points
- **File Upload Limits**: Maximum 5 files per status
- **Pagination**: Default 10 items for system status, 5 for announcements
- **Timeout Settings**: 30 minutes default for maintenance estimation
- **S3 Configuration**: Bucket name, region, and access permissions

### Error Handling
- **Validation Errors**: BadRequestException for invalid inputs
- **Not Found**: NotFoundException for missing resources
- **Server Errors**: InternalServerErrorException with proper logging
- **Transaction Errors**: Proper rollback and error propagation

## Security Considerations

### Authentication
- **Admin Operations**: Restricted to back-office administrators
- **User Operations**: Authenticated users only
- **File Access**: Public S3 URLs for broad accessibility

### Data Protection
- **Soft Deletion**: Maintains audit trail
- **Input Validation**: Comprehensive validation for all inputs
- **File Validation**: MIME type and size restrictions
- **SQL Injection**: Protected via TypeORM parameterized queries

### Rate Limiting
- Applied at application level through throttling middleware
- Specific limits for file upload operations
- User-based rate limiting for API endpoints

---

*This documentation provides a comprehensive overview of the Status component's implementation, focusing on system health monitoring and announcement management within the HongTong construction site management system.*