# PATCH /v1/partner-company-attendances/approve-attendance/{purpose} - Partner Company Attendance Approval

## 1. Endpoint Overview

This is the **partner company-specific attendance approval endpoint** that enables partner company management personnel to approve attendance records for their subcontracted workforce. It mirrors the contractor approval workflow but operates within the partner company permission hierarchy and supports complex multi-tier contractor-partner company relationships.

**Primary Use Cases:**
- Partner company managers approving subcontracted worker attendance
- Multi-tier approval workflows in complex construction projects
- First-time partner company worker onboarding approval
- Cross-organizational attendance approval with contractor oversight
- Integration with partner company permission profiles and role-based access

## 2. HTTP Method & URL

**Method:** `PATCH`  
**URL:** `/v1/partner-company-attendances/approve-attendance/{purpose}`  
**Version:** `v1`  
**Controller:** `PartnerCompanyAttendancesController`

## 3. Authentication & Authorization

**Authentication Required:** Yes  
**Guard Stack:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation
- `RoleGuard` - Role-based authorization enforcement
- `EmergencySirenGuard` - Emergency status check

**Authorization Roles Required:**
```typescript
@Roles([
  RoleGuardDTOFactory.build('body', 'partnerCompanyUUID', PartnerCompany, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0
    }
  })
])
```

**Permission Hierarchy:**
- `OWNER`: Full approval authority across all partner company workers
- `CO_OWNER`: Secondary approval authority with delegation capabilities
- `MANAGER`: Team-based approval authority with assigned worker restrictions

**Headers Required:**
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `purpose` | `enum` | ✓ | Approval purpose type | `@IsEnum(ATTENDANCE_APPROVE_ENUM)` |

**Purpose Values:**
- `FIRST_ATTENDANCE_APPROVE`: Initial attendance approval for new partner company workers
- `AUTHORITY_ATTENDANCE_APPROVE`: Regular attendance approval for authorized partner company workers

### Request Body (`UpdatePartnerCompanyAttendanceApproveDto`)

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `targetDay` | `Date` | ✓ | Target date for attendance approval (ISO string) | `@IsDateString()` |
| `tongPlaceUUID` | `string` | ✓ | Construction site UUID | `@IsUUID(4)` |
| `partnerCompanyUUID` | `string` | ✓ | Partner company organization UUID | `@IsUUID(4)` |

### Query Parameters
None

## 5. Request/Response Examples

### Request Example - First Attendance Approval
```http
PATCH /v1/partner-company-attendances/approve-attendance/FIRST_ATTENDANCE_APPROVE
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>

{
  "targetDay": "2024-01-15T00:00:00.000Z",
  "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc"
}
```

