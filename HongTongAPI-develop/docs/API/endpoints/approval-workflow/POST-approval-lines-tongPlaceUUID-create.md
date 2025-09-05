# POST /v1/approval-lines/{tongPlaceUUID} - Create Approval Line

## 1. Endpoint Overview

Creates a new approval line for a construction site with associated approval items (reviewers). This API establishes approval workflow processes for various document categories including risk assessments, TBM, safety education, work plans, and meeting records. The system automatically manages pin states to ensure only one approval line per category can be pinned as the default.

**Key Features:**
- Multi-category approval line creation (Risk Assessment, TBM, Safety Education, Work Plan, Meeting Records)
- Automatic pin state management (first line is automatically pinned)
- Maximum 3 approval lines per category enforcement
- Sequential approval item configuration with role-based assignments
- Multi-tenant support for contractors and partner companies

## 2. HTTP Method & URL

```
POST /v1/approval-lines/{tongPlaceUUID}
```

**Route Handler:** `ApprovalLinesController.createApprovalLine()`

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
| PartnerCompany | OWNER, CO_OWNER | 1 (Medium) |
| TongPlace | OWNER, CO_OWNER, MANAGER | 2 (Lowest) |

**Role Verification:** Based on `tongPlaceUUID` parameter with hierarchical authorization strength.

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string | Yes | Construction site UUID (UUID v4 format) |

### Request Body
```typescript
interface CreateApprovalLineWithApprovalItemsDto {
  category: 'RISK_ASSESSMENT' | 'TBM' | 'SAFETY_EDUCATION' | 'WORK_PLAN' | 'RISK_ASSESSMENT_MEETING_RECORD';
  name: string;
  pinState?: boolean; // Optional, auto-managed
  contractorUUID?: string; // UUID v4, contractor association
  partnerCompanyUUID?: string; // UUID v4, partner company association
  approvalItems: ApprovalItemDto[]; // 2-7 items based on category
}

interface ApprovalItemDto {
  sequenceNo: number; // Approval sequence order
  approvalItemPosition: string; // Position/role description
  workersRepresentationStatus: boolean; // Worker representation flag
  userUUID: string; // Approver user UUID
}
```

### Validation Rules
- **Category-based limits:**
  - TBM, SAFETY_EDUCATION: Maximum 3 approvers
  - RISK_ASSESSMENT: Maximum 7 approvers
- **Approval items:** Minimum 2, Maximum 7
- **Company association:** Either `contractorUUID` OR `partnerCompanyUUID` required (not both)
- **Maximum lines:** 3 approval lines per category per construction site

## 5. Request/Response Examples

### Request Example
```json
POST /v1/approval-lines/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "category": "RISK_ASSESSMENT",
  "name": "현장 위험성평가 승인라인",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
  "approvalItems": [
    {
      "sequenceNo": 1,
      "approvalItemPosition": "현장소장",
      "workersRepresentationStatus": false,
      "userUUID": "789e0123-e45b-67c8-d901-234567890abc"
    },
    {
      "sequenceNo": 2,
      "approvalItemPosition": "안전관리자",
      "workersRepresentationStatus": true,
      "userUUID": "def01234-5678-90ab-cdef-0123456789ab"
    },
    {
      "sequenceNo": 3,
      "approvalItemPosition": "본사승인담당자",
      "workersRepresentationStatus": false,
      "userUUID": "456789ab-cdef-0123-4567-89abcdef0123"
    }
  ]
}
```

### Success Response (201 Created)
```json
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
      "sequenceNo": 1,
      "approvalItemPosition": "현장소장",
      "workersRepresentationStatus": false,
      "userUUID": "789e0123-e45b-67c8-d901-234567890abc",
      "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440001",
      "createdAt": "2024-01-15T09:00:00Z",
      "updatedAt": "2024-01-15T09:00:00Z"
    },
    {
      "uuid": "def01234-5678-90ab-cdef-0123456789ab",
      "sequenceNo": 2,
      "approvalItemPosition": "안전관리자",
      "workersRepresentationStatus": true,
      "userUUID": "def01234-5678-90ab-cdef-0123456789ab",
      "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440001",
      "createdAt": "2024-01-15T09:00:00Z",
      "updatedAt": "2024-01-15T09:00:00Z"
    },
    {
      "uuid": "456789ab-cdef-0123-4567-89abcdef0123",
      "sequenceNo": 3,
      "approvalItemPosition": "본사승인담당자",
      "workersRepresentationStatus": false,
      "userUUID": "456789ab-cdef-0123-4567-89abcdef0123",
      "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440001",
      "createdAt": "2024-01-15T09:00:00Z",
      "updatedAt": "2024-01-15T09:00:00Z"
    }
  ]
}
```

### Error Response Examples

**400 Bad Request - Maximum Lines Exceeded**
```json
{
  "statusCode": 400,
  "message": "Bad request. approval line can set up to 3 counts."
}
```

**400 Bad Request - Invalid Approval Items Count**
```json
{
  "statusCode": 400,
  "message": "Bad request. TBM category allows maximum 3 approval items."
}
```

## 6. Business Logic

### Approval Line Creation Process
1. **Validation Phase:**
   - Verify construction site access permissions
   - Check existing approval line count for category (max 3)
   - Validate approval items count based on category rules
   - Ensure proper company association (contractor XOR partner company)

