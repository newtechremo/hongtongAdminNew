# GET /v1/approval-lines/{tongPlaceUUID} - Retrieve Approval Lines

## 1. Endpoint Overview

Retrieves approval lines configured for a specific construction site, filtered by contractor or partner company association. This API provides comprehensive approval workflow information including approval line details, associated approval items (reviewers), and their current configuration status. The endpoint supports filtering by category, company type, and provides complete approval line hierarchies for document approval processes.

**Key Features:**
- Construction site approval line retrieval with complete approval item details
- Multi-tenant filtering by contractor or partner company
- Category-based filtering (Risk Assessment, TBM, Safety Education, Work Plan, Meeting Records)
- Pin state visibility for default approval line identification
- Complete approval workflow chain visualization

## 2. HTTP Method & URL

```
GET /v1/approval-lines/{tongPlaceUUID}?contractorUUID={uuid}&category={category}
GET /v1/approval-lines/{tongPlaceUUID}?partnerCompanyUUID={uuid}&category={category}
```

**Route Handler:** `ApprovalLinesController.findTongPlaceApprovalLine()`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation
- `EmergencySirenGuard` - Emergency status check
- `RoleGuard` - Role-based authorization

### Required Authorization
**Multi-level Role Requirements:**

| Entity Type | Required Roles | Hierarchy Strength |
|-------------|---------------|-------------------|
| Contractor | OWNER, CO_OWNER, MANAGER | 0 (Highest) |
| PartnerCompany | OWNER, CO_OWNER, MANAGER | 1 (Medium) |
| TongPlace | OWNER, CO_OWNER, MANAGER | 2 (Lowest) |

**Role Verification:** Based on `tongPlaceUUID` parameter with hierarchical authorization strength.

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string | Yes | Construction site UUID (UUID v4 format) |

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string | Conditional* | Contractor UUID for filtering approval lines |
| `partnerCompanyUUID` | string | Conditional* | Partner company UUID for filtering approval lines |
| `category` | string | No | Approval line category filter |

**Note:** *Either `contractorUUID` OR `partnerCompanyUUID` is required (not both).

### Category Values
```typescript
type ApprovalLineCategory = 
  | 'RISK_ASSESSMENT'        // 위험성평가
  | 'TBM'                    // Tool Box Meeting
  | 'SAFETY_EDUCATION'       // 안전교육
  | 'WORK_PLAN'              // 작업계획서
  | 'RISK_ASSESSMENT_MEETING_RECORD'; // 위험성평가 회의록
```

### Validation Rules
- **Company Parameter:** Exactly one of `contractorUUID` or `partnerCompanyUUID` required
- **UUID Format:** All UUID parameters must be valid UUID v4 format
- **Category Filter:** Optional, must match valid category enum values

## 5. Request/Response Examples

### Request Examples

**Retrieve Contractor Approval Lines**
```http
GET /v1/approval-lines/550e8400-e29b-41d4-a716-446655440000?contractorUUID=123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer <jwt_token>
```

**Retrieve Partner Company Approval Lines with Category Filter**
```http
GET /v1/approval-lines/550e8400-e29b-41d4-a716-446655440000?partnerCompanyUUID=987fcdeb-51a2-43d7-b890-123456789abc&category=RISK_ASSESSMENT
Authorization: Bearer <jwt_token>
```

