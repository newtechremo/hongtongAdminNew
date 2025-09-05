# PATCH /v1/approval-lines/update-pin-state - Update Approval Line Pin State

## 1. Endpoint Overview

Updates the pin state of an approval line to control which approval line is designated as the default for a specific category within a construction site. Pin state management ensures only one approval line per category can be marked as pinned (default), enabling streamlined workflow selection for document approval processes. This API provides crucial workflow state management for approval line prioritization and default selection.

**Key Features:**
- Pin state toggle functionality for approval line prioritization
- Automatic unpinning of previously pinned approval lines within the same category
- Multi-tenant authorization with role-based access control
- Immediate workflow impact for document approval processes
- Transaction-safe pin state management to prevent conflicts

## 2. HTTP Method & URL

```
PATCH /v1/approval-lines/update-pin-state
```

**Route Handler:** `ApprovalLinesController.updatePinStateApprovalLine()`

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

**Role Verification:** Based on `tongPlaceUUID` in request body with hierarchical authorization strength.

## 4. Request Parameters

### Request Body
```typescript
interface UpdatePinStateApprovalLineDto {
  approvalLineUUID: string;    // UUID of the approval line to update
  tongPlaceUUID: string;       // Construction site UUID for authorization
  pinState: boolean;           // New pin state (true = pinned, false = unpinned)
}
```

### Validation Rules
- **approvalLineUUID:** Must be valid UUID v4 format, existing approval line
- **tongPlaceUUID:** Must be valid UUID v4 format, existing construction site
- **pinState:** Boolean value (true for pinned, false for unpinned)
- **Authorization:** User must have appropriate role for the construction site
- **Uniqueness:** Only one approval line per category can be pinned

## 5. Request/Response Examples

### Request Example - Pin Approval Line
```json
PATCH /v1/approval-lines/update-pin-state
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440001",
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "pinState": true
}
```

### Request Example - Unpin Approval Line
```json
PATCH /v1/approval-lines/update-pin-state
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "approvalLineUUID": "550e8400-e29b-41d4-a716-446655440002",
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "pinState": false
}
```

### Success Response (201 Created)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440001",
  "createdAt": "2024-01-15T09:00:00Z",
  "updatedAt": "2024-01-15T16:30:00Z",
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
    }
  ]
}
```

### Error Response Examples

**400 Bad Request - Invalid UUID Format**
```json
{
  "statusCode": 400,
  "message": "Bad request. approvalLineUUID must be a valid UUID v4 format."
}
```

**403 Forbidden - Insufficient Permissions**
```json
{
  "statusCode": 403,
  "message": "Forbidden. User lacks required role for this construction site."
}
```

**404 Not Found - Approval Line Not Found**
```json
{
  "statusCode": 404,
  "message": "Not found. Approval line with specified UUID does not exist."
}
```

**409 Conflict - Pin State Conflict**
```json
{
  "statusCode": 409,
  "message": "Conflict. Another approval line in this category is already pinned."
}
```

## 6. Business Logic

### Pin State Update Process
1. **Authorization Verification:**
   - Verify user has appropriate role for the construction site specified in `tongPlaceUUID`
   - Check hierarchical authorization based on user's entity association
   - Validate approval line exists and belongs to the specified construction site

2. **Pin State Logic:**
   - **Setting Pin State to True (Pinning):**
     - Automatically unpin any existing pinned approval line in the same category
     - Set the target approval line's pin state to true
     - Ensure only one pinned approval line per category exists
   
   - **Setting Pin State to False (Unpinning):**
     - Simply set the target approval line's pin state to false
     - No automatic selection of new pinned approval line

3. **Transaction Management:**
   - All pin state changes wrapped in database transaction
   - Rollback on any failure to ensure data consistency
   - Prevent concurrent pin state modifications through proper locking

4. **Response Generation:**
   - Return complete updated approval line information
   - Include all approval items with current configuration
   - Reflect updated timestamps and pin state

### Pin State Rules & Constraints

| Scenario | Action | Result |
|----------|--------|--------|
| Pin when no other line is pinned | Set pinState = true | Target line becomes pinned |
| Pin when another line is pinned | Unpin other, pin target | Only target line is pinned |
| Unpin currently pinned line | Set pinState = false | No pinned line in category |
| Pin already pinned line | No change | Line remains pinned |
| Unpin already unpinned line | No change | Line remains unpinned |

### Category-Based Pin Management
- **Pin State Scope:** Pin state is unique per category within a construction site
- **Cross-Category Independence:** Pin states in different categories are independent
- **Multi-Tenant Isolation:** Pin state management isolated by contractor/partner company

## 7. Error Handling

### HTTP Status Codes
- **201 Created** - Pin state updated successfully
- **400 Bad Request** - Invalid request parameters or UUID format
- **401 Unauthorized** - Invalid or expired JWT token
- **403 Forbidden** - Insufficient role permissions for construction site
- **404 Not Found** - Approval line or construction site not found
- **409 Conflict** - Pin state conflict or concurrent modification
- **429 Too Many Requests** - Rate limiting exceeded
- **500 Internal Server Error** - Server-side processing error
- **503 Service Unavailable** - Temporary service disruption

### Validation Error Scenarios
1. **Invalid UUID Format:** Malformed approval line or construction site UUID
2. **Non-existent Approval Line:** Approval line UUID not found in database
3. **Authorization Failure:** User lacks required role for construction site access
4. **Cross-Site Access:** Approval line doesn't belong to specified construction site
5. **Concurrent Modification:** Another user modified pin state simultaneously

## 8. Database Operations

### Pin State Update Transaction
```sql
BEGIN TRANSACTION;

