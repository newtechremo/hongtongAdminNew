# GET /emergency-sirens/tong-places/:tongPlaceUUID/sirens-in-tong-place

## Overview
**Critical Life-Safety API** for retrieving active emergency sirens within a specific TongPlace. This endpoint is essential for emergency response teams and safety monitoring systems to quickly identify ongoing emergency situations. Part of the core emergency management infrastructure for construction site safety.

## Technical Specification
- **Controller**: `EmergencySirensController`
- **Service Method**: `findOneEmergencySirenDocumentForEmergencySirenGuard`
- **Route**: `GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens-in-tong-place`
- **Version**: v1

## Authentication & Authorization
- **Authentication**: Required (`JWTUserGuard`)
- **Health Check**: Required (`HealthStatusCheckGuard`) 
- **Authorization**: Role-based access control (`RoleGuard`)
- **Required Roles**: 
  - TongPlace: `OWNER`, `CO_OWNER`, `MANAGER`, `COMMON_MEMBER`, `VIEWER`
  - Hierarchy Strength: 0

## Request Specification

### Path Parameters
```typescript
interface PathParams {
  tongPlaceUUID: string;  // TongPlace UUID (required)
}
```

### Validation Rules
- `tongPlaceUUID`: Must be valid UUID v4 format

## Response Specification

### Success Response (200 OK)
```typescript
interface GetEmergencySirenForStateSuccessResponse {
  emergencySiren: GetEmergencySirenForStateResponse | null;
}

interface GetEmergencySirenForStateResponse {
  _id: Types.ObjectId;
  contractorUUID?: string;
  tongPlaceUUID: string;
  accidentStateName: string;    // Emergency state name (Korean)
  accidentState: number;        // Emergency state code
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}
```

### Emergency States
- **Active Emergency**: Returns emergency siren document if currently active
- **No Emergency**: Returns `null` when no active emergency in TongPlace
- **State Information**: Includes current accident state and timing details

### Error Responses
- **400 Bad Request**: Invalid TongPlace UUID format
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Insufficient role permissions for TongPlace access
- **404 Not Found**: TongPlace does not exist

## Business Logic Flow

### Primary Process
1. **Parameter Validation**
   - Validate `tongPlaceUUID` format (UUID v4)
   - Ensure proper path parameter structure

2. **Authorization Check**
   - Verify user has access to specified TongPlace
   - Check role permissions (all role levels have read access)
   - Validate user's membership in TongPlace hierarchy

3. **Active Emergency Detection**
   - Query MongoDB for currently active emergency sirens
   - Filter by TongPlace UUID
   - Look for `AccidentState.Activating` status

4. **Response Processing**
   - Convert MongoDB document to JSON if found
   - Return null if no active emergency
   - Include essential emergency state information

## Database Operations

### MongoDB Query
```typescript
// Find active emergency siren in TongPlace
const emergencySiren = await this.emergencySirensService
  .findOneEmergencySirenDocumentForEmergencySirenGuard(
    params.tongPlaceUUID
  );
```

### Query Logic
- **Collection**: `emergency_sirens`
- **Filter**: Active emergencies (`accidentState: AccidentState.Activating`)
- **Scope**: Limited to specified TongPlace
- **Sort**: Most recent emergency if multiple exist

## Dependencies

### Internal Services
- `EmergencySirensService`: Emergency siren management operations
- `RoleGuard`: Role-based authorization
- `JWTUserGuard`: User authentication
- `HealthStatusCheckGuard`: System health validation

### External Dependencies
- **MongoDB**: Emergency siren document storage
- **Redis**: Session management and authorization caching

## Security Considerations

### Access Control
- Role-based authorization ensures proper emergency data access
- TongPlace membership validation prevents cross-site data leakage
- All role levels can access emergency state for safety reasons

### Emergency Response Security
- Real-time emergency state prevents stale emergency information
- Secure emergency data access maintains response integrity
- Prevents unauthorized emergency state manipulation

### Data Protection
- Emergency information filtered by user's TongPlace access
- Sensitive emergency details protected by role permissions
- Audit trail maintained for emergency data access

## Performance Characteristics

