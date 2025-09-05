# Create Tong Places Transaction Module Documentation

## Component Overview

The `create-tong-places-transaction` module manages the **workplace creation approval workflow** in the HongTong system. This P1 (core business functionality) component handles the complex process of workplace creation requests, approval/denial flows, and subsequent workplace initialization.

### Purpose
- **Workflow Management**: Orchestrates the multi-step workplace creation approval process
- **Transaction Management**: Stores and tracks workplace creation requests before actual workplace creation
- **State Management**: Manages approval states (REQUESTED → ALLOWED/DISALLOWED) 
- **Integration Point**: Coordinates between contractors, workplaces, permissions, and initialization systems

## Technical Architecture

### Module Structure
```
create-tong-places-transaction/
├── create-tong-places-transaction.module.ts     # NestJS module definition
├── create-tong-places-transaction.controller.ts # REST API endpoints (1,242 lines)
├── create-tong-places-transaction.service.ts    # Business logic (291 lines)
├── create-tong-places-transaction.provider.ts   # Database providers
├── constants/
│   └── create-tong-places-transaction.default-select.ts
├── dto/                                          # 4 DTOs
│   ├── create-create-tong-place-transaction.dto.ts
│   ├── find-create-tong-place-transaction.dto.ts
│   ├── search-create-tong-place-transaction.dto.ts
│   └── update-create-tong-place-transaction.dto.ts
├── entities/
│   └── create-tong-places-transaction.entity.ts # Core entity
├── responses/                                    # 2 response types
│   ├── create-tong-places-transaction.success.response.ts
│   └── search-create-tong-places-transaction.success.response.ts
└── utils/                                        # 2 utilities
    ├── searchCreateTongPlacesTransactionBykeywordConditionBuilder.ts
    └── sortingStateNumber.ts
```

### Dependencies
**Internal Dependencies:**
- `RemoLoggerModule` - Structured logging
- `PaymentMethodModule` - Payment validation
- `PaymentsModule` - Payment processing
- `SubscribePlansModule` - Subscription management
- Multiple core services: TongPlaces, Contractors, Permissions, Profiles

**External Dependencies:**
- TypeORM for MySQL operations
- BullMQ for background job processing
- AWS S3 for file management
- Class-transformer for DTO serialization

## Core Implementation Details

### Entity Design
```typescript
@Entity()
export class CreateTongPlacesTransactionEntity extends RemoBaseWithOutPKAndUUIDEntity {
  @Column({ name: 'uuid', type: 'uuid', primary: true, generated: 'uuid' })
  uuid: string;
  
  @Column({ nullable: false, default: PERMISSION_STATE.REQUESTED })
  allowState: PERMISSION_STATE;
  
  @Column({ nullable: true, default: 0 })
  allowStateSorting: number;  // For ordering: REQUESTED:0, ALLOWED:1, DISALLOWED:2
  
  @Column({ type: 'simple-json', nullable: false })
  createParams: string;  // Serialized CreateTongPlaceBodyDto
  
  @Column({ type: 'timestamp', nullable: true })
  allowedAt: Date;
  
  @Column({ type: 'timestamp', nullable: true })
  deniedAt: Date;
  
  // UUID references
  contractorUUID: string;
  requesterUUID: string;
  reviewerUUID: string;
  
  // Relations
  contractor: Contractor;
  requester: User;
  reviewer: User;
  tongPlace: TongPlace;  // OneToOne relationship to created workplace
}
```

### Business Logic & Rules

#### State Management Flow
1. **REQUESTED** (default) → User submits workplace creation request
2. **ALLOWED** → Admin approves request, triggers workplace creation
3. **DISALLOWED** → Admin denies request, no workplace creation

#### Permission States
- `REQUESTED`: 0 (sorting priority)
- `ALLOWED`: 1 
- `DISALLOWED`: 2

