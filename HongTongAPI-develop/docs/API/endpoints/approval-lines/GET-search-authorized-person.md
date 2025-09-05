# GET /approval-lines/search/authorized-person

## Overview
**Critical Life-Safety API** for searching authorized personnel who can serve as approvers in approval lines. This endpoint is essential for establishing proper approval workflows for safety-critical processes including risk assessments, TBM (Tool Box Meetings), safety education, and emergency procedures. Ensures only qualified and authorized personnel can approve safety-related documentation and procedures.

## Technical Specification
- **Controller**: `ApprovalLinesController`
- **Service Methods**: 
  - `contractorPermissionProfilesService.searchContractorPermissionProfile`
  - `partnerCompanyPermissionProfilesService.searchPartnerCompanyPermissionProfile`
- **Route**: `GET /v1/approval-lines/search/authorized-person`
- **Version**: v1

## Authentication & Authorization
- **Authentication**: Required (`JWTUserGuard`)
- **Health Check**: Required (`HealthStatusCheckGuard`)
- **Emergency Siren Guard**: Required (`EmergencySirenGuard`)
- **Authorization**: Role-based access control (`RoleGuard`)
- **Required Roles**:
  - **Contractor**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 0)
  - **PartnerCompany**: `OWNER`, `CO_OWNER` (Hierarchy Strength: 1)
  - **TongPlace**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 2)

## Request Specification

### Query Parameters
```typescript
interface GetApprovalLineAuthorizedPersonQueryDto {
  resourceType: ATTENDANCE_COMPANY_TYPE;  // "CONTRACTOR" | "PARTNER_COMPANY"
  resourceUUID: string;                   // Contractor or Partner Company UUID
  tongPlaceUUID: string;                  // TongPlace UUID
  keyword?: string;                       // Search keyword (optional)
  page?: number;                          // Page number (default: 1)
  count?: number;                         // Items per page (default: 20)
}

enum ATTENDANCE_COMPANY_TYPE {
  CONTRACTOR = "CONTRACTOR",
  PARTNER_COMPANY = "PARTNER_COMPANY"
}
```

### Validation Rules
- `resourceType`: Must be "CONTRACTOR" or "PARTNER_COMPANY"
- `resourceUUID`: Must be valid UUID v4 format
- `tongPlaceUUID`: Must be valid UUID v4 format
- `keyword`: Optional search string (max 1000 characters)
- `page`: Optional positive integer (default: 1)
- `count`: Optional positive integer (default: 20)

## Response Specification

### Success Response (200 OK)
```typescript
interface SearchApprovalLineAuthorizedPersonSuccessResponse {
  contractorPermissionProfile?: Array<ContractorPermissionProfileDefaultSuccessResponse>;
  partnerCompanyPermissionProfile?: Array<PartnerCompanyPermissionProfileDefaultSuccessResponse>;
  count: number;
}

interface ContractorPermissionProfileDefaultSuccessResponse {
  uuid: string;
  name: string;
  phone: string;
  email: string;
  jobTitle: string;
  role: string;                    // Permission role
  state: PermissionStateType;      // ALLOWED | REQUESTED | DISALLOWED
  contractorUUID: string;
  userUUID: string;
  createdAt: Date;
  updatedAt: Date;
}

interface PartnerCompanyPermissionProfileDefaultSuccessResponse {
  uuid: string;
  name: string;
  phone: string;
  email: string;
  jobTitle: string;
  role: string;                    // Permission role
  state: PermissionStateType;      // ALLOWED | REQUESTED | DISALLOWED
  partnerCompanyUUID: string;
  userUUID: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Resource Type Response Logic
- **CONTRACTOR**: Returns `contractorPermissionProfile` array and `count`
- **PARTNER_COMPANY**: Returns `partnerCompanyPermissionProfile` array and `count`
- Only **ALLOWED** state permission profiles are returned (active authorized personnel only)

### Error Responses
- **400 Bad Request**: Invalid resource type, UUID format, or missing required parameters
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Insufficient role permissions for resource access
- **404 Not Found**: Resource (contractor/partner company/TongPlace) does not exist

## Business Logic Flow

### Primary Process
1. **Parameter Validation**
   - Validate resource type (CONTRACTOR or PARTNER_COMPANY)
   - Validate UUIDs and search parameters
   - Set default pagination values

2. **Authorization Check**
   - Verify user has management access to TongPlace
   - Check role permissions across organizational hierarchy
   - Validate user's access to specified resource

3. **Resource-Specific Search**
   - **For CONTRACTOR**: Search contractor permission profiles with ALLOWED state
   - **For PARTNER_COMPANY**: Search partner company permission profiles with ALLOWED state
   - Apply keyword search across name, phone, email, job title fields
   - Filter by active permissions only

4. **Pagination and Response**
   - Apply pagination to search results
   - Return appropriate response structure based on resource type
   - Include total count for pagination UI

## Database Operations

### Contractor Permission Profile Search
```typescript
// Search authorized contractor personnel
const searchContractorPermissionProfileQuery = 
  new GetContractorPermissionProfileQueryDto();
