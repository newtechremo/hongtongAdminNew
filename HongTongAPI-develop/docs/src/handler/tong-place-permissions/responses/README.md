# TongPlace Permissions Responses Documentation

## Component Overview
The `tong-place-permissions/responses` module contains API response type definitions for TongPlace permission operations in the 현장통 system. This module defines the structure of data returned by permission management endpoints, supporting various use cases from simple permission queries to complex management operations with token refresh.

## Technical Architecture

### Purpose
- **API Response Structure**: Define consistent response formats for permission operations
- **Type Safety**: Ensure type-safe API responses with comprehensive data inclusion
- **Integration Support**: Support complex operations requiring token refresh and profile updates
- **Documentation Generation**: Provide Swagger documentation for all response types

### Module Structure
```
responses/
├── manage-tong-place-permission.success.response.ts      # Complex management operation response
├── tong-place-manage-permissions.success.response.ts     # Extended management response with relations
├── tong-place-permission.success.response.ts             # Base permission response types
└── union-tong-place-permissions.success.response.ts      # Multi-role permission response
```

## Core Implementation Details

### 1. Base Permission Response

**File**: `tong-place-permission.success.response.ts`

```typescript
export class TongPlacePermissionDefaultSuccessResponse extends BaseResponseWithOutPK {
  state: PERMISSION_STATE;              // Permission approval state
  role: USER_TYPE;                      // User role in TongPlace
  
  // Relationships
  jobTitle: JobTitleDefaultSuccessResponse;
  team: TeamDefaultSuccessResponse;
  user: UserWithProfileSuccessResponse;
  tongPlace: TongPlaceDefaultSuccessResponse;
  provider: UserWithProfileSuccessResponse;
}

export class TongPlacePermissionSearchDefaultSuccessResponse extends TongPlacePermissionDefaultSuccessResponse {
  permissionProfileUUID: string;        // Associated permission profile UUID
  profileType: string;                  // Profile type for risk assessment documents
}
```

**Key Features**:
- **Base Response Inheritance**: Extends standard base response without primary key
- **Complete Relationship Data**: Includes all related entities with their response structures
- **Search Extension**: Additional fields for search results with permission profile information
- **GFM Documentation**: Auto-generated tables for permission states and enum values

### 2. Management Response with Relations

**File**: `tong-place-manage-permissions.success.response.ts`

```typescript
export class TongPlacePermissionManageDefaultSuccessResponse extends TongPlacePermissionDefaultSuccessResponse {
  // Enhanced relationship responses
  jobTitle: JobTitleDefaultSuccessResponse;
  team: TeamDefaultSuccessResponse;
  user: UserWithProfileSuccessResponse;
  provider: UserWithProfileSuccessResponse;
  tongPlace: TongPlaceDefaultSuccessResponse;
}
```

**Enhanced Features**:
- **Extended Base Response**: Builds upon base permission response
- **Rich Relationship Data**: Includes complete related entity information
- **Management Context**: Optimized for management operations requiring full data visibility

### 3. Complex Management Operation Response

**File**: `manage-tong-place-permission.success.response.ts`

```typescript
export class TongPlaceManagePermissionsSuccessResponse {
  profile?: ProfileDefaultSuccessResponse;                           // Updated user profile
  tongPlacePermission: TongPlacePermissionManageDefaultSuccessResponse;  // Permission data
  tongPlacePermissionProfile: TongPlacePermissionProfileDefaultSuccessResponse;  // Permission profile
  isIncludeAttendanceAggregation?: boolean;                         // Attendance aggregation setting
  accessToken: string;                                              // New access token
  refreshToken: string;                                             // New refresh token
}
```

**Complex Operation Features**:
- **Multi-Entity Response**: Combines permission, profile, and permission profile data
- **Token Refresh**: Includes new authentication tokens after permission changes
- **Optional Profile**: Profile data included only when updated
- **Attendance Integration**: Attendance aggregation setting status
- **Business Logic Integration**: Reflects complex business operations requiring multiple entity updates

### 4. Multi-Role Permission Response

**File**: `union-tong-place-permissions.success.response.ts`

