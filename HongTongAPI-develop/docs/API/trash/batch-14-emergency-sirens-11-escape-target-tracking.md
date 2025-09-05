# Emergency Response Personnel Tracking API

**API Endpoint**: `GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`  
**API Name**: Emergency response tracking  
**Category**: Emergency Safety Systems  
**Priority**: Critical  
**Last Updated**: 2025-08-22

## Overview

Retrieves comprehensive real-time tracking data for evacuation target users during active emergency situations. This API provides emergency coordinators and first responders with critical situational awareness including personnel locations, evacuation status, and response progress across the entire construction site.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication validation
  - `RoleGuard` - Role-based access control for TongPlace access

## Request Specification

### HTTP Method
```
GET
```

### Route Pattern
```
/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | Yes | UUID of the construction site |
| `emergencySirenId` | string | Yes | MongoDB ObjectId of the emergency siren |

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for user authentication |

### Query Parameters

| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `status` | string | No | Filter by evacuation status | All statuses |
| `organizationType` | string | No | Filter by organization type | All types |
| `lastLocationTime` | string | No | Filter by last location update time | No filter |
| `page` | number | No | Page number for pagination | 1 |
| `limit` | number | No | Number of results per page | 50 |

#### Query Parameter Details

- **status**: Filter by evacuation status ("evacuating", "safe", "missing", "needs_assistance")
- **organizationType**: Filter by organization ("contractor", "partner_company", "tong_place")
- **lastLocationTime**: ISO timestamp to filter users by recent location updates
- **page**: Pagination page number (1-based)
- **limit**: Maximum results per page (1-100)

## Response Specification

### Success Response (200 OK)

```typescript
{
  emergencyContext: {
    emergencySirenId: string;              // Emergency siren MongoDB ObjectId
    tongPlaceUUID: string;                 // Construction site UUID
    emergencyStatus: string;               // Current emergency status
    initiatedAt: string;                   // Emergency initiation timestamp
    emergencyType: string;                 // Type of emergency
    emergencyLocation: {
      latitude: number;                    // Emergency GPS coordinates
      longitude: number;
    };
    estimatedAffectedCount: number;        // Initially estimated affected personnel
  };
  escapeTargetUsers: Array<{
    userUUID: string;                      // User unique identifier
    userName: string;                      // User's full name
    phoneNumber: string;                   // User's contact number
    organizationInfo: {
      type: string;                        // Organization type
      name: string;                        // Organization name
      uuid: string;                        // Organization UUID
      role: string;                        // User's role in organization
    };
    evacuationStatus: {
      current: string;                     // Current status (evacuating/safe/missing/needs_assistance)
      lastUpdated: string;                 // Status last update timestamp
      statusHistory: Array<{
        status: string;                    // Historical status
        timestamp: string;                 // When status changed
        updatedBy: string;                 // Who updated the status
      }>;
    };
    locationTracking: {
      lastKnownLocation: {
        latitude: number;                  // Most recent GPS coordinates
        longitude: number;
        timestamp: string;                 // Location timestamp
        accuracy: number;                  // GPS accuracy in meters
      };
      distanceFromEmergency: number;       // Distance from emergency site in meters
      distanceFromSafeZone: number;        // Distance to nearest safe zone in meters
      movementPattern: {
        averageSpeed: number;              // Average movement speed in m/s
        totalDistance: number;             // Total distance traveled during evacuation
        generalDirection: string;          // General evacuation direction
        lastMovementTime: string;          // Last detected movement timestamp
      };
      locationHistory: Array<{
        latitude: number;                  // Historical GPS coordinates
        longitude: number;
        timestamp: string;                 // Historical timestamp
        accuracy?: number;                 // GPS accuracy if available
      }>;
    };
    communicationStatus: {
      lastSeenOnline: string;              // Last online activity timestamp
      deviceStatus: {
        android: boolean;                  // Android device connectivity
        ios: boolean;                      // iOS device connectivity
        web: boolean;                      // Web platform connectivity
      };
      notificationStatus: {
        emergencyAlertDelivered: boolean;  // Emergency notification delivered
        lastNotificationTime: string;      // Last notification timestamp
        notificationFailures: number;      // Failed notification count
      };
      responseToEmergency: {
        acknowledged: boolean;             // User acknowledged emergency
        acknowledgedAt?: string;           // Acknowledgment timestamp
        responseMessage?: string;          // User's response message
      };
    };
    safetyInfo: {
      medicalConditions?: Array<string>;   // Known medical conditions
      emergencyContact: {
        name: string;                      // Emergency contact name
        phone: string;                     // Emergency contact number
        relationship: string;              // Relationship to user
      };
      specialNeeds?: Array<string>;        // Special evacuation needs
      lastSafetyTraining?: string;         // Last safety training date
    };
    evacuationAssignment: {
      assignedEvacuationRoute?: string;    // Assigned evacuation route
      evacuationLeader?: string;           // Assigned evacuation leader
      evacuationGroup?: string;            // Evacuation group assignment
      safeZoneAssignment?: string;         // Assigned safe zone
    };
  }>;
  aggregateStatistics: {
    totalEscapeTargets: number;            // Total evacuation targets
    statusBreakdown: {
      safe: number;                        // Users confirmed safe
      evacuating: number;                  // Users currently evacuating
      missing: number;                     // Users with unknown status
      needsAssistance: number;             // Users requiring assistance
    };
    organizationBreakdown: {
      contractor: number;                  // Contractor personnel count
      partnerCompany: number;              // Partner company personnel count
      tongPlace: number;                   // TongPlace personnel count
    };
    locationCoverage: {
      usersWithRecentLocation: number;     // Users with recent GPS updates
      usersWithoutLocation: number;        // Users without location data
      averageLocationAccuracy: number;     // Average GPS accuracy
    };
    communicationStatus: {
      onlineUsers: number;                 // Currently online users
      offlineUsers: number;                // Offline users
      acknowledgedUsers: number;           // Users who acknowledged emergency
    };
  };
  pagination: {
    currentPage: number;                   // Current page number
    totalPages: number;                    // Total available pages
    totalResults: number;                  // Total matching results
    resultsPerPage: number;                // Results shown per page
    hasNextPage: boolean;                  // Whether more pages available
    hasPreviousPage: boolean;              // Whether previous pages exist
  };
  realTimeMetadata: {
    lastUpdated: string;                   // Data last update timestamp
    dataFreshness: number;                 // Data age in seconds
    updateFrequency: string;               // How often data updates
    nextUpdateExpected: string;            // Next expected update time
  };
}
```

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
}
```

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

