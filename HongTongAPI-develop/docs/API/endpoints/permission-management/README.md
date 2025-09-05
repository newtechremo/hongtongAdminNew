# Permission Management API Documentation - Batch 6

## Overview

This documentation covers the permission management APIs for the HyeonJangTong (현장통) construction site management system. The permission system implements a sophisticated multi-tenant architecture with hierarchical role-based access control (RBAC).

## Implementation Status Summary

### ✅ Implemented Endpoints
1. **PATCH /v1/tong-place-permissions/manage/{tongPlaceUUID}** - Update TongPlace permission
   - Fully implemented and documented
   - Supports sophisticated role hierarchy management
   - Handles attendance aggregation via VIEWER role management
   - Implements owner transfer logic and multi-level authorization

### ❌ Missing Endpoints (Recommended for Implementation)

#### TongPlace Permissions
2. **GET /v1/tong-place-permissions** - List TongPlace permissions
3. **POST /v1/tong-place-permissions** - Create TongPlace permission  
4. **GET /v1/tong-place-permissions/{id}** - Get TongPlace permission details
5. **PUT /v1/tong-place-permissions/{id}** - Update TongPlace permission
6. **DELETE /v1/tong-place-permissions/{id}** - Delete TongPlace permission

#### Contractor Permission Profiles
7. **GET /v1/contractor-permission-profiles** - List contractor permission profiles
   - Controller exists but has no implemented endpoints
   - Service layer has comprehensive functionality ready for implementation

## Role Hierarchy Architecture

The system implements a sophisticated 5-tier role hierarchy:

```
OWNER (Level 0 - Highest Authority)
├── Can manage: All roles
├── Special privileges: Owner transfer, full access control
└── Restrictions: Cannot delete own OWNER role if sole owner

CO_OWNER (Level 1)
├── Can manage: CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER
├── Special privileges: Site co-management
└── Restrictions: Cannot create additional OWNER roles

MANAGER (Level 2)
├── Can manage: MANAGER, VIEWER, COMMON_MEMBER
├── Special privileges: Operational management
└── Restrictions: Cannot manage OWNER or CO_OWNER roles

VIEWER (Level 3)
├── Special purpose: Attendance aggregation control
├── Can be dual-role: User can have VIEWER + another role
└── Usage: Excludes users from attendance statistics when present

COMMON_MEMBER (Level 4 - Lowest Authority)
├── Basic access level
└── Limited permissions
```

## Multi-Tenant Permission Architecture

### Access Control Layers
1. **Direct TongPlace Permissions**: Direct role assignments within construction sites
2. **Contractor Permissions**: Inherited permissions through contractor ownership
3. **Partner Company Permissions**: Collaborative permissions through business partnerships

### Permission Inheritance Rules
- **Contractor OWNER/CO_OWNER/MANAGER** → Can manage all TongPlace permissions in owned sites
- **Partner Company OWNER/CO_OWNER/MANAGER** → Can manage permissions in associated TongPlaces
- **Direct TongPlace Roles** → Highest priority for permission management

## Key Business Logic Features

### Dual Permission System
- Users can have up to 2 permissions per TongPlace
- Combination: One non-VIEWER role + One VIEWER role
- Purpose: Flexible attendance aggregation control

### Owner Transfer Logic
- Assigning OWNER role automatically demotes existing OWNER to CO_OWNER
- Prevents multiple OWNER roles per TongPlace
- Maintains ownership continuity

### Attendance Aggregation Control
- `isIncludeAttendanceAggregation: false` → Creates VIEWER role (excludes from stats)
- `isIncludeAttendanceAggregation: true` → Removes VIEWER role (includes in stats)
- Allows fine-grained control over reporting inclusion

## Service Layer Analysis

### Existing Service Capabilities

#### TongPlacePermissionsService
- ✅ Complete CRUD operations available
- ✅ Advanced search and filtering
- ✅ Role hierarchy validation
- ✅ Permission state management
- ✅ Bulk operations support

#### ContractorPermissionProfilesService  
- ✅ Profile creation and management
- ✅ Demographic statistics (gender, age groups)
- ✅ Advanced search with keyword filtering
- ✅ File sharing integration
- ✅ Profile synchronization capabilities

### Service Integration Points
- **PermissionsService**: Unified permission and profile management
- **AuthorizationService**: Multi-level access control validation
- **ProfilesService**: User profile synchronization
- **AuditService**: Comprehensive change tracking

## Database Schema Insights

