# PATCH /v1/create-tong-places-transaction/contractor/tong-places/allow-states

## Overview

**Business Context**: Critical contractor-level construction site creation approval workflow API for existing contractor organizations. This endpoint manages construction site creation requests within established contractor organizations, enabling multi-level approval hierarchies with contractor owner oversight and collaborative construction site management for complex construction industry operations.

**Technical Implementation**: Advanced multi-database transaction system that orchestrates contractor-internal construction site approval workflows, multi-role permission management, referral code integration, and construction site initialization with comprehensive state management and organizational hierarchy coordination.

## Endpoint Details

- **URL**: `/v1/create-tong-places-transaction/contractor/tong-places/allow-states`
- **Method**: `PATCH`
- **Authentication**: JWT User Guard (`JWTUserGuard`) with Health Status Check
- **Authorization**: Role-based access control with contractor hierarchy validation
- **Content-Type**: `application/json`

## Security Framework

### Authentication Requirements
- **Primary Guard**: `HealthStatusCheckGuard` - System health validation
- **Authentication Guard**: `JWTUserGuard` - Valid user authentication
- **Authorization Guard**: `RoleGuard` - Contractor hierarchy role validation
- **Token**: Valid JWT token with contractor permissions

### Role-Based Authorization
```typescript
@Roles([
  RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],  // Allowed contractor roles
      hierarchyStrength: 0,                     // Direct contractor access
    },
  }),
])
```

### Authorization Model
- **Level**: Contractor organizational hierarchy access
- **Permissions**: `OWNER`, `CO_OWNER`, or `MANAGER` roles within target contractor
- **Hierarchy**: Direct contractor membership with appropriate role authority
- **Validation**: Contractor UUID must match user's contractor permissions

## Business Logic

### Contractor-Level Construction Site Approval Workflow

This endpoint implements **existing contractor construction site approval** for established contractor organizations requesting new construction site creation:

1. **Contractor Permission Management**
   - Validates requester's contractor permissions and role hierarchy
   - Updates construction site requester's contractor permissions to `CO_OWNER` (if not contractor owner)
   - Maintains contractor organizational structure and role consistency

2. **Construction Site Creation Process**
   - Creates new construction site upon approval using stored transaction parameters
   - Processes construction site configuration with contractor organizational context
   - Handles business registration document management with S3 operations
   - Sets construction site approval state with reviewer tracking

3. **Multi-Role Permission Creation**
   - **Requester**: Gets `OWNER` role for the created construction site
   - **Contractor Owner**: Gets `CO_OWNER` role (if different from requester)
   - **Reviewer/Approver**: Gets `CO_OWNER` role (if different from owner/requester)
   - Associates all permissions with contractor organizational affiliation

4. **Referral Code Integration**
   - Processes referral codes from creation request or contractor registration
   - Associates referral codes with both contractor and construction site
   - Manages business partnership relationships through existing contractor referral system
   - Handles automatic referral code inheritance from contractor organization

5. **Construction Site Initialization**
   - Queues construction site initialization job for template data processing
   - Sets up construction period state management with automated scheduling
   - Initializes job title templates and organizational structure
   - Configures construction timeline management and state transitions

### Approval State Management

The system manages approval states through the `PERMISSION_STATE` enum:

```typescript
enum PERMISSION_STATE {
  REQUESTED = 'REQUESTED',  // Initial state - pending contractor approval
  ALLOWED = 'ALLOWED',      // Approved - construction site created
  DISALLOWED = 'DISALLOWED' // Denied - no construction site creation
}
```

**Contractor-Level State Transition Logic**:
- `REQUESTED` → `ALLOWED`: Creates construction site with multi-role permissions
- `REQUESTED` → `DISALLOWED`: Denies request without construction site creation
- **Role-Based Approval**: Only contractor owners/co-owners/managers can approve

### Multi-Role Permission Strategy

