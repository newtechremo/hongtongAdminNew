# Emergency Siren Creation API

**API Endpoint**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`  
**API Name**: Emergency siren creation  
**Category**: Emergency Safety Systems  
**Priority**: Critical  
**Last Updated**: 2025-08-22

## Overview

Creates emergency sirens for construction site safety management with real-time FCM notifications and evacuation target user tracking. This API initiates emergency response procedures by activating sirens, generating evacuation lists, and sending immediate notifications to all site personnel across contractors and partner companies.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication validation

## Request Specification

### HTTP Method
```
POST
```

### Route Pattern
```
/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | UUID of the contractor initiating the emergency |
| `tongPlaceUUID` | string (UUID v4) | Yes | UUID of the construction site where emergency occurs |

#### Path Parameter Details

- **contractorUUID**: Identifies the contractor organization responsible for emergency response
- **tongPlaceUUID**: Identifies the specific construction site requiring emergency response

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for user authentication |
| `Content-Type` | string | Yes | Must be `application/json` |

### Request Body

```typescript
{
  accidentType: string;                    // Type of emergency/accident
  accidentDescription?: string;            // Detailed description of the emergency
  location?: {
    latitude: number;                      // GPS latitude of emergency location
    longitude: number;                     // GPS longitude of emergency location
    address?: string;                      // Human-readable address
    buildingInfo?: string;                 // Building or structure information
    floorLevel?: string;                   // Floor level if applicable
  };
  severity: EmergencySeverity;             // Emergency severity level
  initiateMode: InitiateMode;             // Emergency initiation mode
  estimatedAffectedCount?: number;         // Estimated number of people affected
  emergencyContactInfo?: {
    primaryContact: string;                // Primary emergency contact
    secondaryContact?: string;             // Secondary emergency contact
    emergencyServices?: boolean;           // Whether emergency services contacted
  };
  additionalNotes?: string;                // Additional emergency information
}
```

#### Field Descriptions

**Emergency Details:**
- **accidentType**: Classification of the emergency (fire, structural collapse, medical emergency, etc.)
- **accidentDescription**: Detailed description of the situation for response coordination
- **severity**: Critical, High, Medium, Low - determines response urgency and scope

**Location Information:**
- **location.latitude/longitude**: Precise GPS coordinates for emergency response
- **location.address**: Human-readable location description
- **location.buildingInfo**: Specific building or structure details
- **location.floorLevel**: Floor or level information for multi-story structures

**Response Coordination:**
- **initiateMode**: Defines when and how the emergency response is activated
- **estimatedAffectedCount**: Helps emergency responders assess scale of response needed
- **emergencyContactInfo**: Contact information for coordination with emergency services
- **additionalNotes**: Any additional critical information for responders

### Validation Rules

1. **UUID Parameters**: Both contractorUUID and tongPlaceUUID must be valid UUID v4 format
2. **Required Fields**: accidentType, severity, and initiateMode are required
3. **GPS Coordinates**: If provided, must be valid latitude/longitude values
4. **Severity Levels**: Must match predefined emergency severity enumeration
5. **Initiate Mode**: Must match supported emergency initiation modes

## Response Specification

### Success Response (201 Created)

