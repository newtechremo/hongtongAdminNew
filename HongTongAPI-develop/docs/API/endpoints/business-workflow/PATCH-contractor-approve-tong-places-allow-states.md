# PATCH /v1/create-tong-places-transaction/contractor/tong-places/allow-states

## 1. Endpoint Overview

**Contractor-Level Construction Site Creation Approval Management**

This endpoint enables contractor organization members (owners, co-owners, and managers) to approve construction site creation requests within their organization. Unlike the back-office approval system, this endpoint handles internal contractor approval workflows where existing contractor organizations evaluate and approve new construction site requests from their team members.

The endpoint orchestrates complex multi-role permission assignments, construction site creation, AWS file management, referral code processing, and background job scheduling specifically for existing contractor organizations expanding their construction site portfolio.

## 2. HTTP Method & URL

**PATCH** `/v1/create-tong-places-transaction/contractor/tong-places/allow-states`

**Base URL**: `https://api.hyeonjang-tong.com`  
**Full URL**: `https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/contractor/tong-places/allow-states`

## 3. Authentication & Authorization

### Required Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Guards
- **Health Check Guard**: `HealthStatusCheckGuard` - System health validation
- **Primary Guard**: `JWTUserGuard` - Standard user authentication
- **Role Guard**: `RoleGuard` - Contractor role and permission validation

### Role-Based Authorization
```typescript
@Roles([
  RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
```

#### Authorization Matrix
| Role | Access Level | Approval Authority | Permission Scope |
|------|--------------|-------------------|------------------|
| OWNER | Full Access | Can approve all requests | Organization-wide |
| CO_OWNER | Full Access | Can approve all requests | Organization-wide |
| MANAGER | Full Access | Can approve all requests | Organization-wide |

#### Security Validation
- **Contractor Scope**: Users can only approve transactions from their authorized contractor organizations
- **Role Verification**: Must have OWNER, CO_OWNER, or MANAGER role within the contractor organization
- **Transaction Ownership**: Validates transaction belongs to specified contractor

## 4. Request Parameters

### Request Body (Required)

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `contractorUUID` | string | **Yes** | UUID v4 | Contractor organization identifier |
| `tongPlaceTransactionUUID` | string | **Yes** | UUID v4 | Transaction UUID to approve/deny |
| `allowState` | enum | **Yes** | PERMISSION_STATE | Target approval state |

### Parameter Details

#### contractorUUID (Required)
- **Format**: UUID v4
- **Purpose**: Identifies the contractor organization approving the transaction
- **Security**: Must match user's authorized contractor organizations (enforced by RoleGuard)
- **Business Rule**: Validates approver has authority within the contractor organization

#### tongPlaceTransactionUUID (Required)
- **Format**: UUID v4
- **Purpose**: Identifies the specific construction site creation transaction
- **Validation**: Must be valid transaction UUID belonging to the specified contractor

#### allowState (Required)
| State | Value | Description | Business Impact |
|-------|-------|-------------|------------------|
| ALLOWED | `ALLOWED` | Approve transaction | Triggers construction site creation workflow |
| DISALLOWED | `DISALLOWED` | Deny transaction | Records denial with timestamp |

### Request Body Schema
```typescript
interface ChangeTongPlaceTransactionAllowStateBodyDto {
  contractorUUID: string;          // UUID v4 format (required)
  tongPlaceTransactionUUID: string; // UUID v4 format (required)
  allowState: "ALLOWED" | "DISALLOWED"; // PERMISSION_STATE enum
}
```

### Validation Rules
```typescript
// Both parameters are required for contractor approval
if (!body.contractorUUID && !body.tongPlaceTransactionUUID) {
  throw new BadRequestException({
    message: "Bad Request. Must provide contractorUUID or tongPlaceTransactionUUID parameter"
  });
}
```

## 5. Request/Response Examples

### Request Example - Approve Transaction
```http
PATCH /v1/create-tong-places-transaction/contractor/tong-places/allow-states HTTP/1.1
Host: api.hyeonjang-tong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
  "tongPlaceTransactionUUID": "987e6543-e21b-12d3-a456-426614174111",
  "allowState": "ALLOWED"
}
```

