# Partner Company Permissions Responses

## Overview
The `partner-company-permissions/responses` folder contains API response type definitions for partner company permission operations in the HongTong construction management system. This P1 core business functionality defines the structured response formats for permission management APIs, ensuring consistent data presentation and comprehensive relationship information.

## Component Purpose
This response layer provides structured API responses for:
- Complex permission management operations with related entity updates
- Partner company permission details with full relationship data
- Search and listing operations with permission profile information
- Authentication token refresh during permission updates

## Files Analysis

### 1. manage-partner-company-permission.success.response.ts
**Purpose**: Response format for complex permission management operations

**Structure**:
```typescript
export class PartnerCompanyManagePermissionsSuccessResponse {
  profile?: ProfileDefaultSuccessResponse;
  partnerCompanyPermission: PartnerCompanyPermissionDefaultSuccessResponse;
  partnerCompanyPermissionProfile: PartnerCompanyPermissionProfileDefaultSuccessResponse;
  isIncludeAttendanceAggregation?: boolean;
  accessToken: string;
  refreshToken: string;
}
```

**Key Features**:
- **Multi-Entity Updates**: Returns updated profile, permission, and permission profile data
- **Attendance Integration**: Reports attendance aggregation setting updates
- **Token Refresh**: Provides new authentication tokens after permission changes
- **Optional Profile**: Profile updates are conditional based on operation type
- **Comprehensive Response**: Complete state after complex management operations

**Business Logic**:
- **Profile Updates**: Optional profile changes when user details are modified
- **Permission State**: Updated permission with new state, role, or assignments
- **Permission Profile**: Updated permission profile with contact/metadata changes
- **Viewer Role Management**: 
  - `true`: Viewer role set or updated (included in attendance stats)
  - `false`: Viewer role removed (excluded from attendance stats)  
  - `undefined`: No attendance aggregation changes requested
- **Token Security**: Fresh tokens ensure continued API access after permission changes

### 2. partner-company-manage-permissions.success.response.ts
**Purpose**: Comprehensive response types for various permission operations

**Core Classes**:

#### PartnerCompanyPermissionDefaultSuccessResponse
```typescript
export class PartnerCompanyPermissionDefaultSuccessResponse extends OmitType(
  TongPlacePermissionDefaultSuccessResponse, ['tongPlace']
) {
  jobTitle: JobTitleDefaultSuccessResponse;
  team: TeamDefaultSuccessResponse;
  user: UserWithProfileSuccessResponse;
  provider: UserWithProfileSuccessResponse;
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
}
```

**Key Features**:
- **TongPlace Inheritance**: Inherits base permission structure but omits TongPlace reference
- **Complete Relationships**: Includes all related entities (job title, team, user, provider, partner company)
- **User Profiles**: Full user information with embedded profile data
- **Provider Tracking**: Complete information about who granted the permission

#### PartnerCompanyPermissionAllRolesDefaultSuccessResponse
```typescript
export class PartnerCompanyPermissionAllRolesDefaultSuccessResponse extends OmitType(
  TongPlacePermissionDefaultSuccessResponse, ['tongPlace', 'role']
) {
  roles: USER_TYPE[];
  // ... same relationships as default response
}
```

**Key Features**:
- **Multi-Role Support**: Returns array of roles instead of single role
- **Role Aggregation**: Useful for users with multiple roles in same partner company
- **Complete Context**: Same relationship data as default response

#### PartnerCompanySearchPermissionDefaultSuccessResponse
```typescript
export class PartnerCompanySearchPermissionDefaultSuccessResponse extends PartnerCompanyPermissionDefaultSuccessResponse {
  permissionProfileUUID: string;
  profileType: string;
}
```

**Key Features**:
- **Search Optimization**: Extended response for search operations
- **Permission Profile Link**: Direct UUID reference to permission profile
- **Document Integration**: Profile type for risk assessment document generation
- **Complete Permission Data**: All standard permission information plus search metadata

### 3. partner-company-permission.success.response.ts
**Purpose**: Basic permission response without relationships

**Structure**:
```typescript
export class PartnerCompanyPermissionNotRelationSuccessResponse extends BaseResponseWithOutPKParanoid {
  state: PERMISSION_STATE;
  role: USER_TYPE;
  user: string;
  partnerCompany: string;
}
```

**Key Features**:
- **Lightweight Response**: Minimal data without relationship loading
- **UUID References**: String UUIDs instead of full entity objects
- **Permission State**: Current approval state (REQUESTED, ALLOWED, DISALLOWED)
- **Role Information**: User's role within the partner company context
- **Performance Optimized**: Fast response for list operations without expensive joins

**Documentation Enhancement**:
- **GFM Tables**: Enhanced enum documentation using generateGFMTable utility
- **State Explanations**: Clear descriptions of permission states
- **Business Context**: Role-based access control explanations

## Technical Architecture

### Inheritance Patterns
The response classes follow a sophisticated inheritance hierarchy:

```
BaseResponseWithOutPKParanoid
├── TongPlacePermissionDefaultSuccessResponse
│   ├── PartnerCompanyPermissionDefaultSuccessResponse (omits tongPlace)
│   │   ├── PartnerCompanyPermissionAllRolesDefaultSuccessResponse (omits role, adds roles[])
│   │   └── PartnerCompanySearchPermissionDefaultSuccessResponse (adds search fields)
│   └── PartnerCompanyPermissionNotRelationSuccessResponse (minimal version)
```

