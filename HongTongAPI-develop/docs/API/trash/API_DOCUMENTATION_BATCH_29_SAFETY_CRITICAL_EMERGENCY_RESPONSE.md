# Batch 29: Safety-Critical Emergency Response and Incident Management APIs

## Overview

This batch documents the most critical safety and emergency response APIs in the HyeonJangTong platform. These endpoints support real-time emergency response capabilities for construction sites, ensuring worker safety compliance with Korean construction industry safety regulations (중대재해처벌법). The APIs handle emergency siren activation, evacuation management, location tracking, and incident response coordination across organizational hierarchies.

---

## 1. Emergency Activation & Management APIs

### 1.1 Create Emergency Siren (Activate Emergency Response)
**POST** `/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`

**🚨 CRITICAL SAFETY API**: Activates emergency siren system and initiates emergency response protocols including FCM notifications and evacuation procedures.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`
- **Role Restrictions:** None (any authenticated user can activate in emergency)

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier

#### Request Body
```json
{
  "accidentLocationDescription": "string", // Optional accident location description
  "initiateMode": "ALL_DAYS" | "WEEK_DAYS_ONLY", // Emergency activation mode
  "initiateModeNumber": 1 | 2 // Numeric mode identifier
}
```

#### Validation Rules
- `contractorUUID`: Must be valid UUID4 format
- `tongPlaceUUID`: Must be valid UUID4 format with existing TongPlace
- `initiateMode`: Must match emergency siren settings for the TongPlace
- `initiateModeNumber`: Must correspond to initiateMode value
- Activation time must be within configured emergency settings time window
- No existing activating emergency siren for the TongPlace

#### Business Logic
1. **Permission Profile Validation**: Retrieves initiator's permission profile (contractor or partner company)
2. **Setting Validation**: Verifies emergency siren settings exist and match initiate mode
3. **Time Window Validation**: Checks if current time is within allowed activation hours
4. **Attendance Validation**: Confirms initiator has valid attendance record
5. **Conflict Prevention**: Ensures no existing activating siren exists
6. **Target User Generation**: Creates evacuation target list from current day's attendance
7. **FCM Notification Broadcasting**: Sends high-priority emergency notifications to all devices
8. **WebSocket Broadcasting**: Real-time emergency alerts via socket connections

#### Response Format
```json
{
  "emergencySiren": {
    "_id": "ObjectId",
    "accidentState": 1, // Activating state
    "accidentStateName": "활성화중",
    "tongPlaceUUID": "uuid",
    "tongPlaceName": "string",
    "initiatorName": "string",
    "initiatorPhone": "string",
    "initiatorJobTitle": "string",
    "initiatorAffiliatedCompany": "string",
    "accidentLocationDescription": "string",
    "initiatedAtLocal": "ISO8601",
    "initiatedAtUTC": "ISO8601"
  },
  "emergencySirenSetting": {
    "emergencyShelter": "string",
    "emergencyShelterCoordinates": {
      "type": "Point",
      "coordinates": [longitude, latitude]
    },
    "possibleInitiateStartedAt": "ISO8601",
    "possibleInitiateEndedAt": "ISO8601"
  },
  "escapeTargetCount": {
    "totalCount": number,
    "contractorCount": number,
    "partnerCompanyCount": number
  }
}
```

#### Error Responses
- `400 Bad Request`: Invalid parameters, time window violation, or conflicting siren
- `401 Unauthorized`: Missing or invalid JWT token
- `409 Conflict`: Active emergency siren already exists for TongPlace

#### Safety Compliance Notes
- **중대재해처벌법 Compliance**: Automated emergency response logging for regulatory compliance
- **Multi-language Support**: Emergency notifications support 7-language construction workforce
- **Real-time Coordination**: Immediate WebSocket broadcasting for emergency coordination
- **Audit Trail**: Complete emergency activation logging with initiator information

---

### 1.2 Deactivate Emergency Siren (Mark Emergency as Solved)
**PATCH** `/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`

**🚨 CRITICAL SAFETY API**: Terminates active emergency situation and updates evacuation status.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** OWNER, CO_OWNER, MANAGER (contractor roles only)

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier
- `emergencySirenId` (string, ObjectId, required): Emergency siren document identifier

#### Request Body
```json
{
  "isForce": boolean // Optional force termination flag
}
```

#### Validation Rules
- Must have appropriate contractor role permissions (OWNER, CO_OWNER, MANAGER)
- Emergency siren must exist and be in "Activating" state
- Terminator must have valid contractor permission profile

#### Business Logic
1. **Authorization Check**: Validates terminator has contractor management privileges
2. **Permission Profile Retrieval**: Gets terminator's contractor permission profile
3. **Emergency Status Update**: Changes siren status from "Activating" to "Terminated"
4. **Timestamp Recording**: Records termination time with terminator information
5. **FCM Notification**: Sends emergency termination notifications to all evacuees
6. **WebSocket Broadcasting**: Real-time termination alerts
7. **Escape Count Update**: Returns updated evacuation statistics

#### Response Format
```json
{
  "emergencySiren": {
    "_id": "ObjectId",
    "accidentState": 2, // Terminated state
    "accidentStateName": "종료됨",
    "situationTerminatorName": "string",
    "situationTerminatorPhone": "string",
    "situationTerminatorJobTitle": "string",
    "situationTerminatorAffiliatedCompany": "string",
    "terminatedAtLocal": "ISO8601",
    "terminatedAtUTC": "ISO8601"
  },
  "escapeTargetCount": {
    "totalCount": number,
    "escapedCount": number,
    "notEscapedCount": number
  }
}
```

#### Safety Compliance Notes
- **Authorization Control**: Only contractor management can terminate emergencies
- **Complete Audit Trail**: Termination logged with responsible party information
- **Notification Cascade**: All evacuees immediately notified of termination

---

### 1.3 Get Emergency Siren Details
**GET** `/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}`

**📊 SAFETY MONITORING API**: Retrieves specific emergency siren status and details for all users.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** ALL_ROLES (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER)

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier
- `emergencySirenId` (string, ObjectId, required): Emergency siren document identifier

#### Validation Rules
- User must have any valid role for the TongPlace
- Emergency siren must exist

#### Business Logic
- Retrieves emergency siren document with current state information
- Returns null if emergency siren doesn't exist
- Converts MongoDB document to JSON format for response

#### Response Format
```json
{
  "emergencySiren": {
    "_id": "ObjectId",
    "accidentState": number,
    "accidentStateName": "string",
    "tongPlaceUUID": "uuid",
    "tongPlaceName": "string",
    "initiatorName": "string",
    "initiatorPhone": "string",
    "accidentLocationDescription": "string",
    "initiatedAtLocal": "ISO8601",
    "initiatedAtUTC": "ISO8601",
    "terminatedAtLocal": "ISO8601", // If terminated
    "terminatedAtUTC": "ISO8601"    // If terminated
  } | null
}
```

---

### 1.4 Check Active Emergency Sirens in TongPlace
**GET** `/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens-in-tong-place`

**🔍 EMERGENCY STATUS API**: Checks for any active emergency sirens in the construction site.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** ALL_ROLES (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER)

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier

#### Validation Rules
- User must have any valid role for the TongPlace

#### Business Logic
- Searches for any emergency siren in "Activating" state for the TongPlace
- Used by EmergencySirenGuard to check emergency status
- Returns null if no active emergency

#### Response Format
```json
{
  "emergencySiren": {
    "_id": "ObjectId",
    "accidentState": 1, // If active
    "accidentStateName": "활성화중",
    "tongPlaceUUID": "uuid",
    "tongPlaceName": "string",
    "initiatedAtLocal": "ISO8601",
    "initiatedAtUTC": "ISO8601"
  } | null
}
```

#### Usage Context
- **Emergency Status Validation**: Used by system guards to restrict API access during emergencies
- **Real-time Status Checking**: Mobile app emergency status verification
- **Safety Dashboard Integration**: Emergency status display on management dashboards

---

## 2. Escape Management & Tracking APIs

### 2.1 Update Evacuation Status
**PATCH** `/v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state`

**🏃‍♂️ EVACUATION TRACKING API**: Updates individual worker's evacuation status during emergency.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`
- **Role Restrictions:** None (any evacuee can update their own status)

