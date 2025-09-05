# GET /v1/documents/risk-assessment-meeting-record-documents/organizations/:tongPlaceUUID/aggregations/approve-data

## Overview
Retrieves risk assessment meeting record document approval aggregation data for organizational hierarchy within a TongPlace (construction site). This endpoint provides consolidated statistics specifically focused on risk assessment meeting record documents and their approval states across different organizational levels including contractors and partner companies.

## Endpoint Details
- **URL**: `/v1/documents/risk-assessment-meeting-record-documents/organizations/:tongPlaceUUID/aggregations/approve-data`
- **Method**: `GET`
- **Controller**: `DocumentsController.getOrganizationRiskAssessmentMeetingRecordDocumentAggregationList`
- **Service Method**: `DocumentsService.findAggregatedRiskAssessmentMeetingRecordDocuments`

## Authentication & Authorization
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - JWT token validation
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based access control
- **Required Roles**: Owner, Co-Owner, Manager
- **Permission Requirements**: 
  - Contractor mode: Must have Contractor permission for specified contractorUUID
  - Partner Company mode: Must have PartnerCompany permission for specified partnerCompanyUUID

## Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tongPlaceUUID | string (UUID v4) | Yes | Construction site identifier |

## Query Parameters
| Parameter | Type | Required | Description | Default | Validation |
|-----------|------|----------|-------------|---------|------------|
| page | number | No | Page number for pagination | 1 | min: 1 |
| count | number | No | Number of items per page | 20 | min: 1, max: 100 |
| contractorUUID | string (UUID v4) | No | Filter by contractor (contractor manager mode) | - | Valid UUID v4 |
| partnerCompanyUUID | string (UUID v4) | No | Filter by partner company (partner company manager mode) | - | Valid UUID v4 |

## Business Logic

### Risk Assessment Meeting Record Focus
This endpoint specifically targets risk assessment meeting record documents, providing specialized aggregation logic for:

- **Safety Meeting Documentation**: Records of official safety meetings and discussions
- **Risk Assessment Meeting Minutes**: Formal documentation of risk assessment review meetings
- **Multi-Party Safety Consultations**: Meeting records involving multiple organizational stakeholders
- **Regulatory Compliance Meetings**: Documentation of safety compliance review sessions

### Multi-Mode Operation
The endpoint operates in three distinct modes based on query parameters:

1. **Contractor Manager Mode** (`contractorUUID` provided):
   - Validates user has contractor permissions for specified UUID
   - Aggregates meeting record document data for the contractor
   - Includes paginated partner company data under the contractor
   - Returns contractor-level meeting record statistics with partner company breakdown

2. **Partner Company Manager Mode** (`partnerCompanyUUID` provided):
   - Validates user has partner company permissions for specified UUID
   - Aggregates meeting record document data for the specific partner company
   - Returns partner company-level meeting record statistics only

3. **TongPlace Manager Mode** (no organizational filters):
   - Aggregates all meeting record document data for the entire construction site
   - Returns site-level meeting record statistics

### Meeting Record Document State Classification
Meeting record documents are classified into four approval states:

- **Operating** (`operatingCount`): Meeting records currently in active review phase
  - Condition: `meetingDay <= current_date <= review_deadline`
- **Not Approved** (`notApprovedCount`): Meeting records pending approval or sign-off
- **Waiting** (`waitingCount`): Meeting records scheduled for future review
  - Condition: `current_date < meetingDay`
- **Operating End** (`operatingEndCount`): Completed and approved meeting records
  - Condition: `current_date > review_deadline AND approved = true`

### Meeting Date vs Working Date Handling
Risk assessment meeting records use specialized date handling:

```typescript
// Meeting records use meetingDay instead of workingDay for temporal filtering
const aggregationParams = {
  ...baseParams,
  sortKey: 'meetingDay', // Instead of 'workingDay'
  dateField: 'meetingDay'
};
```

### Authorization Validation
```typescript
// Contractor manager validation
if (query.contractorUUID && !req.decodedToken.user.permission.Contractor[query.contractorUUID]) {
  throw new ForbiddenException("Not allowed access Other Contractor resource data");
}

// Partner company manager validation
if (query.partnerCompanyUUID && !req.decodedToken.user.permission.PartnerCompany[query.partnerCompanyUUID]) {
  throw new ForbiddenException("Not allowed access Other PartnerCompany resource data");
}
```

## Response Format

### Success Response (200)
```typescript
interface GetOrganizationDocumentAggregationSuccessResponse {
  count: GetOrganizationDocumentAggregationCountResponse;
  partnerCompanyCountList?: GetOrganizationDocumentAggregationCountResponse[];
  partnerCompanyTotalCount?: number;
}

interface GetOrganizationDocumentAggregationCountResponse {
  _id: string;           // Organization UUID (contractor/partner company/tongplace)
  name: string;          // Organization name
  operatingCount: number;        // Meeting records in active review phase
  notApprovedCount: number;      // Meeting records pending approval
  waitingCount: number;          // Meeting records waiting for review
  operatingEndCount: number;     // Completed meeting records
}
```

