# Emergency Siren Deactivation API

**PATCH** `/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`

## Overview

**CRITICAL LIFE SAFETY SYSTEM** - This API deactivates emergency sirens at construction sites, formally terminating emergency evacuation procedures. It provides controlled emergency situation resolution with optional force termination capabilities, complete audit trails, and multi-platform notification broadcasting to confirm safety status restoration.

## Business Context

### Safety Priority Classification
- **Priority Level**: CRITICAL - Life Safety System
- **Response Time**: Real-time (immediate termination)
- **Impact**: Site-wide emergency resolution
- **Regulatory Compliance**: Emergency response closure requirements
- **Integration**: Safety management systems, evacuation completion verification

### Emergency Resolution Workflow
1. **Authority Validation**: Verifies termination authority through role-based permissions
2. **Evacuation Status Check**: Validates all personnel evacuation status (unless forced)
3. **Formal Termination**: Updates emergency state to "RESOLVED" with terminator details
4. **Notification Broadcasting**: Sends resolution notifications via FCM and WebSocket
5. **Audit Trail Creation**: Records complete termination details for compliance
6. **Safety Status Restoration**: Returns site to normal operational status

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTUserGuard`

### Authorization Requirements
- **Role Guard**: `RoleGuard` with contractor-level permissions
- **Health Check**: Must pass `HealthStatusCheckGuard`
- **Required Roles**: OWNER, CO_OWNER, or MANAGER level access for contractor
- **Hierarchy Strength**: 0 (top-level contractor authority)

### Permission Matrix
```typescript
Contractor: {
  roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
  hierarchyStrength: 0  // Highest authority level required
}
```

### Access Control Validation
- User must have contractor-level management permissions
- Must be associated with the contractor managing the emergency site
- Emergency siren must be in "ACTIVATING" state to be terminated
- Valid permission profile required for audit trail

## Request Specification

### URL Parameters
```typescript
{
  contractorUUID: string;        // Main contractor UUID with termination authority
  tongPlaceUUID: string;         // Construction site UUID where emergency is active
  emergencySirenId: string;      // MongoDB ObjectId of active emergency siren
}
```

### Request Body
```typescript
{
  isForce: boolean;              // Force termination ignoring incomplete evacuations
                                // true = terminate regardless of evacuation status
                                // false = require all personnel evacuated before termination
}
```

### Force Termination Modes
| Mode | Description | Safety Impact |
|------|-------------|---------------|
| `false` | **Standard Termination** - Requires all personnel to be marked as evacuated | Maximum safety validation |
| `true` | **Force Termination** - Terminates emergency regardless of evacuation status | Override for critical situations |

## Response Specification

### Success Response (201)
```typescript
{
  emergencySiren: {
    _id: ObjectId;                        // MongoDB document ID
    tongPlaceUUID: string;                // Site identifier
    tongPlaceName: string;                // Site name
    contractorUUID: string;               // Main contractor ID
    accidentState: "RESOLVED";            // Updated emergency state
    accidentStateName: "해결됨";           // Korean resolution status
    accidentLocationDescription?: string; // Original emergency location
    
    // Original Initiator Information
    initiatorName: string;                // Name of person who activated emergency
    initiatorPhone: string;               // Contact phone of initiator
    initiatorJobTitle: string;            // Job title of initiator
    initiatorAffiliatedCompany: string;   // Company affiliation of initiator
    initiatorUUID: string;                // User UUID of initiator
    initiatorPermissionProfileUUID: string; // Permission profile of initiator
    initiatorPermissionProfileType: string; // Type of initiator's permission profile
    initiatedAtLocal: Date;               // Local timezone activation time
    initiatedAtUTC: Date;                 // UTC activation time
    
    // Termination Information
    situationTerminatorName: string;      // Name of person terminating emergency
    situationTerminatorPhone: string;     // Contact phone of terminator
    situationTerminatorJobTitle: string;  // Job title of terminator
    situationTerminatorAffiliatedCompany: string; // Company affiliation of terminator
    situationTerminatorUUID: string;      // User UUID of terminator
    situationTerminatorPermissionProfileUUID: string; // Permission profile of terminator
    situationTerminatorPermissionProfileType: string; // Type of terminator's permission profile
    terminatedAtLocal: Date;              // Local timezone termination time
    terminatedAtUTC: Date;                // UTC termination time
    
    initiateMode: EmergencySettingsMode; // Original activation mode
    initiateModeNumber: number;           // Numeric mode value
  };
  escapeTargetCount: number;              // Final count of evacuation targets
}
```

### Error Responses

#### 400 Bad Request - Invalid Contractor User
```json
{
  "message": "BAD_REQUEST invalid contractor user. not exist contractorPermissionProfile",
  "statusCode": 400
}
```

#### 400 Bad Request - Emergency Not Found
```json
{
  "message": "BAD_REQUEST not exist emergency siren",
  "statusCode": 400
}
```

#### 400 Bad Request - Incomplete Evacuation (when isForce: false)
```json
{
  "message": "BAD_REQUEST cannot terminate emergency. Personnel still not evacuated",
  "statusCode": 400
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "message": "FORBIDDEN insufficient permissions to terminate emergency",
  "statusCode": 403
}
```

#### 409 Conflict - Emergency Already Resolved
```json
{
  "message": "CONFLICT emergency siren already resolved",
  "statusCode": 409
}
```

## Technical Implementation

### Authority Validation Process

1. **Permission Profile Verification**
   - Validates terminator has contractor-level permissions
   - Confirms association with emergency site's contractor
   - Verifies OWNER, CO_OWNER, or MANAGER role level
   - Retrieves complete permission profile for audit trail

2. **Emergency State Validation**
   - Confirms emergency siren exists and is active
   - Validates emergency is in "ACTIVATING" state
   - Checks termination authority matches emergency contractor
   - Prevents duplicate termination attempts

3. **Evacuation Status Assessment**
   ```typescript
   if (!isForce) {
     // Validate all evacuation targets have isEscape: true
     const unEscapedPersonnel = escapeTargets.filter(target => !target.isEscape);
     if (unEscapedPersonnel.length > 0) {
       throw new BadRequestException("Incomplete evacuation");
     }
   }
   ```

### Emergency Termination Process

#### Database Operations
```typescript
// Transaction-based termination
await executeQueryAndOperationWithTransaction(async (queryRunner, session) => {
  // 1. Validate terminator permissions
  const permissionProfile = await findContractorPermissionProfile(terminatorUUID);
  
  // 2. Update emergency siren state
  const terminatedSiren = await updateEmergencySirenState(
    emergencySirenId, 
    "RESOLVED", 
    terminatorDetails,
    session
  );
  
  // 3. Finalize evacuation records
  await finalizeEvacuationRecords(emergencySirenId, session);
  
  return { emergencySiren: terminatedSiren, escapeTargetCount };
});
```

#### Audit Trail Creation
```typescript
// Complete termination audit record
const terminationRecord = {
  // Original emergency details preserved
  initiatorName: originalSiren.initiatorName,
  initiatedAtLocal: originalSiren.initiatedAtLocal,
  
  // Termination details added
  situationTerminatorName: permissionProfile.name,
  situationTerminatorPhone: permissionProfile.phone,
  situationTerminatorJobTitle: generateJobTitleString(permissionProfile),
  situationTerminatorAffiliatedCompany: generateAffiliatedCompany(permissionProfile),
  situationTerminatorUUID: terminatorUUID,
  situationTerminatorPermissionProfileUUID: permissionProfile.uuid,
  situationTerminatorPermissionProfileType: "ContractorPermissionProfile",
  terminatedAtLocal: currentTime,
  terminatedAtUTC: currentTime,
  accidentState: "RESOLVED",
  accidentStateName: "해결됨"
};
```

### Real-Time Notification System

#### FCM Termination Notifications
```typescript
// Multi-platform termination notification
const terminationMessage = {
  notification: {
    title: "위급사이렌 상황 종료",      // Emergency siren situation ended
    body: "위급사이렌 상황 종료"       // Emergency siren situation ended
  },
  webpush: {
    notification: {
      title: "위급사이렌 상황 종료",
      body: "위급사이렌 상황 종료",
      lang: "ko-KR",
      timestamp: Date.now(),
      requireInteraction: true,      // Requires user acknowledgment
      vibrate: [200]                 // Confirmation vibration
    }
  },
  apns: {                           // iOS termination notification
    headers: {
      "apns-expiration": "0",       // Immediate delivery
      "apns-priority": "10"         // Highest priority
    },
    payload: {
      aps: {
        contentAvailable: true,
        alert: {
          title: "위급사이렌 상황 종료",
          body: "위급사이렌 상황 종료"
        },
        sound: {
          name: "위급사이렌 사운드",   // Emergency resolution sound
          critical: true,            // Critical system alert
          volume: 1.0               // Maximum volume
        },
        category: "EMERGENCY_SIREN_CATEGORY"
      }
    }
  },
  android: {                       // Android termination notification
    priority: "high",              // High priority delivery
    notification: {
      priority: "max"              // Maximum notification priority
    }
  }
};
```

#### WebSocket Broadcasting
```typescript
// Real-time termination broadcast
const terminationBroadcast = {
  text: "Emergency siren DeActivated",
  transactionUUID: generateUUID(),
  data: {
    resourceType: "emergencysirens",
    data: {
      _id: emergencySirenId,
      accidentState: "RESOLVED",
      accidentStateName: "해결됨"
    }
  }
};

