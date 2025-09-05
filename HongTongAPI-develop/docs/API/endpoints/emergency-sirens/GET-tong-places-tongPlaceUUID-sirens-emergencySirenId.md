# GET /emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId

## Overview
**Critical Life-Safety API** for retrieving emergency siren status by specific ID. This endpoint provides real-time state information about active emergency situations, enabling immediate response coordination and evacuation monitoring. Essential for emergency response protocols and safety compliance.

## Technical Specification
- **Controller**: `EmergencySirensController`
- **Service Method**: `getEmergencySirenDocumentForCheckState`
- **Route**: `GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId`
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
  tongPlaceUUID: string;      // TongPlace UUID (required)
  emergencySirenId: string;   // Emergency siren ObjectId (required)
}
```

### Validation Rules
- `tongPlaceUUID`: Must be valid UUID v4 format
- `emergencySirenId`: Must be valid MongoDB ObjectId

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

### Emergency State Codes
- **AccidentState.Activating**: Emergency siren is actively broadcasting
- **AccidentState.Deactivated**: Emergency situation resolved/terminated

### Error Responses
- **400 Bad Request**: Invalid parameters or emergency siren not found
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Insufficient role permissions
- **404 Not Found**: TongPlace or emergency siren does not exist

## Business Logic Flow

### Primary Process
1. **Parameter Validation**
   - Validate `tongPlaceUUID` format (UUID v4)
   - Validate `emergencySirenId` format (MongoDB ObjectId)
   - Convert string ID to MongoDB ObjectId type

2. **Authorization Check**
   - Verify user has access to specified TongPlace
   - Check role permissions for emergency siren access
   - Validate user's role hierarchy strength

3. **Emergency Siren Retrieval**
   - Query MongoDB for emergency siren document
   - Filter by `tongPlaceUUID` and `emergencySirenId`
   - Return current state information

4. **Response Processing**
   - Convert MongoDB document to JSON format
   - Return null if no emergency siren found
   - Include essential state information for emergency response

## Database Operations

### MongoDB Query
```typescript
// Emergency siren document lookup
const emergencySiren = await this.emergencySirensService
  .getEmergencySirenDocumentForCheckState(
    new GetEmergencySirenForStateCheckDto({ 
      tongPlaceUUID, 
      emergencySirenId 
    })
  );
```

### Data Access Pattern
- **Collection**: `emergency_sirens`
- **Query Type**: Single document retrieval
- **Indexes Used**: `tongPlaceUUID`, `_id`

## Dependencies

### Internal Services
- `EmergencySirensService`: Core emergency siren operations
- `RoleGuard`: Authorization validation
- `JWTUserGuard`: Authentication validation

### External Dependencies
- **MongoDB**: Emergency siren document storage
- **Redis**: Session management and caching

## Security Considerations

### Authentication Security
- JWT token validation ensures user identity
- Health status check prevents system overload
- Role-based access prevents unauthorized emergency data access

### Data Protection
- Emergency siren data access restricted by TongPlace membership
- Sensitive emergency information filtered by user permissions
- Real-time state information protected from unauthorized access

### Emergency Response Security
- Prevents false emergency state reporting
- Ensures only authorized personnel can view active emergencies
- Maintains audit trail of emergency data access

## Performance Characteristics

### Caching Strategy
- **No caching**: Real-time emergency state requires live data
- **MongoDB Direct Query**: Ensures most current emergency status
- **Minimal Response Time**: Critical for emergency response

### Optimization Notes
- Indexed queries for fast emergency siren lookup
- Lightweight response payload for quick transmission
- Direct document access without complex aggregations

## Usage Examples

### cURL Request
```bash
curl -X GET \
  "https://api.hongtong.com/v1/emergency-sirens/tong-places/12345678-1234-1234-1234-123456789abc/sirens/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### TypeScript Client
```typescript
interface EmergencySirenStateRequest {
  tongPlaceUUID: string;
  emergencySirenId: string;
}

async function getEmergencySirenState(
  request: EmergencySirenStateRequest
): Promise<GetEmergencySirenForStateSuccessResponse> {
  const response = await fetch(
    `/v1/emergency-sirens/tong-places/${request.tongPlaceUUID}/sirens/${request.emergencySirenId}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  if (!response.ok) {
    throw new Error(`Emergency siren state check failed: ${response.status}`);
  }
  
  return await response.json();
}
```

### Response Example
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

## Safety Compliance Notes

### Life-Safety Criticality
- **Emergency Response**: Provides real-time emergency status for evacuation coordination
- **Safety Monitoring**: Enables continuous monitoring of active emergency situations
- **Compliance Requirement**: Essential for workplace safety regulations and emergency protocols

### Emergency Response Integration
- Real-time status updates support emergency response teams
- Critical for evacuation progress monitoring
- Enables immediate emergency state verification
- Supports emergency communication systems

### Regulatory Compliance
- Meets workplace safety monitoring requirements
- Provides audit trail for emergency response activities
- Ensures emergency state transparency for safety officials
- Supports incident reporting and documentation

## Error Handling

### Emergency-Specific Errors
- Validates emergency siren exists and is accessible
- Handles cases where emergency may be resolved/terminated
- Provides clear error messages for emergency response teams

### System Reliability
- Fail-safe behavior returns null for missing emergency sirens
- Graceful error handling prevents emergency response disruption
- Maintains system availability during critical emergency situations

---

**Status**: ✅ Verified  
**Priority**: Critical - Life Safety System  
**Last Updated**: 2024-08-24  
**API Version**: v1