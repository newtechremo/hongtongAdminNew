# Emergency Sirens API - Update Escape State

## API Overview
**Endpoint:** `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state`  
**Purpose:** Updates an individual user's escape status during an active emergency, allowing personnel to confirm their safe evacuation  
**Scope:** Personal safety status management within emergency response system  

## Business Context
This API enables individuals to update their personal escape status during an emergency situation. It serves as a critical self-reporting mechanism that allows emergency responders and management to track evacuation progress in real-time. The system supports both confirming escape completion and reverting status if circumstances change.

## Authentication & Authorization

### Authentication Method
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <token>`

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication validation

### Authorization Requirements
- **Self-Service**: Users can only update their own escape status
- **Identity Validation**: System verifies user is in the escape target list
- **Emergency Context**: Only available during active emergency situations

## Request Specification

### HTTP Method & URL
```http
PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `emergencySirenId` | string (MongoDB ObjectId) | Yes | Emergency siren document identifier |

### Request Body Schema
```json
{
  "isEscape": boolean
}
```

#### Request Body Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `isEscape` | boolean | Yes | Escape status: `true` for escaped/safe, `false` for not escaped |

#### Escape State Logic
- **`true`**: Confirms user has successfully evacuated and is safe
- **`false`**: Indicates user has not completed evacuation or needs to revert status

### Request Headers
```http
Content-Type: application/json
Authorization: Bearer <jwt-token>
```

## Response Specification

### Success Response (201 Created)
```json
{
  "emergencySirenDocument": {
    "_id": "ObjectId",
    "contractorUUID": "string",
    "tongPlaceUUID": "string",
    "tongPlaceName": "string",
    "accidentState": 1,
    "accidentStateName": "Activating",
    "initiatorUUID": "string",
    "initiatorName": "string",
    "initiatedAtLocal": "2024-01-01T09:00:00.000Z",
    "initiatedAtUTC": "2024-01-01T00:00:00.000Z",
    "escapeTargetCount": {
      "total": number,
      "escaped": number,
      "notEscaped": number
    },
    "createdAt": "2024-01-01T09:00:00.000Z",
    "updatedAt": "2024-01-01T09:15:00.000Z"
  },
  "escapeTargetUser": {
    "_id": "ObjectId",
    "contractorUUID": "string",
    "partnerCompanyUUID": "string",
    "tongPlaceUUID": "string",
    "emergencySiren": "ObjectId",
    "userUUID": "string",
    "phone": "string",
    "userName": "string",
    "jobTitle": "string",
    "affiliatedCompany": "string",
    "role": "COMMON_MEMBER",
    "permissionProfileUUID": "string",
    "permissionProfileType": "ContractorPermissionProfile",
    "locationHistory": [
      {
        "_id": "ObjectId",
        "latitude": number,
        "longitude": number,
        "accuracy": number,
        "timestamp": "2024-01-01T09:15:00.000Z",
        "createdAt": "2024-01-01T09:15:00.000Z"
      }
    ],
    "attendanceAtLocal": "2024-01-01T08:00:00.000Z",
    "attendanceAtUTC": "2024-01-01T23:00:00.000Z",
    "isEscape": boolean,
    "escapedAtLocal": "2024-01-01T09:15:00.000Z",
    "escapedAtUTC": "2024-01-01T00:15:00.000Z",
    "createdAt": "2024-01-01T09:00:00.000Z",
    "updatedAt": "2024-01-01T09:15:00.000Z"
  },
  "emergencySirenSetting": {
    "uuid": "string",
    "contractorUUID": "string",
    "tongPlaceUUID": "string",
    "emergencyShelter": "string",
    "emergencyShelterCoordinates": {
      "latitude": number,
      "longitude": number
    },
    "possibleInitiateStartedAt": "2024-01-01T00:00:00.000Z",
    "possibleInitiateEndedAt": "2024-01-01T23:59:59.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 0
  }
}
```