### Request Example - Authority Attendance Approval
```http
PATCH /v1/partner-company-attendances/approve-attendance/AUTHORITY_ATTENDANCE_APPROVE
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>

{
  "targetDay": "2024-01-15T00:00:00.000Z",
  "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc"
}
```

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "Partner company attendance approved successfully",
  "data": {
    "approvalSummary": {
      "totalProcessed": 22,
      "successfulApprovals": 20,
      "failedApprovals": 2,
      "alreadyApproved": 0
    },
    "approvedAttendances": [
      {
        "uuid": "attendance-uuid-abcd-5432-10ef-ghij87654321",
        "userUUID": "user-uuid-partner-1234-efgh-567890123456",
        "userName": "박협력",
        "attendanceTime": "2024-01-15T08:45:00.000Z",
        "attendanceApproved": true,
        "approvalTime": "2024-01-15T10:20:00.000Z",
        "approvedBy": "partner-manager-uuid-5678-9abc-def0-123456789abc",
        "purpose": "FIRST_ATTENDANCE_APPROVE",
        "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc",
        "partnerCompanyRole": "SUPERVISOR",
        "team": {
          "uuid": "partner-team-uuid-1234-5678-9abc-def012345678",
          "name": "전기설비팀"
        },
        "jobTitle": {
          "uuid": "jobtitle-uuid-efgh-1234-ijkl-567890123456",
          "name": "전기기사"
        }
      }
    ],
    "failedApprovals": [
      {
        "userUUID": "user-uuid-partner-xyz-789-failed",
        "userName": "이협력",
        "reason": "User does not belong to specified partner company",
        "errorCode": "ORGANIZATION_MISMATCH"
      },
      {
        "userUUID": "user-uuid-partner-abc-123-failed",
        "userName": "최협력",
        "reason": "Insufficient approval authority for this worker grade",
        "errorCode": "INSUFFICIENT_AUTHORITY"
      }
    ],
    "metadata": {
      "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc",
      "partnerCompanyName": "XYZ Electric Solutions Co.",
      "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
      "contractorName": "ABC Construction Co.",
      "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "tongPlaceName": "Seoul Construction Site Alpha",
      "targetDay": "2024-01-15T00:00:00.000Z",
      "processedAt": "2024-01-15T10:20:30.123Z",
      "partnershipLevel": "PRIMARY_SUBCONTRACTOR"
    }
  }
}
```

### Error Response Examples

**Forbidden (403) - Insufficient Partner Company Role**
```json
{
  "statusCode": 403,
  "message": "Forbidden: Insufficient role permissions for partner company attendance approval",
  "error": "Forbidden",
  "details": {
    "requiredRoles": ["OWNER", "CO_OWNER", "MANAGER"],
    "userRole": "WORKER",
    "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc",
    "approverUUID": "worker-uuid-5678-9abc-def0-123456789abc"
  }
}
```

**Conflict (409) - Cross-Organization Approval Conflict**
```json
{
  "statusCode": 409,
  "message": "Conflict: Partner company approval conflicts with contractor approval policies",
  "error": "Conflict",
  "details": {
    "conflictType": "HIERARCHICAL_APPROVAL_REQUIRED",
    "contractorApprovalRequired": true,
    "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc",
    "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678"
  }
}
```

**Not Found (404) - No Pending Partner Company Attendances**
```json
{
  "statusCode": 404,
  "message": "Not Found: No pending partner company attendances found for the specified criteria",
  "error": "Not Found"
}
```

## 6. Business Logic

### Partner Company Approval Workflow

1. **Organizational Hierarchy Validation**:
   - Validates partner company relationship with primary contractor
   - Ensures approval authority within partner company structure
   - Checks cross-organizational approval requirements

2. **Purpose-Based Processing**:
   - `FIRST_ATTENDANCE_APPROVE`: New partner company worker onboarding with enhanced validation
   - `AUTHORITY_ATTENDANCE_APPROVE`: Regular approval for established partner company workers

3. **Multi-Tier Permission Validation**:
   - **Partner Company Level**: Internal permission validation
   - **Contractor Level**: Optional contractor oversight validation
   - **Site Level**: TongPlace-specific access validation

4. **Specialized Business Rules**:
   - Partner company workers may require additional contractor approval
   - Subcontractor approval delegation capabilities
   - Cross-organizational notification requirements

### Advanced Approval Logic

1. **Delegation Hierarchy**: 
   - Partner company OWNER can delegate approval authority
   - CO_OWNER approval requires OWNER pre-authorization for new workers
   - MANAGER approval limited to pre-approved worker lists

2. **Cross-Company Validation**: 
   - Validates partner company contract status with primary contractor
   - Checks worker certification and safety training requirements
   - Ensures compliance with contractor safety protocols

3. **Batch Processing with Validation**: 
   - Processes multiple partner company workers simultaneously
   - Validates each worker's partner company membership
   - Applies partner company-specific approval rules

### Integration with Contractor Oversight

1. **Notification Workflows**: 
   - Automatic contractor notification for partner company approvals
   - Escalation to contractor management for high-risk approvals
   - Daily summary reports to contractor administrators

2. **Approval Dependencies**: 
   - Some partner company approvals require subsequent contractor confirmation
   - Emergency approvals bypass normal hierarchical requirements
   - Temporary approval capabilities for urgent situations

## 7. Error Handling

| Status Code | Scenario | Message Pattern |
|-------------|----------|-----------------|
| 400 | Invalid purpose enum | "Bad Request: purpose must be a valid enum value" |
| 400 | Invalid partner company UUID | "Bad Request: Invalid partnerCompanyUUID format" |
| 401 | Invalid/missing token | "Unauthorized: Invalid token" |
| 403 | Insufficient partner company role | "Forbidden: Insufficient role permissions for partner company attendance approval" |
| 404 | Partner company not found | "Not Found: Partner company not found" |
| 404 | No pending attendances | "Not Found: No pending partner company attendances found" |
| 409 | Cross-organizational conflicts | "Conflict: Partner company approval conflicts with contractor policies" |
| 409 | Worker organization mismatch | "Conflict: Worker does not belong to specified partner company" |
| 410 | Emergency active | "Gone: Partner company operations suspended during emergency" |
| 429 | Rate limit exceeded | "Too Many Requests: Partner company approval rate limit exceeded" |
| 503 | Emergency siren active | "Service Unavailable: Emergency siren active" |

### Detailed Cross-Organizational Error
```json
{
  "statusCode": 409,
  "message": "Conflict: Cross-organizational approval validation failed",
  "error": "Conflict",
  "details": {
    "conflictType": "CONTRACTOR_APPROVAL_REQUIRED",
    "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc",
    "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
    "affectedWorkers": [
      {
        "userUUID": "user-uuid-1",
        "userName": "박협력",
        "requiresContractorApproval": true,
        "reason": "New worker requiring contractor verification"
      }
    ],
    "recommendedAction": "Contact contractor management for approval override",
    "escalationRequired": true
  }
}
```

## 8. Database Operations

### Partner Company Specific Queries

1. **Partner Company Attendance Lookup**:
   ```sql
   SELECT ta.*, u.uuid as user_uuid, u.user_type, p.name, p.phone_number,
          t.name as team_name, jt.name as job_title_name,
          pc.name as partner_company_name, pc.contract_status,
          pcjt.partnership_level, pcjt.approval_requirements
   FROM tong_place_attendances ta
   LEFT JOIN users u ON ta.user_uuid = u.uuid
   LEFT JOIN profiles p ON u.uuid = p.user_uuid
   LEFT JOIN teams t ON ta.team_uuid = t.uuid
   LEFT JOIN job_titles jt ON ta.job_title_uuid = jt.uuid
   LEFT JOIN partner_companies pc ON ta.partner_company_uuid = pc.uuid
   LEFT JOIN partner_company_join_to_tong_place pcjt ON (
     pcjt.partner_company_uuid = ta.partner_company_uuid AND
     pcjt.tong_place_uuid = ta.tong_place_uuid
   )
   WHERE ta.partner_company_uuid = ?
     AND ta.tong_place_uuid = ?
     AND DATE(ta.attendance_date_local) = DATE(?)
     AND ta.attendance_approved = false
     AND ta.deleted_at IS NULL
   ORDER BY ta.created_at ASC
   ```

2. **Partner Company Permission Validation**:
   ```sql
   SELECT pcp.role, pcp.hierarchy_level, pcp.team_assignments,
          pcp.approval_limits, pcp.delegation_authority,
          pc.contract_status, pc.approval_requirements
   FROM partner_company_permissions pcp
   LEFT JOIN partner_companies pc ON pcp.partner_company_uuid = pc.uuid
   WHERE pcp.partner_company_uuid = ?
     AND pcp.user_uuid = ?
     AND pcp.active = true
     AND pcp.deleted_at IS NULL
     AND pc.contract_status = 'ACTIVE'
   ```

3. **Cross-Organizational Validation**:
   ```sql
   SELECT pcjt.partnership_level, pcjt.approval_requirements,
          pcjt.contractor_oversight_required, pcjt.emergency_approval_allowed
   FROM partner_company_join_to_tong_place pcjt
   WHERE pcjt.partner_company_uuid = ?
     AND pcjt.tong_place_uuid = ?
     AND pcjt.active = true
     AND pcjt.deleted_at IS NULL
   ```

### Transaction Management

1. **Multi-Entity Transactions**: 
   - Partner company attendance updates
   - Cross-organizational notification triggers
   - Contractor oversight record creation

2. **Consistency Guarantees**: 
   - Atomic approval processing across partner company hierarchy
   - Referential integrity with contractor relationships
   - Rollback capabilities for failed cross-organizational validations

## 9. Integration Points

### Partner Company Ecosystem Integration

1. **Partner Company Management Service**: 
   - Validates partner company status and contracts
   - Retrieves partnership hierarchy and relationships
   - Checks subcontractor approval delegation rules

2. **Contractor Oversight Integration**: 
   - Notifies primary contractors of partner company approvals
   - Validates contractor-partner company relationship status
   - Triggers contractor review workflows when required

3. **Cross-Organizational Queue Processing** (BullMQ):
   ```typescript
   // Partner company approval processing
   await partnerApprovalQueue.add('process-partner-company-approval', {
     approvalBatch: approvedAttendances,
     partnerCompanyUUID: body.partnerCompanyUUID,
     contractorUUID: contractorRelationship.contractorUUID,
     crossOrgNotificationRequired: true,
     escalationRules: approvalRules
   })
   ```

### External Service Dependencies

1. **Subcontractor Certification Service**: 
   - Validates worker certifications and training
   - Checks safety compliance status
   - Retrieves worker qualification levels

2. **Contract Management System**: 
   - Validates active partner company contracts
   - Checks approval authority delegations
   - Monitors contract compliance metrics

3. **Multi-Tenant Notification Service**: 
   - Sends notifications across organizational boundaries
   - Handles partner company communication preferences
   - Manages contractor oversight notifications

### Related API Endpoints
- `PATCH /v1/contractor-attendances/approve-attendance/{purpose}` - Contractor approval workflow
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - Cross-organizational attendance view
- `GET /v1/partner-companies/search-tong-place/{partnerCompanyUUID}` - Partner company site relationships

### WebSocket Events
```typescript
// Cross-organizational approval notifications
{
  "event": "partner-company-attendance-approved",
  "data": {
    "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc",
    "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
    "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "approvedCount": 20,
    "targetDay": "2024-01-15",
    "partnerCompanyName": "XYZ Electric Solutions",
    "contractorNotificationRequired": true
  }
}
```

## 10. Performance Considerations

### Partner Company Optimization

1. **Multi-Organizational Query Optimization**: 
   ```sql
   -- Compound index for partner company approvals
   CREATE INDEX idx_partner_company_approval 
   ON tong_place_attendances(partner_company_uuid, attendance_date_local, attendance_approved, deleted_at);
   
   -- Cross-organizational relationship index
   CREATE INDEX idx_partner_contractor_relationship 
   ON partner_company_join_to_tong_place(partner_company_uuid, tong_place_uuid, active);
   
   -- Permission hierarchy optimization
   CREATE INDEX idx_partner_permissions 
   ON partner_company_permissions(partner_company_uuid, user_uuid, active, hierarchy_level);
   ```

2. **Caching Strategy for Multi-Tier Data**: 
   - Partner company relationship data cached (TTL: 1 hour)
   - Cross-organizational permission cache (TTL: 30 minutes)
   - Contract status and approval rules cached (TTL: 4 hours)

3. **Batch Processing Optimization**: 
   - Partner company worker approval batching
   - Cross-organizational notification batching
   - Bulk contract validation processing

### Scalability for Complex Hierarchies

1. **Hierarchical Data Management**: 
   - Materialized views for complex partner company relationships
   - Denormalized approval authority for faster lookups
   - Cached permission trees for rapid validation

2. **Cross-Organizational Load Distribution**: 
   - Partner company data partitioning
   - Contractor oversight processing distribution
   - Geographically distributed partner company databases

## 11. Security & Compliance

### Multi-Organizational Security

1. **Cross-Boundary Access Control**: 
   - Partner company data isolation enforcement
   - Contractor oversight permission validation
   - Cross-organizational audit trail maintenance

2. **Subcontractor Security Validation**: 
   - Enhanced background check requirements
   - Additional certification validation for partner company workers
   - Cross-reference with contractor security policies

3. **Data Sovereignty in Multi-Tenant Environment**: 
   ```json
   {
     "eventType": "PARTNER_COMPANY_ATTENDANCE_APPROVAL",
     "timestamp": "2024-01-15T10:20:00.000Z",
     "approverUUID": "partner-manager-uuid-5678-9abc-def0-123456789abc",
     "partnerCompanyUUID": "partner-company-uuid-5678-9abc-def0-123456789abc",
     "contractorUUID": "contractor-uuid-1234-5678-9abc-def012345678",
     "tongPlaceUUID": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
     "approvalDetails": {
       "purpose": "FIRST_ATTENDANCE_APPROVE",
       "targetDay": "2024-01-15",
       "crossOrganizationalApproval": true,
       "contractorNotificationSent": true,
       "approvedWorkers": 20,
       "failedWorkers": 2
     },
     "organizationalContext": {
       "partnerCompanyName": "XYZ Electric Solutions",
       "contractorName": "ABC Construction Co.",
       "partnershipLevel": "PRIMARY_SUBCONTRACTOR",
       "contractorOversightRequired": false
     }
   }
   ```

### Compliance for Subcontracted Work

1. **Subcontractor Liability Management**: 
   - Clear responsibility chains for approval decisions
   - Insurance verification for partner company workers
   - Liability documentation for cross-organizational work

2. **Regulatory Compliance Across Organizations**: 
   - OSHA compliance validation for all partner company workers
   - Multi-organizational safety training verification
   - Cross-company incident reporting requirements

3. **Financial and Legal Audit Support**: 
   - Partner company billing verification through attendance
   - Subcontractor performance metrics and compliance
   - Legal liability chain documentation

### Risk Management

1. **Subcontractor Risk Assessment**: 
   - Enhanced security screening for partner company approvers
   - Financial stability verification for partner companies
   - Performance history analysis for approval authority

2. **Cross-Organizational Fraud Prevention**: 
   - Multi-factor authentication for partner company approvals
   - Cross-validation with contractor approval systems
   - Anomaly detection for unusual approval patterns across organizations

---

**Related Documentation:**
- [Contractor Attendance Approval](./PATCH-contractor-attendances-approve-attendance-purpose.md)
- [Core Attendance Creation](./POST-tong-place-attendances-core-attendance-creation.md)
- [Partner Company Management](../partner-company-management/)
- [Business Partnership Management](../business-partnership/)