#### State Transition Rules
- **REQUESTED → ALLOWED**: Sets `allowedAt`, clears `deniedAt`
- **REQUESTED → DISALLOWED**: Sets `deniedAt`
- **DISALLOWED → ALLOWED**: Sets `allowedAt`, clears `deniedAt`
- **ALLOWED → DISALLOWED**: Not permitted

### API Endpoints

#### 1. Back Office Search - `/back-office/search` (GET)
- **Purpose**: Admin search for workplace creation requests
- **Security**: `JWTBackOfficeAdminGuard`
- **Features**: Pagination, filtering by state, includes requester profiles

#### 2. Back Office Approval - `/back-office/tong-places/allow-states` (PATCH) 
- **Purpose**: Admin approve/deny workplace creation (first-time contractors)
- **Security**: `JWTBackOfficeAdminGuard`
- **Process**:
  1. Update contractor `allowState` and permissions
  2. Update transaction state with reviewer info
  3. If ALLOWED: Create workplace, setup permissions, initialize background jobs
  4. Handle referral codes
  5. Setup workplace initialization and state management queues

#### 3. Contractor Count - `/contractor/find-count` (GET)
- **Purpose**: Get count of pending requests for contractor
- **Security**: `JWTUserGuard`
- **Returns**: Simple number count

#### 4. Contractor Search - `/contractor/search` (GET)
- **Purpose**: Contractor search their workplace creation requests
- **Security**: `JWTUserGuard` + `RoleGuard` (OWNER/CO_OWNER/MANAGER)
- **Features**: Includes requester profiles

#### 5. Contractor Approval - `/contractor/tong-places/allow-states` (PATCH)
- **Purpose**: Contractor approve workplace creation (existing contractors)
- **Security**: `JWTUserGuard` + `RoleGuard`
- **Process**: Similar to back office but handles existing contractor scenarios

#### 6. User Search - `/user/search` (GET)
- **Purpose**: User view their own workplace creation requests
- **Security**: `JWTUserGuard`
- **Features**: Includes contractor information

#### 7. App Search - `/app/search` (GET) [DEPRECATED]
- **Purpose**: App-specific search (marked for removal)
- **Status**: Deprecated in favor of existing TongPlace search

#### 8. Cognito Token - `/back-office/access-tokens/cognito` (GET)
- **Purpose**: Generate AWS Cognito tokens for private file access
- **Security**: `JWTBackOfficeAdminGuard`
- **Returns**: AWS credentials for S3 access

### Integration Points

#### Queue System Integration
```typescript
// Workplace initialization
const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
  result.tongPlace,
  InitializationTypeEnum.JobTitle,
);
await this.initializationQueue.add(
  tongPlaceInitJobOptions.jobName,
  tongPlaceInitJobOptions.jobData,
  tongPlaceInitJobOptions.jobOptions,
);

// Workplace state management
const jobData: TongPlaceStateJobItemType = {
  tongPlace: result.tongPlace,
  jobName: jobName,
};
await this.tongPlaceStateQueue.add(jobName, jobData, jobOptions);
```

#### File Management Integration
```typescript
// Copy files from transaction to workplace
const params = new CopySingleFileParamsDto({
  sourceBucket: this.configService.get('S3BUCKET_PRIVATE'),
  destinationBucket: this.configService.get('S3BUCKET_PRIVATE'),
  resourceUUID: tongPlace.uuid,
  prefix: TONG_PLACE_PREFIX,
  fileUrl: createTongPlaceBodyParams.businessRegisterNumberImg,
});
updateTongPlaceParams.businessRegisterNumberImg = 
  await this.multerService.copyPrivateFile(params);
```

#### Permission System Integration
```typescript
// Create workplace owner permission
const tongPlaceOwnerTongPlacePermissionParams = new CreateTongPlacePermissionDto({
  state: body.allowState,
  role: USER_TYPE.OWNER,
  userUUID: createTongPlaceTransaction.requesterUUID,
  providerUUID: reviewerUUID,
  tongPlaceUUID: tongPlace.uuid,
});
await this.permissionsService.tongPlacePermissionAndPermissionProfile(
  tongPlaceOwnerTongPlacePermissionParams,
  new CreateTongPlacePermissionProfileDto({...}),
  queryRunner,
);
```