### Request Example - Deny Transaction
```http
PATCH /v1/create-tong-places-transaction/contractor/tong-places/allow-states HTTP/1.1
Host: api.hyeonjang-tong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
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
    "logoImg": "https://s3.amazonaws.com/private-bucket/contractors/123e4567/logo.jpg",
    "createdAt": "2024-01-10T08:15:00.000Z",
    "updatedAt": "2024-01-15T14:22:30.000Z"
  },
  "tongPlace": {
    "uuid": "789e0123-e45b-67d8-a901-426614174333",
    "name": "Gangnam District Development Site",
    "description": "Mixed-use commercial and residential development",
    "address": "456 Gangnam-daero, Seoul, South Korea",
    "state": "NOT_STARTED",
    "allowState": "ALLOWED",
    "allowStateSorting": 1,
    "constructionStartDate": "2024-02-15T00:00:00.000Z",
    "constructionEndDate": "2025-09-30T00:00:00.000Z",
    "businessRegisterNumber": "234-56-78901",
    "businessRegisterNumberImg": "https://s3.amazonaws.com/private-bucket/tong-places/789e0123/business-cert.jpg",
    "placeImg": "https://s3.amazonaws.com/private-bucket/tong-places/789e0123/site-image.jpg",
    "ownerUUID": "567e8901-e23b-45d6-a789-426614174444",
    "createTongPlaceTransactionUUID": "987e6543-e21b-12d3-a456-426614174111",
    "createdAt": "2024-01-15T14:22:30.200Z",
    "updatedAt": "2024-01-15T14:22:30.300Z"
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
    "allowState": "ALLOWED",
    "allowStateSorting": 1,
    "createdAt": "2024-01-10T08:15:00.000Z",
    "updatedAt": "2024-01-15T14:22:30.000Z"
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
  "timestamp": "2024-01-15T14:22:45.123Z",
  "path": "/v1/create-tong-places-transaction/contractor/tong-places/allow-states"
}
```

#### 403 Forbidden - Insufficient Role
```json
{
  "statusCode": 403,
  "message": "Forbidden resource access. User does not have required contractor role permissions.",
  "error": "Forbidden",
  "timestamp": "2024-01-15T14:22:45.123Z",
  "path": "/v1/create-tong-places-transaction/contractor/tong-places/allow-states"
}
```

## 6. Business Logic

### Core Approval Workflow Process

#### Phase 1: Contractor and Transaction Validation
```typescript
// Find contractor and transaction data
const findContractorParams = new FindContractorDto();
findContractorParams.contractorUUID = body.contractorUUID;

const [contractor, createTongPlaceTransaction] = await Promise.all([
  this.contractorsService.findContractor(findContractorParams, queryRunner),
  this.createTongPlacesTransactionService.findOneCreateTongPlaceTransaction(
    new FindCreateTongPlaceTransactionDto({
      tongPlaceTransactionUUID: body.tongPlaceTransactionUUID
    }),
    queryRunner
  )
]);
```

#### Phase 2: Requester Permission Management
```typescript
// Handle requester permissions if not contractor owner
if (contractor.ownerUUID !== createTongPlaceTransaction.requesterUUID) {
  // Find existing contractor permission for requester
  const findContractorPermission = 
    await this.contractorPermissionsService.findOneContractorPermission(
      new FindContractorPermissionDto({
        userUUID: createTongPlaceTransaction.requesterUUID,
        role: USER_TYPE.CO_OWNER,
        contractorUUID: body.contractorUUID
      }),
      false,
      queryRunner
    );
  
  // Upsert requester's contractor permission to CO_OWNER
  await this.permissionsService.upsertContractorPermissionAndPermissionProfile(
    findPermissionParams,
    upsertPermissionParams,
    queryRunner
  );
}
```

#### Phase 3: Transaction State Update
```typescript
const updateCreateTongPlaceTransactionParams = 
  new UpdateCreateTongPlaceTransactionDto({
    allowState: body.allowState,
    allowStateSorting: sortingStateNumber(body.allowState),
    allowedAt: body.allowState === PERMISSION_STATE.ALLOWED ? new Date() : null,
    deniedAt: body.allowState === PERMISSION_STATE.DISALLOWED ? new Date() : null,
    reviewerUUID: reviewerUUID
  });

await this.createTongPlacesTransactionService.updateCreateTongPlaceTransaction(
  createTongPlaceTransaction,
  updateCreateTongPlaceTransactionParams,
  queryRunner
);
```

