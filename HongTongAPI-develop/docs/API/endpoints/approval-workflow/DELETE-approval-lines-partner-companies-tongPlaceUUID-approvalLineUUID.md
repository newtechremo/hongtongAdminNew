# DELETE /v1/approval-lines/partner-companies/{tongPlaceUUID}/{approvalLineUUID} - Delete Partner Company Approval Line

## 1. Endpoint Overview

Deletes a partner company-specific approval line along with all associated approval items from a construction site. This endpoint mirrors the contractor deletion functionality but is specifically designed for partner company approval line management with appropriate role-based authorization checks. The deletion process maintains the same safety measures including pinned approval line protection and transactional integrity.

**Key Features:**
- Partner company-specific approval line deletion with role-based authorization
- Identical safety measures as contractor deletion (pin state protection)
- Cascading deletion of all associated approval items
- Transaction-safe removal with rollback capability
- Multi-level authorization validation for partner company operations

## 2. HTTP Method & URL

```
DELETE /v1/approval-lines/partner-companies/{tongPlaceUUID}/{approvalLineUUID}
```

**Route Handler:** `ApprovalLinesController.deleteApprovalLineByPartnerCompany()`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation
- `EmergencySirenGuard` - Emergency status check
- `RoleGuard` - Role-based authorization

### Required Authorization
**Partner Company-Specific Role Requirements:**

| Entity Type | Required Roles | Hierarchy Strength |
|-------------|---------------|-------------------|
| PartnerCompany | OWNER, CO_OWNER, MANAGER | 0 (Highest) |
| TongPlace | OWNER, CO_OWNER, MANAGER | 1 (Lower) |

**Note:** Contractor users cannot access this partner company-specific endpoint.

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string | Yes | Construction site UUID (UUID v4 format) |
| `approvalLineUUID` | string | Yes | Approval line UUID to delete (UUID v4 format) |

### Validation Rules
- **tongPlaceUUID:** Must be valid UUID v4 format, existing construction site
- **approvalLineUUID:** Must be valid UUID v4 format, existing approval line
- **Authorization:** User must have partner company or construction site management role
- **Pin State:** Approval line must not be pinned (pinState: false)
- **Ownership:** Approval line must belong to the specified construction site and partner company

## 5. Request/Response Examples

### Request Example
```http
DELETE /v1/approval-lines/partner-companies/550e8400-e29b-41d4-a716-446655440000/550e8400-e29b-41d4-a716-446655440003
Authorization: Bearer <jwt_token>
```

### Success Response (200 OK)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440003",
  "createdAt": "2024-01-16T11:00:00Z",
  "updatedAt": "2024-01-16T18:00:00Z",
  "category": "SAFETY_EDUCATION",
  "name": "협력사 안전교육 승인라인",
  "pinState": false,
  "tongPlace": "550e8400-e29b-41d4-a716-446655440000",
  "contractorUUID": null,
  "partnerCompanyUUID": "987fcdeb-51a2-43d7-b890-123456789abc",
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
  "message": "Forbidden. User lacks required partner company role for this operation."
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

### Partner Company Approval Line Deletion Process
1. **Authorization Verification:**
   - Verify user has partner company OWNER, CO_OWNER, or MANAGER role
   - Validate construction site access permissions
   - Confirm approval line belongs to specified construction site and partner company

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

### Deletion Process Similarities
- **Same Safety Measures:** Identical pin state protection as contractor endpoint
- **Same Transaction Logic:** Identical cascading deletion process
- **Same Response Format:** Returns deleted approval line with empty approval item list

## 7. Error Handling

### HTTP Status Codes
- **200 OK** - Approval line deleted successfully
- **400 Bad Request** - Cannot delete pinned approval line or validation error
- **401 Unauthorized** - Invalid or expired JWT token
- **403 Forbidden** - Insufficient partner company role permissions
- **404 Not Found** - Approval line or construction site not found
- **429 Too Many Requests** - Rate limiting exceeded
- **500 Internal Server Error** - Server-side processing error
- **503 Service Unavailable** - Temporary service disruption

### Common Error Scenarios
1. **Pinned Approval Line:** Cannot delete approval line with pinState: true
2. **Permission Denied:** User lacks partner company management role
3. **Cross-Site Access:** Approval line doesn't belong to specified construction site
4. **Company Mismatch:** Approval line belongs to contractor, not partner company
5. **Concurrent Deletion:** Approval line already deleted by another user

## 8. Database Operations

### Deletion Transaction Flow
```sql
BEGIN TRANSACTION;

-- Verify approval line exists and belongs to partner company
SELECT uuid, category, pin_state, tong_place_uuid, partner_company_uuid
FROM approval_lines 
WHERE uuid = ? 
  AND tong_place_uuid = ? 
  AND partner_company_uuid IS NOT NULL FOR UPDATE;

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

### Database Relationships Impact
- **approval_items** → **approval_lines** (Many-to-One, Cascading Delete)
- **approval_lines** → **tong_places** (Many-to-One, Reference Check)
- **approval_lines** → **partner_companies** (Many-to-One, Optional Reference)

## 9. Integration Points

### Internal Service Dependencies
- **ApprovalLinesService** - Core approval line deletion logic
- **ApprovalItemsService** - Approval item removal operations
- **TongPlacesService** - Construction site validation
- **PartnerCompaniesService** - Partner company authorization verification

### External System Integrations
- **Redis** - Cache invalidation for deleted approval line
- **WebSocket** - Real-time deletion notifications
- **Audit Service** - Deletion activity logging

### Downstream Impact
- **Document Approval Workflows** - Partner company workflows affected
- **UI/Frontend Applications** - Partner company approval line lists require refresh
- **Caching Systems** - Partner company-specific caches require invalidation

## 10. Performance Considerations

### Optimization Strategies
- **Database Indexing:** Optimized indexes on (tong_place_uuid, partner_company_uuid, uuid)
- **Transaction Efficiency:** Minimal transaction scope to reduce lock time
- **Batch Operations:** Promise.all for concurrent approval item deletions

### Performance Metrics
- **Target Response Time:** < 400ms for approval line deletion
- **Transaction Duration:** < 200ms for database operations
- **Concurrent Deletions:** Supports 20+ simultaneous operations

## 11. Security & Compliance

### Access Control Security
- **Partner Company-Only Access:** Strict partner company role requirement
- **Multi-Level Authorization:** Construction site and partner company permission validation
- **Pin State Protection:** Prevents accidental deletion of active approval lines
- **Entity Isolation:** Ensures partner company users can only delete their own approval lines

### Audit Trail & Compliance
- **Deletion Logging:** Complete audit trail of partner company approval line deletions
- **User Tracking:** Deletion requests logged with user and company context
- **Business Continuity:** Maintains workflow integrity through pin state protection
- **Company Segregation:** Audit trails segregated by partner company for compliance