# PATCH /v1/tong-place-permissions/manage/{tongPlaceUUID}

## Overview
**Endpoint**: `PATCH /v1/tong-place-permissions/manage/{tongPlaceUUID}`  
**Method**: PATCH  
**Authentication**: Required (JWT User Token)  
**Authorization**: Multi-level role-based access control with hierarchical permissions

## Description
Manages and updates user permissions within a specific TongPlace (construction site). This endpoint provides comprehensive permission management capabilities for multi-organizational construction projects, supporting complex hierarchical permission structures where contractors, partner companies, and site-specific roles interact. Essential for maintaining secure access control across Korean construction sites.

## Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string | Yes | Unique identifier of the TongPlace (construction site) |

## Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer JWT token |
| `Content-Type` | string | Yes | application/json |

## Request Body
```json
{
  "userUUID": "target-user-uuid",
  "userName": "사용자명",
  "role": "OWNER|CO_OWNER|MANAGER|COMMON_MEMBER|VIEWER",
  "jobTitleUUID": "job-title-uuid",
  "teamUUID": "team-uuid",
  "phone": "+821012345678",
  "permissionState": "ALLOWED|REQUESTED|DENIED",
  "isIncludeAttendanceAggregation": true,
  "specialPermissions": [
    "EQUIPMENT_OPERATION",
    "SAFETY_MANAGEMENT",
    "DOCUMENT_APPROVAL",
    "EMERGENCY_RESPONSE"
  ],
  "accessZones": [
    "CONSTRUCTION_AREA",
    "OFFICE_AREA",
    "RESTRICTED_ZONE"
  ],
  "temporaryAccess": {
    "startDate": "2024-01-15T09:00:00Z",
    "endDate": "2024-12-31T18:00:00Z",
    "reason": "PROJECT_ASSIGNMENT"
  }
}
```

## Security Requirements

### Multi-Level Authorization
- **JWT Authentication**: Valid user token required
- **Health Status Check**: Health status verification
- **Emergency Siren Guard**: Emergency protocol compliance
- **Hierarchical Role Guard**: Multi-organizational permission validation

### Role-Based Permission Management
```typescript
interface TongPlacePermissionHierarchy {
  // Direct TongPlace permissions (highest priority)
  tongPlacePermissions?: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'];
    hierarchyStrength: 2; // Highest priority
  };
  
  // Partner Company permissions (medium priority)
  partnerCompanyPermissions?: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'];
    hierarchyStrength: 1;
  };
  
  // Contractor permissions (lowest priority but still valid)
  contractorPermissions?: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'];
    hierarchyStrength: 0;
  };
}
```

### Management Authority Matrix
| Requester Role | Can Manage Roles |
|----------------|------------------|
| **OWNER** | All roles (OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER) |
| **CO_OWNER** | CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER |
| **MANAGER** | COMMON_MEMBER, VIEWER |

## Response Format

### Success Response (200 OK)
```json
{
  "tongPlacePermission": {
    "uuid": "permission-uuid",
    "userUUID": "target-user-uuid",
    "tongPlaceUUID": "tong-place-uuid",
    "role": "MANAGER",
    "state": "ALLOWED",
    "permissions": [
      "SITE_ACCESS",
      "TEAM_MANAGEMENT",
      "DOCUMENT_REVIEW"
    ],
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-20T14:30:00Z",
    "providerUUID": "requester-user-uuid",
    "specialPermissions": [
      "EQUIPMENT_OPERATION",
      "SAFETY_MANAGEMENT"
    ]
  },
  "tongPlacePermissionProfile": {
    "uuid": "profile-uuid",
    "userUUID": "target-user-uuid",
    "tongPlaceUUID": "tong-place-uuid",
    "userName": "김현장",
    "jobTitleUUID": "job-title-uuid",
    "teamUUID": "team-uuid",
    "phone": "+821012345678",
    "state": "ALLOWED",
    "isIncludeAttendanceAggregation": true,
    "accessZones": [
      "CONSTRUCTION_AREA",
      "OFFICE_AREA"
    ],
    "safetyRequirements": [
      "HELMET",
      "VEST",
      "SAFETY_BOOTS"
    ],
    "emergencyContact": {
      "name": "비상연락처",
      "phone": "+821098765432",
      "relation": "SPOUSE"
    }
  },
  "profile": {
    "uuid": "user-profile-uuid",
    "userUUID": "target-user-uuid",
    "name": "김현장",
    "phone": "+821012345678",
    "updatedAt": "2024-01-20T14:30:00Z"
  },
  "isIncludeAttendanceAggregation": true
}
```

