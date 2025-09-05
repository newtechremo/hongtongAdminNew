# Critical Safety Incident Management API

**PATCH** `/v1/attendance-accidents/update-measure/{resource}/{resourceUUID}`

## Overview

**HIGH PRIORITY SAFETY & COMPLIANCE SYSTEM** - This API manages critical safety incident responses and accident measure implementations at construction sites. It provides comprehensive incident resolution tracking, regulatory compliance documentation, and multi-level authority validation essential for construction industry safety management and legal compliance.

## Business Context

### Safety Priority Classification
- **Priority Level**: HIGH - Safety & Compliance System
- **Response Time**: Real-time (immediate incident processing)
- **Impact**: Safety incident resolution and regulatory compliance
- **Regulatory Compliance**: Construction industry safety incident management requirements
- **Integration**: Safety management systems, incident tracking, compliance reporting

### Safety Incident Management Workflow
1. **Authority Validation**: Verifies incident responder has appropriate management authority
2. **Incident Resolution**: Records detailed safety measures and corrective actions
3. **Status Updates**: Updates attendance records to reflect incident completion
4. **Multi-Database Sync**: Synchronizes incident resolution across all attendance systems
5. **Compliance Documentation**: Creates complete audit trail for regulatory reporting
6. **Notification Systems**: Updates all stakeholders about incident resolution

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTUserGuard`

### Authorization Requirements
- **Health Check**: Must pass `HealthStatusCheckGuard`
- **Emergency Siren Guard**: Must pass `EmergencySirenGuard`
- **Authority Validation**: Responder must have appropriate management permissions
- **Resource Association**: Must be associated with the specified resource organization

### Resource Authority Types
| Resource | Description | Required Authority |
|----------|-------------|-------------------|
| **CONTRACTOR** | Main contractor management | Contractor permission profile with management role |
| **PARTNER_COMPANY** | Subcontractor management | Partner company permission profile with management role |
| **TONG_PLACE** | Site-level management | Site permission profile with management role |

## Request Specification

### URL Parameters
```typescript
{
  resource: "CONTRACTOR" | "PARTNER_COMPANY" | "TONG_PLACE";  // Management authority type
  resourceUUID: string;                                        // Organization UUID with authority
}
```

### Resource Authority Matrix
```typescript
ATTENDANCE_ACCIDENT_RESPONDER = {
  CONTRACTOR: "contractor",        // Main contractor authority
  PARTNER_COMPANY: "partnerCompany", // Subcontractor authority  
  TONG_PLACE: "tongPlace"         // Site-level authority
}
```

### Request Body
```typescript
{
  tongPlaceAttendanceUUID: string;     // UUID of attendance record with accident
  accidentMeasureTime: Date;           // UTC timestamp when measures were implemented
  accidentMeasure: string;             // Detailed description of corrective actions taken
}
```

### Safety Measure Requirements
- **Detailed Documentation**: Comprehensive description of corrective actions
- **Timestamp Accuracy**: Precise timing of measure implementation
- **Attendance Linkage**: Direct connection to specific attendance incident
- **Authority Verification**: Validated management authority for incident response

## Response Specification

### Success Response (201)
```typescript
{
  uuid: string;                            // Attendance accident record UUID
  tongPlaceAttendanceUUID: string;         // Associated attendance record
  
  // Accident Details
  accidentCause: string;                   // Original cause of incident
  accidentOccurrenceTime: Date;            // When incident occurred (UTC)
  accidentPlace: string;                   // Location where incident occurred
  
  // Resolution Information
  accidentMeasure: string;                 // Corrective measures implemented
  accidentMeasureTime: Date;               // When measures were implemented (UTC)
  
  // Incident Registrant Information
  register: {
    name: string;                          // Name of person who reported incident
    phone: string;                         // Contact phone of registrant
    affiliatedCompany: string;             // Company affiliation of registrant
    affiliatedCompanyType: string;         // Type of company affiliation
    jobTitle: string;                      // Job title of registrant
  };
  
  // Incident Responder Information
  responder: {
    contractorResponder?: {                // If contractor management responded
      uuid: string;                        // Responder permission profile UUID
      name: string;                        // Responder name
      phone: string;                       // Responder contact phone
      jobTitle: string;                    // Responder job title
      affiliatedCompany: string;           // Responder company affiliation
      role: string;                        // Management role level
      contractorUUID: string;              // Associated contractor UUID
    };
    partnerCompanyResponder?: {            // If partner company management responded
      uuid: string;                        // Responder permission profile UUID
      name: string;                        // Responder name
      phone: string;                       // Responder contact phone
      jobTitle: string;                    // Responder job title
      affiliatedCompany: string;           // Responder company affiliation
      role: string;                        // Management role level
      partnerCompanyUUID: string;          // Associated partner company UUID
    };
    tongPlaceResponder?: {                 // If site-level management responded
      uuid: string;                        // Responder permission profile UUID
      name: string;                        // Responder name
      phone: string;                       // Responder contact phone
      jobTitle: string;                    // Responder job title
      tongPlaceUUID: string;               // Associated site UUID
      role: string;                        // Site management role level
    };
  };
  
  // Audit Fields
  createdAt: Date;                         // Record creation timestamp
  updatedAt: Date;                         // Last update timestamp
  deletedAt?: Date;                        // Soft deletion timestamp
}
```

### Error Responses

#### 400 Bad Request - Invalid Responder Authority
```json
{
  "message": "BAD_REQUEST invalid contractor user. not exist contractorPermissionProfile",
  "statusCode": 400
}
```

#### 400 Bad Request - Accident Record Not Found
```json
{
  "message": "BAD_REQUEST attendance accident record not found",
  "statusCode": 400
}
```

#### 403 Forbidden - Insufficient Management Authority
```json
{
  "message": "FORBIDDEN insufficient authority to resolve safety incident",
  "statusCode": 403
}
```

#### 400 Bad Request - Invalid Resource Type
```json
{
  "message": "BAD_REQUEST invalid resource type for accident response",
  "statusCode": 400
}
```

## Technical Implementation

### Authority Validation Process

1. **Responder Permission Verification**
   ```typescript
   let responderProfile = null;
   
   switch (params.resource) {
     case ATTENDANCE_ACCIDENT_RESPONDER.CONTRACTOR:
       responderProfile = await attendanceAccidentsService
         .findResponderPermissionProfile(params, userUUID, queryRunner);
       break;
     case ATTENDANCE_ACCIDENT_RESPONDER.PARTNER_COMPANY:
       responderProfile = await attendanceAccidentsService
         .findResponderPermissionProfile(params, userUUID, queryRunner);
       break;
     case ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE:
       responderProfile = await attendanceAccidentsService
         .findResponderPermissionProfile(params, userUUID, queryRunner);
       break;
   }
   ```

2. **Incident Resolution Processing**
   ```typescript
   const updateAttendanceAccident = await attendanceAccidentsService
     .updateAttendanceAccident(
       body,
       responderContractorPermissionProfile,
       responderPartnerCompanyPermissionProfile,
       responderTongPlacePermissionProfile,
       queryRunner
     );
   ```

3. **Multi-Database Status Synchronization**
   ```typescript
   // Update TongPlace attendance status
   await tongPlaceAttendancesService.updateTongPlaceAttendanceNote(
     tongPlaceAttendance,
     ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
     queryRunner
   );
   
   // Update Contractor attendance if applicable
   if (contractorAttendance) {
     await contractorAttendancesService.updateContractorAttendanceNote(
       contractorAttendance,
       ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
       queryRunner
     );
   }
   
   // Update Partner Company attendance if applicable
   if (partnerCompanyAttendance) {
     await partnerCompanyAttendancesService.updatePartnerCompanyAttendanceNote(
       partnerCompanyAttendance,
       ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
       queryRunner
     );
   }
   ```

### Transaction Management
```typescript
// Atomic transaction for incident resolution
await executeQueryAndOperationWithTransaction(
  dataSource,
  async (queryRunner) => {
    // 1. Validate responder authority
    const responderProfile = await validateResponderAuthority(params, userUUID, queryRunner);
    
    // 2. Update accident record with resolution measures
    const updatedAccident = await updateAccidentWithMeasures(body, responderProfile, queryRunner);
    
    // 3. Synchronize attendance status across all systems
    await synchronizeAttendanceStatus(updatedAccident, queryRunner);
    
    return updatedAccident;
  },
  errorHandler
);
```

### Attendance Status Synchronization
```typescript
// Multi-system attendance status update
const synchronizeAttendanceStatus = async (attendanceAccident, queryRunner) => {
  const tongPlaceAttendance = await findTongPlaceAttendance(
    attendanceAccident.tongPlaceAttendanceUUID,
    queryRunner
  );
  
  // Update TongPlace attendance record
  await updateTongPlaceAttendanceNote(
    tongPlaceAttendance,
    ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
    queryRunner
  );
  
  const targetDay = tongPlaceAttendance.attendanceDateUTC;
  const userUUID = tongPlaceAttendance.user.uuid;
  const tongPlaceUUID = tongPlaceAttendance.tongPlace.uuid;
  
  // Synchronize contractor attendance
  if (tongPlaceAttendance.contractorUUID) {
    const contractorAttendance = await findContractorAttendance({
      targetDayUTC: targetDay,
      userUUID: userUUID,
      contractorUUID: tongPlaceAttendance.contractorUUID,
      tongPlaceUUID: tongPlaceUUID
    }, queryRunner);
    
    await updateContractorAttendanceNote(
      contractorAttendance,
      ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
      queryRunner
    );
  }
  
  // Synchronize partner company attendance
  if (tongPlaceAttendance.partnerCompanyUUID) {
    const partnerCompanyAttendance = await findPartnerCompanyAttendance({
      targetDayUTC: targetDay,
      userUUID: userUUID,
      partnerCompanyUUID: tongPlaceAttendance.partnerCompanyUUID,
      tongPlaceUUID: tongPlaceUUID
    }, queryRunner);
    
    await updatePartnerCompanyAttendanceNote(
      partnerCompanyAttendance,
      ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
      queryRunner
    );
  }
};
```

## Safety Protocols

### Incident Resolution Requirements
1. **Management Authority**: Only authorized managers can resolve safety incidents
2. **Detailed Documentation**: Comprehensive description of corrective measures required
3. **Timestamp Accuracy**: Precise timing of measure implementation
4. **Multi-System Sync**: Status updates across all attendance tracking systems
5. **Audit Trail**: Complete documentation for regulatory compliance

### Authority Validation Rules
```typescript
// Responder authority validation matrix
const validateResponderAuthority = (resource, userUUID, resourceUUID) => {
  switch (resource) {
    case 'CONTRACTOR':
      return validateContractorManagementAuthority(userUUID, resourceUUID);
    case 'PARTNER_COMPANY':
      return validatePartnerCompanyManagementAuthority(userUUID, resourceUUID);
    case 'TONG_PLACE':
      return validateSiteManagementAuthority(userUUID, resourceUUID);
    default:
      throw new BadRequestException('Invalid resource type');
  }
};
```

### Compliance Documentation
```typescript
// Generate compliance report for incident resolution
const generateIncidentComplianceReport = (attendanceAccident) => {
  return {
    incidentId: attendanceAccident.uuid,
    reportDate: new Date(),
    
    // Incident Details
    incidentOccurrence: {
      date: attendanceAccident.accidentOccurrenceTime,
      location: attendanceAccident.accidentPlace,
      cause: attendanceAccident.accidentCause,
      reportedBy: attendanceAccident.register
    },
    
    // Resolution Details
    resolution: {
      measures: attendanceAccident.accidentMeasure,
      implementationDate: attendanceAccident.accidentMeasureTime,
      responder: attendanceAccident.responder,
      authority: determineResponderAuthority(attendanceAccident.responder)
    },
    
    // Compliance Status
    complianceStatus: {
      resolved: !!attendanceAccident.accidentMeasure,
      reportingComplete: true,
      auditTrailComplete: true,
      regulatoryRequirementsMet: validateRegulatoryCompliance(attendanceAccident)
    }
  };
};
```

### Regulatory Compliance Validation
```typescript
// Validate incident meets regulatory requirements
const validateRegulatoryCompliance = (attendanceAccident) => {
  const checks = {
    timelyReporting: checkTimelyReporting(attendanceAccident),
    authorizedResponder: checkAuthorizedResponder(attendanceAccident.responder),
    adequateMeasures: checkAdequateMeasures(attendanceAccident.accidentMeasure),
    documentationComplete: checkDocumentationComplete(attendanceAccident),
    statusSynchronization: checkStatusSynchronization(attendanceAccident)
  };
  
  return Object.values(checks).every(check => check === true);
};
```

## Integration Requirements

### Prerequisites
1. **Accident Record**: Valid attendance accident record requiring resolution
2. **Management Authority**: Appropriate permission profile with management role
3. **Resource Association**: Valid association with contractor, partner company, or site
4. **Attendance Records**: Active attendance records for status synchronization
5. **Database Transactions**: Multi-database transaction support

### Related APIs
- **Incident Reporting**: Accident creation and initial documentation
- **Incident Tracking**: `GET /v1/attendance-accidents/get-list/{tongPlaceUUID}`
- **Responder Validation**: `GET /v1/attendance-accidents/responder-permission-profile/{resource}/{resourceUUID}`
- **Incident Modification**: `PATCH /v1/attendance-accidents/modify/{resource}/{resourceUUID}`

### External Dependencies
- **MySQL Database**: Attendance accident records and permission profiles
- **Transaction Management**: Multi-table atomic operations
- **Permission System**: Role-based access control validation
- **Audit Logging**: Comprehensive incident resolution audit trail
- **Compliance Systems**: Regulatory reporting and compliance tracking

## Code Examples

### Contractor Management Incident Resolution
```typescript
const resolveContractorIncident = async (contractorUUID, attendanceUUID, measures) => {
  const response = await fetch(
    `/v1/attendance-accidents/update-measure/CONTRACTOR/${contractorUUID}`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': 'Bearer your-jwt-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        tongPlaceAttendanceUUID: attendanceUUID,
        accidentMeasureTime: new Date().toISOString(),
        accidentMeasure: measures
      })
    }
  );
  
  if (response.ok) {
    const result = await response.json();
    console.log("INCIDENT RESOLVED", {
      incidentId: result.uuid,
      resolvedBy: result.responder.contractorResponder?.name,
      measures: result.accidentMeasure,
      resolvedAt: result.accidentMeasureTime
    });
    
    return result;
  } else {
    const error = await response.json();
    console.error("INCIDENT RESOLUTION FAILED:", error.message);
    throw error;
  }
};
```

### Partner Company Incident Resolution
```typescript
const resolvePartnerCompanyIncident = async (partnerCompanyUUID, incidentDetails) => {
  const resolutionData = {
    tongPlaceAttendanceUUID: incidentDetails.attendanceUUID,
    accidentMeasureTime: new Date().toISOString(),
    accidentMeasure: `
      조치사항: ${incidentDetails.correctiveActions}
      
      예방대책: ${incidentDetails.preventiveMeasures}
      
      추가안전교육: ${incidentDetails.additionalTraining}
      
      장비점검결과: ${incidentDetails.equipmentInspection}
      
      담당자: ${incidentDetails.responsiblePerson}
    `.trim()
  };
  
  try {
    const response = await fetch(
      `/v1/attendance-accidents/update-measure/PARTNER_COMPANY/${partnerCompanyUUID}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer your-jwt-token',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(resolutionData)
      }
    );
    
    const result = await response.json();
    
    if (response.ok) {
      // Log successful incident resolution
      console.log("PARTNER COMPANY INCIDENT RESOLVED", {
        incidentId: result.uuid,
        partnerCompany: result.responder.partnerCompanyResponder?.affiliatedCompany,
        resolvedBy: result.responder.partnerCompanyResponder?.name,
        resolutionTime: result.accidentMeasureTime
      });
      
      // Generate compliance report
      generateComplianceReport(result);
      
      return result;
    }
  } catch (error) {
    console.error("Partner company incident resolution failed:", error);
    throw error;
  }
};
```

### Site-Level Incident Resolution
```typescript
const resolveSiteIncident = async (siteUUID, incidentData) => {
  // Comprehensive site-level incident resolution
  const resolutionMeasures = `
안전사고 조치보고서

사고개요: ${incidentData.incidentSummary}

즉시조치:
${incidentData.immediateMeasures.map(measure => `- ${measure}`).join('\n')}

근본원인분석: ${incidentData.rootCauseAnalysis}

시정조치:
${incidentData.correctiveActions.map(action => `- ${action}`).join('\n')}

예방조치:
${incidentData.preventiveActions.map(action => `- ${action}`).join('\n')}

재발방지계획: ${incidentData.recurrencePreventionPlan}

안전교육실시: ${incidentData.safetyTrainingDetails}

작성자: ${incidentData.authorName}
작성일시: ${new Date().toLocaleString('ko-KR')}
  `.trim();
  
  try {
    const response = await fetch(
      `/v1/attendance-accidents/update-measure/TONG_PLACE/${siteUUID}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': 'Bearer your-jwt-token',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tongPlaceAttendanceUUID: incidentData.attendanceUUID,
          accidentMeasureTime: new Date().toISOString(),
          accidentMeasure: resolutionMeasures
        })
      }
    );
    
    const result = await response.json();
    
    if (response.ok) {
      console.log("SITE-LEVEL INCIDENT RESOLVED", {
        siteIncidentId: result.uuid,
        siteName: result.responder.tongPlaceResponder?.affiliatedCompany,
        siteManager: result.responder.tongPlaceResponder?.name,
        resolutionDate: result.accidentMeasureTime,
        complianceStatus: "COMPLETE"
      });
      
      // Trigger regulatory reporting
      await submitRegulatoryReport(result);
      
      return result;
    }
  } catch (error) {
    console.error("Site incident resolution failed:", error);
    throw error;
  }
};
```

## Security Considerations

### Access Control
- **JWT Authentication**: Valid authentication token required for all incident resolution
- **Role-Based Authorization**: Management-level permissions required for incident response
- **Resource Validation**: Responder must be associated with the specified resource organization
- **Authority Hierarchy**: Appropriate management authority level validation

### Data Integrity
- **Transaction Safety**: Multi-database operations within atomic transactions
- **Status Synchronization**: Consistent incident status across all attendance systems
- **Audit Trail**: Complete documentation of incident resolution process
- **Compliance Validation**: Regulatory requirement verification and documentation

### Regulatory Compliance
- **Safety Standards**: Adherence to construction industry safety regulations
- **Documentation Requirements**: Complete incident resolution documentation
- **Authority Validation**: Proper management authorization for incident response
- **Audit Readiness**: Comprehensive audit trail for regulatory inspection

This API provides essential safety incident management capabilities ensuring proper incident resolution, regulatory compliance, and comprehensive documentation required for construction industry safety management systems.