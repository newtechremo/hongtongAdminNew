# Site Creation and Approval Process API

**PATCH** `/v1/create-tong-places-transactions/back-office/tong-places/allow-states`

## Overview

**HIGH PRIORITY CORE BUSINESS OPERATIONS** - This API manages the critical site creation and approval process for construction projects. It provides comprehensive business transaction processing including contractor validation, site creation, permission setup, and automated initialization workflows essential for construction business operations and regulatory compliance.

## Business Context

### Business Priority Classification
- **Priority Level**: HIGH - Core Business Operations
- **Response Time**: Real-time (immediate business processing)
- **Impact**: Site-wide business establishment and operational setup
- **Regulatory Compliance**: Construction business licensing and approval requirements
- **Integration**: Business management systems, operational workflows, compliance frameworks

### Site Creation Business Workflow
1. **Transaction Validation**: Validates pending site creation requests and contractor status
2. **Business Approval Processing**: Processes approval or denial of site creation requests
3. **Site Establishment**: Creates construction sites with complete business configuration
4. **Permission Framework Setup**: Establishes comprehensive permission and authority structures
5. **Operational Initialization**: Triggers automated setup of operational systems and workflows
6. **Compliance Integration**: Ensures all regulatory and business compliance requirements

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTBackOfficeAdminGuard`

### Authorization Requirements
- **Admin Authority**: Back-office administrator permissions required
- **Business Operations Access**: Administrative authority for business transaction processing
- **Site Creation Authority**: Permission to approve and create construction sites
- **System Administration**: Access to operational system initialization

### Access Control Validation
- Users must have back-office administrator credentials
- Administrative authority for site creation and approval processes
- Business transaction processing permissions
- System-level access for operational setup and initialization

## Request Specification

### Request Body
```typescript
{
  // Business Transaction Identifiers
  contractorUUID?: string;               // Contractor UUID for business validation
  tongPlaceTransactionUUID: string;      // Site creation transaction UUID
  
  // Approval Decision
  allowState: PERMISSION_STATE;          // Approval decision (ALLOWED | DISALLOWED)
}
```

### Permission State Options
| State | Value | Description | Business Impact |
|-------|-------|-------------|-----------------|
| **ALLOWED** | "ALLOWED" | Approve site creation request | Full site establishment and initialization |
| **DISALLOWED** | "DISALLOWED" | Deny site creation request | Transaction rejection with notification |

### Business Validation Requirements
- **Transaction Validity**: Must reference valid pending site creation transaction
- **Contractor Status**: Contractor must be in appropriate approval state
- **Business Documentation**: All required business documentation must be complete
- **Regulatory Compliance**: Must meet all regulatory requirements for site creation

## Response Specification

### Success Response (200)
```typescript
{
  // Contractor Business Information
  contractor: {
    uuid: string;                        // Contractor UUID
    name: string;                        // Contractor business name
    businessRegisterNumber: string;      // Business registration number
    businessRegisterNumberImg?: string;  // Business registration document
    allowState: PERMISSION_STATE;        // Updated contractor approval state
    allowStateSorting: number;           // State sorting value
    ownerUUID: string;                   // Contractor owner UUID
    
    // Business Details
    constructionType: string;            // Type of construction business
    description?: string;                // Business description
    logoImg?: string;                    // Company logo
    
    // Audit Information
    createdAt: Date;                     // Business registration date
    updatedAt: Date;                     // Last modification date
    allowedAt?: Date;                    // Approval timestamp
    deniedAt?: Date;                     // Denial timestamp
  };
  
  // Construction Site Information (if approved)
  tongPlace: {
    uuid: string;                        // Site UUID
    name: string;                        // Construction site name
    description?: string;                // Site description
    address: string;                     // Site address
    allowState: PERMISSION_STATE;        // Site approval state
    allowStateSorting: number;           // State sorting value
    
    // Construction Details
    constructionStartDate: Date;         // Project start date
    constructionEndDate: Date;           // Project end date
    state: TongPlaceStateEnum;           // Current operational state
    
    // Business Registration
    businessRegisterNumber: string;      // Site business registration
    businessRegisterNumberImg?: string;  // Registration documentation
    createTongPlaceTransactionUUID: string; // Creation transaction reference
    
    // Geographic Information
    coordinates?: {                      // Site GPS coordinates
      type: "Point";
      coordinates: [longitude, latitude];
    };
    
    // Associated Entities
    contractorUUID: string;              // Associated contractor
    ownerUUID: string;                   // Site owner UUID
    
    // Operational Metadata
    timezone: string;                    // Site timezone
    nationalCode: string;                // National/regional code
    
    // Audit Information
    createdAt: Date;                     // Site creation timestamp
    updatedAt: Date;                     // Last modification timestamp
    allowedAt?: Date;                    // Approval timestamp
  } | null;                              // null if denied
}
```

### Error Responses

#### 400 Bad Request - Missing Parameters
```json
{
  "message": "BAD_REQUEST must be body has contractorUUID or tongPlaceTransactionUUID parameter",
  "statusCode": 400
}
```

#### 500 Internal Server Error - Missing Owner Permission
```json
{
  "message": "Internal Server Error. Owner permission not exist",
  "statusCode": 500
}
```

#### 403 Forbidden - Insufficient Admin Authority
```json
{
  "message": "FORBIDDEN insufficient back-office administrator permissions",
  "statusCode": 403
}
```

#### 404 Not Found - Transaction Not Found
```json
{
  "message": "NOT_FOUND create tong place transaction not found",
  "statusCode": 404
}
```

## Technical Implementation

### Business Transaction Processing

1. **Contractor Validation and State Management**
   ```typescript
   // Validate contractor business status
   const contractor = await contractorsService.findContractor(
     { contractorUUID: body.contractorUUID },
     queryRunner
   );
   
   if (contractor.allowState === PERMISSION_STATE.REQUESTED) {
     // Update contractor approval state
     const updatedContractor = await contractorsService.changeAllowState(
       body,
       queryRunner
     );
     
     // Update contractor owner permissions
     await permissionsService.upsertContractorPermissionAndPermissionProfile(
       contractorPermissionParams,
       upsertParams,
       queryRunner
     );
   }
   ```

2. **Site Creation Transaction Processing**
   ```typescript
   // Update transaction approval state
   const updateParams = new UpdateCreateTongPlaceTransactionDto({
     allowState: body.allowState,
     allowStateSorting: sortingStateNumber(body.allowState),
     allowedAt: body.allowState === PERMISSION_STATE.ALLOWED ? new Date() : null,
     deniedAt: body.allowState === PERMISSION_STATE.DISALLOWED ? new Date() : null,
     reviewerUUID: reviewerUUID
   });
   
   await createTongPlacesTransactionService.updateCreateTongPlaceTransaction(
     createTongPlaceTransaction,
     updateParams,
     queryRunner
   );
   ```

3. **Site Establishment Process (if approved)**
   ```typescript
   if (body.allowState === PERMISSION_STATE.ALLOWED) {
     // Create construction site
     const createTongPlaceParams = plainToInstance(
       CreateTongPlaceBodyDto,
       createTongPlaceTransaction.createParams
     );
     
     let tongPlace = await tongPlacesService.createTongPlace(
       createTongPlaceParams,
       queryRunner
     );
     
     // Update site with approval details
     tongPlace = await tongPlacesService.updateTongPlace(
       updateTongPlaceParams,
       queryRunner
     );
     
     // Set operational state
     const stateSetTongPlace = await tongPlacesService.updateTongPlaceStateFromFindAPI(
       tongPlace,
       queryRunner
     );
   }
   ```

### Permission Framework Establishment
```typescript
// Create comprehensive permission structure
const permissionSetup = async (tongPlace, contractor, requesterUUID, reviewerUUID) => {
  // Site owner permissions (requester)
  const ownerPermissionParams = new CreateTongPlacePermissionDto({
    state: PERMISSION_STATE.ALLOWED,
    role: USER_TYPE.OWNER,
    userUUID: requesterUUID,
    providerUUID: reviewerUUID,
    tongPlaceUUID: tongPlace.uuid
  });
  
  await permissionsService.tongPlacePermissionAndPermissionProfile(
    ownerPermissionParams,
    new CreateTongPlacePermissionProfileDto({
      ...ownerPermissionParams,
      affiliation: contractor.name,
      contractorUUID: contractor.uuid,
      partnerCompanyUUID: null
    }),
    queryRunner
  );
  
  // Contractor owner co-owner permissions (if different from requester)
  if (contractor.ownerUUID !== requesterUUID) {
    const coOwnerPermissionParams = new CreateTongPlacePermissionDto({
      state: PERMISSION_STATE.ALLOWED,
      role: USER_TYPE.CO_OWNER,
      userUUID: contractor.ownerUUID,
      providerUUID: reviewerUUID,
      tongPlaceUUID: tongPlace.uuid
    });
    
    await permissionsService.tongPlacePermissionAndPermissionProfile(
      coOwnerPermissionParams,
      profileParams,
      queryRunner
    );
  }
};
```

### Business Registration Document Handling
```typescript
// Handle business registration document copying
if (createTongPlaceParams.businessRegisterNumberImg) {
  const copyParams = new CopySingleFileParamsDto({
    sourceBucket: configService.get('S3BUCKET_PRIVATE'),
    destinationBucket: configService.get('S3BUCKET_PRIVATE'),
    resourceUUID: tongPlace.uuid,
    prefix: TONG_PLACE_PREFIX,
    fileUrl: createTongPlaceParams.businessRegisterNumberImg
  });
  
  updateTongPlaceParams.businessRegisterNumberImg = await multerService.copyPrivateFile(
    copyParams
  );
}
```

### Referral Code Integration
```typescript
// Process referral codes for business incentives
let referralCodeEntity = null;

