# GET /v1/approval-lines/search/authorized-person - Search Authorized Approval Personnel

## 1. Endpoint Overview

**HIGH PRIORITY API**: Critical endpoint for approval workflow management that searches for authorized personnel who can participate in approval processes within the construction site management system. This endpoint is fundamental to approval line creation, enabling users to find and select qualified approvers for various safety and operational approval workflows.

**Core Functionality:**
- Searches authorized personnel within contractor or partner company organizations
- Returns users with `ALLOWED` permission state only for security compliance
- Supports approval workflows for Risk Assessment, TBM, Safety Education, Work Plans, and Risk Assessment Meeting Records
- Provides complete permission profile information including job titles, teams, and user details
- Implements role-based access control with organizational hierarchy enforcement

**Key Features:**
- **Multi-organizational Search**: Supports both contractor and partner company personnel search
- **Permission State Filtering**: Automatically filters to only approved (`ALLOWED`) users
- **Comprehensive User Profiles**: Returns complete user information including job titles, teams, and contact details
- **Keyword Search Capability**: Allows filtering by user names for improved discoverability
- **Pagination Support**: Handles large result sets with configurable page sizes
- **Role-based Authorization**: Enforces hierarchical access control based on organizational roles

## 2. HTTP Method & URL

```
GET /v1/approval-lines/search/authorized-person?resourceType={type}&resourceUUID={uuid}&tongPlaceUUID={uuid}&page={number}&count={number}&keyword={search}
```

**Route Handler:** `ApprovalLinesController.searchAuthorizedPersonPermissionProfile()`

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

**Role Verification:** Based on `tongPlaceUUID` query parameter with hierarchical authorization strength.

## 4. Request Parameters

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `resourceType` | string | Yes | Organization type: `CONTRACTOR` or `PARTNER_COMPANY` |
| `resourceUUID` | string | Yes | Contractor or Partner Company UUID (UUID v4 format) |
| `tongPlaceUUID` | string | Yes | Construction site UUID for permission verification |
| `page` | number | Yes | Page number (1-based pagination) |
| `count` | number | Yes | Items per page (1-100) |
| `keyword` | string | No | Search keyword for name/job title filtering |

### Resource Type Values
```typescript
type ResourceType = 'CONTRACTOR' | 'PARTNER_COMPANY';
```

### Validation Rules
- **resourceType:** Must be exactly 'CONTRACTOR' or 'PARTNER_COMPANY'
- **UUIDs:** All UUID parameters must be valid UUID v4 format
- **Pagination:** Page must be ≥ 1, count must be 1-100
- **Keyword:** Optional string, minimum 1 character when provided
- **Permission State:** Only users with 'ALLOWED' permission state returned

## 5. Request/Response Examples

### Request Examples

**Search Contractor Authorized Personnel**
```http
GET /v1/approval-lines/search/authorized-person?resourceType=CONTRACTOR&resourceUUID=123e4567-e89b-12d3-a456-426614174000&tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000&page=1&count=20
Authorization: Bearer <jwt_token>
```

**Search Partner Company Personnel with Keyword**
```http
GET /v1/approval-lines/search/authorized-person?resourceType=PARTNER_COMPANY&resourceUUID=987fcdeb-51a2-43d7-b890-123456789abc&tongPlaceUUID=550e8400-e29b-41d4-a716-446655440000&page=1&count=10&keyword=안전
Authorization: Bearer <jwt_token>
```

### Success Response (200 OK) - Contractor Search
```json
{
  "contractorPermissionProfile": [
    {
      "uuid": "789e0123-e45b-67c8-d901-234567890abc",
      "createdAt": "2024-01-15T09:00:00Z",
      "updatedAt": "2024-01-15T15:30:00Z",
      "state": "ALLOWED",
      "userUUID": "user-789e0123-e45b-67c8-d901-234567890abc",
      "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
      "jobTitleUUID": "job-456789ab-cdef-0123-4567-89abcdef0123",
      "user": {
        "uuid": "user-789e0123-e45b-67c8-d901-234567890abc",
        "name": "김현장",
        "phone": "01012345678",
        "email": "kim.manager@contractor.com",
        "state": "ACTIVE"
      },
      "jobTitle": {
        "uuid": "job-456789ab-cdef-0123-4567-89abcdef0123",
        "name": "현장소장",
        "category": "MANAGEMENT",
        "description": "현장 총괄 관리자",
        "createdAt": "2024-01-10T08:00:00Z",
        "updatedAt": "2024-01-10T08:00:00Z"
      }
    }
  ],
  "partnerCompanyPermissionProfile": null,
  "count": "25"
}
```

