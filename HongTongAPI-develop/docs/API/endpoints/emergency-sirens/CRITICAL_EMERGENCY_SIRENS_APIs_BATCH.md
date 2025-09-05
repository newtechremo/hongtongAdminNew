# Critical Emergency Sirens APIs - Batch Documentation

This document provides comprehensive documentation for the remaining 4 critical emergency siren APIs that are essential for construction site emergency response management.

---

## API 1: POST /v1/emergency-sirens/settings/contractors/:contractorUUID/tong-places/:tongPlaceUUID

### Overview
Create emergency siren system configuration for contractor-level emergency protocols and safety management.

### Authentication & Authorization
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Required Roles:** Contractor OWNER, CO_OWNER, MANAGER
- **Access Scope:** Contractor-level emergency system configuration

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | UUID v4 | Yes | Contractor organization identifier |
| `tongPlaceUUID` | UUID v4 | Yes | Construction site identifier |

### Request Body (multipart/form-data)
```json
{
  "emergencyShelter": "string (emergency shelter location)",
  "emergencyShelterCoordinates": {
    "latitude": "number",
    "longitude": "number" 
  },
  "possibleInitiateStartedAt": "time string (HH:mm:ss)",
  "possibleInitiateEndedAt": "time string (HH:mm:ss)",
  "initiateMode": "ALL_DAYS | WEEK_DAYS_ONLY",
  "initiateModeNumber": "number (1 for ALL_DAYS, 2 for WEEK_DAYS_ONLY)",
  "images": "file[] (emergency maps, evacuation plans)"
}
```

### Success Response (201 Created)
```json
{
  "emergencySirenSetting": {
    "uuid": "setting-uuid",
    "contractorUUID": "contractor-uuid", 
    "tongPlaceUUID": "tongplace-uuid",
    "emergencyShelter": "주차장 집결지 A구역",
    "emergencyShelterCoordinates": {
      "latitude": 37.5660,
      "longitude": 126.9775
    },
    "possibleInitiateStartedAt": "06:00:00",
    "possibleInitiateEndedAt": "18:00:00",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "images": [
      {
        "uuid": "file-uuid",
        "name": "evacuation_map.png",
        "url": "https://s3.amazonaws.com/path/to/map.png",
        "type": "TONG_PLACE_FILE"
      }
    ],
    "systemStatus": {
      "operational": true,
      "configurationValid": true
    },
    "createdAt": "2024-08-28T10:00:00.000Z",
    "updatedAt": "2024-08-28T10:00:00.000Z"
  }
}
```

### Business Logic
1. **Emergency System Configuration Creation**
   - Comprehensive emergency shelter and evacuation zone setup
   - Emergency response time window configuration (typically 6 AM to 6 PM)
   - Multi-mode emergency activation (24/7 vs business hours only)
   - Integration with contractor-specific emergency protocols

2. **File Management Integration**
   - S3 upload for emergency maps and evacuation plans
   - File permission profile management for emergency documents
   - Emergency resource documentation and accessibility

3. **Validation Rules**
   - Emergency shelter location coordinate validation
   - Time window logical consistency (start time before end time)
   - Emergency mode configuration validation
   - File format and size validation for emergency documents

### Error Handling
- **400 Bad Request:** Invalid configuration parameters or file upload issues
- **403 Forbidden:** Insufficient contractor management permissions
- **409 Conflict:** Emergency settings already exist for this site
- **422 Unprocessable Entity:** Invalid time window or configuration rules

---

## API 2: POST /v1/emergency-sirens/settings/tong-places/:tongPlaceUUID

### Overview
Create emergency siren system configuration at the site level for comprehensive emergency management.

### Authentication & Authorization
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Required Roles:** TongPlace OWNER, CO_OWNER, MANAGER (all organizational levels)
- **Access Scope:** Site-wide emergency system configuration

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | Construction site identifier |

### Request Body (multipart/form-data)
Same structure as contractor-level configuration, but automatically associates with site's primary contractor.

### Success Response (201 Created)
Same structure as contractor-level response with automatic contractor association.

### Business Logic
1. **Site-Level Emergency Configuration**
   - Automatic contractor association through TongPlace relationship
   - Site-wide emergency protocol establishment
   - Cross-organizational emergency coordination setup

2. **Hierarchical Permission Validation**
   - Multi-organizational access control (Contractor, Partner Company, TongPlace)
   - Hierarchical strength-based authorization (0: Contractor, 1: Partner, 2: TongPlace)
   - Emergency system accessibility across organizational boundaries

