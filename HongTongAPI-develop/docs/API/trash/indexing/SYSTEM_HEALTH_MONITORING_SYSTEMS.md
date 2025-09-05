# System Health and Monitoring Systems Documentation

## Overview

The System Health and Monitoring System provides comprehensive operational status management for the HongTong platform, enabling administrators to communicate system maintenance, hotfixes, and service interruptions to users while automatically protecting API endpoints during operational issues. It features a multi-layered status management architecture with hierarchical status tracking, automated service protection, and user communication capabilities.

## System Architecture

### Core Components

**Controller**: `/src/handler/status/status.controller.ts`
**Service**: `/src/handler/status/status.service.ts`
**Entity**: `/src/handler/status/entities/status.entity.ts`
**Guard**: `/src/guard/HealthStatusCheckGuard.ts`
**Middleware**: `/src/middleware/StatusMiddleware.ts`

### Data Models

#### Status Entity
```typescript
export class Status extends RemoBaseParanoidEntity {
  authorName: string;                     // Status creator name (admin account)
  title?: string;                         // Status message title
  description: string;                    // Detailed status description
  isNormalAnnouncement: boolean;          // General announcement vs system status
  isClosed: boolean;                      // Status completion indicator
  healthStatus: HealthStatusEnum;         // System operational status
  issuedAt: Date;                        // Status start time
  closedAt?: Date;                       // Status completion time
  estimatedCompletionTime?: Date;        // Expected completion time
  files?: StatusFilesType;               // Attached files for announcements
  parentStatusUUID?: string;             // Parent status for extensions
  parentStatus?: Status;                 // Parent status relationship
  childStatusHistoryList?: Status[];     // Extension history
}
```

#### Health Status Types
```typescript
enum HealthStatusEnum {
  'OperatingNormally' = 'OperatingNormally',    // System running normally
  'ApplyingHotfix' = 'ApplyingHotfix',           // Emergency hotfix in progress
  'InMaintenanceMode' = 'InMaintenanceMode'      // Scheduled maintenance mode
}
```

#### Status File Types
```typescript
type StatusFileType = {
  name: string;    // Original file name
  srcURL: string;  // Source file URL
  distURL: string; // Distribution URL
};
```

## API Endpoints Overview

### Status Management Endpoints

#### POST `/v1/status`
**Purpose**: Create system status or general announcement
- **Authentication**: JWT Back Office Admin Guard
- **Content Type**: `multipart/form-data`
- **File Support**: Up to 5 files for announcements
- **Business Logic**:
  - **Normal Announcements**: `isNormalAnnouncement: true`, no health status
  - **System Status**: `isNormalAnnouncement: false`, requires health status
  - **Auto-Closure**: Normal operation status closes previous non-normal statuses
  - **File Management**: S3 public bucket storage with UTF-8 filename handling
- **Status Types**:
  - **Operating Normally**: Automatically closes maintenance/hotfix statuses
  - **Applying Hotfix**: Creates emergency maintenance status
  - **Maintenance Mode**: Creates scheduled maintenance status

#### GET `/v1/status`
**Purpose**: Retrieve system status list
- **Authentication**: JWT User Guard
- **Filtering**: 
  - By health status type
  - Excludes normal announcements
  - Parent statuses only (no child extensions)
- **Pagination**: Standard page/count parameters
- **Response**: Status list with total count and child status history

#### GET `/v1/status/normal-announcements`
**Purpose**: Retrieve general announcements
- **Authentication**: JWT User Guard
- **Filtering**: `isNormalAnnouncement: true` only
- **Pagination**: Default 5 items per page
- **Use Case**: Display general system announcements to users

#### DELETE `/v1/status`
**Purpose**: Remove status (soft delete)
- **Authentication**: JWT Back Office Admin Guard
- **Parameters**: Status UUID
- **Business Logic**: Soft delete with timestamp tracking

#### PATCH `/v1/status`
**Purpose**: Update existing status
- **Authentication**: JWT Back Office Admin Guard
- **Features**:
  - Update all status properties
  - Automatic closure timestamp on `isClosed: true`
  - Status completion tracking

## Business Logic Components

### Hierarchical Status Management

#### Parent-Child Status Relationships
```typescript
async createUnNormalOperatingStatus(createStatusDto: CreateStatusBodyDto) {
  if (createStatusDto.parentStatusUUID) {
    return await executeQueryWithTransaction(
      this.dataSource,
      this.getCreateChildStatusTask(createStatusDto, now, estimatedCompletionTime)
    );
  }
  // Create root status
}
```

**Hierarchical Features**:
- **Root Status**: Initial maintenance or hotfix status
- **Child Status**: Status extensions and updates
- **Extension Tracking**: Complete history of status changes
- **Atomic Operations**: Transaction-based parent-child creation