// Check for explicit referral code
if (createTongPlaceParams.referralCode) {
  referralCodeEntity = await referralCodesService.findUsableCodeByCodeValue(
    createTongPlaceParams.referralCode,
    queryRunner
  );
} else {
  // Check for contractor-level referral code
  const contractorReferralCode = await referralCodesRegisterContractorService
    .getRegisteredReferralCodeByOrganizationUUID(
      contractor.uuid,
      queryRunner
    );
    
  if (contractorReferralCode) {
    referralCodeEntity = await referralCodesService.findUsableCodeByCodeUUID(
      contractorReferralCode.referralCodeUUID,
      queryRunner
    );
  }
}

// Register referral code benefits
if (referralCodeEntity) {
  await referralCodesService.registerReferralCodeToAllOrganizations(
    contractorRegistrationParams,
    tongPlaceRegistrationParams,
    false,
    queryRunner
  );
}
```

## Automated Initialization System

### Site Initialization Workflow
```typescript
// Trigger comprehensive site initialization
if (result.tongPlace) {
  // Job title initialization
  const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
    result.tongPlace,
    InitializationTypeEnum.JobTitle
  );
  
  await initializationQueue.add(
    tongPlaceInitJobOptions.jobName,
    tongPlaceInitJobOptions.jobData,
    tongPlaceInitJobOptions.jobOptions
  );
}
```

### Construction Timeline Management
```typescript
// Setup construction phase scheduling
const constructionStateManagement = async (tongPlace) => {
  // Remove any existing state jobs
  const stateTypes = [
    TongPlaceStateEnum.NOT_STARTED,
    TongPlaceStateEnum.IN_OPERATION,
    TongPlaceStateEnum.STOPPED,
    TongPlaceStateEnum.COMPLETED
  ];
  
  await Promise.all(
    stateTypes.map(state => 
      tongPlaceStateQueue.remove(generateTongPlaceStateJobId(tongPlace, state))
    )
  );
  
  // Schedule construction phase transitions
  if (tongPlace.state === TongPlaceStateEnum.NOT_STARTED || 
      tongPlace.state === TongPlaceStateEnum.IN_OPERATION) {
    
    const jobData = {
      tongPlace: tongPlace,
      jobName: genTongPlaceStateJobName(tongPlace)
    };
    
    const jobOptions = generateTongPlaceStateJobOptions(
      generateTongPlaceStateJobId(tongPlace, tongPlace.state),
      tongPlace.state,
      new Date(tongPlace.constructionStartDate),
      new Date(tongPlace.constructionEndDate),
      new Date()
    );
    
    await tongPlaceStateQueue.add(jobData.jobName, jobData, jobOptions);
  }
};
```

### Business Association Management
```typescript
// Associate contractor with construction site
const addContractorToTongPlaceParams = new AddContractorToTongPlaceDto();
addContractorToTongPlaceParams.tongPlace = tongPlace;
addContractorToTongPlaceParams.contractor = contractor;