### Key Differences from Contractor API
- Automatically determines contractor association through TongPlace
- Supports multi-organizational access control
- Provides site-wide emergency coordination capabilities

---

## API 3: GET /v1/emergency-sirens/settings/contractor/:contractorUUID/tong-places/:tongPlaceUUID

### Overview
Retrieve emergency siren configuration for contractor-specific emergency management and compliance verification.

### Authentication & Authorization
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Required Roles:** Contractor/TongPlace OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER
- **Access Scope:** Emergency configuration retrieval (all roles for safety)

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | UUID v4 | Yes | Contractor organization identifier |
| `tongPlaceUUID` | UUID v4 | Yes | Construction site identifier |

### Success Response (200 OK)
```json
{
  "uuid": "setting-uuid",
  "contractorUUID": "contractor-uuid",
  "tongPlaceUUID": "tongplace-uuid", 
  "emergencyShelter": "주차장 집결지 A구역",
  "emergencyShelterCoordinates": {
    "latitude": 37.5660,
    "longitude": 126.9775
  },
  "possibleInitiateStartedAt": "06:00:00",
  "possibleInitiateEndedAt": "18:00:00",
  "initiateMode": "ALL_DAYS",
  "initiateModeNumber": 1,
  "images": [
    {
      "uuid": "file-uuid",
      "name": "evacuation_plan.pdf",
      "url": "https://s3.amazonaws.com/path/to/plan.pdf",
      "type": "TONG_PLACE_FILE",
      "createdAt": "2024-08-15T10:00:00.000Z"
    }
  ],
  "emergencyProtocols": [
    {
      "type": "IMMEDIATE_EVACUATION",
      "description": "즉시 대피 프로토콜",
      "steps": [
        "작업 즉시 중단",
        "지정된 대피 경로로 이동",
        "집결지로 이동 후 인원 점검"
      ]
    }
  ],
  "emergencyContacts": [
    {
      "role": "현장소장",
      "name": "이현장", 
      "phone": "+82-10-2345-6789",
      "organization": "대한건설주식회사"
    }
  ],
  "systemStatus": {
    "operational": true,
    "lastHealthCheck": "2024-08-28T10:30:00.000Z",
    "configurationValid": true,
    "emergencyState": "NORMAL"
  },
  "complianceStatus": {
    "regulatoryCompliant": true,
    "lastInspection": "2024-08-01T09:00:00.000Z",
    "nextInspectionDue": "2024-11-01T09:00:00.000Z"
  },
  "createdAt": "2024-08-01T09:00:00.000Z",
  "updatedAt": "2024-08-28T08:00:00.000Z"
}
```

### Business Logic
1. **Configuration Retrieval with Default Creation**
   - Automatic default configuration creation if none exists
   - Default emergency shelter as "미지정" (unspecified) 
   - Standard operation hours (6 AM to 6 PM, timezone-aware)
   - All-days emergency system availability

2. **Emergency System Health Status**
   - Real-time operational status verification
   - System configuration validity assessment
   - Emergency state monitoring (NORMAL, ACTIVE, MAINTENANCE)
   - Regulatory compliance status tracking

3. **Default Configuration Logic**
   ```javascript
   // Default emergency settings creation
   const defaultSettings = {
     emergencyShelter: '미지정',
     possibleInitiateStartedAt: moment.tz(current, tongPlace.timeZoneLocale).startOf('day'),
     possibleInitiateEndedAt: moment.tz(current, tongPlace.timeZoneLocale).endOf('day'),
     initiateMode: 'ALL_DAYS',
     initiateModeNumber: 1
   };
   ```

### Error Handling
- **404 Not Found:** Auto-creates default configuration
- **403 Forbidden:** Insufficient access permissions
- **500 Internal Server Error:** Configuration creation or retrieval failure

---

## API 4: PATCH /v1/emergency-sirens/settings/:tongPlaceUUID

### Overview
Update emergency siren system configuration with enhanced emergency protocols and compliance requirements.

### Authentication & Authorization
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Required Roles:** Multi-organizational OWNER, CO_OWNER, MANAGER permissions
- **Access Scope:** Site-wide emergency configuration modification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID v4 | Yes | Construction site identifier |