### Error Responses

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access - authentication required",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Insufficient Authority
```json
{
  "statusCode": 403,
  "message": "is beyond authority for manage tong place permission",
  "error": "Forbidden",
  "details": {
    "requesterRole": "MANAGER",
    "targetRole": "OWNER",
    "reason": "Cannot manage users with higher or equal authority"
  }
}
```

#### 403 Forbidden - No Valid Permissions
```json
{
  "statusCode": 403,
  "message": "Not exist valid Contractor & PartnerCompany & TongPlace Permission for manage tong place permissions",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "TongPlace or user not found",
  "error": "Not Found"
}
```

## Korean Construction Industry Compliance

### 건설기술진흥법 (Construction Technology Promotion Act)
- **기술자 권한 관리**: Technical personnel authority management
- **현장 책임자 지정**: Site supervisor designation compliance
- **품질관리 권한**: Quality management authority allocation

### 산업안전보건법 (Occupational Safety and Health Act)
- **안전관리자 권한**: Safety manager authority assignment
- **현장 출입 통제**: Site access control management
- **안전교육 관리 권한**: Safety training management authority

### 건설산업기본법 (Construction Industry Fundamental Act)
- **하도급 관리 권한**: Subcontractor management authority
- **현장 관리 책임**: Site management responsibility allocation
- **품질 및 안전 권한 위임**: Quality and safety authority delegation

## Advanced Permission Management Features

### Hierarchical Permission Inheritance
```typescript
interface PermissionInheritanceRules {
  // If user has contractor OWNER role and no direct TongPlace permissions
  contractorOwnerInheritance: {
    inheritsFromContractor: true;
    maxInheritedRole: "MANAGER";
    requiresApproval: false;
  };
  
  // If user has partner company OWNER role
  partnerCompanyOwnerInheritance: {
    inheritsFromPartnerCompany: true;
    maxInheritedRole: "MANAGER";
    requiresApproval: true;
    approvalRequired: ["TONG_PLACE_OWNER", "CONTRACTOR_OWNER"];
  };
  
  // Emergency access permissions
  emergencyAccess: {
    temporaryElevation: true;
    maxDuration: "24_HOURS";
    requiresIncidentId: true;
  };
}
```

### Dynamic Permission Resolution Algorithm
1. **Authority Validation**: Verify requester has authority to manage target user
2. **Organization Hierarchy Check**: Validate organizational relationships
3. **Role Compatibility**: Ensure role assignment is compatible with user's organization
4. **Safety Compliance**: Verify safety and certification requirements
5. **Attendance Integration**: Update attendance role data if permissions change
6. **Audit Trail**: Log all permission changes for compliance

## Usage Examples

### Basic Permission Management
```bash
curl -X PATCH \
  "https://api.hongtong.com/v1/tong-place-permissions/manage/11111111-aaaa-bbbb-cccc-111111111111" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "userUUID": "target-user-uuid",
    "userName": "김현장매니저",
    "role": "MANAGER",
    "jobTitleUUID": "job-title-uuid",
    "teamUUID": "team-uuid", 
    "phone": "+821012345678",
    "permissionState": "ALLOWED",
    "isIncludeAttendanceAggregation": true,
    "specialPermissions": ["EQUIPMENT_OPERATION", "SAFETY_MANAGEMENT"],
    "accessZones": ["CONSTRUCTION_AREA", "OFFICE_AREA"]
  }'
```