#### Path Parameters
- `emergencySirenId` (string, ObjectId, required): Emergency siren document identifier

#### Request Body
```json
{
  "isEscape": boolean // true = evacuated, false = not evacuated
}
```

#### Validation Rules
- User must be in the emergency siren's evacuation target list
- Emergency siren must exist and be active

#### Business Logic
1. **Target Validation**: Confirms requesting user is in evacuation target list
2. **Status Update**: Updates evacuation status with timestamp
3. **Automatic Timestamping**: Sets escapedAtLocal/UTC when isEscape = true
4. **Statistics Aggregation**: Updates emergency siren's evacuation counts
5. **WebSocket Broadcasting**: Real-time status update to emergency coordinators

#### Response Format
```json
{
  "emergencySirenDocument": {
    "_id": "ObjectId",
    "escapeTargetCount": {
      "totalCount": number,
      "escapedCount": number,
      "notEscapedCount": number
    }
  },
  "escapeTargetUser": {
    "userUUID": "uuid",
    "userName": "string",
    "isEscape": boolean,
    "escapedAtLocal": "ISO8601", // If evacuated
    "escapedAtUTC": "ISO8601"    // If evacuated
  },
  "emergencySirenSetting": {
    "emergencyShelter": "string",
    "emergencyShelterCoordinates": {
      "type": "Point",
      "coordinates": [longitude, latitude]
    }
  }
}
```