// Broadcast to multiple WebSocket channels
await Promise.all([
  tongPlacesGateway.sendEmergencySirenDeActivated(emergencySiren, socketMessage),
  tongPlacesApproveAttendancesGateway.sendEmergencySirenDeActivated(emergencySiren, socketMessage)
]);
```

### Notification Target Resolution
```typescript
// Target all original evacuation personnel
const escapeTargetUsers = await findEscapeTargetUsersByEmergencySirenId(emergencySirenId);
const notificationTargets = await findUserTokensForFCM(
  escapeTargetUsers.map(user => user.userUUID)
);

// Multi-device notification delivery
const deviceTokens = {
  android: notificationTargets.filter(user => user.deviceToken),
  apple: notificationTargets.filter(user => user.appleDeviceToken),
  web: notificationTargets.filter(user => user.webDeviceToken)
};
```

## Safety Protocols

### Termination Authorization Rules
1. **Contractor Authority**: Only contractor-level managers can terminate emergencies
2. **Role Hierarchy**: OWNER > CO_OWNER > MANAGER level access required
3. **Site Association**: Terminator must be associated with emergency site's contractor
4. **Active Emergency**: Can only terminate emergencies in "ACTIVATING" state
5. **Permission Profile**: Valid contractor permission profile required

### Evacuation Validation (Non-Force Mode)
```typescript
// Safety validation for standard termination
const evacuationValidation = {
  totalTargets: escapeTargetCount,
  evacuatedTargets: escapeTargets.filter(target => target.isEscape).length,
  pendingTargets: escapeTargets.filter(target => !target.isEscape).length,
  validForTermination: pendingTargets.length === 0
};

