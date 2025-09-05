# PATCH /v1/create-tong-places-transaction/back-office/tong-places/allow-states

## 1. Endpoint Overview

**Back-Office Construction Site Creation Approval Management**

This endpoint enables back-office administrators to approve or deny construction site creation requests, executing complex multi-step business workflows that orchestrate contractor approval, construction site creation, permission management, and background job scheduling. This represents the core approval authority in the HyeonJangTong platform's business transaction management system.

When approving a transaction, the system automatically creates the construction site (TongPlace), establishes organizational relationships, configures role-based permissions, handles referral code registrations, and schedules initialization jobs for the new construction site.

## 2. HTTP Method & URL

**PATCH** `/v1/create-tong-places-transaction/back-office/tong-places/allow-states`

**Base URL**: `https://api.hyeonjang-tong.com`  
**Full URL**: `https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/back-office/tong-places/allow-states`

## 3. Authentication & Authorization

### Required Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Guards
- **Primary Guard**: `JWTBackOfficeAdminGuard`
  - Validates JWT token for back-office administrator authentication
  - Ensures user has administrative privileges to approve/deny transactions
  - Token must contain valid back-office admin credentials with approval authority

### Authorization Requirements
- **Role**: Back-Office Administrator only
- **Permission Level**: Administrative approval authority
- **Business Authority**: Can approve/deny contractor registrations and construction site creation
- **Organizational Scope**: Cross-organizational approval capabilities

### Security Features
- JWT token validation with back-office specific claims
- Admin-only approval authority
- Transaction state validation
- Audit trail logging for all approval decisions

## 4. Request Parameters

### Request Body (Required)

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `contractorUUID` | string | Conditional | UUID v4 | Contractor organization UUID (required for new contractor approval) |
| `tongPlaceTransactionUUID` | string | **Yes** | UUID v4 | Transaction UUID to approve/deny |
| `allowState` | enum | **Yes** | PERMISSION_STATE | Target approval state (ALLOWED/DISALLOWED) |

### Body Parameter Details

#### Required Parameters
- **At least one** of `contractorUUID` or `tongPlaceTransactionUUID` must be provided
- **Both** parameters are typically provided for first-time contractor approvals
- **Only** `tongPlaceTransactionUUID` needed for subsequent site creation approvals

#### Permission States
| State | Value | Description | Business Impact |
|-------|-------|-------------|------------------|
| ALLOWED | `ALLOWED` | Approve transaction | Triggers site creation workflow |
| DISALLOWED | `DISALLOWED` | Deny transaction | Records denial with timestamp |

### Request Body Schema
```typescript
interface ChangeTongPlaceTransactionAllowStateBodyDto {
  contractorUUID?: string;          // UUID v4 format
  tongPlaceTransactionUUID: string; // UUID v4 format (required)
  allowState: "ALLOWED" | "DISALLOWED"; // PERMISSION_STATE enum
}
```

## 5. Request/Response Examples

### Request Example - First-Time Contractor Approval
```http
PATCH /v1/create-tong-places-transaction/back-office/tong-places/allow-states HTTP/1.1
Host: api.hyeonjang-tong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
  "tongPlaceTransactionUUID": "987e6543-e21b-12d3-a456-426614174111",
  "allowState": "ALLOWED"
}
```

### Request Example - Transaction Denial
```http
PATCH /v1/create-tong-places-transaction/back-office/tong-places/allow-states HTTP/1.1
Host: api.hyeonjang-tong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "tongPlaceTransactionUUID": "987e6543-e21b-12d3-a456-426614174111",
  "allowState": "DISALLOWED"
}
```

