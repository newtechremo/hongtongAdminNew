# Emergency Evacuation Personnel Tracking API

**GET** `/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`

## Overview

**CRITICAL LIFE SAFETY SYSTEM** - This API provides real-time tracking of all personnel requiring evacuation during active emergency situations. It delivers comprehensive evacuation status monitoring, location tracking, and personnel accountability essential for emergency response coordination and regulatory compliance in construction environments.

## Business Context

### Safety Priority Classification
- **Priority Level**: CRITICAL - Life Safety System
- **Response Time**: Real-time (immediate data access)
- **Impact**: Personnel safety monitoring and evacuation coordination
- **Regulatory Compliance**: Emergency response accountability requirements
- **Integration**: Emergency management systems, safety coordination protocols

### Emergency Personnel Tracking Workflow
1. **Personnel Identification**: Lists all individuals present during emergency activation
2. **Evacuation Status Monitoring**: Real-time tracking of evacuation completion
3. **Location Tracking**: GPS coordinate monitoring for evacuation routing
4. **Company Organization**: Personnel grouped by contractor/partner company affiliations
5. **Contact Information Access**: Emergency contact details for coordination
6. **Regulatory Documentation**: Complete personnel accountability for compliance reporting

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTUserGuard`

### Authorization Requirements
- **Role Guard**: `RoleGuard` with site-level permissions
- **Health Check**: Must pass `HealthStatusCheckGuard`
- **Emergency Siren Guard**: Active emergency validation
- **Site Access**: Must have appropriate access to the construction site

### Permission Matrix
```typescript
TongPlace: {
  roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
  hierarchyStrength: 0  // All site personnel can view evacuation status
}
```

### Access Control Validation
- User must have valid site access permissions
- Emergency siren must be active and valid
- Site must exist and be accessible to requesting user
- Real-time access during active emergency situations

## Request Specification

### URL Parameters
```typescript
{
  tongPlaceUUID: string;         // Construction site UUID with active emergency
  emergencySirenId: string;      // MongoDB ObjectId of active emergency siren
}
```

### Query Parameters
```typescript
{
  page?: number;                 // Page number for pagination (default: 1)
  count?: number;                // Items per page (default: 20, max: 100)
}
```

### Pagination Support
- **Default Page Size**: 20 personnel records
- **Maximum Page Size**: 100 personnel records
- **Page Numbering**: 1-based pagination
- **Total Count**: Included in response for UI pagination

## Response Specification

### Success Response (200)
```typescript
{
  escapeTargetUsers: Array<{
    _id: ObjectId;                        // MongoDB evacuation record ID
    emergencySiren: ObjectId;             // Reference to emergency siren document
    tongPlaceUUID: string;                // Construction site identifier
    contractorUUID?: string;              // Contractor UUID (if contractor employee)
    partnerCompanyUUID?: string;          // Partner company UUID (if partner employee)
    
    // Personnel Information
    userUUID: string;                     // User identifier
    userName: string;                     // Full name of personnel
    phone: string;                        // Emergency contact phone number
    jobTitle: string;                     // Job title/position
    affiliatedCompany: string;            // Company affiliation name
    role: USER_TYPE;                      // User role within organization
    permissionProfileUUID: string;        // Permission profile identifier
    permissionProfileType: PermissionProfileType; // Profile type (Contractor/PartnerCompany/TongPlace)
    
    // Attendance Information
    attendanceAtLocal: Date;              // Check-in time (site timezone)
    attendanceAtUTC: Date;                // Check-in time (UTC)
    
    // Evacuation Status
    isEscape: boolean;                    // Evacuation completion status
    escapedAtLocal?: Date;                // Evacuation time (site timezone) - only if evacuated
    escapedAtUTC?: Date;                  // Evacuation time (UTC) - only if evacuated
    
    // Location Tracking
    locationHistory: Array<{              // GPS location tracking history
      type: "Point";
      coordinates: [longitude, latitude]; // WGS84 coordinates
      timestamp: Date;                    // Location update timestamp
    }>;
    
    // Audit Fields
    createdAt: Date;                      // Record creation timestamp
    updatedAt: Date;                      // Last update timestamp
  }>;
  
  // Pagination Information
  totalCount: number;                     // Total personnel requiring evacuation
  currentPage: number;                    // Current page number
  totalPages: number;                     // Total available pages
  hasNextPage: boolean;                   // More pages available
  hasPreviousPage: boolean;               // Previous pages available
}
```

### Evacuation Status Values
| Status | Field Value | Description |
|--------|-------------|-------------|
| **Not Evacuated** | `isEscape: false` | Personnel still requires evacuation |
| **Evacuated** | `isEscape: true` | Personnel successfully evacuated |
| **Location Unknown** | `locationHistory: []` | No GPS coordinates available |
| **Location Tracked** | `locationHistory: [...]` | Active GPS tracking available |

### Personnel Organization Types
| Type | Description | Permission Level |
|------|-------------|------------------|
| **Contractor** | Main contractor employees | Full site access |
| **Partner Company** | Subcontractor employees | Limited site access |
| **TongPlace** | Site-specific personnel | Site-specific access |

## Technical Implementation

### Data Retrieval Process

1. **Emergency Validation**
   - Confirms emergency siren exists and is active
   - Validates requesting user has appropriate site permissions
   - Checks emergency state is "ACTIVATING"

2. **Personnel Query Execution**
   ```typescript
   const escapeTargets = await EmergencySirenTargetUsersService
     .findEscapeTargetUserByEmergencySirenId(emergencySirenId, session);
   ```

3. **Data Enrichment**
   - Populates user profile information
   - Retrieves current location coordinates
   - Calculates evacuation status and timing
   - Organizes personnel by company affiliation

4. **Pagination Processing**
   - Applies page and count parameters
   - Calculates total pages and navigation flags
   - Returns structured pagination metadata

### MongoDB Query Optimization
```typescript
// Efficient evacuation target retrieval
const escapeTargetsPipeline = [
  { $match: { emergencySiren: emergencySirenId } },
  { $lookup: {
    from: 'users',
    localField: 'userUUID', 
    foreignField: 'uuid',
    as: 'userDetails'
  }},
  { $addFields: {
    evacuationDuration: {
      $cond: {
        if: '$isEscape',
        then: { $subtract: ['$escapedAtUTC', '$attendanceAtUTC'] },
        else: null
      }
    }
  }},
  { $sort: { updatedAt: -1 } },
  { $skip: (page - 1) * count },
  { $limit: count }
];
```

### Real-Time Data Consistency
- **Session Management**: MongoDB session-based consistency
- **Location Updates**: Real-time GPS coordinate synchronization  
- **Status Changes**: Immediate evacuation status updates
- **Concurrent Access**: Multi-user access with data integrity

## Safety Protocols

### Personnel Accountability
1. **Complete Personnel Listing**: All site personnel during emergency activation
2. **Real-Time Status Updates**: Live evacuation status monitoring
3. **Location Tracking**: GPS-based personnel location monitoring
4. **Contact Information**: Emergency contact details readily accessible
5. **Company Organization**: Personnel grouped by organizational affiliation

### Evacuation Monitoring
```typescript
// Evacuation status analysis
const evacuationAnalysis = {
  totalPersonnel: escapeTargetUsers.length,
  evacuatedCount: escapeTargetUsers.filter(user => user.isEscape).length,
  pendingEvacuation: escapeTargetUsers.filter(user => !user.isEscape).length,
  evacuationRate: (evacuatedCount / totalPersonnel) * 100,
  lastUpdate: Math.max(...escapeTargetUsers.map(user => user.updatedAt))
};
```

### Location Tracking Analysis
```typescript
// Location-based safety assessment
const locationAnalysis = escapeTargetUsers.map(user => ({
  userUUID: user.userUUID,
  userName: user.userName,
  hasLocation: user.locationHistory.length > 0,
  lastKnownLocation: user.locationHistory.slice(-1)[0],
  locationUpdateAge: user.locationHistory.length > 0 ? 
    Date.now() - user.locationHistory.slice(-1)[0].timestamp : null,
  isLocationRecent: locationUpdateAge < 300000  // Within 5 minutes
}));
```

### Critical Personnel Identification
```typescript
// Identify personnel requiring immediate attention
const criticalPersonnel = escapeTargetUsers.filter(user => {
  const hasNoRecentLocation = user.locationHistory.length === 0 ||
    (Date.now() - user.locationHistory.slice(-1)[0].timestamp) > 600000; // 10+ minutes old
  const notEvacuated = !user.isEscape;
  const isHighRisk = hasNoRecentLocation && notEvacuated;
  
  return isHighRisk;
});
```

## Integration Requirements

### Prerequisites
1. **Active Emergency**: Valid emergency siren in "ACTIVATING" state
2. **Site Permissions**: Appropriate access to construction site
3. **MongoDB Access**: Emergency evacuation target document access
4. **Location Services**: GPS coordinate tracking system
5. **Real-Time Updates**: WebSocket or polling for status changes

### Related APIs
- **Emergency Activation**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Emergency Termination**: `PATCH /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`
- **Location Updates**: `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations`
- **Evacuation Status**: `PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state`

### External Dependencies
- **MongoDB**: Evacuation target document storage and retrieval
- **MySQL**: User profile and permission validation
- **GPS Services**: Location coordinate tracking and updates
- **Real-Time Services**: WebSocket for live status updates
- **Mobile Apps**: Location reporting from evacuation personnel

## Code Examples

### Basic Personnel Tracking
```typescript
const trackEvacuationPersonnel = async (siteId, emergencyId) => {
  const response = await fetch(
    `/v1/emergency-sirens/tong-places/${siteId}/sirens/${emergencyId}/escape-target-users`,
    {
      headers: {
        'Authorization': 'Bearer your-jwt-token'
      }
    }
  );
  
  const { escapeTargetUsers, totalCount } = await response.json();
  
  console.log("EVACUATION PERSONNEL STATUS", {
    totalPersonnel: totalCount,
    evacuated: escapeTargetUsers.filter(user => user.isEscape).length,
    pending: escapeTargetUsers.filter(user => !user.isEscape).length,
    evacuationRate: `${(escapeTargetUsers.filter(user => user.isEscape).length / totalCount * 100).toFixed(1)}%`
  });
  
  return escapeTargetUsers;
};
```

### Paginated Personnel Retrieval
```typescript
const getAllEvacuationPersonnel = async (siteId, emergencyId) => {
  let allPersonnel = [];
  let currentPage = 1;
  let hasMorePages = true;
  
  while (hasMorePages) {
    const response = await fetch(
      `/v1/emergency-sirens/tong-places/${siteId}/sirens/${emergencyId}/escape-target-users?page=${currentPage}&count=50`,
      {
        headers: { 'Authorization': 'Bearer your-jwt-token' }
      }
    );
    
    const data = await response.json();
    allPersonnel.push(...data.escapeTargetUsers);
    
    hasMorePages = data.hasNextPage;
    currentPage++;
  }
  
  console.log(`Retrieved complete personnel list: ${allPersonnel.length} individuals`);
  return allPersonnel;
};
```

### Critical Personnel Identification
```typescript
const identifyCriticalPersonnel = async (siteId, emergencyId) => {
  const personnel = await trackEvacuationPersonnel(siteId, emergencyId);
  
  const criticalCases = personnel.filter(person => {
    const noRecentLocation = person.locationHistory.length === 0 ||
      (Date.now() - new Date(person.locationHistory.slice(-1)[0].timestamp).getTime()) > 300000;
    
    return !person.isEscape && noRecentLocation;
  });
  
  if (criticalCases.length > 0) {
    console.log("CRITICAL: Personnel requiring immediate attention", 
      criticalCases.map(person => ({
        name: person.userName,
        company: person.affiliatedCompany,
        phone: person.phone,
        lastSeen: person.locationHistory.length > 0 ? 
          person.locationHistory.slice(-1)[0].timestamp : "No location data",
        checkInTime: person.attendanceAtLocal
      }))
    );
    
    // Trigger emergency response escalation
    await escalateEmergencyResponse(criticalCases);
  }
  
  return criticalCases;
};
```

### Real-Time Status Monitoring
```typescript
const monitorEvacuationProgress = async (siteId, emergencyId) => {
  const startTime = Date.now();
  const monitoringInterval = 30000; // 30 seconds
  
  const monitor = async () => {
    try {
      const personnel = await trackEvacuationPersonnel(siteId, emergencyId);
      const status = {
        timestamp: new Date().toISOString(),
        elapsed: Math.floor((Date.now() - startTime) / 1000),
        total: personnel.length,
        evacuated: personnel.filter(p => p.isEscape).length,
        pending: personnel.filter(p => !p.isEscape).length,
        criticalCases: personnel.filter(p => 
          !p.isEscape && 
          (p.locationHistory.length === 0 || 
           Date.now() - new Date(p.locationHistory.slice(-1)[0].timestamp).getTime() > 300000)
        ).length
      };
      
      console.log("EVACUATION PROGRESS UPDATE", status);
      
      // Check completion
      if (status.pending === 0) {
        console.log("ALL PERSONNEL EVACUATED - Emergency can be safely terminated");
        return true; // Stop monitoring
      }
      
      // Alert for critical cases
      if (status.criticalCases > 0) {
        console.warn(`ALERT: ${status.criticalCases} personnel need immediate attention`);
      }
      
      return false; // Continue monitoring
    } catch (error) {
      console.error("Evacuation monitoring error:", error);
      return false;
    }
  };
  
  // Start monitoring loop
  const monitoringLoop = setInterval(async () => {
    const isComplete = await monitor();
    if (isComplete) {
      clearInterval(monitoringLoop);
    }
  }, monitoringInterval);
  
  // Initial status check
  await monitor();
  
  return monitoringLoop;
};
```

## Security Considerations

### Access Control
- **JWT Authentication**: All requests require valid authentication tokens
- **Site-Level Authorization**: Appropriate site access permissions required
- **Emergency State Validation**: Active emergency siren required for access
- **Role-Based Access**: Different permission levels for different user types

### Data Privacy
- **Personal Information**: Personnel records include sensitive contact details
- **Location Privacy**: GPS coordinates tracked during emergency situations
- **Company Information**: Organizational affiliations and roles disclosed
- **Audit Trail**: All access logged for security and compliance purposes

### Real-Time Data Protection
- **Session Management**: Secure MongoDB session handling
- **Data Consistency**: Transaction-based data integrity
- **Concurrent Access**: Safe multi-user access patterns
- **Error Handling**: Graceful failure modes without data exposure

This API provides essential personnel accountability and evacuation monitoring capabilities critical for construction site emergency response, ensuring comprehensive safety oversight and regulatory compliance during life-threatening situations.