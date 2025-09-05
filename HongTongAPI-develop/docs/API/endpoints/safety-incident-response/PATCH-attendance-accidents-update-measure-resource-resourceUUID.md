# PATCH /v1/attendance-accidents/update-measure/{resource}/{resourceUUID}

## Overview
**MISSION CRITICAL SAFETY API** - Updates accident response measures and finalizes incident resolution for construction workplace accidents. This endpoint is the cornerstone of the multi-organizational incident response system, enabling authorized responders to document remediation actions and mark accidents as fully resolved.

**Life-Safety Impact**: 
- Completes the accident response cycle for 625,000+ construction workers
- Updates attendance records with ACCIDENT_MEASURE_COMPLETE status across all organizational levels
- Triggers compliance reporting and insurance documentation workflows
- Ensures regulatory adherence to Korean construction safety standards (KOSHA)

**Business Context**: Serves as the final step in accident incident management, where designated responders from contractors, partner companies, or construction sites document comprehensive response actions and officially close safety incidents.

## Endpoint Details
- **URL**: `/v1/attendance-accidents/update-measure/{resource}/{resourceUUID}`
- **Method**: `PATCH`
- **Controller**: `AttendanceAccidentsController.updateAttendanceAccident()`
- **Service Layer**: `AttendanceAccidentsService.updateAttendanceAccident()`
- **Transaction Management**: Utilizes `executeQueryAndOperationWithTransaction()` for data consistency

## Authentication & Authorization

### Security Framework
```typescript
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
```

**Multi-Layer Security**:
1. **HealthStatusCheckGuard**: Ensures system operational status for critical safety operations
2. **JWTUserGuard**: Validates authenticated user access with proper JWT token
3. **EmergencySirenGuard**: Emergency protocol compliance - maintains access control during emergency situations

**Authorization Requirements**:
- Valid JWT authentication token required
- User must have appropriate responder permissions for the specified resource type
- System must be in operational status
- Access controlled during emergency siren activation (with safety protocol exceptions)

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## Path Parameters

### resource
- **Type**: `AttendanceAccidentResponder` enum
- **Required**: `true`
- **Description**: Type of organizational responder handling the accident resolution

**Valid Values**:
| Key | Description | Korean Translation |
|-----|-------------|-------------------|
| `CONTRACTOR` | Contractor company responder | 시공사 |
| `PARTNER_COMPANY` | Partner company responder | 협력사 |
| `TONG_PLACE` | Construction site responder | 현장 |

### resourceUUID  
- **Type**: `string` (UUID v4)
- **Required**: `true`
- **Description**: UUID of the organizational entity (contractor, partner company, or construction site)
- **Validation**: Must be a valid UUID v4 format
- **Purpose**: Identifies which organizational unit's authorized responder is updating the accident measures

**Resource Mapping**:
- **CONTRACTOR**: Contractor company UUID
- **PARTNER_COMPANY**: Partner company UUID  
- **TONG_PLACE**: Construction site UUID

## Request Body

### Schema
```typescript
{
  tongPlaceAttendanceUUID: string;    // UUID v4
  accidentMeasureTime: string;        // ISO 8601 DateTime
  accidentMeasure: string;            // Detailed measure description
}
```

### Field Descriptions

#### tongPlaceAttendanceUUID
- **Type**: `string` (UUID v4)
- **Required**: `true`
- **Description**: Unique identifier of the attendance record associated with the accident
- **Validation**: Must be valid UUID v4 format
- **Purpose**: Links the accident resolution to the specific worker's attendance record

#### accidentMeasureTime
- **Type**: `string` (ISO 8601 DateTime)
- **Required**: `true`
- **Description**: Timestamp when accident response measures were completed
- **Format**: `YYYY-MM-DDTHH:mm:ss.sssZ` or with timezone offset
- **Example**: `2024-12-15T14:45:00.000Z`

#### accidentMeasure
- **Type**: `string`
- **Required**: `true`
- **Description**: Comprehensive documentation of response actions taken
- **Purpose**: Records all remediation steps, medical responses, site safety measures
- **Compliance**: Must meet regulatory documentation requirements

### Request Example
```bash
curl -X PATCH \
  'https://api.hongtong.com/v1/attendance-accidents/update-measure/CONTRACTOR/456e7890-e89b-12d3-a456-426614174001' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "tongPlaceAttendanceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "accidentMeasureTime": "2024-12-15T14:45:00.000Z",
    "accidentMeasure": "Emergency first aid provided by certified safety officer. Worker transported to Seoul National Hospital for medical evaluation. Slip hazard area cordoned off with safety barriers. Drainage system repair scheduled for immediate implementation. All workers briefed on updated safety protocols. Incident report filed with KOSHA compliance office."
  }'
```

