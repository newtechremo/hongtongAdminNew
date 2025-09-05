# PATCH /emergency-sirens/sirens/:emergencySirenId/escape-targets/escape-state

## Overview
**Critical Life-Safety API** for updating evacuation status of personnel during emergency situations. This endpoint allows individuals to report their evacuation status (escaped/not escaped), providing real-time evacuation progress data essential for emergency response coordination and rescue operations. Core component of the emergency management system for ensuring personnel safety.

## Technical Specification
- **Controller**: `EmergencySirensController`
- **Service Method**: `updateEscapeStateToUser` via `EmergencySirenTargetUsersService`
- **Route**: `PATCH /v1/emergency-sirens/sirens/:emergencySirenId/escape-targets/escape-state`
- **Version**: v1

## Authentication & Authorization
- **Authentication**: Required (`JWTUserGuard`)
- **Health Check**: Required (`HealthStatusCheckGuard`)
- **Authorization**: User must be an evacuation target in the specified emergency
- **Self-Update Only**: Users can only update their own evacuation status

## Request Specification

### Path Parameters
```typescript
interface PathParams {
  emergencySirenId: string;  // Emergency siren ObjectId (required)
}
```

### Request Body
```typescript
interface UpdateEscapeStateToEscapeTargetUserBodyDto {
  isEscape: boolean;  // true = escaped, false = not escaped
}
```

### Validation Rules
- `emergencySirenId`: Must be valid MongoDB ObjectId
- `isEscape`: Required boolean value
  - `true`: User has successfully evacuated to safety
  - `false`: User is not yet evacuated or returning from evacuation

## Response Specification

