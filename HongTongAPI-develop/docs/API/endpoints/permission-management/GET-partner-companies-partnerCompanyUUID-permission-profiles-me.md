# GET /v1/employee-feedback/partner-companies/{partnerCompanyUUID}/permission-profiles/me

## Overview
**Endpoint**: `GET /v1/employee-feedback/partner-companies/{partnerCompanyUUID}/permission-profiles/me`  
**Method**: GET  
**Authentication**: Required (JWT User Token)  
**Authorization**: Role-based access control with partner company permissions

## Description
Retrieves the current authenticated user's permission profile within a specific partner company organization. This endpoint enables secure multi-organizational access control for construction projects involving multiple partner companies, ensuring users can access their partner company-specific roles and permissions for critical operations.

## Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | string | Yes | Unique identifier of the partner company organization |

## Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer JWT token |
| `Content-Type` | string | No | application/json |

## Security Requirements
- **Authentication**: Valid JWT user token required
- **Role Guards**: Multi-level role validation:
  - Partner company-level permissions verified
  - User must have valid partner company association
  - Health status and emergency siren compliance checks
- **Korean Privacy Law Compliance**: Full 개인정보보호법 compliance

## Role-Based Access Control Framework
- **Partner Company Access**: User must be associated with the specified partner company
- **Multi-Organizational Security**: Isolated permission systems per partner company
- **Hierarchical Permission Model**: OWNER > CO_OWNER > MANAGER > COMMON_MEMBER > VIEWER

## Response Format

### Success Response (200 OK)
```json
{
  "partnerCompanyPermissionProfile": {
    "uuid": "partner-company-profile-uuid",
    "userUUID": "user-uuid",
    "partnerCompanyUUID": "partner-company-uuid",
    "role": "OWNER|CO_OWNER|MANAGER|COMMON_MEMBER|VIEWER",
    "permissions": ["READ", "WRITE", "MANAGE", "APPROVE"],
    "state": "ALLOWED|REQUESTED|DENIED",
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-20T14:30:00Z",
    "isActive": true,
    "profileData": {
      "userName": "협력사 사용자명",
      "jobTitleUUID": "job-title-uuid",
      "teamUUID": "partner-team-uuid",
      "phone": "+821098765432",
      "isIncludeAttendanceAggregation": true,
      "specializations": ["ELECTRICAL", "PLUMBING", "STRUCTURAL"],
      "certifications": ["ISO_9001", "SAFETY_CERTIFICATION"]
    },
    "partnerCompany": {
      "uuid": "partner-company-uuid",
      "name": "협력업체명",
      "businessNumber": "987-65-43210",
      "timeZoneLocale": "Asia/Seoul",
      "companyType": "SUBCONTRACTOR",
      "parentContractor": {
        "uuid": "parent-contractor-uuid",
        "name": "원도급 건설회사"
      }
    },
    "projectAssignments": [
      {
        "tongPlaceUUID": "tong-place-uuid",
        "tongPlaceName": "현장명",
        "role": "PARTNER_COMPANY_MANAGER",
        "startDate": "2024-01-01",
        "endDate": "2024-12-31"
      }
    ]
  }
}
```

### Error Responses

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access - invalid or expired token",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Not exist valid Contractor & PartnerCompany Permission for access",
  "error": "Forbidden",
  "details": "User lacks necessary partner company permissions"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Partner company permission profile not found",
  "error": "Not Found"
}
```

## Korean Construction Industry Compliance

### 건설산업기본법 (Construction Industry Fundamental Act)
- **Subcontractor Registration**: Validates partner company registration status
- **Qualification Verification**: Ensures proper construction industry qualifications
- **Multi-Tier Contractor System**: Supports complex contractor-subcontractor relationships

### 개인정보보호법 (Personal Information Protection Act)
- **Data Segregation**: Partner company data isolated from other organizations
- **Consent Management**: Explicit consent tracking for cross-organization data sharing
- **Audit Trail**: Comprehensive logging of all permission profile access

### 산업안전보건법 (Occupational Safety and Health Act)
- **Safety Compliance**: Integration with safety protocol systems
- **Emergency Response**: Connected to emergency siren and evacuation systems
- **Worker Safety**: Ensures proper safety clearance for construction site access

## Business Logic

### Permission Resolution Process
1. **Token Validation**: JWT token validated and user identity extracted
2. **Partner Company Association**: Verifies user's association with specified partner company
3. **Role Hierarchy Check**: Applies hierarchical role-based access control
4. **Project Assignment Validation**: Validates current project assignments and access levels
5. **Cross-Company Permission**: Checks for parent contractor permissions if applicable
6. **Data Filtering**: Returns only authorized data based on user's role and permissions

### Multi-Company Construction Project Support
- **Nested Permissions**: Support for contractor → partner company → subcontractor hierarchies
- **Project-Specific Roles**: Different roles possible across different construction projects
- **Temporary Access**: Support for time-limited project-based access

## Advanced Security Features

### Multi-Organizational Data Isolation
```typescript
interface PartnerCompanySecurityContext {
  userUUID: string;
  partnerCompanyUUID: string;
  parentContractorUUID?: string;
  projectAssignments: ProjectAssignment[];
  effectivePermissions: Permission[];
  securityClearance: SecurityLevel;
}
```

### Cross-Company Permission Inheritance
- **Parent Contractor Rights**: Some permissions inherited from parent contractor
- **Project-Specific Override**: Project-level permissions can override company-level permissions
- **Emergency Access**: Emergency situations provide temporary elevated access

## Usage Examples

### Basic Partner Company Profile Access
```bash
curl -X GET \
  "https://api.hongtong.com/v1/employee-feedback/partner-companies/87654321-dcba-hgfe-lkji-210987654321/permission-profiles/me" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json"
