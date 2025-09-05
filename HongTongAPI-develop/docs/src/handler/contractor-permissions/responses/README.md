# Contractor Permissions Response Module

## Overview

The contractor-permissions response module defines the API response structures for contractor permission operations within the HongTong system. This module provides comprehensive response DTOs that encapsulate permission data, related entities, and operation results for contractor permission management endpoints.

## Component Purpose

This response module provides structured API responses for:
- Contractor permission query results with full entity relationships
- Permission management operation outcomes with updated entities
- Search functionality with extended permission profile information
- Authentication token refresh during permission updates
- Profile and permission synchronization results

## Technical Architecture

### Module Location
```
src/handler/contractor-permissions/responses/
├── contractor-manage-permissions.success.response.ts  # Permission query and search responses
└── manage-contractor-permission.success.response.ts   # Permission management operation response
```

### Dependencies

#### Internal Dependencies
- `../../tong-place-permissions/responses/tong-place-permission.success.response` - Base permission response structure
- `../../contractors/responses/contractor.success.response` - Contractor entity response
- `../../teams/responses/team.success.response` - Team entity response  
- `../../users/responses/user.success.response` - User entity response with profile
- `../../job-titles/responses/job-title.success.response` - Job title entity response
- `../../contractor-permission-profiles/responses/contractor-permission-profile.success.response` - Permission profile response
- `../../profiles/responses/profile.success.response` - User profile response
- `../../../utils/MarkDownUtils` - Documentation utilities

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators

### Core Implementation Details

#### 1. ContractorPermissionDefaultSuccessResponse
**Purpose**: Standard response for contractor permission queries with full relationship data
**File**: `contractor-manage-permissions.success.response.ts`

**Inheritance Structure**:
```typescript
export class ContractorPermissionDefaultSuccessResponse extends OmitType(
  TongPlacePermissionDefaultSuccessResponse,
  ['tongPlace'],
)
```

**Key Features**:
- **Base Inheritance**: Extends TongPlace permission response, omitting TongPlace field
- **Complete Relationships**: Includes all related entities (user, contractor, team, job title, provider)
- **Comprehensive Data**: Full entity details for each relationship

**Response Structure**:
```typescript
{
  // Inherited from base permission response (state, role, timestamps, etc.)
  jobTitle: JobTitleDefaultSuccessResponse,      // Optional job title assignment
  team: TeamDefaultSuccessResponse,              // Optional team assignment  
  user: UserWithProfileSuccessResponse,          // Required user with profile
  provider: UserWithProfileSuccessResponse,      // Required permission provider
  contractor: ContractorDefaultSuccessResponse   // Required contractor reference
}
```

#### 2. ContractorSearchPermissionDefaultSuccessResponse
**Purpose**: Extended response for permission search operations with profile metadata
**File**: `contractor-manage-permissions.success.response.ts`

**Inheritance Chain**:
```typescript
export class ContractorSearchPermissionDefaultSuccessResponse 
  extends ContractorPermissionDefaultSuccessResponse
```

**Additional Fields**:
- **permissionProfileUUID**: Reference to permission profile template
- **profileType**: Risk assessment document generation profile type

**Search-Specific Data**:
```typescript
{
  // All fields from ContractorPermissionDefaultSuccessResponse
  permissionProfileUUID: string,  // Permission profile reference
  profileType: string            // Profile type for risk assessment documents
}
```

**Business Context**: Used for advanced search functionality where permission profile information is needed for document generation workflows.

#### 3. ContractorManagePermissionsSuccessResponse  
**Purpose**: Comprehensive response for permission management operations with side effects
**File**: `manage-contractor-permission.success.response.ts`

**Complex Operation Response**:
```typescript
export class ContractorManagePermissionsSuccessResponse {
  profile?: ProfileDefaultSuccessResponse;                    // Updated user profile (optional)
  contractorPermission: ContractorPermissionDefaultSuccessResponse;  // Updated permission
  contractorPermissionProfile: ContractorPermissionProfileDefaultSuccessResponse; // Updated permission profile  
  isIncludeAttendanceAggregation?: boolean;                   // Attendance aggregation result
  accessToken: string;                                        // New access token
  refreshToken: string;                                       // New refresh token
}
```

**Multi-Entity Updates**: This response encapsulates the results of complex operations that may update multiple related entities simultaneously.

