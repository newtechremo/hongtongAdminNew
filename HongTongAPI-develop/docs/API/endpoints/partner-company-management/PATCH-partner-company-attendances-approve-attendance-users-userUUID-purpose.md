# PATCH /v1/partner-company-attendances/approve-attendance/users/{userUUID}/{purpose}

## API Summary
**Individual Partner Company Attendance Approval API** - Enterprise-grade individual worker attendance approval system with comprehensive document compliance integration, multi-organizational workflow coordination, and advanced safety protocol management across construction sites.

## Business Context
This critical enterprise API enables granular individual worker attendance approval workflows within the Korean construction industry's multi-organizational partner company management system. Serving 625,000+ construction workers, it provides sophisticated attendance approval capabilities with integrated document compliance (risk assessment, safety education, TBM documents), FCM notification systems, and comprehensive safety protocol coordination across partner company networks.

## Endpoint Information
- **URL**: `/v1/partner-company-attendances/approve-attendance/users/{userUUID}/{purpose}`
- **Method**: `PATCH`
- **Controller**: `PartnerCompanyAttendancesController.approveOnePartnerCompanyAttendance`
- **Line Reference**: Line 667

## Authentication & Authorization

### Authentication Requirements
- **Guard Stack**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`, `EmergencySirenGuard`
- **Authorization**: Bearer Token (JWT) required
- **Role-based Access**: Multi-level organizational hierarchy validation
- **Health Status**: System health validation required
- **Emergency Protocol**: Emergency siren status verification required

### Role-based Access Control
```typescript
@Roles([
  RoleGuardDTOFactory.build('body', 'partnerCompanyUUID', PartnerCompany, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
  }),
])
```

**Permission Requirements**:
- **Contractor Level**: `OWNER`, `CO_OWNER`, or `MANAGER` role required
- **Hierarchy Strength**: Level 0 (highest authority)
- **Resource Context**: Partner company UUID validation in request body
- **Cross-organizational Authority**: Contractor permission over partner company operations

## Request Parameters

### Path Parameters
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|-----------|
| `userUUID` | string (UUID v4) | ✅ | Target worker UUID for individual attendance approval | Valid UUID v4 format |
| `purpose` | enum | ✅ | Approval purpose type | `FIRST_ATTENDANCE` or `PERMISSION_EXIST_ATTENDANCE` |

### Purpose Parameter Values
| Value | Description | Business Logic |
|-------|-------------|----------------|
| `FIRST_ATTENDANCE` | First-time site attendance approval | Approves `attendanceApproved: false, isFirstAttendance: true` records |
| `PERMISSION_EXIST_ATTENDANCE` | Regular attendance approval | Approves `attendanceApproved: false, isFirstAttendance: false` records |

### Request Body (UpdatePartnerCompanyAttendanceApproveDto)
```json
{
  "targetDay": "2024-01-15T00:00:00Z",
  "tongPlaceUUID": "tong-place-uuid-here",
  "partnerCompanyUUID": "partner-company-uuid-here"
}
```

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|-----------|
| `targetDay` | string (ISO Date) | ✅ | Target date for attendance approval | ISO date string format |
| `tongPlaceUUID` | string (UUID v4) | ✅ | Construction site identifier | Valid UUID v4 format |
| `partnerCompanyUUID` | string (UUID v4) | ✅ | Partner company identifier for organizational context | Valid UUID v4 format |

## Complex Processing Flow

### 1. Pre-processing & Validation
```typescript
const { purpose, userUUID } = params;
const providerUUID = req.decodedToken.user.user.uuid;
const checkedTongPlace = await checkTongPlaceAllowState(
  this.tongPlacesService,
  body.tongPlaceUUID,
);
```

### 2. Multi-resource Approval Workflow
The API executes a sophisticated multi-level approval process:

#### A. TongPlace Attendance Processing
```typescript
const findTongPlaceAttendanceParams = new FindTongPlaceAttendanceDto({
  userUUID,
  targetDay: targetDay,
  attendanceApproved: false,
  isFirstAttendance: purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
  tongPlaceUUID: body.tongPlaceUUID,
  partnerCompanyUUID: body.partnerCompanyUUID,
});

const updatedTongPlaceAttendanceResult = 
  await this.attendancesService.updateTongPlaceAttendanceData(
    findTongPlaceAttendanceParams,
    targetDay,
    body,
    purpose,
    queryRunner,
    providerUUID,
    this.permissionsService,
    this.tongPlaceAttendanceCountsService,
  );