### Success Response (200 OK)
```typescript
interface GetEscapeIsEscapeUpdateTargetUserAPISuccessResponse {
  emergencySirenDocument: FindEmergencySirenSuccessBaseResponse;
  escapeTargetUser: EscapeTargetSuccessBaseResponse;
  emergencySirenSetting: EmergencySirenSettingDefaultSuccessResponse;
}

interface EscapeTargetSuccessBaseResponse {
  _id: Types.ObjectId;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  tongPlaceUUID: string;
  emergencySiren: CreateEmergencySirenSuccessResponse | string;
  userUUID: string;
  phone: string;
  userName: string;
  jobTitle: string;
  affiliatedCompany: string;
  role: string;
  isEscape: boolean;              // Updated evacuation status
  escapedAtLocal?: Date;          // Set when isEscape = true
  escapedAtUTC?: Date;           // Set when isEscape = true
  locationHistory: Array<PointMongoBaseResponse>;
  attendanceAtLocal: Date;
  attendanceAtUTC: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Evacuation Status Logic
- **isEscape = true**: Sets `escapedAtLocal` and `escapedAtUTC` timestamps
- **isEscape = false**: Removes `escapedAtLocal` and `escapedAtUTC` timestamps
- **Emergency Statistics**: Returns updated emergency document with evacuation counts

### Error Responses
- **400 Bad Request**: User not in evacuation target list or emergency not active
- **401 Unauthorized**: Missing or invalid JWT token
- **404 Not Found**: Emergency siren does not exist
- **422 Unprocessable Entity**: Invalid evacuation state data

## Business Logic Flow

### Primary Process
1. **Authentication & Validation**
   - Extract user UUID from JWT token
   - Validate emergency siren ObjectId format
   - Validate evacuation status boolean value

2. **Authorization Check**
   - Verify user is an evacuation target for the emergency
   - Ensure emergency siren is still active
   - Confirm user can update their own evacuation status

3. **Evacuation Status Update**
   - Update user's `isEscape` status in database
   - Set/remove evacuation timestamps based on status
   - Update document modification timestamp

4. **Emergency Statistics Update**
   - Recalculate total evacuation counts for the emergency
   - Update emergency document with current evacuation statistics
   - Refresh evacuation progress metrics

5. **Real-Time Broadcasting**
   - Send WebSocket notification to emergency monitoring systems
   - Broadcast evacuation status update to emergency response teams
   - Update emergency dashboards with new evacuation data

## Database Operations

### MongoDB Transaction
```typescript
// Update evacuation status and refresh emergency statistics
const result = await executeOperationWithTransaction(async (session) => {
  const escapeTargetUser = await this.emergencySirenTargetUsersService
    .updateEscapeStateToUser(
      new UpdateEscapeStateToEscapeTargetUserDto({
        emergencySirenId,
        isEscape: body.isEscape,
        userUUID
      }),
      session
    );

  const { emergencySirenDocument } = await this.emergencySirensService
    .findOneEmergencySirenDocumentWithAggregatedEscapeTargetCount(
      escapeTargetUser.emergencySiren as Types.ObjectId,
      session
    );

  const emergencySirenSetting = await this.emergencySirensService
    .findOneSetting(
      new FindEmergencySirenSettingDto({
        tongPlaceUUID: emergencySirenDocument.tongPlaceUUID
      })
    );

  return {
    emergencySirenDocument,
    escapeTargetUser,
    emergencySirenSetting
  };
});
```

### Data Access Pattern
- **Collections**: `emergency_siren_target_users`, `emergency_sirens`
- **Operations**: Document update + aggregation pipeline
- **Indexes**: `emergencySirenId`, `userUUID`, `isEscape`
- **Transaction**: MongoDB session for data consistency

## Dependencies

### Internal Services
- `EmergencySirenTargetUsersService`: Evacuation target user management
- `EmergencySirensService`: Emergency siren document operations
- `TongPlacesApproveAttendancesGateway`: WebSocket broadcasting
- `JWTUserGuard`: User authentication

### External Dependencies
- **MongoDB**: Evacuation and emergency data storage
- **WebSocket**: Real-time evacuation status broadcasting
- **Redis**: Session and cache management

## Security Considerations

### Evacuation Data Security
- Users can only update their own evacuation status
- Evacuation status protected by emergency participation validation
- Prevents false evacuation reporting during emergencies

### Emergency Response Security
- Real-time evacuation updates secured by authentication
- Prevents unauthorized evacuation status manipulation
- Maintains audit trail of evacuation status changes

### Safety Data Integrity
- Timestamp validation ensures accurate evacuation timing
- Emergency state validation prevents updates to inactive emergencies
- Evacuation statistics recalculated for accuracy

## Performance Characteristics

### Real-Time Requirements
- **Immediate Processing**: Evacuation status updates processed without delay
- **Statistics Aggregation**: Efficient evacuation count calculations
- **WebSocket Broadcasting**: Instant notification to monitoring systems

### Optimization Notes
- Efficient MongoDB aggregation for evacuation statistics
- Indexed queries for fast evacuation target lookup
- Atomic operations for consistent evacuation data

## WebSocket Integration

### Real-Time Broadcasting
```typescript
// Automatic WebSocket notification after evacuation status update
await this.tongPlacesApproveAttendancesGateway
  .broadCastIsEscapeUpdatedSingleEscapeTargetInfo(result);
```

### Emergency Dashboard Updates
- Live evacuation progress tracking on emergency dashboards
- Real-time evacuation statistics updates
- Immediate alerts when personnel report successful evacuation

## Usage Examples

### cURL Request - Report Successful Evacuation
```bash
curl -X PATCH \
  "https://api.hongtong.com/v1/emergency-sirens/sirens/507f1f77bcf86cd799439011/escape-targets/escape-state" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "isEscape": true
  }'
```

### cURL Request - Report Not Yet Evacuated
```bash
curl -X PATCH \
  "https://api.hongtong.com/v1/emergency-sirens/sirens/507f1f77bcf86cd799439011/escape-targets/escape-state" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "isEscape": false
  }'
```

### TypeScript Client
```typescript
interface EvacuationStatusRequest {
  emergencySirenId: string;
  isEscape: boolean;
}

