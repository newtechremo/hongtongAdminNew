# GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/detail-for-app

Retrieve comprehensive emergency siren incident details for mobile emergency response coordination and real-time incident management.

## 1. Endpoint Overview

This critical mobile emergency interface API provides comprehensive emergency incident details optimized for mobile emergency response applications. It delivers real-time emergency status, evacuation progress, organizational coordination data, and emergency response resources to enable effective mobile-based emergency management. This endpoint is essential for field responders, emergency coordinators, and safety personnel requiring immediate access to emergency incident information through mobile devices.

**Primary Use Cases:**
- Mobile emergency response application real-time data synchronization
- Field responder emergency incident status tracking
- Real-time evacuation progress monitoring and coordination
- Cross-organizational emergency response coordination
- Emergency incident command and control operations
- Mobile-based emergency resource deployment coordination
- Real-time safety compliance monitoring during emergencies

## 2. HTTP Method & URL

```
GET /v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/detail-for-app
```

**Base URL:** `https://api.hongtong.com`  
**Full URL:** `https://api.hongtong.com/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/detail-for-app`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Primary Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`  
**Bearer Token:** Required in Authorization header

**Role-Based Access Control:**
All site personnel have emergency access for safety reasons:

| Role Level | Hierarchy Strength | Allowed Roles | Access Scope |
|-----------|-------------------|---------------|--------------|
| **TongPlace** | 0 (Highest) | OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER | Complete emergency incident details |

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | Construction site identifier |
| `emergencySirenId` | MongoDB ObjectId | Yes | Emergency siren document identifier |

## 5. Request/Response Examples

### Request Example
```http
GET /v1/emergency-sirens/tong-places/tong-550e8400-e29b-41d4-a716/sirens/66c123456789abcdef123456/detail-for-app HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
User-Agent: HongTong Mobile Emergency v2.1.0
```

### Success Response Example (200 OK)

```json
{
  "emergencySiren": {
    "_id": "66c123456789abcdef123456",
    "tongPlaceUUID": "tong-550e8400-e29b-41d4-a716",
    "tongPlaceName": "센트럴시티 복합개발 현장",
    "accidentState": "Activating",
    "accidentStateName": "비상사이렌 발동 중",
    "initiatedAtLocal": "2024-08-21T14:30:00+09:00",
    "initiatedAtUTC": "2024-08-21T05:30:00.000Z",
    "initiatorName": "김응급",
    "initiatorPhone": "+82-10-1234-5678",
    "emergencyType": "CONSTRUCTION_ACCIDENT",
    "severity": "HIGH",
    "description": "크레인 전복 사고 발생, 즉시 대피 필요",
    "location": {
      "description": "3층 동측 크레인 작업구역",
      "coordinates": { "latitude": 37.5665, "longitude": 126.9780 }
    },
    "escapeTargetCount": {
      "total": 247,
      "escaped": 89,
      "notEscaped": 158
    },
    "realTimeUpdates": {
      "lastUpdate": "2024-08-21T14:45:00.000Z",
      "updateFrequency": "30_SECONDS",
      "autoRefresh": true
    }
  },
  "contractorAggregate": [
    {
      "contractorUUID": "contractor-550e8400-e29b-41d4-a716",
      "name": "대한건설주식회사",
      "totalCount": 156,
      "escapedCount": 67,
      "notEscapedCount": 89,
      "evacuationProgress": 43.0,
      "emergencyCoordinator": {
        "name": "이현장",
        "phone": "+82-10-2345-6789",
        "role": "현장소장"
      }
    }
  ],
  "partnerCompanyAggregate": [
    {
      "partnerCompanyUUID": "partner-550e8400-e29b-41d4-a716",
      "name": "협력건설주식회사",
      "totalCount": 91,
      "escapedCount": 22,
      "notEscapedCount": 69,
      "evacuationProgress": 24.2,
      "emergencyCoordinator": {
        "name": "박협력",
        "phone": "+82-10-3456-7890",
        "role": "현장관리자"
      }
    }
  ],
  "mobileOptimizations": {
    "refreshInterval": 30000,
    "criticalDataOnly": true,
    "compressionEnabled": true,
    "offlineCapable": false
  }
}
```

## 6. Business Logic

### Mobile Emergency Interface Logic

1. **Real-Time Data Synchronization**
   - 30-second automatic refresh intervals for critical emergency data
   - Optimized data payload for mobile bandwidth constraints
   - Priority-based data loading for emergency response efficiency

2. **Cross-Organizational Coordination**
   - Contractor and partner company evacuation progress aggregation
   - Emergency coordinator contact information for each organization
   - Real-time organizational communication channel coordination

3. **Mobile Performance Optimization**
   - Compressed data payload for mobile network efficiency
   - Essential data prioritization for emergency response
   - Offline capability assessment for network-challenged environments

### Emergency Response Mobile Features

1. **Evacuation Progress Monitoring**
   - Real-time percentage calculations for evacuation progress
   - Organization-specific evacuation status tracking
   - Individual escape target counting and verification

2. **Emergency Communication Integration**
   - Direct emergency coordinator contact integration
   - Multi-organizational communication channel coordination
   - Emergency service contact information accessibility

## 7. Error Handling

### HTTP Status Codes

| Status Code | Description | Mobile Context |
|-------------|-------------|----------------|
| 200 | OK | Emergency details successfully retrieved |
| 400 | Bad Request | Invalid parameters or request format |
| 401 | Unauthorized | Authentication failure |
| 403 | Forbidden | Access denied |
| 404 | Not Found | Emergency incident not found |
| 500 | Internal Server Error | Critical system failure |

## 8. Integration Points

### Mobile Emergency System Dependencies

1. **Real-Time Data Services**
   - Emergency incident status monitoring and updates
   - Evacuation progress tracking and calculation
   - Cross-organizational coordination data aggregation

2. **Mobile Communication Integration**
   - Push notification system for emergency alerts
   - SMS emergency communication backup systems
   - Direct calling integration for emergency contacts

### Performance Considerations

- **Response Time Target:** < 300ms for mobile network optimization
- **Data Compression:** Enabled for bandwidth efficiency
- **Update Frequency:** 30-second intervals for real-time emergency monitoring
- **Offline Capability:** Assessed based on emergency data criticality

## 9. Security & Compliance

### Mobile Security Framework

1. **Emergency Access Security**
   - JWT token validation optimized for mobile applications
   - Emergency override capabilities for critical situations
   - Mobile device security validation

2. **Emergency Data Protection**
   - Personal emergency contact information encryption
   - Location data protection for evacuation coordination
   - Emergency response procedure confidentiality

### Regulatory Compliance

- **Korean Emergency Response Regulations:** Full compliance with mobile emergency coordination requirements
- **Construction Safety Standards:** Mobile emergency interface regulatory compliance
- **Personal Data Protection:** Emergency contact information protection

---

**API Version:** v1  
**Last Updated:** 2024-08-28  
**Documentation Version:** 1.0  
**Security Classification:** Critical - Mobile Emergency Response  
**Compliance:** Korean Construction Safety Act, Emergency Response Mobile Standards  
**Reviewed By:** Mobile Emergency Response Team, Security Team