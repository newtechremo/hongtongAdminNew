# GET /emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID/siren-list

## Overview
**Critical Life-Safety API** for retrieving paginated list of emergency sirens with evacuation statistics for contractor management. This endpoint provides comprehensive emergency siren history and current evacuation progress data, essential for emergency management oversight and regulatory compliance. Used by contractor administrators to monitor emergency response effectiveness and evacuation progress.

## Technical Specification
- **Controller**: `EmergencySirensController`
- **Service Method**: `findEmergencySirenDocumentsWithAggregatedEscapeTargetCount` and `findOneSetting`
- **Route**: `GET /v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID/siren-list`
- **Version**: v1

## Authentication & Authorization
- **Authentication**: Required (`JWTUserGuard`)
- **Health Check**: Required (`HealthStatusCheckGuard`)
- **Authorization**: Role-based access control (`RoleGuard`)
- **Required Roles**:
  - **Contractor**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 0)
  - **PartnerCompany**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 1)
  - **TongPlace**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 2)

## Request Specification

### Path Parameters
```typescript
interface PathParams {
  contractorUUID: string;  // Contractor UUID (required)
  tongPlaceUUID: string;   // TongPlace UUID (required)
}
```

### Query Parameters
```typescript
interface QueryParams {
  page?: number;   // Page number (default: 1)
  count?: number;  // Items per page (default: 20)
}
```

### Validation Rules
- `contractorUUID`: Must be valid UUID v4 format
- `tongPlaceUUID`: Must be valid UUID v4 format
- `page`: Optional positive integer (default: 1)
- `count`: Optional positive integer (default: 20, max: 100)

## Response Specification

### Success Response (200 OK)
```typescript
interface FindEmergencySirensWithAggregatedEscapeTargetCountSuccessResponse {
  list: Array<FindEmergencySirenWithAggregatedEscapeTargetCountItemResponse>;
  setting: EmergencySirenSettingDefaultSuccessResponse;
  totalCount: number;
}

interface FindEmergencySirenWithAggregatedEscapeTargetCountItemResponse {
  _id: Types.ObjectId;
  contractorUUID?: string;
  tongPlaceUUID: string;
  tongPlaceName: string;
  initiatorName?: string;
  initiatorPhone?: string;
  initiatorJobTitle?: string;
  initiatorAffiliatedCompany?: string;
  initiatorUUID: string;
  initiatorPermissionProfileUUID: string;
  initiatorPermissionProfileType: PermissionProfileAndAttendanceInfoType;
  accidentStateName: string;          // Emergency status (Korean)
  accidentState: number;              // Emergency status code
  accidentLocationDescription?: string;
  accidentLocation?: PointDocument;
  situationTerminatorName?: string;
  situationTerminatorPhone?: string;
  situationTerminatorJobTitle?: string;
  situationTerminatorAffiliatedCompany?: string;
  situationTerminatorUUID?: string;
  situationTerminatorPermissionProfileUUID?: string;
  situationTerminatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
  initiatedAtLocal: Date;
  initiatedAtUTC: Date;
  terminatedAtLocal?: Date;
  terminatedAtUTC?: Date;
  totalTargetCount: number;           // Total evacuation targets
  evacueeCount: number;               // Successfully evacuated count
  NonEvacueeCount: number;            // Not yet evacuated count
  createdAt: Date;
  updatedAt: Date;
}

interface EmergencySirenSettingDefaultSuccessResponse {
  _id: Types.ObjectId;
  contractorUUID: string;
  tongPlaceUUID: string;
  emergencyShelter: string;           // Emergency shelter location
  emergencyShelterCoordinates?: PointDocument;
  possibleInitiateStartedAt: Date;    // Emergency activation start time
  possibleInitiateEndedAt: Date;      // Emergency activation end time
  initiateMode: string;               // Emergency activation mode
  initiateModeNumber: number;         // Emergency mode number
  images?: Array<FileResponse>;       // Emergency shelter images
  createdAt: Date;
  updatedAt: Date;
}
```

### Emergency States
- **AccidentState.Activating (1)**: Emergency is currently active
- **AccidentState.Deactivated (0)**: Emergency has been resolved/terminated

### Error Responses
- **400 Bad Request**: Invalid contractor/TongPlace UUID or parameter validation failure
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Insufficient role permissions for contractor/TongPlace access
- **404 Not Found**: Contractor or TongPlace does not exist

## Business Logic Flow

### Primary Process
1. **Parameter Validation**
   - Validate contractor and TongPlace UUID formats
   - Parse pagination parameters (page, count)
   - Set default values for optional parameters

2. **Authorization Check**
   - Verify user has management access to contractor
   - Check role permissions across contractor/partner company/TongPlace hierarchy
   - Validate user's role strength meets requirements

3. **Emergency Siren Settings Retrieval**
   - Fetch current emergency siren settings for TongPlace
   - Include emergency shelter configuration and activation windows
   - Provide settings context for emergency management

4. **Emergency Siren List Aggregation**
   - Query MongoDB for emergency sirens with evacuation statistics
   - Calculate total/evacuated/non-evacuated counts for each emergency
   - Apply pagination to results
   - Sort by creation date (most recent first)