### Core Entities
- **TongPlacePermission**: Primary permission entity with role and state
- **TongPlacePermissionProfile**: Extended user profile for TongPlace context
- **ContractorPermissionProfile**: Contractor-specific user profiles with demographics

### Relationship Architecture
```
User (1) ←→ (M) TongPlacePermission (M) ←→ (1) TongPlace
User (1) ←→ (M) ContractorPermissionProfile (M) ←→ (1) Contractor
TongPlacePermission (1) ←→ (1) TongPlacePermissionProfile
```

### Soft Deletion Support
- All permission entities support soft deletion
- Maintains audit trails and data integrity
- Enables permission recovery and historical analysis

## Security & Compliance Features

### Data Protection
- **GDPR Compliance**: Proper handling of personal information
- **Audit Trails**: Comprehensive logging of all permission changes
- **Multi-tenant Isolation**: Strict organizational boundaries
- **Input Validation**: Comprehensive parameter validation

### Construction Industry Compliance
- **Safety Role Management**: Roles align with safety regulations
- **Worker Qualification Tracking**: Integration with certification systems
- **Insurance Verification**: Support for worker insurance validation
- **Regulatory Reporting**: Compliance reporting capabilities

## Performance Considerations

### Optimization Strategies
- **Transaction Bundling**: Complex operations in single transactions
- **Permission Caching**: Role hierarchies cached for performance
- **Selective Updates**: Only modified fields updated
- **Batch Operations**: Efficient bulk permission management

### Scalability Features
- **Pagination Support**: Efficient large dataset handling
- **Index Optimization**: Strategic database indexing
- **Query Optimization**: Optimized JOIN operations
- **Caching Strategy**: Redis-based permission caching

## Implementation Recommendations

### Priority 1: Core CRUD Operations
1. Implement `GET /v1/tong-place-permissions` for permission listing
2. Implement `POST /v1/tong-place-permissions` for permission creation
3. Implement `GET /v1/contractor-permission-profiles` for profile listing

### Priority 2: Complete REST Interface
4. Implement `GET /v1/tong-place-permissions/{id}` for permission details
5. Implement `PUT /v1/tong-place-permissions/{id}` for permission replacement
6. Implement `DELETE /v1/tong-place-permissions/{id}` for permission removal

### Implementation Strategy
1. **Leverage Existing Services**: Use existing service layer methods as foundation
2. **Follow Established Patterns**: Maintain consistency with existing endpoint patterns
3. **Implement Authorization**: Use existing role guard and authorization patterns
4. **Add Transaction Support**: Ensure data consistency across operations

### Code Reuse Opportunities
- **Existing Methods**: Many required service methods already exist
- **Authorization Patterns**: Role guard patterns are well-established
- **Response Formats**: Consistent response structures already defined
- **Error Handling**: Standardized error response patterns available

## API Documentation Files Created

### TongPlace Permissions
1. `/docs/API/endpoints/tong-place-permissions/PATCH-tong-place-permissions-manage-tongPlaceUUID.md` ✅
2. `/docs/API/endpoints/tong-place-permissions/GET-tong-place-permissions.md` ✅
3. `/docs/API/endpoints/tong-place-permissions/POST-tong-place-permissions.md` ✅
4. `/docs/API/endpoints/tong-place-permissions/GET-tong-place-permissions-id.md` ✅
5. `/docs/API/endpoints/tong-place-permissions/PUT-tong-place-permissions-id.md` ✅
6. `/docs/API/endpoints/tong-place-permissions/DELETE-tong-place-permissions-id.md` ✅

### Contractor Permission Profiles
7. `/docs/API/endpoints/contractor-permission-profiles/GET-contractor-permission-profiles.md` ✅

## Next Steps

1. **Review Documentation**: Validate business logic and technical requirements
2. **Implementation Planning**: Prioritize endpoint implementation based on business needs
3. **Service Enhancement**: Extend existing services for missing functionality
4. **Testing Strategy**: Develop comprehensive test suites for new endpoints
5. **Migration Planning**: Plan data migration and backward compatibility

## Technical Dependencies

### Required Services
- TongPlacePermissionsService (✅ Available)
- ContractorPermissionProfilesService (✅ Available)
- AuthorizationService (✅ Available)
- AuditService (✅ Available)

### Infrastructure Requirements
- Database transaction support (✅ Available)
- Redis caching (✅ Available)
- JWT authentication (✅ Available)
- Role-based guards (✅ Available)

This documentation provides a comprehensive foundation for implementing the complete permission management API interface for the HyeonJangTong construction site management system.