```typescript
export class UnionTongPlacePermissionsSuccessResponse extends OmitType(
  TongPlacePermissionDefaultSuccessResponse,
  ['role'],
) {
  roles: Array<USER_TYPE>;              // Multiple roles for same user in TongPlace
}
```

**Multi-Role Features**:
- **Role Array**: Supports users with multiple roles in same TongPlace
- **Type Safety**: Uses OmitType to exclude single role field
- **Inheritance Optimization**: Reuses base response structure with role modification

## Response Architecture

### 1. Inheritance Hierarchy
```
TongPlaceManagePermissionsSuccessResponse (Complex operations)

TongPlacePermissionManageDefaultSuccessResponse
└── extends TongPlacePermissionDefaultSuccessResponse
    └── extends BaseResponseWithOutPK

TongPlacePermissionSearchDefaultSuccessResponse
└── extends TongPlacePermissionDefaultSuccessResponse

UnionTongPlacePermissionsSuccessResponse
└── extends OmitType(TongPlacePermissionDefaultSuccessResponse, ['role'])
```

### 2. Response Type Patterns

#### A. Base Response Pattern
- **Consistent Structure**: All responses follow base response patterns
- **Standard Fields**: UUID, timestamps, and core entity data
- **Relationship Inclusion**: Related entities included with appropriate response types

#### B. Extended Response Pattern
- **Inheritance**: Extends base responses for specialized use cases
- **Additional Fields**: Adds context-specific fields
- **Preserved Structure**: Maintains compatibility with base response consumers

#### C. Composite Response Pattern
- **Multi-Entity**: Combines multiple entity responses in single response
- **Business Context**: Reflects complex business operations
- **Optional Fields**: Uses optional fields for conditional data inclusion

## Business Logic and Integration

### 1. Permission State Documentation
```typescript
@ApiProperty({
  description: `권한 상태 ${generateGFMTable([
    ['키', '설명 '],
    ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
  ])}`,
  enum: PERMISSION_STATE,
})
state: PERMISSION_STATE;
```

**State Values**:
- **REQUESTED**: Permission awaiting approval
- **ALLOWED**: Active permission with full access
- **DISALLOWED**: Rejected permission with no access

### 2. Role System Integration
```typescript
@ApiProperty({
  description: `유저 role (role마다 permission 생성)`,
  required: true,
  nullable: false,
})
role: USER_TYPE;
```

**Role Hierarchy**:
- **OWNER**: Full administrative control
- **CO_OWNER**: Shared administrative privileges
- **MANAGER**: Limited administrative functions
- **USER**: Basic access permissions

### 3. Attendance Aggregation Control
```typescript
@ApiProperty({
  description: '출근 통계에 포함, 미포함 여부(Viewer Role 세팅).',
  required: false,
  nullable: false,
})
isIncludeAttendanceAggregation?: boolean;
```

**Attendance Integration**:
- **Include (true)**: User appears in attendance statistics
- **Exclude (false)**: User excluded from attendance aggregation
- **Viewer Role**: Automatic viewer role management based on setting

### 4. Token Refresh Integration
```typescript
@ApiProperty({
  description: '로그인 한 유저의 새로운 accessToken',
  required: true,
  nullable: false,
})
accessToken: string;

@ApiProperty({
  description: '로그인 한 유저의 새로운 refreshToken',
  required: true,
  nullable: false,
})
refreshToken: string;
```

**Authentication Flow**:
- **Permission Changes**: Major permission changes trigger token refresh
- **Security Updates**: New tokens include updated permission information
- **Seamless Experience**: Client receives new tokens without additional authentication

## API Documentation Features

### 1. Swagger Integration
- **Comprehensive Descriptions**: Korean language business descriptions
- **Type References**: Proper circular reference handling with function returns
- **Enum Documentation**: Auto-generated enum value tables
- **Field Requirements**: Clear indication of required vs optional fields

### 2. GFM Table Generation
```typescript
description: `권한 상태 ${generateGFMTable([
  ['키', '설명 '],
  ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
])}`
```

**Documentation Features**:
- **Auto-Generated Tables**: Enum values automatically documented
- **Korean Language**: Business-focused Korean descriptions
- **Markdown Support**: Rich formatting in API documentation
- **Consistent Formatting**: Standardized table generation across responses

