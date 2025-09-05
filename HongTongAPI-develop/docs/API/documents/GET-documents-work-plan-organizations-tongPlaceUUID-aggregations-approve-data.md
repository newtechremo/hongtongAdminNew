# GET /v1/documents/work-plan-documents/organizations/:tongPlaceUUID/aggregations/approve-data

## Overview
Retrieves work plan document approval aggregation data for organizational hierarchy within a TongPlace (construction site). This endpoint provides consolidated statistics specifically focused on work plan documents and their approval states across different organizational levels including contractors and partner companies.

## Endpoint Details
- **URL**: `/v1/documents/work-plan-documents/organizations/:tongPlaceUUID/aggregations/approve-data`
- **Method**: `GET`
- **Controller**: `DocumentsController.getOrganizationWorkPlanDocumentAggregationList`
- **Service Method**: `DocumentsService.findAggregatedWorkPlanDocuments`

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

### Work Plan Document Focus
This endpoint specifically targets work plan documents, providing specialized aggregation logic for:

- **Work Plan for Vehicle Operations Documents**: Construction vehicle operation safety plans
- **General Work Plan Documents**: Standard construction work planning documents
- **Safety-Integrated Work Plans**: Work plans that include embedded safety assessments

### Multi-Mode Operation
The endpoint operates in three distinct modes based on query parameters:

1. **Contractor Manager Mode** (`contractorUUID` provided):
   - Validates user has contractor permissions for specified UUID
   - Aggregates work plan document data for the contractor
   - Includes paginated partner company data under the contractor
   - Returns contractor-level work plan statistics with partner company breakdown

2. **Partner Company Manager Mode** (`partnerCompanyUUID` provided):
   - Validates user has partner company permissions for specified UUID
   - Aggregates work plan document data for the specific partner company
   - Returns partner company-level work plan statistics only

3. **TongPlace Manager Mode** (no organizational filters):
   - Aggregates all work plan document data for the entire construction site
   - Returns site-level work plan statistics

### Work Plan Document State Classification
Work plan documents are classified into four approval states:

- **Operating** (`operatingCount`): Work plans currently in active execution phase
  - Condition: `startWorkingTime <= current_time <= endWorkingTime`
- **Not Approved** (`notApprovedCount`): Work plans pending approval or review
- **Waiting** (`waitingCount`): Work plans scheduled for future execution
  - Condition: `current_time < startWorkingTime`