### Success Response (200 OK) - Partner Company Search
```json
{
  "contractorPermissionProfile": null,
  "partnerCompanyPermissionProfile": [
    {
      "uuid": "abc12345-6789-0def-1234-56789abcdef0",
      "createdAt": "2024-01-16T10:00:00Z",
      "updatedAt": "2024-01-16T14:45:00Z",
      "state": "ALLOWED",
      "userUUID": "user-abc12345-6789-0def-1234-56789abcdef0",
      "partnerCompanyUUID": "987fcdeb-51a2-43d7-b890-123456789abc",
      "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
      "jobTitleUUID": "job-partner-manager-uuid",
      "user": {
        "uuid": "user-abc12345-6789-0def-1234-56789abcdef0",
        "name": "이협력",
        "phone": "01055667788",
        "email": "lee.partner@partner.com",
        "state": "ACTIVE"
      },
      "jobTitle": {
        "uuid": "job-partner-manager-uuid",
        "name": "협력사 관리자",
        "category": "MANAGEMENT",
        "description": "협력사 현장 관리 책임자",
        "createdAt": "2024-01-10T08:00:00Z",
        "updatedAt": "2024-01-10T08:00:00Z"
      }
    }
  ],
  "count": "8"
}
```

### Empty Response (200 OK)
```json
{
  "contractorPermissionProfile": null,
  "partnerCompanyPermissionProfile": null,
  "count": "0"
}
```

### Error Response Examples

**400 Bad Request - Invalid Resource Type**
```json
{
  "statusCode": 400,
  "message": "Bad request. resourceType must be 'CONTRACTOR' or 'PARTNER_COMPANY'."
}
```

**400 Bad Request - Invalid Pagination**
```json
{
  "statusCode": 400,
  "message": "Bad request. page must be >= 1 and count must be between 1 and 100."
}
```

**403 Forbidden - Insufficient Permissions**
```json
{
  "statusCode": 403,
  "message": "Forbidden. User lacks required role for this resource search."
}
```

## 6. Business Logic

### Authorized Person Search Process
1. **Authorization Verification:**
   - Verify JWT token validity through `JWTUserGuard`
   - Check system health status via `HealthStatusCheckGuard`  
   - Validate emergency siren state through `EmergencySirenGuard`
   - Enforce role-based access control using `RoleGuard` with hierarchical strength validation
   - Validate access permissions for the specific `tongPlaceUUID`

2. **Resource Type Routing & Service Delegation:**
   - **For CONTRACTOR resource type:**
     - Routes to `ContractorPermissionProfilesService.searchContractorPermissionProfile()`
     - Creates `GetContractorPermissionProfileQueryDto` with ALLOWED state filter
     - Includes relations: contractor, user, jobTitle, team
   - **For PARTNER_COMPANY resource type:**
     - Routes to `PartnerCompanyPermissionProfilesService.searchPartnerCompanyPermissionProfile()`
     - Creates `GetPartnerCompanyPermissionProfileQueryDto` with ALLOWED state filter
     - Includes relations: partnerCompany, user, jobTitle, team

3. **Query Processing & Filtering:**
   - **Permission State Filter**: Automatically sets `state = PERMISSION_STATE.ALLOWED`
   - **Keyword Search**: Optional filtering using `SearchContractorPermissionProfileConditionBuilder` or `SearchPartnerCompanyPermissionProfileConditionBuilder`
   - **Pagination**: Implements offset-based pagination using `GetPageNo(query.page) * pageItemCount`
   - **Result Ordering**: Orders by `name: 'ASC'` for consistent presentation
   - **Entity Relations**: Loads complete user profiles, job titles, and team information

4. **Response Formatting & Structure:**
   - Returns resource-specific response format (`contractorPermissionProfile` or `partnerCompanyPermissionProfile`)
   - Includes total count for pagination UI implementation
   - Maintains null values for unused resource type properties
   - Applies `ContractorPermissionProfileWithRelationSelect` or `PartnerCompanyPermissionProfileWithRelationSelect` for field selection

### Approval Line Integration Context
This endpoint serves as the foundation for approval line creation workflows:

**Approval Categories Supported:**
- `RISK_ASSESSMENT` (위험성 평가): Safety risk evaluation approvals
- `TBM`: Tool Box Meeting daily safety briefing approvals
- `SAFETY_EDUCATION` (안전교육): Safety training completion approvals
- `WORK_PLAN` (작업계획서): Construction work plan approvals
- `RISK_ASSESSMENT_MEETING_RECORD` (위험성 평가 회의록): Risk meeting documentation approvals