### Success Response (200 OK)
```json
[
  {
    "uuid": "550e8400-e29b-41d4-a716-446655440001",
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-15T09:00:00Z",
    "category": "RISK_ASSESSMENT",
    "name": "현장 위험성평가 승인라인",
    "pinState": true,
    "tongPlace": "550e8400-e29b-41d4-a716-446655440000",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "partnerCompanyUUID": null,
    "approvalItemList": [
      {
        "uuid": "789e0123-e45b-67c8-d901-234567890abc",
        "createdAt": "2024-01-15T09:00:00Z",
        "updatedAt": "2024-01-15T09:00:00Z",
        "sequenceNo": 1,
        "approvalItemPosition": "현장소장",
        "workersRepresentationStatus": false,
        "userUUID": "789e0123-e45b-67c8-d901-234567890abc",
        "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440001"
      },
      {
        "uuid": "def01234-5678-90ab-cdef-0123456789ab",
        "createdAt": "2024-01-15T09:00:00Z",
        "updatedAt": "2024-01-15T09:00:00Z",
        "sequenceNo": 2,
        "approvalItemPosition": "안전관리자",
        "workersRepresentationStatus": true,
        "userUUID": "def01234-5678-90ab-cdef-0123456789ab",
        "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440001"
      },
      {
        "uuid": "456789ab-cdef-0123-4567-89abcdef0123",
        "createdAt": "2024-01-15T09:00:00Z",
        "updatedAt": "2024-01-15T09:00:00Z",
        "sequenceNo": 3,
        "approvalItemPosition": "본사승인담당자",
        "workersRepresentationStatus": false,
        "userUUID": "456789ab-cdef-0123-4567-89abcdef0123",
        "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440001"
      }
    ]
  },
  {
    "uuid": "550e8400-e29b-41d4-a716-446655440002",
    "createdAt": "2024-01-16T10:30:00Z",
    "updatedAt": "2024-01-16T10:30:00Z",
    "category": "TBM",
    "name": "TBM 승인라인",
    "pinState": false,
    "tongPlace": "550e8400-e29b-41d4-a716-446655440000",
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "partnerCompanyUUID": null,
    "approvalItemList": [
      {
        "uuid": "abc12345-6789-0def-1234-56789abcdef0",
        "createdAt": "2024-01-16T10:30:00Z",
        "updatedAt": "2024-01-16T10:30:00Z",
        "sequenceNo": 1,
        "approvalItemPosition": "조장",
        "workersRepresentationStatus": true,
        "userUUID": "abc12345-6789-0def-1234-56789abcdef0",
        "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440002"
      },
      {
        "uuid": "fed09876-5432-1098-7654-321098765432",
        "createdAt": "2024-01-16T10:30:00Z",
        "updatedAt": "2024-01-16T10:30:00Z",
        "sequenceNo": 2,
        "approvalItemPosition": "현장소장",
        "workersRepresentationStatus": false,
        "userUUID": "fed09876-5432-1098-7654-321098765432",
        "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440002"
      }
    ]
  }
]
```

### Empty Response (200 OK)
```json
[]
```

### Error Response Examples

**400 Bad Request - Missing Company Parameter**
```json
{
  "statusCode": 400,
  "message": "Bad request. contractorUUID or partnerCompanyUUID is required."
}
```

**400 Bad Request - Invalid UUID Format**
```json
{
  "statusCode": 400,
  "message": "Bad request. tongPlaceUUID must be a valid UUID v4 format."
}
```

**403 Forbidden - Insufficient Permissions**
```json
{
  "statusCode": 403,
  "message": "Forbidden. User lacks required role for this construction site."
}
```

## 6. Business Logic

### Approval Line Retrieval Process
1. **Permission Validation:**
   - Verify user has appropriate role for the construction site
   - Check hierarchical authorization based on entity type
   - Validate access to specific contractor or partner company

2. **Query Parameter Validation:**
   - Ensure exactly one company UUID is provided
   - Validate UUID format for all parameters
   - Check category enum value if provided

3. **Data Retrieval:**
   - Query approval lines by construction site and company association
   - Apply category filter if specified
   - Include complete approval item details with proper ordering
   - Sort by creation date and sequence numbers

4. **Response Formatting:**
   - Return approval lines with nested approval item lists
   - Include all metadata (timestamps, UUIDs, states)
   - Maintain approval sequence ordering within each line

### Filtering Logic

| Filter Type | Behavior | Use Case |
|-------------|----------|----------|
| Contractor Only | Returns all contractor-associated approval lines | Contractor dashboard view |
| Partner Company Only | Returns all partner company approval lines | Partner company management |
| Category Filter | Narrows results to specific approval category | Category-specific workflows |
| Combined Filters | Company + Category intersection | Targeted approval line lookup |

## 7. Error Handling

### HTTP Status Codes
- **200 OK** - Approval lines retrieved successfully (may be empty array)
- **400 Bad Request** - Invalid request parameters or missing required fields
- **401 Unauthorized** - Invalid or expired JWT token
- **403 Forbidden** - Insufficient role permissions for construction site access
- **404 Not Found** - Construction site, contractor, or partner company not found
- **410 Gone** - Resource permanently deleted or deactivated
- **429 Too Many Requests** - Rate limiting exceeded
- **500 Internal Server Error** - Server-side processing error
- **503 Service Unavailable** - Temporary service disruption

### Validation Error Scenarios
1. **Missing Company Parameter:** Neither contractor nor partner company UUID provided
2. **Multiple Company Parameters:** Both contractor and partner company UUIDs provided
3. **Invalid UUID Format:** Malformed UUID in any parameter
4. **Invalid Category:** Category value not in allowed enum
5. **Access Permission Denied:** User lacks required role for resource access

## 8. Database Operations

