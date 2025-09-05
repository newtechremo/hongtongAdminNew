# GET /v1/documents/tbm-documents/organizations/:tongPlaceUUID/aggregations/approve-data

## Overview
Retrieves Tool Box Meeting (TBM) document approval aggregation data for organizational hierarchy within a TongPlace (construction site). This endpoint provides consolidated statistics specifically focused on TBM documents and their approval states across different organizational levels including contractors and partner companies. TBM documents use a simplified approval model compared to other document types.

## Endpoint Details
- **URL**: `/v1/documents/tbm-documents/organizations/:tongPlaceUUID/aggregations/approve-data`
- **Method**: `GET`
- **Controller**: `DocumentsController.getOrganizationTBMDocumentAggregationList`
- **Service Method**: `DocumentsService.findAggregatedTBMDocuments`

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

### Tool Box Meeting (TBM) Focus
This endpoint specifically targets TBM documents, providing specialized aggregation logic for:

- **Daily Safety Briefings**: Pre-work safety meetings and briefings
- **Equipment Safety Checks**: TBM sessions for equipment operation safety
- **Work Area Risk Reviews**: Tool box meetings for specific work area risks
- **Multi-Trade Coordination**: TBM sessions involving multiple construction trades

### Simplified TBM Approval Model
TBM documents use a simplified two-state approval model instead of the complex four-state model used by other document types:

- **Not Approved** (`notApprovedCount`): TBM documents pending approval (`isApproved = false`)
- **Total Count** (`totalCount`): Total number of TBM documents regardless of approval status

**Important Note**: TBM documents do not use the operating/waiting/operatingEnd state classification used by other document types. They have a simple approved/not approved binary state.

### Multi-Mode Operation
The endpoint operates in three distinct modes based on query parameters:

1. **Contractor Manager Mode** (`contractorUUID` provided):
   - Validates user has contractor permissions for specified UUID
   - Aggregates TBM document data for the contractor
   - Includes paginated partner company data under the contractor
   - Returns contractor-level TBM statistics with partner company breakdown

2. **Partner Company Manager Mode** (`partnerCompanyUUID` provided):
   - Validates user has partner company permissions for specified UUID
   - Aggregates TBM document data for the specific partner company
   - Returns partner company-level TBM statistics only

3. **TongPlace Manager Mode** (no organizational filters):
   - Aggregates all TBM document data for the entire construction site
   - Returns site-level TBM statistics

### TBM Document Filtering
The aggregation pipeline specifically filters for TBM documents:

```typescript
// TBM document matching criteria
{
  $match: {
    'tongPlace.uuid': tongPlaceUUID,
    kind: 'tbmdocuments',  // Specific to TBM document type
    deletedAt: { $exists: false }
  }
}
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
interface GetOrganizationTBMDocumentAggregationSuccessResponse {
  count: GetOrganizationTBMDocumentAggregationCountResponse;
  partnerCompanyCountList?: GetOrganizationTBMDocumentAggregationCountResponse[];
  partnerCompanyTotalCount?: number;
}

interface GetOrganizationTBMDocumentAggregationCountResponse {
  _id: string;           // Organization UUID (contractor/partner company/tongplace)
  name: string;          // Organization name
  notApprovedCount: number;      // TBM documents pending approval
  totalCount: number;            // Total TBM documents count
}
```

### Example Response - Contractor Mode
```json
{
  "count": {
    "_id": "contractor-uuid-123",
    "name": "ABC Construction Co.",
    "notApprovedCount": 5,
    "totalCount": 28
  },
  "partnerCompanyCountList": [
    {
      "_id": "partner-uuid-456",
      "name": "XYZ Safety Consulting",
      "notApprovedCount": 2,
      "totalCount": 12
    },
    {
      "_id": "partner-uuid-789",
      "name": "Equipment Rental Co.",
      "notApprovedCount": 1,
      "totalCount": 8
    }
  ],
  "partnerCompanyTotalCount": 2
}
```

### Example Response - Partner Company Mode
```json
{
  "count": {
    "_id": "partner-uuid-456",
    "name": "XYZ Safety Consulting",
    "notApprovedCount": 2,
    "totalCount": 12
  }
}
```