#### Phase 4: Construction Site Creation (If Approved)
```typescript
if (body.allowState === PERMISSION_STATE.ALLOWED) {
  // Create construction site from transaction parameters
  const createTongPlaceParams = new CreateTongPlaceDto();
  createTongPlaceParams.body = plainToInstance(
    CreateTongPlaceBodyDto, 
    createTongPlaceTransaction.createParams
  );
  createTongPlaceParams.ownerUUID = createTongPlaceTransaction.requesterUUID;
  
  let tongPlace = await this.tongPlacesService.createTongPlace(
    createTongPlaceParams, queryRunner
  );
}
```

### Complex Permission Assignment Logic

#### Multi-Role Permission Strategy
```typescript
// 1. Requester gets OWNER role on new construction site
const tongPlaceOwnerPermission = new CreateTongPlacePermissionDto({
  state: body.allowState,
  role: USER_TYPE.OWNER,
  userUUID: createTongPlaceTransaction.requesterUUID,
  providerUUID: reviewerUUID,
  tongPlaceUUID: tongPlace.uuid
});

// 2. Contractor owner gets CO_OWNER role (if different from requester)
if (contractor.ownerUUID !== createTongPlaceTransaction.requesterUUID) {
  const contractorOwnerPermission = new CreateTongPlacePermissionDto({
    state: body.allowState,
    role: USER_TYPE.CO_OWNER,
    userUUID: contractor.ownerUUID,
    providerUUID: reviewerUUID,
    tongPlaceUUID: tongPlace.uuid
  });
}

// 3. Approver gets CO_OWNER role (if different from owner and requester)
if (reviewerUUID !== createTongPlaceTransaction.requesterUUID && 
    reviewerUUID !== contractor.ownerUUID) {
  const reviewerPermission = new CreateTongPlacePermissionDto({
    state: body.allowState,
    role: USER_TYPE.CO_OWNER,
    userUUID: reviewerUUID,
    providerUUID: reviewerUUID,
    tongPlaceUUID: tongPlace.uuid
  });
}
```

### AWS File Management Integration
```typescript
// Business registration document file copying
if (createTongPlaceBodyParams.businessRegisterNumberImg) {
  const copyParams = new CopySingleFileParamsDto({
    sourceBucket: this.configService.get('S3BUCKET_PRIVATE'),
    destinationBucket: this.configService.get('S3BUCKET_PRIVATE'),
    resourceUUID: tongPlace.uuid,
    prefix: TONG_PLACE_PREFIX,
    fileUrl: createTongPlaceBodyParams.businessRegisterNumberImg
  });
  
  updateTongPlaceParams.businessRegisterNumberImg = 
    await this.multerService.copyPrivateFile(copyParams);
}
```

### Referral Code Processing
```typescript
// Handle referral code registration for approved construction sites
let referralCodeEntity: ReferralCodeEntity | null = null;

if (createTongPlaceBodyParams.referralCode) {
  // Use explicit referral code from transaction
  referralCodeEntity = await this.referralCodesService
    .findUsableCodeByCodeValue(createTongPlaceBodyParams.referralCode, queryRunner);
} else {
  // Check for contractor-registered referral codes
  const referralCodeRegisterContractor = 
    await this.referralCodesRegisterContractorService
      .getRegisteredReferralCodeByOrganizationUUID(contractor.uuid, queryRunner);
      
  if (referralCodeRegisterContractor) {
    referralCodeEntity = await this.referralCodesService
      .findUsableCodeByCodeUUID(
        referralCodeRegisterContractor.referralCodeUUID, 
        queryRunner
      );
  }
}

// Register referral code to both contractor and construction site
if (referralCodeEntity) {
  await this.referralCodesService.registerReferralCodeToAllOrganizations(
    contractorRegistrationDto,
    tongPlaceRegistrationDto,
    false,
    queryRunner
  );
}
```

## 7. Error Handling

### HTTP Status Codes