### 3. Type Safety Features
- **Strong Typing**: All response fields are strongly typed
- **Null Safety**: Proper nullable/optional configuration
- **Inheritance Safety**: Type-safe inheritance patterns
- **Enum Integration**: Type-safe enum usage with runtime validation

## Integration Points

### 1. Entity Response Integration
- **User Responses**: `UserWithProfileSuccessResponse` for complete user data
- **TongPlace Responses**: `TongPlaceDefaultSuccessResponse` for workplace data
- **Team Responses**: `TeamDefaultSuccessResponse` for team information
- **JobTitle Responses**: `JobTitleDefaultSuccessResponse` for role information
- **Profile Responses**: `ProfileDefaultSuccessResponse` for user profile data

### 2. Permission System Integration
- **Permission Profiles**: Integration with `TongPlacePermissionProfileDefaultSuccessResponse`
- **Base Permissions**: Uses common permission response patterns
- **State Management**: Integrates with permission approval workflow

### 3. Authentication System Integration
- **Token Management**: New tokens provided for permission changes
- **JWT Integration**: Tokens include updated permission information
- **Security Context**: Permission changes update security context

### 4. Attendance System Integration
- **Aggregation Control**: Attendance visibility controlled through responses
- **Viewer Roles**: Automatic viewer role management
- **Statistics Integration**: Attendance statistics affected by permission settings

## Technical Specifications

### 1. Response Size Optimization
- **Selective Loading**: Only required relationship data included
- **Optional Fields**: Conditional data inclusion based on operation type
- **Inheritance Patterns**: Reuse base structures to minimize duplication

### 2. Serialization Patterns
- **JSON Serialization**: Clean JSON output for API responses
- **Circular Reference Handling**: Proper handling of entity relationships
- **Type Preservation**: TypeScript types preserved in serialized output

### 3. Performance Considerations
- **Lazy Loading Support**: Relationship data loaded on demand
- **Caching Support**: Response structures support caching strategies
- **Minimal Data Transfer**: Only necessary data included in responses

## Reconstruction Guidelines

### 1. Creating New Response Types
```typescript
export class NewPermissionResponse extends BaseResponseWithOutPK {
  @ApiProperty({
    description: 'Korean business description',
    required: true,
    nullable: false,
    enum: ENUM_TYPE,
  })
  enumField: ENUM_TYPE;
  
  @ApiProperty({
    description: 'Relationship description',
    type: () => RelatedEntityResponse,
  })
  relationship: RelatedEntityResponse;
}
```

### 2. Extending Existing Responses
```typescript
export class ExtendedResponse extends TongPlacePermissionDefaultSuccessResponse {
  @ApiProperty({
    description: 'New field description',
    required: false,
    nullable: true,
  })
  newField?: string;
}
```

### 3. Complex Response Composition
```typescript
export class ComplexOperationResponse {
  @ApiProperty({
    description: 'Primary entity response',
    type: () => PrimaryEntityResponse,
  })
  primaryEntity: PrimaryEntityResponse;
  
  @ApiProperty({
    description: 'Related entities',
    type: () => [RelatedEntityResponse],
  })
  relatedEntities: RelatedEntityResponse[];
  
  @ApiProperty({
    description: 'Operation metadata',
  })
  metadata: OperationMetadata;
}
```

### 4. Testing Response Structures
```typescript
describe('Response Structure', () => {
  it('should include all required fields', () => {
    const response: TongPlacePermissionDefaultSuccessResponse = {
      uuid: 'test-uuid',
      state: PERMISSION_STATE.ALLOWED,
      role: USER_TYPE.MANAGER,
      user: mockUserResponse,
      tongPlace: mockTongPlaceResponse,
      // ... other required fields
    };
    
    expect(response.state).toBeDefined();
    expect(response.role).toBeDefined();
    expect(response.user).toBeDefined();
  });
});
```

### 5. Documentation Standards
- **Korean Descriptions**: Use clear Korean business language
- **GFM Tables**: Generate tables for enum values
- **Type References**: Use function returns for circular references
- **Field Documentation**: Document business meaning of each field
- **Example Values**: Provide example values where helpful

✅ Created documentation: ./docs/src/handler/tong-place-permissions/responses/README.md