### Success Response Example (200 OK) - Approval
```json
{
  "contractor": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Seoul Construction Alpha Co., Ltd.",
    "businessRegisterNumber": "123-45-67890",
    "ownerUUID": "456e7890-e12b-34d5-a678-426614174222",
    "allowState": "ALLOWED",
    "allowStateSorting": 1,
    "allowedAt": "2024-01-15T10:30:45.123Z",
    "deniedAt": null,
    "logoImg": "https://s3.amazonaws.com/private-bucket/contractors/123e4567/logo.jpg",
    "createdAt": "2024-01-10T08:15:00.000Z",
    "updatedAt": "2024-01-15T10:30:45.123Z"
  },
  "tongPlace": {
    "uuid": "789e0123-e45b-67d8-a901-426614174333",
    "name": "Seoul Construction Site Alpha",
    "description": "High-rise residential development project",
    "address": "123 Construction Ave, Seoul, South Korea",
    "state": "NOT_STARTED",
    "allowState": "ALLOWED",
    "allowStateSorting": 1,
    "constructionStartDate": "2024-01-20T00:00:00.000Z",
    "constructionEndDate": "2025-06-30T00:00:00.000Z",
    "businessRegisterNumber": "123-45-67890",
    "businessRegisterNumberImg": "https://s3.amazonaws.com/private-bucket/tong-places/789e0123/business-cert.jpg",
    "placeImg": "https://s3.amazonaws.com/private-bucket/tong-places/789e0123/site-image.jpg",
    "ownerUUID": "456e7890-e12b-34d5-a678-426614174222",
    "createTongPlaceTransactionUUID": "987e6543-e21b-12d3-a456-426614174111",
    "createdAt": "2024-01-15T10:30:45.200Z",
    "updatedAt": "2024-01-15T10:30:45.300Z"
  }
}
```

### Success Response Example (200 OK) - Denial
```json
{
  "contractor": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Seoul Construction Alpha Co., Ltd.",
    "businessRegisterNumber": "123-45-67890",
    "ownerUUID": "456e7890-e12b-34d5-a678-426614174222",
    "allowState": "REQUESTED",
    "allowStateSorting": 0,
    "allowedAt": null,
    "deniedAt": null,
    "createdAt": "2024-01-10T08:15:00.000Z",
    "updatedAt": "2024-01-15T10:30:45.123Z"
  },
  "tongPlace": null
}
```

### Error Response Examples

#### 400 Bad Request - Missing Parameters
```json
{
  "statusCode": 400,
  "message": "Bad Request. Must provide contractorUUID or tongPlaceTransactionUUID parameter",
  "error": "Bad Request",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/back-office/tong-places/allow-states"
}
```

#### 500 Internal Server Error - Missing Owner Permission
```json
{
  "statusCode": 500,
  "message": "Internal Server Error. Owner permission not exist",
  "error": "Internal Server Error",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/back-office/tong-places/allow-states"
}
```

## 6. Business Logic

### Core Approval Workflow Process

#### Phase 1: Contractor State Management
```typescript
// 1. Contractor approval state update
if (contractor.allowState === PERMISSION_STATE.REQUESTED) {
  const updatedContractor = await this.contractorsService.changeAllowState(
    body, queryRunner
  );
  
  // 2. Update contractor owner permissions
  await this.permissionsService.upsertContractorPermissionAndPermissionProfile(
    contractorPermissionParams,
    upsertContractorPermissionParams,
    queryRunner
  );
}
```

#### Phase 2: Transaction State Update
```typescript
// Update transaction approval state
const updateParams = new UpdateCreateTongPlaceTransactionDto({
  allowState: body.allowState,
  allowStateSorting: sortingStateNumber(body.allowState),
  allowedAt: body.allowState === PERMISSION_STATE.ALLOWED ? new Date() : null,
  deniedAt: body.allowState === PERMISSION_STATE.DISALLOWED ? new Date() : null,
  reviewerUUID: reviewerUUID
});
```

