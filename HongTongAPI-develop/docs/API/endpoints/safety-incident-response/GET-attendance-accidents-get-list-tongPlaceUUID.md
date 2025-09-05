# GET /v1/attendance-accidents/get-list/{tongPlaceUUID}

## Overview
**ENTERPRISE SAFETY MANAGEMENT API** - Retrieves comprehensive accident lists for construction sites, enabling safety managers and authorized personnel to monitor incident patterns, track resolution status, and maintain regulatory compliance across large-scale construction operations.

**Safety-Critical Importance**: 
- Provides centralized accident tracking for 625,000+ construction workers
- Enables proactive safety management through incident pattern analysis
- Supports regulatory compliance reporting for Korean construction industry standards
- Facilitates multi-organizational safety coordination across contractor, partner company, and site management levels

**Business Context**: Essential for construction site safety oversight, incident trend analysis, regulatory reporting, and coordinating response efforts across multiple organizational stakeholders.

## Endpoint Details
- **URL**: `/v1/attendance-accidents/get-list/{tongPlaceUUID}`
- **Method**: `GET`
- **Controller**: `AttendanceAccidentsController.findResourceAttendanceAccident()`
- **Service Layer**: `AttendanceAccidentsService.findResourceAttendanceAccident()`
- **Transaction Management**: Utilizes `executeQueryWithTransaction()` for consistent data retrieval

## Authentication & Authorization

### Security Framework
```typescript
@UseGuards(
  HealthStatusCheckGuard,
  JWTUserGuard, 
  EmergencySirenGuard,
  RoleGuard
)
```

**Multi-Layer Security Architecture**:
1. **HealthStatusCheckGuard**: Ensures system operational status
2. **JWTUserGuard**: Validates authenticated user access
3. **EmergencySirenGuard**: Emergency protocol compliance
4. **RoleGuard**: Hierarchical role-based access control

### Role-Based Access Control
```typescript
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    },
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER'],
      hierarchyStrength: 1
    },
    TongPlace: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 2
    }
  })
])
```

**Access Hierarchy** (hierarchyStrength determines access precedence):
- **Level 0 - Contractor Access**: OWNER, CO_OWNER, MANAGER roles
- **Level 1 - Partner Company Access**: OWNER, CO_OWNER roles  
- **Level 2 - Construction Site Access**: OWNER, CO_OWNER, MANAGER roles

**Authorization Requirements**:
- Valid JWT authentication token
- Appropriate organizational role for the construction site
- System operational status confirmed
- Emergency protocol compliance

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## Path Parameters

### tongPlaceUUID
- **Type**: `string` (UUID v4)
- **Required**: `true`
- **Description**: Unique identifier of the construction site for accident list retrieval
- **Validation**: Must be valid UUID v4 format
- **Access Control**: User must have appropriate role permissions for this construction site

**Example**: `123e4567-e89b-12d3-a456-426614174000`

## Query Parameters

### Pagination
Extends `PageNation` base class for standardized pagination:
- **page**: Page number (default: 1)
- **limit**: Items per page (default: 20, max: 100)
- **offset**: Number of items to skip

### Required Parameters

#### targetDay
- **Type**: `string` (ISO 8601 Date)
- **Required**: `true`
- **Description**: Target date for accident list retrieval (automatically set to start of day)
- **Format**: `YYYY-MM-DDTHH:mm:ss.sssZ` or `YYYY-MM-DD`
- **Processing**: Server converts to start of day in local timezone
- **Example**: `"2024-12-15T00:00:00.000Z"`

### Optional Filters

#### searchUserType
- **Type**: `SEARCH_ATTENDANCE_USER_TYPE` enum
- **Required**: `false`
- **Description**: Filter by user role type (manager vs worker)

**Valid Values**:
| Key | Description |
|-----|-------------|
| `MANAGER` | Management personnel |
| `WORKER` | General construction workers |

#### contractorUUID
- **Type**: `string` (UUID v4)  
- **Required**: `false`
- **Description**: Filter accidents by specific contractor company
- **Usage**: Required for contractor-specific accident analysis
- **Validation**: Must be valid UUID v4 if provided

#### partnerCompanyUUID
- **Type**: `string` (UUID v4)
- **Required**: `false` 
- **Description**: Filter accidents by specific partner company
- **Usage**: Required for partner company-specific accident tracking
- **Validation**: Must be valid UUID v4 if provided

#### teamUUID
- **Type**: `string` (UUID v4)
- **Required**: `false`
- **Description**: Filter accidents by specific work team
- **Usage**: Enables team-level safety performance analysis
- **Validation**: Must be valid UUID v4 if provided