### Response Field Descriptions

#### Emergency Siren Document
- **Core Information**: Emergency identification and status
- **Aggregate Counts**: Updated totals for escaped vs. not-escaped users
- **Timestamp Tracking**: Original activation time and latest updates

#### Escape Target User
- **Identity Details**: Complete user information and company affiliation
- **Status Information**: Current escape state and timing
- **Location Context**: GPS tracking data and movement history
- **Escape Timestamps**: When status was confirmed (only present if `isEscape` is `true`)

#### Emergency Siren Settings
- **Configuration Data**: Emergency shelter location and activation rules
- **Operational Parameters**: Time windows and activation modes

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST not exist in escape target user list",
  "error": "Bad Request"
}
```

**Common 400 Scenarios:**
- User not found in escape target list for this emergency
- Invalid emergency siren ID
- Emergency siren not in active state

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Emergency siren not found",
  "error": "Not Found"
}
```

## Business Logic & Validation

### Core Business Rules
1. **Identity Verification**
   - User must be in the original escape target list for the emergency
   - System extracts user identity from JWT token
   - Cross-references with emergency siren's target user collection

2. **Status Update Logic**
   - **Escape Confirmation (`isEscape: true`)**:
     - Sets `escapedAtLocal` and `escapedAtUTC` timestamps
     - Marks user as successfully evacuated
     - Updates emergency aggregate counts
   - **Status Reversion (`isEscape: false`)**:
     - Removes escape timestamps
     - Returns user to "not escaped" status
     - Adjusts emergency aggregate counts

3. **Real-time Updates**
   - Immediately updates emergency siren document with new aggregate counts
   - Triggers WebSocket broadcasts to connected emergency management systems
   - Synchronizes status across all monitoring interfaces

### Aggregate Count Management
- **Total Count**: Total number of escape target users
- **Escaped Count**: Users who have confirmed safe evacuation
- **Not Escaped Count**: Users who haven't confirmed or reverted their status
- **Real-time Calculation**: Counts updated immediately with each status change

## Technical Implementation Details

### Database Operations
- **Primary Updates**: MongoDB escape target document modification
- **Aggregate Updates**: Emergency siren document count synchronization
- **Transaction Safety**: Atomic updates using MongoDB sessions
- **Consistency**: Ensures data integrity across related documents

### Timestamp Management
- **Dual Timezone Support**: Both local construction site time and UTC
- **Escape Confirmation**: Timestamps set only when `isEscape` is `true`
- **Status Reversion**: Timestamps removed when `isEscape` is `false`
- **Audit Trail**: Complete history of status changes maintained

### Real-time Broadcasting
- **WebSocket Integration**: Immediate notifications to connected clients
- **Emergency Dashboards**: Live updates to monitoring interfaces
- **Mobile Applications**: Push status changes to field personnel
- **Management Systems**: Integration with emergency command centers

## WebSocket Events

### Automatic Broadcasting
When escape status is updated, the system automatically broadcasts:

1. **Single User Update**: Notifies about individual status change
2. **Emergency Aggregate Update**: Updates overall evacuation progress
3. **Settings Context**: Provides complete emergency configuration

### Broadcast Channels
- **Emergency Management**: Real-time dashboard updates
- **Site Personnel**: Status visibility for on-site personnel
- **Command Centers**: Integration with emergency response systems

## Usage Scenarios

### Personal Safety Confirmation
- **Self-Reporting**: Individuals confirm their safe evacuation
- **Status Updates**: Real-time visibility for emergency responders
- **Accountability**: Complete tracking of all site personnel

### Emergency Response Coordination
- **Progress Monitoring**: Track overall evacuation completion
- **Resource Allocation**: Identify areas needing assistance
- **Decision Making**: Data-driven emergency management decisions