```

### React/TypeScript Integration
```typescript
interface PartnerCompanyProfile {
  partnerCompanyPermissionProfile: {
    uuid: string;
    userUUID: string;
    partnerCompanyUUID: string;
    role: 'OWNER' | 'CO_OWNER' | 'MANAGER' | 'COMMON_MEMBER' | 'VIEWER';
    permissions: string[];
    state: 'ALLOWED' | 'REQUESTED' | 'DENIED';
    profileData: {
      userName: string;
      jobTitleUUID: string;
      teamUUID: string;
      phone: string;
      specializations: string[];
      certifications: string[];
    };
    partnerCompany: {
      uuid: string;
      name: string;
      businessNumber: string;
      companyType: string;
    };
  };
}

const usePartnerCompanyProfile = (partnerCompanyUUID: string) => {
  const [profile, setProfile] = useState<PartnerCompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          `/v1/employee-feedback/partner-companies/${partnerCompanyUUID}/permission-profiles/me`,
          {
            headers: {
              'Authorization': `Bearer ${getAuthToken()}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch profile: ${response.statusText}`);
        }

        const data = await response.json();
        setProfile(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [partnerCompanyUUID]);

  return { profile, loading, error };
};
```

### Python Integration Example
```python
import requests
from typing import Optional, Dict, Any

class PartnerCompanyPermissionAPI:
    def __init__(self, base_url: str, auth_token: str):
        self.base_url = base_url.rstrip('/')
        self.auth_token = auth_token
        self.session = requests.Session()
        self.session.headers.update({
            'Authorization': f'Bearer {auth_token}',
            'Content-Type': 'application/json'
        })
    
    def get_my_permission_profile(self, partner_company_uuid: str) -> Optional[Dict[str, Any]]:
        """
        한국 건설업체 협력사 권한 프로필 조회
        
        Args:
            partner_company_uuid: 협력사 UUID
            
        Returns:
            협력사 권한 프로필 데이터 또는 None
        """
        try:
            endpoint = f"{self.base_url}/v1/employee-feedback/partner-companies/{partner_company_uuid}/permission-profiles/me"
            response = self.session.get(endpoint)
            
            if response.status_code == 200:
                return response.json()
            elif response.status_code == 403:
                print(f"권한 없음: 협력사 {partner_company_uuid}에 대한 접근 권한이 없습니다.")
                return None
            elif response.status_code == 404:
                print(f"프로필 없음: 협력사 {partner_company_uuid}에서 사용자 프로필을 찾을 수 없습니다.")
                return None
            else:
                print(f"API 호출 실패: {response.status_code} - {response.text}")
                return None
                
        except requests.exceptions.RequestException as e:
            print(f"네트워크 오류: {e}")
            return None
```

## Construction Industry Integration

### Multi-Tier Contractor System Support
- **원도급업체 (Primary Contractor)**: Main construction company
- **협력업체 (Partner Company)**: Specialized subcontractors
- **하청업체 (Sub-subcontractors)**: Third-tier specialized companies

### Project-Based Permission Management
```json
{
  "projectContext": {
    "constructionType": "APARTMENT_COMPLEX|OFFICE_BUILDING|INFRASTRUCTURE",
    "safetyLevel": "HIGH|MEDIUM|LOW",
    "environmentalRequirements": ["DUST_CONTROL", "NOISE_REDUCTION"],
    "specialPermissions": ["CRANE_OPERATION", "ELECTRICAL_WORK", "STRUCTURAL_MODIFICATION"]
  }
}
```

## Emergency and Safety Integration

### Emergency Protocol Integration
- **Emergency Siren System**: Automatic notification during safety incidents
- **Evacuation Procedures**: Role-based evacuation responsibilities
- **Safety Compliance**: Integration with Korean occupational safety requirements

### Health Status Monitoring
- **Daily Health Checks**: Integration with health monitoring systems
- **COVID-19 Compliance**: Health status verification for site access
- **Medical Emergency Response**: Automatic emergency contact and medical information access

## Performance and Monitoring

### Response Time Requirements
- **Target Response Time**: < 200ms
- **99th Percentile**: < 500ms
- **Availability**: 99.9% uptime SLA

### Monitoring and Alerting
- **Permission Profile Access**: Real-time monitoring of permission access patterns
- **Security Incidents**: Automatic alerting for unauthorized access attempts
- **Compliance Reporting**: Daily compliance reports for regulatory requirements

## Rate Limiting and Throttling
- **Standard Rate Limit**: 100 requests per minute per user
- **Burst Allowance**: 15 requests per 10-second window
- **Partner Company Limits**: Higher limits for partner company administrators

## API Versioning and Backward Compatibility
- **Current Version**: v1
- **Deprecation Policy**: 6-month notice for breaking changes
- **Backward Compatibility**: Maintained for 2 major versions

---

## Related Endpoints
- [GET Contractor Permission Profile Me](./GET-contractors-contractorUUID-permission-profiles-me.md)
- [GET TongPlace Permission Profile Me](./GET-tong-places-tongPlaceUUID-permission-profiles-me.md)
- [PATCH Partner Company Permissions Management](./PATCH-partner-company-permissions-manage-partnerCompanyUUID.md)

## Status
✅ **PRODUCTION READY** - Fully implemented with Korean construction industry compliance and multi-organizational security features