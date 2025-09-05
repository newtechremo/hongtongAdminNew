# Files Handler Module

## Overview

The Files Handler module provides centralized file management functionality for the HongTong system. It handles file metadata storage, sharing across different permission profiles, and integration with AWS S3 for file storage. This module serves as the core file management layer that bridges user profiles with file sharing capabilities across contractors, partner companies, and TongPlace (현장) contexts.

## Priority Classification
- **Priority Level**: P2 (Supporting Module)
- **Module Type**: File Management System
- **Business Domain**: Document and File Management

## Technical Architecture

### Module Structure
```
src/handler/files/
├── files.module.ts                 # NestJS module definition
├── files.controller.ts             # REST API endpoints
├── files.service.ts                # Core business logic
├── files.provider.ts               # Database repository providers
├── files.controller.spec.ts        # Controller tests
├── files.service.spec.ts           # Service tests
├── constants/
│   └── file.default-select.ts      # Default query selections
├── dto/
│   ├── create-file.dto.ts          # File creation DTOs
│   ├── find-file.dto.ts            # File query DTOs
│   └── update-file.dto.ts          # File update DTOs
├── entities/
│   ├── file.entity.ts              # MySQL entity definition
│   └── file.interface.ts           # TypeScript interface
├── enum/
│   └── file.enum.ts                # File type enumerations
├── responses/
│   ├── file.success.response.ts    # Standard success response
│   └── file-emergency-siren.success.response.ts # Emergency siren response
├── schemas/
│   └── default-file.schema.ts      # MongoDB schema definition
└── utils/
    └── tong-place-permission-profile-file-param-check.ts # Validation utilities
```

### Database Architecture

#### MySQL Entity (File)
- **Table**: `files`
- **Entity**: `File extends RemoBaseParanoidEntity`
- **Primary Key**: `id` (auto-increment), `uuid` (unique identifier)
- **Key Fields**:
  - `name`: Display name for the file
  - `type`: File type enumeration (FileEnumType)
  - `url`: Original file URL (S3/CloudFront)
  - `thumbnail_url`: Thumbnail URL for images
  - `employeeFeedBackUUID`: Optional employee feedback association
  - `emergencySirenSettingContractorUUID`: Emergency siren contractor association
  - `emergencySirenSettingTongPlaceUUID`: Emergency siren TongPlace association

#### Relationships
- **User**: Many-to-One (file owner)
- **Profile**: Many-to-One (profile association)
- **FileShareContractorPermissionProfile**: One-to-Many (contractor sharing)
- **FileSharePartnerCompanyPermissionProfile**: One-to-Many (partner company sharing)
- **FileShareTongPlacePermissionProfile**: One-to-Many (TongPlace sharing)
- **EmployeeFeedback**: Many-to-One (optional feedback files)
- **EmergencySirenSettings**: Many-to-One (optional emergency siren files)

#### MongoDB Schema (DefaultFileSchema)
- **Collection**: `defaultfiles`
- **Schema**: `DefaultFileSchema extends RemoBaseSchema`
- **Key Fields**:
  - `name`: Original file name
  - `url`: File URL (S3 or CloudFront)
  - `sizeInBytes`: File size in bytes
  - `createdAt`, `updatedAt`, `deletedAt`: Timestamp fields

## Core Implementation

### Controller Layer (files.controller.ts)
- **Route**: `/api/v1/files`
- **Authentication**: JWT User Guard + Health Status Check
- **Main Endpoint**: `PATCH /:fileUUID` - Update file metadata

#### Key Features:
1. **File Update**: Updates file metadata and propagates changes to all sharing profiles
2. **Conditional Response**: Returns different response types based on request parameters
3. **Transaction Support**: Uses database transactions for consistency
4. **Multi-Profile Sharing**: Updates file shares across all permission profile types

### Service Layer (files.service.ts)
Core business logic includes:

#### CRUD Operations:
- `createFile()`: Creates new file records with user/profile associations
- `findOneFile()`: Retrieves single file by UUID or other criteria
- `findAllFiles()`: Retrieves multiple files with filtering
- `updateFile()`: Updates file metadata
- `removePrivateFile()`: Removes file and deletes from S3 private bucket
- `removePublicFile()`: Removes file and deletes from S3 public bucket

#### Special Operations:
- `setEmployFeedBack()`: Associates files with employee feedback
- `setEmergencySirenSetting()`: Associates files with emergency siren settings

#### Transaction Support:
All operations support optional `QueryRunner` parameter for transaction context.

