# POST /v1/tong-places/create-tong-place-transaction - Construction Site Creation Transaction

## Overview

Creates a construction site creation transaction for approval workflow. This endpoint differs from direct site creation by establishing a request/approval process where the construction site creation parameters are stored as a transaction record that requires approval before the actual site is created.

**Key Features:**
- Transaction-based approval workflow for site creation
- Dual contractor handling (initial vs existing contractor scenarios)
- File upload support with transaction-linked storage
- Permission validation and automatic role assignment
- Background job integration for contractor initialization
- Comprehensive audit trail for approval process

**Business Context:**
- Part of Korean construction industry approval workflow
- Enables controlled construction site creation process
- Supports enterprise approval chains and compliance
- Provides transaction history for regulatory requirements
- Integrates with permission management for multi-party collaboration

## Technical Specification

**Endpoint:** `POST /v1/tong-places/create-tong-place-transaction`  
**Content Type:** `multipart/form-data`  
**Authentication:** Bearer Token (JWTUserGuard)  
**Authorization:** Authenticated users only  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

### Request Body (Multipart Form Data)

Uses the same parameters as direct TongPlace creation (`CreateTongPlaceBodyDto`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `industryClassification` | string | Yes | Industry type: `INDUSTRY` or `CONSTRUCTION` |
| `name` | string | Yes | Construction site name (1-50 chars) |
| `placeImg` | file | No | Site image file (stored for transaction) |
| `businessRegisterNumberImg` | file | No | Business registration certificate |
| `placeClassification` | string | Yes | `INITIAL_CONTRACTOR`, `EXISTING_CONTRACTOR`, or `NONE` |
| `contractorName` | string | No* | Contractor company name (*required for contractor sites) |
| `affiliatedCompany` | string | No | Independent site affiliation name |
| `contractorBusinessRegisterNumber` | string | No* | Business registration number (*required for initial) |
| `businessRegisterNumber` | string | No | Site business registration number |
| `contractorDunsNumber` | string | No | Contractor D-U-N-S number |
| `dunsNumber` | string | No | Site D-U-N-S number |
| `constructionStartDate` | string | Yes | Construction start date (ISO 8601) |
| `constructionEndDate` | string | Yes | Construction end date (ISO 8601) |
| `address` | string | Yes | Site address |
| `addressDetail` | string | No | Detailed address |
| `longitude` | number | No | GPS longitude |
| `latitude` | number | No | GPS latitude |
| `tongPlaceNumber` | string | Yes | Site phone number |
| `locale` | string | Yes | Phone locale (e.g., 'ko-KR') |
| `constructionType` | string | Yes | `ARCHITECTURE`, `CIVIL_ENGINEERING`, `PLANT`, `ETC` |
| `constructionAmount` | number | Yes | Construction budget (millions KRW) |
| `timeZoneLocale` | string | No | Timezone (default: 'Asia/Seoul') |
| `workersCompensationClaimNumber` | string | No | Workers' compensation claim number |
| `referralCode` | string | No | Sales manager referral code |

### Business Logic Differences from Direct Creation

1. **Transaction Storage**: Creation parameters stored as JSON in transaction record
2. **File Handling**: Files uploaded with transaction UUID prefix instead of site UUID
3. **State Management**: Transaction created with `REQUESTED` state awaiting approval
4. **Contractor Relations**: Automatic permission creation/updates for requester

## Response Schema

### Success Response (201 Created)
```json
{
  "existOrCreatedContractor": {
    "uuid": "contractor-uuid",
    "name": "Construction Company Ltd.",
    "businessRegisterNumber": "1234567890",
    "allowState": "REQUESTED",
    "initializationState": "CREATED",
    "phoneNumber": "02-1234-5678",
    "locale": "ko-KR",
    "address": "Seoul Business District",
    "dunsNumber": "123456789",
    "ownerUUID": "user-uuid",
    "version": 1,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "createTongPlacesTransaction": {
    "uuid": "transaction-uuid",
    "allowState": "REQUESTED",
    "allowedAt": null,
    "deniedAt": null,
    "createParams": "{\"name\":\"Seoul Construction Site\",\"industryClassification\":\"CONSTRUCTION\",...}",
    "contractorUUID": "contractor-uuid",
    "requesterUUID": "user-uuid",
    "reviewerUUID": null,
    "version": 1,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Error Responses

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": "Validation failed: contractorName is required for INITIAL_CONTRACTOR classification",
  "error": "Bad Request"
}
```

**409 Conflict** (Duplicate business registration)
```json
{
  "statusCode": 409,
  "message": "Contractor with this business registration number already exists",
  "error": "Conflict"
}
```

**413 Payload Too Large**
```json
{
  "statusCode": 413,
  "message": "File size exceeds maximum allowed limit",
  "error": "Payload Too Large"
}
```

## Business Logic Flow

### 1. Input Validation & Processing
- Parameter validation using `createTongPlaceParamCheck()`
- Date normalization with timezone handling (start-of-day/end-of-day)
- File validation and security checks

### 2. Contractor Processing (Transaction Context)

**Initial Contractor Scenario:**
- Create new contractor entity with `CREATED` initialization state
- Upload business registration image to private S3 (if provided)
- Create contractor permission with `REQUESTED` state and `OWNER` role
- Generate permission profile for contractor access

**Existing Contractor Scenario:**
- Lookup existing contractor by business registration number
- Validate requester's existing permissions on contractor
- Permission handling:
  - **No Permission**: Create `CO_OWNER` permission with `REQUESTED` state
  - **Lower Role**: Upgrade to `CO_OWNER` with `REQUESTED` state
  - **Owner/Co-Owner**: No permission changes needed

### 3. Transaction Record Creation
- Store creation parameters as JSON string in `createParams` field
- Link to contractor and requester UUIDs
- Set initial state to `REQUESTED` (awaiting approval)
- Handle file uploads with transaction-specific prefixes

### 4. File Management
- **Place Image**: Uploaded to public S3 with transaction prefix
- **Business Registration**: Uploaded to private S3 with transaction prefix
- Files linked to transaction record for later processing during approval

### 5. Background Processing
- Queue contractor initialization job (for new contractors)
- Initialize job title and team setup processes
- State management setup for approval workflow

## Database Operations

### Transaction Components
1. **Contractor Operations**: Create or validate existing contractor
2. **Permission Operations**: Handle contractor permissions for requester
3. **Transaction Entity**: Create transaction record with parameters
4. **File Operations**: Upload and link files to transaction
5. **Queue Operations**: Initialize background jobs

### Key Relationships
```
CreateTongPlacesTransaction
├── contractorUUID → Contractor (created or existing)
├── requesterUUID → User (authenticated user)
└── createParams → JSON (serialized creation parameters)

ContractorPermission (created/updated)
├── contractorUUID → Contractor
├── userUUID → User (requester)
└── state: REQUESTED, role: OWNER/CO_OWNER
```

## Security Considerations

### Authentication & Authorization
- JWT token validation with health status check
- User context extraction for permission assignment
- Contractor ownership and permission validation

### Data Protection
- Business registration files stored in private S3
- Sensitive creation parameters encrypted in transaction storage
- File upload validation and size limits enforced

### Permission Management
- Automatic role assignment based on contractor relationship
- Permission state tracking for approval workflow
- Audit trail maintained through transaction records

## Performance Considerations

### Transaction Management
- Single database transaction spans multiple entity operations
- Rollback capability for failed operations
- Optimistic locking for concurrent access protection

### File Upload Optimization
- Streaming uploads to S3 for large files
- Transaction-based file organization
- Cleanup procedures for failed transactions

### Background Processing
- Queue-based contractor initialization
- Delayed processing for non-critical operations
- Job retry mechanisms for reliability

## Approval Workflow Integration

### Transaction States
- **REQUESTED**: Initial state, awaiting approval
- **ALLOWED**: Approved, ready for site creation execution
- **DISALLOWED**: Rejected, transaction archived

### Approval Process
1. Transaction created with `REQUESTED` state
2. Admin/manager reviews transaction parameters
3. Approval triggers actual TongPlace creation using stored parameters
4. Transaction updated with approval timestamp and reviewer

### File Migration
- During approval, files migrated from transaction prefix to site prefix
- Business registration files maintain private access
- Site images become public upon approval

## Usage Examples

### Example 1: Initial Contractor Site Transaction
```bash
curl -X POST "https://api.tongpeople.com/v1/tong-places/create-tong-place-transaction" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: multipart/form-data" \
  -F "industryClassification=CONSTRUCTION" \
  -F "name=Seoul Tower Construction" \
  -F "placeClassification=INITIAL_CONTRACTOR" \
  -F "contractorName=Seoul Construction Co." \
  -F "contractorBusinessRegisterNumber=1234567890" \
  -F "constructionStartDate=2024-02-01T00:00:00.000Z" \
  -F "constructionEndDate=2024-12-31T23:59:59.999Z" \
  -F "address=Seoul, Gangnam District" \
  -F "tongPlaceNumber=02-1234-5678" \
  -F "locale=ko-KR" \
  -F "constructionType=ARCHITECTURE" \
  -F "constructionAmount=8000" \
  -F "placeImg=@site_image.jpg" \
  -F "businessRegisterNumberImg=@business_cert.pdf"
```

### Example 2: Existing Contractor Site Transaction
```bash
curl -X POST "https://api.tongpeople.com/v1/tong-places/create-tong-place-transaction" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: multipart/form-data" \
  -F "industryClassification=CONSTRUCTION" \
  -F "name=Extension Project Phase 2" \
  -F "placeClassification=EXISTING_CONTRACTOR" \
  -F "contractorName=Seoul Construction Co." \
  -F "contractorBusinessRegisterNumber=1234567890" \
  -F "constructionStartDate=2024-03-01T00:00:00.000Z" \
  -F "constructionEndDate=2024-10-31T23:59:59.999Z" \
  -F "address=Busan Industrial Area" \
  -F "tongPlaceNumber=051-9876-5432" \
  -F "locale=ko-KR" \
  -F "constructionType=CIVIL_ENGINEERING" \
  -F "constructionAmount=5000"
```

## Integration Notes

### Related APIs
- `POST /v1/tong-places/` - Direct site creation (bypasses transaction)
- `PATCH /v1/tong-places/back-office/admins/tong-places/allow-states` - Transaction approval
- `GET /v1/create-tong-places-transaction/` - Transaction management
- `GET /v1/contractors/existing-contractor` - Contractor validation

### Workflow Dependencies
- **Approval APIs**: Back-office admin endpoints for transaction review
- **Permission System**: Contractor and site permission management
- **File Management**: S3 integration for document storage
- **Background Jobs**: Contractor initialization and setup processes

### Enterprise Integration
- **Audit System**: Transaction records provide approval audit trail
- **Compliance**: Supports regulatory approval requirements
- **Multi-tenant**: Handles multiple contractor organizations
- **Role Management**: Integrates with hierarchical permission system

This endpoint is essential for enterprise-grade construction site management where approval workflows and audit trails are required for regulatory compliance and organizational governance.