- **Operating End** (`operatingEndCount`): Completed work plans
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
  operatingCount: number;        // Work plans in active execution phase
  notApprovedCount: number;      // Work plans pending approval
  waitingCount: number;          // Work plans waiting to start
  operatingEndCount: number;     // Completed work plans
}
```

### Example Response - Contractor Mode
```json
{
  "count": {
    "_id": "contractor-uuid-123",
    "name": "ABC Construction Co.",
    "operatingCount": 8,
    "notApprovedCount": 3,
    "waitingCount": 2,
    "operatingEndCount": 25
  },
  "partnerCompanyCountList": [
    {
      "_id": "partner-uuid-456",
      "name": "XYZ Equipment Co.",
      "operatingCount": 3,
      "notApprovedCount": 1,
      "waitingCount": 0,
      "operatingEndCount": 7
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
    "name": "XYZ Equipment Co.",
    "operatingCount": 3,
    "notApprovedCount": 1,
    "waitingCount": 0,
    "operatingEndCount": 7
  }
}
```

### Example Response - TongPlace Mode (Site-wide)
```json
{
  "count": {
    "_id": "tongplace-uuid-789",
    "name": "Construction Site Alpha",
    "operatingCount": 15,
    "notApprovedCount": 6,
    "waitingCount": 4,
    "operatingEndCount": 45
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
The endpoint uses specialized MongoDB aggregation pipelines optimized for work plan documents:

```typescript
// Example aggregation for work plan documents
const workPlanAggregationPipeline = [
  {
    $match: {
      'tongPlace.uuid': tongPlaceUUID,
      kind: { $in: ['workplanforvehicleoperationsdocuments', 'workplandocuments'] },
      deletedAt: { $exists: false }
    }
  },
  {
    $group: {
      _id: organizationField,
      operatingCount: {
        $sum: {
          $cond: [operatingCondition, 1, 0]
        }
      },
      notApprovedCount: {
        $sum: {
          $cond: [notApprovedCondition, 1, 0]
        }
      },
      waitingCount: {
        $sum: {
          $cond: [waitingCondition, 1, 0]
        }
      },
      operatingEndCount: {
        $sum: {
          $cond: [operatingEndCondition, 1, 0]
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
- Utilizes MongoDB indexes on work plan document collections
- Implements pagination for partner company lists in contractor mode
- Caches frequently accessed work plan metadata

## Work Plan Document Types

### Vehicle Operation Work Plans
- **Document Type**: `workplanforvehicleoperationsdocuments`
- **Purpose**: Safety planning for construction vehicle operations
- **Key Features**: 
  - Operating path and method specifications
  - Workplace safety check lists
  - Vehicle operation risk assessments

### General Work Plans  
- **Document Type**: `workplandocuments`
- **Purpose**: General construction work planning and coordination
- **Key Features**:
  - Work sequence planning
  - Resource allocation plans
  - Safety procedure integration

### Safety Integration
All work plan documents include integrated safety components:
- Risk assessment references
- Safety procedure compliance requirements
- Emergency response protocols
- Safety equipment specifications

## Integration Points

### Related Services
- **PartnerCompanyJoinToTongPlacesService**: Manages partner company associations
- **DocumentsService**: Core work plan document aggregation logic
- **TongPlacesService**: Construction site data validation
- **WorkPlanDocumentsService**: Work plan-specific business logic

### MongoDB Collections
- **WorkPlanForVehicleOperationsDocuments**: Vehicle operation work plans
- **WorkPlanDocuments**: General work plan documents
- **Documents**: Parent collection for document metadata

### MySQL Tables
- **partner_company_join_to_tong_places**: Organization associations
- **contractors**: Contractor organization data
- **partner_companies**: Partner company organization data
- **tong_places**: Construction site information

## Security Considerations

### Permission Hierarchy
- Validates organizational hierarchy permissions before data access
- Prevents cross-organizational data leakage through UUID validation
- Implements role-based filtering at the service layer

### Work Plan Access Control
- Ensures only authorized personnel can view work plan aggregations
- Validates user permissions for specific work plan document types
- Implements audit logging for work plan data access

### Data Isolation
- Contractor managers limited to their associated partner companies
- Partner company managers restricted to their own work plan data
- Site managers have comprehensive access within their TongPlace

## Usage Examples

### Contractor Work Plan Dashboard
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/work-plan-documents/organizations/tongplace-123/aggregations/approve-data?contractorUUID=contractor-456&page=1&count=10' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

### Partner Company Work Plan Status
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/work-plan-documents/organizations/tongplace-123/aggregations/approve-data?partnerCompanyUUID=partner-789' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

### Site-Wide Work Plan Overview
```bash
curl -X GET \
  'https://api.hyeonjang-tong.com/v1/documents/work-plan-documents/organizations/tongplace-123/aggregations/approve-data' \
  -H 'Authorization: Bearer <jwt-token>' \
  -H 'Content-Type: application/json'
```

## Construction Workflow Context

### Work Plan Management
This endpoint serves critical construction project management functions:

**Planning Phase Integration**:
- Tracks work plan approval status across all project phases
- Monitors readiness of construction activities through plan approvals
- Identifies bottlenecks in work plan approval workflows

**Resource Coordination**:
- Aggregates work plan status for resource allocation decisions
- Provides visibility into upcoming work plan requirements
- Supports equipment and personnel scheduling based on approved work plans

### Safety Compliance
**Regulatory Compliance**:
- Ensures all construction work has approved safety plans
- Tracks compliance with work plan approval requirements
- Supports audit trail for safety regulatory compliance

**Risk Management Integration**:
- Monitors work plan approval status for risk assessment alignment
- Tracks safety procedure integration within work plans
- Provides oversight of safety-critical work plan approvals

### Multi-Organizational Workflow
**Contractor Oversight**:
- Enables contractors to monitor work plan status across partner companies
- Provides unified view of multi-organizational work plan coordination
- Supports project-wide work plan synchronization

**Partner Company Integration**:
- Allows partner companies to track their work plan approval status
- Facilitates coordination with contractor work plan requirements
- Supports integrated project scheduling across organizations

## Related Endpoints
- `GET /v1/documents/organizations/:tongPlaceUUID/aggregations/approve-data` - General document aggregations
- `GET /v1/documents/tbm-organizations/:tongPlaceUUID/aggregations/approve-data` - TBM-specific aggregations
- `GET /v1/documents/risk-assessment-meeting-record-organizations/:tongPlaceUUID/aggregations/approve-data` - Risk assessment meeting record aggregations
- `POST /v1/documents/work-plan-documents` - Create work plan documents
- `GET /v1/documents/work-plan-documents/:documentId` - Retrieve specific work plan documents

## Performance Considerations

### Aggregation Optimization
- MongoDB aggregation pipelines optimized for work plan document queries
- Indexes on work plan document collections for efficient filtering
- Caching of frequently accessed work plan aggregation results

### Pagination Strategy
- Efficient pagination for partner company work plan lists
- Cursor-based pagination for large work plan document sets
- Optimized query patterns to minimize database load

### Real-time Updates
- Near real-time aggregation updates for work plan status changes
- Event-driven cache invalidation for work plan aggregation data
- Optimistic caching strategies for improved response times