#### Safety Compliance Notes
- **Self-Reporting System**: Workers can update their own evacuation status
- **Real-time Tracking**: Immediate status broadcasting for emergency coordination
- **GPS Integration**: Supports location-based evacuation verification

---

### 2.2 Update Evacuation Locations (GPS Tracking)
**PATCH** `/v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations`

**📍 GPS TRACKING API**: Updates worker's GPS location during emergency evacuation.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`
- **Role Restrictions:** None (any evacuee can update their location)

#### Path Parameters
- `emergencySirenId` (string, ObjectId, required): Emergency siren document identifier

#### Request Body
```json
{
  "points": [
    {
      "type": "Point",
      "coordinates": [longitude, latitude],
      "timestamp": "ISO8601"
    }
  ]
}
```

#### Validation Rules
- Points array must contain 1-100 location points
- User must be in the emergency siren's evacuation target list
- Each point must have valid WGS84 coordinates

#### Business Logic
1. **Location History Update**: Adds GPS coordinates to user's location history
2. **Spatial Data Storage**: Stores location data in MongoDB with WGS84 spatial reference
3. **Real-time Broadcasting**: Updates emergency coordinators with location changes
4. **Privacy Controls**: Location data restricted to emergency response personnel

#### Response Format
```json
{
  "escapeTargetUser": {
    "userUUID": "uuid",
    "userName": "string",
    "locationHistory": [
      {
        "type": "Point",
        "coordinates": [longitude, latitude],
        "timestamp": "ISO8601"
      }
    ],
    "lastLocationUpdate": "ISO8601"
  }
}
```

#### Safety Compliance Notes
- **Real-time Location Tracking**: GPS-based evacuation monitoring
- **Privacy Protection**: Location data access restricted during emergencies
- **WGS84 Standard**: Consistent spatial reference system usage

---

### 2.3 Get Evacuation Target Users
**GET** `/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users`

**👥 EVACUEE LIST API**: Retrieves list of all evacuation target users for emergency response coordination.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** ALL_ROLES (emergency coordinators and participants)

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier
- `emergencySirenId` (string, ObjectId, required): Emergency siren document identifier

#### Query Parameters
- `page` (number, optional): Page number for pagination (default: 1)
- `count` (number, optional): Items per page (default: 20)

#### Validation Rules
- User must have valid role for the TongPlace
- Emergency siren must exist

#### Business Logic
- Retrieves all evacuation target users for the emergency
- Includes evacuation status, location data, and contact information
- Supports pagination for large evacuation lists

#### Response Format
```json
{
  "escapeTargetUsers": [
    {
      "userUUID": "uuid",
      "userName": "string",
      "phone": "string",
      "jobTitle": "string",
      "affiliatedCompany": "string",
      "isEscape": boolean,
      "attendanceAtLocal": "ISO8601",
      "escapedAtLocal": "ISO8601", // If evacuated
      "locationHistory": [
        {
          "type": "Point",
          "coordinates": [longitude, latitude],
          "timestamp": "ISO8601"
        }
      ]
    }
  ]
}
```

---

### 2.4 Get Evacuation User Detail
**GET** `/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users/detail`

**🔍 INDIVIDUAL EVACUEE API**: Retrieves detailed information for specific evacuation target user.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** ALL_ROLES (emergency coordinators and participants)

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier
- `emergencySirenId` (string, ObjectId, required): Emergency siren document identifier

#### Query Parameters
- `userUUID` (string, UUID4, required): Target user's unique identifier