| Status Code | Scenario | Description | Action Required |
|-------------|----------|-------------|-----------------|
| 200 | Success | Approval/denial processed successfully | Continue with business operations |
| 400 | Bad Request | Missing required parameters or invalid data | Validate request body parameters |
| 401 | Unauthorized | Invalid or expired JWT token | Refresh authentication token |
| 403 | Forbidden | Insufficient contractor role permissions | Verify user role within contractor organization |
| 404 | Not Found | Transaction or contractor not found | Verify UUIDs and entity existence |
| 500 | Internal Server Error | Business logic failure or system error | Review transaction state and retry |
| 503 | Service Unavailable | Temporary service disruption | Retry after specified interval |

### Critical Error Scenarios

#### Parameter Validation Errors
```typescript
// Missing required parameters
if (!body.contractorUUID && !body.tongPlaceTransactionUUID) {
  throw new BadRequestException({
    message: "Bad Request. Must provide contractorUUID or tongPlaceTransactionUUID parameter"
  });
}

// Invalid UUID formats
if (!isUUID(body.contractorUUID, 4)) {
  throw new BadRequestException({
    message: "Invalid contractor UUID format. Must be valid UUID v4."
  });
}
```

#### Authorization Errors
- **Role Validation**: User lacks required contractor roles (OWNER, CO_OWNER, MANAGER)
- **Contractor Membership**: User not associated with specified contractor organization
- **Transaction Ownership**: Transaction doesn't belong to specified contractor

#### Business Logic Errors
```typescript
// Transaction state validation
if (createTongPlaceTransaction.allowState !== PERMISSION_STATE.REQUESTED) {
  throw new BadRequestException({
    message: "Transaction is not in a state that can be approved or denied."
  });
}

// Contractor state validation
if (contractor.allowState !== PERMISSION_STATE.ALLOWED) {
  throw new BadRequestException({
    message: "Contractor organization must be approved before approving site requests."
  });
}
```

### Error Recovery and Rollback
- **Database Transaction Rollback**: All changes reverted on any failure
- **File Operation Cleanup**: S3 operations rolled back on transaction failure
- **Permission Cleanup**: All permission changes reverted on error
- **Job Queue Recovery**: Background jobs not scheduled on transaction failure

## 8. Database Operations

### Core Transaction Updates
```sql
-- 1. Update transaction approval state
UPDATE create_tong_places_transaction_entity
SET allowState = :allowState,
    allowStateSorting = :allowStateSorting,
    allowedAt = :allowedAt,
    deniedAt = :deniedAt,
    reviewerUUID = :reviewerUUID,
    updatedAt = NOW()
WHERE uuid = :tongPlaceTransactionUUID;

-- 2. Update requester's contractor permissions (if applicable)
UPDATE contractor_permissions
SET state = :allowState,
    updatedAt = NOW()
WHERE contractorUUID = :contractorUUID 
  AND userUUID = :requesterUUID 
  AND role = 'CO_OWNER';
```

### Construction Site Creation Queries
```sql
-- 3. Create new construction site
INSERT INTO tong_places (
  uuid, name, description, address, state,
  allowState, allowStateSorting,
  constructionStartDate, constructionEndDate,
  businessRegisterNumber, businessRegisterNumberImg,
  placeImg, ownerUUID, createTongPlaceTransactionUUID,
  createdAt, updatedAt
) VALUES (
  :uuid, :name, :description, :address, 'NOT_STARTED',
  :allowState, :allowStateSorting,
  :constructionStartDate, :constructionEndDate,
  :businessRegisterNumber, :businessRegisterNumberImg,
  :placeImg, :ownerUUID, :createTongPlaceTransactionUUID,
  NOW(), NOW()
);

-- 4. Associate contractor with construction site
INSERT INTO tong_place_contractors (
  tongPlaceUUID, contractorUUID, createdAt
) VALUES (:tongPlaceUUID, :contractorUUID, NOW());
```