### Response Strategy
1. **Detailed Responses**: Full entity relationships for management operations
2. **Search Responses**: Enhanced with search-specific metadata
3. **Lightweight Responses**: Minimal data for performance-critical operations
4. **Composite Responses**: Multi-entity updates in single response

### Relationship Loading Strategy
- **Eager Loading**: Related entities included in response objects
- **Full Profiles**: User entities include complete profile information
- **Provider Details**: Complete information about permission granters
- **Organizational Context**: Team and job title information for organizational structure

## Business Logic Implementation

### Permission State Representation
All responses include permission state information:
- **REQUESTED**: Permission awaiting approval
- **ALLOWED**: Active, approved permission
- **DISALLOWED**: Rejected or revoked permission

### Role-Based Data
- **Single Role**: Standard responses include specific user role
- **Multi-Role**: Special responses aggregate multiple roles for same user
- **Role Context**: Roles are specific to partner company context

### Attendance Integration
- **Viewer Role Logic**: Controls inclusion in attendance statistics
- **Aggregation Reporting**: Response indicates attendance setting changes
- **Statistical Impact**: Clear indication of user's attendance visibility

### Token Management
- **Automatic Refresh**: Permission changes trigger token renewal
- **Security Continuity**: Ensures continued API access after permission modifications
- **Session Management**: Maintains user session across permission updates

## Integration Points

### User Management Integration
- **Profile Updates**: Responses include updated user profile information
- **Account Changes**: Phone number and name updates reflected in responses
- **Authentication**: Token refresh maintains session continuity

### Team and Job Title Integration
- **Organizational Structure**: Complete team and job title information
- **Assignment Changes**: Responses reflect updated organizational assignments
- **Hierarchy Context**: Role assignments within organizational structure

### Document System Integration
- **Risk Assessment**: Profile type information for document generation
- **Permission Profiles**: Links to detailed permission profile records
- **Document Context**: Permission data used for document access control

### Attendance System Integration
- **Statistical Inclusion**: Attendance aggregation setting changes
- **Viewer Role Management**: Controls attendance visibility
- **Reporting Impact**: Permission changes affect attendance reporting

## API Documentation Strategy

### Swagger Enhancement
- **Korean Descriptions**: All API documentation in Korean for business users
- **GFM Tables**: Enhanced enum documentation for better developer experience
- **Business Context**: Detailed explanations of business logic implications
- **Relationship Documentation**: Clear indication of included related entities

### Type Safety
- **Strong Typing**: All responses strongly typed with TypeScript
- **Enum Constraints**: Strict enum validation for state and role fields
- **Nullable Handling**: Clear indication of optional vs required fields
- **Generic Patterns**: Reusable response patterns across permission domains

## Dependencies (Internal)
- `../../profiles/responses/profile.success.response`: User profile response types
- `../../partner-company-permission-profiles/responses/partner-company-permission-profile.success.response`: Permission profile responses
- `../../tong-place-permissions/responses/tong-place-permission.success.response`: Base permission response inheritance
- `../../teams/responses/team.success.response`: Team information responses
- `../../users/responses/user.success.response`: User response types
- `../../partner-companies/responses/partner-company.success.response`: Partner company responses
- `../../job-titles/responses/job-title.success.response`: Job title responses
- `../../../base/responseBaseClass`: Base response class inheritance
- `../../../utils/MarkDownUtils`: Documentation enhancement utilities

## Dependencies (External)
- `@nestjs/swagger`: API documentation decorators and inheritance utilities
- TypeScript enum and type definitions

## Core Implementation Details

### Response Composition
1. **Entity Relationships**: All responses include necessary relationship data
2. **Performance Balance**: Appropriate level of detail for each use case
3. **Consistency**: Consistent patterns across similar permission domains
4. **Extensibility**: Easy to extend for new business requirements

### Error Context
While these are success responses, they provide complete state information that helps with:
- **Operation Verification**: Confirm intended changes were applied
- **State Debugging**: Full context for troubleshooting permission issues
- **Integration Testing**: Complete data for automated testing scenarios

### Caching Considerations
- **Relationship Data**: Rich relationship data suitable for client-side caching
- **Token Information**: Fresh tokens prevent authentication issues
- **State Consistency**: Complete state information ensures cache consistency

## Reconstruction Guidelines

### Adding New Response Types
1. **Inheritance Strategy**: Extend existing base classes where appropriate
2. **Relationship Inclusion**: Include necessary relationship data for business operations
3. **Documentation**: Provide comprehensive Swagger documentation in Korean
4. **Type Safety**: Ensure strong TypeScript typing with proper enum constraints

### Modifying Existing Responses
1. **Backward Compatibility**: Maintain compatibility with existing API consumers
2. **Additive Changes**: Add new optional fields rather than modifying existing ones
3. **Relationship Updates**: Update relationship includes when entity structures change
4. **Documentation Updates**: Keep Swagger documentation current with business logic

### Performance Optimization
1. **Selective Loading**: Consider different response types for different performance needs
2. **Relationship Optimization**: Balance relationship depth with performance requirements
3. **Caching Strategy**: Design responses to support effective caching strategies
4. **Pagination Support**: Consider pagination for list-based responses

### Integration Considerations
1. **Cross-Domain Consistency**: Maintain consistency with other permission domain responses
2. **Authentication Flow**: Ensure token refresh patterns work with authentication middleware
3. **Real-time Updates**: Consider WebSocket update patterns for permission changes
4. **Audit Trails**: Include necessary information for audit and compliance requirements

✅ **Created documentation**: ./docs/src/handler/partner-company-permissions/responses/README.md