### Request Example
```bash
curl -X GET \
  'https://api.hongtong.com/v1/attendance-accidents/get-list/123e4567-e89b-12d3-a456-426614174000?targetDay=2024-12-15&searchUserType=WORKER&contractorUUID=456e7890-e89b-12d3-a456-426614174001&page=1&limit=20' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

## Response Schema

### Success Response (200 OK)

```json
{
  "attendanceAccident": [
    {
      "uuid": "accident-1-uuid",
      "tongPlaceUUID": "tongplace-uuid",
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
    },
    {
      "uuid": "accident-2-uuid",
      "tongPlaceUUID": "tongplace-uuid",
      "attendanceDateLocal": "2024-12-15T08:30:00+09:00",
      "attendanceDateUTC": "2024-12-14T23:30:00Z",
      "accidentOccurTime": "2024-12-15T11:15:00Z",
      "accidentMeasureTime": null,
      "accidentReason": "Minor cut from construction debris",
      "accidentMeasure": null,
      "createdAt": "2024-12-15T11:16:00Z",
      "updatedAt": "2024-12-15T11:16:00Z",
      "register": {
        "name": "박작업",
        "phone": "+82-10-3333-4444",
        "affiliatedCompany": "협력건설 유한회사",
        "affiliatedCompanyType": "PARTNER_COMPANY",
        "jobTitle": {
          "uuid": "job-title-uuid-2",
          "name": "철근 작업자",
          "description": "철근 설치 및 배근 작업"
        }
      },
      "responder": {
        "contractorResponder": null,
        "partnerCompanyResponder": {
          "uuid": "partner-permission-profile-uuid",
          "partnerCompany": {
            "uuid": "partner-company-uuid",
            "businessName": "협력건설 유한회사"
          },
          "user": {
            "uuid": "partner-manager-uuid",
            "profile": {
              "name": "최협력",
              "phone": "+82-10-7777-8888"
            }
          },
          "role": "OWNER",
          "jobTitle": "협력사 현장대리인"
        },
        "tongPlaceResponder": null
      }
    }
  ],
  "count": "25"
}
```

### Response Field Descriptions

#### Root Response Structure
- **attendanceAccident**: Array of accident records matching query criteria
- **count**: Total number of accidents matching filters (as string for pagination)

#### Accident Status Interpretation
**Critical Business Logic**:
- **accidentMeasure === null**: Accident reported but **NOT RESOLVED** (사고발생 상태)
- **accidentMeasure !== null**: Accident **FULLY RESOLVED** (사고조치완료 상태)

This status distinction is essential for emergency response prioritization and compliance reporting.

#### Individual Accident Record
Each accident record contains:
- **Core Accident Data**: UUID, timestamps, location, reason, measures taken
- **Register (Victim) Information**: Worker details, company affiliation, job title, contact info
- **Responder Information**: Multi-organizational response team details across three levels

#### Multi-Organizational Responder Structure
**Three-Tier Response System**:
1. **contractorResponder**: Primary contractor company response personnel
2. **partnerCompanyResponder**: Partner/subcontractor company response personnel
3. **tongPlaceResponder**: Construction site management response personnel

## Business Logic & Data Flow

### Complex Query Processing
The endpoint executes sophisticated database operations within a transaction:

#### Phase 1: Date Processing
```typescript
query.targetDay = moment(query.targetDay).startOf('day').toDate();
```
- Normalizes target date to start of day for consistent querying
- Handles timezone considerations for accurate date filtering

#### Phase 2: Accident Data Retrieval
```typescript
const { attendanceAccident, count } = 
  await this.attendanceAccidentsService.findResourceAttendanceAccident(
    params,        // tongPlaceUUID
    query,         // filters and pagination
    null,          // additional filters
    true,          // include relationships
    queryRunner    // transaction context
  );
