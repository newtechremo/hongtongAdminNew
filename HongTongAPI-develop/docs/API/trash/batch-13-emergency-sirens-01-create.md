# Emergency Sirens API - Create Emergency Siren

## API Overview
**Endpoint:** `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`  
**Purpose:** Creates an emergency siren alert for a construction site, automatically generating escape target lists and sending FCM notifications to all on-site personnel  
**Scope:** Critical life-safety emergency response system  

## Business Context
This API serves as the primary trigger for emergency response scenarios in construction sites. When activated, it initiates a comprehensive emergency protocol including real-time notifications via FCM (Firebase Cloud Messaging), WebSocket broadcasting, and creation of dynamic escape target user lists based on current attendance records.

## Authentication & Authorization

### Authentication Method
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <token>`

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication validation

### Authorization Requirements
- **Role:** Any authenticated user with attendance record at the construction site
- **Permission Level:** No specific role restrictions (emergency activation available to all on-site personnel)

## Request Specification

### HTTP Method & URL
```http
POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | Construction company identifier |
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |

### Request Body Schema
```json
{
  "accidentLocationDescription": "string (optional)",
  "initiateMode": "EmergencySettingsMode",
  "initiateModeNumber": number
}
```

#### Request Body Fields
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `accidentLocationDescription` | string | No | - | Optional description of accident location |
| `initiateMode` | enum | Yes | Must match emergency settings | Emergency activation mode (ALL_DAYS, WEEK_DAYS_ONLY) |
| `initiateModeNumber` | number | Yes | Must be valid enum value | Numeric representation of initiate mode |

#### Emergency Settings Mode Values
| Mode | Value | Description |
|------|-------|-------------|
| `ALL_DAYS` | 0 | Emergency can be triggered any day |
| `WEEK_DAYS_ONLY` | 1 | Emergency only on weekdays |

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
    "accidentState": 1,
    "accidentStateName": "Activating",
    "accidentLocationDescription": "string",
    "initiatorUUID": "string",
    "initiatorName": "string",
    "initiatorPhone": "string",
    "initiatorJobTitle": "string",
    "initiatorAffiliatedCompany": "string",
    "initiatorPermissionProfileUUID": "string",
    "initiatorPermissionProfileType": "ContractorPermissionProfile",
    "initiatedAtLocal": "2024-01-01T09:00:00.000Z",
    "initiatedAtUTC": "2024-01-01T00:00:00.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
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
    "initiateModeNumber": 0,
    "images": []
  },
  "escapeTargetCount": number
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST cannot create Emergency Siren. bad initiate mode",
  "error": "Bad Request"
}
```

**Common 400 Scenarios:**
- Invalid tongPlaceUUID (construction site not found)
- Initiate mode mismatch with emergency settings
- Current time outside allowed activation window
- No users available for creating escape targets
- No attendance record for requesting user

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Exist Activating Emergency Siren in TongPlace",
  "error": "Conflict"
}
```

## Business Logic & Validation

### Core Business Rules
1. **Emergency Settings Validation**
   - Must have existing emergency siren settings for the construction site
   - Initiate mode must match the configured settings
   - Current time must be within allowed activation window

2. **Attendance Verification**
   - User must have valid attendance record for current day
   - System identifies user's company type (contractor/partner company)
   - Retrieves user's permission profile for identification

3. **Activation Time Constraints**
   - Validates current time against `possibleInitiateStartedAt` and `possibleInitiateEndedAt`
   - Considers construction site's timezone locale
   - Applies weekday-only restrictions if configured

4. **Conflict Prevention**
   - Only one active emergency siren allowed per construction site
   - Checks for existing "Activating" state before creation

### Real-time Notification System

#### FCM (Firebase Cloud Messaging)
- **Android Devices**: High priority notification with critical sound
- **iOS Devices**: Critical alerts with maximum priority
- **Web Devices**: Push notifications with interaction requirement

#### WebSocket Broadcasting
- Sends real-time updates to connected clients
- Broadcasts to both general construction site channels
- Updates attendance approval systems

### Data Processing Flow
1. **Validation Phase**
   - Verify emergency settings exist
   - Check for conflicting active sirens
   - Validate user permissions and attendance
   - Confirm time window compliance

2. **Creation Phase**
   - Create emergency siren document in MongoDB
   - Generate escape target user list from current attendances
   - Populate initiator information from permission profiles

3. **Notification Phase**
   - Prepare FCM messages for all device types
   - Filter active device tokens from user records
   - Send multicast messages with emergency payload
   - Broadcast WebSocket updates

## Technical Implementation Details

### Database Operations
- **Primary Storage**: MongoDB (Emergency Siren Documents)
- **Reference Data**: MySQL (Settings, Attendance, User Profiles)
- **Transaction Scope**: Cross-database with MongoDB sessions and TypeORM transactions

### Performance Considerations
- **Asynchronous Processing**: FCM message sending runs in parallel
- **Bulk Operations**: User list generation optimized for large attendee counts
- **Caching**: Emergency settings cached for quick access
- **Connection Pooling**: Database connections managed efficiently

### Security Measures
- **Token Validation**: JWT verification with user context
- **Permission Verification**: Cross-reference with attendance records
- **Input Sanitization**: All request parameters validated
- **Rate Limiting**: Emergency activation throttling to prevent abuse

## Integration Points

### External Services
- **Firebase Cloud Messaging**: Real-time push notifications
- **AWS S3**: File storage for emergency settings images
- **National Holiday Service**: Weekday validation for restricted modes

### Internal Systems
- **Attendance System**: Validates user presence and generates target lists
- **Permission System**: Identifies user roles and company affiliations
- **WebSocket Gateway**: Real-time communication to connected clients
- **Construction Site Management**: Timezone and location data

## Error Handling & Recovery

### Automatic Recovery Scenarios
- **FCM Failure**: System continues operation even if notifications fail
- **WebSocket Issues**: Emergency creation succeeds regardless of broadcast status
- **Partial User List**: Creates emergency even if some users lack device tokens

### Manual Intervention Required
- **Settings Missing**: Administrator must configure emergency settings first
- **Time Window**: Emergency activation blocked outside configured hours
- **Conflicting Emergency**: Previous emergency must be deactivated first

## Monitoring & Analytics

### Key Metrics Tracked
- Emergency activation frequency per construction site
- Response time from activation to notification delivery
- User device token availability and delivery success rates
- Time-based activation patterns and compliance

### Logging Requirements
- **Emergency Activation**: Full audit trail with user identification
- **Notification Delivery**: FCM delivery status and failure reasons
- **System Errors**: Detailed error context for troubleshooting
- **Performance Metrics**: Response times and database query performance

## Related APIs
- **Deactivate Emergency Siren**: `PATCH /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`
- **Emergency Settings Management**: `POST /v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}`
- **Escape Target Management**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`

## Usage Examples

### Successful Emergency Activation
```bash
curl -X POST \
  'https://api.hongtong.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "accidentLocationDescription": "Building A - 3rd Floor Construction Area",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 0
  }'
```

### Emergency with Location Description
```bash
curl -X POST \
  'https://api.hongtong.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "accidentLocationDescription": "Crane operation area - immediate evacuation required",
    "initiateMode": "WEEK_DAYS_ONLY",
    "initiateModeNumber": 1
  }'
```