**Permission State Business Rules:**
- Only users with `ALLOWED` permission state are returned
- `REQUESTED` state users are excluded (pending approval)
- `DISALLOWED` state users are excluded (access denied)
- Permission states are managed through separate permission management workflows

### Search Logic & Filtering

| Filter Type | Implementation | Use Case |
|-------------|---------------|----------|
| Resource Type | Service routing (contractor vs partner company) | Multi-tenant search |
| Permission State | Filter to 'ALLOWED' users only | Security compliance |
| Keyword Search | Name and job title matching | User discovery |
| Pagination | OFFSET/LIMIT with total count | Large result set handling |

### Permission State Validation
- **ALLOWED:** User has active permissions and can be assigned to approval lines
- **PENDING:** User permissions under review (excluded from search)
- **DENIED:** User access revoked (excluded from search)
- **EXPIRED:** User permissions expired (excluded from search)

## 7. Controller Implementation Details

### Request Processing Flow
The endpoint is implemented in `ApprovalLinesController.searchAuthorizedPersonPermissionProfile()` with the following processing flow:

1. **Parameter Validation**: Uses `ValidationPipe` with custom decorators for `@RequestQuery` validation
2. **Transaction Execution**: Wrapped in `executeQueryWithTransaction` for database consistency
3. **Resource Type Branching**: Conditional logic routes to appropriate service based on `resourceType`
4. **Error Handling**: Uses `getSerializedErrorHandler(this.logger)` for comprehensive error logging

### Key Implementation Code Pattern
```typescript
@Get('/search/authorized-person')
async searchAuthorizedPersonPermissionProfile(
  @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
  query: GetApprovalLineAuthorizedPersonQueryDto,
) {
  const result = await executeQueryWithTransaction(
    this.dataSource,
    async (queryRunner) => {
      if (query.resourceType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
        // Contractor search logic with searchContractorPermissionProfile()
      } else if (query.resourceType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY) {
        // Partner company search logic with searchPartnerCompanyPermissionProfile()
      }
    },
    getSerializedErrorHandler(this.logger),
  );
  return result;
}
```

### Service Integration Points
- **ContractorPermissionProfilesService**: Handles contractor resource searches with keyword filtering and pagination
- **PartnerCompanyPermissionProfilesService**: Manages partner company resource searches with state filtering
- **Database Transaction Management**: Ensures consistency through TypeORM QueryRunner integration
- **Logging Integration**: Comprehensive error logging through RemoLogger service

### Response Type Mapping
The endpoint returns `SearchApprovalLineAuthorizedPersonSuccessResponse` with dynamic content:
- Either `contractorPermissionProfile` array or `partnerCompanyPermissionProfile` array
- Total count for pagination
- Complete user, job title, and organization information

## 8. Error Handling

### HTTP Status Codes
- **200 OK** - Authorized personnel retrieved successfully (may be empty)
- **400 Bad Request** - Invalid query parameters or resource type
- **401 Unauthorized** - Invalid or expired JWT token
- **403 Forbidden** - Insufficient role permissions for resource access
- **404 Not Found** - Resource (contractor/partner company) not found
- **410 Gone** - Resource permanently deactivated
- **429 Too Many Requests** - Rate limiting exceeded
- **500 Internal Server Error** - Server-side processing error
- **503 Service Unavailable** - Temporary service disruption

### Validation Error Scenarios
1. **Invalid Resource Type:** Value not 'CONTRACTOR' or 'PARTNER_COMPANY'
2. **Malformed UUID:** Invalid UUID format in any parameter
3. **Invalid Pagination:** Page < 1 or count outside 1-100 range
4. **Insufficient Permissions:** User lacks role for resource search
5. **Resource Not Found:** Contractor or partner company doesn't exist

## 8. Database Operations

### Contractor Permission Profile Query
```sql
SELECT 
  cpp.uuid, cpp.created_at, cpp.updated_at, cpp.state,
  cpp.user_uuid, cpp.contractor_uuid, cpp.tong_place_uuid, cpp.job_title_uuid,
  u.uuid AS user_uuid, u.name AS user_name, u.phone, u.email, u.state AS user_state,
  jt.uuid AS job_title_uuid, jt.name AS job_title_name, jt.category, jt.description
FROM contractor_permission_profiles cpp
INNER JOIN users u ON cpp.user_uuid = u.uuid
INNER JOIN job_titles jt ON cpp.job_title_uuid = jt.uuid
WHERE cpp.contractor_uuid = ?
  AND cpp.state = 'ALLOWED'
  AND (? IS NULL OR u.name LIKE ? OR jt.name LIKE ?)
ORDER BY u.name ASC, cpp.created_at ASC
LIMIT ? OFFSET ?;
```