```typescript
{
  emergencySiren: {
    uuid: string;                          // Emergency siren UUID
    accidentState: "Activating";           // Current emergency state
    accidentStateName: "Activating";       // Human-readable state
    initiatedAt: {
      local: string;                       // Local timestamp
      utc: string;                         // UTC timestamp
    };
    initiatorUUID: string;                 // UUID of user who initiated emergency
    accidentType: string;                  // Type of emergency
    severity: string;                      // Emergency severity level
    location: {
      latitude?: number;                   // GPS coordinates
      longitude?: number;
      address?: string;
      buildingInfo?: string;
      floorLevel?: string;
    };
    tongPlaceUUID: string;                 // Construction site UUID
    contractorUUID: string;                // Contractor UUID
    estimatedAffectedCount?: number;       // Estimated affected personnel
    emergencyId: string;                   // Internal emergency tracking ID
  };
  contractorAggregate: {
    totalUsers: number;                    // Total contractor users notified
    notifiedUsers: number;                 // Successfully notified contractor users
    failedNotifications: number;           // Failed contractor notifications
    userBreakdown: {
      onSite: number;                      // Contractor users currently on site
      offSite: number;                     // Contractor users off site
      management: number;                  // Contractor management notified
      workers: number;                     // Contractor workers notified
    };
    fcmResults: {
      android: number;                     // Android FCM notifications sent
      ios: number;                         // iOS FCM notifications sent
      web: number;                         // Web FCM notifications sent
      failed: number;                      // Failed FCM notifications
    };
  };
  partnerCompanyAggregate: {
    totalUsers: number;                    // Total partner company users notified
    notifiedUsers: number;                 // Successfully notified partner users
    failedNotifications: number;           // Failed partner notifications
    companiesNotified: number;             // Number of partner companies notified
    userBreakdown: {
      onSite: number;                      // Partner users currently on site
      offSite: number;                     // Partner users off site
      management: number;                  // Partner management notified
      workers: number;                     // Partner workers notified
    };
    fcmResults: {
      android: number;                     // Android FCM notifications sent
      ios: number;                         // iOS FCM notifications sent
      web: number;                         // Web FCM notifications sent
      failed: number;                      // Failed FCM notifications
    };
  };
  evacuationTargets: {
    totalTargets: number;                  // Total evacuation targets identified
    contractorTargets: number;             // Contractor evacuation targets
    partnerCompanyTargets: number;         // Partner company evacuation targets
    escapeTargetUsers: Array<{
      userUUID: string;                    // User UUID
      name: string;                        // User name
      organizationType: string;            // Organization type
      organizationName: string;            // Organization name
      currentLocation?: {
        latitude: number;                  // Last known location
        longitude: number;
        timestamp: string;                 // Location timestamp
      };
      notificationStatus: string;          // FCM notification status
    }>;
  };
  webSocketNotifications: {
    channelsNotified: Array<string>;       // WebSocket channels notified
    totalConnections: number;              // Total WebSocket connections notified
    successfulDeliveries: number;          // Successful WebSocket deliveries
  };
  systemResponse: {
    responseTime: number;                  // Total response time in milliseconds
    processingSteps: Array<{
      step: string;                        // Processing step name
      duration: number;                    // Step duration in milliseconds
      status: string;                      // Step completion status
    }>;
    emergencyProtocolsActivated: Array<string>; // Emergency protocols activated
  };
}
```

#### Response Field Details

