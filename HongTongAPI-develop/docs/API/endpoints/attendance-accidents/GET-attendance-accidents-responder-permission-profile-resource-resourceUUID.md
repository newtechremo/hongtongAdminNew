# GET /v1/attendance-accidents/:attendanceAccidentUUID/responder-permission-profile/:resource/:resourceUUID

Retrieve emergency responder permission profile information for construction site accident response authorization and incident management coordination.

## 1. Endpoint Overview

This critical safety API provides emergency responders and authorized personnel with access to permission profiles required for accident response authorization. It serves as a key component in the construction site emergency response system, enabling rapid identification and verification of authorized responders based on organizational hierarchy and role-based access control. The endpoint is essential for compliance with Korean safety regulations including the Serious Accidents Punishment Act (중대재해처벌법).

**Primary Use Cases:**
- Emergency responder authorization and verification
- Construction site accident response coordination
- Real-time incident management and crisis response
- Safety compliance verification for regulatory reporting
- Emergency contact information retrieval
- Role-based accident response delegation
- Legal compliance for serious accident response protocols

## 2. HTTP Method & URL

```
GET /v1/attendance-accidents/:attendanceAccidentUUID/responder-permission-profile/:resource/:resourceUUID
```

**Base URL:** `https://api.hongtong.com`  
**Full URL:** `https://api.hongtong.com/v1/attendance-accidents/responder-permission-profile/{resource}/{resourceUUID}`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Primary Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`  
**Bearer Token:** Required in Authorization header

**Emergency Response Authorization:**
This endpoint operates under emergency response protocols with specialized access controls:

### Access Control Matrix

| Resource Type | Authorization Level | Access Scope |
|--------------|-------------------|--------------|
| `CONTRACTOR` | Contractor Management | Full contractor organization access |
| `PARTNER_COMPANY` | Partner Company Management | Partner company-specific access |
| `TONG_PLACE` | Site Management | Site-wide emergency response access |

### Safety-Critical Guards

- **HealthStatusCheckGuard**: Ensures system operational status
- **EmergencySirenGuard**: Maintains emergency response system integrity
- **JWTUserGuard**: Standard authentication with emergency override capabilities

### Authorization Requirements

- Valid JWT access token with emergency response permissions
- User must have active responder role for the specified resource type
- Resource UUID must correspond to user's authorized emergency response scope
- System must be in operational status or emergency override mode

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `resource` | Enum | Yes | Responder organization type (CONTRACTOR/PARTNER_COMPANY/TONG_PLACE) |
| `resourceUUID` | UUID v4 | Yes | UUID of the responder organization |

**Parameter Details:**

#### resource
- **Type:** ATTENDANCE_ACCIDENT_RESPONDER enum
- **Valid Values:** 
  - `CONTRACTOR`: Contractor-level emergency response
  - `PARTNER_COMPANY`: Partner company emergency response  
  - `TONG_PLACE`: Site-level emergency response
- **Purpose:** Determines authorization scope and permission profile type

#### resourceUUID
- **Type:** UUID v4 string
- **Validation:** Must be valid UUID format
- **Context Mapping:**
  - If resource = `CONTRACTOR`: Must be valid contractor UUID
  - If resource = `PARTNER_COMPANY`: Must be valid partner company UUID
  - If resource = `TONG_PLACE`: Must be valid TongPlace UUID
- **Purpose:** Identifies specific organization for responder authorization

### Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | String | Yes | Bearer token for emergency responder authentication |
| `Content-Type` | String | No | `application/json` (default) |
| `X-Emergency-Context` | String | No | Emergency response context identifier |

### Request Body

No request body required for this GET endpoint.

## 5. Request/Response Examples

### Request Examples

#### Contractor Emergency Responder Verification
```http
GET /v1/attendance-accidents/responder-permission-profile/CONTRACTOR/contractor-550e8400-e29b-41d4-a716-446655440000 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
X-Emergency-Context: ACCIDENT_RESPONSE
```

#### Partner Company Emergency Response
```http
GET /v1/attendance-accidents/responder-permission-profile/PARTNER_COMPANY/partner-550e8400-e29b-41d4-a716-446655440000 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Site-Level Emergency Management
```http
GET /v1/attendance-accidents/responder-permission-profile/TONG_PLACE/tong-550e8400-e29b-41d4-a716-446655440000 HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
X-Emergency-Context: SITE_EMERGENCY_COORDINATION
```