#### Validation Rules
- User must have valid role for the TongPlace
- Target user must be in evacuation list

#### Business Logic
- Retrieves detailed evacuation information for specific user
- Includes complete location history and evacuation status
- Used for individual evacuee monitoring

#### Response Format
```json
{
  "escapeTargetUser": {
    "userUUID": "uuid",
    "userName": "string",
    "phone": "string",
    "jobTitle": "string",
    "affiliatedCompany": "string",
    "permissionProfileUUID": "uuid",
    "isEscape": boolean,
    "attendanceAtLocal": "ISO8601",
    "attendanceAtUTC": "ISO8601",
    "escapedAtLocal": "ISO8601", // If evacuated
    "escapedAtUTC": "ISO8601",   // If evacuated
    "locationHistory": [
      {
        "type": "Point",
        "coordinates": [longitude, latitude],
        "timestamp": "ISO8601"
      }
    ]
  }
}
```

---

## 3. Emergency Configuration & Settings APIs

### 3.1 Create Emergency Settings
**POST** `/v1/emergency-sirens/settings/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`

**⚙️ EMERGENCY CONFIGURATION API**: Creates emergency siren settings with evacuation shelter configuration and file uploads.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** OWNER, CO_OWNER, MANAGER (contractor roles)

#### Content Type
- `multipart/form-data` (supports file uploads)

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier

#### Request Body (Form Data)
```json
{
  "emergencyShelter": "string", // Evacuation shelter name
  "emergencyShelterCoordinates": {
    "type": "Point",
    "coordinates": [longitude, latitude]
  },
  "possibleInitiateStartedAt": "ISO8601", // Activation start time
  "possibleInitiateEndedAt": "ISO8601",   // Activation end time
  "initiateMode": "ALL_DAYS" | "WEEK_DAYS_ONLY",
  "initiateModeNumber": 1 | 2,
  "images": [File] // Emergency shelter images (max 10)
}
```

#### Validation Rules
- `possibleInitiateStartedAt` must be before `possibleInitiateEndedAt`
- Maximum 10 images allowed
- Images uploaded to S3 with TongPlace prefix
- Contractor must have management permissions

#### Business Logic
1. **Time Validation**: Ensures activation time window is valid
2. **File Upload Processing**: Uploads images to S3 public bucket
3. **File Record Creation**: Creates database records for uploaded files
4. **Settings Creation**: Stores emergency configuration with file associations
5. **Spatial Data Storage**: Stores evacuation shelter coordinates

#### Response Format
```json
{
  "emergencySirenSetting": {
    "uuid": "uuid",
    "emergencyShelter": "string",
    "emergencyShelterCoordinates": {
      "type": "Point",
      "coordinates": [longitude, latitude]
    },
    "possibleInitiateStartedAt": "ISO8601",
    "possibleInitiateEndedAt": "ISO8601",
    "initiateMode": "string",
    "initiateModeNumber": number,
    "images": [
      {
        "uuid": "uuid",
        "url": "string",
        "name": "string"
      }
    ]
  }
}
```

---

### 3.2 Update Emergency Settings
**PATCH** `/v1/emergency-sirens/settings/{tongPlaceUUID}`

**🔧 SETTINGS UPDATE API**: Updates emergency siren configuration including file management.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** OWNER, CO_OWNER, MANAGER (multi-organization)

#### Content Type
- `multipart/form-data` (supports file uploads)

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier

#### Request Body (Form Data)
```json
{
  "emergencyShelter": "string",
  "emergencyShelterCoordinates": {
    "type": "Point",
    "coordinates": [longitude, latitude]
  },
  "possibleInitiateStartedAt": "ISO8601",
  "possibleInitiateEndedAt": "ISO8601",
  "initiateMode": "ALL_DAYS" | "WEEK_DAYS_ONLY",
  "initiateModeNumber": 1 | 2,
  "images": [File], // New images to add
  "removeImageFileUUIDList": ["uuid"] // Images to remove
}
```

#### Validation Rules
- Multi-organization access (Contractor, PartnerCompany, TongPlace roles)
- File removal validation for existing images
- Time window validation for activation settings

#### Business Logic
1. **Multi-role Authorization**: Supports contractor, partner company, and TongPlace management roles
2. **File Management**: Handles both image additions and removals
3. **Settings Update**: Updates existing emergency configuration
4. **File Cleanup**: Removes specified images from S3 and database