if (!isForce && !validForTermination) {
  throw new BadRequestException(
    `Cannot terminate: ${pendingTargets.length} personnel still not evacuated`
  );
}
```

### Force Termination Safeguards
- **Authority Level**: Requires highest contractor permissions
- **Audit Logging**: Enhanced logging for force terminations
- **Justification**: Force mode usage recorded for compliance review
- **Follow-up**: Manual verification procedures may be required

### Regulatory Compliance
- **Complete Audit Trail**: Full termination record with dual timestamps
- **Authority Documentation**: Terminator credentials and permission validation
- **Resolution Timing**: Precise termination timestamps for regulatory reporting
- **Communication Records**: FCM and WebSocket delivery confirmations
- **Personnel Accountability**: Final evacuation status for all targeted individuals

## Integration Requirements

### Prerequisites
1. **Active Emergency**: Valid emergency siren in "ACTIVATING" state
2. **Contractor Permissions**: Appropriate management-level permissions
3. **Permission Profile**: Valid contractor permission profile for audit trail
4. **Device Tokens**: FCM device tokens for resolution notifications
5. **WebSocket Connections**: Active connections for real-time broadcasting

### Related APIs
- **Emergency Activation**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Evacuation Status**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`
- **Emergency Details**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`
- **Settings Management**: Emergency siren configuration APIs

### External Dependencies
- **MongoDB**: Emergency document state updates
- **MySQL**: Permission profile validation and audit trail
- **FCM Service**: Multi-platform resolution notifications
- **WebSocket Gateway**: Real-time termination broadcasting
- **Audit Systems**: Regulatory compliance and safety record maintenance

## Code Examples

### Standard Emergency Termination
```typescript
const terminateEmergency = async (contractorId, siteId, emergencyId) => {
  const response = await fetch(
    `/v1/emergency-sirens/contractors/${contractorId}/tong-places/${siteId}/sirens/${emergencyId}`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': 'Bearer your-jwt-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        isForce: false  // Require complete evacuation
      })
    }
  );

  const result = await response.json();
  
  if (response.ok) {
    console.log("EMERGENCY TERMINATED", {
      emergencyId: result.emergencySiren._id,
      terminatedBy: result.emergencySiren.situationTerminatorName,
      terminatedAt: result.emergencySiren.terminatedAtLocal,
      evacuationTargets: result.escapeTargetCount
    });
  } else {
    console.error("TERMINATION FAILED:", result.message);
  }
  
  return result;
};
```

### Force Emergency Termination
```typescript
const forceTerminateEmergency = async (contractorId, siteId, emergencyId, reason) => {
  try {
    console.log("INITIATING FORCE TERMINATION", { emergencyId, reason });
    
    const response = await fetch(
      `/v1/emergency-sirens/contractors/${contractorId}/tong-places/${siteId}/sirens/${emergencyId}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer your-jwt-token',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          isForce: true  // Force termination regardless of evacuation status
        })
      }
    );

    const result = await response.json();
    
    if (response.ok) {
      // Log critical force termination
      console.log("EMERGENCY FORCE TERMINATED", {
        emergencyId: result.emergencySiren._id,
        terminatedBy: result.emergencySiren.situationTerminatorName,
        terminatedAt: result.emergencySiren.terminatedAtLocal,
        reason: reason,
        evacuationTargets: result.escapeTargetCount,
        WARNING: "Force termination used - verify personnel safety manually"
      });
      
      // Trigger manual safety verification procedures
      triggerPostEmergencyVerification(result.emergencySiren);
    }
    
    return result;
  } catch (error) {
    console.error("FORCE TERMINATION FAILED:", error);
    throw error;
  }
};
```

### Emergency Status Verification Before Termination
```typescript
const verifyEvacuationBeforeTermination = async (siteId, emergencyId) => {
  // Check evacuation status before termination
  const evacuationStatus = await fetch(
    `/v1/emergency-sirens/tong-places/${siteId}/sirens/${emergencyId}/escape-target-users`,
    {
      headers: { 'Authorization': 'Bearer your-jwt-token' }
    }
  );
  
  const { escapeTargetUsers } = await evacuationStatus.json();
  
  const evacuationSummary = {
    total: escapeTargetUsers.length,
    evacuated: escapeTargetUsers.filter(user => user.isEscape).length,
    pending: escapeTargetUsers.filter(user => !user.isEscape).length
  };
  
  console.log("EVACUATION STATUS CHECK", evacuationSummary);
  
  if (evacuationSummary.pending > 0) {
    console.log("WARNING: Personnel still not evacuated", {
      pendingEvacuation: escapeTargetUsers
        .filter(user => !user.isEscape)
        .map(user => ({
          name: user.userName,
          company: user.affiliatedCompany,
          lastLocation: user.locationHistory.slice(-1)[0]
        }))
    });
    
    return { canTerminate: false, summary: evacuationSummary };
  }
  
  return { canTerminate: true, summary: evacuationSummary };
};
```

## Security Considerations

### Access Control
- **JWT Validation**: All termination requests require valid authentication
- **Role-Based Authorization**: Strict contractor-level management permissions
- **Hierarchy Validation**: Proper authority level verification for termination
- **Permission Profile**: Complete permission profile validation and audit

### Audit & Compliance
- **Dual Timestamps**: Local and UTC timestamps for regulatory compliance
- **Complete Authority Trail**: Full terminator details and permission validation
- **Force Termination Logging**: Enhanced audit trail for override situations
- **Communication Logs**: FCM and WebSocket delivery confirmation records

### Safety Validation
- **Emergency State Verification**: Confirms emergency is active before termination
- **Evacuation Status**: Validates personnel safety unless explicitly overridden
- **Authority Matching**: Ensures termination authority matches emergency contractor
- **Duplicate Prevention**: Prevents multiple termination attempts

This API provides controlled emergency situation resolution with comprehensive safety validation, regulatory compliance, and complete audit trails essential for construction industry emergency response management.