**Authentication Integration**: Includes token refresh to maintain session validity after permission changes.

## Business Logic and Rules

### Response Completeness
All responses include complete entity relationships to minimize additional API calls:
- User entities include profile information
- Permission entities include state and role information
- Related entities (teams, job titles) include full details

### Optional Field Handling
- **Profile Updates**: Only included when profile modifications occur
- **Team Assignments**: Nullable when no team assignment exists
- **Job Titles**: Nullable when no specific job title assigned
- **Attendance Aggregation**: Only included when explicitly requested

### Token Management
Management operations return new authentication tokens to ensure:
- Session validity after permission changes
- Updated user claims reflecting new permissions
- Seamless frontend token refresh

### Search Enhancement
Search responses include additional metadata for:
- Document generation workflows
- Permission profile template identification
- Risk assessment process integration

## Integration Points

### With Permission Management Workflow
- **Query Operations**: Standard permission retrieval with full context
- **Management Operations**: Complex permission updates with side effects
- **Search Operations**: Enhanced search with profile metadata

### With Authentication System
- **Token Refresh**: Automatic token generation after permission changes
- **Claims Updates**: Ensures tokens reflect current permission state
- **Session Continuity**: Maintains user session across permission modifications

### With Profile Management System
- **Profile Synchronization**: Coordinates profile updates with permission changes
- **Phone Number Updates**: Handles profile phone number modifications
- **User Data Consistency**: Ensures profile and permission data alignment

### With Document Generation System
- **Risk Assessment Integration**: Provides profile type for document templates
- **Permission Profile Metadata**: Supports document workflow requirements
- **Template Selection**: Enables appropriate document template selection

## Technical Specifications

### Response Serialization
- **Swagger Documentation**: Complete OpenAPI specification generation
- **Type Safety**: Full TypeScript type definitions for all response fields
- **Nullable Handling**: Explicit nullable annotations for optional relationships
- **Korean Descriptions**: Localized field descriptions for API documentation

### Performance Optimization
- **Complete Data Loading**: Responses include all necessary data to minimize round trips
- **Selective Inclusion**: Optional fields only included when relevant
- **Relationship Efficiency**: Full entity loading in single response

### Error Handling Integration
- **Success Response Structure**: Clear success indicators
- **Complete Context**: Full entity state for client synchronization
- **Validation Results**: Implicit validation success through complete data

## Reconstruction Guidelines

### Adding Response Fields
1. Add new fields to appropriate response class
2. Include @ApiProperty decorator with Korean description
3. Consider nullable and required constraints
4. Update related entity responses if needed
5. Test response serialization thoroughly

### Modifying Inheritance Structure
1. Analyze impact on existing response contracts
2. Consider versioning for breaking changes
3. Update dependent response classes
4. Maintain backward compatibility where possible

### Extending Functionality
1. Consider composition vs inheritance patterns
2. Maintain consistency with existing response structure
3. Update integration points as needed
4. Ensure proper error handling

### Performance Tuning
1. Monitor response payload sizes
2. Consider lazy loading for large nested objects
3. Implement response caching where appropriate
4. Optimize database query patterns for response building

### Best Practices
- Use consistent naming conventions across response classes
- Provide comprehensive Korean descriptions for API documentation
- Maintain type safety with proper TypeScript definitions
- Include all necessary data to minimize client-side API calls
- Handle optional fields gracefully with proper nullable annotations

## Domain Integration

### Within Contractor Permission Management
These responses are essential for:
- Permission management UI rendering
- Permission state visualization
- Related entity display in permission context
- Management operation result communication

### Cross-Domain Response Coordination
- **User Domain**: User and profile response integration
- **Contractor Domain**: Contractor entity response inclusion
- **Team Domain**: Team assignment response handling
- **Job Title Domain**: Job title response integration
- **Authentication Domain**: Token refresh response coordination

### System-Wide Response Standards
These responses follow HongTong system patterns:
- **Consistent Structure**: Standardized response formats across domains
- **Complete Context**: Full relationship data inclusion
- **Localized Documentation**: Korean descriptions for all API fields
- **Type Safety**: Strong typing for frontend integration
- **Error Prevention**: Complete data to prevent client-side errors

The contractor permissions response module provides robust, comprehensive API responses that support complex permission management workflows while maintaining consistency with system-wide response patterns and ensuring optimal client-side integration.