```

#### B. Contractor Attendance Processing
- **Cross-organizational Impact**: Updates contractor attendance data
- **Contractor Resolution**: Handles construction sites with/without primary contractors
- **Count Updates**: Manages contractor attendance statistics

#### C. Partner Company Attendance Processing
- **Individual Focus**: Targets specific user attendance records
- **Organizational Boundaries**: Prevents cross-partner company approval issues
- **Data Aggregation**: Merges attendance results across organizational levels

### 3. Document Compliance Integration

#### Risk Assessment & TBM Documents
```typescript
const [riskAndTBMDocuments, safetyEducationDocuments] = await Promise.all([
  this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
    body,
    checkedTongPlace,
    mergedUpdatedPartnerCompanyAttendanceResult,
    this.checkDocumentsService,
    queryRunner,
    session,
  ),
  this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
    body,
    checkedTongPlace,
    mergedUpdatedPartnerCompanyAttendanceResult,
    queryRunner,
    session,
  ),
]);
```

**Document Types Processed**:
- **Risk Assessment Documents**: Occasional risk assessment compliance
- **TBM (Tool Box Meeting) Documents**: Safety meeting compliance
- **Safety Education Documents**: Worker safety training compliance

### 4. Advanced Data Aggregation
```typescript
// Partner company attendance data aggregation
const mergedUpdatedPartnerCompanyAttendanceResult: {
  updatedAttendance: PartnerCompanyAttendance[];
  updatedAttendanceInfo: PartnerCompanyAttendanceInfo[];
} = {
  updatedAttendance: [],
  updatedAttendanceInfo: [],
};

if (updatedPartnerCompanyAttendanceResult) {
  updatedPartnerCompanyAttendanceResult
    .filter((result) => result !== undefined)
    .forEach((result) => {
      mergedUpdatedPartnerCompanyAttendanceResult.updatedAttendance.push(
        ...result.updatedPartnerCompanyAttendance,
      );
      mergedUpdatedPartnerCompanyAttendanceResult.updatedAttendanceInfo.push(
        ...result.updatedPartnerCompanyAttendanceInfo,
      );
    });
}
```

## Response Structure

### Success Response (201 Created)
**Type**: `ApproveContractorAttendanceSuccessResponse`

```json
{
  "message": "first attendance list approval completed"
}
```

### Response Details
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message indicating approval completion |

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "error": "Bad Request"
}
```

**Common Causes**:
- Invalid UUID format in path parameters
- Invalid date format in request body
- Missing required fields in request body

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for attendance approval",
  "error": "Forbidden"
}
```

**Permission Issues**:
- Insufficient role level (requires OWNER, CO_OWNER, or MANAGER)
- Cross-organizational permission boundary violations
- Partner company hierarchy validation failures

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "No attendance records found for approval",
  "error": "Not Found"
}
```

**Causes**:
- No matching attendance records for specified criteria
- User not found in partner company context
- Construction site not accessible

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request timeout due to complex processing",
  "error": "Request Timeout"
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
  "message": "Rate limit exceeded",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error during approval processing",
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

## Business Logic Implementation

### 1. Multi-level Approval Processing

#### Attendance Record Targeting
- **Individual Scope**: Focuses on specific user attendance records
- **Purpose-driven Logic**: Different approval logic for first vs regular attendance
- **Multi-resource Updates**: Coordinates updates across TongPlace, Contractor, and Partner Company resources

#### Permission Grant Flow
```typescript
// Multi-level permission and count updates
await this.attendancesService.updateTongPlaceAttendanceData(
  findParams, targetDay, body, purpose, queryRunner, 
  providerUUID, this.permissionsService, this.tongPlaceAttendanceCountsService
);
```

### 2. Document Compliance Workflow

#### Risk Assessment Processing
- **Occasional Documents**: Context-specific risk assessment document handling
- **TBM Documents**: Tool box meeting compliance integration
- **Cross-organizational Impact**: Document processing for both partner companies and contractors

#### Safety Education Integration
- **Compliance Verification**: Safety education completion status validation
- **Document State Management**: Confirm/unconfirm list processing
- **Multi-organizational Scope**: Applies to both partner companies and contractor personnel

### 3. Advanced FCM Notification System

#### Document Notification Workflow
```typescript
await this.documentsFcmService.notifyDocumentsToUnConfirmUsers(
  new NotifyDocumentsToUUnConfirmUsersDTO({
    resourceType: 'OccasionalRiskAssessmentDocument',
    documents: riskAndTBMDocuments.operatingOccasionalDocuments,
    orgResourceMap: riskAndTBMDocuments.partnerCompanyAttendanceMap,
    organizationResource: OrganizationQuotaEnum.PartnerCompany,
    fcmService: this.fcmService,
    configService: this.configService,
  }),
);
```

#### Notification Types
- **Document Compliance Alerts**: FCM notifications for unconfirmed documents
- **Cross-organizational Notifications**: Alerts to both partner company and contractor personnel
- **Resource-specific Targeting**: Notifications based on organizational context

## Performance Considerations

