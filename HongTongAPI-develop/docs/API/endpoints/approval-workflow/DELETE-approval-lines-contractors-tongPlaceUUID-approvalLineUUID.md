# DELETE /v1/approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID} - Delete Contractor Approval Line

## 1. Endpoint Overview

Deletes a contractor-specific approval line along with all associated approval items from a construction site. This endpoint provides secure removal of approval workflows with proper authorization checks and transactional integrity. The deletion process prevents removal of pinned approval lines to maintain workflow consistency and ensures complete cleanup of related approval items.

**Key Features:**
- Contractor-specific approval line deletion with role-based authorization
- Pinned approval line protection to prevent workflow disruption
- Cascading deletion of all associated approval items
- Transaction-safe removal with rollback capability
- Multi-level authorization validation for secure operations

## 2. HTTP Method & URL

```
DELETE /v1/approval-lines/contractors/{tongPlaceUUID}/{approvalLineUUID}
```

**Route Handler:** `ApprovalLinesController.deleteApprovalLineByContractor()`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation
- `EmergencySirenGuard` - Emergency status check
- `RoleGuard` - Role-based authorization

### Required Authorization
**Contractor-Specific Role Requirements:**

| Entity Type | Required Roles | Hierarchy Strength |
|-------------|---------------|-------------------|
| Contractor | OWNER, CO_OWNER, MANAGER | 0 (Highest) |
| TongPlace | OWNER, CO_OWNER, MANAGER | 1 (Lower) |

**Note:** Partner company users cannot access this contractor-specific endpoint.

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string | Yes | Construction site UUID (UUID v4 format) |
| `approvalLineUUID` | string | Yes | Approval line UUID to delete (UUID v4 format) |

### Validation Rules
- **tongPlaceUUID:** Must be valid UUID v4 format, existing construction site
- **approvalLineUUID:** Must be valid UUID v4 format, existing approval line
- **Authorization:** User must have contractor or construction site management role
- **Pin State:** Approval line must not be pinned (pinState: false)
- **Ownership:** Approval line must belong to the specified construction site

## 5. Request/Response Examples

### Request Example
```http
DELETE /v1/approval-lines/contractors/550e8400-e29b-41d4-a716-446655440000/550e8400-e29b-41d4-a716-446655440002
Authorization: Bearer <jwt_token>
```

### Success Response (200 OK)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440002",
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T17:00:00Z",
  "category": "TBM",
  "name": "TBM 승인라인 #2",
  "pinState": false,
  "tongPlace": "550e8400-e29b-41d4-a716-446655440000",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
  "partnerCompanyUUID": null,
  "approvalItemList": []
}
```

### Error Response Examples

**400 Bad Request - Cannot Delete Pinned Approval Line**
```json
{
  "statusCode": 400,
  "message": "Bad request. Can't remove pin approval line"
}
```

**403 Forbidden - Insufficient Permissions**
```json
{
  "statusCode": 403,
  "message": "Forbidden. User lacks required contractor role for this operation."
}
```

**404 Not Found - Approval Line Not Found**
```json
{
  "statusCode": 404,
  "message": "Not found. Approval line with specified UUID does not exist."
}
```

## 6. Business Logic

### Approval Line Deletion Process
1. **Authorization Verification:**
   - Verify user has contractor OWNER, CO_OWNER, or MANAGER role
   - Validate construction site access permissions
   - Confirm approval line belongs to specified construction site

2. **Pin State Validation:**
   - Check if approval line is pinned (pinState: true)
   - Reject deletion if approval line is currently pinned
   - Require unpinning before deletion to prevent workflow disruption

3. **Cascading Deletion:**
   - First delete all associated approval items in sequence
   - Then delete the approval line entity
   - Maintain referential integrity throughout the process

4. **Transaction Management:**
   - Wrap entire deletion process in database transaction
   - Rollback all changes if any step fails
   - Ensure atomic operation for data consistency

### Deletion Sequence & Safety
- **Step 1:** Validate authorization and pin state
- **Step 2:** Delete approval items (Promise.all for efficiency)
- **Step 3:** Delete approval line entity
- **Step 4:** Return deleted approval line information (without items)

## 7. Error Handling

### HTTP Status Codes
- **200 OK** - Approval line deleted successfully
- **400 Bad Request** - Cannot delete pinned approval line or validation error
- **401 Unauthorized** - Invalid or expired JWT token
- **403 Forbidden** - Insufficient contractor role permissions
- **404 Not Found** - Approval line or construction site not found
- **429 Too Many Requests** - Rate limiting exceeded
- **500 Internal Server Error** - Server-side processing error
- **503 Service Unavailable** - Temporary service disruption

### Common Error Scenarios
1. **Pinned Approval Line:** Cannot delete approval line with pinState: true
2. **Permission Denied:** User lacks contractor management role
3. **Cross-Site Access:** Approval line doesn't belong to specified construction site
4. **Concurrent Deletion:** Approval line already deleted by another user
5. **Referential Integrity:** Database constraint violations during deletion

## 8. Database Operations

### Deletion Transaction Flow
```sql
BEGIN TRANSACTION;

-- Verify approval line exists and get details
SELECT uuid, category, pin_state, tong_place_uuid, contractor_uuid
FROM approval_lines 
WHERE uuid = ? 
  AND tong_place_uuid = ? FOR UPDATE;

-- Check pin state
IF pin_state = true THEN
  ROLLBACK;
  THROW 'Cannot delete pinned approval line';
END IF;

-- Delete all approval items first (maintain referential integrity)
DELETE FROM approval_items 
WHERE approval_line_uuid = ?;

-- Delete the approval line
DELETE FROM approval_lines 
WHERE uuid = ?;

COMMIT;
```

## 9. Integration Points

### Internal Service Dependencies
- **ApprovalLinesService** - Core approval line deletion logic
- **ApprovalItemsService** - Approval item removal operations
- **TongPlacesService** - Construction site validation
- **ContractorsService** - Contractor authorization verification

### External System Integrations
- **Redis** - Cache invalidation for deleted approval line
- **WebSocket** - Real-time deletion notifications
- **Audit Service** - Deletion activity logging

## 10. Performance Considerations

### Optimization Strategies
- **Database Indexing:** Optimized indexes on (tong_place_uuid, uuid) for quick lookups
- **Transaction Efficiency:** Minimal transaction scope to reduce lock time
- **Batch Operations:** Promise.all for concurrent approval item deletions

### Performance Metrics
- **Target Response Time:** < 400ms for approval line deletion
- **Transaction Duration:** < 200ms for database operations
- **Concurrent Deletions:** Supports 20+ simultaneous operations

## 11. Security & Compliance

### Access Control Security
- **Contractor-Only Access:** Strict contractor role requirement
- **Multi-Level Authorization:** Construction site and contractor permission validation
- **Pin State Protection:** Prevents accidental deletion of active approval lines

### Audit Trail & Compliance
- **Deletion Logging:** Complete audit trail of approval line deletions
- **User Tracking:** Deletion requests logged with user context
- **Business Continuity:** Maintains workflow integrity through pin state protection