# PATCH /v1/tong-places/back-office/admins/tong-places/allow-states - Admin TongPlace Approval Management

## Overview

Administrative endpoint for back-office admins to approve or reject TongPlace creation requests and associated contractor permissions. This endpoint is central to the construction site approval workflow, handling both initial contractor sites and independent sites with comprehensive permission management.

**Key Features:**
- Dual entity approval (contractor and TongPlace) or TongPlace-only approval
- Permission state management with ALLOWED/DISALLOWED/REQUESTED states
- Owner permission synchronization and validation
- Automatic TongPlace state management and queue job scheduling
- Transaction-based consistency across multiple entity updates
- Integration with background job system for site lifecycle management

**Business Context:**
- Essential for Korean construction industry compliance and approval workflows
- Enables administrative oversight of construction site creation
- Supports regulatory approval requirements for construction permits
- Integrates with contractor verification and site authorization processes
- Provides audit trail for administrative decisions and approvals

## Technical Specification

**Endpoint:** `PATCH /v1/tong-places/back-office/admins/tong-places/allow-states`  
**Method:** `PATCH`  
**Authentication:** Bearer Token (JWTBackOfficeAdminGuard)  
**Authorization:** Back-office admin users only  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `tongPlaceUUID` | string | Yes | UUID of the TongPlace to approve/reject |
| `contractorUUID` | string | No | UUID of contractor (required for contractor-associated sites) |
| `allowState` | string | Yes | New approval state: `ALLOWED`, `DISALLOWED`, or `REQUESTED` |

### Approval State Options

| State | Description | Effect |
|-------|-------------|--------|
| `ALLOWED` | Approved for operation | Enables full site functionality and worker access |
| `DISALLOWED` | Rejected/blocked | Blocks site access and operations |
| `REQUESTED` | Pending review | Maintains pending status awaiting further review |

### Approval Scenarios

| Scenario | contractorUUID | tongPlaceUUID | Description |
|----------|----------------|---------------|-------------|
| **Initial Contractor Site** | Required | Required | New contractor + new site approval |
| **Existing Contractor Site** | Required | Required | Approved contractor + new site |
| **Independent Site** | Optional | Required | Site without contractor association |

## Response Schema

### Success Response - Contractor + TongPlace Approval (200 OK)
```json
{
  "contractor": {
    "uuid": "contractor-uuid",
    "name": "Seoul Construction Co.",
    "businessRegisterNumber": "1234567890",
    "allowState": "ALLOWED",
    "allowStateSorting": 1,
    "initializationState": "ALL_INITIALIZED",
    "phoneNumber": "02-1234-5678",
    "locale": "ko-KR",
    "address": "Seoul Business District",
    "ownerUUID": "user-uuid",
    "version": 3,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "tongPlace": {
    "uuid": "tongplace-uuid",
    "name": "Seoul Tower Construction Site",
    "state": "NOT_STARTED",
    "allowState": "ALLOWED",
    "allowStateSorting": 1,
    "initializationState": "ALL_INITIALIZED",
    "industryClassification": "CONSTRUCTION",
    "placeClassification": "INITIAL_CONTRACTOR",
    "constructionStartDate": "2024-02-01T00:00:00.000Z",
    "constructionEndDate": "2024-12-31T23:59:59.999Z",
    "address": "Seoul, Gangnam District",
    "tongPlaceNumber": "02-1234-5678",
    "constructionType": "ARCHITECTURE",
    "constructionAmount": 8000,
    "timeZoneLocale": "Asia/Seoul",
    "ownerUUID": "user-uuid",
    "version": 4,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Success Response - TongPlace Only Approval (200 OK)
```json
{
  "tongPlace": {
    "uuid": "tongplace-uuid",
    "name": "Independent Construction Project",
    "state": "NOT_STARTED",
    "allowState": "ALLOWED",
    "allowStateSorting": 1,
    "initializationState": "ALL_INITIALIZED",
    "industryClassification": "CONSTRUCTION",
    "placeClassification": "NONE",
    // ... additional TongPlace fields
  }
}
```

### Error Responses

**400 Bad Request** (Missing Required Parameters)
```json
{
  "statusCode": 400,
  "message": "must be body has contractorUUID or tongPlaceUUID parameter",
  "error": "Bad Request"
}
```

**400 Bad Request** (Invalid Allow State)
```json
{
  "statusCode": 400,
  "message": "allowState must be one of: ALLOWED, REQUESTED, DISALLOWED",
  "error": "Bad Request"
}
```

**401 Unauthorized** (Invalid Admin Token)
```json
{
  "statusCode": 401,
  "message": "Access denied - admin privileges required",
  "error": "Unauthorized"
}
```

**404 Not Found** (TongPlace Not Found)
```json
{
  "statusCode": 404,
  "message": "TongPlace not found",
  "error": "Not Found"
}
```

**500 Internal Server Error** (Missing Owner Permission)
```json
{
  "statusCode": 500,
  "message": "Internal Server Error. Owner permission not exist",
  "error": "Internal Server Error"
}
```

## Business Logic Flow

### 1. Input Validation & Parameter Check
- Validate request body contains required UUIDs
- Ensure at least tongPlaceUUID is provided
- Validate allowState is a valid permission state enum

### 2. Entity Resolution & Permission Validation
- Retrieve TongPlace and Contractor entities (if applicable)
- Validate owner permissions exist for both entities
- Check admin authorization for approval operations

### 3. Approval Processing (Transaction-Based)

**Scenario A: Contractor + TongPlace Approval**
- Update both contractor and TongPlace allow states
- Synchronize owner permissions for both entities
- Update permission profiles and access controls
- Calculate and update TongPlace operational state

**Scenario B: Contractor-Only Approval**
- Update contractor allow state
- Synchronize contractor owner permissions
- Update contractor permission profiles

**Scenario C: TongPlace-Only Approval**
- Update TongPlace allow state
- Synchronize TongPlace owner permissions
- Update site permission profiles
- Calculate operational state

### 4. State Management & Job Scheduling
- Update TongPlace operational state based on construction timeline
- Remove existing state management jobs from queue
- Schedule new state transition jobs for approved sites
- Handle job scheduling for NOT_STARTED and IN_OPERATION states

### 5. Response Assembly
- Return updated entity information
- Include current state calculations
- Provide approval timestamps and metadata

## Permission System Integration

### Owner Permission Synchronization
- Find existing owner permissions for entities
- Update permission states to match approval decision
- Maintain role hierarchy (OWNER permissions prioritized)
- Create permission profiles for approved entities

### Permission Profile Updates
- Update TongPlace permission profiles with contractor association
- Create or update contractor permission profiles
- Maintain permission inheritance and access control
- Apply permission state changes across related entities

## Background Job Management

### State Management Jobs
- **Job Removal**: Clear existing TongPlace state jobs to prevent conflicts
- **Job Scheduling**: Create new state transition jobs for approved sites
- **Job Types**: NOT_STARTED → IN_OPERATION → COMPLETED transitions
- **Scheduling Logic**: Based on construction start/end dates and current time

### Job Options and Timing
```typescript
// Job scheduling based on TongPlace state and dates
if (tongPlace.state === 'NOT_STARTED') {
  // Schedule job for construction start date
  scheduleDate = constructionStartDate;
}
if (tongPlace.state === 'IN_OPERATION') {
  // Schedule job for construction end date
  scheduleDate = constructionEndDate;
}
```

## Database Operations

### Transaction Scope
- All operations wrapped in database transaction
- Ensures consistency across multiple entity updates
- Rollback capability for failed operations
- Maintains referential integrity

### Entity Updates
1. **Contractor Entity**: allowState, timestamps
2. **TongPlace Entity**: allowState, state, timestamps
3. **ContractorPermission**: state synchronization
4. **TongPlacePermission**: state and contractor association
5. **PermissionProfiles**: access control updates

## Security Considerations

### Administrative Access Control
- Restricted to JWTBackOfficeAdminGuard authentication
- Admin-only endpoint with elevated privileges
- Audit logging for all approval decisions
- Role-based access control for approval authority

### Data Integrity
- Transaction-based operations ensure consistency
- Owner permission validation prevents unauthorized changes
- Entity existence validation before approval processing
- State transition validation for business rule compliance

## Usage Examples

### Example 1: Approve Initial Contractor Site
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/back-office/admins/tong-places/allow-states" \
  -H "Authorization: Bearer <admin_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "contractorUUID": "contractor-uuid-123",
    "tongPlaceUUID": "tongplace-uuid-456",
    "allowState": "ALLOWED"
  }'
```