await tongPlacesService.addContractorToTongPlace(
  addContractorToTongPlaceParams,
  queryRunner
);
```

## Business Process Integration

### Regulatory Compliance Processing
```typescript
// Comprehensive compliance validation
const validateBusinessCompliance = (contractor, siteParams) => {
  const compliance = {
    businessRegistration: !!contractor.businessRegisterNumber,
    businessDocumentation: !!contractor.businessRegisterNumberImg,
    constructionLicense: validateConstructionLicense(contractor),
    sitePermits: validateSitePermits(siteParams),
    safetyCompliance: validateSafetyRequirements(siteParams),
    financialValidation: validateFinancialStanding(contractor)
  };
  
  return Object.values(compliance).every(check => check === true);
};
```

### Business Transaction State Management
```typescript
// State sorting for business priority
const sortingStateNumber = (allowState) => {
  const stateValues = {
    [PERMISSION_STATE.REQUESTED]: 1,    // Pending review
    [PERMISSION_STATE.ALLOWED]: 2,      // Approved and active
    [PERMISSION_STATE.DISALLOWED]: 3    // Denied
  };
  
  return stateValues[allowState] || 0;
};
```

### Multi-Entity Business Setup
```typescript
// Comprehensive business entity setup
const establishBusinessOperations = async (tongPlace, contractor, permissions) => {
  return executeQueryWithTransaction(dataSource, async (queryRunner) => {
    // 1. Update contractor business status
    await updateContractorBusinessStatus(contractor, queryRunner);
    
    // 2. Create site operational structure
    await createSiteOperationalStructure(tongPlace, queryRunner);
    
    // 3. Establish permission hierarchy
    await establishPermissionHierarchy(permissions, queryRunner);
    
    // 4. Initialize business workflows
    await initializeBusinessWorkflows(tongPlace, queryRunner);
    
    // 5. Setup compliance monitoring
    await setupComplianceMonitoring(tongPlace, contractor, queryRunner);
    
    return { tongPlace, contractor, status: 'OPERATIONAL' };
  });
};
```

## Integration Requirements

### Prerequisites
1. **Back-Office Admin Access**: Administrative authority for site creation approval
2. **Valid Transaction**: Pending site creation transaction requiring approval
3. **Contractor Validation**: Valid contractor entity with appropriate business status
4. **Business Documentation**: Complete business registration and compliance documentation
5. **Operational Systems**: Initialization queue and operational workflow systems

### Related APIs
- **Transaction Monitoring**: `GET /v1/create-tong-places-transactions/back-office/search`
- **Contractor Search**: `GET /v1/create-tong-places-transactions/contractor/search`
- **User Transactions**: `GET /v1/create-tong-places-transactions/user/search`
- **Access Token Management**: `GET /v1/create-tong-places-transactions/back-office/access-tokens/cognito`

### External Dependencies
- **MySQL Database**: Business transaction and entity management
- **File Storage (S3)**: Business registration document handling
- **Queue System (BullMQ)**: Automated initialization and workflow management
- **Permission System**: Comprehensive permission and profile management
- **Referral System**: Business incentive and referral code processing
- **Compliance Systems**: Regulatory validation and monitoring

## Code Examples

### Site Creation Approval
```typescript
const approveSiteCreation = async (transactionId, contractorId) => {
  const approvalData = {
    tongPlaceTransactionUUID: transactionId,
    contractorUUID: contractorId,
    allowState: "ALLOWED"
  };
  
  const response = await fetch(
    '/v1/create-tong-places-transactions/back-office/tong-places/allow-states',
    {
      method: 'PATCH',
      headers: {
        'Authorization': 'Bearer back-office-admin-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(approvalData)
    }
  );
  
  if (response.ok) {
    const result = await response.json();
    
    console.log("SITE CREATION APPROVED", {
      contractor: result.contractor.name,
      contractorStatus: result.contractor.allowState,
      site: result.tongPlace?.name,
      siteUUID: result.tongPlace?.uuid,
      constructionPeriod: {
        start: result.tongPlace?.constructionStartDate,
        end: result.tongPlace?.constructionEndDate
      }
    });
    
    // Trigger business setup notifications
    await notifyBusinessSetupComplete(result);
    
    return result;
  } else {
    const error = await response.json();
    console.error("SITE APPROVAL FAILED:", error.message);
    throw error;
  }
};
```

### Site Creation Denial
```typescript
const denySiteCreation = async (transactionId, contractorId, reason) => {
  const denialData = {
    tongPlaceTransactionUUID: transactionId,
    contractorUUID: contractorId,
    allowState: "DISALLOWED"
  };
  
  try {
    const response = await fetch(
      '/v1/create-tong-places-transactions/back-office/tong-places/allow-states',
      {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer back-office-admin-token',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(denialData)
      }
    );
    
    const result = await response.json();
    
    if (response.ok) {
      console.log("SITE CREATION DENIED", {
        contractor: result.contractor.name,
        contractorStatus: result.contractor.allowState,
        deniedAt: result.contractor.deniedAt,
        reason: reason
      });
      
      // Send denial notification
      await sendDenialNotification(result.contractor, reason);
      
      return result;
    }
  } catch (error) {
    console.error("Site denial processing failed:", error);
    throw error;
  }
};
```

### Batch Business Processing
```typescript
const processPendingBusinessRequests = async () => {
  // Fetch pending transactions
  const pendingTransactions = await fetch(
    '/v1/create-tong-places-transactions/back-office/search?allowState=REQUESTED',
    {
      headers: { 'Authorization': 'Bearer admin-token' }
    }
  );
  
  const { createTongPlaceTransactions } = await pendingTransactions.json();
  
  const processedResults = [];
  
  for (const transaction of createTongPlaceTransactions) {
    try {
      // Validate business requirements
      const validationResult = await validateBusinessRequirements(transaction);
      
      if (validationResult.isValid) {
        // Approve transaction
        const result = await approveSiteCreation(
          transaction.uuid,
          transaction.contractorUUID
        );
        
        processedResults.push({
          transaction: transaction.uuid,
          status: 'APPROVED',
          result: result
        });
        
        console.log(`APPROVED: ${transaction.uuid}`);
      } else {
        // Deny transaction with reason
        const result = await denySiteCreation(
          transaction.uuid,
          transaction.contractorUUID,
          validationResult.reason
        );
        
        processedResults.push({
          transaction: transaction.uuid,
          status: 'DENIED',
          reason: validationResult.reason
        });
        
        console.log(`DENIED: ${transaction.uuid} - ${validationResult.reason}`);
      }
      
      // Brief delay between processing
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error(`ERROR processing ${transaction.uuid}:`, error);
      processedResults.push({
        transaction: transaction.uuid,
        status: 'ERROR',
        error: error.message
      });
    }
  }
  
  console.log("BATCH PROCESSING COMPLETE", {
    total: createTongPlaceTransactions.length,
    approved: processedResults.filter(r => r.status === 'APPROVED').length,
    denied: processedResults.filter(r => r.status === 'DENIED').length,
    errors: processedResults.filter(r => r.status === 'ERROR').length
  });
  
  return processedResults;
};

const validateBusinessRequirements = async (transaction) => {
  // Implement comprehensive business validation
  const checks = {
    businessRegistration: !!transaction.businessRegisterNumber,
    validConstructionType: !!transaction.constructionType,
    completeDocumentation: !!transaction.businessRegisterNumberImg,
    validTimeline: validateConstructionTimeline(transaction),
    financialValidation: await validateFinancialStanding(transaction.contractorUUID)
  };
  
  const failedChecks = Object.entries(checks)
    .filter(([check, passed]) => !passed)
    .map(([check]) => check);
  
  return {
    isValid: failedChecks.length === 0,
    reason: failedChecks.length > 0 ? `Failed validation: ${failedChecks.join(', ')}` : null
  };
};
```

## Security Considerations

### Access Control
- **Administrative Authentication**: Back-office administrator JWT tokens required
- **Business Authority**: Administrative authority for business transaction processing
- **Site Creation Permissions**: Authority to approve construction site establishment
- **System Administration**: Access to operational initialization and workflow systems

### Business Data Protection
- **Transaction Integrity**: Atomic business transaction processing with rollback protection
- **Document Security**: Secure handling of business registration and compliance documents
- **Permission Validation**: Comprehensive permission and authority validation
- **Audit Trail**: Complete audit trail of business approval and site creation activities

### Regulatory Compliance
- **Business Licensing**: Validation of contractor business licenses and registrations
- **Construction Permits**: Verification of construction permits and regulatory compliance
- **Safety Standards**: Compliance with construction industry safety requirements
- **Financial Validation**: Business financial standing and capability verification

This API provides essential site creation and business approval capabilities, enabling construction industry business operations through comprehensive transaction processing, regulatory compliance validation, and automated operational initialization required for construction business management systems.