#### Response Format
```json
{
  "emergencySirenSetting": {
    "uuid": "uuid",
    "emergencyShelter": "string",
    "emergencyShelterCoordinates": {
      "type": "Point",
      "coordinates": [longitude, latitude]
    },
    "updatedImages": [
      {
        "uuid": "uuid",
        "url": "string",
        "name": "string"
      }
    ]
  }
}
```

---

### 3.3 Initial Emergency System Check
**GET** `/v1/emergency-sirens/tong-places/{tongPlaceUUID}/first-check`

**🔍 SYSTEM READINESS API**: Validates emergency system configuration and current status.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** ALL_ROLES (system-wide emergency status check)

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier

#### Validation Rules
- User must have valid role for the TongPlace

#### Business Logic
1. **Settings Retrieval**: Gets emergency siren configuration
2. **Status Check**: Checks for any active emergency situations
3. **System Validation**: Ensures emergency system is properly configured

#### Response Format
```json
{
  "emergencySiren": {
    "_id": "ObjectId",
    "accidentState": number,
    "accidentStateName": "string"
  } | null,
  "emergencySirenSetting": {
    "emergencyShelter": "string",
    "emergencyShelterCoordinates": {
      "type": "Point",
      "coordinates": [longitude, latitude]
    },
    "possibleInitiateStartedAt": "ISO8601",
    "possibleInitiateEndedAt": "ISO8601",
    "initiateMode": "string"
  }
}
```

#### Usage Context
- **Mobile App Initialization**: First-time emergency system status check
- **System Readiness Validation**: Ensures emergency settings are configured
- **Emergency Status Dashboard**: Current emergency situation overview

---

### 3.4 Contractor Emergency History
**GET** `/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/siren-list`

**📊 EMERGENCY HISTORY API**: Retrieves paginated list of emergency sirens with evacuation statistics.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Role Restrictions:** Complex multi-organization hierarchy

#### Role Hierarchy
- **Contractor**: OWNER, CO_OWNER, MANAGER (strength: 0)
- **PartnerCompany**: OWNER, CO_OWNER, MANAGER (strength: 1)  
- **TongPlace**: OWNER, CO_OWNER, MANAGER (strength: 2)

#### Path Parameters
- `contractorUUID` (string, UUID4, required): Contractor's unique identifier
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier

#### Query Parameters
- `page` (number, optional): Page number for pagination (default: 1)
- `count` (number, optional): Items per page (default: 20)

#### Validation Rules
- Complex role validation across organizational hierarchy
- Access controlled by role strength levels

#### Business Logic
- Retrieves emergency siren history with evacuation target counts
- Includes aggregated statistics for each emergency
- Supports pagination for emergency history management

#### Response Format
```json
{
  "list": [
    {
      "_id": "ObjectId",
      "accidentState": number,
      "accidentStateName": "string",
      "tongPlaceName": "string",
      "initiatorName": "string",
      "initiatedAtLocal": "ISO8601",
      "terminatedAtLocal": "ISO8601",
      "escapeTargetCount": {
        "totalCount": number,
        "escapedCount": number,
        "notEscapedCount": number,
        "contractorCount": number,
        "partnerCompanyCount": number
      }
    }
  ],
  "setting": {
    "emergencyShelter": "string",
    "initiateMode": "string"
  },
  "totalCount": number
}
```

---

## 4. Safety Incident Management APIs

### 4.1 Get Attendance Accident Details
**GET** `/v1/attendance-accidents/{tongPlaceAttendanceUUID}`