searchContractorPermissionProfileQuery.contractorUUID = query.resourceUUID;
searchContractorPermissionProfileQuery.page = query.page;
searchContractorPermissionProfileQuery.count = query.count;
searchContractorPermissionProfileQuery.state = PERMISSION_STATE.ALLOWED;
searchContractorPermissionProfileQuery.keyword = query.keyword;

const result = await this.contractorPermissionProfilesService
  .searchContractorPermissionProfile(
    searchContractorPermissionProfileQuery,
    false,
    queryRunner
  );
```

### Partner Company Permission Profile Search
```typescript
// Search authorized partner company personnel
const searchPartnerCompanyPermissionProfileQuery = 
  new GetPartnerCompanyPermissionProfileQueryDto();
searchPartnerCompanyPermissionProfileQuery.partnerCompanyUUID = query.resourceUUID;
searchPartnerCompanyPermissionProfileQuery.page = query.page;
searchPartnerCompanyPermissionProfileQuery.count = query.count;
searchPartnerCompanyPermissionProfileQuery.state = PERMISSION_STATE.ALLOWED;
searchPartnerCompanyPermissionProfileQuery.keyword = query.keyword;

const result = await this.partnerCompanyPermissionProfilesService
  .searchPartnerCompanyPermissionProfile(
    searchPartnerCompanyPermissionProfileQuery,
    queryRunner
  );
```

### Data Access Pattern
- **Tables**: `contractor_permission_profiles`, `partner_company_permission_profiles`
- **Query Type**: Filtered search with pagination
- **Indexes**: `resourceUUID`, `state`, text search indexes on name/phone/email
- **Transaction**: MySQL query runner for data consistency

## Dependencies

### Internal Services
- `ContractorPermissionProfilesService`: Contractor authorization management
- `PartnerCompanyPermissionProfilesService`: Partner company authorization management
- `RoleGuard`: Multi-level authorization validation
- `EmergencySirenGuard`: Emergency state validation

### External Dependencies
- **MySQL**: Permission profile and authorization data storage
- **Redis**: Authentication session and role caching
- **Emergency Siren System**: Integration for emergency-aware approval processes

## Security Considerations

### Authorization Security
- Only personnel with ALLOWED permission state are returned
- Role-based filtering ensures proper organizational access control
- Cross-organizational data access prevention through resource validation

### Approval Process Security
- Ensures only qualified personnel can be assigned as approvers
- Prevents unauthorized individuals from being included in safety approval processes
- Maintains audit trail of who can approve safety-critical procedures

### Data Protection
- Personal information (phone, email) protected by role permissions
- Search functionality restricted to authorized managers
- Permission state filtering prevents access to pending/rejected profiles

## Performance Characteristics

### Search Optimization
- **Indexed Searches**: Optimized text search on name, phone, email fields
- **Permission State Filtering**: Efficient filtering on ALLOWED state only
- **Pagination**: Controlled result set sizes for performance

### Caching Strategy
- **Permission Profiles**: Short-term caching of authorized personnel lists
- **Role Validation**: Cached role permission checks
- **Resource Access**: Cached organizational hierarchy validations

## Usage Examples

### cURL Request - Search Contractor Personnel
```bash
curl -X GET \
  "https://api.hongtong.com/v1/approval-lines/search/authorized-person?resourceType=CONTRACTOR&resourceUUID=12345678-1234-1234-1234-123456789abc&tongPlaceUUID=87654321-4321-4321-4321-cba987654321&keyword=김&page=1&count=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### cURL Request - Search Partner Company Personnel