### Search & Query Capabilities

#### Search Builder Pattern
```typescript
export class SearchCreateTongPlacesTransactionByKeywordConditionBuilder {
  setContractorFilterCondition(contractorUUID: string) {
    this.where['contractorUUID'] = contractorUUID;
  }
  
  setStateFilterCondition(state: PERMISSION_STATE[]) {
    this.where['allowState'] = In(state);
  }
  
  // Keyword search commented out but available for future implementation
}
```

#### Sorting Strategy
- Primary: `updatedAt: 'DESC'` (most recent first)
- Secondary: `allowStateSorting: 'ASC'` (REQUESTED → ALLOWED → DISALLOWED)

## Technical Specifications

### Transaction Management
- Uses `executeQueryWithTransaction` for all database operations
- Supports both with/without QueryRunner patterns
- Comprehensive error handling with `getSerializedErrorHandler`

### Data Transformation
- `instanceToPlain()` for storing DTOs as JSON
- `plainToInstance()` for reconstructing DTOs from stored JSON
- Validation applied during reconstruction

### File Management
- Integration with AWS S3 private buckets
- File copying between transaction and workplace contexts
- Cognito token generation for secure access

### Background Job Management
- Workplace initialization jobs (JobTitle setup)
- Workplace state transition jobs based on construction dates
- Job cleanup for state changes

## Security Considerations

### Authentication & Authorization
- **Back Office**: `JWTBackOfficeAdminGuard` for admin operations
- **User Operations**: `JWTUserGuard` for authenticated users
- **Role-based Access**: `RoleGuard` with contractor role validation
- **Health Checks**: `HealthStatusCheckGuard` for system status

### Data Protection
- UUID-based resource identification
- Private file storage with Cognito tokens
- Comprehensive input validation
- Transaction-based operations for data consistency

## Performance Optimizations

### Database Optimizations
- Default select patterns to limit data transfer
- Pagination with configurable page sizes
- Optimized sorting with numeric sorting columns
- Bulk operations where possible

### Caching Strategy
- No explicit caching due to transaction nature
- Relies on database connection pooling
- Queue system for background processing

### Query Optimization
- Uses TypeORM's findAndCount for efficient pagination
- Conditional WHERE clause building
- Selective field loading with default selects

## Reconstruction Guidelines

### Module Recreation Steps
1. **Setup Module**: Import required dependencies (Logger, Payment modules)
2. **Entity Definition**: Create transaction entity with state management
3. **Service Layer**: Implement CRUD operations with transaction support
4. **Controller Layer**: Setup all 8 API endpoints with proper guards
5. **Queue Integration**: Setup initialization and state management queues
6. **File Integration**: Configure S3 and Cognito for file management
7. **Permission Integration**: Setup complex permission creation logic
8. **Testing**: Comprehensive test coverage for all workflows

### Key Dependencies to Preserve
- **Database**: MySQL with TypeORM
- **Queues**: BullMQ for background processing
- **Storage**: AWS S3 with Cognito authentication
- **Validation**: Class-validator with custom decorators
- **Logging**: RemoLogger for structured logging

### Critical Business Logic
1. **State Transition Rules**: Strict validation of state changes
2. **Permission Creation**: Complex multi-role permission setup
3. **File Management**: Secure file copying and access
4. **Queue Management**: Proper job scheduling and cleanup
5. **Error Handling**: Comprehensive error transformation

## Domain Context

Within the HongTong system domain map:
- **Primary Domain**: TongPlace (Workplace) Core Management
- **Supporting Domains**: Contractor Management, Permission System
- **External Integrations**: Payment System, File Management, Queue System

This module serves as a critical orchestration point that bridges the gap between contractor registration and workplace creation, ensuring proper approvals, permissions, and initialization processes are followed.

The component demonstrates the system's sophisticated workflow management capabilities and serves as a model for other approval-based processes within the platform.