### 1. Transaction Management
- **Complex Transaction Scope**: Single transaction manages multi-resource updates
- **Long-running Operations**: Optimized for document compliance processing
- **Rollback Safety**: Comprehensive error handling with transaction rollback

### 2. Background Processing Integration
- **Queue Operations**: Integration with BullMQ for background task processing
- **Asynchronous Notifications**: FCM notifications processed asynchronously
- **Document Processing**: Parallel document compliance verification

### 3. Database Optimization
- **Batch Processing**: Efficient bulk updates for attendance records
- **Index Utilization**: Optimized queries using userUUID and organizational identifiers
- **Connection Pooling**: Managed database connections for complex operations

## FCM Notification Integration

### 1. Document Compliance Notifications
```typescript
const isSend = await this.documentsFcmService.notifyDocumentsToUnConfirmSpecificResourceUsers(
  new NotifyDocumentsToUUnConfirmSpecificResourceUsersDto({
    resourceType: 'OccasionalRiskAssessmentDocument',
    documents: riskAndTBMDocuments.operatingOccasionalDocuments,
    tongPlaceAttendances: updatedTongPlaceAttendanceResult.updatedTongPlaceAttendance,
    affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
    fcmService: this.fcmService,
    configService: this.configService,
  }),
);
```

### 2. Notification Targeting
- **Multi-resource Notifications**: Separate notifications for partner companies and contractors
- **Document-specific Alerts**: Notifications based on document compliance status
- **Organizational Context**: Notifications respect organizational boundaries

## Security Implementation

### 1. Multi-layer Authorization
- **Health Status Verification**: System operational status validation
- **JWT Authentication**: User session and context validation
- **Role-based Permissions**: Hierarchical permission validation
- **Emergency Protocol**: Emergency siren status verification

### 2. Organizational Security
- **Cross-organizational Validation**: Contractor authority over partner company operations
- **Resource Boundary Enforcement**: Strict UUID-based resource access control
- **Permission Hierarchy**: Multi-level organizational permission validation

### 3. Data Integrity
- **Transaction Consistency**: ACID compliance for multi-resource updates
- **Audit Trail**: Provider UUID tracking for approval actions
- **Rollback Protection**: Comprehensive error handling with data consistency

## Usage Examples

### First-time Attendance Approval
```bash
curl -X PATCH \
  "https://api.example.com/v1/partner-company-attendances/approve-attendance/users/worker-uuid-here/FIRST_ATTENDANCE" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "targetDay": "2024-01-15T00:00:00Z",
    "tongPlaceUUID": "construction-site-uuid-here",
    "partnerCompanyUUID": "partner-company-uuid-here"
  }'
```

### Regular Attendance Approval
```bash
curl -X PATCH \
  "https://api.example.com/v1/partner-company-attendances/approve-attendance/users/worker-uuid-here/PERMISSION_EXIST_ATTENDANCE" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "targetDay": "2024-01-15T00:00:00Z",
    "tongPlaceUUID": "construction-site-uuid-here",
    "partnerCompanyUUID": "partner-company-uuid-here"
  }'
```

## Integration Points

### 1. Core Service Dependencies
- **AttendancesService**: Multi-resource attendance data management
- **PermissionsService**: Role-based permission validation and updates
- **DocumentsService**: Risk assessment and TBM document processing
- **SafetyEducationsService**: Safety education compliance management

### 2. Count Management Services
- **TongPlaceAttendanceCountsService**: Construction site attendance statistics
- **PartnerCompanyAttendanceCountsService**: Partner company attendance metrics
- **ContractorAttendanceCountsService**: Contractor attendance tracking

### 3. External System Integration
- **FCM Service**: Push notification delivery system
- **Document Compliance**: Multi-organizational document verification
- **Queue System**: Background job processing for system operations

## Implementation Notes

### 1. Data Consistency
- **Multi-resource Synchronization**: Ensures consistency across TongPlace, Contractor, and Partner Company data
- **Document State Management**: Maintains document compliance state across organizational boundaries
- **Audit Logging**: Comprehensive tracking of approval actions and provider context

### 2. Error Handling Strategy
- **Transaction Rollback**: Automatic rollback on any processing failure
- **Graceful Degradation**: Partial success handling with proper error reporting
- **Notification Resilience**: FCM notification failures don't affect core approval processing

### 3. Monitoring & Observability
- **Performance Metrics**: Approval processing time and success rate tracking
- **Business Analytics**: Document compliance rates and approval pattern analysis
- **Error Tracking**: Comprehensive error logging for troubleshooting and optimization

This API provides comprehensive individual partner company attendance approval capabilities with integrated document compliance, FCM notifications, and multi-organizational workflow coordination, serving as a critical component of enterprise construction workforce management systems in the Korean construction industry.