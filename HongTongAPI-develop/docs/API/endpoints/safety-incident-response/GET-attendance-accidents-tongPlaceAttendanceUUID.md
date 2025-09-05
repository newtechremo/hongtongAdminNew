# GET /v1/attendance-accidents/{tongPlaceAttendanceUUID}

## Overview
**CRITICAL SAFETY API** - Retrieves comprehensive accident details for a specific construction worker attendance incident. This endpoint is essential for emergency response coordination, regulatory compliance reporting, and multi-organizational incident management across the construction industry.

**Business Context**: Enables authorized personnel to access detailed accident information for workers at construction sites, supporting immediate response actions, investigation procedures, and compliance with occupational health and safety regulations.

**Safety-Critical Importance**: 
- Immediate access to accident details for emergency responders
- Essential for coordinating multi-organizational incident response
- Supports regulatory compliance for workplace safety standards
- Enables proper documentation for insurance and legal proceedings

## Endpoint Details
- **URL**: `/v1/attendance-accidents/{tongPlaceAttendanceUUID}`
- **Method**: `GET`
- **Controller**: `AttendanceAccidentsController.findOneAttendanceAccidentWithAttendanceUUID()`
- **Service Layer**: `AttendanceAccidentsService.findOneAttendanceAccidentWithAttendanceUUID()`

## Authentication & Authorization

### Security Framework
```typescript
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
```

**Multi-Layer Security**:
1. **HealthStatusCheckGuard**: Ensures system operational status for critical safety operations
2. **JWTUserGuard**: Validates authenticated user access with proper JWT token
3. **EmergencySirenGuard**: Emergency protocol compliance - restricts access during emergency situations except for whitelisted operations

**Authorization Requirements**:
- Valid JWT authentication token required
- System must be in operational status
- Access controlled during emergency siren activation (safety protocol)
- No specific role restrictions - accessible to all authenticated users with proper permissions

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## Path Parameters

### tongPlaceAttendanceUUID
- **Type**: `string` (UUID v4)
- **Required**: `true`
- **Description**: The unique identifier of the construction site attendance record that has an associated accident
- **Validation**: Must be a valid UUID v4 format
- **Usage**: Links the accident record to the specific worker's attendance on the day the incident occurred

**Example**: `123e4567-e89b-12d3-a456-426614174000`

## Request Example

```bash
curl -X GET \
  'https://api.hongtong.com/v1/attendance-accidents/123e4567-e89b-12d3-a456-426614174000' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

## Response Schema

### Success Response (200 OK)

```json
{
  "uuid": "string",
  "tongPlaceUUID": "string", 
  "attendanceDateLocal": "2024-12-15T09:00:00+09:00",
  "attendanceDateUTC": "2024-12-15T00:00:00Z",
  "accidentOccurTime": "2024-12-15T14:30:00Z",
  "accidentMeasureTime": "2024-12-15T14:45:00Z",
  "accidentReason": "Worker slipped on wet surface near excavation area",
  "accidentMeasure": "First aid administered, worker transported to medical facility, area secured and marked",
  "createdAt": "2024-12-15T14:31:00Z",
  "updatedAt": "2024-12-15T14:50:00Z",
  "register": {
    "name": "김철수",
    "phone": "+82-10-1234-5678",
    "affiliatedCompany": "한국건설 주식회사",
    "affiliatedCompanyType": "CONTRACTOR",
    "jobTitle": {
      "uuid": "job-title-uuid",
      "name": "현장 작업자",
      "description": "일반 건설 작업 담당"
    }
  },
  "responder": {
    "contractorResponder": {
      "uuid": "contractor-permission-profile-uuid",
      "contractor": {
        "uuid": "contractor-uuid",
        "businessName": "한국건설 주식회사"
      },
      "user": {
        "uuid": "responder-user-uuid",
        "profile": {
          "name": "이안전",
          "phone": "+82-10-9876-5432"
        }
      },
      "role": "MANAGER",
      "jobTitle": "안전관리자"
    },
    "partnerCompanyResponder": null,
    "tongPlaceResponder": {
      "uuid": "tongplace-permission-profile-uuid", 
      "tongPlace": {
        "uuid": "tongplace-uuid",
        "name": "서울역 복합개발사업"
      },
      "user": {
        "uuid": "site-manager-uuid",
        "profile": {
          "name": "박현장",
          "phone": "+82-10-5555-7777"
        }
      },
      "role": "OWNER",
      "jobTitle": "현장소장"
    }
  }
}
```

### Response Field Descriptions

#### Core Accident Information
- **uuid**: Unique identifier for the accident record
- **tongPlaceUUID**: Construction site where accident occurred
- **attendanceDateLocal**: Date of attendance in local timezone (Korea Standard Time)
- **attendanceDateUTC**: Date of attendance in UTC for system consistency
- **accidentOccurTime**: Precise timestamp when accident occurred (UTC)
- **accidentMeasureTime**: Timestamp when response measures were completed (UTC)
- **accidentReason**: Detailed description of accident cause and circumstances
- **accidentMeasure**: Comprehensive description of response actions taken

#### Register (Accident Victim Information)
- **name**: Full name of the worker involved in accident
- **phone**: Contact phone number of the worker
- **affiliatedCompany**: Name of company the worker belongs to
- **affiliatedCompanyType**: Type of company (CONTRACTOR, PARTNER_COMPANY, TONG_PLACE)
- **jobTitle**: Detailed job title information including role description

#### Responder (Multi-Organizational Response Team)
**Three-tier response system supporting different organizational levels**:

1. **contractorResponder**: Contractor company safety manager/response personnel
2. **partnerCompanyResponder**: Partner company designated responder (if applicable)  
3. **tongPlaceResponder**: Construction site management response personnel

Each responder includes:
- User profile information (name, contact)
- Organizational affiliation details
- Role and job title within response hierarchy
- Permission levels for incident management

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "error": "Unauthorized"
}
```