### Partner Company Permission Profile Query
```sql
SELECT 
  pcpp.uuid, pcpp.created_at, pcpp.updated_at, pcpp.state,
  pcpp.user_uuid, pcpp.partner_company_uuid, pcpp.tong_place_uuid, pcpp.job_title_uuid,
  u.uuid AS user_uuid, u.name AS user_name, u.phone, u.email, u.state AS user_state,
  jt.uuid AS job_title_uuid, jt.name AS job_title_name, jt.category, jt.description
FROM partner_company_permission_profiles pcpp
INNER JOIN users u ON pcpp.user_uuid = u.uuid
INNER JOIN job_titles jt ON pcpp.job_title_uuid = jt.uuid
WHERE pcpp.partner_company_uuid = ?
  AND pcpp.state = 'ALLOWED'
  AND (? IS NULL OR u.name LIKE ? OR jt.name LIKE ?)
ORDER BY u.name ASC, pcpp.created_at ASC
LIMIT ? OFFSET ?;
```

### Performance Optimization Indexes
- **Contractor Profiles:** (contractor_uuid, state, user_name)
- **Partner Company Profiles:** (partner_company_uuid, state, user_name)
- **User Search:** (name, state) for keyword filtering
- **Job Title Search:** (name, category) for keyword filtering

## 9. Integration Points

### Internal Service Dependencies
- **ContractorPermissionProfilesService** - Contractor personnel search
- **PartnerCompanyPermissionProfilesService** - Partner company personnel search
- **TongPlacesService** - Construction site validation
- **UsersService** - User entity management
- **JobTitlesService** - Job title information retrieval

### External System Integrations
- **Redis** - Search result caching for performance optimization
- **Audit Service** - Personnel search activity logging

### Downstream Dependencies
- **Approval Line Creation** - Uses search results for approver assignment
- **Permission Management** - Personnel permission state verification
- **Notification Service** - Authorized personnel notification routing

## 10. Performance Considerations

### Optimization Strategies
- **Database Indexing:**
  - Composite indexes on (organization_uuid, state)
  - Covering indexes to avoid additional table lookups
  - Full-text indexes on user names and job titles for keyword search
- **Query Optimization:**
  - Efficient pagination with LIMIT/OFFSET
  - JOIN optimization with proper index utilization
  - Keyword search using LIKE with leading wildcard avoidance
- **Caching Strategy:**
  - Redis caching for frequently searched organizations
  - Cache key: `authorized_persons:{resourceType}:{resourceUUID}:{keyword?}:{page}:{count}`
  - TTL: 30 minutes with cache invalidation on permission changes

### Performance Metrics
- **Target Response Time:** < 300ms for typical personnel search
- **Concurrent Searches:** Supports 200+ simultaneous search operations
- **Cache Hit Rate:** 70%+ for repeated searches
- **Database Query Time:** < 100ms for indexed queries

### Scalability Considerations
- **Read Replicas:** Search queries distributed across read replicas
- **Horizontal Partitioning:** Permission profiles partitioned by organization
- **Search Index Optimization:** Full-text search capabilities for complex requirements

## 11. Security & Compliance

### Access Control Security
- **Role-based Authorization:** Multi-level permission verification
- **Data Isolation:** Organization-specific data access enforcement
- **Search Scope Limitation:** Only authorized personnel within organization scope
- **State-based Filtering:** Only active, allowed personnel returned

### Privacy & Data Protection
- **Data Minimization:** Only necessary personnel information returned
- **User Consent:** Personnel search aligned with user privacy preferences
- **GDPR Compliance:** Right to access and data portability supported

### Audit Trail & Monitoring
- **Search Activity Logging:** All personnel search requests logged with context
- **Access Pattern Analysis:** Unusual search patterns flagged for security review
- **Performance Monitoring:** Search response times and resource utilization tracked
- **Failed Search Attempts:** Security event logging for repeated failed searches

### Rate Limiting & Protection
- **User-based Limits:** 50 personnel searches per minute per user
- **Organization Limits:** 200 searches per minute per organization
- **Global Rate Limiting:** 2,000 search requests per minute system-wide
- **Search Result Limits:** Maximum 100 results per page to prevent data dumping

## 12. Practical Usage & Integration Examples

### Approval Line Creation Workflow
This endpoint is typically used as the first step in approval line creation:

