# GET /v1/documents/organizations/:tongPlaceUUID/aggregations/approve-data

## Overview
Retrieves document approval aggregation data for organizational hierarchy within a TongPlace (construction site). This endpoint provides consolidated statistics on document approval states across different organizational levels including contractors and partner companies.

## Endpoint Details
- **URL**: `/v1/documents/organizations/:tongPlaceUUID/aggregations/approve-data`
- **Method**: `GET`
- **Controller**: `DocumentsController.getOrganizationDocumentAggregationList`
- **Service Method**: `DocumentsService.findAggregatedDocuments`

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

### Multi-Mode Operation
The endpoint operates in three distinct modes based on query parameters:

1. **Contractor Manager Mode** (`contractorUUID` provided):
   - Validates user has contractor permissions for specified UUID
   - Aggregates document data for the contractor
   - Includes paginated partner company data under the contractor
   - Returns contractor-level statistics with partner company breakdown

2. **Partner Company Manager Mode** (`partnerCompanyUUID` provided):
   - Validates user has partner company permissions for specified UUID
   - Aggregates document data for the specific partner company
   - Returns partner company-level statistics only

3. **TongPlace Manager Mode** (no organizational filters):
   - Aggregates all document data for the entire construction site
   - Returns site-level statistics

### Document State Classification
Documents are classified into four approval states:

- **Operating** (`operatingCount`): Documents currently in active work phase
  - Condition: `startWorkingTime <= current_time <= endWorkingTime`
- **Not Approved** (`notApprovedCount`): Documents pending approval
- **Waiting** (`waitingCount`): Documents scheduled for future work
  - Condition: `current_time < startWorkingTime`
- **Operating End** (`operatingEndCount`): Completed documents
  - Condition: `current_time > endWorkingTime`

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
  operatingCount: number;        // Documents in active work phase
  notApprovedCount: number;      // Documents pending approval
  waitingCount: number;          // Documents waiting to start
  operatingEndCount: number;     // Completed documents
}
```

### Example Response - Contractor Mode
```json
{
  "count": {
    "_id": "contractor-uuid-123",
    "name": "ABC Construction Co.",
    "operatingCount": 15,
    "notApprovedCount": 8,
    "waitingCount": 3,
    "operatingEndCount": 42
  },
  "partnerCompanyCountList": [
    {
      "_id": "partner-uuid-456",
      "name": "XYZ Partner Co.",
      "operatingCount": 5,
      "notApprovedCount": 2,
      "waitingCount": 1,
      "operatingEndCount": 12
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
    "name": "XYZ Partner Co.",
    "operatingCount": 5,
    "notApprovedCount": 2,
    "waitingCount": 1,
    "operatingEndCount": 12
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

### Transaction Handling
- Uses `executeQueryAndOperationWithTransaction` for atomic operations
- Supports both MySQL (contractor/partner company data) and MongoDB (document data) queries
- Implements proper error serialization and rollback mechanisms

### Performance Considerations
- Utilizes MongoDB aggregation pipelines for efficient document counting
- Implements pagination for partner company lists in contractor mode
- Caches frequently accessed organization data to reduce query load

## Integration Points

### Related Services
- **PartnerCompanyJoinToTongPlacesService**: Manages partner company associations
- **DocumentsService**: Core document aggregation and filtering logic
- **TongPlacesService**: Construction site data validation

### MongoDB Collections
- **Documents**: Primary document collection with approval metadata
- **RiskAssessmentDocuments**: Risk assessment specific documents
- **TBMDocuments**: Tool Box Meeting documents
- **WorkPlanDocuments**: Work plan documents

## Security Considerations

### Permission Hierarchy
- Validates organizational hierarchy permissions before data access
- Prevents cross-organizational data leakage through UUID validation
- Implements role-based filtering at the service layer

### Data Isolation
- Contractor managers can only access their associated partner companies
- Partner company managers restricted to their own organization data
- Site managers have comprehensive access within their TongPlace

## Usage Examples

### Contractor Dashboard Request
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/organizations/tongplace-123/aggregations/approve-data?contractorUUID=contractor-456&page=1&count=10' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

### Partner Company Status Check
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/organizations/tongplace-123/aggregations/approve-data?partnerCompanyUUID=partner-789' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

### Site-Wide Overview
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/organizations/tongplace-123/aggregations/approve-data' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

## Construction Workflow Context

This endpoint serves critical construction safety compliance functions:

### Approval Workflow Orchestration
- Tracks document approval progression through organizational hierarchy
- Monitors compliance deadlines and approval bottlenecks
- Provides real-time visibility into document workflow states

### Safety Compliance Monitoring
- Aggregates safety document approval status across all organizational levels
- Identifies pending approvals that could impact construction timelines
- Supports regulatory audit trail requirements

### Multi-Organizational Coordination
- Facilitates coordination between contractors and multiple partner companies
- Provides unified view of document approval status across project stakeholders
- Enables proactive management of approval workflow delays

## Related Endpoints
- `GET /v1/documents/tbm-organizations/:tongPlaceUUID/aggregations/approve-data` - TBM-specific aggregations
- `GET /v1/documents/work-plan-organizations/:tongPlaceUUID/aggregations/approve-data` - Work plan aggregations
- `GET /v1/documents/risk-assessment-meeting-record-organizations/:tongPlaceUUID/aggregations/approve-data` - Risk assessment meeting record aggregations
- `PATCH /v1/documents/all-risk-assessment-documents/:tongPlaceUUID/confirm-list/:documentId` - Document confirmation updates