### 403 Forbidden - Emergency Siren Active
```json
{
  "statusCode": 403,
  "message": "Forbidden. {tongPlaceUUID} is Emergency siren activated TongPlace",
  "emergencySiren": {
    "_id": "emergency-siren-id",
    "tongPlaceUUID": "tongplace-uuid",
    "isActive": true,
    "activatedAt": "2024-12-15T14:00:00Z"
  },
  "escapeTarget": {
    "userUUID": "user-uuid",
    "isEscapeTarget": true,
    "currentLocation": {
      "latitude": 37.5665,
      "longitude": 126.9780
    }
  }
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Attendance accident not found for the provided attendance UUID",
  "error": "Not Found"
}
```

### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Resource no longer available",
  "error": "Gone"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many requests",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while retrieving accident details",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic & Data Flow

### Core Processing Flow
1. **Request Validation**: Validates UUID format for tongPlaceAttendanceUUID parameter
2. **Authentication Check**: Verifies JWT token and user permissions
3. **Emergency Protocol Check**: Validates system status and emergency siren state
4. **Database Query**: Retrieves accident record with full relational data
5. **Data Transformation**: Formats response with separated register/responder structures
6. **Response Assembly**: Constructs comprehensive accident details response

### Database Relations Retrieved
- **TongPlaceAttendance**: Core attendance record linked to accident
- **User Profile**: Victim's personal and contact information
- **Job Title**: Role and responsibility details
- **Permission Profiles**: Multi-organizational responder information
  - Contractor permission profiles
  - Partner company permission profiles  
  - Construction site permission profiles

### Data Processing Rules
- Removes internal relational objects from response
- Separates victim information into `register` object
- Organizes responder information by organizational hierarchy
- Maintains audit trail with created/updated timestamps
- Preserves timezone information for regulatory compliance

## Integration Points

### Related Systems
- **Attendance Management System**: Links to worker attendance records
- **Emergency Response System**: Integrates with emergency siren protocols
- **User Management**: Accesses user profiles and contact information
- **Permission System**: Multi-organizational access control
- **Construction Site Management**: Site-specific safety protocols

### Dependent Services
- **AttendanceAccidentsService**: Core business logic layer
- **Database Layer**: TypeORM entity management
- **Authentication Service**: JWT token validation
- **Emergency Siren Service**: Emergency protocol enforcement

## Performance Characteristics

### Database Impact
- **Read Operations**: Single complex query with multiple joins
- **Caching**: No explicit caching layer - real-time safety data required
- **Query Complexity**: Moderate - joins across attendance, user, and permission tables

### Response Time Expectations
- **Target Response Time**: < 500ms for critical safety information
- **Database Query Time**: ~100-200ms for relational data retrieval
- **Data Processing**: ~50-100ms for response formatting

## Regulatory Compliance

### Safety Standards
- **KOSHA Compliance**: Meets Korean Occupational Safety and Health Administration requirements
- **Incident Reporting**: Supports mandatory workplace accident documentation
- **Data Retention**: Maintains audit trail for regulatory inspections
- **Emergency Response**: Integrates with emergency protocol requirements

### Data Privacy
- **Personal Information**: Handles worker personal data according to privacy regulations
- **Contact Information**: Secures phone numbers and emergency contact details
- **Medical Information**: Supports integration with medical response systems

## Usage Examples

### Emergency Response Scenario
```javascript
// Emergency responder accessing accident details
const response = await fetch('/v1/attendance-accidents/123e4567-e89b-12d3-a456-426614174000', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' + emergencyResponderToken,
    'Content-Type': 'application/json'
  }
});

const accidentDetails = await response.json();

// Extract critical information for emergency response
const victimInfo = {
  name: accidentDetails.register.name,
  phone: accidentDetails.register.phone,
  company: accidentDetails.register.affiliatedCompany
};

const siteManager = accidentDetails.responder.tongPlaceResponder;
const emergencyContact = siteManager.user.profile.phone;
```

### Regulatory Reporting Integration
```javascript
// Safety compliance officer retrieving incident for regulatory report
const accidentData = await getAccidentDetails(attendanceUUID);

const complianceReport = {
  incidentId: accidentData.uuid,
  site: accidentData.tongPlaceUUID,
  occurredAt: accidentData.accidentOccurTime,
  resolvedAt: accidentData.accidentMeasureTime,
  cause: accidentData.accidentReason,
  response: accidentData.accidentMeasure,
  victimDetails: accidentData.register,
  responseTeam: accidentData.responder
};
```

## Security Considerations

### Access Control
- JWT-based authentication prevents unauthorized access to sensitive accident data
- Emergency Siren Guard ensures compliance with emergency evacuation protocols
- Health Status Check prevents access during system maintenance windows

### Data Sensitivity
- Contains personal information requiring privacy protection
- Includes medical/safety incident details subject to confidentiality rules
- Multi-organizational access requires careful permission management

### Audit Requirements
- All access to accident details should be logged for compliance
- Response time critical for emergency situations
- Data integrity essential for legal and insurance purposes

This endpoint is a cornerstone of the construction safety management system, providing essential accident information to authorized personnel while maintaining strict security and compliance standards.