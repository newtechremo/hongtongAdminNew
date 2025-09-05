# PATCH /v1/create-tong-places-transaction/back-office/tong-places/allow-states

## Overview

**Business Context**: Critical enterprise construction site creation approval workflow API for back-office administrative oversight. This endpoint manages the complete approval process for construction site creation requests within multi-organizational hierarchies, providing comprehensive regulatory compliance and administrative control for construction industry operations.

**Technical Implementation**: Complex multi-database transaction management system that orchestrates construction site approval workflows, contractor permission management, referral code processing, and construction site initialization with comprehensive rollback protection and state consistency management.

## Endpoint Details

- **URL**: `/v1/create-tong-places-transaction/back-office/tong-places/allow-states`
- **Method**: `PATCH`
- **Authentication**: JWT Back-office Admin Guard (`JWTBackOfficeAdminGuard`)
- **Authorization**: Back-office administrative privileges required
- **Content-Type**: `application/json`

## Security Framework

### Authentication Requirements
- **Guard**: `JWTBackOfficeAdminGuard`
- **Role**: Back-office administrator with construction site approval authority
- **Token**: Valid JWT token with back-office admin permissions
- **Scope**: Administrative oversight for construction site creation workflows

### Authorization Model
- **Level**: Enterprise back-office administrative access
- **Permissions**: Construction site approval and contractor management authority
- **Hierarchy**: Top-level administrative oversight with reviewer tracking
- **Audit Trail**: Complete reviewer identification and approval timestamp management

## Business Logic

### Construction Site Approval Workflow

This endpoint implements the critical **initial contractor and construction site approval process** for new construction organizations entering the platform ecosystem:

1. **Contractor State Management**
   - Updates contractor approval state from `REQUESTED` to `ALLOWED`/`DISALLOWED`
   - Creates/updates contractor owner permissions with administrative approval
   - Establishes contractor organizational hierarchy and ownership structure

2. **Construction Site Creation Process**
   - Creates new construction site (`TongPlace`) upon approval
   - Processes construction site parameters from transaction request
   - Handles business registration document management with S3 file operations
   - Sets construction site approval state and administrative metadata

3. **Permission Profile Management**
   - Creates construction site owner permissions for requester
   - Establishes contractor owner co-owner permissions (if different from requester)
   - Associates construction site with contractor organizational structure
   - Sets up role-based access control hierarchy

4. **Referral Code Integration**
   - Processes referral codes from creation request
   - Associates referral codes with both contractor and construction site
   - Manages business partnership relationships through referral system
   - Handles referral code validation and registration

5. **Construction Site Initialization**
   - Queues construction site initialization job for template data processing
   - Sets up construction period state management with automated scheduling
   - Initializes job title templates and organizational structure
   - Configures construction timeline management and state transitions

### Approval State Management

The system manages approval states through the `PERMISSION_STATE` enum:

```typescript
enum PERMISSION_STATE {
  REQUESTED = 'REQUESTED',  // Initial state - pending approval
  ALLOWED = 'ALLOWED',      // Approved - construction site created
  DISALLOWED = 'DISALLOWED' // Denied - no construction site creation
}
```

**State Transition Logic**:
- `REQUESTED` → `ALLOWED`: Creates construction site, permissions, and initialization
- `REQUESTED` → `DISALLOWED`: Denies request without construction site creation
- **No reverse transitions**: `DISALLOWED` cannot be changed to `ALLOWED`

## Request Specification

### Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Body

```typescript
interface ChangeTongPlaceTransactionAllowStateBodyDto {
  contractorUUID?: string;              // Optional: Contractor UUID for approval
  tongPlaceTransactionUUID: string;     // Required: Transaction UUID to process
  allowState: PERMISSION_STATE;         // Required: Approval decision
}
```

### Request Body Schema

```json
{
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",  // Optional
  "tongPlaceTransactionUUID": "123e4567-e89b-12d3-a456-426614174001",  // Required
  "allowState": "ALLOWED"  // Required: "REQUESTED" | "ALLOWED" | "DISALLOWED"
}
```

### Validation Rules

- **tongPlaceTransactionUUID**: Required UUID v4 format
- **contractorUUID**: Optional UUID v4 format - used for contractor-specific approvals
- **allowState**: Required enum value from `PERMISSION_STATE`
- **Business Rule**: Either `contractorUUID` or `tongPlaceTransactionUUID` must be provided
- **State Transition**: Only `REQUESTED` state can be changed to `ALLOWED` or `DISALLOWED`

## Response Specification

### Success Response (200 OK)

```typescript
interface TongPlaceContractorChangeAllowStateSuccessResponse {
  contractor: ContractorDefaultSuccessResponse;  // Updated contractor information
  tongPlace: TongPlaceDefaultSuccessResponse;    // Created construction site (if approved)
}
```

### Success Response Example