### Example Response - TongPlace Mode (Site-wide)
```json
{
  "count": {
    "_id": "tongplace-uuid-789",
    "name": "Construction Site Alpha",
    "notApprovedCount": 8,
    "totalCount": 65
  }
}
```

## Error Responses

### 400 Bad Request - Invalid Request
```json
{
  "message": "잘못된 요청입니다 invalid Request Query parameter"
}
```
**Cause**: Both `contractorUUID` and `partnerCompanyUUID` are provided simultaneously

### 400 Bad Request - Unsupported Aggregation
```json
{
  "message": "잘못된 요청입니다 not support tbm document aggregation."
}
```
**Cause**: Attempting to use TBM document kind filter in aggregation (not supported)

### 400 Bad Request - Organization Not Found
```json
{
  "message": "잘못된 요청입니다 not found contractor"
}
```
**Cause**: Specified contractor or partner company UUID not found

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
The endpoint uses specialized MongoDB aggregation pipelines optimized for TBM documents:

```typescript
// Contractor TBM aggregation pipeline
const contractorCountPipeline: PipelineStage[] = [
  {
    $match: {
      'contractor.uuid': contractorUUID,
      'tongPlace.uuid': tongPlaceUUID,
      partnerCompany: undefined,  // Only contractor-direct TBM docs
      kind: 'tbmdocuments',
      deletedAt: { $exists: false }
    }
  },
  {
    $sort: { createdAt: -1 }
  },
  {
    $group: {
      _id: '$contractor.uuid',
      name: { $first: '$contractor.name' },
      notApprovedCount: {
        $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] }
      },
      totalCount: { $sum: 1 }
    }
  }
];
```

### Partner Company Data Handling
For contractor mode, the endpoint retrieves both contractor-direct TBM documents and associated partner company TBM documents:

```typescript
// Partner company list aggregation
const partnerCompanyListCountPipeline: PipelineStage[] = [
  {
    $match: {
      'partnerCompany.uuid': { $in: joinedPartnerCompanyUUIDList },
      'tongPlace.uuid': tongPlaceUUID,
      kind: 'tbmdocuments',
      deletedAt: { $exists: false }
    }
  },
  {
    $group: {
      _id: '$partnerCompany.uuid',
      name: { $first: '$partnerCompany.name' },
      notApprovedCount: {
        $sum: { $cond: [{ $eq: ['$isApproved', false] }, 1, 0] }
      },
      totalCount: { $sum: 1 }
    }
  }
];
```

### Transaction Handling
- Uses `executeQueryAndOperationWithTransaction` for atomic operations
- Supports both MySQL (organization data) and MongoDB (document data) queries
- Implements proper error serialization and rollback mechanisms

### Data Consistency Validation
The endpoint validates that all expected partner companies have TBM document data and creates zero-count entries for organizations without TBM documents.

## TBM Document Structure

### Core TBM Data
- **Meeting Date**: When the tool box meeting occurred
- **Participants**: List of workers and supervisors who attended
- **Safety Topics**: Specific safety topics covered in the meeting
- **Work Area Risks**: Identified risks for the specific work area
- **Safety Reminders**: Key safety points emphasized during meeting
- **Action Items**: Follow-up safety actions assigned

### Approval Workflow
TBM documents have a simplified approval workflow:
- **Creation**: TBM document created by supervisor or safety officer
- **Review**: Optional review by site safety manager
- **Approval**: Final approval sets `isApproved = true`
- **Implementation**: Approved TBM becomes active for work area

### Integration with Daily Operations
- **Pre-Work Requirements**: TBM approval required before work can begin
- **Compliance Tracking**: Daily TBM completion tracked for regulatory compliance
- **Safety Performance**: TBM approval rates used as safety performance indicators

## Integration Points

### Related Services
- **PartnerCompanyJoinToTongPlacesService**: Manages partner company associations
- **DocumentsService**: Core TBM document aggregation logic
- **TongPlacesService**: Construction site data validation
- **TBMDocumentsService**: TBM-specific business logic