### React Permission Management Component
```typescript
interface TongPlacePermissionManagementProps {
  tongPlaceUUID: string;
  currentUserRole: string;
  onPermissionUpdate: (result: any) => void;
}

const TongPlacePermissionManagement: React.FC<TongPlacePermissionManagementProps> = ({
  tongPlaceUUID,
  currentUserRole,
  onPermissionUpdate
}) => {
  const [permissionForm, setPermissionForm] = useState({
    userUUID: '',
    userName: '',
    role: 'COMMON_MEMBER' as const,
    phone: '',
    specialPermissions: [] as string[],
    accessZones: [] as string[]
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const manageableRoles = useMemo(() => {
    switch (currentUserRole) {
      case 'OWNER':
        return ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'];
      case 'CO_OWNER':
        return ['CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'];
      case 'MANAGER':
        return ['COMMON_MEMBER', 'VIEWER'];
      default:
        return [];
    }
  }, [currentUserRole]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/v1/tong-place-permissions/manage/${tongPlaceUUID}`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${getAuthToken()}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...permissionForm,
            permissionState: 'ALLOWED',
            isIncludeAttendanceAggregation: true
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '권한 관리에 실패했습니다');
      }

      const result = await response.json();
      onPermissionUpdate(result);
      
      // Reset form
      setPermissionForm({
        userUUID: '',
        userName: '',
        role: 'COMMON_MEMBER',
        phone: '',
        specialPermissions: [],
        accessZones: []
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="permission-management-form">
      <h3>현장 권한 관리</h3>
      
      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <div className="form-group">
        <label>사용자 UUID</label>
        <input
          type="text"
          value={permissionForm.userUUID}
          onChange={(e) => setPermissionForm(prev => ({ ...prev, userUUID: e.target.value }))}
          required
        />
      </div>

      <div className="form-group">
        <label>사용자명</label>
        <input
          type="text"
          value={permissionForm.userName}
          onChange={(e) => setPermissionForm(prev => ({ ...prev, userName: e.target.value }))}
          required
        />
      </div>

      <div className="form-group">
        <label>역할</label>
        <select
          value={permissionForm.role}
          onChange={(e) => setPermissionForm(prev => ({ ...prev, role: e.target.value as any }))}
        >
          {manageableRoles.map(role => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>연락처</label>
        <input
          type="tel"
          value={permissionForm.phone}
          onChange={(e) => setPermissionForm(prev => ({ ...prev, phone: e.target.value }))}
          placeholder="+821012345678"
        />
      </div>

      <div className="form-group">
        <label>특별 권한</label>
        <div className="checkbox-group">
          {['EQUIPMENT_OPERATION', 'SAFETY_MANAGEMENT', 'DOCUMENT_APPROVAL', 'EMERGENCY_RESPONSE'].map(permission => (
            <label key={permission} className="checkbox-label">
              <input
                type="checkbox"
                checked={permissionForm.specialPermissions.includes(permission)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setPermissionForm(prev => ({
                      ...prev,
                      specialPermissions: [...prev.specialPermissions, permission]
                    }));
                  } else {
                    setPermissionForm(prev => ({
                      ...prev,
                      specialPermissions: prev.specialPermissions.filter(p => p !== permission)
                    }));
                  }
                }}
              />
              {permission}
            </label>
          ))}
        </div>
      </div>

      <button type="submit" disabled={loading}>
        {loading ? '처리 중...' : '권한 업데이트'}
      </button>
    </form>
  );
};
```

### Python Enterprise Permission Management
```python
import requests
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from enum import Enum