1. **Search Authorized Personnel** (This endpoint)
   ```bash
   GET /v1/approval-lines/search/authorized-person?resourceType=CONTRACTOR&resourceUUID=123e4567...&tongPlaceUUID=550e8400...&page=1&count=10
   ```

2. **Create Approval Line with Selected Personnel**
   ```bash
   POST /v1/approval-lines/550e8400-e29b-41d4-a716-446655440000
   {
     "category": "RISK_ASSESSMENT",
     "name": "위험성평가 승인라인",
     "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
     "approvalItems": [
       {
         "sequenceNo": 1,
         "approvalItemPosition": "FIRST_APPROVER", 
         "userUUID": "user-789e0123-e45b-67c8-d901-234567890abc"
       },
       {
         "sequenceNo": 2,
         "approvalItemPosition": "FINAL_APPROVER",
         "userUUID": "user-abc12345-6789-0def-1234-56789abcdef0"  
       }
     ]
   }
   ```

### Frontend Integration Pattern
```javascript
// Search for authorized personnel
const searchAuthorizedPersons = async (resourceType, resourceUUID, keyword = '') => {
  try {
    const response = await fetch(
      `/v1/approval-lines/search/authorized-person?` +
      `resourceType=${resourceType}&` +
      `resourceUUID=${resourceUUID}&` +
      `tongPlaceUUID=${currentTongPlace.uuid}&` +
      `page=1&count=20&keyword=${encodeURIComponent(keyword)}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    const data = await response.json();
    
    // Handle different response formats based on resourceType
    if (resourceType === 'CONTRACTOR') {
      return data.contractorPermissionProfile || [];
    } else if (resourceType === 'PARTNER_COMPANY') {
      return data.partnerCompanyPermissionProfile || [];
    }
    
    return [];
  } catch (error) {
    console.error('Failed to search authorized personnel:', error);
    throw error;
  }
};

// Usage in approval line creation
const createApprovalLineWithPersonnelSearch = async (category, organizationType, organizationUUID) => {
  // Step 1: Search for authorized personnel
  const authorizedPersons = await searchAuthorizedPersons(organizationType, organizationUUID);
  
  // Step 2: Present selection UI to user
  const selectedPersons = await showPersonnelSelectionDialog(authorizedPersons);
  
  // Step 3: Create approval line with selected personnel
  const approvalLineData = {
    category: category,
    name: `${category} 승인라인`,
    contractorUUID: organizationType === 'CONTRACTOR' ? organizationUUID : undefined,
    partnerCompanyUUID: organizationType === 'PARTNER_COMPANY' ? organizationUUID : undefined,
    approvalItems: selectedPersons.map((person, index) => ({
      sequenceNo: index + 1,
      approvalItemPosition: index === 0 ? 'FIRST_APPROVER' : 
                           index === selectedPersons.length - 1 ? 'FINAL_APPROVER' : 'INTERMEDIATE_APPROVER',
      userUUID: person.userUUID || person.user.uuid
    }))
  };
  
  return await createApprovalLine(approvalLineData);
};
```

### Common Integration Scenarios

**Scenario 1: Risk Assessment Approval Setup**
- Search safety managers and supervisors in contractor organization
- Create approval line with sequential approval workflow
- Assign appropriate approval positions (first, intermediate, final)

**Scenario 2: Multi-organization Approval Chain**
- Search authorized personnel in both contractor and partner companies
- Create separate approval lines for each organization
- Configure pin state for primary approval line

**Scenario 3: Dynamic Approval Assignment**
- Search personnel based on job title categories
- Filter by keyword for specific expertise areas
- Create context-specific approval lines for different document types

### Error Handling Best Practices
```javascript
const handleAuthorizedPersonSearch = async (searchParams) => {
  try {
    const result = await searchAuthorizedPersons(searchParams);
    
    if (!result || result.length === 0) {
      showNotification('No authorized personnel found. Please check permissions or contact administrator.');
      return [];
    }
    
    return result;
  } catch (error) {
    if (error.status === 403) {
      showError('Insufficient permissions to search personnel in this organization.');
    } else if (error.status === 404) {
      showError('Organization not found or no longer accessible.');
    } else if (error.status === 429) {
      showError('Search rate limit exceeded. Please wait before trying again.');
    } else {
      showError('Failed to search authorized personnel. Please try again.');
    }
    
    return [];
  }
};
```

This endpoint serves as the cornerstone of the approval workflow system, enabling efficient discovery and selection of qualified personnel for critical construction site approval processes.