### Example Response - Contractor Mode
```json
{
  "count": {
    "_id": "contractor-uuid-123",
    "name": "ABC Construction Co.",
    "operatingCount": 4,
    "notApprovedCount": 2,
    "waitingCount": 1,
    "operatingEndCount": 18
  },
  "partnerCompanyCountList": [
    {
      "_id": "partner-uuid-456",
      "name": "XYZ Safety Consulting",
      "operatingCount": 2,
      "notApprovedCount": 1,
      "waitingCount": 0,
      "operatingEndCount": 6
    }
  ],
  "partnerCompanyTotalCount": 1
}
```

### Example Response - Partner Company Mode
```json
{
  "count": {
    "_id": "partner-uuid-456",
    "name": "XYZ Safety Consulting",
    "operatingCount": 2,
    "notApprovedCount": 1,
    "waitingCount": 0,
    "operatingEndCount": 6
  }
}
```

### Example Response - TongPlace Mode (Site-wide)
```json
{
  "count": {
    "_id": "tongplace-uuid-789",
    "name": "Construction Site Alpha",
    "operatingCount": 8,
    "notApprovedCount": 3,
    "waitingCount": 2,
    "operatingEndCount": 35
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "message": "잘못된 요청입니다 invalid Request Query parameter"
}
```
**Cause**: Both `contractorUUID` and `partnerCompanyUUID` are provided simultaneously

### 401 Unauthorized
```json
{
  "message": "인증되지 않은 요청입니다"
}
```
**Cause**: Invalid or missing JWT token

### 403 Forbidden
```json
{
  "message": "권한이 없습니다 not allowed access this resource data. Not Contractor User"
}
```
**Cause**: User lacks required contractor or partner company permissions

### 408 Request Timeout
**Cause**: Database query timeout (operation exceeds configured limits)

### 409 Conflict
**Cause**: Concurrent data modification conflicts during aggregation

## Database Operations

### MongoDB Aggregation Pipeline
The endpoint uses specialized MongoDB aggregation pipelines optimized for meeting record documents:

```typescript
// Example aggregation for meeting record documents
const meetingRecordAggregationPipeline = [
  {
    $match: {
      'tongPlace.uuid': tongPlaceUUID,
      kind: 'riskassessmentmeetingrecorddocuments',
      deletedAt: { $exists: false }
    }
  },
  {
    $group: {
      _id: organizationField,
      operatingCount: {
        $sum: {
          $cond: [
            {
              $and: [
                { $lte: ['$meetingDay', new Date()] },
                { $gte: ['$reviewDeadline', new Date()] }
              ]
            },
            1, 0
          ]
        }
      },
      notApprovedCount: {
        $sum: {
          $cond: [
            { $eq: ['$approved', false] },
            1, 0
          ]
        }
      },
      waitingCount: {
        $sum: {
          $cond: [
            { $gt: ['$meetingDay', new Date()] },
            1, 0
          ]
        }
      },
      operatingEndCount: {
        $sum: {
          $cond: [
            {
              $and: [
                { $lt: ['$reviewDeadline', new Date()] },
                { $eq: ['$approved', true] }
              ]
            },
            1, 0
          ]
        }
      }
    }
  }
];
```

### Transaction Handling
- Uses `executeQueryAndOperationWithTransaction` for atomic operations
- Supports both MySQL (organization data) and MongoDB (document data) queries
- Implements proper error serialization and rollback mechanisms

### Performance Optimizations
- Utilizes MongoDB indexes on meeting record document collections
- Implements pagination for partner company lists in contractor mode
- Caches frequently accessed meeting record metadata

## Meeting Record Document Structure

### Core Meeting Record Data
- **Meeting Day**: Official date when the safety meeting occurred
- **Meeting Participants**: List of attendees from different organizations
- **Meeting Agenda**: Topics covered including risk assessments reviewed
- **Meeting Minutes**: Detailed record of discussions and decisions
- **Action Items**: Follow-up tasks assigned during the meeting
- **Approval Status**: Current approval state of the meeting record

### Risk Assessment Integration
Meeting records are tightly integrated with risk assessment processes:
- **Linked Risk Assessments**: References to specific risk assessments discussed
- **Assessment Updates**: Changes to risk assessments made during meetings
- **Approval Workflows**: Meeting-driven approval processes for risk assessments
- **Compliance Tracking**: Regulatory compliance status based on meeting decisions

### Multi-Organizational Coordination
- **Cross-Organization Meetings**: Records involving multiple contractors and partners
- **Approval Hierarchies**: Multi-level approval processes across organizations
- **Stakeholder Sign-offs**: Required approvals from different organizational representatives