```

#### Phase 3: Permission Profile Enhancement
For each accident with attendanceAccident.length > 0:
```typescript
const userTongPlacePermissionProfileList = await Promise.all(
  Array.from({ length: attendanceAccident.length }, (k, v) => {
    const findTongPlacePermissionParams = new FindTongPlacePermissionProfileDto({
      userUUID: (attendanceAccident[v].tongPlaceAttendance.user as User).uuid,
      tongPlaceUUID: params.tongPlaceUUID
    });
    return this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
      findTongPlacePermissionParams,
      true,          // include relations
      queryRunner    // transaction context
    );
  })
);
```

#### Phase 4: Response Data Transformation
- Maps accident records to response format
- Separates register (victim) and responder information
- Removes internal relational objects from response
- Enhances contact information from permission profiles

### Data Processing Rules
- **Phone Number Resolution**: Uses permission profile phone numbers for accurate contact information
- **Organization Hierarchy**: Maintains proper organizational relationships in response
- **Status Determination**: Accident resolution status based on accidentMeasure field presence
- **Data Privacy**: Excludes internal database relationship objects from public API response

## Error Responses

### 400 Bad Request - Validation Errors
```json
{
  "statusCode": 400,
  "message": [
    "tongPlaceUUID must be a UUID",
    "targetDay must be a valid ISO 8601 date string",
    "contractorUUID must be a UUID",
    "page must be a positive number"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired authentication token",
  "error": "Unauthorized"
}
```

### 403 Forbidden - Role Access Denied
```json
{
  "statusCode": 403,
  "message": "User does not have required role permissions for this construction site",
  "error": "Forbidden",
  "requiredRoles": {
    "Contractor": ["OWNER", "CO_OWNER", "MANAGER"],
    "PartnerCompany": ["OWNER", "CO_OWNER"],
    "TongPlace": ["OWNER", "CO_OWNER", "MANAGER"]
  }
}
```

### 403 Forbidden - Emergency Siren Active
```json
{
  "statusCode": 403,
  "message": "Forbidden. Emergency siren activated at construction site",
  "emergencySiren": {
    "_id": "emergency-siren-id",
    "tongPlaceUUID": "construction-site-uuid",
    "isActive": true,
    "activatedAt": "2024-12-15T15:00:00Z"
  }
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Construction site not found or user lacks access permissions",
  "error": "Not Found"
}
```

### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Construction site data no longer available",
  "error": "Gone"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many requests for accident list retrieval",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Failed to retrieve accident list due to database error",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Accident list service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Integration Points

### Related Systems
- **Attendance Management**: Correlates accidents with worker attendance records
- **Permission System**: Multi-organizational role-based access control
- **Emergency Response**: Integrates with emergency siren protocols
- **Compliance Reporting**: Provides data for regulatory safety reports
- **Analytics Platform**: Supports safety trend analysis and predictive modeling

### Database Dependencies
- **AttendanceAccidents**: Core accident records
- **TongPlaceAttendances**: Worker attendance linkage
- **PermissionProfiles**: Multi-organizational access rights
- **Users**: Worker and responder personal information
- **JobTitles**: Role and responsibility definitions

## Performance Characteristics

### Query Performance
- **Target Response Time**: < 1 second for standard queries (≤20 records)
- **Large Dataset Handling**: < 3 seconds for complex filtered queries (≤100 records)
- **Database Operations**: Optimized joins across 6-8 related tables
- **Memory Usage**: Scales with result set size and relationship depth

### Optimization Strategies
- **Transaction Isolation**: Read-committed isolation for consistency without blocking
- **Parallel Processing**: Concurrent permission profile queries for performance
- **Index Utilization**: Leverages database indexes on UUID and date fields
- **Connection Pooling**: Efficient database connection management

## Regulatory Compliance & Safety Standards

### KOSHA (Korean Occupational Safety and Health Administration)
- **Incident Tracking**: Complete accident history for regulatory inspections
- **Response Documentation**: Comprehensive response team accountability
- **Status Reporting**: Clear distinction between active and resolved incidents
- **Data Retention**: Supports long-term regulatory data requirements

### Safety Management Standards
- **ISO 45001 Compliance**: Occupational health and safety management systems
- **Construction Industry Standards**: Meets Korean construction safety regulations  
- **Multi-Organizational Coordination**: Supports complex contractor relationship management
- **Emergency Response Integration**: Aligns with emergency evacuation protocols

## Usage Examples

### Daily Safety Dashboard - Construction Site Manager
```javascript
// Retrieve today's accidents for safety briefing
const today = new Date().toISOString().split('T')[0];
const response = await fetch(
  `/v1/attendance-accidents/get-list/${tongPlaceUUID}?targetDay=${today}&limit=50`,
  {
    headers: {
      'Authorization': `Bearer ${siteManagerToken}`,
      'Content-Type': 'application/json'
    }
  }
);

const accidentData = await response.json();

// Separate active incidents from resolved ones
const activeIncidents = accidentData.attendanceAccident.filter(
  accident => accident.accidentMeasure === null
);
const resolvedIncidents = accidentData.attendanceAccident.filter(
  accident => accident.accidentMeasure !== null
);

console.log(`Daily Safety Report - ${today}`);
console.log(`Total Incidents: ${accidentData.count}`);
console.log(`Active (Unresolved): ${activeIncidents.length}`);
console.log(`Resolved: ${resolvedIncidents.length}`);

// Priority alert for unresolved incidents
if (activeIncidents.length > 0) {
  console.warn('⚠️ URGENT: Unresolved safety incidents requiring immediate attention:');
  activeIncidents.forEach(incident => {
    console.warn(`- ${incident.register.name} (${incident.register.affiliatedCompany})`);
    console.warn(`  Reason: ${incident.accidentReason}`);
    console.warn(`  Occurred: ${incident.accidentOccurTime}`);
  });
}
```

### Weekly Safety Analysis - Contractor Safety Officer
```javascript
// Analyze contractor-specific accident patterns
const contractorAccidentAnalysis = async (contractorUUID, startDate, endDate) => {
  const dateRange = [];
  const current = new Date(startDate);
  const end = new Date(endDate);
  
  // Collect daily accident data
  while (current <= end) {
    const targetDay = current.toISOString().split('T')[0];
    const response = await fetch(
      `/v1/attendance-accidents/get-list/${tongPlaceUUID}?targetDay=${targetDay}&contractorUUID=${contractorUUID}&limit=100`,
      {
        headers: {
          'Authorization': `Bearer ${contractorToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    const dailyData = await response.json();
    dateRange.push({
      date: targetDay,
      accidents: dailyData.attendanceAccident,
      count: parseInt(dailyData.count)
    });
    
    current.setDate(current.getDate() + 1);
  }
  
  // Generate safety analytics
  const totalAccidents = dateRange.reduce((sum, day) => sum + day.count, 0);
  const unresolvedAccidents = dateRange.flatMap(day => 
    day.accidents.filter(accident => accident.accidentMeasure === null)
  );
  
  const accidentTypes = {};
  dateRange.forEach(day => {
    day.accidents.forEach(accident => {
      const reason = accident.accidentReason.substring(0, 50);
      accidentTypes[reason] = (accidentTypes[reason] || 0) + 1;
    });
  });
  
  return {
    period: { startDate, endDate },
    totalAccidents,
    unresolvedCount: unresolvedAccidents.length,
    dailyAverage: (totalAccidents / dateRange.length).toFixed(2),
    topAccidentTypes: Object.entries(accidentTypes)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5),
    recommendations: generateSafetyRecommendations(accidentTypes, totalAccidents)
  };
};
```

### Emergency Response Coordination - Multi-Organizational View
```javascript
// Emergency coordinator accessing all active incidents across organizations
const emergencyOverview = async (tongPlaceUUID) => {
  const today = new Date().toISOString();
  
  const response = await fetch(
    `/v1/attendance-accidents/get-list/${tongPlaceUUID}?targetDay=${today}&limit=200`,
    {
      headers: {
        'Authorization': `Bearer ${emergencyCoordinatorToken}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  const accidentData = await response.json();
  
  // Organize by resolution status and response organization
  const activeIncidents = accidentData.attendanceAccident
    .filter(accident => accident.accidentMeasure === null)
    .map(accident => ({
      id: accident.uuid,
      victim: {
        name: accident.register.name,
        phone: accident.register.phone,
        company: accident.register.affiliatedCompany,
        companyType: accident.register.affiliatedCompanyType
      },
      incident: {
        occurredAt: accident.accidentOccurTime,
        reason: accident.accidentReason,
        location: tongPlaceUUID
      },
      responseTeam: {
        contractor: accident.responder.contractorResponder,
        partnerCompany: accident.responder.partnerCompanyResponder,
        site: accident.responder.tongPlaceResponder
      }
    }));
  
  // Generate emergency response priorities
  const highPriorityIncidents = activeIncidents.filter(incident => {
    const hoursElapsed = (new Date() - new Date(incident.incident.occurredAt)) / (1000 * 60 * 60);
    return hoursElapsed > 2; // Incidents over 2 hours old require escalation
  });
  
  return {
    totalActive: activeIncidents.length,
    highPriority: highPriorityIncidents.length,
    incidents: activeIncidents,
    escalationRequired: highPriorityIncidents,
    responseContacts: extractEmergencyContacts(activeIncidents)
  };
};
```

## Security Considerations

### Multi-Level Access Control
- **Hierarchical Permissions**: Role-based access with organizational hierarchy enforcement
- **Data Isolation**: Users can only access accidents within their jurisdiction
- **Emergency Override**: Emergency siren protocols can restrict access during emergencies

### Data Privacy & Protection
- **Personal Information**: Protects worker personal data and medical information
- **Contact Information**: Secure handling of emergency contact details
- **Organizational Data**: Protects company-sensitive incident information

### Audit & Compliance
- **Access Logging**: All queries logged for regulatory compliance
- **Data Integrity**: Transaction-based operations ensure consistent data state
- **Regulatory Reporting**: Supports automated compliance reporting workflows

## Performance Optimization

### Query Optimization
- **Indexed Fields**: Optimized database indexes on frequently queried fields
- **Relationship Loading**: Efficient eager loading of related data
- **Result Caching**: Strategic caching for frequently accessed construction sites

### Scalability Considerations
- **Pagination**: Prevents memory issues with large result sets
- **Connection Pooling**: Efficient database connection management
- **Transaction Isolation**: Minimizes database locking for concurrent access

This comprehensive accident list API serves as the foundation for construction site safety management, providing authorized personnel with the critical incident information needed to maintain worker safety, ensure regulatory compliance, and coordinate effective emergency response across complex multi-organizational construction environments.