### File Type System

#### File Type Enumeration (FILE_ENUM)
- **Basic Files**: `OTHER_FILE`, `CONTRACTOR_OTHER_FILE`, `PARTNER_COMPANY_OTHER_FILE`, `TONG_PLACE_OTHER_FILE`
- **Registration Documents**: 
  - `CONSENT_TO_PERSONAL_INFORMATION`: 개인정보 수집 이용 및 제공 동의서
  - `TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION`: 교육 이수 및 보호구 수령 확인서
  - `SAFETY_MANAGEMENT_PLEDGE`: 안전관리 서약서
  - `HEALTH_QUESTIONNAIRE`: 건강문진표
  - `BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE`: 기초안전보건교육증
- **Entity-Specific Files**: `CONTRACTOR_FILE`, `PARTNER_COMPANY_FILE`, `TONG_PLACE_FILE`

#### File Quantity Limits
- **Basic Safety Training Certificate**: 1 file limit
- **TongPlace Registration Documents**: 4 files limit
- **Other Documents**: 10 files limit per category

## Dependencies

### Internal Dependencies
- **Database**: MySQL (TypeORM) + MongoDB (Mongoose)
- **Authentication**: JWT User Guard system
- **File Storage**: AWS S3 integration via MulterService
- **Logging**: RemoLogger for structured logging
- **Validation**: class-validator for DTO validation
- **Transactions**: executeQueryWithTransaction utility

### External Services
- **AWS S3**: File storage (private and public buckets)
- **AWS CloudFront**: CDN for file delivery
- **File Processing**: Thumbnail generation support

### Module Integrations
- **FileShareContractorPermissionProfilesService**: Contractor file sharing
- **FileSharePartnerCompanyPermissionProfilesService**: Partner company file sharing
- **FileShareTongPlacePermissionProfilesService**: TongPlace file sharing
- **ProfilesService**: User profile management
- **TongPlacePermissionProfilesService**: TongPlace permission profiles
- **TongPlaceAttendanceInfosService**: Attendance information integration

## Business Logic

### File Sharing Architecture
The system implements a sophisticated file sharing mechanism:

1. **Central File Storage**: Files are stored once in the central `files` table
2. **Permission-Based Sharing**: Files are shared via separate permission profile tables
3. **Multi-Entity Support**: Files can be shared across contractors, partner companies, and TongPlaces
4. **Cascading Updates**: File updates automatically propagate to all sharing contexts

### Update Workflow
```typescript
// File update process
1. Find target file by UUID
2. Update file metadata
3. Query all sharing profiles (contractor, partner company, TongPlace)
4. Update all sharing profiles with new file information
5. Return appropriate response based on request parameters
```

### Response Strategy
The controller implements conditional response logic:
- **Profile Response**: Returns updated profile with file list if `profileUUID` provided
- **TongPlace Response**: Returns TongPlace permission profile with attendance info if `tongPlacePermissionProfileUUID` provided
- **Default Response**: Returns updated file entity

## Integration Points

### File Storage Integration
- **S3 Private Bucket**: Secure file storage for sensitive documents
- **S3 Public Bucket**: Public file storage for general documents
- **CloudFront CDN**: Fast file delivery through CDN
- **Multer Service**: File upload and management service

### Permission System Integration
- **Contractor Permissions**: Integration with contractor permission profiles
- **Partner Company Permissions**: Integration with partner company permission profiles
- **TongPlace Permissions**: Integration with TongPlace permission profiles

### Document Management Integration
- **Agreement Templates**: Support for agreement JSON metadata
- **Employee Feedback**: File association with employee feedback system
- **Emergency Sirens**: File association with emergency siren settings

## Technical Specifications

### API Endpoints

#### PATCH /files/:fileUUID
- **Purpose**: Update file metadata and sharing profiles
- **Authentication**: JWT User Guard
- **Parameters**: `fileUUID` (path parameter)
- **Body**: `UpdateFileDto` with optional profile UUIDs
- **Response**: Varies based on request parameters (file, profile, or TongPlace data)

### Data Transfer Objects

#### CreateFileDto
```typescript
{
  name: string;           // Display name
  type: FileEnumType;     // File type enum
  url: string;            // File URL
  thumbnail_url?: string; // Optional thumbnail
  userUUID: string;       // File owner
}
```

#### UpdateFileDto
```typescript
{
  name?: string;                              // Optional name update
  profileUUID?: string;                      // Return profile if provided
  tongPlacePermissionProfileUUID?: string;   // Return TongPlace profile if provided
}
```