### Example 2: Reject Independent Site
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/back-office/admins/tong-places/allow-states" \
  -H "Authorization: Bearer <admin_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "tongplace-uuid-789",
    "allowState": "DISALLOWED"
  }'
```

### Example 3: Return to Pending Status
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/back-office/admins/tong-places/allow-states" \
  -H "Authorization: Bearer <admin_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "contractorUUID": "contractor-uuid-123",
    "tongPlaceUUID": "tongplace-uuid-456",
    "allowState": "REQUESTED"
  }'
```

### Example 4: Admin Dashboard Integration
```javascript
async function processSiteApproval(approvalData) {
  try {
    const response = await fetch('/v1/tong-places/back-office/admins/tong-places/allow-states', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(approvalData)
    });
    
    if (!response.ok) {
      throw new Error(`Approval failed: ${response.status} ${response.statusText}`);
    }
    
    const result = await response.json();
    
    if (result.contractor && result.tongPlace) {
      console.log(`Approved contractor "${result.contractor.name}" and site "${result.tongPlace.name}"`);
    } else if (result.tongPlace) {
      console.log(`Approved site "${result.tongPlace.name}"`);
    }
    
    return result;
  } catch (error) {
    console.error('Site approval failed:', error);
    throw error;
  }
}

// Usage examples
processSiteApproval({
  contractorUUID: 'contractor-123',
  tongPlaceUUID: 'site-456',
  allowState: 'ALLOWED'
});
```

## Integration Notes

### Related APIs
- `GET /v1/tong-places/back-office/search/list` - Admin site search and listing
- `POST /v1/tong-places/create-tong-place-transaction` - Create approval requests
- `GET /v1/create-tong-places-transaction/` - View pending approvals
- `PATCH /v1/tong-places/back-office/admins/tong-places/operation-states` - Operation state management

### Workflow Integration
1. **Request Creation**: Users create TongPlace transactions
2. **Admin Review**: Admins review pending requests
3. **Approval Processing**: This endpoint processes approval decisions
4. **State Management**: Background jobs manage site lifecycle
5. **Operational Readiness**: Approved sites become fully operational

### Audit and Compliance
- All approval decisions logged with timestamps and admin information
- State change history maintained for regulatory compliance
- Permission changes tracked for security audit
- Background job scheduling logged for operational monitoring

This endpoint is critical for maintaining quality control and regulatory compliance in the construction site approval process, ensuring that only verified and authorized sites become operational within the platform.