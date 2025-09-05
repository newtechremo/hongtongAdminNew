# Update Escape Status

## 1. Endpoint Overview

**Purpose:** Updates the escape confirmation status for an individual worker during an active emergency evacuation, allowing workers to confirm their safe evacuation or for supervisors to update evacuation status. This API is critical for real-time evacuation tracking and emergency accountability procedures.

**Business Context:** This endpoint enables workers to self-report their escape status via mobile devices during emergency evacuations, or allows supervisors to update worker status during coordination efforts. It provides real-time accountability and helps ensure no workers are left behind during evacuations.

**Life-Safety Impact:** Essential for maintaining accurate evacuation accountability and ensuring all workers are safely accounted for. Enables emergency responders to identify who still needs assistance and helps prevent casualties by ensuring comprehensive evacuation tracking.

## 2. HTTP Method & URL

```
PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token

**Authorization:**
- **Self-Update Authorization:** Workers can update their own escape status
- **No Role Restrictions:** Any authenticated user can update their own escape status during emergencies
- **Emergency Override:** Life-safety situations bypass normal role restrictions

**Permission Levels:**
- **Self-Update:** All authenticated workers can confirm their own escape status
- **Supervisor Update:** Managers can update status for workers they supervise
- **Emergency Personnel:** Emergency coordinators can update any worker status

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `emergencySirenId` | string (ObjectId) | ✅ | MongoDB ObjectId of the active emergency siren |

### Request Body

```typescript
{
  "isEscape": boolean
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `isEscape` | boolean | ✅ | Escape status update:<br/>• `true`: Confirm safe escape/evacuation<br/>• `false`: Update to not-escaped status (rare, for corrections) |

### Escape Status Logic

```typescript
// Escape status update scenarios
{
  "isEscape": true   // Worker has safely evacuated - sets escapedAtLocal/UTC
  "isEscape": false  // Reset escape status - removes escapedAtLocal/UTC (rare)
}
```

## 5. Request/Response Examples

### Request Example - Confirm Safe Escape

```http
PATCH /v1/emergency-sirens/sirens/60f1b2c3d4e5f6789abc0123/escape-targets/escape-state
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "isEscape": true
}
```

### Request Example - Reset Escape Status

```http
PATCH /v1/emergency-sirens/sirens/60f1b2c3d4e5f6789abc0123/escape-targets/escape-state
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "isEscape": false
}
```

### Success Response (201 Created)

```json
{
  "emergencySirenDocument": {
    "_id": "60f1b2c3d4e5f6789abc0123",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "987fcdeb-51a2-43d7-8c9f-123456789abc",
    "tongPlaceName": "스마트시티 건설현장",
    "accidentStateName": "Activating",
    "accidentState": 1,
    "initiatedAtLocal": "2024-01-15T14:30:00.000Z",
    "initiatedAtUTC": "2024-01-15T05:30:00.000Z",
    "escapeTargetCount": {
      "totalTargets": 45,
      "escapedCount": 38,
      "notEscapedCount": 7
    },
    "createdAt": "2024-01-15T14:30:00.000Z",
    "updatedAt": "2024-01-15T14:45:00.000Z"
  },
  "escapeTargetUser": {
    "_id": "60f1b2c3d4e5f6789abc0456",
    "emergencySiren": "60f1b2c3d4e5f6789abc0123",
    "tongPlaceUUID": "987fcdeb-51a2-43d7-8c9f-123456789abc",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "userUUID": "user-uuid-worker-001",
    "userName": "김작업",
    "phone": "010-1111-2222",
    "jobTitle": "철근공 (현장팀장)",
    "affiliatedCompany": "대한건설(주)",
    "role": "COMMON_MEMBER",
    "permissionProfileUUID": "permission-uuid-worker-001",
    "permissionProfileType": "ContractorPermissionProfile",
    "locationHistory": [
      {
        "latitude": 37.5665,
        "longitude": 126.9780,
        "recordedAt": "2024-01-15T14:35:00.000Z"
      },
      {
        "latitude": 37.5670,
        "longitude": 126.9785,
        "recordedAt": "2024-01-15T14:45:00.000Z"
      }
    ],
    "attendanceAtLocal": "2024-01-15T08:00:00.000Z",
    "attendanceAtUTC": "2024-01-14T23:00:00.000Z",
    "isEscape": true,
    "escapedAtLocal": "2024-01-15T14:45:00.000Z",
    "escapedAtUTC": "2024-01-15T05:45:00.000Z",
    "createdAt": "2024-01-15T14:30:00.000Z",
    "updatedAt": "2024-01-15T14:45:00.000Z"
  },
  "emergencySirenSetting": {
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "987fcdeb-51a2-43d7-8c9f-123456789abc",
    "emergencyShelter": "정문 주차장",
    "emergencyShelterCoordinates": {
      "latitude": 37.5665,
      "longitude": 126.9780
    },
    "possibleInitiateStartedAt": "2024-01-15T00:00:00.000Z",
    "possibleInitiateEndedAt": "2024-01-15T23:59:59.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 0
  }
}
```

### Error Responses

#### 400 Bad Request - User Not in Escape Target List
```json
{
  "message": "Bad Request Exception. not exist in escape target user list"
}
```

#### 400 Bad Request - Invalid Emergency Siren
```json
{
  "message": "Emergency siren not found or not active"
}
```

#### 404 Not Found - Emergency Siren Not Found
```json
{
  "message": "Emergency siren not found"
}
```

#### 401 Unauthorized - Invalid User Token
```json
{
  "message": "Unauthorized. Invalid or expired token"
}
```

## 6. Business Logic

### Escape Status Update Process

1. **User Authentication:**
   - Validates JWT token and extracts user UUID
   - Confirms user is authenticated and token is valid
   - No specific role requirements for self-updates during emergencies

2. **Emergency Validation:**
   - Confirms emergency siren exists and is active
   - Validates emergency siren ID format and accessibility
   - Ensures emergency is currently in "Activating" state

3. **Escape Target Validation:**
   - Verifies user is registered as an escape target for this emergency
   - Confirms user has legitimate authority to update the escape status
   - Ensures escape target record exists and is valid

4. **Status Update Processing:**
   - Updates `isEscape` field based on request body
   - Sets or removes `escapedAtLocal` and `escapedAtUTC` timestamps
   - Updates escape target document modification timestamp

5. **Aggregated Statistics Update:**
   - Recalculates total escape target counts for the emergency
   - Updates escaped vs not-escaped worker statistics
   - Provides real-time evacuation progress information

6. **Real-time Notification Broadcasting:**
   - Sends WebSocket updates to emergency coordination systems
   - Broadcasts escape status change to connected management interfaces
   - Updates real-time dashboards and monitoring systems

### Escape Status State Management

```typescript
// Status update logic
if (isEscape === true) {
  escapeTargetUser.isEscape = true;
  escapeTargetUser.escapedAtLocal = new Date(); // Local timezone
  escapeTargetUser.escapedAtUTC = new Date();   // UTC timezone
} else {
  escapeTargetUser.isEscape = false;
  escapeTargetUser.escapedAtLocal = undefined;  // Remove timestamp
  escapeTargetUser.escapedAtUTC = undefined;    // Remove timestamp
}
```

### Emergency Status Aggregation

```typescript
interface EscapeTargetCount {
  totalTargets: number;        // Total workers requiring evacuation
  escapedCount: number;        // Workers who confirmed safe escape
  notEscapedCount: number;     // Workers still unaccounted for
}
```

## 7. Error Handling

### Validation Errors

| Error Code | Condition | Resolution |
|------------|-----------|------------|
| 400 | User not in escape target list | User must be registered as escape target for this emergency |
| 400 | Invalid emergency siren ID | Verify emergencySirenId is valid MongoDB ObjectId |
| 400 | Emergency not active | Cannot update escape status for terminated emergencies |
| 401 | Invalid or expired token | User must re-authenticate |
| 404 | Emergency siren not found | Verify emergency exists and is accessible |

### Business Logic Errors

- **Emergency Terminated:** Cannot update escape status for completed emergencies
- **Duplicate Updates:** System handles multiple status updates gracefully
- **Timestamp Conflicts:** Latest update timestamp takes precedence
- **Invalid Boolean Values:** Request body validation ensures proper boolean handling

### System Failures

- **MongoDB Transaction Errors:** Complete rollback of status update
- **WebSocket Broadcasting Failures:** Logged but don't prevent status update
- **Aggregation Calculation Errors:** Status update proceeds, statistics recalculated
- **Network Interruptions:** Retry mechanisms for mobile device updates

## 8. Database Operations

### MongoDB Operations
- **Update:** EscapeTargetSchema document status and timestamp updates
- **Query:** Emergency siren validation and statistics aggregation
- **Update:** Emergency siren document with updated escape target counts
- **Transaction:** Ensures atomicity across all related document updates

### Update Patterns

```typescript
// Primary escape target update
db.escapetargets.updateOne(
  {
    emergencySiren: ObjectId("60f1b2c3d4e5f6789abc0123"),
    userUUID: "user-uuid-worker-001"
  },
  {
    $set: {
      isEscape: true,
      escapedAtLocal: new Date(),
      escapedAtUTC: new Date(),
      updatedAt: new Date()
    }
  }
);

// Aggregation pipeline for escape statistics
db.escapetargets.aggregate([
  {
    $match: { emergencySiren: ObjectId("60f1b2c3d4e5f6789abc0123") }
  },
  {
    $group: {
      _id: null,
      totalTargets: { $sum: 1 },
      escapedCount: { $sum: { $cond: ["$isEscape", 1, 0] } },
      notEscapedCount: { $sum: { $cond: ["$isEscape", 0, 1] } }
    }
  }
]);
```

### Entity Relationships

```
EscapeTargetDocument (Updated)
├── isEscape: boolean (updated)
├── escapedAtLocal: Date (set/removed)
├── escapedAtUTC: Date (set/removed)
├── updatedAt: Date (current timestamp)
└── emergencySiren -> EmergencySirenDocument (statistics updated)
```

## 9. Integration Points

### Internal API Dependencies

- **EmergencySirenTargetUsersService:** Core escape target status management
- **EmergencySirensService:** Emergency validation and statistics aggregation
- **TongPlacesApproveAttendancesGateway:** Real-time status broadcasting
- **JWTUserGuard:** User authentication and authorization

### External Dependencies

- **MongoDB Transaction System:** Ensures data consistency across updates
- **WebSocket Infrastructure:** Real-time notification delivery
- **Mobile App Integration:** Status updates from field devices

### Real-time Broadcasting

```typescript
// WebSocket broadcast payload
interface EscapeStatusUpdatePayload {
  emergencySirenDocument: EmergencySirenDocument;
  escapeTargetUser: EscapeTargetDocument;
  emergencySirenSetting: EmergencySirenSettings;
}
```

This endpoint triggers:
- **TongPlacesApproveAttendancesGateway.broadCastIsEscapeUpdatedSingleEscapeTargetInfo()**: Real-time updates to emergency coordination systems
- **Dashboard Updates:** Management console evacuation progress displays
- **Mobile App Synchronization:** Status updates to all connected emergency apps

## 10. Performance Considerations

### Optimization Strategies

1. **Transaction Efficiency:**
   - Single MongoDB transaction for all related updates
   - Optimized aggregation pipeline for escape statistics
   - Minimal document updates to reduce write load

2. **Real-time Performance:**
   - Asynchronous WebSocket broadcasting to prevent blocking
   - Efficient aggregation queries for statistics calculation
   - Indexed queries on emergencySiren and userUUID fields

3. **Mobile Device Optimization:**
   - Minimal response payload for mobile network efficiency
   - Retry mechanisms for unreliable mobile connections
   - Offline queue support for delayed status updates

### Scalability Factors

- **Update Processing Time:** <200ms for individual status updates
- **Statistics Calculation:** <500ms for aggregation of 100+ workers
- **Concurrent Updates:** Supports simultaneous status updates from multiple workers
- **WebSocket Broadcasting:** Real-time delivery to 100+ connected clients

## 11. Security & Compliance

### Authorization Controls

1. **User Authentication:**
   - JWT token validation for all requests
   - User identity verification against escape target list
   - Emergency situation bypasses normal role restrictions

2. **Self-Update Authorization:**
   - Users can only update their own escape status
   - No cross-user status modification without proper authorization
   - Emergency coordinators may have broader update permissions

3. **Data Integrity:**
   - Timestamp validation for status update sequences
   - Audit trail preservation for all status changes
   - Transaction rollback on data consistency errors

### Privacy Protection

1. **User Data Access:**
   - Status updates limited to authenticated user's own record
   - No exposure of other workers' personal information
   - Minimal data exposure in response payloads

2. **Location Data Handling:**
   - GPS coordinate updates handled separately from escape status
   - Location privacy maintained during status updates
   - Secure transmission of all location-related data

### Compliance Requirements

1. **Emergency Response Standards:**
   - Real-time status tracking for regulatory compliance
   - Audit trail creation for post-incident analysis
   - Workplace safety accountability documentation

2. **Data Protection Compliance:**
   - GDPR-compliant personal data processing during emergencies
   - Korean Personal Information Protection Act compliance
   - Emergency situation data handling standards

3. **Workplace Safety Regulations:**
   - Korean Occupational Safety and Health Act compliance
   - Emergency evacuation accountability requirements
   - Worker safety tracking and documentation standards

## Additional Notes

**Real-time Usage Patterns:**
- High frequency updates during active emergency evacuations
- Mobile app integration for field worker status reporting
- Management dashboard real-time evacuation progress monitoring
- Emergency coordinator oversight and status verification

**Emergency Response Integration:**
- Critical component of comprehensive emergency response system
- Supports incident command decision-making with real-time data
- Enables efficient allocation of emergency response resources
- Facilitates coordination with external emergency responders

**Mobile Device Considerations:**
- Optimized for mobile network conditions and battery efficiency
- Offline capability with queued status updates when connection restored
- Simple one-tap escape confirmation interface for emergency use
- Background location tracking integration for comprehensive safety

**System Reliability:**
- Redundant status update mechanisms to ensure reliability
- Graceful handling of network interruptions during emergencies
- Automatic retry logic for failed status update attempts
- Data consistency maintenance across distributed emergency systems