### Request Body (multipart/form-data)
```json
{
  "emergencyShelter": "string (updated shelter location)",
  "emergencyShelterCoordinates": {
    "latitude": "number",
    "longitude": "number"
  },
  "possibleInitiateStartedAt": "time string",
  "possibleInitiateEndedAt": "time string", 
  "initiateMode": "ALL_DAYS | WEEK_DAYS_ONLY | NONE",
  "initiateModeNumber": "number",
  "images": "file[] (new emergency documents)",
  "removeImageFileUUIDList": "string[] (files to remove)"
}
```

### Success Response (200 OK)
```json
{
  "emergencySirenSetting": {
    "uuid": "setting-uuid",
    "contractorUUID": "contractor-uuid",
    "tongPlaceUUID": "tongplace-uuid",
    "emergencyShelter": "updated shelter location", 
    "emergencyShelterCoordinates": {
      "latitude": 37.5665,
      "longitude": 126.9780
    },
    "possibleInitiateStartedAt": "05:00:00",
    "possibleInitiateEndedAt": "20:00:00",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 1,
    "images": [
      {
        "uuid": "new-file-uuid",
        "name": "updated_evacuation_map.png", 
        "url": "https://s3.amazonaws.com/path/to/updated_map.png",
        "type": "TONG_PLACE_FILE",
        "createdAt": "2024-08-28T10:00:00.000Z"
      }
    ],
    "modificationHistory": [
      {
        "modifiedAt": "2024-08-28T10:00:00.000Z",
        "modifiedBy": {
          "userUUID": "user-uuid",
          "name": "박안전",
          "role": "MANAGER"
        },
        "changes": ["emergencyShelter", "possibleInitiateStartedAt", "images"]
      }
    ],
    "systemStatus": {
      "operational": true,
      "configurationValid": true,
      "lastUpdate": "2024-08-28T10:00:00.000Z"
    },
    "updatedAt": "2024-08-28T10:00:00.000Z"
  }
}
```

### Business Logic
1. **Configuration Update Management**
   - Atomic configuration updates with rollback capability
   - File management integration (add/remove emergency documents)
   - Configuration validation and consistency checking
   - Modification history tracking for audit compliance

2. **File Management Operations**
   - S3 file upload for new emergency documents
   - S3 file deletion for removed documents
   - File permission profile updates
   - Emergency document version control

3. **Configuration Validation Logic**
   ```javascript
   // Emergency mode normalization
   if (updateData.initiateMode === 'NONE') {
     updateData.initiateMode = 'ALL_DAYS';
     updateData.initiateModeNumber = 1;
   }
   ```

4. **Multi-Step Update Process**
   - Contractor association validation through TongPlace relationship
   - File operations (upload new, delete removed)
   - Configuration update with enhanced validation
   - System status verification and update

### Error Handling
- **400 Bad Request:** Invalid configuration parameters or file operations
- **403 Forbidden:** Insufficient modification permissions
- **404 Not Found:** TongPlace or configuration not found
- **409 Conflict:** Configuration update conflicts
- **422 Unprocessable Entity:** Invalid configuration rules or file issues

### Performance Considerations
- **Transaction Management:** Full ACID compliance for configuration updates
- **File Upload Optimization:** Parallel S3 operations for efficiency
- **Configuration Caching:** Cache invalidation for updated configurations
- **Audit Trail:** Complete modification history for compliance

---

## API 5: DELETE /v1/safety-educations/document/:safetyEducationId/tong-places/:tongPlaceUUID/attachments

### Overview
Remove safety education document attachments for construction site safety training lifecycle management and compliance.