#### Automatic Status Closure Logic
```typescript
if (healthStatus === HealthStatusEnum.OperatingNormally) {
  await this.statusRepository.update(
    {
      isClosed: false,
      healthStatus: Not(HealthStatusEnum.OperatingNormally),
      isNormalAnnouncement: false,
    },
    { isClosed: true }
  );
}
```

**Auto-Closure Features**:
- **Normal Operation Recovery**: Automatically closes non-normal statuses
- **Bulk Updates**: Efficiently closes multiple related statuses
- **State Consistency**: Ensures only one active non-normal status

### Service Protection Middleware

#### StatusMiddleware Integration
```typescript
@Injectable()
export class StatusMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const { isOperatingNormally, status } = 
      await this.statusService.isOperatingNormally();
    
    req.isOperatingNormallyInfo = {
      isOperatingNormally,
      status,
    };
    return next();
  }
}
```

**Middleware Features**:
- **Global Status Injection**: Adds system status to all requests
- **Performance Optimization**: Single database query per request
- **Request Augmentation**: Enriches request context with health status

#### Health Status Check Guard
```typescript
export class HealthStatusCheckGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();
    if (!request.isOperatingNormallyInfo.isOperatingNormally) {
      throw new ServiceUnavailableException({
        message: JSON.stringify(request.isOperatingNormallyInfo),
        type: ErrorResponseTypeEnum.IsOperatingUnNormally,
      });
    }
    return true;
  }
}
```

**Guard Protection**:
- **Automatic Service Protection**: Blocks requests during maintenance
- **Detailed Error Information**: Returns current status in exception
- **Selective Application**: Applied only to critical endpoints
- **Graceful Degradation**: Provides informative error messages

### Status Query Optimization

#### System Status Detection
```typescript
async isOperatingNormally() {
  const status = await this.statusRepository.findOne({
    where: {
      isClosed: false,
      healthStatus: Not(HealthStatusEnum.OperatingNormally),
      parentStatusUUID: IsNull(),
      isNormalAnnouncement: false,
    },
    relations: { parentStatus: true, childStatusHistoryList: true },
    order: { createdAt: 'desc' },
  });
  return { isOperatingNormally: status === null, status };
}
```

**Query Optimization**:
- **Single Query Check**: Efficient operational status detection
- **Parent Status Only**: Focuses on root statuses for performance
- **Relationship Loading**: Includes child status history
- **Boolean Logic**: Simple null check for operational status

### File Management Integration

#### Multi-File Upload Support
```typescript
@UseInterceptors(FileFieldsInterceptor([{ name: FILE_KEY_FILES, maxCount: 5 }]))
async create(@UploadedFiles() files: { files?: Express.Multer.File[]; }) {
  if (files && files.files && files.files.length) {
    const fileURLList = await Promise.all(
      files.files.map((file) =>
        this.multerService.uploadPublicFile(
          new UploadSingleFileParamsDto({
            bucket: this.configService.get('S3BUCKET_PUBLIC'),
            file,
            prefix: STATUS_PREFIX,
            resourceUUID: requester.uuid,
          }),
        ),
      ),
    );
  }
}
```

**File Management Features**:
- **Public S3 Storage**: Files accessible without authentication
- **UTF-8 Filename Support**: Proper international character handling
- **Parallel Uploads**: Efficient multi-file processing
- **Resource Tracking**: Files linked to creator UUID

### Time-Based Status Management

#### Estimated Completion Tracking
```typescript
const estimatedCompletionTime = createStatusDto.estimatedCompletionTime
  ? new Date(new Date(createStatusDto.estimatedCompletionTime).toISOString())
  : addMinutes(now, 30);
```

**Time Management Features**:
- **Flexible Scheduling**: Custom or default (30-minute) completion times
- **ISO Date Handling**: Proper timezone and date format processing
- **Default Fallbacks**: Reasonable default completion estimates
- **Progress Tracking**: Start, estimated, and actual completion times

## Advanced Features

### Status Extension System

#### Maintenance Extension Workflow
```typescript
getCreateChildStatusTask(createStatusDto, now, estimatedCompletionTime) {
  return async (queryRunner: QueryRunner) => {
    const parentStatus = await queryRunner.manager.findOne(Status, {
      where: { uuid: copyDto.parentStatusUUID },
      relations: { parentStatus: true, childStatusHistoryList: true },
    });
    
    const childStatus = await queryRunner.manager.save(Status, params);
    parentStatus.childStatusHistoryList.push(childStatus);
    childStatus.parentStatus = parentStatus;
  };
}
```

**Extension Features**:
- **Status Continuity**: Extend maintenance windows seamlessly
- **Historical Tracking**: Complete timeline of status changes
- **Bidirectional Relationships**: Parent-child status linkage
- **Transaction Safety**: Atomic extension creation

