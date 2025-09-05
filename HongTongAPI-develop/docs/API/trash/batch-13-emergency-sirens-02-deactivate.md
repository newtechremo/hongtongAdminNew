# Emergency Sirens API - Deactivate Emergency Siren

## API Overview
**Endpoint:** `PATCH /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`  
**Purpose:** Deactivates an active emergency siren, terminating the emergency state and notifying all escape target users  
**Scope:** Critical life-safety emergency response termination system  

## Business Context
This API provides the mechanism to officially terminate an emergency situation at a construction site. It requires authorized personnel (contractor owners, co-owners, or managers) to deactivate the emergency siren, ensuring proper chain of command for safety-critical decisions. The system supports both standard and forced termination modes.

## Authentication & Authorization

### Authentication Method
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <token>`

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication validation
- `RoleGuard` - Role-based authorization enforcement

### Authorization Requirements
- **Entity:** Contractor
- **Roles:** OWNER, CO_OWNER, MANAGER
- **Hierarchy Strength:** 0 (highest authority)
- **Permission Context:** Must be a contractor administrator with management authority

## Request Specification

### HTTP Method & URL
```http
PATCH /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | Construction company identifier |
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |
| `emergencySirenId` | string (MongoDB ObjectId) | Yes | Emergency siren document identifier |

### Request Body Schema
```json
{
  "isForce": boolean
}
```

#### Request Body Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `isForce` | boolean | Yes | Whether to force termination even if users haven't escaped |

#### Force Termination Logic
- **`false`**: Standard termination - validates all users have marked themselves as escaped
- **`true`**: Forced termination - terminates regardless of escape status (emergency override)

### Request Headers
```http
Content-Type: application/json
Authorization: Bearer <jwt-token>
```

## Response Specification

### Success Response (201 Created)
```json
{
  "emergencySiren": {
    "_id": "ObjectId",
    "contractorUUID": "string",
    "tongPlaceUUID": "string",
    "tongPlaceName": "string",
    "accidentState": 2,
    "accidentStateName": "Terminated",
    "accidentLocationDescription": "string",
    "initiatorUUID": "string",
    "initiatorName": "string",
    "initiatorPhone": "string",
    "initiatorJobTitle": "string",
    "initiatorAffiliatedCompany": "string",
    "initiatorPermissionProfileUUID": "string",
    "initiatorPermissionProfileType": "ContractorPermissionProfile",
    "situationTerminatorUUID": "string",
    "situationTerminatorName": "string",
    "situationTerminatorPhone": "string",
    "situationTerminatorJobTitle": "string",
    "situationTerminatorAffiliatedCompany": "string",
    "situationTerminatorPermissionProfileUUID": "string",
    "situationTerminatorPermissionProfileType": "ContractorPermissionProfile",
    "initiatedAtLocal": "2024-01-01T09:00:00.000Z",
    "initiatedAtUTC": "2024-01-01T00:00:00.000Z",
    "terminatedAtLocal": "2024-01-01T09:30:00.000Z",
    "terminatedAtUTC": "2024-01-01T00:30:00.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:30:00.000Z"
  },
  "escapeTargetCount": number
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST invalid contractor user. not exist contractorPermissionProfile",
  "error": "Bad Request"
}
```

**Common 400 Scenarios:**
- Invalid emergencySirenId (not found or already terminated)
- User lacks contractor permission profile
- Emergency siren not in "Activating" state
- Non-forced termination with users still not escaped

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

**403 Scenarios:**
- User lacks required management roles (OWNER, CO_OWNER, MANAGER)
- Attempting to terminate emergency from different contractor
- Insufficient hierarchy strength for termination authority

## Business Logic & Validation

### Core Business Rules
1. **Authorization Validation**
   - User must have valid contractor permission profile
   - Must be OWNER, CO_OWNER, or MANAGER role
   - Must belong to the contractor organization owning the emergency

2. **Emergency State Validation**
   - Emergency siren must be in "Activating" state
   - Cannot terminate already terminated or expired emergencies
   - Emergency must exist and be accessible

3. **Escape Status Verification**
   - **Standard Mode (`isForce: false`)**: All escape targets must be marked as escaped
   - **Force Mode (`isForce: true`)**: Bypasses escape status check for override situations

4. **Termination Recording**
   - Records terminator's identity and credentials
   - Captures termination timestamp in both local and UTC timezone
   - Updates accident state to "Terminated" (state: 2)

### Real-time Notification System