**🚨 INCIDENT INVESTIGATION API**: Retrieves detailed information about workplace accidents for investigation and response.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Emergency Siren Guard
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`
- **Role Restrictions:** Controlled by EmergencySirenGuard during emergencies

#### Path Parameters
- `tongPlaceAttendanceUUID` (string, UUID4, required): Attendance record UUID where accident occurred

#### Validation Rules
- Attendance record must exist and have associated accident record
- Access restricted during active emergency situations

#### Business Logic
1. **Accident Record Retrieval**: Gets complete accident details with attendance info
2. **User Information Mapping**: Includes accident reporter's profile and contact information
3. **Response Team Details**: Shows assigned responders from different organizational levels
4. **Data Restructuring**: Formats response for investigation workflow

#### Response Format
```json
{
  "uuid": "uuid",
  "accidentType": "string",
  "accidentCause": "string",
  "accidentDetail": "string",
  "accidentMeasure": "string", // null if not yet responded
  "accidentMeasureDetail": "string",
  "injuryLevel": "string",
  "medicalTreatment": "string",
  "accidentOccurredAt": "ISO8601",
  "measuredAt": "ISO8601", // Response timestamp
  "register": {
    "name": "string",
    "phone": "string",
    "affiliatedCompany": "string",
    "affiliatedCompanyType": "CONTRACTOR" | "PARTNER_COMPANY",
    "jobTitle": "string"
  },
  "responder": {
    "contractorResponder": {
      "uuid": "uuid",
      "name": "string",
      "phone": "string",
      "role": "string",
      "jobTitle": "string"
    },
    "partnerCompanyResponder": {
      "uuid": "uuid",
      "name": "string",
      "phone": "string", 
      "role": "string",
      "jobTitle": "string"
    },
    "tongPlaceResponder": {
      "uuid": "uuid",
      "name": "string",
      "phone": "string",
      "role": "string",
      "jobTitle": "string"
    }
  }
}
```

#### Safety Compliance Notes
- **Incident Documentation**: Complete accident record for regulatory compliance
- **Multi-level Response**: Tracks responses from contractor, partner company, and site levels
- **중대재해처벌법 Compliance**: Accident documentation for Korean safety law requirements

---

### 4.2 List TongPlace Accidents
**GET** `/v1/attendance-accidents/get-list/{tongPlaceUUID}`

**📋 ACCIDENT REGISTRY API**: Retrieves paginated list of workplace accidents for safety management and compliance reporting.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Emergency Siren Guard + Role-based Access
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`
- **Role Restrictions:** Management roles across organizational hierarchy

#### Role Requirements
- **Contractor**: OWNER, CO_OWNER, MANAGER
- **PartnerCompany**: OWNER, CO_OWNER  
- **TongPlace**: OWNER, CO_OWNER, MANAGER

#### Path Parameters
- `tongPlaceUUID` (string, UUID4, required): Construction site's unique identifier

#### Query Parameters
- `targetDay` (string, ISO8601, required): Target date for accident search
- `page` (number, optional): Page number for pagination (default: 1)
- `count` (number, optional): Items per page (default: 20)

#### Validation Rules
- User must have management permissions for the TongPlace
- Target day is automatically set to start of day for consistent querying

#### Business Logic
1. **Date Normalization**: Converts targetDay to start of day for consistent searching
2. **Accident List Retrieval**: Gets paginated list of accidents for specified date and site
3. **Permission Profile Integration**: Enriches accident data with user permission profiles
4. **Multi-organization Support**: Handles accidents across different company types

#### Response Format
```json
{
  "attendanceAccident": [
    {
      "uuid": "uuid",
      "accidentType": "string",
      "accidentCause": "string", 
      "accidentDetail": "string",
      "accidentMeasure": "string", // null = incident occurred, not null = response completed
      "accidentMeasureDetail": "string",
      "injuryLevel": "string",
      "medicalTreatment": "string",
      "accidentOccurredAt": "ISO8601",
      "measuredAt": "ISO8601",
      "register": {
        "name": "string",
        "phone": "string", // From permission profile
        "affiliatedCompany": "string",
        "affiliatedCompanyType": "CONTRACTOR" | "PARTNER_COMPANY",
        "jobTitle": "string"
      },
      "responder": {
        "contractorResponder": "object | null",
        "partnerCompanyResponder": "object | null", 
        "tongPlaceResponder": "object | null"
      }
    }
  ],
  "count": number // Total count of accidents
}
```

#### Usage Context
- **Safety Dashboard**: Management overview of workplace incidents
- **Regulatory Reporting**: Compliance documentation for safety authorities
- **Trend Analysis**: Accident pattern identification for prevention

---

### 4.3 Update Accident Response Measures
**PATCH** `/v1/attendance-accidents/update-measure/{resource}/{resourceUUID}`

**🔧 INCIDENT RESPONSE API**: Updates accident response measures and marks incidents as resolved with appropriate organizational responder.

#### Authentication
- **Required:** JWT User Authentication + Health Status Check + Emergency Siren Guard
- **Guards:** `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`
- **Role Restrictions:** Based on resource type and organizational hierarchy

#### Path Parameters
- `resource` (string, required): Responder organization type
  - `CONTRACTOR`: Contractor organization response
  - `PARTNER_COMPANY`: Partner company response  
  - `TONG_PLACE`: Site-level response