### Dual-Purpose Status System

#### System Status vs General Announcements
```typescript
private getHealthStatusFromCreateStatusBodyDto(createStatusDto: CreateStatusBodyDto) {
  if (createStatusDto.isNormalAnnouncement) return null;
  return createStatusDto.healthStatus 
    ? createStatusDto.healthStatus 
    : HealthStatusEnum.OperatingNormally;
}
```

**Dual-Purpose Design**:
- **System Status**: Affects service availability and API access
- **General Announcements**: Informational only, no service impact
- **Mutually Exclusive**: Cannot be both system status and announcement
- **Default Behavior**: Defaults to normal operation for system status

### Soft Delete and Recovery

#### Paranoid Entity Pattern
```typescript
export class Status extends RemoBaseParanoidEntity {
  // Inherits soft delete functionality
}

async deleteOne(query: DeleteStatusDto) {
  const deletedStatus = await this.statusRepository.softDelete({
    uuid: query.statusUUID,
  });
  if (!deletedStatus.affected) {
    throw new NotFoundException({ message: `${NOT_FOUND_RESPONSE_MESSAGE} status` });
  }
  return true;
}
```

**Soft Delete Features**:
- **Data Preservation**: Status records retained for audit purposes
- **Recovery Capability**: Deleted statuses can be restored if needed
- **Referential Integrity**: Maintains relationships after deletion
- **Audit Trail**: Complete historical record of status changes

## Integration Points

### Authentication System
- **Admin-Only Creation**: Status management restricted to back-office admins
- **User Read Access**: All authenticated users can view statuses
- **Role-Based Permissions**: Different access levels for different operations

### File Storage System
- **AWS S3 Integration**: Public bucket storage for announcement files
- **Multer Integration**: Efficient multi-file upload handling
- **Prefix Management**: Organized file storage with STATUS_PREFIX

### Guard System Integration
- **Selective Protection**: Health status check applied to critical endpoints
- **Middleware Integration**: Status information available throughout request pipeline
- **Exception Handling**: Graceful service unavailable responses

### Logging and Monitoring
- **RemoLogger Integration**: Comprehensive error and operation logging
- **Transaction Monitoring**: Database operation tracking and error handling
- **Performance Metrics**: Query optimization and response time monitoring

## Error Handling and Recovery

### Transaction-Based Operations
```typescript
return await executeQueryWithTransaction(
  this.dataSource,
  this.getModifyStatusTask(updateStatusDto),
  (e) => {
    this.logger.error(e);
    if (e instanceof HttpException) return e;
    return new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE}`,
    });
  },
);
```

**Error Handling Features**:
- **Atomic Operations**: All-or-nothing status updates
- **Exception Classification**: Proper HTTP exception mapping
- **Error Logging**: Comprehensive error tracking with RemoLogger
- **Graceful Recovery**: Rollback capabilities for failed operations

### Service Availability Monitoring

#### Real-Time Status Checks
```typescript
// Middleware runs on every request
const { isOperatingNormally, status } = await this.statusService.isOperatingNormally();

// Guard blocks requests during non-normal operation
if (!request.isOperatingNormallyInfo.isOperatingNormally) {
  throw new ServiceUnavailableException({
    message: JSON.stringify(request.isOperatingNormallyInfo),
    type: ErrorResponseTypeEnum.IsOperatingUnNormally,
  });
}
```

**Monitoring Features**:
- **Per-Request Checks**: Real-time operational status validation
- **Automatic Protection**: Service blocking during maintenance
- **Detailed Error Information**: Current status provided in error responses
- **User Communication**: Clear service unavailable messages

## Technical Implementation Details

### Database Architecture
- **MySQL Storage**: Status table with paranoid soft delete support
- **Indexing Strategy**: Optimized indexes on issuedAt, closedAt for performance
- **Relationship Management**: Self-referencing parent-child relationships

### Performance Optimizations
- **Query Efficiency**: Single query for operational status checks
- **Connection Pooling**: Efficient database connection management
- **Transaction Optimization**: Atomic operations for complex status updates
- **Caching Potential**: Status information cached in request context

### Security Considerations
- **Admin Authorization**: Status management restricted to back-office admins
- **Input Validation**: Comprehensive validation on all status inputs
- **File Security**: Public S3 bucket with controlled access patterns
- **Status Integrity**: Transaction-based updates ensure data consistency

### Scalability Features
- **Pagination Support**: Efficient handling of large status datasets
- **Bulk Operations**: Efficient closure of multiple statuses
- **Relationship Optimization**: Selective relation loading for performance
- **File Management**: Scalable S3-based file storage

This System Health and Monitoring System provides comprehensive operational status management with automated service protection, enabling effective communication during maintenance periods while maintaining system integrity and providing excellent operational visibility for administrators and users alike.