## Response Schema

### Success Response (201 Created)

```json
{
  "uuid": "accident-record-uuid",
  "tongPlaceUUID": "tongplace-uuid",
  "attendanceDateLocal": "2024-12-15T09:00:00+09:00", 
  "attendanceDateUTC": "2024-12-15T00:00:00Z",
  "accidentOccurTime": "2024-12-15T14:30:00Z",
  "accidentMeasureTime": "2024-12-15T14:45:00Z",
  "accidentReason": "Worker slipped on wet surface near excavation area",
  "accidentMeasure": "Emergency first aid provided by certified safety officer. Worker transported to Seoul National Hospital for medical evaluation. Slip hazard area cordoned off with safety barriers. Drainage system repair scheduled for immediate implementation. All workers briefed on updated safety protocols. Incident report filed with KOSHA compliance office.",
  "createdAt": "2024-12-15T14:31:00Z",
  "updatedAt": "2024-12-15T14:46:00Z",
  "register": {
    "name": "김철수",
    "affiliatedCompany": "한국건설 주식회사",
    "affiliatedCompanyType": "CONTRACTOR",
    "jobTitle": {
      "uuid": "job-title-uuid",
      "name": "현장 작업자",
      "description": "일반 건설 작업 담당"
    }
  },
  "responder": {
    "contractorResponder": {
      "uuid": "contractor-permission-profile-uuid",
      "contractor": {
        "uuid": "contractor-uuid",
        "businessName": "한국건설 주식회사"
      },
      "user": {
        "uuid": "responder-user-uuid",
        "profile": {
          "name": "이안전",
          "phone": "+82-10-9876-5432"
        }
      },
      "role": "MANAGER",
      "jobTitle": "안전관리자"
    },
    "partnerCompanyResponder": null,
    "tongPlaceResponder": null
  }
}
```

### Response Processing
**Note**: The API response excludes the `phone` field from the register object (unlike the GET endpoint) as specified in the controller implementation for measure update operations.

## Business Logic & Data Flow

### Transaction-Based Processing
The endpoint utilizes `executeQueryAndOperationWithTransaction()` to ensure data consistency across multiple database operations:

#### Phase 1: Responder Validation
```typescript
// Determine responder type and validate permissions
if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.CONTRACTOR) {
  responderContractorPermissionProfile = 
    await this.attendanceAccidentsService.findResponderPermissionProfile(
      params, userUUID, queryRunner
    );
} else if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.PARTNER_COMPANY) {
  responderPartnerCompanyPermissionProfile = 
    await this.attendanceAccidentsService.findResponderPermissionProfile(
      params, userUUID, queryRunner
    );
} else if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE) {
  responderTongPlacePermissionProfile = 
    await this.attendanceAccidentsService.findResponderPermissionProfile(
      params, userUUID, queryRunner
    );
}
```

#### Phase 2: Accident Record Update
```typescript
const updateAttendanceAccident = 
  await this.attendanceAccidentsService.updateAttendanceAccident(
    body,
    responderContractorPermissionProfile,
    responderPartnerCompanyPermissionProfile,
    responderTongPlacePermissionProfile,
    queryRunner
  );
```

#### Phase 3: Multi-Level Attendance Status Updates
**Critical Safety Protocol**: Updates attendance records across all organizational levels to mark accident as resolved:

1. **TongPlace Attendance Update**:
```typescript
const updateNoteTongPlaceAttendance = 
  await this.tongPlaceAttendancesService.findOneTongPlaceAttendance(
    findTongPlaceAttendanceParams, queryRunner
  );
await this.tongPlaceAttendancesService.updateTongPlaceAttendanceNote(
  updateNoteTongPlaceAttendance,
  ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
  queryRunner
);
```

2. **Contractor Attendance Update** (if applicable):
```typescript
if (updateNoteTongPlaceAttendance.contractorUUID) {
  const updateNoteContractorAttendance = 
    await this.contractorAttendancesService.findOneContractorAttendance(
      findContractorAttendanceParams, queryRunner
    );
  await this.contractorAttendancesService.updateContractorAttendanceNote(
    updateNoteContractorAttendance,
    ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
    queryRunner
  );
}
```