### MongoDB Collections
- **TBMDocuments**: Primary TBM document collection
- **Documents**: Parent collection for document metadata

### MySQL Tables
- **partner_company_join_to_tong_places**: Organization associations
- **contractors**: Contractor organization data
- **partner_companies**: Partner company organization data
- **tong_places**: Construction site information

## Security Considerations

### TBM Access Control
- Validates organizational hierarchy permissions before data access
- Prevents cross-organizational TBM data leakage through UUID validation
- Implements role-based filtering for TBM document access

### Safety Information Protection
- Ensures only authorized personnel can view TBM aggregations
- Validates user permissions for accessing safety-sensitive TBM data
- Implements audit logging for TBM data access

### Multi-Organization TBM Security
- Handles permission validation for cross-organizational TBM documents
- Ensures data isolation while supporting collaborative safety management
- Implements granular access control for TBM participant data

## Usage Examples

### Contractor TBM Dashboard
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/tbm-documents/organizations/tongplace-123/aggregations/approve-data?contractorUUID=contractor-456&page=1&count=10' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

### Partner Company TBM Status
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/tbm-documents/organizations/tongplace-123/aggregations/approve-data?partnerCompanyUUID=partner-789' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

### Site-Wide TBM Overview
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/tbm-documents/organizations/tongplace-123/aggregations/approve-data' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

## Construction Workflow Context

### Daily Safety Management
This endpoint serves critical daily safety management functions:

**Pre-Work Safety Requirements**:
- Tracks completion status of required daily TBM sessions
- Monitors approval status of TBM documents for work area clearance
- Identifies pending TBM approvals that could delay work start

**Multi-Trade Coordination**:
- Aggregates TBM status across all trades and organizational units
- Provides unified view of daily safety meeting completion
- Supports coordinated work area safety clearances

### Safety Compliance Monitoring
**Regulatory Compliance**:
- Ensures all work areas have completed required TBM sessions
- Tracks compliance with daily safety meeting requirements
- Supports audit trail for safety regulatory compliance

**Performance Metrics**:
- Provides TBM approval rates as key safety performance indicators
- Tracks organizational safety engagement through TBM participation
- Supports safety culture assessment based on TBM completion patterns

### Organizational Safety Oversight
**Contractor Management**:
- Enables contractors to monitor TBM status across partner companies
- Provides visibility into multi-organizational safety coordination
- Supports project-wide safety meeting compliance monitoring

**Partner Company Integration**:
- Allows partner companies to track their TBM approval status
- Facilitates coordination with contractor safety requirements
- Supports integrated daily safety management across organizations

## Related Endpoints
- `GET /v1/documents/organizations/:tongPlaceUUID/aggregations/approve-data` - General document aggregations
- `GET /v1/documents/work-plan-organizations/:tongPlaceUUID/aggregations/approve-data` - Work plan aggregations
- `GET /v1/documents/risk-assessment-meeting-record-organizations/:tongPlaceUUID/aggregations/approve-data` - Risk assessment meeting record aggregations
- `POST /v1/documents/tbm-documents` - Create TBM documents
- `GET /v1/documents/tbm-documents/:documentId` - Retrieve specific TBM documents
- `PATCH /v1/documents/all-risk-assessment-documents/:tongPlaceUUID/confirm-list/:documentId` - Document confirmation updates (also applies to TBM)

## Performance Considerations

### TBM Aggregation Optimization
- MongoDB aggregation pipelines optimized for high-volume TBM document queries
- Indexes on TBM document collections for efficient organization-based filtering
- Caching of frequently accessed TBM aggregation results

### Daily Volume Handling
- Optimized for high-frequency TBM document creation and updates
- Efficient handling of daily TBM approval workflows
- Scalable aggregation patterns for large construction projects

### Real-time TBM Updates
- Near real-time aggregation updates for TBM approval status changes
- Event-driven cache invalidation for TBM aggregation data
- Optimistic caching strategies for improved dashboard response times

### Multi-Organization Query Performance
- Optimized query patterns for cross-organizational TBM aggregations
- Efficient pagination strategies for large TBM document datasets
- Cached organization relationship data to minimize join operations