async function updateEvacuationStatus(
  request: EvacuationStatusRequest
): Promise<GetEscapeIsEscapeUpdateTargetUserAPISuccessResponse> {
  const response = await fetch(
    `/v1/emergency-sirens/sirens/${request.emergencySirenId}/escape-targets/escape-state`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        isEscape: request.isEscape
      })
    }
  );
  
  if (!response.ok) {
    throw new Error(`Evacuation status update failed: ${response.status}`);
  }
  
  return await response.json();
}

// Emergency evacuation reporting usage
class EmergencyEvacuationReporter {
  async reportSuccessfulEvacuation(emergencySirenId: string) {
    try {
      const result = await updateEvacuationStatus({
        emergencySirenId,
        isEscape: true
      });
      
      console.log(`Successfully reported evacuation at ${result.escapeTargetUser.escapedAtLocal}`);
      this.showEvacuationConfirmation(result);
    } catch (error) {
      console.error('Failed to report evacuation:', error);
      this.showEvacuationError();
    }
  }
  
  async reportNeedHelp(emergencySirenId: string) {
    try {
      await updateEvacuationStatus({
        emergencySirenId,
        isEscape: false
      });
      
      console.log('Reported need for evacuation assistance');
      this.requestEmergencyAssistance();
    } catch (error) {
      console.error('Failed to report evacuation status:', error);
    }
  }
  
  private showEvacuationConfirmation(result: GetEscapeIsEscapeUpdateTargetUserAPISuccessResponse) {
    // Show evacuation success UI
    const evacuationTime = new Date(result.escapeTargetUser.escapedAtLocal!);
    alert(`Evacuation confirmed at ${evacuationTime.toLocaleString()}`);
  }
  
  private showEvacuationError() {
    // Show error UI and fallback options
    alert('Failed to report evacuation. Please contact emergency personnel.');
  }
  
  private requestEmergencyAssistance() {
    // Trigger emergency assistance request
    alert('Emergency assistance has been requested. Help is on the way.');
  }
}
```

### Response Example - Successful Evacuation
```json
{
  "emergencySirenDocument": {
    "_id": "507f1f77bcf86cd799439011",
    "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
    "accidentState": 1,
    "accidentStateName": "발동중",
    "totalTargetCount": 25,
    "evacueeCount": 18,
    "NonEvacueeCount": 7,
    "createdAt": "2024-08-24T09:30:00.000Z",
    "updatedAt": "2024-08-24T10:45:00.000Z"
  },
  "escapeTargetUser": {
    "_id": "507f1f77bcf86cd799439012",
    "contractorUUID": "12345678-1234-1234-1234-123456789abc",
    "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
    "emergencySiren": "507f1f77bcf86cd799439011",
    "userUUID": "user-uuid-1234-5678-9abc-def012345678",
    "phone": "010-1234-5678",
    "userName": "김철수",
    "jobTitle": "작업반장",
    "affiliatedCompany": "ABC건설",
    "role": "CONTRACTOR_MANAGER",
    "isEscape": true,
    "escapedAtLocal": "2024-08-24T10:45:00.000Z",
    "escapedAtUTC": "2024-08-24T10:45:00.000Z",
    "attendanceAtLocal": "2024-08-24T08:00:00.000Z",
    "attendanceAtUTC": "2024-08-24T08:00:00.000Z",
    "locationHistory": [
      {
        "_id": "location-id-1",
        "lat": 37.5665,
        "lng": 126.9780,
        "createdAt": "2024-08-24T10:44:00.000Z"
      }
    ],
    "createdAt": "2024-08-24T09:30:00.000Z",
    "updatedAt": "2024-08-24T10:45:00.000Z"
  },
  "emergencySirenSetting": {
    "_id": "setting-id-123",
    "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
    "emergencyShelter": "동측 비상대피소",
    "possibleInitiateStartedAt": "2024-08-24T07:00:00.000Z",
    "possibleInitiateEndedAt": "2024-08-24T18:00:00.000Z"
  }
}
```

## Safety Compliance Notes

### Life-Safety Criticality
- **Evacuation Verification**: Confirms personnel have reached safety
- **Rescue Prioritization**: Identifies individuals still requiring assistance
- **Safety Accounting**: Provides accurate evacuation completion status

### Emergency Response Integration
- **Real-Time Status**: Immediate evacuation progress updates
- **Resource Allocation**: Helps deploy rescue resources to those in need
- **Completion Tracking**: Monitors overall evacuation progress
- **Response Coordination**: Enables efficient emergency response management

### Regulatory Compliance
- Supports workplace safety evacuation procedures
- Provides evacuation audit trail for incident reporting
- Enables real-time safety status reporting to authorities
- Meets emergency response documentation requirements

## Emergency Response Workflows

### Typical Integration Pattern
```typescript
// Emergency evacuation management system
class EvacuationManager {
  async handleEvacuationUpdate(update: {
    emergencySirenId: string;
    userUUID: string;
    isEscape: boolean;
  }) {
    const result = await updateEvacuationStatus({
      emergencySirenId: update.emergencySirenId,
      isEscape: update.isEscape
    });
    
    if (update.isEscape) {
      await this.confirmEvacuationSuccess(result.escapeTargetUser);
      await this.updateEvacuationDashboard(result.emergencySirenDocument);
    } else {
      await this.prioritizeRescueAssistance(result.escapeTargetUser);
      await this.alertEmergencyTeams(result.escapeTargetUser);
    }
  }
  