## Technical Implementation

### Business Logic Flow

1. **Authorization Validation**: Verifies user has access to TongPlace emergency data
2. **Emergency Context Retrieval**: Retrieves emergency siren details and status
3. **Personnel Data Aggregation**: Collects evacuation target user information
4. **Real-time Status Processing**: Processes current evacuation status and locations
5. **Communication Status Analysis**: Analyzes device connectivity and notification status
6. **Statistical Aggregation**: Computes summary statistics and breakdowns

### Data Sources Integration

- **MongoDB**: Emergency siren and location tracking data
- **MySQL**: User profiles, organizations, and permission data
- **Redis**: Real-time communication status and cache data
- **WebSocket**: Live connection status information

## Usage Examples

### Basic Emergency Personnel Tracking

```bash
curl -X GET "https://api.example.com/v1/emergency-sirens/tong-places/456e7890-e89b-12d3-a456-426614174001/sirens/64f1b2c3d4e5f6789abc1234/escape-target-users" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Filtered by Evacuation Status

```bash
curl -X GET "https://api.example.com/v1/emergency-sirens/tong-places/456e7890-e89b-12d3-a456-426614174001/sirens/64f1b2c3d4e5f6789abc1234/escape-target-users?status=missing&limit=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Organization-Specific Tracking

```bash
curl -X GET "https://api.example.com/v1/emergency-sirens/tong-places/456e7890-e89b-12d3-a456-426614174001/sirens/64f1b2c3d4e5f6789abc1234/escape-target-users?organizationType=contractor&page=2" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Business Rules & Constraints

### Emergency Response Rules

1. **Active Emergency Required**: Data only available during active emergency situations
2. **Role-Based Access**: Access restricted based on emergency response roles
3. **Real-time Updates**: Data updated in near real-time for emergency coordination
4. **Privacy Override**: Privacy restrictions overridden during active emergencies

### Data Quality Standards

1. **Location Accuracy**: GPS location data validated for accuracy and reasonableness
2. **Status Consistency**: Evacuation status updates validated for logical consistency
3. **Communication Tracking**: Device and notification status tracked comprehensively
4. **Historical Integrity**: Complete audit trail maintained for emergency response analysis

## Security Considerations

### Emergency Authorization

1. **Role Verification**: Strict verification of emergency response roles
2. **Access Logging**: Comprehensive logging of emergency data access
3. **Time-Limited Access**: Access permissions tied to active emergency duration
4. **Data Sensitivity**: Recognition of sensitive nature of emergency response data

## Performance Characteristics

### Expected Performance

- **Response Time**: < 1 second for standard queries
- **Real-time Updates**: Data freshness within 30 seconds
- **Scalability**: Support for large construction sites (1000+ personnel)
- **High Availability**: 99.9% availability during emergency situations

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

Emergency response tracking in construction environments requires coordination across multiple organizations, real-time location monitoring, and comprehensive personnel accountability. This API provides the situational awareness necessary for effective emergency response coordination.

### Emergency Management Integration

This API integrates with emergency management systems to provide real-time situational awareness for emergency coordinators, first responders, and construction site management during emergency situations.

### Future Enhancements

1. **Machine Learning Integration**: Predictive analysis for evacuation patterns and risks
2. **Drone Integration**: Integration with emergency response drone surveillance
3. **Advanced Analytics**: Historical analysis for emergency preparedness improvement
4. **Integration with External Emergency Services**: Direct integration with fire, police, and medical services