### Status Corrections
- **False Confirmations**: Allow users to revert incorrect status updates
- **Changing Circumstances**: Handle dynamic emergency situations
- **Data Accuracy**: Maintain reliable evacuation status information

## Integration Points

### Mobile Applications
- **Quick Actions**: Easy-access buttons for status confirmation
- **GPS Integration**: Location data associated with status updates
- **Offline Capability**: Status updates queued when connectivity is limited

### Emergency Management Systems
- **Command Centers**: Real-time evacuation progress dashboards
- **First Responder Tools**: Integration with emergency service platforms
- **Safety Officer Interfaces**: Management oversight and coordination tools

### Construction Site Systems
- **Access Control**: Integration with site entry/exit systems
- **Communication Systems**: Automated messaging based on status
- **Safety Protocols**: Integration with standard safety procedures

## Performance Considerations

### High-Frequency Updates
- **Concurrent Processing**: Handle multiple simultaneous status updates
- **Database Optimization**: Efficient indexing for rapid document updates
- **Caching Strategy**: Minimize database load during peak emergency activity

### Real-time Requirements
- **Low Latency**: Immediate status update processing
- **High Availability**: Fault-tolerant system design for critical operations
- **Scalability**: Support for large construction sites with hundreds of workers

## Security & Privacy

### Data Protection
- **Personal Information**: Secure handling of user identity and location data
- **Emergency Override**: Relaxed privacy constraints during life-safety situations
- **Access Logging**: Complete audit trail of status update activities

### Authorization Controls
- **Self-Service Only**: Users can only update their own status
- **Emergency Context**: Updates only allowed during active emergencies
- **Identity Verification**: Strong correlation between JWT token and escape target list

## Related APIs
- **Get Escape Target Users**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`
- **Update Location**: `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations`
- **Create Emergency Siren**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`

## Usage Examples

### Confirm Safe Evacuation
```bash
curl -X PATCH \
  'https://api.hongtong.com/v1/emergency-sirens/sirens/507f1f77bcf86cd799439011/escape-targets/escape-state' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "isEscape": true
  }'
```

### Revert Escape Status
```bash
curl -X PATCH \
  'https://api.hongtong.com/v1/emergency-sirens/sirens/507f1f77bcf86cd799439011/escape-targets/escape-state' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "isEscape": false
  }'
```

### JavaScript Implementation Example
```javascript
// Confirm user has safely evacuated
async function confirmSafeEvacuation(emergencySirenId) {
  try {
    const response = await fetch(
      `/v1/emergency-sirens/sirens/${emergencySirenId}/escape-targets/escape-state`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ isEscape: true })
      }
    );

    if (response.ok) {
      const result = await response.json();
      console.log('Safety status confirmed successfully');
      
      // Update UI with confirmation
      updateEvacuationStatus(result.escapeTargetUser);
      
      // Show overall progress
      const progress = calculateEvacuationProgress(result.emergencySirenDocument);
      displayEvacuationProgress(progress);
    }
  } catch (error) {
    console.error('Failed to update escape status:', error);
  }
}

// Calculate evacuation progress
function calculateEvacuationProgress(emergencyDoc) {
  const counts = emergencyDoc.escapeTargetCount;
  return {
    total: counts.total,
    escaped: counts.escaped,
    percentage: (counts.escaped / counts.total) * 100
  };
}
```

## Best Practices

### User Experience
- **Clear Instructions**: Provide clear guidance on when to update status
- **Confirmation UI**: Visual feedback for successful status updates
- **Error Handling**: User-friendly error messages for failed updates

### Emergency Management
- **Regular Monitoring**: Continuous tracking of evacuation progress
- **Status Verification**: Cross-reference status updates with other data sources
- **Communication**: Use status data to guide emergency communications

### System Reliability
- **Graceful Degradation**: Handle network issues during emergency situations
- **Data Consistency**: Ensure accurate aggregate counts and status tracking
- **Audit Compliance**: Maintain complete records for post-emergency analysis