- **emergencySiren**: Core emergency siren information with tracking details
- **contractorAggregate**: Comprehensive contractor notification and evacuation statistics
- **partnerCompanyAggregate**: Partner company notification and evacuation statistics
- **evacuationTargets**: Detailed evacuation target list with real-time status
- **webSocketNotifications**: Real-time communication delivery statistics
- **systemResponse**: System performance and protocol activation details

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
}
```

**Common Causes:**
- Invalid UUID format for contractor or TongPlace
- Missing required fields (accidentType, severity, initiateMode)
- Invalid GPS coordinates
- Invalid severity or initiate mode values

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

**Common Causes:**
- User lacks emergency initiation permissions
- Contractor/TongPlace access restrictions

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

**Common Causes:**
- Contractor UUID not found
- TongPlace UUID not found
- Invalid contractor-TongPlace relationship

#### 408 Request Timeout
```typescript
{
  statusCode: 408;
  message: string;
  error: "Request Timeout";
}
```

#### 409 Conflict
```typescript
{
  statusCode: 409;
  message: string;
  error: "Conflict";
}
```

**Common Causes:**
- Active emergency already exists for this TongPlace
- Conflicting emergency response protocols

#### 429 Too Many Requests
```typescript
{
  statusCode: 429;
  message: string;
  error: "Too Many Requests";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **Emergency Validation**:
   - Validates emergency parameters and location data
   - Verifies contractor and TongPlace relationship
   - Checks for existing active emergencies

2. **Emergency Siren Creation**:
   - Creates emergency siren document with tracking information
   - Sets emergency state to "Activating"
   - Records initiator and timestamp information

3. **Personnel Identification**:
   - Identifies all contractor personnel on site
   - Identifies all partner company personnel on site
   - Creates evacuation target user list

4. **Multi-Channel Notifications**:
   - Sends FCM notifications to all identified personnel
   - Activates WebSocket notifications for real-time updates
   - Logs notification delivery status

5. **Emergency Protocol Activation**:
   - Activates relevant emergency response protocols
   - Creates audit trail for emergency response
   - Generates evacuation tracking data

### Real-Time Communication

- **FCM Integration**: Firebase Cloud Messaging for mobile push notifications
- **WebSocket Integration**: Real-time web application notifications
- **Multi-Platform Support**: Android, iOS, and web platform notifications
- **Delivery Tracking**: Comprehensive notification delivery status tracking

### Database Operations

- **MongoDB Operations**: Emergency siren document creation and management
- **MySQL Operations**: User and organization data retrieval
- **Transaction Management**: Coordinated operations across multiple data stores
- **Audit Logging**: Comprehensive emergency event logging

## Usage Examples

### Basic Emergency Siren Creation

```bash
curl -X POST "https://api.example.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e89b-12d3-a456-426614174001" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "accidentType": "Fire Emergency",
    "accidentDescription": "Electrical fire in building A, 3rd floor",
    "location": {
      "latitude": 37.5665,
      "longitude": 126.9780,
      "address": "서울시 중구 을지로 100",
      "buildingInfo": "Building A",
      "floorLevel": "3rd Floor"
    },
    "severity": "HIGH",
    "initiateMode": "IMMEDIATE",
    "estimatedAffectedCount": 45,
    "emergencyContactInfo": {
      "primaryContact": "010-1234-5678",
      "emergencyServices": true
    },
    "additionalNotes": "Smoke detected in electrical room. All personnel evacuate immediately."
  }'
```

### Medical Emergency

```bash
curl -X POST "https://api.example.com/v1/emergency-sirens/contractors/123e4567-e89b-12d3-a456-426614174000/tong-places/456e7890-e89b-12d3-a456-426614174001" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "accidentType": "Medical Emergency",
    "accidentDescription": "Worker injury - fall from scaffolding",
    "location": {
      "latitude": 37.5665,
      "longitude": 126.9780,
      "buildingInfo": "Scaffolding area B-2"
    },
    "severity": "CRITICAL",
    "initiateMode": "IMMEDIATE",
    "estimatedAffectedCount": 1,
    "emergencyContactInfo": {
      "primaryContact": "010-1234-5678",
      "emergencyServices": true
    }
  }'
```

### Response Example

```json
{
  "emergencySiren": {
    "uuid": "emergency-123e4567-e89b-12d3-a456-426614174000",
    "accidentState": "Activating",
    "accidentStateName": "Activating",
    "initiatedAt": {
      "local": "2025-08-22T14:30:00.000+09:00",
      "utc": "2025-08-22T05:30:00.000Z"
    },
    "initiatorUUID": "user-789e0123-e89b-12d3-a456-426614174002",
    "accidentType": "Fire Emergency",
    "severity": "HIGH",
    "location": {
      "latitude": 37.5665,
      "longitude": 126.9780,
      "address": "서울시 중구 을지로 100",
      "buildingInfo": "Building A",
      "floorLevel": "3rd Floor"
    },
    "tongPlaceUUID": "456e7890-e89b-12d3-a456-426614174001",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "estimatedAffectedCount": 45,
    "emergencyId": "EM-20250822-001"
  },
  "contractorAggregate": {
    "totalUsers": 67,
    "notifiedUsers": 65,
    "failedNotifications": 2,
    "userBreakdown": {
      "onSite": 45,
      "offSite": 22,
      "management": 8,
      "workers": 59
    },
    "fcmResults": {
      "android": 42,
      "ios": 18,
      "web": 5,
      "failed": 2
    }
  },
  "partnerCompanyAggregate": {
    "totalUsers": 123,
    "notifiedUsers": 119,
    "failedNotifications": 4,
    "companiesNotified": 3,
    "userBreakdown": {
      "onSite": 89,
      "offSite": 34,
      "management": 12,
      "workers": 111
    },
    "fcmResults": {
      "android": 78,
      "ios": 32,
      "web": 9,
      "failed": 4
    }
  },
  "evacuationTargets": {
    "totalTargets": 134,
    "contractorTargets": 45,
    "partnerCompanyTargets": 89,
    "escapeTargetUsers": [
      {
        "userUUID": "user-001",
        "name": "김철수",
        "organizationType": "contractor",
        "organizationName": "ABC Construction",
        "currentLocation": {
          "latitude": 37.5664,
          "longitude": 126.9781,
          "timestamp": "2025-08-22T05:29:45.000Z"
        },
        "notificationStatus": "delivered"
      }
    ]
  },
  "webSocketNotifications": {
    "channelsNotified": [
      "tongplace-456e7890-e89b-12d3-a456-426614174001",
      "contractor-123e4567-e89b-12d3-a456-426614174000"
    ],
    "totalConnections": 23,
    "successfulDeliveries": 21
  },
  "systemResponse": {
    "responseTime": 1245,
    "processingSteps": [
      {
        "step": "validation",
        "duration": 45,
        "status": "completed"
      },
      {
        "step": "siren_creation",
        "duration": 156,
        "status": "completed"
      },
      {
        "step": "user_identification",
        "duration": 234,
        "status": "completed"
      },
      {
        "step": "fcm_notifications",
        "duration": 567,
        "status": "completed"
      },
      {
        "step": "websocket_notifications",
        "duration": 243,
        "status": "completed"
      }
    ],
    "emergencyProtocolsActivated": [
      "site-evacuation",
      "emergency-services-notification",
      "management-alert"
    ]
  }
}
```

## Business Rules & Constraints

### Emergency Response Rules

1. **Immediate Activation**: Emergency sirens activate immediately upon creation
2. **Personnel Notification**: All on-site and relevant off-site personnel notified
3. **Evacuation Protocols**: Automatic activation of evacuation procedures
4. **Emergency Services**: Integration with emergency services notification protocols

### Safety Compliance Rules

1. **Construction Safety Standards**: Compliance with construction site safety regulations
2. **Emergency Response Time**: Target response time requirements for notifications
3. **Personnel Accountability**: Comprehensive tracking of personnel during emergencies
4. **Documentation Requirements**: Complete emergency event documentation

### Construction Industry Context

1. **Multi-Organization Coordination**: Seamless coordination across contractors and partners
2. **Site-Specific Protocols**: Customized emergency protocols per construction site
3. **Equipment Integration**: Integration with construction site safety equipment
4. **Regulatory Compliance**: Compliance with construction industry emergency regulations

## Error Handling & Edge Cases

### Emergency Initiation Issues

1. **Duplicate Emergencies**: Prevention of duplicate emergency activations
2. **Permission Conflicts**: Handling conflicting emergency initiation permissions
3. **System Overload**: Graceful handling of multiple simultaneous emergencies
4. **Communication Failures**: Fallback mechanisms for communication system failures

### Notification Delivery Issues

1. **FCM Service Failures**: Handling Firebase service unavailability
2. **Network Connectivity**: Dealing with poor network conditions
3. **Device Availability**: Handling offline or unavailable devices
4. **Token Invalidity**: Managing invalid or expired FCM tokens

### Personnel Tracking Issues

1. **Incomplete Personnel Data**: Handling missing or incomplete personnel information
2. **Location Accuracy**: Dealing with inaccurate GPS location data
3. **Real-time Updates**: Managing real-time location and status updates
4. **Privacy Considerations**: Balancing emergency response with privacy requirements

## Security Considerations

### Emergency Authorization

1. **Access Control**: Strict authorization for emergency initiation
2. **Audit Trail**: Comprehensive logging of emergency activities
3. **False Alarm Prevention**: Mechanisms to prevent false emergency activations
4. **Emergency Override**: Emergency override capabilities for critical situations

### Data Protection

1. **Location Privacy**: Secure handling of personnel location data
2. **Communication Security**: Secure emergency communication channels
3. **Data Retention**: Appropriate retention policies for emergency data
4. **Compliance**: GDPR and privacy regulation compliance during emergencies

### System Security

1. **DDoS Protection**: Protection against emergency system abuse
2. **Authentication Security**: Secure authentication during emergencies
3. **System Integrity**: Maintaining system integrity during emergency conditions
4. **Backup Systems**: Redundant systems for emergency communications

## Performance Characteristics

### Expected Performance

- **Emergency Response Time**: < 5 seconds for full emergency activation
- **Notification Delivery**: < 30 seconds for all personnel notifications
- **Personnel Identification**: < 10 seconds for complete personnel list generation
- **System Throughput**: Support for multiple concurrent emergencies

### Scalability Considerations

1. **Concurrent Emergencies**: Support for multiple simultaneous emergency situations
2. **Personnel Scale**: Efficient handling of large construction site personnel counts
3. **Notification Scale**: Mass notification capabilities for large organizations
4. **Geographic Distribution**: Support for geographically distributed construction sites

## Integration Patterns

### Emergency Management System Integration

```javascript
// Emergency response coordination
const initiateEmergencyResponse = async (emergencyData) => {
  try {
    const response = await createEmergencySiren(emergencyData);
    
    // Coordinate with external emergency systems
    await notifyEmergencyServices(response.emergencySiren);
    await activateEvacuationProcedures(response.evacuationTargets);
    await updateEmergencyDashboard(response);
    
    return response;
  } catch (error) {
    await logEmergencyError(error);
    await activateBackupNotificationSystems(emergencyData);
  }
};
```

### Mobile App Integration

```javascript
// Mobile app emergency notification handling
const handleEmergencyNotification = (fcmMessage) => {
  if (fcmMessage.data.type === 'emergency') {
    // Show immediate emergency alert
    showEmergencyAlert({
      title: fcmMessage.notification.title,
      body: fcmMessage.notification.body,
      emergencyId: fcmMessage.data.emergencyId,
      severity: fcmMessage.data.severity
    });
    
    // Update user location for emergency response
    updateLocationForEmergency(fcmMessage.data.emergencyId);
  }
};
```

## Monitoring & Observability

### Emergency Response Metrics

1. **Response Time**: Emergency activation and notification delivery times
2. **Notification Success Rate**: Percentage of successful personnel notifications
3. **Personnel Coverage**: Percentage of personnel successfully reached
4. **System Performance**: Emergency system performance under load

### Safety Metrics

1. **Emergency Frequency**: Frequency and types of emergency activations
2. **Response Effectiveness**: Effectiveness of emergency response procedures
3. **Personnel Safety**: Personnel safety outcomes during emergencies
4. **System Reliability**: Emergency system reliability and availability

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

Emergency response in construction sites requires rapid coordination across multiple organizations, real-time personnel tracking, and integration with safety equipment and protocols. This API addresses the unique challenges of construction site emergency management.

### Regulatory Compliance

Construction sites must comply with strict safety regulations regarding emergency response procedures. This API supports compliance through comprehensive documentation, audit trails, and standardized emergency protocols.

### Future Enhancements

1. **AI-Powered Risk Assessment**: Machine learning for emergency risk assessment
2. **Drone Integration**: Integration with emergency response drones
3. **Wearable Device Integration**: Integration with worker wearable safety devices
4. **Advanced Analytics**: Predictive analytics for emergency prevention