### Success Response Example (201 Created)

```json
{
  "uuid": "permission-550e8400-e29b-41d4-a716-446655440001",
  "resource": "CONTRACTOR",
  "resourceUUID": "contractor-550e8400-e29b-41d4-a716-446655440000",
  "userUUID": "user-550e8400-e29b-41d4-a716-446655440001",
  "role": "MANAGER",
  "name": "박응급",
  "phone": "+82-10-1234-5678",
  "email": "emergency.park@contractor.co.kr",
  "jobTitle": {
    "uuid": "job-550e8400-e29b-41d4-a716-446655440001",
    "name": "안전관리자",
    "description": "현장 안전 및 응급 상황 대응 총괄",
    "safetyLevel": "EMERGENCY_RESPONSE",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-08-21T14:30:00.000Z"
  },
  "emergencyContact": {
    "primary": "+82-10-1234-5678",
    "secondary": "+82-2-1234-5678",
    "department": "안전관리팀"
  },
  "certifications": [
    {
      "type": "SAFETY_MANAGER",
      "number": "SM-2024-001234",
      "issuer": "한국산업안전보건공단",
      "validUntil": "2025-12-31T23:59:59.000Z"
    },
    {
      "type": "FIRST_AID",
      "number": "FA-2024-005678",
      "issuer": "대한적십자사",
      "validUntil": "2025-06-30T23:59:59.000Z"
    }
  ],
  "emergencyAuthorization": {
    "level": "SITE_MANAGER",
    "scope": "FULL_SITE_ACCESS",
    "medicalResponseAuth": true,
    "evacuationAuth": true,
    "externalAgencyContactAuth": true
  },
  "organizationInfo": {
    "name": "대한건설주식회사",
    "type": "CONTRACTOR",
    "businessNumber": "123-45-67890",
    "emergencyProtocolVersion": "2024.1.0"
  },
  "lastEmergencyTraining": "2024-03-15T10:00:00.000Z",
  "availabilityStatus": "AVAILABLE",
  "createdAt": "2024-01-20T10:00:00.000Z",
  "updatedAt": "2024-08-21T16:45:00.000Z"
}
```

### Error Response Examples

