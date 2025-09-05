# PATCH /v1/contractor-attendances/approve-attendance/users/{userUUID}/{purpose}

## Business Context

This API represents a cornerstone of the enterprise contractor attendance management system, enabling individual worker attendance approval with comprehensive document compliance integration. It facilitates sophisticated approval workflows that distinguish between first-time attendance requests (workplace discovery) and regular attendance approvals (authorized workplace access), ensuring regulatory compliance and safety protocol adherence for construction workforce management.

The endpoint orchestrates complex multi-organizational approval processes, coordinating contractor, partner company, and workplace-level attendance records while simultaneously managing document compliance requirements including risk assessments, safety education certificates, and TBM (Toolbox Meeting) documentation. This functionality is critical for maintaining safety standards and regulatory compliance across large-scale construction operations managing 625,000+ workers.

## Technical Implementation

### Endpoint Details
- **Method**: `PATCH`
- **Path**: `/v1/contractor-attendances/approve-attendance/users/{userUUID}/{purpose}`
- **Controller**: `ContractorAttendancesController.approveOneContractorAttendance`
- **Lines**: 633-853

### Multi-Database Transaction Architecture

The implementation leverages sophisticated multi-database transaction management:

- **Primary Database (MySQL)**: Manages attendance records, permissions, and organizational hierarchies
- **Document Database (MongoDB)**: Handles risk assessment documents, safety education records, and TBM documentation
- **Session Management**: Coordinates distributed transactions across database systems
- **Queue Integration**: Manages background job processing for system leave operations

### Complex Transaction Pipeline

```typescript
await executeQueryAndOperationWithTransaction(
  this.dataSource,
  async (queryRunner, session) => {
    // 1. Workplace and Contractor Validation
    // 2. Multi-Level Attendance Updates (TongPlace, Contractor, Partner Company)
    // 3. Document Compliance Processing (Risk Assessment, Safety Education, TBM)
    // 4. Permission Grant/Update Operations
    // 5. Background Job Queue Management
  }
);
```

## Security Framework

### Multi-Layer Security Architecture
```typescript
@UseGuards(
  HealthStatusCheckGuard,
  JWTUserGuard,
  RoleGuard,
  EmergencySirenGuard,
)
```

1. **HealthStatusCheckGuard**: System operational status validation
2. **JWTUserGuard**: JWT token authentication and validation
3. **RoleGuard**: Hierarchical role-based access control
4. **EmergencySirenGuard**: Emergency protocol compliance verification

### Advanced Role-Based Authorization
```typescript
@Roles([
  RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
  }),
])
```

- **Authorized Roles**: `OWNER`, `CO_OWNER`, `MANAGER`
- **Hierarchy Strength**: 0 (highest privilege level)
- **Resource Context**: Contractor-specific authorization based on request body
- **Dynamic Validation**: Runtime validation against contractor organizational structure

## Request Specification

### Path Parameters

- **userUUID** (required): Target worker identifier
  - Type: `UUID v4`
  - Validation: Must be valid user UUID
  - Description: Specific worker for attendance approval
  - Authorization: Must have appropriate permissions for this user

- **purpose** (required): Approval workflow type
  - Type: `ATTENDANCE_APPROVE_ENUM`
  - Values: 
    - `FIRST_ATTENDANCE`: First-time workplace access approval (discovery workflow)
    - `PERMISSION_EXIST_ATTENDANCE`: Regular attendance approval (authorized access)
  - Description: Determines approval workflow and document requirements

### Request Body Schema
```typescript
{
  targetDay: Date,           // Target date for attendance approval (ISO string)
  tongPlaceUUID: string,     // Workplace location identifier (UUID v4)
  contractorUUID: string     // Contractor organization identifier (UUID v4)
}
```

#### Field Specifications

- **targetDay** (required): Attendance date
  - Type: `Date` (ISO string format)
  - Validation: Must be valid ISO date string
  - Processing: Converted to workplace timezone and normalized to start of day
  - Description: Specific date for attendance approval

- **tongPlaceUUID** (required): Workplace identifier
  - Type: `UUID v4`
  - Validation: Must be valid workplace UUID
  - Authorization: User must have access permissions for this workplace
  - Description: Target construction site for attendance approval

- **contractorUUID** (required): Contractor organization identifier
  - Type: `UUID v4`
  - Validation: Must be valid contractor UUID
  - Authorization: User must have management permissions for this contractor
  - Description: Primary contractor organization for approval workflow

## Response Specification

### Success Response (201 Created)
```typescript
{
  message: string
}
```