  async checkEvacuationCompletion(emergencySirenDocument: any) {
    if (emergencySirenDocument.NonEvacueeCount === 0) {
      await this.initiateEmergencyDeactivation();
    }
  }
}
```

## Error Handling

### Evacuation-Specific Errors
- Invalid evacuation state validation
- Emergency activity status verification
- User evacuation target membership validation
- Timestamp consistency checks

### Emergency Response Reliability
- Graceful handling of network interruptions during evacuation
- Retry mechanisms for critical evacuation status updates
- Fallback communication methods for evacuation reporting
- Continuous service availability during emergencies

## Mobile Emergency Integration

### Evacuation Button Integration
```typescript
// Mobile app emergency evacuation reporting
class MobileEvacuationButton {
  async reportSafeEvacuation(emergencySirenId: string) {
    // Confirm with user before reporting
    const confirmed = await this.showEvacuationConfirmDialog();
    
    if (confirmed) {
      try {
        await updateEvacuationStatus({
          emergencySirenId,
          isEscape: true
        });
        
        this.showEvacuationSuccessNotification();
        this.disableEvacuationButton();
      } catch (error) {
        this.showEvacuationErrorDialog(error);
      }
    }
  }
  
  async requestHelp(emergencySirenId: string) {
    try {
      await updateEvacuationStatus({
        emergencySirenId,
        isEscape: false
      });
      
      this.showHelpRequestedNotification();
      this.enableEmergencyFeatures();
    } catch (error) {
      this.showErrorDialog(error);
    }
  }
}
```

---

**Status**: ✅ Verified  
**Priority**: Critical - Life Safety System  
**Last Updated**: 2024-08-24  
**API Version**: v1

---

**✅ Verified - 2025-08-29**

**Verification Status:** ACCURATE - All technical specifications align with controller implementation  
**Controller Match:** ✅ PATCH `/sirens/:emergencySirenId/escape-targets/escape-state` endpoint confirmed in EmergencySirensController  
**Guards Verified:** ✅ HealthStatusCheckGuard, JWTUserGuard applied correctly  
**DTO Alignment:** ✅ UpdateEscapeStateToEscapeTargetUserParamsDto and BodyDto fields match perfectly  
**Business Logic:** ✅ Transaction-based processing with WebSocket broadcasting confirmed  
**Service Integration:** ✅ Uses emergencySirenTargetUsersService.updateEscapeStateToUser()  
**Critical Safety Features:** ✅ Real-time evacuation tracking and emergency response integration verified  
**Response Structure:** ✅ GetEscapeIsEscapeUpdateTargetUserAPISuccessResponse matches implementation