```json
{
  "contractor": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "ABC Construction Company",
    "allowState": "ALLOWED",
    "ownerUUID": "123e4567-e89b-12d3-a456-426614174002",
    "businessRegisterNumber": "123-45-67890",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-01-15T14:30:00.000Z"
  },
  "tongPlace": {
    "uuid": "123e4567-e89b-12d3-a456-426614174003",
    "name": "Downtown Construction Site",
    "allowState": "ALLOWED",
    "state": "NOT_STARTED",
    "address": "123 Construction Ave, Seoul, Korea",
    "constructionStartDate": "2024-02-01T00:00:00.000Z",
    "constructionEndDate": "2024-08-31T23:59:59.000Z",
    "ownerUUID": "123e4567-e89b-12d3-a456-426614174002",
    "createTongPlaceTransactionUUID": "123e4567-e89b-12d3-a456-426614174001",
    "businessRegisterNumberImg": "https://s3.amazonaws.com/bucket/tongplace/123e4567.../business-register.jpg",
    "createdAt": "2024-01-15T14:30:00.000Z",
    "updatedAt": "2024-01-15T14:30:00.000Z"
  }
}
```

### Denial Response Example

```json
{
  "contractor": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "ABC Construction Company",
    "allowState": "REQUESTED",  // Contractor state remains unchanged for denials
    "ownerUUID": "123e4567-e89b-12d3-a456-426614174002",
    "businessRegisterNumber": "123-45-67890",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-01-15T09:00:00.000Z"
  },
  "tongPlace": null  // No construction site created for denials
}
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request. must be body has contractorUUID or tongPlaceTransactionUUID parameter",
  "error": "Bad Request"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error. Owner permission not exist",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable due to system maintenance",
  "error": "Service Unavailable"
}
```

## Data Flow Architecture

### Multi-Step Transaction Process

1. **Contractor Validation & Update**
   ```
   Request → Contractor Lookup → Permission Validation → State Update
   ```

2. **Transaction State Management**
   ```
   Transaction Lookup → State Update → Reviewer Assignment → Timestamp Recording
   ```

3. **Construction Site Creation (Approval Only)**
   ```
   Parameter Processing → Site Creation → File Management → State Configuration
   ```

4. **Permission Profile Creation**
   ```
   Owner Permission → Co-Owner Permission → Reviewer Permission → Profile Association
   ```

5. **Referral Code Processing**
   ```
   Code Validation → Organization Registration → Business Partnership Setup
   ```

6. **Background Job Scheduling**
   ```
   Initialization Queue → Template Processing → State Management Queue → Timeline Setup
   ```

## Performance Considerations

### Transaction Management
- **Long-Running Transactions**: Complex multi-step approval process with extended timeout handling
- **Rollback Protection**: Comprehensive error handling with transaction isolation
- **Queue Integration**: Background job processing for heavy initialization operations
- **Parallel Processing**: Simultaneous permission creation and file operations

### Database Operations
- **Multi-Database Coordination**: MySQL primary operations with MongoDB document handling
- **Connection Pooling**: Optimized connection management for transaction processing
- **Query Optimization**: Efficient contractor and transaction lookups with indexing
- **State Consistency**: ACID compliance for approval state management

### File Management
- **S3 Operations**: Business registration document copying and access management
- **Private File Handling**: Secure file operations with bucket management
- **File Validation**: Document format and size validation for regulatory compliance

## Business Impact

### Organizational Hierarchy Management
- **Multi-Organizational Coordination**: Handles complex contractor-construction site relationships
- **Permission Hierarchy**: Establishes role-based access control across organizational boundaries
- **Administrative Oversight**: Provides back-office control over construction site approval workflows

### Regulatory Compliance
- **Approval Documentation**: Complete audit trail for regulatory compliance
- **Business Registration**: Handles official business documentation requirements
- **Construction Timeline Management**: Automated scheduling for construction period compliance

### Platform Integration
- **Referral Partnership**: Integrates business partnership management through referral codes
- **Template Processing**: Initializes construction sites with industry-standard templates
- **State Management**: Automated construction period state transitions

## Usage Examples

### Approve Construction Site Creation

```bash
curl -X PATCH "https://api.example.com/v1/create-tong-places-transaction/back-office/tong-places/allow-states" \
  -H "Authorization: Bearer <back_office_admin_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceTransactionUUID": "123e4567-e89b-12d3-a456-426614174001",
    "allowState": "ALLOWED"
  }'
```

### Deny Construction Site Creation

```bash
curl -X PATCH "https://api.example.com/v1/create-tong-places-transaction/back-office/tong-places/allow-states" \
  -H "Authorization: Bearer <back_office_admin_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceTransactionUUID": "123e4567-e89b-12d3-a456-426614174001",
    "allowState": "DISALLOWED"
  }'
```

## Integration Notes

### Background Job Processing
Upon successful approval, the system automatically schedules:
- **Construction Site Initialization**: Template data processing and job title setup
- **Construction Period Management**: Automated state transitions based on construction timeline
- **Queue Management**: Removal and recreation of construction period jobs

### File Management Integration
- **Business Registration Documents**: Automatic copying from transaction storage to construction site storage
- **S3 Bucket Management**: Private file operations with proper access control
- **Document Validation**: Regulatory compliance for business registration documentation

### Permission System Integration
- **Role Hierarchy**: Owner → Co-Owner → Manager permission structure
- **Multi-Organization Permissions**: Contractor and construction site permission coordination
- **Administrative Oversight**: Back-office reviewer tracking and approval authority

---

**Related Endpoints:**
- `GET /v1/create-tong-places-transaction/back-office/search` - Search construction site creation requests
- `PATCH /v1/create-tong-places-transaction/contractor/tong-places/allow-states` - Contractor-level approval
- `GET /v1/create-tong-places-transaction/back-office/access-tokens/cognito` - Access token management