5. **Response Composition**
   - Combine emergency siren list with settings
   - Include pagination metadata (totalCount)
   - Format timestamps and evacuation statistics

## Database Operations

### MongoDB Aggregation Pipeline
```typescript
// Emergency sirens with evacuation statistics
const { emergencySirenDocuments, totalCount } = 
  await executeOperationWithTransaction(async (session) => {
    return await this.emergencySirensService
      .findEmergencySirenDocumentsWithAggregatedEscapeTargetCount(
        new FindEmergencySirensDto({
          contractorUUID,
          tongPlaceUUID,
          page,
          count
        }),
        session
      );
  });

// Emergency siren settings
const setting = await this.emergencySirensService.findOneSetting(
  new FindEmergencySirenSettingDto({
    contractorUUID,
    tongPlaceUUID
  })
);
```

### Aggregation Pipeline Components
- **Join**: Emergency sirens with evacuation target collections
- **Group**: Count evacuation statistics by emergency
- **Sort**: Recent emergencies first
- **Paginate**: Apply page and count limits
- **Project**: Format response fields

## Dependencies

### Internal Services
- `EmergencySirensService`: Emergency siren management and aggregation
- `RoleGuard`: Multi-level authorization validation
- `JWTUserGuard`: User authentication
- `executeOperationWithTransaction`: MongoDB transaction handling

### External Dependencies
- **MongoDB**: Emergency siren and evacuation data storage
- **Redis**: Authentication session management
- **WebSocket**: Real-time updates integration

## Security Considerations

### Role-Based Access Control
- Hierarchical role validation across contractor/partner company/TongPlace
- Management-level access required for emergency siren oversight
- Cross-organizational data access prevention

### Emergency Data Security
- Sensitive emergency information restricted by role permissions
- Evacuation statistics protected by organizational membership
- Audit trail maintained for emergency data access

### Performance Security
- Pagination limits prevent data dumping attacks
- Query optimization prevents database overload
- Rate limiting through health status checks

## Performance Characteristics

### Aggregation Optimization
- **Indexed Queries**: Optimized lookups on contractorUUID and tongPlaceUUID
- **Efficient Aggregation**: MongoDB aggregation pipeline for evacuation statistics
- **Pagination**: Controlled result set sizes for performance

### Caching Strategy
- **Settings Caching**: Emergency siren settings cached for frequent access
- **Statistics Caching**: Short-term caching of evacuation statistics
- **Query Optimization**: Indexed fields for fast emergency siren lookups

## Usage Examples

### cURL Request
```bash
curl -X GET \
  "https://api.hongtong.com/v1/emergency-sirens/contractors/12345678-1234-1234-1234-123456789abc/tong-places/87654321-4321-4321-4321-cba987654321/siren-list?page=1&count=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### TypeScript Client
```typescript
interface EmergencySirenListRequest {
  contractorUUID: string;
  tongPlaceUUID: string;
  page?: number;
  count?: number;
}