class TongPlaceRole(Enum):
    OWNER = "OWNER"
    CO_OWNER = "CO_OWNER"
    MANAGER = "MANAGER"
    COMMON_MEMBER = "COMMON_MEMBER"
    VIEWER = "VIEWER"

class PermissionState(Enum):
    ALLOWED = "ALLOWED"
    REQUESTED = "REQUESTED"
    DENIED = "DENIED"

class TongPlacePermissionManager:
    def __init__(self, base_url: str, auth_token: str):
        self.base_url = base_url.rstrip('/')
        self.auth_token = auth_token
        self.session = requests.Session()
        self.session.headers.update({
            'Authorization': f'Bearer {auth_token}',
            'Content-Type': 'application/json'
        })
    
    def manage_user_permission(
        self,
        tong_place_uuid: str,
        user_uuid: str,
        user_name: str,
        role: TongPlaceRole,
        phone: Optional[str] = None,
        job_title_uuid: Optional[str] = None,
        team_uuid: Optional[str] = None,
        special_permissions: Optional[List[str]] = None,
        access_zones: Optional[List[str]] = None,
        include_attendance_aggregation: bool = True
    ) -> Optional[Dict[str, Any]]:
        """
        TongPlace(현장) 사용자 권한 관리
        
        Args:
            tong_place_uuid: 현장 UUID
            user_uuid: 대상 사용자 UUID
            user_name: 사용자명
            role: 부여할 역할
            phone: 연락처
            job_title_uuid: 직책 UUID
            team_uuid: 팀 UUID
            special_permissions: 특별 권한 목록
            access_zones: 접근 가능 구역 목록
            include_attendance_aggregation: 출근 집계 포함 여부
            
        Returns:
            업데이트된 권한 정보 또는 None
        """
        try:
            endpoint = f"{self.base_url}/v1/tong-place-permissions/manage/{tong_place_uuid}"
            
            payload = {
                "userUUID": user_uuid,
                "userName": user_name,
                "role": role.value,
                "permissionState": PermissionState.ALLOWED.value,
                "isIncludeAttendanceAggregation": include_attendance_aggregation
            }
            
            # 선택적 필드 추가
            if phone:
                payload["phone"] = phone
            if job_title_uuid:
                payload["jobTitleUUID"] = job_title_uuid
            if team_uuid:
                payload["teamUUID"] = team_uuid
            if special_permissions:
                payload["specialPermissions"] = special_permissions
            if access_zones:
                payload["accessZones"] = access_zones
            
            response = self.session.patch(endpoint, json=payload)
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 권한 업데이트 성공: {user_name} ({role.value})")
                return result
                
            elif response.status_code == 403:
                error_data = response.json()
                if "beyond authority" in error_data.get('message', ''):
                    print(f"❌ 권한 부족: 더 높은 권한을 가진 사용자의 권한을 수정할 수 없습니다")
                else:
                    print(f"❌ 접근 권한 없음: {error_data.get('message', '알 수 없는 오류')}")
                return None
                
            elif response.status_code == 404:
                print(f"❌ 현장 또는 사용자를 찾을 수 없습니다: {tong_place_uuid}")
                return None
            else:
                print(f"❌ API 호출 실패: {response.status_code} - {response.text}")
                return None
                
        except requests.exceptions.RequestException as e:
            print(f"❌ 네트워크 오류: {e}")
            return None
    
    def batch_manage_permissions(
        self,
        tong_place_uuid: str,
        users: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        여러 사용자의 권한을 일괄 관리
        
        Args:
            tong_place_uuid: 현장 UUID
            users: 사용자 정보 목록
            
        Returns:
            처리 결과 요약
        """
        results = {
            'success': [],
            'failed': [],
            'summary': {}
        }
        
        for user_info in users:
            result = self.manage_user_permission(
                tong_place_uuid=tong_place_uuid,
                user_uuid=user_info['userUUID'],
                user_name=user_info['userName'],
                role=TongPlaceRole(user_info['role']),
                phone=user_info.get('phone'),
                job_title_uuid=user_info.get('jobTitleUUID'),
                team_uuid=user_info.get('teamUUID'),
                special_permissions=user_info.get('specialPermissions'),
                access_zones=user_info.get('accessZones')
            )
            
            if result:
                results['success'].append({
                    'userUUID': user_info['userUUID'],
                    'userName': user_info['userName'],
                    'role': user_info['role'],
                    'result': result
                })
            else:
                results['failed'].append({
                    'userUUID': user_info['userUUID'],
                    'userName': user_info['userName'],
                    'role': user_info['role'],
                    'error': 'Permission management failed'
                })
        
        results['summary'] = {
            'total': len(users),
            'success_count': len(results['success']),
            'failed_count': len(results['failed']),
            'success_rate': len(results['success']) / len(users) * 100 if users else 0
        }
        
        return results

# 사용 예시
permission_manager = TongPlacePermissionManager(
    base_url="https://api.hongtong.com",
    auth_token="your-jwt-token"
)

# 단일 사용자 권한 관리
result = permission_manager.manage_user_permission(
    tong_place_uuid="site-uuid",
    user_uuid="user-uuid",
    user_name="김현장매니저",
    role=TongPlaceRole.MANAGER,
    phone="+821012345678",
    special_permissions=["EQUIPMENT_OPERATION", "SAFETY_MANAGEMENT"],
    access_zones=["CONSTRUCTION_AREA", "OFFICE_AREA"]
)

# 일괄 사용자 권한 관리
batch_users = [
    {
        "userUUID": "user1-uuid",
        "userName": "김팀장",
        "role": "MANAGER",
        "phone": "+821011111111",
        "specialPermissions": ["TEAM_MANAGEMENT"]
    },
    {
        "userUUID": "user2-uuid", 
        "userName": "이작업자",
        "role": "COMMON_MEMBER",
        "phone": "+821022222222",
        "accessZones": ["CONSTRUCTION_AREA"]
    }
]

batch_results = permission_manager.batch_manage_permissions("site-uuid", batch_users)
print(f"일괄 처리 완료: 성공 {batch_results['summary']['success_count']}, 실패 {batch_results['summary']['failed_count']}")
```

## Advanced Security Features

### Audit Trail and Compliance Logging
- **Permission Change Logging**: All permission modifications logged with timestamp, requester, and reason
- **Compliance Reporting**: Automated compliance reports for Korean construction regulations
- **Security Monitoring**: Real-time monitoring for suspicious permission changes

### Emergency Access Protocols
- **Emergency Elevation**: Temporary permission elevation during safety incidents
- **Emergency Override**: Site safety officers can override certain restrictions during emergencies
- **Automatic Revocation**: Emergency permissions automatically revoked after incident resolution

## Performance and Monitoring

### Response Time Targets
- **Standard Operations**: < 200ms
- **Bulk Operations**: < 500ms per user
- **Emergency Operations**: < 100ms

### Monitoring and Alerting
- **Permission Anomaly Detection**: Automated detection of unusual permission patterns
- **Failed Access Attempts**: Real-time alerting for repeated failed permission management attempts
- **Compliance Violations**: Immediate notification of compliance violations

---

## Related Endpoints
- [GET TongPlace Permission Profile Me](./GET-tong-places-tongPlaceUUID-permission-profiles-me.md)
- [PATCH Contractor Permissions Management](./PATCH-contractor-permissions-manage-contractorUUID.md)
- [PATCH Partner Company Permissions Management](./PATCH-partner-company-permissions-manage-partnerCompanyUUID.md)
- [POST TongPlace Permission Profile Synchronization](./POST-tong-place-permission-profiles-synchronization.md)

## Status
✅ **PRODUCTION READY** - Fully implemented with comprehensive Korean construction industry compliance, multi-organizational security, and advanced permission management features