-- Get current approval line and category information
SELECT uuid, category, pin_state, tong_place_uuid, contractor_uuid, partner_company_uuid 
FROM approval_lines 
WHERE uuid = ? FOR UPDATE;

-- If pinning (pin_state = true), unpin other lines in same category
UPDATE approval_lines 
SET pin_state = false, updated_at = NOW() 
WHERE tong_place_uuid = ? 
  AND category = ? 
  AND (contractor_uuid = ? OR partner_company_uuid = ?)
  AND uuid != ?
  AND pin_state = true;

-- Update target approval line pin state
UPDATE approval_lines 
SET pin_state = ?, updated_at = NOW() 
WHERE uuid = ?;

-- Retrieve updated approval line with items
SELECT al.*, ai.* 
FROM approval_lines al 
LEFT JOIN approval_items ai ON al.uuid = ai.approval_line_uuid 
WHERE al.uuid = ? 
ORDER BY ai.sequence_no ASC;

COMMIT;
```

### Database Constraints
- **Unique Pin Constraint:** Enforced at application level, not database constraint
- **Foreign Key Integrity:** approval_line_uuid references maintained
- **Concurrent Access:** FOR UPDATE locking prevents race conditions
- **Audit Trail:** updated_at timestamp reflects pin state changes

## 9. Integration Points

### Internal Service Dependencies
- **ApprovalLinesService** - Core pin state update logic and validation
- **TongPlacesService** - Construction site validation and access verification
- **RoleGuard** - Multi-level authorization enforcement
- **DatabaseTransactionManager** - Transaction coordination and rollback management

### External System Integrations
- **Redis** - Cache invalidation for updated approval line configurations
- **WebSocket** - Real-time pin state change notifications to connected clients
- **Audit Service** - Pin state change logging for compliance and tracking

### Downstream Impact
- **Document Approval Workflow** - Pin state changes affect default approval line selection
- **UI/Frontend Applications** - Pin state updates trigger interface refreshes
- **Notification Service** - Pin state changes may trigger approver notifications
- **Reporting System** - Pinned approval line identification for workflow analytics

## 10. Performance Considerations

### Optimization Strategies
- **Database Indexing:**
  - Composite index on (tong_place_uuid, category, contractor_uuid, partner_company_uuid, pin_state)
  - Index on uuid for primary key lookups
  - Index on updated_at for chronological queries
- **Query Optimization:**
  - FOR UPDATE locking only on necessary rows
  - Batch update for unpinning multiple lines
  - Efficient JOIN for approval line with items retrieval
- **Caching Strategy:**
  - Redis cache invalidation for affected approval line
  - Cache key pattern: `approval_line:{uuid}` and `approval_lines:{tongPlaceUUID}:{category}`
  - Immediate cache update on successful pin state change

### Performance Metrics
- **Target Response Time:** < 300ms for pin state update
- **Database Transaction Time:** < 100ms for pin state change transaction
- **Concurrent Operations:** Handles 50+ simultaneous pin state updates
- **Lock Contention:** Minimal due to category-scoped locking

### Scalability Considerations
- **Transaction Isolation:** READ_COMMITTED level prevents phantom reads
- **Lock Granularity:** Row-level locking minimizes contention
- **Connection Pool Management:** Efficient connection utilization for transactions

## 11. Security & Compliance

### Access Control Security
- **Role-based Authorization:** Multi-level permission verification before pin state changes
- **Entity Scope Validation:** Pin state changes limited to user's authorized entities
- **Construction Site Access Control:** Strict validation of construction site access rights
- **Pin State Integrity:** Prevention of unauthorized pin state manipulation

### Audit Trail & Compliance
- **Pin State Change Logging:** Complete audit trail of pin state modifications
- **User Activity Tracking:** Pin state change requests logged with user context
- **Timestamp Accuracy:** Precise recording of pin state change times
- **Business Process Compliance:** Pin state changes align with approval workflow requirements

### Data Integrity Protection
- **Transaction Atomicity:** All pin state changes occur within single transaction
- **Consistency Enforcement:** Only one pinned approval line per category maintained
- **Isolation Guarantees:** Concurrent pin state changes properly serialized
- **Durability Assurance:** Pin state changes permanently persisted before response

### Rate Limiting & Abuse Prevention
- **User-based Limits:** 20 pin state updates per minute per user
- **Construction Site Limits:** 100 pin state changes per hour per construction site
- **Global Rate Limiting:** 1,000 pin state updates per minute system-wide
- **Abuse Detection:** Monitoring for unusual pin state change patterns