## Integration Points

### Related Services
- **PartnerCompanyJoinToTongPlacesService**: Manages partner company associations
- **DocumentsService**: Core meeting record document aggregation logic
- **TongPlacesService**: Construction site data validation
- **RiskAssessmentMeetingRecordDocumentsService**: Meeting record-specific business logic

### MongoDB Collections
- **RiskAssessmentMeetingRecordDocuments**: Primary meeting record collection
- **Documents**: Parent collection for document metadata
- **RiskAssessmentDocuments**: Related risk assessment documents

### MySQL Tables
- **partner_company_join_to_tong_places**: Organization associations
- **contractors**: Contractor organization data
- **partner_companies**: Partner company organization data
- **tong_places**: Construction site information

## Security Considerations

### Meeting Record Access Control
- Validates organizational hierarchy permissions before data access
- Prevents cross-organizational meeting record data leakage
- Implements role-based filtering for sensitive meeting information

### Confidentiality Protection
- Ensures only authorized personnel can view meeting record aggregations
- Validates user permissions for accessing meeting-specific data
- Implements audit logging for meeting record data access

### Multi-Party Meeting Security
- Handles permission validation for cross-organizational meeting records
- Ensures data isolation while supporting collaborative meeting documentation
- Implements granular access control for meeting participant data

## Usage Examples

### Contractor Meeting Record Dashboard
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/risk-assessment-meeting-record-documents/organizations/tongplace-123/aggregations/approve-data?contractorUUID=contractor-456&page=1&count=10' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

### Partner Company Meeting Record Status
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/risk-assessment-meeting-record-documents/organizations/tongplace-123/aggregations/approve-data?partnerCompanyUUID=partner-789' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

### Site-Wide Meeting Record Overview
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/risk-assessment-meeting-record-documents/organizations/tongplace-123/aggregations/approve-data' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

## Construction Workflow Context

### Safety Meeting Management
This endpoint serves critical safety meeting management functions:

**Meeting Compliance Tracking**:
- Monitors completion status of required safety meetings
- Tracks approval status of meeting records for regulatory compliance
- Identifies overdue meeting approvals that could impact project compliance

**Multi-Party Coordination**:
- Aggregates meeting record status across all project stakeholders
- Provides unified view of cross-organizational meeting documentation
- Supports coordinated safety meeting scheduling and follow-up

### Risk Assessment Integration
**Assessment Review Workflows**:
- Tracks meeting-driven risk assessment review processes
- Monitors approval status of risk assessments discussed in meetings
- Links meeting decisions to risk assessment updates and approvals

**Compliance Documentation**:
- Provides audit trail for safety meeting compliance
- Tracks regulatory requirement fulfillment through meeting records
- Supports evidence collection for safety compliance audits

### Organizational Oversight
**Contractor Management**:
- Enables contractors to oversee meeting record status across partner companies
- Provides visibility into multi-organizational safety meeting coordination
- Supports project-wide safety meeting compliance monitoring

**Partner Company Integration**:
- Allows partner companies to track their meeting record approval status
- Facilitates coordination with contractor meeting requirements
- Supports integrated safety meeting scheduling across organizations

## Related Endpoints
- `GET /v1/documents/organizations/:tongPlaceUUID/aggregations/approve-data` - General document aggregations
- `GET /v1/documents/work-plan-organizations/:tongPlaceUUID/aggregations/approve-data` - Work plan aggregations
- `GET /v1/documents/tbm-organizations/:tongPlaceUUID/aggregations/approve-data` - TBM-specific aggregations
- `POST /v1/documents/risk-assessment-meeting-record-documents` - Create meeting record documents
- `GET /v1/documents/risk-assessment-meeting-record-documents/:documentId` - Retrieve specific meeting records
- `PATCH /v1/documents/all-risk-assessment-documents/:tongPlaceUUID/confirm-list/:documentId` - Document confirmation updates

## Performance Considerations

### Meeting Record Aggregation Optimization
- MongoDB aggregation pipelines optimized for meeting record queries
- Indexes on meeting record document collections for efficient date-based filtering
- Caching of frequently accessed meeting record aggregation results

### Date-Based Query Optimization
- Specialized indexes for `meetingDay` field queries
- Optimized date range queries for meeting record temporal filtering
- Efficient handling of meeting record lifecycle state transitions

### Multi-Organizational Query Performance
- Optimized query patterns for cross-organizational meeting record aggregations
- Efficient pagination strategies for large meeting record datasets
- Cached organization relationship data to minimize join operations

### Real-time Meeting Record Updates
- Event-driven cache invalidation for meeting record status changes
- Near real-time aggregation updates for meeting record approvals
- Optimistic caching strategies for improved dashboard response times