async function getEmergencySirenList(
  request: EmergencySirenListRequest
): Promise<FindEmergencySirensWithAggregatedEscapeTargetCountSuccessResponse> {
  const queryParams = new URLSearchParams({
    ...(request.page && { page: request.page.toString() }),
    ...(request.count && { count: request.count.toString() })
  });
  
  const response = await fetch(
    `/v1/emergency-sirens/contractors/${request.contractorUUID}/tong-places/${request.tongPlaceUUID}/siren-list?${queryParams}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  if (!response.ok) {
    throw new Error(`Emergency siren list retrieval failed: ${response.status}`);
  }
  
  return await response.json();
}

// Emergency management dashboard integration
class EmergencyManagementDashboard {
  async loadEmergencyHistory(contractorUUID: string, tongPlaceUUID: string) {
    try {
      const result = await getEmergencySirenList({
        contractorUUID,
        tongPlaceUUID,
        page: 1,
        count: 20
      });
      
      this.displayEmergencyHistory(result.list);
      this.displayEmergencySettings(result.setting);
      this.displayPagination(result.totalCount, 20);
    } catch (error) {
      console.error('Failed to load emergency history:', error);
      this.showErrorMessage('Unable to load emergency data');
    }
  }
  
  displayEmergencyHistory(emergencies: any[]) {
    emergencies.forEach(emergency => {
      const evacuationProgress = (emergency.evacueeCount / emergency.totalTargetCount) * 100;
      console.log(`Emergency ${emergency._id}: ${evacuationProgress.toFixed(1)}% evacuated`);
      
      if (emergency.accidentState === 1) {
        console.log(`🚨 ACTIVE: ${emergency.NonEvacueeCount} still need evacuation`);
      }
    });
  }
}
```

### Response Example
```json
{
  "list": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "contractorUUID": "12345678-1234-1234-1234-123456789abc",
      "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
      "tongPlaceName": "서울 신축 현장",
      "initiatorName": "김관리자",
      "initiatorPhone": "010-1234-5678",
      "initiatorJobTitle": "안전관리자",
      "initiatorAffiliatedCompany": "ABC건설",
      "initiatorUUID": "initiator-uuid-1234",
      "initiatorPermissionProfileUUID": "profile-uuid-5678",
      "initiatorPermissionProfileType": "ContractorPermissionProfile",
      "accidentStateName": "상황종료",
      "accidentState": 0,
      "accidentLocationDescription": "3동 5층 작업장",
      "accidentLocation": {
        "lat": 37.5665,
        "lng": 126.9780
      },
      "situationTerminatorName": "박반장",
      "situationTerminatorJobTitle": "작업반장",
      "initiatedAtLocal": "2024-08-24T10:30:00.000Z",
      "initiatedAtUTC": "2024-08-24T10:30:00.000Z",
      "terminatedAtLocal": "2024-08-24T11:15:00.000Z",
      "terminatedAtUTC": "2024-08-24T11:15:00.000Z",
      "totalTargetCount": 25,
      "evacueeCount": 25,
      "NonEvacueeCount": 0,
      "createdAt": "2024-08-24T10:30:00.000Z",
      "updatedAt": "2024-08-24T11:15:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "contractorUUID": "12345678-1234-1234-1234-123456789abc",
      "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
      "tongPlaceName": "서울 신축 현장",
      "initiatorName": "이안전",
      "initiatorPhone": "010-2345-6789",
      "initiatorJobTitle": "현장소장",
      "accidentStateName": "발동중",
      "accidentState": 1,
      "initiatedAtLocal": "2024-08-24T14:20:00.000Z",
      "initiatedAtUTC": "2024-08-24T14:20:00.000Z",
      "totalTargetCount": 32,
      "evacueeCount": 28,
      "NonEvacueeCount": 4,
      "createdAt": "2024-08-24T14:20:00.000Z",
      "updatedAt": "2024-08-24T14:35:00.000Z"
    }
  ],
  "setting": {
    "_id": "setting-id-123",
    "contractorUUID": "12345678-1234-1234-1234-123456789abc",
    "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
    "emergencyShelter": "동측 비상대피소",
    "emergencyShelterCoordinates": {
      "lat": 37.5670,
      "lng": 126.9785
    },
    "possibleInitiateStartedAt": "2024-08-24T07:00:00.000Z",
    "possibleInitiateEndedAt": "2024-08-24T18:00:00.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "createdAt": "2024-08-20T09:00:00.000Z",
    "updatedAt": "2024-08-22T15:30:00.000Z"
  },
  "totalCount": 15
}
```

## Safety Compliance Notes

### Life-Safety Criticality
- **Emergency Oversight**: Provides comprehensive emergency response monitoring
- **Evacuation Analytics**: Tracks evacuation effectiveness and response times
- **Safety Compliance**: Maintains historical record for safety audits

### Emergency Management Integration
- **Response Analysis**: Historical data for improving emergency response procedures
- **Evacuation Metrics**: Statistical analysis of evacuation performance
- **Compliance Reporting**: Data for regulatory safety reporting requirements
- **Continuous Improvement**: Performance metrics for emergency preparedness enhancement

### Regulatory Compliance
- Supports workplace safety documentation requirements
- Provides emergency response audit trail for regulatory inspections
- Enables safety performance reporting to authorities
- Maintains compliance with construction site safety standards

## Emergency Dashboard Integration

### Real-Time Monitoring
```typescript
// Emergency dashboard with live updates
class EmergencyDashboard {
  private refreshInterval: NodeJS.Timeout | null = null;
  
  startMonitoring(contractorUUID: string, tongPlaceUUID: string) {
    this.refreshInterval = setInterval(async () => {
      try {
        const data = await getEmergencySirenList({
          contractorUUID,
          tongPlaceUUID,
          page: 1,
          count: 5 // Recent emergencies only
        });
        
        this.updateEmergencyStatus(data.list);
        this.checkForActiveEmergencies(data.list);
      } catch (error) {
        console.error('Dashboard update failed:', error);
      }
    }, 30000); // Update every 30 seconds
  }
  
  private updateEmergencyStatus(emergencies: any[]) {
    const activeEmergencies = emergencies.filter(e => e.accidentState === 1);
    
    if (activeEmergencies.length > 0) {
      this.showEmergencyAlert(activeEmergencies);
    }
    
    this.displayEvacuationProgress(emergencies);
  }
  
  private showEmergencyAlert(activeEmergencies: any[]) {
    activeEmergencies.forEach(emergency => {
      const evacuationRate = (emergency.evacueeCount / emergency.totalTargetCount) * 100;
      console.log(`🚨 ACTIVE EMERGENCY: ${emergency.NonEvacueeCount} personnel need evacuation (${evacuationRate.toFixed(1)}% complete)`);
    });
  }
}
```

## Error Handling

### Authorization Errors
- Clear error messages for insufficient role permissions
- Hierarchical access validation with specific error details
- Cross-organizational access prevention

### Data Integrity
- Validation of contractor and TongPlace relationship
- Emergency siren data consistency checks
- Evacuation statistics accuracy validation

---

**Status**: ✅ Verified  
**Priority**: Critical - Life Safety System  
**Last Updated**: 2024-08-24  
**API Version**: v1