Example:
```json
{
  "message": "first attendance list approval completed"
}
```

## Data Flow Architecture

### Multi-Phase Approval Pipeline

#### Phase 1: Validation and Setup
```typescript
// 1. Workplace State Validation
const checkedTongPlace = await checkTongPlaceAllowState(
  tongPlacesService, 
  body.tongPlaceUUID
);

// 2. Contractor and Timezone Processing
const tongPlace = await tongPlacesService.findOneTongPlaceWithContractor(
  findTongPlaceParams, 
  queryRunner
);
const contractor = await tongPlace.contractor;
const targetDay = moment.tz(new Date(body.targetDay), tongPlace.timeZoneLocale)
                        .startOf('day').toDate();
```

#### Phase 2: Multi-Level Attendance Updates
```typescript
// 1. TongPlace Attendance Processing
const updatedTongPlaceAttendanceResult = 
  await attendancesService.updateTongPlaceAttendanceData(
    findTongPlaceAttendanceParams,
    targetDay, body, purpose, queryRunner,
    providerUUID, permissionsService,
    tongPlaceAttendanceCountsService
  );

// 2. Contractor Attendance Processing
const updatedContractorAttendanceResult = 
  await attendancesService.updateContractorAttendanceData(
    updatedTongPlaceData, contractor, targetDay, purpose, body,
    queryRunner, providerUUID, permissionsService,
    contractorAttendanceCountsService
  );

// 3. Partner Company Attendance Processing
const updatedPartnerCompanyAttendanceResult = 
  await attendancesService.updatePartnerCompaniesAttendanceData(
    updatedTongPlaceData, body, targetDay, purpose,
    queryRunner, providerUUID, permissionsService,
    partnerCompanyAttendanceCountsService
  );
```

#### Phase 3: Document Compliance Processing
```typescript
// Parallel Document Processing
const [
  riskAndTBMDocuments,
  safetyEducationDocuments,
  contractorRiskAndTBMDocuments,
  contractorSafetyEducationDocuments,
] = await Promise.all([
  // Partner Company Document Processing
  documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(...),
  safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(...),
  // Contractor Document Processing
  documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(...),
  safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(...),
]);
```

### Document Compliance Integration

#### Risk Assessment and TBM Document Management
- **Occasional Risk Assessment Documents**: Dynamic risk evaluation based on work conditions
- **TBM Documents**: Toolbox meeting documentation and safety briefings
- **Document Deduplication**: Uses `uniqBy` for MongoDB document ID uniqueness
- **Multi-Organization Processing**: Handles both contractor and partner company documentation

#### Safety Education Coordination
- **Certificate Validation**: Verifies current safety education compliance
- **Expiration Management**: Tracks and updates safety education validity
- **Multi-Level Processing**: Coordinates safety requirements across organizational levels

## Business Logic Implementation

### Approval Workflow Differentiation

#### First-Time Attendance (`FIRST_ATTENDANCE`)
- **Discovery Workflow**: Workers finding and accessing new workplaces for the first time
- **Enhanced Validation**: Additional document compliance requirements
- **Permission Grants**: Establishes initial access permissions and roles
- **Document Requirements**: Comprehensive safety and risk assessment documentation

#### Regular Attendance (`PERMISSION_EXIST_ATTENDANCE`)
- **Authorized Access**: Workers with existing workplace permissions
- **Streamlined Process**: Expedited approval for known workers
- **Maintenance Updates**: Updates existing permissions and attendance counts
- **Standard Documentation**: Regular compliance document updates

### Multi-Organizational Coordination

#### Contractor-Level Processing
- **Attendance Count Updates**: Maintains aggregate contractor attendance statistics
- **Permission Management**: Updates contractor-specific access permissions
- **Document Compliance**: Manages contractor-specific safety documentation

#### Partner Company Integration
- **Cross-Organizational Updates**: Coordinates attendance across partner companies
- **Shared Document Processing**: Manages shared risk assessments and safety documentation
- **Resource Allocation**: Updates partner company attendance counts and permissions

#### Workplace-Level Operations
- **Site-Specific Updates**: Maintains workplace attendance records and counts
- **Timezone Handling**: Ensures accurate time recording for workplace location
- **Permission Validation**: Verifies workplace-specific access requirements

### Document Notification System

#### FCM (Firebase Cloud Messaging) Integration
```typescript
// Notify Users of Document Requirements
await documentsFcmService.notifyDocumentsToUnConfirmUsers(...);
await documentsFcmService.notifyDocumentsToUnConfirmSpecificResourceUsers(...);
```