### Permission Assignment Queries
```sql
-- 5. Create requester OWNER permission
INSERT INTO tong_place_permissions (
  uuid, state, role, userUUID, providerUUID,
  tongPlaceUUID, createdAt, updatedAt
) VALUES (
  :permissionUUID, :allowState, 'OWNER', :requesterUUID, :reviewerUUID,
  :tongPlaceUUID, NOW(), NOW()
);

-- 6. Create contractor owner CO_OWNER permission
INSERT INTO tong_place_permissions (
  uuid, state, role, userUUID, providerUUID,
  tongPlaceUUID, createdAt, updatedAt
) VALUES (
  :coOwnerPermissionUUID, :allowState, 'CO_OWNER', :contractorOwnerUUID, :reviewerUUID,
  :tongPlaceUUID, NOW(), NOW()
);

-- 7. Create reviewer CO_OWNER permission (if different)
INSERT INTO tong_place_permissions (
  uuid, state, role, userUUID, providerUUID,
  tongPlaceUUID, createdAt, updatedAt
) VALUES (
  :reviewerPermissionUUID, :allowState, 'CO_OWNER', :reviewerUUID, :reviewerUUID,
  :tongPlaceUUID, NOW(), NOW()
);
```

### Referral Code Registration
```sql
-- 8. Register referral code to contractor (if not already registered)
INSERT INTO referral_code_register_contractor (
  referralCodeUUID, contractorUUID, createdAt
) VALUES (:referralCodeUUID, :contractorUUID, NOW())
ON DUPLICATE KEY UPDATE updatedAt = NOW();

-- 9. Register referral code to construction site
INSERT INTO referral_code_register_tong_place (
  referralCodeUUID, tongPlaceUUID, createdAt
) VALUES (:referralCodeUUID, :tongPlaceUUID, NOW());
```

### Transaction Isolation and Performance
- **Transaction Level**: READ COMMITTED for consistency
- **Optimistic Locking**: Version-based concurrency control
- **Index Optimization**: Composite indexes on frequently queried columns
- **Connection Pooling**: Managed database connection lifecycle

## 9. Integration Points

### Background Job System Integration

#### Construction Site Initialization
```typescript
// Schedule initialization jobs for new construction site
if (result.tongPlace) {
  const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
    result.tongPlace,
    InitializationTypeEnum.JobTitle
  );
  
  await this.initializationQueue.add(
    tongPlaceInitJobOptions.jobName,
    tongPlaceInitJobOptions.jobData,
    tongPlaceInitJobOptions.jobOptions
  );
}
```

#### Construction Timeline Management
```typescript
// Schedule state transition jobs based on construction dates
if (result.tongPlace.state === TongPlaceStateEnum.NOT_STARTED ||
    result.tongPlace.state === TongPlaceStateEnum.IN_OPERATION) {
  
  // Remove any existing jobs
  const tongPlaceStates = [
    TongPlaceStateEnum.NOT_STARTED,
    TongPlaceStateEnum.IN_OPERATION,
    TongPlaceStateEnum.STOPPED,
    TongPlaceStateEnum.COMPLETED
  ];
  
  await Promise.all(
    tongPlaceStates.map(state => 
      generateTongPlaceStateJobId(result.tongPlace, state)
    ).map(jobId => this.tongPlaceStateQueue.remove(jobId))
  );
  
  // Schedule new state transition job
  const jobOptions: JobsOptions = generateTongPlaceStateJobOptions(
    jobId,
    result.tongPlace.state,
    new Date(result.tongPlace.constructionStartDate),
    new Date(result.tongPlace.constructionEndDate),
    new Date()
  );
  
  await this.tongPlaceStateQueue.add(jobName, jobData, jobOptions);
}
```

### AWS S3 File Management
```typescript
// Document file management with proper resource organization
const copyFileParams = new CopySingleFileParamsDto({
  sourceBucket: this.configService.get('S3BUCKET_PRIVATE'),
  destinationBucket: this.configService.get('S3BUCKET_PRIVATE'),
  resourceUUID: tongPlace.uuid,
  prefix: TONG_PLACE_PREFIX,
  fileUrl: createTongPlaceBodyParams.businessRegisterNumberImg
});

const copiedFileUrl = await this.multerService.copyPrivateFile(copyFileParams);
```

### Service Dependencies Integration
- **ContractorsService**: Contractor data validation and management
- **TongPlacesService**: Construction site creation and relationship management
- **PermissionsService**: Complex multi-role permission orchestration
- **ReferralCodesService**: Referral program integration and tracking
- **MulterService**: AWS S3 file operations and document management