3. **Partner Company Attendance Update** (if applicable):
```typescript
if (updateNoteTongPlaceAttendance.partnerCompanyUUID) {
  const updateNotePartnerCompanyAttendance = 
    await this.partnerCompanyAttendancesService.findOnePartnerCompanyAttendance(
      findPartnerCompanyAttendanceParams, queryRunner
    );
  await this.partnerCompanyAttendancesService.updatePartnerCompanyAttendanceNote(
    updateNotePartnerCompanyAttendance,
    ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
    queryRunner
  );
}
```

### Data Consistency Rules
- **Atomic Operations**: All database updates occur within a single transaction
- **Rollback Protection**: Transaction rollback on any operation failure
- **Multi-Level Updates**: Ensures attendance status consistency across organizational hierarchies
- **Audit Trail**: Maintains complete update history with timestamps

## Error Responses

### 400 Bad Request - Validation Errors
```json
{
  "statusCode": 400,
  "message": [
    "tongPlaceAttendanceUUID must be a UUID",
    "accidentMeasureTime must be a valid ISO 8601 date string",
    "accidentMeasure should not be empty"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired authentication token",
  "error": "Unauthorized"
}
```

### 403 Forbidden - Emergency Siren Active
```json
{
  "statusCode": 403,
  "message": "Forbidden. Emergency siren activated at construction site",
  "emergencySiren": {
    "_id": "emergency-siren-id",
    "tongPlaceUUID": "construction-site-uuid",
    "isActive": true,
    "activatedAt": "2024-12-15T15:00:00Z"
  },
  "escapeTarget": {
    "userUUID": "responder-user-uuid",
    "isEscapeTarget": false,
    "currentLocation": null
  }
}
```

### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "User does not have responder permissions for the specified resource",
  "error": "Forbidden"
}
```

### 404 Not Found - Attendance Record
```json
{
  "statusCode": 404,
  "message": "TongPlace attendance record not found for provided UUID",
  "error": "Not Found"
}
```

### 404 Not Found - Responder Profile
```json
{
  "statusCode": 404,
  "message": "Responder permission profile not found for user and resource",
  "error": "Not Found"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Transaction timeout during accident measure update",
  "error": "Request Timeout"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many update requests",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error - Transaction Failure
```json
{
  "statusCode": 500,
  "message": "Transaction failed during accident measure update",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Database transaction service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Integration Points

### Related Systems
- **Attendance Management**: Updates attendance records across all organizational levels
- **Permission System**: Validates responder authorization based on organizational roles
- **Emergency Response**: Coordinates with emergency siren protocols
- **Compliance Reporting**: Triggers regulatory documentation workflows
- **Notification System**: Alerts relevant stakeholders of incident resolution

### Database Integration
- **Multi-Table Updates**: Coordinates changes across attendance, accident, and permission tables
- **Transaction Management**: Ensures atomicity for complex multi-step operations
- **Relationship Integrity**: Maintains referential integrity across organizational hierarchies

## Performance Characteristics

### Transaction Performance
- **Target Completion Time**: < 2 seconds for complete multi-level update
- **Database Operations**: 5-8 database queries within single transaction
- **Lock Duration**: Minimized through optimized query sequencing
- **Rollback Recovery**: < 100ms for transaction failure scenarios

### Resource Utilization
- **Memory Impact**: Moderate - processes multiple attendance records
- **CPU Usage**: High during transaction execution
- **I/O Operations**: Heavy write operations across multiple tables
- **Connection Pooling**: Utilizes dedicated connection for transaction duration

## Regulatory Compliance & Safety Standards

### KOSHA (Korean Occupational Safety and Health Administration) Compliance
- **Incident Resolution Documentation**: Meets mandatory documentation requirements
- **Response Timeline Tracking**: Records precise timestamps for compliance audits
- **Multi-Organizational Responsibility**: Tracks responder accountability across company boundaries
- **Audit Trail**: Maintains complete record of incident resolution process

### Data Integrity Requirements
- **Tamper-Proof Records**: Transaction-based updates prevent data corruption
- **Timestamp Accuracy**: Uses system UTC timestamps for legal compliance
- **Chain of Custody**: Tracks responder identity and organizational affiliation
- **Retention Standards**: Supports long-term regulatory data retention requirements

## Usage Examples

### Contractor Safety Manager Completing Accident Resolution
```javascript
const accidentResolution = {
  tongPlaceAttendanceUUID: "123e4567-e89b-12d3-a456-426614174000",
  accidentMeasureTime: new Date().toISOString(),
  accidentMeasure: `COMPREHENSIVE ACCIDENT RESOLUTION REPORT:

1. IMMEDIATE RESPONSE:
   - First aid administered by certified safety officer Lee Anjeong
   - Emergency services contacted at 14:31 KST
   - Worker transported to Seoul National Hospital via ambulance

2. SITE SAFETY MEASURES:
   - Accident area cordoned off with safety barriers and warning signs
   - Additional lighting installed to improve visibility
   - Drainage system repair scheduled for immediate implementation
   - Non-slip mats deployed in high-risk areas

3. INVESTIGATION FINDINGS:
   - Root cause: Inadequate drainage causing water accumulation
   - Contributing factors: Worn safety footwear, insufficient lighting
   - Weather conditions: Light rain, temperature 8°C

4. PREVENTIVE ACTIONS:
   - All workers briefed on updated safety protocols
   - Enhanced slip-resistance footwear provided to all staff
   - Daily safety inspections increased from weekly to daily
   - Emergency response drill scheduled within 72 hours

5. REGULATORY COMPLIANCE:
   - Incident report filed with KOSHA compliance office
   - Insurance claim initiated with documentation package
   - Management notification sent to all organizational levels
   - Follow-up medical evaluation scheduled for affected worker

6. CONTINUOUS IMPROVEMENT:
   - Safety equipment inspection protocols updated
   - Weather-related work suspension criteria revised
   - Additional safety training module developed for wet conditions

RESOLUTION STATUS: COMPLETE
RESPONSIBLE SAFETY OFFICER: Lee Anjeong (License #SAF2024-001234)
COMPLETION TIME: 2024-12-15T14:45:00.000Z`
};

const response = await fetch('/v1/attendance-accidents/update-measure/CONTRACTOR/contractor-uuid', {
  method: 'PATCH',
  headers: {
    'Authorization': 'Bearer ' + safetyManagerToken,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(accidentResolution)
});

const resolvedAccident = await response.json();
console.log('Accident Resolution Complete:', resolvedAccident);
```

### Site Manager Emergency Response Completion
```javascript
const emergencyResponse = {
  tongPlaceAttendanceUUID: "789e0123-e89b-12d3-a456-426614174000",
  accidentMeasureTime: "2024-12-15T16:30:00.000Z",
  accidentMeasure: `EMERGENCY RESPONSE PROTOCOL EXECUTED:
  
Phase 1 - Immediate Safety (14:30-14:35):
- Emergency assembly point activated
- Medical response team dispatched
- Area evacuation completed within 5 minutes
- Emergency services coordinated

Phase 2 - Medical Response (14:35-15:15):
- On-site medical evaluation by certified EMT
- Stable vital signs confirmed
- Precautionary transport to medical facility
- Family notification completed

Phase 3 - Site Securing (15:15-16:00):
- Hazard isolation and marking complete
- Alternative work routes established
- Equipment safety inspection conducted
- Work resumption safety briefing delivered

Phase 4 - Documentation (16:00-16:30):
- Witness statements collected
- Photographic evidence documented
- Regulatory notifications submitted
- Management reporting completed

FINAL STATUS: All safety protocols executed successfully. Site operations resumed under enhanced safety supervision.`
};

try {
  const result = await updateAccidentMeasures('TONG_PLACE', 'site-uuid', emergencyResponse);
  console.log('Emergency response documented:', result.accidentMeasure);
} catch (error) {
  console.error('Failed to complete accident resolution:', error);
}
```

## Security Considerations

### Access Control Validation
- **Responder Authorization**: Validates user has appropriate permissions for resource type
- **Organizational Boundaries**: Ensures users can only update accidents within their jurisdiction
- **Emergency Protocol Compliance**: Maintains access control during emergency situations

### Data Protection
- **Sensitive Information**: Protects worker personal data and medical information
- **Audit Logging**: Records all access and modification attempts
- **Encryption**: Ensures data encryption in transit and at rest

### Transaction Security
- **Atomic Operations**: Prevents partial updates that could compromise data integrity
- **Rollback Protection**: Ensures clean recovery from failed operations
- **Deadlock Prevention**: Optimized query ordering prevents database deadlocks

This endpoint represents the culmination of the accident response workflow, ensuring that workplace incidents are properly documented, resolved, and closed in compliance with safety regulations while maintaining the highest standards of data integrity and organizational accountability.