### Primary Query Structure
```sql
SELECT 
  al.uuid, al.created_at, al.updated_at, al.category, al.name, al.pin_state,
  al.tong_place_uuid AS tongPlace, al.contractor_uuid AS contractorUUID, 
  al.partner_company_uuid AS partnerCompanyUUID,
  ai.uuid AS item_uuid, ai.created_at AS item_created_at, ai.updated_at AS item_updated_at,
  ai.sequence_no, ai.approval_item_position, ai.workers_representation_status,
  ai.user_uuid AS item_user_uuid, ai.approval_line_uuid
FROM approval_lines al
LEFT JOIN approval_items ai ON al.uuid = ai.approval_line_uuid
WHERE al.tong_place_uuid = ?
  AND (al.contractor_uuid = ? OR al.partner_company_uuid = ?)
  AND (? IS NULL OR al.category = ?)
ORDER BY al.created_at ASC, ai.sequence_no ASC;
```

### Indexed Columns
- **Primary Index:** (tong_place_uuid, contractor_uuid, partner_company_uuid)
- **Category Index:** (tong_place_uuid, category)
- **Foreign Key Index:** approval_line_uuid in approval_items table
- **Composite Index:** (tong_place_uuid, category, contractor_uuid, partner_company_uuid)

### Database Relationships
- **approval_lines** ←→ **tong_places** (Many-to-One, Required)
- **approval_lines** ←→ **contractors** (Many-to-One, Optional)
- **approval_lines** ←→ **partner_companies** (Many-to-One, Optional)
- **approval_items** ←→ **approval_lines** (Many-to-One, Required)
- **approval_items** ←→ **users** (Many-to-One, Required)

## 9. Integration Points

### Internal Service Dependencies
- **ApprovalLinesService** - Core approval line data retrieval
- **TongPlacesService** - Construction site validation and access verification
- **ContractorsService** - Contractor entity validation
- **PartnerCompaniesService** - Partner company entity validation
- **RoleGuard** - Multi-level authorization enforcement

### External System Integrations
- **MongoDB** - Document approval line schemas for approval process tracking
- **Redis** - Caching frequently accessed approval line configurations
- **WebSocket** - Real-time approval line status updates

### Downstream Dependencies
- **Document Approval System** - Uses retrieved approval lines for workflow processing
- **Notification Service** - Approval line data for notification routing
- **Audit System** - Approval line access logging and compliance tracking

## 10. Performance Considerations

### Optimization Strategies
- **Database Indexing:**
  - Composite index on (tong_place_uuid, contractor_uuid, category)
  - Covering index for approval items to avoid additional lookups
- **Query Optimization:**
  - Single JOIN query to retrieve approval lines with items
  - Efficient WHERE clause filtering with proper index utilization
- **Caching Strategy:**
  - Redis caching for frequently accessed approval line configurations
  - Cache key: `approval_lines:{tongPlaceUUID}:{companyUUID}:{category?}`
  - TTL: 1 hour with cache invalidation on updates

### Performance Metrics
- **Target Response Time:** < 200ms for typical approval line retrieval
- **Concurrent Users:** Supports 500+ simultaneous queries
- **Cache Hit Rate:** 85%+ for frequently accessed approval lines
- **Database Connection Pool:** Optimized for read-heavy operations

### Scalability Considerations
- **Read Replicas:** Database read operations can be distributed across replicas
- **Horizontal Partitioning:** Data partitioned by construction site UUID
- **CDN Caching:** Static approval line metadata cached at edge locations

## 11. Security & Compliance

### Data Access Security
- **Role-based Access Control:** Multi-level authorization verification
- **Data Isolation:** Tenant-specific data access enforcement
- **Parameter Validation:** Strict input validation and sanitization
- **SQL Injection Prevention:** Parameterized queries exclusively

### Audit Trail & Logging
- **Access Logging:** All approval line retrieval requests logged with user context
- **Performance Monitoring:** Query execution time and resource utilization tracking
- **Security Events:** Failed authorization attempts and suspicious access patterns
- **Data Export:** Compliance-ready audit trail export capabilities

### Privacy & Compliance
- **Data Minimization:** Only necessary approval line data returned
- **User Consent:** Approval line access aligned with user consent preferences
- **Right to Access:** GDPR-compliant user data access via this endpoint
- **Data Retention:** Approval line data retention policies enforced

### Rate Limiting & Protection
- **User-based Limits:** 100 approval line queries per minute per user
- **Construction Site Limits:** 500 queries per minute per construction site
- **Global Rate Limiting:** 5,000 requests per minute system-wide
- **DDoS Protection:** Request throttling and anomaly detection