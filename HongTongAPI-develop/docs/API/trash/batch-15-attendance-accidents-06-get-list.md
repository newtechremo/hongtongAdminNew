# Safety Incident Tracking & Oversight API

**GET** `/v1/attendance-accidents/get-list/{tongPlaceUUID}`

## Overview

**HIGH PRIORITY SAFETY & COMPLIANCE SYSTEM** - This API provides comprehensive safety incident tracking and oversight capabilities for construction site management. It delivers filtered, paginated access to all safety incidents with detailed status information, enabling proactive safety management, regulatory compliance monitoring, and incident pattern analysis essential for construction site safety oversight.

## Business Context

### Safety Priority Classification
- **Priority Level**: HIGH - Safety & Compliance System
- **Response Time**: Real-time (immediate incident data access)
- **Impact**: Site-wide safety incident monitoring and compliance oversight
- **Regulatory Compliance**: Construction industry incident reporting and tracking requirements
- **Integration**: Safety management systems, regulatory reporting, incident analytics

### Safety Oversight Workflow
1. **Comprehensive Incident Listing**: Access to all safety incidents at construction sites
2. **Multi-Level Filtering**: Filter by organization type, date, teams, and personnel categories
3. **Status Monitoring**: Track incident resolution status and compliance completeness
4. **Authority-Based Access**: Role-based access control for appropriate incident visibility
5. **Regulatory Reporting**: Generate compliance reports and incident statistics
6. **Pattern Analysis**: Identify safety trends and recurring incident patterns

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTUserGuard`

### Authorization Requirements
- **Health Check**: Must pass `HealthStatusCheckGuard`
- **Emergency Siren Guard**: Must pass `EmergencySirenGuard`
- **Role Guard**: Strict role-based access control
- **Site Authority**: Management-level access to construction site required

### Permission Matrix
```typescript
TongPlace: {
  Contractor: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
    hierarchyStrength: 0    // Highest contractor authority
  },
  PartnerCompany: {
    roles: ['OWNER', 'CO_OWNER'],
    hierarchyStrength: 1    // Partner company management only
  },
  TongPlace: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
    hierarchyStrength: 2    // Site-level management
  }
}
```

### Access Control Validation
- Users must have management-level permissions for the construction site
- Contractor managers have full incident visibility
- Partner company managers have limited visibility to their incidents
- Site managers have comprehensive site-level incident access

## Request Specification

### URL Parameters
```typescript
{
  tongPlaceUUID: string;     // Construction site UUID for incident tracking
}
```

### Query Parameters
```typescript
{
  // Pagination
  page?: number;             // Page number (default: 1)
  count?: number;            // Items per page (default: 20, max: 100)
  
  // Date Filtering (Required)
  targetDay: string;         // ISO date string for incident date filtering
  
  // Personnel Category Filtering
  searchUserType?: "MANAGER" | "WORKER";  // Filter by personnel category
  
  // Organization Filtering
  contractorUUID?: string;   // Filter incidents by specific contractor
  partnerCompanyUUID?: string; // Filter incidents by specific partner company
  teamUUID?: string;         // Filter incidents by specific team
}
```

### Search User Type Options
| Type | Description | Access Level |
|------|-------------|-------------|
| **MANAGER** | Management-level personnel incidents | Management oversight |
| **WORKER** | Worker-level personnel incidents | Operational monitoring |

### Date Filtering Requirements
- **targetDay**: Required ISO date string (YYYY-MM-DD format)
- **Timezone Handling**: Automatically converted to site timezone for accurate filtering
- **Range Support**: Single day filtering for precise incident tracking

## Response Specification

### Success Response (200)
```typescript
{
  attendanceAccident: Array<{
    uuid: string;                          // Attendance accident record UUID
    tongPlaceAttendanceUUID: string;       // Associated attendance record UUID
    
    // Incident Details
    accidentCause: string;                 // Detailed cause of safety incident
    accidentOccurrenceTime: Date;          // UTC timestamp of incident occurrence
    accidentPlace: string;                 // Specific location where incident occurred
    
    // Resolution Status
    accidentMeasure?: string;              // Corrective measures (null if unresolved)
    accidentMeasureTime?: Date;            // UTC timestamp of resolution (null if unresolved)
    
    // Incident Status Indicator
    isResolved: boolean;                   // Derived from accidentMeasure presence
    
    // Incident Registrant Information
    register: {
      name: string;                        // Name of person who reported incident
      phone: string;                       // Contact phone of registrant
      affiliatedCompany: string;           // Company affiliation of registrant
      affiliatedCompanyType: "CONTRACTOR" | "PARTNER_COMPANY"; // Organization type
      jobTitle: string;                    // Job title of registrant
    };
    
    // Incident Responder Information (if resolved)
    responder: {
      contractorResponder?: {              // Contractor management responder
        uuid: string;                      // Responder permission profile UUID
        name: string;                      // Responder full name
        phone: string;                     // Responder contact phone
        jobTitle: string;                  // Responder job title
        affiliatedCompany: string;         // Responder company affiliation
        role: string;                      // Management role level
        contractorUUID: string;            // Associated contractor UUID
      };
      partnerCompanyResponder?: {          // Partner company responder
        uuid: string;                      // Responder permission profile UUID
        name: string;                      // Responder full name
        phone: string;                     // Responder contact phone
        jobTitle: string;                  // Responder job title
        affiliatedCompany: string;         // Responder company affiliation
        role: string;                      // Management role level
        partnerCompanyUUID: string;        // Associated partner company UUID
      };
      tongPlaceResponder?: {               // Site-level responder
        uuid: string;                      // Responder permission profile UUID
        name: string;                      // Responder full name
        phone: string;                     // Responder contact phone
        jobTitle: string;                  // Responder job title
        tongPlaceUUID: string;             // Associated site UUID
        role: string;                      // Site management role level
      };
    };
    
    // Audit Information
    createdAt: Date;                       // Incident record creation timestamp
    updatedAt: Date;                       // Last modification timestamp
    deletedAt?: Date;                      // Soft deletion timestamp
  }>;
  
  // Result Metadata
  count: number;                           // Total count of incidents matching filters
}
```

### Incident Status Interpretation
| Status | accidentMeasure | Description | Priority |
|--------|----------------|-------------|----------|
| **Open** | `null` | Incident reported but not resolved | HIGH |
| **Resolved** | `string` | Incident resolved with documented measures | MEDIUM |

### Error Responses

#### 403 Forbidden - Insufficient Site Access
```json
{
  "message": "FORBIDDEN insufficient permissions to view site incidents",
  "statusCode": 403
}
```

#### 400 Bad Request - Missing Target Date
```json
{
  "message": "BAD_REQUEST targetDay is required for incident filtering",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Filter Parameters
```json
{
  "message": "BAD_REQUEST invalid filter combination",
  "statusCode": 400
}
```

## Technical Implementation

### Query Processing System

1. **Date Filtering Processing**
   ```typescript
   // Convert target date to site timezone start-of-day
   const targetDayFiltered = moment(query.targetDay)
     .startOf('day')
     .toDate();
   ```

2. **Multi-Level Filtering**
   ```typescript
   const { attendanceAccident, count } = await attendanceAccidentsService
     .findResourceAttendanceAccident(
       tongPlaceParams,     // Site identifier
       queryFilters,        // Date, user type, organization filters
       null,               // Additional filters (reserved)
       true,               // Include deleted records flag
       queryRunner         // Database transaction context
     );
   ```

3. **Permission Profile Enrichment**
   ```typescript
   // Enrich incident data with permission profiles
   const userTongPlacePermissionProfileList = await Promise.all(
     attendanceAccident.map((incident, index) => {
       const findPermissionParams = new FindTongPlacePermissionProfileDto({
         userUUID: incident.tongPlaceAttendance.user.uuid,
         tongPlaceUUID: params.tongPlaceUUID
       });
       
       return tongPlacePermissionProfilesService
         .findOneTongPlacePermissionProfile(
           findPermissionParams,
           true,    // Include soft-deleted
           queryRunner
         );
     })
   );
   ```

### Advanced Filtering Capabilities
```typescript
// Dynamic query building for incident filtering
const buildIncidentQuery = (filters) => {
  let queryBuilder = repository.createQueryBuilder('accident')
    .leftJoinAndSelect('accident.tongPlaceAttendance', 'attendance')
    .leftJoinAndSelect('attendance.user', 'user')
    .leftJoinAndSelect('user.profile', 'profile');
  
  // Date filtering
  if (filters.targetDay) {
    queryBuilder = queryBuilder.andWhere(
      'DATE(attendance.attendanceDateUTC) = DATE(:targetDay)',
      { targetDay: filters.targetDay }
    );
  }
  
  // User type filtering
  if (filters.searchUserType) {
    queryBuilder = queryBuilder.andWhere(
      'attendance.affiliatedCompanyType = :userType',
      { userType: filters.searchUserType }
    );
  }
  
  // Organization filtering
  if (filters.contractorUUID) {
    queryBuilder = queryBuilder.andWhere(
      'attendance.contractorUUID = :contractorUUID',
      { contractorUUID: filters.contractorUUID }
    );
  }
  
  if (filters.partnerCompanyUUID) {
    queryBuilder = queryBuilder.andWhere(
      'attendance.partnerCompanyUUID = :partnerCompanyUUID',
      { partnerCompanyUUID: filters.partnerCompanyUUID }
    );
  }
  
  return queryBuilder;
};
```

### Response Data Transformation
```typescript
// Transform raw incident data for API response
const transformIncidentData = (rawIncidents, permissionProfiles) => {
  return rawIncidents.map((incident, index) => {
    const permissionProfile = permissionProfiles[index];
    
    return {
      ...incident,
      isResolved: !!incident.accidentMeasure,
      
      // Standardized registrant information
      register: {
        name: incident.tongPlaceAttendance.user.profile.name,
        phone: permissionProfile.phone, // From permission profile, not user profile
        affiliatedCompany: incident.tongPlaceAttendance.affiliatedCompany,
        affiliatedCompanyType: incident.tongPlaceAttendance.affiliatedCompanyType,
        jobTitle: incident.tongPlaceAttendance.jobTitle
      },
      
      // Structured responder information
      responder: {
        contractorResponder: incident.responderContractorPermissionProfile,
        partnerCompanyResponder: incident.responderPartnerCompanyPermissionProfile,
        tongPlaceResponder: incident.responderTongPlacePermissionProfile
      }
    };
  });
};
```

## Safety Analytics & Insights

### Incident Status Analysis
```typescript
// Analyze incident resolution status
const analyzeIncidentStatus = (incidents) => {
  const analysis = {
    total: incidents.length,
    resolved: incidents.filter(i => i.accidentMeasure !== null).length,
    unresolved: incidents.filter(i => i.accidentMeasure === null).length,
    resolutionRate: 0,
    averageResolutionTime: 0,
    criticalUnresolved: []
  };
  
  analysis.resolutionRate = (analysis.resolved / analysis.total) * 100;
  
  // Calculate average resolution time
  const resolvedIncidents = incidents.filter(i => i.accidentMeasure !== null);
  if (resolvedIncidents.length > 0) {
    const totalResolutionTime = resolvedIncidents.reduce((sum, incident) => {
      return sum + (new Date(incident.accidentMeasureTime) - new Date(incident.accidentOccurrenceTime));
    }, 0);
    
    analysis.averageResolutionTime = totalResolutionTime / resolvedIncidents.length;
  }
  
  // Identify critical unresolved incidents
  analysis.criticalUnresolved = incidents
    .filter(i => i.accidentMeasure === null)
    .filter(i => {
      const daysSinceOccurrence = (Date.now() - new Date(i.accidentOccurrenceTime)) / (1000 * 60 * 60 * 24);
      return daysSinceOccurrence > 1; // More than 24 hours unresolved
    });
  
  return analysis;
};
```

### Organization-Level Safety Metrics
```typescript
// Generate safety metrics by organization
const generateOrganizationSafetyMetrics = (incidents) => {
  const organizationMetrics = {};
  
  incidents.forEach(incident => {
    const orgType = incident.register.affiliatedCompanyType;
    const orgName = incident.register.affiliatedCompany;
    const orgKey = `${orgType}:${orgName}`;
    
    if (!organizationMetrics[orgKey]) {
      organizationMetrics[orgKey] = {
        organizationType: orgType,
        organizationName: orgName,
        totalIncidents: 0,
        resolvedIncidents: 0,
        unresolvedIncidents: 0,
        averageResolutionTime: 0,
        incidentRate: 0
      };
    }
    
    const metrics = organizationMetrics[orgKey];
    metrics.totalIncidents++;
    
    if (incident.accidentMeasure) {
      metrics.resolvedIncidents++;
    } else {
      metrics.unresolvedIncidents++;
    }
  });
  
  return Object.values(organizationMetrics);
};
```

### Incident Pattern Detection
```typescript
// Detect recurring incident patterns
const detectIncidentPatterns = (incidents) => {
  const patterns = {
    locationPatterns: {},
    causePatterns: {},
    timePatterns: {},
    organizationPatterns: {}
  };
  
  incidents.forEach(incident => {
    // Location pattern analysis
    const location = incident.accidentPlace.toLowerCase();
    patterns.locationPatterns[location] = (patterns.locationPatterns[location] || 0) + 1;
    
    // Cause pattern analysis
    const causeKeywords = extractKeywords(incident.accidentCause);
    causeKeywords.forEach(keyword => {
      patterns.causePatterns[keyword] = (patterns.causePatterns[keyword] || 0) + 1;
    });
    
    // Time pattern analysis
    const hour = new Date(incident.accidentOccurrenceTime).getHours();
    patterns.timePatterns[hour] = (patterns.timePatterns[hour] || 0) + 1;
    
    // Organization pattern analysis
    const org = incident.register.affiliatedCompany;
    patterns.organizationPatterns[org] = (patterns.organizationPatterns[org] || 0) + 1;
  });
  
  return patterns;
};
```

## Integration Requirements

### Prerequisites
1. **Site Access**: Management-level permissions for construction site
2. **Role Validation**: Appropriate authority level for incident visibility
3. **Database Access**: Transaction-based access to attendance accident records
4. **Permission Profiles**: Access to user permission profiles for data enrichment
5. **Emergency Status**: System must pass emergency siren guard validation

### Related APIs
- **Incident Resolution**: `PATCH /v1/attendance-accidents/update-measure/{resource}/{resourceUUID}`
- **Incident Details**: `GET /v1/attendance-accidents/{tongPlaceAttendanceUUID}`
- **Incident Modification**: `PATCH /v1/attendance-accidents/modify/{resource}/{resourceUUID}`
- **Responder Validation**: `GET /v1/attendance-accidents/responder-permission-profile/{resource}/{resourceUUID}`

### External Dependencies
- **MySQL Database**: Attendance accident records and user profiles
- **Permission System**: Role-based access control and permission profiles
- **Pagination System**: Efficient data retrieval and pagination
- **Timezone Services**: Accurate date filtering with site timezone support
- **Audit Logging**: Comprehensive access logging for compliance

## Code Examples

### Basic Incident Tracking
```typescript
const trackSiteIncidents = async (siteId, targetDate) => {
  const params = new URLSearchParams({
    targetDay: targetDate,
    page: '1',
    count: '50'
  });
  
  const response = await fetch(
    `/v1/attendance-accidents/get-list/${siteId}?${params}`,
    {
      headers: {
        'Authorization': 'Bearer your-jwt-token'
      }
    }
  );
  
  if (response.ok) {
    const data = await response.json();
    
    console.log("SITE INCIDENT SUMMARY", {
      date: targetDate,
      totalIncidents: data.count,
      incidents: data.attendanceAccident.length,
      resolved: data.attendanceAccident.filter(i => i.accidentMeasure).length,
      unresolved: data.attendanceAccident.filter(i => !i.accidentMeasure).length
    });
    
    return data.attendanceAccident;
  } else {
    console.error("Failed to retrieve incidents:", await response.json());
    return [];
  }
};
```

### Filtered Incident Analysis
```typescript
const analyzeContractorIncidents = async (siteId, contractorId, dateRange) => {
  const incidentsByDate = {};
  
  // Collect incidents across date range
  for (const date of dateRange) {
    const params = new URLSearchParams({
      targetDay: date,
      contractorUUID: contractorId,
      searchUserType: 'WORKER',
      count: '100'
    });
    
    const response = await fetch(
      `/v1/attendance-accidents/get-list/${siteId}?${params}`,
      {
        headers: { 'Authorization': 'Bearer your-jwt-token' }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      incidentsByDate[date] = data.attendanceAccident;
    }
  }
  
  // Analyze collected data
  const allIncidents = Object.values(incidentsByDate).flat();
  const analysis = {
    totalIncidents: allIncidents.length,
    resolvedIncidents: allIncidents.filter(i => i.accidentMeasure).length,
    unresolvedIncidents: allIncidents.filter(i => !i.accidentMeasure).length,
    
    // Pattern analysis
    commonLocations: findCommonPatterns(allIncidents, 'accidentPlace'),
    commonCauses: findCommonPatterns(allIncidents, 'accidentCause'),
    
    // Critical incidents requiring attention
    criticalIncidents: allIncidents.filter(incident => {
      const daysSinceOccurrence = (Date.now() - new Date(incident.accidentOccurrenceTime)) / (1000 * 60 * 60 * 24);
      return !incident.accidentMeasure && daysSinceOccurrence > 2;
    })
  };
  
  console.log("CONTRACTOR INCIDENT ANALYSIS", analysis);
  return analysis;
};
```

### Real-Time Incident Dashboard
```typescript
const createIncidentDashboard = async (siteId) => {
  const today = new Date().toISOString().split('T')[0];
  
  // Get today's incidents
  const todayIncidents = await trackSiteIncidents(siteId, today);
  
  // Create dashboard data
  const dashboard = {
    date: today,
    summary: {
      total: todayIncidents.length,
      resolved: todayIncidents.filter(i => i.accidentMeasure).length,
      unresolved: todayIncidents.filter(i => !i.accidentMeasure).length,
      resolutionRate: `${((todayIncidents.filter(i => i.accidentMeasure).length / todayIncidents.length) * 100).toFixed(1)}%`
    },
    
    // Critical incidents requiring immediate attention
    criticalIncidents: todayIncidents
      .filter(i => !i.accidentMeasure)
      .map(incident => ({
        id: incident.uuid,
        time: incident.accidentOccurrenceTime,
        location: incident.accidentPlace,
        cause: incident.accidentCause,
        reportedBy: incident.register.name,
        organization: incident.register.affiliatedCompany,
        urgency: calculateIncidentUrgency(incident)
      }))
      .sort((a, b) => b.urgency - a.urgency),
    
    // Organization breakdown
    organizationBreakdown: generateOrganizationBreakdown(todayIncidents),
    
    // Location hotspots
    locationHotspots: generateLocationHotspots(todayIncidents)
  };
  
  console.log("INCIDENT DASHBOARD", dashboard);
  return dashboard;
};

const calculateIncidentUrgency = (incident) => {
  const hoursElapsed = (Date.now() - new Date(incident.accidentOccurrenceTime)) / (1000 * 60 * 60);
  const severityKeywords = ['화재', '추락', '충돌', '협착', '감전'];
  const hasSeverityKeyword = severityKeywords.some(keyword => incident.accidentCause.includes(keyword));
  
  let urgency = hoursElapsed; // Base urgency on time elapsed
  if (hasSeverityKeyword) urgency *= 2; // Double urgency for severe incidents
  
  return Math.min(urgency, 100); // Cap at 100
};
```

## Security Considerations

### Access Control
- **JWT Authentication**: Valid authentication token required for all incident access
- **Role-Based Authorization**: Management-level permissions required for incident visibility
- **Site Association**: Users can only access incidents for sites they have authority over
- **Hierarchical Permissions**: Different visibility levels based on authority hierarchy

### Data Privacy
- **Personal Information**: Incident records contain sensitive personal and contact information
- **Organizational Data**: Company affiliations and organizational relationships disclosed
- **Incident Details**: Sensitive safety incident information requiring appropriate access control
- **Audit Compliance**: All incident access logged for regulatory compliance

### Regulatory Compliance
- **Safety Standards**: Adherence to construction industry safety incident reporting regulations
- **Data Retention**: Incident records maintained per regulatory requirements
- **Access Logging**: Comprehensive audit trail of incident data access
- **Privacy Protection**: Personal data handling in compliance with privacy regulations

This API provides essential safety incident tracking and oversight capabilities, enabling construction site management to monitor safety performance, ensure regulatory compliance, and maintain comprehensive incident documentation for construction industry safety management systems.