- `resourceUUID` (string, UUID4, required): Organization's unique identifier

#### Request Body
```json
{
  "tongPlaceAttendanceUUID": "uuid", // Attendance record with accident
  "accidentMeasure": "string",       // Response action taken
  "accidentMeasureDetail": "string"  // Detailed response description
}
```

#### Validation Rules
- Responder must have valid permission profile for specified resource type
- Attendance record must exist and have associated accident
- Resource type must match responder's organizational affiliation

#### Business Logic
1. **Responder Validation**: Validates user has permission profile for specified organization type
2. **Accident Update**: Updates accident record with response measures and responder information
3. **Attendance Note Update**: Marks associated attendance records as "ACCIDENT_MEASURE_COMPLETE"
4. **Multi-level Updates**: Updates attendance notes across contractor, partner company, and TongPlace records
5. **Timestamp Recording**: Records response completion time

#### Response Format
```json
{
  "uuid": "uuid",
  "accidentMeasure": "string",
  "accidentMeasureDetail": "string", 
  "measuredAt": "ISO8601",
  "register": {
    "name": "string",
    "affiliatedCompany": "string",
    "affiliatedCompanyType": "CONTRACTOR" | "PARTNER_COMPANY",
    "jobTitle": "string"
  },
  "responder": {
    "contractorResponder": {
      "uuid": "uuid",
      "name": "string",
      "phone": "string",
      "role": "string",
      "jobTitle": "string"
    },
    "partnerCompanyResponder": "object | null",
    "tongPlaceResponder": "object | null"
  }
}
```

#### Safety Compliance Notes
- **Response Accountability**: Links specific organizational responders to accident resolution
- **Multi-level Coordination**: Enables response from appropriate organizational hierarchy level
- **Attendance Record Integration**: Updates all related attendance records with resolution status
- **Audit Trail**: Complete record of who responded to each incident and when

---

## 5. Authentication and Security Patterns

### EmergencySirenGuard Implementation

The `EmergencySirenGuard` is a critical safety component that restricts API access during active emergency situations:

#### Guard Logic
1. **TongPlace Detection**: Extracts TongPlace UUID from request body, params, or query
2. **Emergency Status Check**: Queries for active emergency sirens in the TongPlace
3. **PC Admin Exception**: Web admin users bypass restrictions during emergencies (per 2024-12-12 policy)
4. **Whitelist Validation**: Emergency-related APIs remain accessible during emergencies
5. **Access Restriction**: Throws ForbiddenException with emergency details if restrictions apply

#### Whitelisted APIs During Emergencies
- All `/emergency-sirens` endpoints
- Back-office admin endpoints
- Emergency response coordination APIs

#### Exception Response Format
```json
{
  "message": "Forbidden: {tongPlaceUUID} is Emergency siren activated TongPlace",
  "emergencySiren": {
    "_id": "ObjectId",
    "accidentState": 1,
    "accidentStateName": "활성화중"
  },
  "escapeTarget": {
    "userUUID": "uuid",
    "isEscape": boolean,
    "locationHistory": "array"
  } | null
}
```

### Role-Based Security Matrix

#### Emergency Activation
- **Any User**: Can activate emergency sirens (safety-first approach)
- **Contractor Management**: Required for emergency termination

#### Emergency Configuration  
- **Contractor Roles**: OWNER, CO_OWNER, MANAGER can create/update settings
- **Multi-organization**: Settings updates support contractor, partner company, and TongPlace management

#### Incident Management
- **Management Roles**: Required for accident list access and response coordination
- **Organizational Hierarchy**: Responders must have appropriate permission profiles

#### Evacuation Tracking
- **Self-Service**: Any evacuee can update their own evacuation status and location
- **Management Access**: Emergency coordinators can view all evacuee information

---

## 6. Technical Implementation Notes

### MongoDB Integration
- **Emergency Documents**: Stored in MongoDB with complex aggregation for evacuation statistics
- **Spatial Data**: WGS84 coordinate system for GPS tracking
- **Real-time Updates**: Transaction-based operations with MongoDB sessions

### WebSocket Broadcasting  
- **Emergency Alerts**: Real-time emergency activation/deactivation notifications
- **Location Updates**: Live GPS tracking broadcasts to emergency coordinators
- **Status Changes**: Immediate evacuation status updates