#### Phase 3: Construction Site Creation (If Approved)
```typescript
if (body.allowState === PERMISSION_STATE.ALLOWED) {
  // 1. Create TongPlace from transaction parameters
  const tongPlace = await this.tongPlacesService.createTongPlace(
    createTongPlaceParams, queryRunner
  );
  
  // 2. Copy business registration documents
  if (createTongPlaceBodyParams.businessRegisterNumberImg) {
    updateParams.businessRegisterNumberImg = 
      await this.multerService.copyPrivateFile(copyParams);
  }
  
  // 3. Set construction site state
  const stateSetTongPlace = 
    await this.tongPlacesService.updateTongPlaceStateFromFindAPI(
      tongPlace, queryRunner
    );
}
```

### Permission Management Workflow

#### Role Assignment Strategy
1. **Owner Permissions**: Transaction requester gets OWNER role on new construction site
2. **Co-Owner Permissions**: Contractor owner (if different) gets CO_OWNER role
3. **Reviewer Permissions**: Back-office admin gets appropriate permissions

#### Permission Creation Logic
```typescript
// Requester gets OWNER permission
const tongPlaceOwnerPermission = new CreateTongPlacePermissionDto({
  state: body.allowState,
  role: USER_TYPE.OWNER,
  userUUID: createTongPlaceTransaction.requesterUUID,
  providerUUID: reviewerUUID,
  tongPlaceUUID: tongPlace.uuid
});

// Contractor owner gets CO_OWNER permission (if different from requester)
if (contractor.ownerUUID !== createTongPlaceTransaction.requesterUUID) {
  const contractorOwnerPermission = new CreateTongPlacePermissionDto({
    state: body.allowState,
    role: USER_TYPE.CO_OWNER,
    userUUID: contractor.ownerUUID,
    providerUUID: reviewerUUID,
    tongPlaceUUID: tongPlace.uuid
  });
}
```

### Referral Code Processing
```typescript
// Handle referral code registration
let referralCodeEntity: ReferralCodeEntity | null = null;
if (createTongPlaceBodyParams.referralCode) {
  referralCodeEntity = await this.referralCodesService
    .findUsableCodeByCodeValue(createTongPlaceBodyParams.referralCode, queryRunner);
} else {
  // Check for registered contractor referral codes
  const referralCodeRegisterContractor = 
    await this.referralCodesRegisterContractorService
      .getRegisteredReferralCodeByOrganizationUUID(contractor.uuid, queryRunner);
}

// Register referral code to organizations
if (referralCodeEntity) {
  await this.referralCodesService.registerReferralCodeToAllOrganizations(
    contractorRegistration, tongPlaceRegistration, false, queryRunner
  );
}
```

### Background Job Orchestration
```typescript
// Construction site initialization jobs
const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
  tongPlace, InitializationTypeEnum.JobTitle
);
await this.initializationQueue.add(
  tongPlaceInitJobOptions.jobName,
  tongPlaceInitJobOptions.jobData,
  tongPlaceInitJobOptions.jobOptions
);

// Construction timeline management jobs
if (tongPlace.state === TongPlaceStateEnum.NOT_STARTED || 
    tongPlace.state === TongPlaceStateEnum.IN_OPERATION) {
  const jobOptions: JobsOptions = generateTongPlaceStateJobOptions(
    jobId, tongPlace.state, 
    new Date(tongPlace.constructionStartDate),
    new Date(tongPlace.constructionEndDate),
    now
  );
  await this.tongPlaceStateQueue.add(jobName, jobData, jobOptions);
}
```

## 7. Error Handling

### HTTP Status Codes

| Status Code | Scenario | Description | Action Required |
|-------------|----------|-------------|-----------------|
| 200 | Success | Approval/denial processed successfully | Continue with business operations |
| 400 | Bad Request | Missing required parameters or invalid data | Validate request body |
| 401 | Unauthorized | Invalid or expired JWT token | Refresh authentication token |
| 403 | Forbidden | Missing administrative privileges | Ensure proper admin permissions |
| 500 | Internal Server Error | Business logic failure or system error | Review transaction state and retry |
| 503 | Service Unavailable | Temporary service disruption | Retry after specified interval |

### Critical Error Scenarios