**Permission Assignment Logic**:
1. **Construction Site Requester**: Always gets `OWNER` role
2. **Contractor Owner** (if different): Gets `CO_OWNER` role
3. **Approval Reviewer** (if different from above): Gets `CO_OWNER` role
4. **Organizational Affiliation**: All permissions linked to contractor organization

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
- **contractorUUID**: Optional UUID v4 format for contractor-specific approvals
- **allowState**: Required enum value from `PERMISSION_STATE`
- **Business Rule**: Either `contractorUUID` or `tongPlaceTransactionUUID` must be provided
- **Authorization Rule**: User must have `OWNER`, `CO_OWNER`, or `MANAGER` role in target contractor

## Response Specification

### Success Response (200 OK)

```typescript
interface Promise<{
  contractor: Contractor;       // Contractor organization information
  tongPlace: TongPlace;        // Created construction site information
}> 
```

### Success Response Example

```json
{
  "contractor": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "XYZ Construction Company",
    "allowState": "ALLOWED",
    "ownerUUID": "123e4567-e89b-12d3-a456-426614174002",
    "businessRegisterNumber": "987-65-43210",
    "logoImg": "https://s3.amazonaws.com/bucket/contractor/logo.jpg",
    "createdAt": "2024-01-10T08:00:00.000Z",
    "updatedAt": "2024-01-15T16:45:00.000Z"
  },
  "tongPlace": {
    "uuid": "123e4567-e89b-12d3-a456-426614174003",
    "name": "Riverside Construction Project",
    "allowState": "ALLOWED",
    "state": "NOT_STARTED",
    "address": "456 River Road, Busan, Korea",
    "constructionStartDate": "2024-03-01T00:00:00.000Z",
    "constructionEndDate": "2024-09-30T23:59:59.000Z",
    "ownerUUID": "123e4567-e89b-12d3-a456-426614174004",  // Construction site requester
    "createTongPlaceTransactionUUID": "123e4567-e89b-12d3-a456-426614174001",
    "businessRegisterNumberImg": "https://s3.amazonaws.com/bucket/tongplace/business-register.jpg",
    "createdAt": "2024-01-15T16:45:00.000Z",
    "updatedAt": "2024-01-15T16:45:00.000Z"
  }
}
```

### Denial Response Example