#### 400 Bad Request - Invalid Resource Type
```json
{
  "statusCode": 400,
  "message": [
    "resource must be one of: CONTRACTOR, PARTNER_COMPANY, TONG_PLACE"
  ],
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid Emergency Token
```json
{
  "statusCode": 401,
  "message": "응급 상황 인증 토큰이 유효하지 않습니다.",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Insufficient Emergency Response Authorization
```json
{
  "statusCode": 403,
  "message": "응급 대응 권한이 부족합니다. 안전 관리자 이상의 권한이 필요합니다.",
  "error": "Forbidden"
}
```

#### 404 Not Found - Responder Profile Not Found
```json
{
  "statusCode": 404,
  "message": "해당 조직의 응급 대응자 정보를 찾을 수 없습니다.",
  "error": "Not Found"
}
```

#### 410 Gone - Emergency System Lockdown
```json
{
  "statusCode": 410,
  "message": "비상 상황으로 인해 시스템이 제한 모드로 전환되었습니다.",
  "error": "Gone"
}
```

## 6. Business Logic

### Core Emergency Response Rules

1. **Responder Authorization Hierarchy**
   - Contractor level: Full access to contractor emergency response protocols
   - Partner company level: Limited to partner-specific emergency procedures
   - TongPlace level: Site-wide emergency coordination and response authority
   - Authorization levels enforce Korean safety law compliance requirements

2. **Emergency Permission Validation**
   - Real-time verification of responder credentials and certifications
   - Safety manager qualification verification for serious accident response
   - Emergency contact information accuracy validation
   - Response authorization scope verification based on incident severity

3. **Serious Accident Compliance (중대재해처벌법)**
   - Mandatory safety manager identification for serious accidents
   - Legal compliance verification for emergency response authorization
   - Audit trail creation for regulatory reporting requirements
   - Emergency protocol version tracking for compliance updates

4. **Multi-Level Response Coordination**
   - Primary responder identification based on organization hierarchy
   - Secondary responder assignment for escalation scenarios
   - Inter-organizational response coordination protocols
   - External agency contact authorization verification

### Permission Profile Integration Logic

1. **Dynamic Profile Retrieval**
   ```javascript
   // Logic flow for responder profile determination
   if (resource === 'CONTRACTOR') {
     profile = await findContractorPermissionProfile(userUUID, resourceUUID);
   } else if (resource === 'PARTNER_COMPANY') {
     profile = await findPartnerCompanyPermissionProfile(userUUID, resourceUUID);
   } else if (resource === 'TONG_PLACE') {
     profile = await findTongPlacePermissionProfile(userUUID, resourceUUID);
   }
   ```

2. **Emergency Authorization Enhancement**
   - Job title mapping to emergency response capabilities
   - Certification verification for medical response authorization
   - Organization-specific emergency protocol access
   - Real-time availability status validation

3. **Compliance Data Enrichment**
   - Safety certification validity verification
   - Emergency training status confirmation
   - Legal authorization scope validation
   - Audit information preparation for regulatory compliance

### Emergency System Integration

1. **Health Status Monitoring**
   - System health verification before responder profile access
   - Emergency system operational status confirmation
   - Fail-safe mode activation for critical system failures
   - Backup responder identification during system issues

2. **Emergency Siren Coordination**
   - Emergency siren system status validation
   - Responder notification system integration
   - Evacuation coordinator identification
   - Multi-site emergency response coordination

## 7. Error Handling

### HTTP Status Codes

| Status Code | Description | Emergency Context |
|-------------|-------------|-------------------|
| 201 | Created | Responder profile successfully retrieved |
| 400 | Bad Request | Invalid resource type or UUID format |
| 401 | Unauthorized | Invalid emergency response token |
| 403 | Forbidden | Insufficient emergency authorization |
| 404 | Not Found | Responder profile not found |
| 408 | Request Timeout | Emergency system response timeout |
| 410 | Gone | Emergency system lockdown active |
| 429 | Too Many Requests | Emergency rate limiting active |
| 500 | Internal Server Error | Critical emergency system failure |
| 503 | Service Unavailable | Emergency system maintenance mode |

### Emergency-Specific Error Handling

1. **Critical System Failures**
   - Automatic failover to backup emergency response systems
   - Emergency contact notification for system administrators
   - Manual override procedures for critical emergency situations
   - Backup responder profile retrieval from cached data

2. **Certification Validation Failures**
   - Expired certification warnings with override capabilities
   - Alternative responder suggestions for invalid certifications
   - Emergency training requirement notifications
   - Temporary authorization procedures for critical incidents

3. **Authorization Cascade Failures**
   - Hierarchical responder fallback mechanisms
   - Cross-organizational responder assignment protocols
   - External emergency service notification triggers
   - Emergency override authorization procedures

## 8. Database Operations

### Primary Emergency Response Entities

1. **Permission Profile Entities**
   - ContractorPermissionProfile: Contractor emergency responders
   - PartnerCompanyPermissionProfile: Partner company emergency personnel
   - TongPlacePermissionProfile: Site-level emergency coordinators

2. **Emergency Certification Tracking**
   - Safety manager certifications and validity periods
   - First aid and emergency response training records
   - Emergency contact information and availability status
   - Legal authorization documentation

3. **Compliance Documentation**
   - Emergency response protocol versions
   - Regulatory compliance status tracking
   - Audit trail information for legal requirements
   - Inter-organizational response agreements

### Emergency Query Optimization

```sql
-- Emergency responder profile retrieval with certification validation
SELECT pp.*, jt.*, cert.*, org.*,
       CASE 
         WHEN cert.validUntil > NOW() THEN 'VALID'
         WHEN cert.validUntil > DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 'EXPIRING'
         ELSE 'EXPIRED'
       END as certification_status
FROM permission_profile pp
JOIN job_title jt ON pp.jobTitleUUID = jt.uuid
LEFT JOIN certifications cert ON pp.userUUID = cert.userUUID
JOIN organization org ON pp.organizationUUID = org.uuid
WHERE pp.userUUID = ? 
  AND pp.organizationUUID = ?
  AND pp.role IN ('OWNER', 'CO_OWNER', 'MANAGER')
  AND org.emergencyResponseEnabled = true;

-- Emergency authorization level verification
SELECT auth.*, protocol.*
FROM emergency_authorization auth
JOIN emergency_protocol protocol ON auth.protocolUUID = protocol.uuid
WHERE auth.userUUID = ? 
  AND auth.organizationUUID = ?
  AND protocol.status = 'ACTIVE'
  AND protocol.version = (
    SELECT MAX(version) 
    FROM emergency_protocol 
    WHERE organizationUUID = ?
  );
```

## 9. Integration Points

### Critical Safety System Dependencies

1. **Emergency Management Service**
   - Real-time responder availability verification
   - Emergency protocol version management
   - Cross-organizational response coordination
   - External agency integration protocols

2. **Certification Management System**
   - Safety certification validity verification
   - Emergency training record validation
   - Legal compliance status monitoring
   - Certification renewal notification system

3. **Emergency Communication System**
   - Responder notification and alert systems
   - Emergency contact information management
   - Multi-channel communication protocols
   - External emergency service integration

### Regulatory Compliance Integration

1. **Serious Accidents Punishment Act Compliance**
   - Mandatory safety manager identification
   - Legal response authorization verification
   - Regulatory reporting data preparation
   - Compliance audit trail maintenance

2. **Occupational Safety and Health Act Integration**
   - Emergency response protocol compliance
   - Safety training requirement verification
   - Incident response authorization tracking
   - Legal liability documentation

## 10. Performance Considerations

### Emergency Response Time Requirements

| Operation | Target Time | Critical Path |
|-----------|-------------|---------------|
| Profile Retrieval | < 100ms | Emergency response authorization |
| Certification Validation | < 200ms | Legal compliance verification |
| Authorization Check | < 50ms | Immediate response capability |
| System Health Verification | < 30ms | System operational status |

### Caching Strategy for Emergency Data

```javascript
// Emergency responder profile caching
const emergencyCache = {
  responderProfiles: {
    ttl: 300,        // 5 minutes - balance freshness with speed
    keyPattern: `emergency:responder:${userUUID}:${resourceType}:${resourceUUID}`
  },
  certifications: {
    ttl: 1800,       // 30 minutes - certifications change less frequently
    keyPattern: `emergency:cert:${userUUID}`
  },
  authorizations: {
    ttl: 600,        // 10 minutes - authorization levels semi-static
    keyPattern: `emergency:auth:${userUUID}:${organizationUUID}`
  }
};
```

## 11. Security & Compliance

### Emergency Response Security Framework

1. **Multi-Factor Emergency Authentication**
   - Primary JWT token validation for user identity
   - Emergency response capability verification
   - Organization membership confirmation
   - Real-time authorization status validation

2. **Critical Data Protection**
   - Emergency contact information encryption at rest
   - Personal certification data protection
   - Medical response authorization security
   - Audit-grade logging for all access events

3. **Regulatory Compliance Security**
   - Korean safety law compliance data protection
   - Emergency response audit trail security
   - Legal authorization documentation security
   - Cross-border emergency response data handling

### Emergency Override Protocols

1. **System Failure Emergency Procedures**
   - Manual responder verification procedures
   - Backup emergency contact systems
   - Paper-based emergency response protocols
   - External emergency service direct contact procedures

2. **Critical Incident Response Security**
   - Elevated access permissions during emergencies
   - Temporary authorization procedures for urgent situations
   - Emergency contact information verification protocols
   - Post-incident security audit requirements

### Audit and Compliance Framework

```json
{
  "auditEvent": {
    "timestamp": "2024-08-21T10:30:00.000Z",
    "eventType": "EMERGENCY_RESPONDER_ACCESS",
    "userUUID": "user-550e8400-e29b-41d4-a716",
    "resourceType": "CONTRACTOR",
    "resourceUUID": "contractor-550e8400-e29b-41d4-a716",
    "emergencyContext": "ACCIDENT_RESPONSE",
    "responderProfile": {
      "retrieved": true,
      "certificationStatus": "VALID",
      "authorizationLevel": "MANAGER"
    },
    "complianceFlags": {
      "seriousAccidentLaw": "COMPLIANT",
      "safetyManagerAuth": true,
      "emergencyTrainingCurrent": true
    },
    "accessMetadata": {
      "ipAddress": "192.168.1.100",
      "userAgent": "HongTong Emergency Response v1.0",
      "systemHealth": "OPERATIONAL"
    }
  }
}
```

---

**API Version:** v1  
**Last Updated:** 2024-08-28  
**Documentation Version:** 1.0  
**Security Classification:** Critical - Emergency Response System  
**Compliance:** Korean Serious Accidents Punishment Act (중대재해처벌법)  
**Reviewed By:** Emergency Response Team, Legal Compliance Team, Safety Engineering Team