#### Business Logic Errors
```typescript
// Missing owner permission error
if (!contractorPermissions.length) {
  throw new InternalServerErrorException({
    message: "Internal Server Error. Owner permission not exist"
  });
}

// Invalid parameter combination
if (!body.contractorUUID && !body.tongPlaceTransactionUUID) {
  throw new BadRequestException({
    message: "Bad Request. Must provide contractorUUID or tongPlaceTransactionUUID parameter"
  });
}
```

#### Transaction Rollback Scenarios
- **Database Transaction Failure**: Automatic rollback of all changes
- **File Operation Failure**: S3 operations rolled back
- **Permission Creation Failure**: All permission changes reverted
- **Background Job Failure**: Transaction marked for retry

### Error Recovery Strategies
- **Automatic Retry**: Database deadlock and timeout recovery
- **Manual Intervention**: Complex business logic failures require admin review
- **Partial Success Handling**: Queue jobs scheduled even if secondary operations fail

## 8. Database Operations

### Primary Transaction Flow
```sql
-- 1. Update contractor state
UPDATE contractors 
SET allowState = :allowState,
    allowStateSorting = :allowStateSorting,
    allowedAt = :allowedAt,
    updatedAt = NOW()
WHERE uuid = :contractorUUID;

-- 2. Update contractor permissions
UPDATE contractor_permissions
SET state = :allowState,
    updatedAt = NOW()
WHERE contractorUUID = :contractorUUID 
  AND userUUID = :ownerUUID 
  AND role = 'OWNER';

-- 3. Update transaction state
UPDATE create_tong_places_transaction_entity
SET allowState = :allowState,
    allowStateSorting = :allowStateSorting,
    allowedAt = :allowedAt,
    deniedAt = :deniedAt,
    reviewerUUID = :reviewerUUID,
    updatedAt = NOW()
WHERE uuid = :tongPlaceTransactionUUID;
```

### Construction Site Creation Queries
```sql
-- 4. Create new construction site
INSERT INTO tong_places (
  uuid, name, description, address, state,
  allowState, allowStateSorting,
  constructionStartDate, constructionEndDate,
  businessRegisterNumber, ownerUUID,
  createTongPlaceTransactionUUID,
  createdAt, updatedAt
) VALUES (
  :uuid, :name, :description, :address, 'NOT_STARTED',
  :allowState, :allowStateSorting,
  :constructionStartDate, :constructionEndDate,
  :businessRegisterNumber, :ownerUUID,
  :createTongPlaceTransactionUUID,
  NOW(), NOW()
);

-- 5. Create owner permissions
INSERT INTO tong_place_permissions (
  uuid, state, role, userUUID, providerUUID,
  tongPlaceUUID, createdAt, updatedAt
) VALUES (
  :permissionUUID, :allowState, 'OWNER', :userUUID, :providerUUID,
  :tongPlaceUUID, NOW(), NOW()
);
```

### Referral Code Integration
```sql
-- 6. Register referral codes
INSERT INTO referral_code_register_contractor (
  referralCodeUUID, contractorUUID, createdAt
) VALUES (:referralCodeUUID, :contractorUUID, NOW());

INSERT INTO referral_code_register_tong_place (
  referralCodeUUID, tongPlaceUUID, createdAt  
) VALUES (:referralCodeUUID, :tongPlaceUUID, NOW());
```

### Transaction Isolation
- **Read Committed**: Prevents dirty reads during approval process
- **Long-Running Transactions**: Extended timeout for complex workflows
- **Deadlock Detection**: Automatic retry with exponential backoff

## 9. Integration Points

### Background Job System Integration

#### Initialization Queue
```typescript
// Job title initialization
const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
  tongPlace, InitializationTypeEnum.JobTitle
);
await this.initializationQueue.add(
  tongPlaceInitJobOptions.jobName,
  tongPlaceInitJobOptions.jobData,
  tongPlaceInitJobOptions.jobOptions
);
```