### Real-Time Requirements
- **No Caching**: Emergency state must be real-time
- **Direct MongoDB Query**: Ensures current emergency status
- **Fast Response**: Critical for emergency response timing

### Optimization Notes
- Indexed queries on `tongPlaceUUID` and `accidentState`
- Minimal data payload for quick emergency state checks
- Efficient single-document lookup for active emergencies

## Usage Examples

### cURL Request
```bash
curl -X GET \
  "https://api.hongtong.com/v1/emergency-sirens/tong-places/12345678-1234-1234-1234-123456789abc/sirens-in-tong-place" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### TypeScript Client
```typescript
interface EmergencyCheckRequest {
  tongPlaceUUID: string;
}

async function checkActiveEmergencyInTongPlace(
  request: EmergencyCheckRequest
): Promise<GetEmergencySirenForStateSuccessResponse> {
  const response = await fetch(
    `/v1/emergency-sirens/tong-places/${request.tongPlaceUUID}/sirens-in-tong-place`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  if (!response.ok) {
    throw new Error(`Emergency check failed: ${response.status}`);
  }
  
  return await response.json();
}

// Usage in emergency monitoring system
async function monitorEmergencyState(tongPlaceUUID: string) {
  try {
    const result = await checkActiveEmergencyInTongPlace({ tongPlaceUUID });
    
    if (result.emergencySiren) {
      // Active emergency detected
      console.log(`EMERGENCY ACTIVE: ${result.emergencySiren.accidentStateName}`);
      initiateEmergencyResponse(result.emergencySiren);
    } else {
      // No active emergency
      console.log('No active emergency in TongPlace');
    }
  } catch (error) {
    console.error('Emergency monitoring error:', error);
  }
}
```

### Response Examples

#### Active Emergency Response
```json
{
  "emergencySiren": {
    "_id": "507f1f77bcf86cd799439011",
    "contractorUUID": "12345678-1234-1234-1234-123456789abc",
    "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
    "accidentStateName": "발동중",
    "accidentState": 1,
    "createdAt": "2024-08-24T09:30:00.000Z",
    "updatedAt": "2024-08-24T09:30:00.000Z",
    "deletedAt": null
  }
}
```

#### No Active Emergency Response
```json
{
  "emergencySiren": null
}
```

## Safety Compliance Notes

### Life-Safety Criticality
- **Emergency Detection**: Primary API for identifying active emergencies
- **Real-Time Monitoring**: Enables continuous emergency state surveillance
- **Response Coordination**: Critical for emergency response team deployment

### Emergency Management Integration
- **First-Line Defense**: Primary check for emergency status
- **Response Trigger**: Used to initiate emergency response protocols
- **Safety Monitoring**: Continuous monitoring of workplace safety status
- **Evacuation Coordination**: Essential for evacuation status tracking

### Regulatory Compliance
- Supports workplace safety monitoring requirements
- Enables emergency response documentation
- Provides real-time safety status for regulatory reporting
- Maintains emergency state audit trail

## Emergency Response Workflows

### Typical Integration Pattern
```typescript
// Emergency monitoring service integration
class EmergencyMonitoringService {
  async checkEmergencyStatus(tongPlaceUUID: string) {
    const response = await this.checkActiveEmergencyInTongPlace({
      tongPlaceUUID
    });
    
    if (response.emergencySiren) {
      // Trigger emergency response
      await this.activateEmergencyResponse(response.emergencySiren);
      await this.notifyEmergencyTeams(response.emergencySiren);
      await this.updateEmergencyDashboard(response.emergencySiren);
    }
  }
}
```

### Guard Usage
This endpoint is commonly used by emergency guards and middleware:
- Pre-route emergency state checks
- Emergency-specific UI component rendering
- Safety dashboard real-time updates
- Emergency notification systems

## Error Handling

### Emergency-Specific Error Handling
- Graceful handling when no emergency is active
- Proper error response for invalid TongPlace access
- System reliability during emergency situations

### Fail-Safe Behavior
- Returns `null` safely when no emergency exists
- Maintains system availability during critical situations
- Clear error messages for emergency response teams

---

**Status**: ✅ Verified  
**Priority**: Critical - Life Safety System  
**Last Updated**: 2024-08-24  
**API Version**: v1