2. **Pin State Management:**
   - First approval line in category: Automatically pinned (`pinState: true`)
   - Subsequent lines: Not pinned (`pinState: false`)
   - Only one pinned line per category allowed

3. **Sequential Creation:**
   - Create approval line entity with generated UUID
   - Create associated approval items with sequence ordering
   - Maintain referential integrity between approval line and items

4. **Transaction Integrity:**
   - All operations wrapped in database transaction
   - Rollback on any failure to ensure data consistency

### Category-Specific Rules

| Category | Max Approvers | Business Context |
|----------|---------------|------------------|
| RISK_ASSESSMENT | 7 | Comprehensive safety risk evaluation |
| TBM | 3 | Tool Box Meeting approvals |
| SAFETY_EDUCATION | 3 | Safety training validation |
| WORK_PLAN | 7 | Work planning documentation |
| RISK_ASSESSMENT_MEETING_RECORD | 7 | Meeting record approvals |

## 7. Error Handling

### HTTP Status Codes
- **201 Created** - Approval line successfully created
- **400 Bad Request** - Validation errors, limit exceeded
- **401 Unauthorized** - Invalid or expired JWT token
- **403 Forbidden** - Insufficient role permissions
- **404 Not Found** - Construction site not found
- **409 Conflict** - Conflicting approval line state
- **429 Too Many Requests** - Rate limiting exceeded
- **500 Internal Server Error** - Server-side processing error
- **503 Service Unavailable** - Temporary service disruption

### Common Error Scenarios
1. **Approval Line Limit Exceeded:** Maximum 3 lines per category
2. **Invalid Category Configuration:** Wrong approver count for category
3. **Permission Validation Failure:** User lacks required role
4. **Company Association Error:** Both contractor and partner company specified
5. **Invalid User References:** Non-existent approver UUIDs

## 8. Database Operations

### Primary Tables
1. **approval_lines** - Main approval line configuration
2. **approval_items** - Individual approver configurations
3. **tong_places** - Construction site validation
4. **contractors** - Contractor entity verification
5. **partner_companies** - Partner company entity verification

### Transaction Flow
```sql
BEGIN TRANSACTION;

-- Check existing approval line count
SELECT COUNT(*) FROM approval_lines 
WHERE tong_place_uuid = ? AND category = ? AND contractor_uuid = ?;

-- Create approval line
INSERT INTO approval_lines (uuid, category, name, pin_state, tong_place_uuid, contractor_uuid, partner_company_uuid, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW());

-- Create approval items (sequential)
INSERT INTO approval_items (uuid, sequence_no, approval_item_position, workers_representation_status, user_uuid, approval_line_uuid, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW());

COMMIT;
```

### Data Relationships
- **approval_lines** ←→ **tong_places** (Many-to-One)
- **approval_lines** ←→ **contractors** (Many-to-One, Optional)
- **approval_lines** ←→ **partner_companies** (Many-to-One, Optional)
- **approval_items** ←→ **approval_lines** (Many-to-One)
- **approval_items** ←→ **users** (Many-to-One)

## 9. Integration Points

### Internal Service Dependencies
- **ApprovalLinesService** - Core approval line management
- **ApprovalItemsService** - Approval item lifecycle management
- **TongPlacesService** - Construction site validation
- **ContractorsService** - Contractor entity operations
- **PartnerCompaniesService** - Partner company operations

### External System Integrations
- **MongoDB** - Document approval line schemas for document management
- **Redis** - Caching approval line configurations
- **WebSocket** - Real-time approval workflow notifications

### Event Triggers
- **Approval Line Created** - Triggers workflow initialization
- **Document Approval Process** - Uses created approval lines
- **Notification System** - Notifies designated approvers

## 10. Performance Considerations

### Optimization Strategies
- **Database Indexing:**
  - Composite index on (tong_place_uuid, category, contractor_uuid)
  - Index on approval_line_uuid for approval items
- **Query Optimization:**
  - Batch approval item creation using Promise.all
  - Single transaction for all related operations
- **Caching Strategy:**
  - Redis caching for frequently accessed approval lines
  - Cache invalidation on approval line modifications

### Performance Metrics
- **Target Response Time:** < 500ms for approval line creation
- **Concurrent Operations:** Handles 100+ simultaneous creations
- **Transaction Timeout:** 30 seconds for complex approval line setups

### Scalability Considerations
- **Horizontal Scaling:** Service supports multi-instance deployment
- **Database Partitioning:** By construction site UUID for large-scale operations
- **Queue Processing:** Background approval workflow initialization

## 11. Security & Compliance

### Data Protection Measures
- **Input Validation:** All request parameters validated against schemas
- **SQL Injection Prevention:** Parameterized queries exclusively
- **UUID Validation:** Strict UUID v4 format enforcement
- **Authorization Verification:** Multi-level role checking

### Audit Trail Requirements
- **Creation Logging:** Full approval line creation audit
- **User Activity Tracking:** Approval line creator identification
- **Permission Changes:** Role modification audit trail
- **Data Retention:** 7-year approval line history retention

### Compliance Standards
- **Construction Industry Standards:** Approval workflow compliance
- **Data Privacy:** GDPR-compliant user data handling
- **Business Continuity:** Approval line backup and recovery procedures
- **Security Auditing:** Regular approval process security reviews

### Rate Limiting & Throttling
- **User-based Limits:** 50 approval line creations per hour per user
- **Construction Site Limits:** 200 operations per hour per site
- **Global Rate Limiting:** 10,000 requests per minute system-wide