#### FindFileDto
```typescript
{
  fileUUID?: string;    // File identifier
  userUUID?: string;    // Owner filter
  type?: FileEnumType;  // Type filter
}
```

### Database Schema

#### MySQL File Entity
```sql
CREATE TABLE files (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(100),
  url VARCHAR(2048),
  thumbnail_url VARCHAR(2048),
  employeeFeedBackUUID VARCHAR(36),
  emergencySirenSettingContractorUUID VARCHAR(36),
  emergencySirenSettingTongPlaceUUID VARCHAR(36),
  profileUUID VARCHAR(36),
  userUUID VARCHAR(36),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL
);
```

#### MongoDB Default File Schema
```javascript
{
  name: String,        // Original file name
  url: String,         // File URL
  sizeInBytes: Number, // File size
  createdAt: Date,     // Creation timestamp
  updatedAt: Date,     // Update timestamp
  deletedAt: Date      // Soft delete timestamp
}
```

## Error Handling

### Common Error Scenarios
- **File Not Found**: `NotFoundException` when file UUID doesn't exist
- **Permission Denied**: Handled by JWT guards and role-based access
- **S3 Upload Failures**: Propagated from MulterService
- **Transaction Failures**: Rolled back automatically with error logging

### Error Response Format
```typescript
{
  message: string;    // Error description
  statusCode: number; // HTTP status code
  timestamp: string;  // Error timestamp
  path: string;       // Request path
}
```

## Testing Strategy

### Unit Tests
- **files.service.spec.ts**: Service layer testing
- **files.controller.spec.ts**: Controller layer testing
- **Mock Dependencies**: AWS S3, database repositories, external services

### Integration Tests
- Database transaction testing
- File sharing workflow testing
- S3 integration testing
- Multi-profile update testing

## Performance Considerations

### Database Optimization
- **Indexing**: UUID-based queries optimized with database indexes
- **Connection Pooling**: Efficient database connection management
- **Transaction Batching**: Bulk updates for sharing profiles

### File Storage Optimization
- **CDN Integration**: CloudFront for fast file delivery
- **Thumbnail Generation**: Automatic thumbnail creation for images
- **Lazy Loading**: File content loaded on-demand

### Caching Strategy
- **File Metadata**: Cached for frequently accessed files
- **Permission Profiles**: Cached permission profile data
- **S3 URLs**: Cached presigned URLs for temporary access

## Security Considerations

### Access Control
- **JWT Authentication**: Required for all file operations
- **Role-Based Access**: Permission profiles control file access
- **Ownership Validation**: Users can only access their own files

### File Security
- **Private S3 Bucket**: Sensitive documents stored securely
- **Presigned URLs**: Temporary access to files
- **File Type Validation**: Restricted file types for uploads

### Data Protection
- **Soft Delete**: Files marked as deleted rather than permanently removed
- **Audit Logging**: All file operations logged for compliance
- **GDPR Compliance**: Support for data deletion requests

## Reconstruction Guidelines

### Module Setup
1. **Install Dependencies**: TypeORM, Mongoose, AWS SDK, class-validator
2. **Configure Database**: Set up MySQL and MongoDB connections
3. **Set up AWS**: Configure S3 buckets and CloudFront distribution
4. **Import Base Classes**: Extend RemoBaseParanoidEntity and RemoBaseSchema

### Key Implementation Steps
1. **Entity Creation**: Define File entity with all relationships
2. **Service Implementation**: Implement CRUD operations with transaction support
3. **Controller Setup**: Create REST endpoints with proper guards
4. **DTO Validation**: Set up request/response validation
5. **Error Handling**: Implement comprehensive error handling
6. **Testing**: Create unit and integration tests

### Configuration Requirements
- **Database**: MySQL 8.0+ and MongoDB 8.0+
- **AWS**: S3 buckets (private and public), CloudFront distribution
- **Environment**: NODE_ENV, database credentials, AWS credentials
- **File Limits**: Configure file size and quantity limits

### Migration Considerations
- **Database Schema**: Run TypeORM migrations for File entity
- **MongoDB Collection**: Ensure DefaultFileSchema collection exists
- **Index Creation**: Create necessary database indexes
- **AWS Setup**: Configure S3 bucket policies and CloudFront settings

---

This documentation provides a comprehensive overview of the Files Handler module, covering all aspects from technical implementation to business logic. The module serves as a critical component in the HongTong system's file management infrastructure, enabling secure and efficient file sharing across multiple entity types and permission contexts.