### FCM Push Notifications
- **High Priority**: Emergency notifications use maximum priority settings
- **Multi-platform**: Android, iOS, and Web push notification support
- **Critical Sound**: Emergency-specific sound profiles for maximum attention

### File Management
- **S3 Storage**: Emergency shelter images stored in S3 public buckets
- **File Associations**: Database records link uploaded files to emergency settings
- **Cleanup Operations**: Automatic file removal when settings are updated

### Korean Construction Safety Compliance

#### 중대재해처벌법 (Serious Accident Punishment Act)
- **Audit Logging**: Complete emergency response logging for regulatory compliance
- **Response Documentation**: Detailed incident response tracking with responsible parties
- **Multi-language Support**: Emergency procedures support 7-language workforce
- **Real-time Coordination**: Immediate emergency response capability as required by law

#### Safety Standards Integration
- **Permission Hierarchy**: Role-based emergency response following construction industry standards
- **Attendance Integration**: Emergency response tied to daily attendance records
- **Organizational Responsibility**: Clear accountability chains for emergency response

---

## 7. Error Handling and Response Codes

### Common HTTP Status Codes
- `200 OK`: Successful retrieval operations
- `201 Created`: Successful emergency activation or settings creation
- `400 Bad Request`: Invalid parameters, time violations, or business logic errors
- `401 Unauthorized`: Missing or invalid authentication
- `403 Forbidden`: Insufficient permissions or emergency access restrictions  
- `404 Not Found`: Emergency siren or accident record not found
- `409 Conflict`: Conflicting emergency siren activation attempts

### Emergency-Specific Error Responses

#### Emergency Activation Conflicts
```json
{
  "message": "Exist Activating Emergency Siren in TongPlace",
  "statusCode": 409
}
```

#### Time Window Violations
```json
{
  "message": "Bad Request: 22:30:00 is not between 06:00:00 and 18:00:00", 
  "statusCode": 400
}
```

#### Access Restrictions During Emergencies
```json
{
  "message": "Forbidden: tongPlaceUUID is Emergency siren activated TongPlace",
  "emergencySiren": { /* emergency details */ },
  "escapeTarget": { /* user evacuation info */ },
  "statusCode": 403
}
```

---

## 8. API Usage Examples

### Emergency Activation Workflow
```bash
# 1. Check emergency system status
GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/first-check

# 2. Activate emergency siren
POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
Content-Type: application/json
{
  "accidentLocationDescription": "건설 현장 2층 작업 구역",
  "initiateMode": "ALL_DAYS", 
  "initiateModeNumber": 1
}

# 3. Monitor evacuation status
GET /v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users

# 4. Update personal evacuation status
PATCH /v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state
{
  "isEscape": true
}

# 5. Terminate emergency
PATCH /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}
{
  "isForce": false
}
```

### Incident Response Workflow
```bash
# 1. List recent accidents 
GET /v1/attendance-accidents/get-list/{tongPlaceUUID}?targetDay=2024-01-15T00:00:00.000Z

# 2. Get accident details
GET /v1/attendance-accidents/{tongPlaceAttendanceUUID}

# 3. Update response measures
PATCH /v1/attendance-accidents/update-measure/CONTRACTOR/{contractorUUID}
{
  "tongPlaceAttendanceUUID": "uuid",
  "accidentMeasure": "응급처치 완료 및 병원 이송",
  "accidentMeasureDetail": "즉시 응급처치를 실시하고 119 신고 후 병원 이송 조치 완료"
}
```

---

## 9. Performance and Scalability Considerations

### Database Optimization
- **MongoDB Aggregation**: Efficient evacuation count calculations using aggregation pipelines
- **Spatial Indexing**: GeoSpatial indexes for location-based queries
- **Transaction Management**: MongoDB transactions for data consistency during emergencies

### Real-time Performance
- **WebSocket Scaling**: Redis adapter for WebSocket scaling across multiple server instances
- **FCM Batch Processing**: Efficient notification delivery to large user groups
- **Location Update Throttling**: Controlled GPS update frequency to prevent system overload

### Emergency Response SLA
- **Sub-second Activation**: Emergency siren activation targets under 1 second response time
- **Real-time Notifications**: FCM notifications delivered within 2-3 seconds
- **GPS Update Frequency**: Location updates processed every 30 seconds during emergencies

---

This comprehensive documentation covers all 15 safety-critical APIs identified for Batch 29, providing complete implementation details, security patterns, and regulatory compliance information essential for Korean construction industry safety management.