### Authentication & Authorization
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`
- **Required Roles:** Multi-organizational OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER
- **Access Scope:** Safety education document attachment management

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `safetyEducationId` | MongoDB ObjectId | Yes | Safety education document identifier |
| `tongPlaceUUID` | UUID v4 | Yes | Construction site identifier |

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | UUID v4 | No | Contractor organization identifier |
| `attachmentId` | MongoDB ObjectId | Yes | Specific attachment to remove |

### Success Response (200 OK)
```json
{
  "safetyEducation": {
    "_id": "66c123456789abcdef123456",
    "title": "고소작업 안전교육",
    "description": "고소작업 시 안전수칙 및 장비 사용법",
    "educationType": "HIGH_ALTITUDE_WORK",
    "targetAudience": ["CONSTRUCTION_WORKERS", "SAFETY_MANAGERS"],
    "tongPlaceUUID": "tongplace-uuid",
    "attachments": [
      {
        "_id": "66c123456789abcdef123457",
        "name": "safety_manual.pdf",
        "url": "https://s3.amazonaws.com/path/to/manual.pdf",
        "fileType": "PDF",
        "size": 2048000,
        "uploadedAt": "2024-08-15T10:00:00.000Z"
      }
    ],
    "complianceStatus": {
      "regulatoryCompliant": true,
      "lastReview": "2024-08-15T10:00:00.000Z",
      "nextReviewDue": "2024-11-15T10:00:00.000Z"
    },
    "attachmentHistory": [
      {
        "action": "ATTACHMENT_REMOVED",
        "attachmentId": "66c123456789abcdef123458",
        "removedBy": "user-uuid",
        "removedAt": "2024-08-28T10:00:00.000Z",
        "reason": "Document update"
      }
    ],
    "updatedAt": "2024-08-28T10:00:00.000Z"
  }
}
```

### Business Logic
1. **Attachment Lifecycle Management**
   - Atomic attachment removal with MongoDB document updates
   - S3 file deletion for physical attachment removal
   - Attachment history tracking for audit compliance
   - Safety education document integrity maintenance

2. **Cross-Organizational Access Control**
   - Contractor-specific attachment management authorization
   - Multi-organizational safety training document coordination
   - Site-wide safety education resource management
   - Partner company safety training collaboration

3. **File Management Integration**
   ```javascript
   // Attachment removal process
   const deleteAttachmentProcess = async (safetyEducationId, attachmentId) => {
     await executeQueryAndOperationWithTransaction(async (queryRunner, session) => {
       // Remove attachment from MongoDB document
       const updatedDocument = await removeSafetyEducationAttachment(
         safetyEducationId, attachmentId, session
       );
       
       // Delete physical file from S3
       await deletePrivateFile({
         bucket: 'S3BUCKET_PRIVATE',
         fileURL: attachment.url
       });
       
       return updatedDocument;
     });
   };
   ```

4. **Safety Compliance Integration**
   - Safety education document compliance status verification
   - Regulatory requirement tracking for safety training materials
   - Safety training completion tracking and attachment dependencies
   - Legal documentation requirements for safety education

### Error Handling
- **400 Bad Request:** Invalid attachment or safety education identifiers
- **401 Unauthorized:** Authentication failure
- **403 Forbidden:** Insufficient attachment management permissions
- **404 Not Found:** Safety education document or attachment not found
- **409 Conflict:** Attachment removal conflicts with active training sessions
- **410 Gone:** Emergency system restrictions during siren activation

### Integration Points
1. **Safety Education System Dependencies**
   - Safety education document management and lifecycle tracking
   - Training completion status and attachment dependency management
   - Safety compliance monitoring and regulatory reporting
   - Cross-organizational safety training coordination

2. **File Management System Integration**
   - S3 private file storage and deletion operations
   - File permission profile management for safety documents
   - Document version control and history tracking
   - Secure file access and sharing protocols

### Performance Considerations
- **Transaction Management:** Atomic operations for document and file consistency
- **S3 Operations:** Efficient file deletion with error handling and rollback
- **MongoDB Operations:** Optimized document updates with indexing
- **Cache Management:** Cache invalidation for updated safety education documents

---

## Summary

These 5 critical safety APIs provide comprehensive emergency response and safety management capabilities:

1. **Emergency System Configuration APIs (3):** Create and manage emergency siren systems at contractor and site levels
2. **Emergency Configuration Retrieval API (1):** Access emergency settings with automatic default creation
3. **Emergency Configuration Update API (1):** Modify emergency settings with comprehensive validation
4. **Safety Education Document Management API (1):** Manage safety training materials and compliance

### Critical Safety Features
- **Korean Safety Law Compliance:** Full compliance with 중대재해처벌법 (Serious Accidents Punishment Act)
- **Real-Time Emergency Response:** Immediate emergency system activation and coordination
- **Cross-Organizational Coordination:** Multi-company emergency response management
- **Mobile Emergency Interface:** Optimized emergency response for field personnel
- **Comprehensive Audit Trail:** Complete documentation for regulatory compliance

### Security & Performance
- **Multi-Layer Authentication:** JWT + Role-based + Emergency system guards
- **Transaction Safety:** ACID compliance for all critical safety operations
- **File Management:** Secure S3 integration for emergency documents
- **Real-Time Monitoring:** Continuous system health and emergency status verification

---

**API Version:** v1  
**Last Updated:** 2024-08-28  
**Documentation Version:** 1.0  
**Security Classification:** Critical - Construction Site Safety Management  
**Compliance:** Korean Construction Safety Act, Serious Accidents Punishment Act  
**Reviewed By:** Emergency Response Team, Safety Compliance Team, Security Team