#### Construction Timeline Queue
```typescript
// Automatic state transitions based on construction dates
const jobData: TongPlaceStateJobItemType = {
  tongPlace: tongPlace,
  jobName: genTongPlaceStateJobName(tongPlace)
};
await this.tongPlaceStateQueue.add(jobName, jobData, jobOptions);
```

### AWS S3 File Management
```typescript
// Business registration document copying
const params = new CopySingleFileParamsDto({
  sourceBucket: this.configService.get('S3BUCKET_PRIVATE'),
  destinationBucket: this.configService.get('S3BUCKET_PRIVATE'),
  resourceUUID: tongPlace.uuid,
  prefix: TONG_PLACE_PREFIX,
  fileUrl: createTongPlaceBodyParams.businessRegisterNumberImg
});
const copiedFileUrl = await this.multerService.copyPrivateFile(params);
```

### External Service Dependencies
- **ContractorsService**: Contractor state management
- **TongPlacesService**: Construction site creation and management
- **PermissionsService**: Role-based access control
- **ReferralCodesService**: Referral program integration
- **ProfilesService**: User profile management
- **MulterService**: AWS S3 file operations

### Downstream System Notifications
- **Email Notifications**: Approval/denial notifications to stakeholders
- **WebSocket Events**: Real-time updates to connected clients
- **Audit Logging**: Comprehensive audit trail recording
- **Reporting Integration**: Business intelligence and reporting systems

## 10. Performance Considerations

### Transaction Optimization
- **Connection Pooling**: Efficient database connection management
- **Batch Operations**: Parallel permission creation
- **Lazy Loading**: Deferred loading of non-critical data
- **Query Optimization**: Indexed queries for fast lookups

### Background Job Performance
```typescript
// Parallel job queue operations
await Promise.all([
  this.initializationQueue.add(initJobName, initJobData, initJobOptions),
  this.tongPlaceStateQueue.add(stateJobName, stateJobData, stateJobOptions)
]);
```

### File Operation Optimization
- **Asynchronous File Copying**: Non-blocking S3 operations
- **Pre-signed URLs**: Efficient file access without server overhead
- **CDN Integration**: Optimized file delivery

### Memory Management
- **Transaction Scope**: Limited transaction duration
- **Resource Cleanup**: Automatic cleanup of temporary resources
- **Connection Limits**: Managed database connection pooling

## 11. Security & Compliance

### Administrative Access Control
```typescript
// Role-based authorization validation
@UseGuards(JWTBackOfficeAdminGuard)
async changeBackOfficeTongPlaceAllowState(
  @Body() body: ChangeTongPlaceTransactionAllowStateBodyDto,
  @Req() req: Request
) {
  const reviewerUUID = req.decodedToken.user.user.uuid;
  // Approval logic...
}
```

### Audit Trail Implementation
```typescript
// Comprehensive approval action logging
this.logger.info('Back-office approval decision executed', {
  reviewerUUID: reviewerUUID,
  transactionUUID: body.tongPlaceTransactionUUID,
  contractorUUID: body.contractorUUID,
  approvalDecision: body.allowState,
  timestamp: new Date().toISOString(),
  businessImpact: body.allowState === 'ALLOWED' ? 'SITE_CREATED' : 'REQUEST_DENIED'
});
```

### Data Integrity Measures
- **Transaction Atomicity**: All-or-nothing approval workflow
- **State Consistency**: Validated state transitions
- **Referential Integrity**: Foreign key constraints enforced
- **Concurrency Control**: Optimistic locking for concurrent updates

### Compliance Requirements
- **Construction Industry Compliance**: Regulatory approval documentation
- **Business Registration Validation**: Official document verification
- **User Consent Tracking**: GDPR compliance for user data processing
- **Financial Record Keeping**: Transaction audit trails for financial compliance

---

**Last Updated**: January 2024  
**API Version**: v1  
**Documentation Version**: 1.0.0