```bash
curl -X GET \
  "https://api.hongtong.com/v1/approval-lines/search/authorized-person?resourceType=PARTNER_COMPANY&resourceUUID=abcdef12-3456-7890-abcd-ef1234567890&tongPlaceUUID=87654321-4321-4321-4321-cba987654321&keyword=안전&page=1&count=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### TypeScript Client
```typescript
interface AuthorizedPersonSearchRequest {
  resourceType: 'CONTRACTOR' | 'PARTNER_COMPANY';
  resourceUUID: string;
  tongPlaceUUID: string;
  keyword?: string;
  page?: number;
  count?: number;
}

async function searchAuthorizedPersonnel(
  request: AuthorizedPersonSearchRequest
): Promise<SearchApprovalLineAuthorizedPersonSuccessResponse> {
  const queryParams = new URLSearchParams({
    resourceType: request.resourceType,
    resourceUUID: request.resourceUUID,
    tongPlaceUUID: request.tongPlaceUUID,
    ...(request.keyword && { keyword: request.keyword }),
    ...(request.page && { page: request.page.toString() }),
    ...(request.count && { count: request.count.toString() })
  });
  
  const response = await fetch(
    `/v1/approval-lines/search/authorized-person?${queryParams}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  if (!response.ok) {
    throw new Error(`Authorized person search failed: ${response.status}`);
  }
  
  return await response.json();
}

// Approval line management integration
class ApprovalLineManager {
  async loadAuthorizedPersonnel(
    resourceType: 'CONTRACTOR' | 'PARTNER_COMPANY',
    resourceUUID: string,
    tongPlaceUUID: string
  ) {
    try {
      const result = await searchAuthorizedPersonnel({
        resourceType,
        resourceUUID,
        tongPlaceUUID,
        page: 1,
        count: 50
      });
      
      const personnel = resourceType === 'CONTRACTOR' 
        ? result.contractorPermissionProfile || []
        : result.partnerCompanyPermissionProfile || [];
      
      console.log(`Found ${personnel.length} authorized personnel for approval line`);
      return this.formatPersonnelForApprovalLine(personnel);
    } catch (error) {
      console.error('Failed to load authorized personnel:', error);
      throw error;
    }
  }
  
  private formatPersonnelForApprovalLine(personnel: any[]) {
    return personnel.map(person => ({
      userUUID: person.userUUID,
      name: person.name,
      jobTitle: person.jobTitle,
      role: person.role,
      canApproveRiskAssessment: this.canApproveRiskAssessment(person.role),
      canApproveTBM: this.canApproveTBM(person.role),
      canApproveSafetyEducation: this.canApproveSafetyEducation(person.role)
    }));
  }
  
  private canApproveRiskAssessment(role: string): boolean {
    return ['OWNER', 'CO_OWNER', 'MANAGER'].includes(role);
  }
  
  private canApproveTBM(role: string): boolean {
    return ['OWNER', 'CO_OWNER', 'MANAGER'].includes(role);
  }
  
  private canApproveSafetyEducation(role: string): boolean {
    return ['OWNER', 'CO_OWNER', 'MANAGER'].includes(role);
  }
}
```

### Response Example - Contractor Personnel
```json
{
  "contractorPermissionProfile": [
    {
      "uuid": "profile-uuid-1234-5678-9abc-def012345678",
      "name": "김안전",
      "phone": "010-1234-5678",
      "email": "safety.kim@abc-construction.com",
      "jobTitle": "안전관리자",
      "role": "MANAGER",
      "state": "ALLOWED",
      "contractorUUID": "12345678-1234-1234-1234-123456789abc",
      "userUUID": "user-uuid-1234-5678-9abc-def012345678",
      "createdAt": "2024-08-20T09:00:00.000Z",
      "updatedAt": "2024-08-22T15:30:00.000Z"
    },
    {
      "uuid": "profile-uuid-2345-6789-abcd-ef0123456789",
      "name": "박현장",
      "phone": "010-2345-6789",
      "email": "site.park@abc-construction.com",
      "jobTitle": "현장소장",
      "role": "OWNER",
      "state": "ALLOWED",
      "contractorUUID": "12345678-1234-1234-1234-123456789abc",
      "userUUID": "user-uuid-2345-6789-abcd-ef0123456789",
      "createdAt": "2024-08-18T10:00:00.000Z",
      "updatedAt": "2024-08-23T11:45:00.000Z"
    }
  ],
  "count": 2
}
```

### Response Example - Partner Company Personnel
```json
{
  "partnerCompanyPermissionProfile": [
    {
      "uuid": "profile-uuid-3456-789a-bcde-f01234567890",
      "name": "이협력",
      "phone": "010-3456-7890",
      "email": "cooperation.lee@xyz-partner.com",
      "jobTitle": "작업반장",
      "role": "MANAGER",
      "state": "ALLOWED",
      "partnerCompanyUUID": "abcdef12-3456-7890-abcd-ef1234567890",
      "userUUID": "user-uuid-3456-789a-bcde-f01234567890",
      "createdAt": "2024-08-19T14:00:00.000Z",
      "updatedAt": "2024-08-24T08:30:00.000Z"
    }
  ],
  "count": 1
}
```

## Safety Compliance Notes

### Life-Safety Criticality
- **Approval Authority**: Ensures only qualified personnel can approve safety-critical procedures
- **Safety Governance**: Establishes proper approval hierarchies for risk assessments and safety measures
- **Regulatory Compliance**: Supports workplace safety approval requirements

### Approval Process Integration
- **Risk Assessment Approval**: Critical for identifying authorized personnel for risk assessment approvals
- **TBM Approval**: Essential for Tool Box Meeting approval workflow setup
- **Safety Education Approval**: Ensures proper authorization for safety training approvals
- **Emergency Procedure Approval**: Supports emergency response plan authorization

### Quality Assurance
- **Permission Validation**: Only ALLOWED state personnel can be selected as approvers
- **Role Verification**: Ensures appropriate management levels for different approval types
- **Organizational Integrity**: Maintains proper approval authority within organizational structure

## Approval Line Workflow Integration

### Typical Integration Pattern
```typescript
// Complete approval line setup workflow
class ApprovalLineSetupWizard {
  async setupRiskAssessmentApprovalLine(
    tongPlaceUUID: string,
    contractorUUID: string
  ) {
    // 1. Search authorized personnel
    const authorizedPersonnel = await searchAuthorizedPersonnel({
      resourceType: 'CONTRACTOR',
      resourceUUID: contractorUUID,
      tongPlaceUUID,
      keyword: ''
    });
    
    // 2. Filter personnel by approval capability
    const riskAssessmentApprovers = (authorizedPersonnel.contractorPermissionProfile || [])
      .filter(person => this.canApproveRiskAssessment(person.role));
    
    // 3. Create approval line with selected personnel
    if (riskAssessmentApprovers.length > 0) {
      await this.createApprovalLine({
        category: 'RISK_ASSESSMENT',
        name: '위험성평가 결재라인',
        approvers: riskAssessmentApprovers.slice(0, 3), // Max 3 approvers
        tongPlaceUUID
      });
    }
  }
  
  async setupEmergencyApprovalLine(
    tongPlaceUUID: string,
    contractorUUID: string,
    partnerCompanyUUIDs: string[]
  ) {
    const allApprovers = [];
    
    // Add contractor approvers
    const contractorPersonnel = await searchAuthorizedPersonnel({
      resourceType: 'CONTRACTOR',
      resourceUUID: contractorUUID,
      tongPlaceUUID
    });
    allApprovers.push(...(contractorPersonnel.contractorPermissionProfile || []));
    
    // Add partner company approvers
    for (const partnerCompanyUUID of partnerCompanyUUIDs) {
      const partnerPersonnel = await searchAuthorizedPersonnel({
        resourceType: 'PARTNER_COMPANY',
        resourceUUID: partnerCompanyUUID,
        tongPlaceUUID
      });
      allApprovers.push(...(partnerPersonnel.partnerCompanyPermissionProfile || []));
    }
    
    // Create emergency approval line with cross-organizational approvers
    await this.createEmergencyApprovalLine(allApprovers, tongPlaceUUID);
  }
}
```

## Error Handling

### Search-Specific Errors
- Resource type validation with clear error messages
- UUID format validation for all resource identifiers
- Keyword length validation and sanitization
- Permission state filtering error handling

### Authorization Errors
- Clear messaging for insufficient permissions
- Resource access validation across organizational boundaries
- Emergency siren state compatibility checks

---

**Status**: ✅ Verified  
**Priority**: Critical - Life Safety System  
**Last Updated**: 2024-08-24  
**API Version**: v1