#### FCM (Firebase Cloud Messaging)
- **Termination Notification**: Sent to all original escape target users
- **Priority Level**: High priority for immediate delivery
- **Multi-platform**: Android, iOS, and Web push notifications
- **Payload**: Contains termination confirmation and safety status

#### WebSocket Broadcasting
- **Real-time Updates**: Broadcasts termination to connected clients
- **Channel Scope**: Construction site-specific notifications
- **Attendance Integration**: Updates attendance approval systems

### Data Processing Flow
1. **Authorization Phase**
   - Validate user's contractor permission profile
   - Verify management role authority
   - Confirm termination rights for specific emergency

2. **Validation Phase**
   - Retrieve and validate emergency siren state
   - Check escape status if non-forced termination
   - Verify emergency belongs to requesting contractor

3. **Termination Phase**
   - Update emergency siren document with termination data
   - Record terminator information and timestamp
   - Change accident state to "Terminated"

4. **Notification Phase**
   - Retrieve all escape target users from original emergency
   - Send FCM termination notifications
   - Broadcast WebSocket updates to connected clients

## Technical Implementation Details

### Database Operations
- **Primary Storage**: MongoDB (Emergency Siren Document Updates)
- **Reference Data**: MySQL (User Profiles, Permission Validation)
- **Transaction Scope**: Cross-database with session management

### Permission Profile Integration
- **Contractor Validation**: Cross-references contractor permission profiles
- **Role Verification**: Validates management-level authority
- **Identity Recording**: Captures terminator's complete profile information

### Escape Target Management
- **User Retrieval**: Queries all escape target users from original emergency
- **Status Validation**: Checks escape completion status for non-forced terminations
- **Notification Targeting**: Uses escape target list for termination notifications

### Security Measures
- **Hierarchical Authorization**: Role-based access with hierarchy strength validation
- **Cross-Reference Validation**: Ensures terminator belongs to emergency's contractor
- **Audit Trail**: Complete termination record with user identification

## Integration Points

### External Services
- **Firebase Cloud Messaging**: Termination notifications to mobile and web clients
- **WebSocket Gateway**: Real-time emergency status updates

### Internal Systems
- **Permission System**: Validates contractor management roles
- **Emergency Target Service**: Manages escape target user lists
- **Attendance System**: Integration for workforce status updates

## Error Handling & Recovery

### Validation Failures
- **Invalid Permissions**: Clear error messages for authorization failures
- **Emergency State Issues**: Specific errors for already-terminated emergencies
- **Escape Status Conflicts**: Detailed information about incomplete evacuations

### Notification Resilience
- **FCM Failures**: Emergency termination succeeds even if notifications fail
- **WebSocket Issues**: Core termination functionality independent of broadcasting
- **Partial Delivery**: System continues operation with partial notification success

## Monitoring & Analytics

### Key Metrics Tracked
- Emergency duration (activation to termination time)
- Termination authority patterns (role distribution)
- Force termination frequency and reasons
- Notification delivery success rates

### Audit Requirements
- **Complete Termination Log**: User identification, timestamp, and method
- **Authorization Trail**: Permission validation and role verification
- **Notification Status**: FCM delivery success and failure tracking
- **Business Impact**: Emergency response time analysis

## Safety Considerations

### Emergency Protocol Compliance
- **Chain of Command**: Only management-level personnel can terminate
- **Forced Override**: Available for genuine emergencies requiring immediate termination
- **Documentation**: Complete audit trail for safety compliance reviews

### Risk Mitigation
- **Dual Authorization**: Role validation plus permission profile verification
- **Override Protection**: Force termination requires explicit boolean confirmation
- **Notification Redundancy**: Multiple channels for termination confirmation

## Related APIs
- **Create Emergency Siren**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Get Escape Target Users**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`
- **Update Escape State**: `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state`

## Usage Examples

### Standard Emergency Termination
```bash
curl -X PATCH \
  'https://api.hongtong.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/sirens/507f1f77bcf86cd799439011' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "isForce": false
  }'
```

### Forced Emergency Termination (Override)
```bash
curl -X PATCH \
  'https://api.hongtong.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc/sirens/507f1f77bcf86cd799439011' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "isForce": true
  }'
```

## Implementation Notes

### Force Termination Scenarios
- **False Alarms**: When emergency was activated by mistake
- **Resolved Situations**: When danger has passed but some users haven't updated status
- **System Issues**: When escape status tracking is malfunctioning
- **Management Override**: When management determines safe termination despite incomplete status

### Best Practices
- Use standard termination (`isForce: false`) whenever possible
- Reserve forced termination for genuine override situations
- Ensure management personnel understand termination authority
- Maintain clear communication during emergency termination process