### External System Notifications
- **Real-time Updates**: WebSocket notifications to connected contractor users
- **Email Notifications**: Approval/denial notifications to stakeholders
- **Audit System**: Comprehensive logging for compliance and reporting
- **Monitoring Integration**: Performance metrics and error tracking

## 10. Performance Considerations

### Transaction Performance Optimization
```typescript
// Parallel permission creation for performance
await Promise.all([
  this.permissionsService.tongPlacePermissionAndPermissionProfile(
    tongPlaceOwnerPermission,
    tongPlaceOwnerPermissionProfile,
    queryRunner
  ),
  this.permissionsService.tongPlacePermissionAndPermissionProfile(
    contractorOwnerPermission,
    contractorOwnerPermissionProfile,
    queryRunner
  ),
  this.permissionsService.tongPlacePermissionAndPermissionProfile(
    reviewerPermission,
    reviewerPermissionProfile,
    queryRunner
  )
]);
```

### Database Query Optimization
```sql
-- Optimized indexes for contractor approval operations
CREATE INDEX idx_ctt_contractor_uuid ON create_tong_places_transaction_entity (contractorUUID);
CREATE INDEX idx_contractor_permissions_user_contractor ON contractor_permissions (userUUID, contractorUUID, role);
CREATE INDEX idx_tong_place_permissions_user_tongplace ON tong_place_permissions (userUUID, tongPlaceUUID, role);
```

### File Operation Performance
- **Asynchronous File Operations**: Non-blocking S3 operations
- **Batch File Processing**: Efficient handling of multiple file operations
- **CDN Integration**: Optimized file access and delivery
- **Pre-signed URL Generation**: Reduced server load for file access

### Memory Management
```typescript
// Efficient resource management during approval workflow
try {
  const result = await executeQueryWithTransaction(
    this.dataSource,
    async (queryRunner) => {
      // Approval workflow logic
      return { contractor, tongPlace: stateSetTongPlace };
    },
    getSerializedErrorHandler(this.logger)
  );
} finally {
  // Automatic resource cleanup handled by transaction wrapper
}
```

### Background Job Performance
- **Job Deduplication**: Prevent duplicate job scheduling
- **Priority Queuing**: Critical initialization jobs get priority
- **Retry Logic**: Automatic retry with exponential backoff
- **Resource Monitoring**: Job queue health monitoring

## 11. Security & Compliance

### Multi-Layer Security Architecture
```typescript
// Comprehensive security guard stack
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
@Roles([
  RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
```

### Authorization Validation Flow
1. **JWT Authentication**: Valid token with user claims
2. **Health Status Check**: System operational status validation
3. **Role-Based Authorization**: Contractor membership and role verification
4. **Parameter Validation**: Request parameter security validation
5. **Business Rule Enforcement**: Contractor-specific business rules

### Data Protection and Privacy
```typescript
// Secure handling of approval decisions
const reviewerUUID = req.decodedToken.user.user.uuid;

// Comprehensive audit logging
this.logger.info('Contractor approval decision executed', {
  reviewerUUID: reviewerUUID,
  contractorUUID: body.contractorUUID,
  transactionUUID: body.tongPlaceTransactionUUID,
  approvalDecision: body.allowState,
  businessImpact: body.allowState === 'ALLOWED' ? 'SITE_CREATED' : 'REQUEST_DENIED',
  timestamp: new Date().toISOString()
});
```

### Compliance Requirements
- **Construction Industry Compliance**: Regulatory approval documentation and workflows
- **Business License Verification**: Official document validation and storage
- **Access Control Compliance**: Role-based access control audit trails
- **Data Retention**: Configurable data retention policies for regulatory compliance
- **Cross-Border Data Handling**: Proper handling of international business data

### Security Best Practices
- **Input Sanitization**: Comprehensive parameter validation and sanitization
- **SQL Injection Protection**: Parameterized queries and ORM best practices
- **File Security**: Secure S3 file operations with proper access control
- **Token Security**: JWT token validation and proper claims verification
- **Error Handling**: Sanitized error messages to prevent information disclosure
- **Rate Limiting**: Request throttling to prevent abuse and ensure fair usage

---

**Last Updated**: January 2024  
**API Version**: v1  
**Documentation Version**: 1.0.0