- **General Notifications**: Broadcast document requirements to organizational users
- **Targeted Notifications**: Specific notifications for affected workers
- **Compliance Alerts**: Real-time notifications for document compliance requirements

## Queue-Based Background Processing

### System Leave Job Management
The system manages automated leave operations through background job queues:

```typescript
// Environment-specific job processing
const jobRemovalCount = Environment.Development
  ? DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH
  : PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH;

// Queue job management for attendance processing
Array.from({ length: jobRemovalCount }, (_k, v) => 
  generateSystemLeaveJobId(tongPlaceAttendance, v)
).map((jobId) => attendanceQueue.remove(jobId));
```

### Background Job Categories
- **Attendance Processing**: Automated attendance status updates
- **Document Compliance**: Background document validation and notification
- **Permission Updates**: Asynchronous permission grant/revoke operations
- **System Leave Operations**: Automated end-of-day processing

## Performance Considerations

### Transaction Optimization
- **Distributed Transaction Management**: Coordinates MySQL and MongoDB operations
- **Connection Pooling**: Optimizes database resource utilization
- **Parallel Processing**: Concurrent document processing reduces overall latency
- **Queue Management**: Background processing prevents blocking operations

### Scalability Features
- **Batch Document Processing**: Handles multiple document types simultaneously
- **Deduplication Algorithms**: Prevents redundant document processing
- **Resource-Specific Processing**: Optimizes operations based on organizational structure

### Error Handling and Recovery
- **Transaction Rollback**: Ensures data consistency across multi-database operations
- **Serialized Error Handling**: Comprehensive error logging and recovery mechanisms
- **Graceful Degradation**: Maintains core functionality during partial system failures

## Error Handling

### Client Errors (4xx)
- **400 Bad Request**: Invalid request parameters or malformed data
- **401 Unauthorized**: Authentication token missing or invalid
- **403 Forbidden**: Insufficient permissions for approval operation
- **404 Not Found**: Specified user, workplace, or contractor not found

### Server Errors (5xx)
- **500 Internal Server Error**: Database transaction failures or system errors
- **503 Service Unavailable**: Temporary system overload or maintenance
- **408 Request Timeout**: Complex transaction timeout

## Integration Dependencies

### Core Service Dependencies
- **AttendancesService**: Multi-level attendance data management
- **DocumentsService**: Risk assessment and document compliance management
- **SafetyEducationsService**: Safety education certificate management
- **PermissionsService**: Role-based permission management
- **TongPlacesService**: Workplace configuration and validation
- **DocumentsFcmService**: Push notification management
- **FcmService**: Firebase Cloud Messaging integration

### External System Integration
- **Queue System (BullMQ)**: Background job processing and queue management
- **FCM (Firebase)**: Push notification delivery
- **MongoDB**: Document storage and compliance tracking
- **Redis**: Caching and session management

## Security Considerations

### Data Protection
- **Role-Based Access Control**: Hierarchical permission validation
- **Resource Isolation**: Organization-specific data access restrictions
- **Audit Trails**: Comprehensive logging for compliance and security

### Compliance Integration
- **Document Validation**: Ensures regulatory document compliance
- **Safety Protocol Enforcement**: Integrates with emergency and safety systems
- **Permission Auditing**: Tracks permission changes and access grants

## Usage Examples

### First-Time Attendance Approval
```http
PATCH /v1/contractor-attendances/approve-attendance/users/user-uuid-123/FIRST_ATTENDANCE
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "targetDay": "2024-01-15T00:00:00.000Z",
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000"
}
```

### Regular Attendance Approval
```http
PATCH /v1/contractor-attendances/approve-attendance/users/user-uuid-456/PERMISSION_EXIST_ATTENDANCE
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "targetDay": "2024-01-15T00:00:00.000Z",
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000"
}
```

### Success Response Example
```json
{
  "message": "first attendance list approval completed"
}
```

## Regulatory Compliance

### Construction Industry Standards
- **Worker Authorization**: Validates worker credentials and certifications
- **Safety Compliance**: Ensures safety education and risk assessment compliance
- **Document Management**: Maintains comprehensive document trails for regulatory auditing

### Data Governance
- **Access Auditing**: Tracks all approval operations and permission changes
- **Compliance Reporting**: Supports regulatory reporting requirements
- **Document Retention**: Maintains historical records for compliance purposes

This API endpoint serves as a critical component of the enterprise workforce management system, orchestrating complex approval workflows while ensuring comprehensive document compliance and safety protocol adherence across large-scale construction operations.