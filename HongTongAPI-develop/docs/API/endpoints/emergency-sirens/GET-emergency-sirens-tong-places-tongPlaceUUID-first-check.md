# GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/first-check

Retrieve emergency siren system initial status and configuration for construction site emergency response system initialization verification.

## 1. Endpoint Overview

This critical safety API provides the initial status check for emergency siren systems at construction sites, enabling real-time verification of emergency response system operational readiness. It serves as the primary entry point for emergency response applications and mobile interfaces, ensuring that emergency siren systems are properly configured and operational before allowing emergency-related operations. This endpoint is essential for compliance with Korean construction safety regulations and emergency response protocol requirements.

**Primary Use Cases:**
- Emergency siren system initialization and status verification
- Mobile emergency response application startup validation
- Construction site emergency readiness assessment
- Emergency response system health monitoring
- Compliance verification for safety system operational status
- Emergency protocol version validation and synchronization
- Fail-safe emergency system status confirmation
- Real-time emergency system availability validation

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/first-check
```

**Base URL:** `https://api.hongtong.com`  
**Full URL:** `https://api.hongtong.com/v1/emergency-sirens/tong-places/{tongPlaceUUID}/first-check`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Primary Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`  
**Bearer Token:** Required in Authorization header

**Role-Based Access Control:**
This endpoint implements hierarchical access control for emergency system verification:

### Access Control Matrix

| Role Level | Hierarchy Strength | Allowed Roles | Access Scope |
|-----------|-------------------|---------------|--------------|
| **TongPlace** | 0 (Highest) | OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER | Complete emergency system status |

### Authorization Requirements

- Valid JWT access token with TongPlace permissions
- User must have active role in the specified construction site
- All role levels (including VIEWER) have access for emergency safety reasons
- System health verification required before emergency system access

### Emergency Safety Access Policy

```javascript
// Inclusive access policy for emergency safety
const emergencyAccessPolicy = {
  TongPlace: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
    hierarchyStrength: 0,
    rationale: 'All site personnel need emergency system awareness for safety'
  }
};
```

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | Unique identifier of the construction site for emergency system check |

**Parameter Details:**

#### tongPlaceUUID
- **Type:** UUID v4 string
- **Validation:** Must be valid UUID format
- **Purpose:** Identifies specific construction site for emergency system verification
- **Requirements:** Must correspond to existing, active TongPlace with emergency system configuration

### Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | String | Yes | Bearer token for emergency system access authentication |
| `Content-Type` | String | No | `application/json` (default) |
| `X-Emergency-Check` | String | No | Emergency system check context identifier |

### Request Body

No request body required for this GET endpoint.

## 5. Request/Response Examples

### Request Examples

#### Standard Emergency System Check
```http
GET /v1/emergency-sirens/tong-places/tong-550e8400-e29b-41d4-a716-446655440000/first-check HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
X-Emergency-Check: SYSTEM_INITIALIZATION
```

#### Mobile Application Initialization
```http
GET /v1/emergency-sirens/tong-places/tong-550e8400-e29b-41d4-a716-446655440000/first-check HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
User-Agent: HongTong Mobile Emergency v2.1.0
X-Emergency-Check: MOBILE_APP_STARTUP
```

### Success Response Example (200 OK)

```json
{
  "emergencySiren": {
    "_id": "66c123456789abcdef123456",
    "tongPlaceUUID": "tong-550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceName": "센트럴시티 복합개발 현장",
    "accidentState": "Activating",
    "accidentStateName": "비상사이렌 발동 중",
    "initiatedAtLocal": "2024-08-21T14:30:00+09:00",
    "initiatedAtUTC": "2024-08-21T05:30:00.000Z",
    "initiatorUUID": "user-550e8400-e29b-41d4-a716-446655440001",
    "initiatorName": "김응급",
    "initiatorPhone": "+82-10-1234-5678",
    "initiatorJobTitle": "현장안전관리자",
    "initiatorAffiliatedCompany": "대한건설주식회사",
    "initiatorPermissionProfileType": "ContractorPermissionProfile",
    "emergencyType": "CONSTRUCTION_ACCIDENT",
    "severity": "HIGH",
    "description": "3층 작업구역에서 중장비 전복 사고 발생, 즉시 대피 필요",
    "location": {
      "description": "3층 동측 크레인 작업구역",
      "coordinates": {
        "latitude": 37.5665,
        "longitude": 126.9780
      }
    },
    "escapeTargetCount": {
      "total": 247,
      "escaped": 89,
      "notEscaped": 158,
      "byOrganization": [
        {
          "organizationType": "CONTRACTOR",
          "organizationName": "대한건설주식회사",
          "total": 156,
          "escaped": 67,
          "notEscaped": 89
        },
        {
          "organizationType": "PARTNER_COMPANY",
          "organizationName": "협력건설주식회사",
          "total": 91,
          "escaped": 22,
          "notEscaped": 69
        }
      ]
    },
    "evacuationZones": [
      {
        "zone": "A구역",
        "description": "주차장 집결지",
        "coordinates": {
          "latitude": 37.5660,
          "longitude": 126.9775
        },
        "capacity": 300,
        "currentOccupancy": 89
      }
    ],
    "emergencyContacts": [
      {
        "role": "현장소장",
        "name": "이현장",
        "phone": "+82-10-2345-6789",
        "organization": "대한건설주식회사"
      },
      {
        "role": "안전관리자",
        "name": "박안전",
        "phone": "+82-10-3456-7890",
        "organization": "대한건설주식회사"
      }
    ],
    "protocolVersion": "2024.1.0",
    "lastUpdated": "2024-08-21T14:45:00.000Z"
  },
  "emergencySirenSetting": {
    "uuid": "setting-550e8400-e29b-41d4-a716-446655440001",
    "contractorUUID": "contractor-550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "tong-550e8400-e29b-41d4-a716-446655440000",
    "emergencyShelter": "주차장 집결지 A구역",
    "emergencyShelterCoordinates": {
      "latitude": 37.5660,
      "longitude": 126.9775
    },
    "possibleInitiateStartedAt": "06:00:00",
    "possibleInitiateEndedAt": "18:00:00",
    "timeZoneLocale": "Asia/Seoul",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "emergencyProtocols": [
      {
        "type": "IMMEDIATE_EVACUATION",
        "description": "즉시 대피 프로토콜",
        "steps": [
          "작업 즉시 중단",
          "지정된 대피 경로로 이동",
          "집결지 A구역으로 이동",
          "인원 점검 및 보고"
        ]
      },
      {
        "type": "EXTERNAL_AGENCY_CONTACT",
        "description": "외부 기관 연락 프로토콜",
        "contacts": [
          {
            "agency": "119 소방서",
            "phone": "119",
            "description": "화재, 구조 요청"
          },
          {
            "agency": "지역 경찰서",
            "phone": "112",
            "description": "치안 및 교통 통제"
          },
          {
            "agency": "고용노동부 서울관악지청",
            "phone": "+82-2-879-3000",
            "description": "중대재해 신고"
          }
        ]
      }
    ],
    "notificationSettings": {
      "smsEnabled": true,
      "pushNotificationEnabled": true,
      "emailEnabled": true,
      "sirenSoundEnabled": true,
      "visualAlertsEnabled": true
    },
    "images": [
      {
        "uuid": "file-550e8400-e29b-41d4-a716-446655440001",
        "name": "evacuation_map.png",
        "url": "https://hongtong-public.s3.amazonaws.com/tong-places/evacuation-maps/map_001.png",
        "type": "EVACUATION_MAP",
        "createdAt": "2024-08-15T10:00:00.000Z"
      },
      {
        "uuid": "file-550e8400-e29b-41d4-a716-446655440002", 
        "name": "emergency_contacts.png",
        "url": "https://hongtong-public.s3.amazonaws.com/tong-places/emergency-info/contacts_001.png",
        "type": "EMERGENCY_CONTACTS",
        "createdAt": "2024-08-15T10:00:00.000Z"
      }
    ],
    "systemStatus": {
      "operational": true,
      "lastHealthCheck": "2024-08-21T14:44:00.000Z",
      "systemVersion": "2024.1.0",
      "configurationValid": true
    },
    "createdAt": "2024-08-01T09:00:00.000Z",
    "updatedAt": "2024-08-21T08:00:00.000Z"
  }
}
```

### No Active Emergency Response (200 OK)

```json
{
  "emergencySiren": null,
  "emergencySirenSetting": {
    "uuid": "setting-550e8400-e29b-41d4-a716-446655440001",
    "contractorUUID": "contractor-550e8400-e29b-41d4-a716-446655440000",
    "tongPlaceUUID": "tong-550e8400-e29b-41d4-a716-446655440000",
    "emergencyShelter": "주차장 집결지 A구역",
    "emergencyShelterCoordinates": {
      "latitude": 37.5660,
      "longitude": 126.9775
    },
    "possibleInitiateStartedAt": "06:00:00",
    "possibleInitiateEndedAt": "18:00:00",
    "timeZoneLocale": "Asia/Seoul",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "systemStatus": {
      "operational": true,
      "lastHealthCheck": "2024-08-21T14:44:00.000Z",
      "systemVersion": "2024.1.0",
      "configurationValid": true,
      "emergencyState": "NORMAL"
    },
    "notificationSettings": {
      "smsEnabled": true,
      "pushNotificationEnabled": true,
      "emailEnabled": true,
      "sirenSoundEnabled": true,
      "visualAlertsEnabled": true
    },
    "createdAt": "2024-08-01T09:00:00.000Z",
    "updatedAt": "2024-08-21T08:00:00.000Z"
  }
}
```

### Error Response Examples

#### 400 Bad Request - Invalid TongPlace UUID
```json
{
  "statusCode": 400,
  "message": [
    "tongPlaceUUID must be a valid UUID v4 format"
  ],
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid Authentication
```json
{
  "statusCode": 401,
  "message": "비상 시스템 접근을 위한 인증이 유효하지 않습니다.",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Access Denied
```json
{
  "statusCode": 403,
  "message": "해당 현장의 비상 시스템에 접근할 권한이 없습니다.",
  "error": "Forbidden"
}
```

#### 404 Not Found - TongPlace Not Found
```json
{
  "statusCode": 404,
  "message": "요청하신 현장을 찾을 수 없거나 비상 시스템이 설정되지 않았습니다.",
  "error": "Not Found"
}
```

#### 503 Service Unavailable - Emergency System Maintenance
```json
{
  "statusCode": 503,
  "message": "비상 시스템이 점검 중입니다. 잠시 후 다시 시도해주세요.",
  "error": "Service Unavailable"
}
```

## 6. Business Logic

### Core Emergency System Verification Rules

1. **Emergency System Status Determination**
   ```javascript
   // Emergency system status logic
   const determineEmergencyStatus = async (tongPlaceUUID) => {
     const [emergencySirenSetting, activeEmergencySiren] = await Promise.all([
       findEmergencySirenSetting(tongPlaceUUID),
       findActiveEmergencySiren(tongPlaceUUID)
     ]);
     
     if (!emergencySirenSetting) {
       return createDefaultEmergencySettings(tongPlaceUUID);
     }
     
     return {
       emergencySiren: activeEmergencySiren?.toJSON() || null,
       emergencySirenSetting: emergencySirenSetting
     };
   };
   ```

2. **Emergency Configuration Validation**
   - Real-time emergency siren system operational status verification
   - Emergency settings configuration completeness validation
   - Emergency protocol version compatibility checking
   - Emergency contact information accuracy verification

3. **Default Configuration Generation**
   - Automatic emergency settings creation for new construction sites
   - Default emergency shelter designation (usually unspecified initially)
   - Standard operation hours configuration (6 AM to 6 PM)
   - All-days emergency system availability (24/7 emergency capability)

4. **Active Emergency Detection**
   - Real-time active emergency siren document retrieval
   - Emergency state classification (Activating, Active, Deactivating, Completed)
   - Emergency response progress tracking and status reporting
   - Multi-organizational emergency coordination status

### Emergency System Health Monitoring

1. **System Operational Verification**
   - Emergency communication system connectivity validation
   - Notification system (SMS, push, email) operational status
   - Emergency siren hardware functionality verification
   - Visual alert system operational confirmation

2. **Configuration Completeness Assessment**
   - Emergency shelter location and coordinates validation
   - Emergency contact information completeness verification
   - Evacuation route and assembly point designation confirmation
   - Emergency protocol documentation version validation

3. **Legal Compliance Verification**
   - Korean construction safety regulation compliance status
   - Emergency response protocol regulatory requirement fulfillment
   - Emergency system certification and inspection status
   - Regulatory reporting requirement compliance verification

### Real-Time Emergency Response Integration

1. **Active Emergency Monitoring**
   - Continuous emergency siren document monitoring for active incidents
   - Real-time escape target counting and evacuation progress tracking
   - Emergency response team coordination status monitoring
   - External emergency service integration status verification

2. **Emergency Communication Readiness**
   - Multi-channel notification system readiness verification
   - Emergency contact reachability validation
   - Cross-organizational communication protocol readiness
   - External emergency service communication capability verification

## 7. Error Handling

### HTTP Status Codes

| Status Code | Description | Emergency System Context |
|-------------|-------------|-------------------------|
| 200 | OK | Emergency system status successfully retrieved |
| 400 | Bad Request | Invalid TongPlace UUID or malformed request |
| 401 | Unauthorized | Authentication failure for emergency system access |
| 403 | Forbidden | Insufficient permissions for emergency system access |
| 404 | Not Found | TongPlace not found or emergency system not configured |
| 408 | Request Timeout | Emergency system response timeout |
| 429 | Too Many Requests | Emergency system access rate limiting |
| 500 | Internal Server Error | Critical emergency system failure |
| 503 | Service Unavailable | Emergency system maintenance or unavailable |

### Emergency System Specific Error Handling

1. **Emergency System Configuration Errors**
   - Missing emergency settings automatic default creation
   - Invalid emergency configuration data validation and correction
   - Emergency protocol version mismatch resolution
   - Emergency contact information validation and updates

2. **Emergency Communication System Failures**
   - Notification system connectivity issue detection and fallback
   - Emergency contact system failure handling and alternative procedures
   - Multi-channel communication system degraded mode operation
   - Emergency alert system backup procedure activation

3. **Real-Time Emergency System Monitoring Failures**
   - Active emergency detection system failure handling
   - Emergency status synchronization issue resolution
   - Cross-organizational emergency coordination failure management
   - Emergency response progress tracking system failure handling

## 8. Database Operations

### Primary Emergency System Entities

1. **Emergency Siren Settings Entity**
   - Configuration data for emergency system operation parameters
   - Emergency shelter location and evacuation zone definitions
   - Notification preferences and communication channel settings
   - Emergency protocol documentation and procedure definitions

2. **Emergency Siren Documents (MongoDB)**
   - Active emergency incident tracking and status management
   - Real-time escape target counting and evacuation progress
   - Emergency response coordination and timeline documentation
   - Cross-organizational emergency response collaboration data

3. **TongPlace Emergency Integration**
   - Construction site emergency system configuration linkage
   - Emergency protocol association with site-specific requirements
   - Emergency contact and responder information management
   - Site-specific emergency equipment and facility information

### Emergency System Query Optimization

```sql
-- Emergency system settings retrieval with default creation
SELECT es.*, tp.name as tongPlaceName, tp.timeZoneLocale, 
       c.name as contractorName, c.uuid as contractorUUID
FROM emergency_siren_setting es
JOIN tong_place tp ON es.tongPlaceUUID = tp.uuid
JOIN contractor c ON es.contractorUUID = c.uuid
WHERE es.tongPlaceUUID = ?
  AND es.active = true;

-- Default emergency settings creation query
INSERT INTO emergency_siren_setting (
  uuid, contractorUUID, tongPlaceUUID, emergencyShelter,
  possibleInitiateStartedAt, possibleInitiateEndedAt,
  initiateMode, initiateModeNumber, createdAt, updatedAt
) VALUES (?, ?, ?, '미지정', ?, ?, 'ALL_DAYS', 1, NOW(), NOW());

-- Performance indexes for emergency system queries
CREATE INDEX idx_emergency_setting_tongplace ON emergency_siren_setting(tongPlaceUUID, active);
CREATE INDEX idx_emergency_setting_contractor ON emergency_siren_setting(contractorUUID, tongPlaceUUID);
CREATE INDEX idx_tongplace_emergency_lookup ON tong_place(uuid, active);
```

### MongoDB Emergency Document Queries

```javascript
// Active emergency siren document retrieval
const activeEmergencyQuery = {
  tongPlaceUUID: tongPlaceUUID,
  accidentState: { $in: ['Activating', 'Active'] }
};

// Emergency document projection for first-check response
const emergencyProjection = {
  tongPlaceUUID: 1,
  tongPlaceName: 1,
  accidentState: 1,
  accidentStateName: 1,
  initiatedAtLocal: 1,
  initiatedAtUTC: 1,
  initiatorName: 1,
  initiatorPhone: 1,
  emergencyType: 1,
  severity: 1,
  description: 1,
  location: 1,
  escapeTargetCount: 1,
  evacuationZones: 1,
  emergencyContacts: 1,
  lastUpdated: 1
};
```

## 9. Integration Points

### Critical Emergency System Dependencies

1. **Emergency Siren Management Service**
   - `findOneSetting()`: Emergency configuration retrieval with default creation
   - `findOneEmergencySirenDocumentForFirstCheck()`: Active emergency status detection
   - Real-time emergency system status monitoring and health checking
   - Emergency protocol version management and synchronization

2. **TongPlace Management Service**
   - `findOneTongPlaceByTongPlaceUUID()`: Construction site information retrieval
   - Emergency configuration association with site-specific requirements
   - Site timezone and operational hours integration
   - Construction site emergency equipment and facility management

3. **Emergency Communication Integration**
   - Multi-channel notification system status verification
   - Emergency contact reachability and accuracy validation
   - Cross-organizational emergency communication protocol coordination
   - External emergency service integration status monitoring

### External Emergency System Dependencies

1. **Emergency Alert Systems**
   - SMS notification system integration for emergency alerts
   - Push notification service for mobile emergency applications
   - Email notification system for emergency communications
   - Visual and audible alert system hardware integration

2. **Emergency Service Integration**
   - Fire department (119) communication system integration
   - Police (112) emergency response coordination
   - Hospital and medical emergency service integration
   - Government emergency response agency coordination

3. **Construction Site Safety Equipment**
   - Emergency siren and alarm system hardware integration
   - Visual alert and signage system coordination
   - Emergency lighting and evacuation route system integration
   - Emergency shelter and assembly point facility management

## 10. Performance Considerations

### Emergency System Response Time Requirements

| Operation | Target Time | Critical Path |
|-----------|-------------|---------------|
| Emergency Settings Retrieval | < 200ms | Database query and default creation |
| Active Emergency Detection | < 100ms | MongoDB document retrieval |
| System Health Verification | < 50ms | Real-time status validation |
| Configuration Validation | < 150ms | Multi-system integration check |
| Complete First Check | < 500ms | Full emergency system status verification |

### Caching Strategy for Emergency Systems

```javascript
// Emergency system caching configuration
const emergencySystemCache = {
  emergencySettings: {
    ttl: 900,        // 15 minutes - settings change infrequently
    keyPattern: `emergency:settings:${tongPlaceUUID}`
  },
  activeEmergencies: {
    ttl: 30,         // 30 seconds - emergency status changes rapidly
    keyPattern: `emergency:active:${tongPlaceUUID}`
  },
  systemHealth: {
    ttl: 60,         // 1 minute - health status semi-dynamic
    keyPattern: `emergency:health:${tongPlaceUUID}`
  },
  tongPlaceInfo: {
    ttl: 1800,       // 30 minutes - site info changes less frequently
    keyPattern: `tongplace:info:${tongPlaceUUID}`
  }
};
```

### High Availability and Fail-Safe Design

```javascript
// Emergency system fail-safe implementation
const emergencySystemFailSafe = async (tongPlaceUUID) => {
  try {
    return await getEmergencySystemStatus(tongPlaceUUID);
  } catch (error) {
    // Fail-safe: Return basic emergency configuration
    return {
      emergencySiren: null,
      emergencySirenSetting: {
        systemStatus: {
          operational: false,
          lastHealthCheck: new Date().toISOString(),
          emergencyState: 'UNKNOWN',
          configurationValid: false
        },
        emergencyContacts: getEmergencyBackupContacts(),
        notificationSettings: {
          smsEnabled: true,
          pushNotificationEnabled: true,
          emailEnabled: true,
          sirenSoundEnabled: false, // Conservative fail-safe
          visualAlertsEnabled: true
        }
      }
    };
  }
};
```

## 11. Security & Compliance

### Emergency System Security Framework

1. **Multi-Level Authentication and Authorization**
   - JWT token validation for emergency system access
   - Role-based access control with inclusive emergency access policy
   - TongPlace membership verification for emergency system access
   - System health verification before emergency data exposure

2. **Emergency Data Protection**
   ```json
   {
     "emergencyDataProtection": {
       "personalInformation": "Emergency contacts protected under personal data protection laws",
       "locationData": "Construction site and evacuation zone coordinates secured",
       "operationalData": "Emergency response procedures and protocols protected",
       "systemConfiguration": "Emergency system settings and capabilities secured"
     }
   }
   ```

3. **Audit Trail for Emergency System Access**
   ```json
   {
     "emergencySystemAudit": {
       "timestamp": "2024-08-21T14:30:00.000Z",
       "eventType": "EMERGENCY_SYSTEM_FIRST_CHECK",
       "userUUID": "user-550e8400-e29b-41d4-a716",
       "tongPlaceUUID": "tong-550e8400-e29b-41d4-a716",
       "systemStatus": {
         "emergencyActive": false,
         "systemOperational": true,
         "configurationValid": true
       },
       "accessMetadata": {
         "ipAddress": "192.168.1.100",
         "userAgent": "HongTong Mobile Emergency v2.1.0",
         "sessionId": "session-550e8400-e29b-41d4-a716"
       },
       "responseData": {
         "emergencySettingsRetrieved": true,
         "activeEmergencyDetected": false,
         "systemHealthVerified": true
       }
     }
   }
   ```

### Regulatory Compliance and Emergency Preparedness

1. **Korean Construction Safety Compliance**
   - Emergency response system regulatory requirement compliance
   - Construction site emergency preparedness mandate fulfillment
   - Emergency system inspection and certification requirement tracking
   - Government emergency response coordination protocol compliance

2. **Emergency Response Legal Framework**
   - Emergency system operational requirement legal compliance
   - Emergency communication system regulatory standard adherence
   - Emergency evacuation and shelter requirement compliance
   - Emergency responder training and certification requirement tracking

3. **Data Security for Emergency Operations**
   - Emergency system configuration data protection
   - Emergency contact and personal information security
   - Construction site security and access control integration
   - Emergency response operational security protocol compliance

### Critical System Security Protocols

1. **Emergency System Integrity Protection**
   - Emergency configuration data tampering prevention
   - Emergency system unauthorized access prevention
   - Emergency communication channel security and authentication
   - Emergency response data integrity verification and validation

2. **Fail-Safe Emergency Access Protocols**
   - Emergency system access during authentication system failures
   - Emergency contact information backup and recovery procedures
   - Emergency response coordination during system outages
   - Manual emergency response procedure activation protocols

---

**API Version:** v1  
**Last Updated:** 2024-08-28  
**Documentation Version:** 1.0  
**Security Classification:** Critical - Emergency Response System  
**Compliance:** Korean Construction Safety Act, Emergency Response Regulations  
**Reviewed By:** Emergency Response Team, System Security Team, Legal Compliance Team