```json
{
  "contractor": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "XYZ Construction Company",
    "allowState": "ALLOWED",  // Contractor state unchanged
    "ownerUUID": "123e4567-e89b-12d3-a456-426614174002",
    "businessRegisterNumber": "987-65-43210",
    "createdAt": "2024-01-10T08:00:00.000Z",
    "updatedAt": "2024-01-10T08:00:00.000Z"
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

### 400 Bad Request - Missing Contractor UUID
```json
{
  "statusCode": 400,
  "message": "Bad Request. contractorUUID is required.",
  "error": "Bad Request"
}
```

### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Forbidden. Insufficient contractor role permissions",
  "error": "Forbidden"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error during construction site creation",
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

### Contractor-Centric Transaction Process

1. **Authorization Validation**
   ```
   Request → Role Guard → Contractor Hierarchy Check → Permission Validation
   ```

2. **Contractor Permission Management**
   ```
   Contractor Lookup → Requester Permission Update → Role Hierarchy Maintenance
   ```

3. **Transaction State Update**
   ```
   Transaction Lookup → State Update → Reviewer Assignment → Timestamp Recording
   ```

4. **Construction Site Creation (Approval Only)**
   ```
   Parameter Processing → Site Creation → Contractor Association → State Configuration
   ```

5. **Multi-Role Permission Creation**
   ```
   Requester Owner Permission → Contractor Owner Co-Owner → Reviewer Co-Owner → Profile Association
   ```

6. **Referral Code Processing**
   ```
   Code Validation/Inheritance → Organization Registration → Business Partnership Setup
   ```

7. **Background Job Scheduling**
   ```
   Initialization Queue → Template Processing → State Management Queue → Timeline Setup
   ```

## Performance Considerations

### Transaction Management
- **Role-Based Security**: Multiple authorization layers with contractor hierarchy validation
- **Multi-Role Processing**: Parallel permission creation for multiple organizational roles
- **State Consistency**: ACID compliance across contractor and construction site states
- **Queue Integration**: Background job processing for construction site initialization

### Database Operations
- **Contractor Relationship Management**: Complex multi-role relationship processing
- **Permission Hierarchy**: Efficient role-based permission creation and validation
- **Transaction Isolation**: Comprehensive rollback protection for multi-step operations
- **Concurrent Access**: Optimized handling of simultaneous contractor-level approvals

### File Management
- **Secure File Operations**: S3 document management with contractor-level access control
- **Business Registration Handling**: Regulatory document processing and storage
- **Private File Management**: Contractor-specific file access and security

## Business Impact

### Contractor Organizational Management
- **Internal Approval Workflow**: Enables contractor organizations to manage their own construction site approvals
- **Role Hierarchy Management**: Maintains organizational structure with appropriate role assignments
- **Collaborative Construction Management**: Supports multi-role involvement in construction site oversight

### Decentralized Approval Authority
- **Contractor Autonomy**: Allows established contractors to approve their own construction site creation
- **Hierarchical Oversight**: Maintains contractor owner/manager approval authority
- **Organizational Efficiency**: Reduces bottlenecks by enabling contractor-level decision making

### Platform Scalability
- **Distributed Approval**: Scales approval processes across multiple contractor organizations
- **Role-Based Access**: Efficient permission management for complex organizational structures
- **Automated Initialization**: Streamlined construction site setup with template processing

## Usage Examples

### Approve Construction Site Creation (Contractor Owner)

```bash
curl -X PATCH "https://api.example.com/v1/create-tong-places-transaction/contractor/tong-places/allow-states" \
  -H "Authorization: Bearer <contractor_owner_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceTransactionUUID": "123e4567-e89b-12d3-a456-426614174001",
    "allowState": "ALLOWED"
  }'
```

### Deny Construction Site Creation (Contractor Manager)

```bash
curl -X PATCH "https://api.example.com/v1/create-tong-places-transaction/contractor/tong-places/allow-states" \
  -H "Authorization: Bearer <contractor_manager_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceTransactionUUID": "123e4567-e89b-12d3-a456-426614174001",
    "allowState": "DISALLOWED"
  }'
```

## Integration Notes

### Role-Based Permission Creation
The system creates multiple permission roles upon approval:

1. **Construction Site Requester** → `OWNER` role
2. **Contractor Organization Owner** (if different) → `CO_OWNER` role
3. **Approval Reviewer** (if different from above) → `CO_OWNER` role

### Contractor Permission Management
- **Automatic Role Assignment**: Non-owner requesters automatically get `CO_OWNER` contractor permissions
- **Hierarchical Consistency**: Maintains contractor organizational structure
- **Permission Profile Integration**: Links permissions with contractor affiliation and organizational context

### Background Job Processing
Upon successful approval, the system automatically schedules:
- **Construction Site Initialization**: Template data processing and job title setup
- **Construction Period Management**: Automated state transitions based on construction timeline
- **Queue Management**: Proper cleanup and recreation of construction period jobs

### Referral Code Inheritance
- **Contractor-Level Codes**: Automatically inherits referral codes registered to contractor organization
- **Request-Level Codes**: Processes specific referral codes from construction site creation request
- **Business Partnership**: Maintains referral relationships across organizational boundaries

---

**Related Endpoints:**
- `GET /v1/create-tong-places-transaction/contractor/search` - Search contractor construction site creation requests
- `PATCH /v1/create-tong-places-transaction/back-office/tong-places/allow-states` - Back-office administrative approval
- `GET /v1/create-tong-places-transaction/contractor/find-count` - Count pending contractor requests