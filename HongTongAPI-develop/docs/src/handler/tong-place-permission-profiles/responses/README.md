# TongPlace Permission Profiles Responses Documentation

## Overview
This folder contains API response DTOs for TongPlace Permission Profiles endpoints. These response classes define the structure and documentation for API responses, ensuring consistent data formatting and comprehensive API documentation through Swagger integration.

## Architecture

### Module Classification
- **Domain**: TongPlace Permission Management
- **Layer**: API Response Layer (DTOs)
- **Priority**: P1 (Core business functionality)
- **Pattern**: Swagger-documented response DTOs with inheritance

### Dependencies
- **Swagger**: `@ApiProperty`, `getSchemaPath` for API documentation
- **Base Classes**: `BasePermissionProfileResponse` from `src/base/responseBaseClass`
- **Related Response Types**:
  - `UserDefaultSuccessResponse`, `UserWithProfileSuccessResponse` from `users/responses`
  - `TongPlaceDefaultSuccessResponse` from `tong-places/responses`
  - `TeamDefaultSuccessResponse` from `teams/responses`
  - `JobTitleDefaultSuccessResponse` from `job-titles/responses`
  - Permission responses from contractor and partner company modules

## Response Classes Analysis

### 1. synchronization-permission-profile.success.response.ts

**Purpose**: Response for permission profile synchronization operations.

#### SynchronizationPermissionProfileSuccessResponse
```typescript
class SynchronizationPermissionProfileSuccessResponse {
  tongPermissionProfile: TongPlacePermissionDefaultSuccessResponse;
  otherOrganizationPermissionProfile?: 
    | ContractorPermissionDefaultSuccessResponse
    | PartnerCompanyPermissionDefaultSuccessResponse
    | null;
}
```

**Key Features**:
- **Primary Profile**: Always includes TongPlace permission profile
- **Secondary Profile**: Optional contractor or partner company profile
- **Polymorphic Response**: Uses `oneOf` schema for flexible organization types
- **Business Logic**: Supports dual organization permission synchronization

**Use Cases**:
- Permission profile synchronization across organizations
- Cross-organizational data consistency
- Dual affiliation management

### 2. tong-place-permission-profile-with-file.success.response.ts

**Purpose**: Response wrapper for permission profiles with file counts.

#### getWorkerTongPlacePermissionProfilesWithFileSuccessResponse
```typescript
class getWorkerTongPlacePermissionProfilesWithFileSuccessResponse {
  tongPlacePermissionProfile: TongPlacePermissionProfileWithFileSuccessResponse[];
  count: number;
}
```

**Key Features**:
- **Profile Array**: List of permission profiles with file information
- **Count Field**: Total number of profiles
- **File Integration**: Includes file sharing data

**Use Cases**:
- Worker profile listings with document counts
- File-aware profile management
- Document tracking per profile

### 3. tong-place-permission-profile-with-total-count.success.response.ts

**Purpose**: Extended response with attendance count and organizational context.

#### TongPlacePermissionProfileWithTotalCountDefaultSuccessResponse
```typescript
class TongPlacePermissionProfileWithTotalCountDefaultSuccessResponse 
  extends BasePermissionProfileResponse {
  // Organizational references
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  userUUID?: string;
  tongPlaceUUID?: string;
  
  // Relationships
  jobTitle: JobTitleDefaultSuccessResponse;
  team: TeamDefaultSuccessResponse;
  user: UserDefaultSuccessResponse;
  
  // Attendance tracking
  attendanceCount: number;
}
```

#### getWorkerTongPlacePermissionProfilesSuccessResponse
```typescript
class getWorkerTongPlacePermissionProfilesSuccessResponse {
  tongPlacePermissionProfile: TongPlacePermissionProfileWithTotalCountDefaultSuccessResponse[];
  count: number;
  contractor: ContractorWithOwnerProfileSuccessResponse | null;
  tongPlace: TongPlaceWithOwnerSuccessResponse | null;
}
```

**Key Features**:
- **Attendance Integration**: Includes attendance count per profile
- **Organizational Context**: Provides contractor and TongPlace information
- **Admin Context**: Additional data for backoffice administrators
- **Complete Relationships**: Full relational data inclusion

**Use Cases**:
- Administrative dashboard views
- Worker attendance tracking
- Comprehensive profile management

### 4. tong-place-permission-profile.success.response.ts

**Purpose**: Core response classes for standard permission profile operations.

#### TongPlacePermissionProfileDefaultSuccessResponse
```typescript
class TongPlacePermissionProfileDefaultSuccessResponse 
  extends BasePermissionProfileResponse {
  // Organizational references
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  userUUID?: string;
  tongPlaceUUID?: string;
  
  // Relationships
  jobTitle: JobTitleDefaultSuccessResponse;
  team: TeamDefaultSuccessResponse;
  user: UserWithProfileSuccessResponse;
  tongPlace: TongPlaceDefaultSuccessResponse;
}
```

#### TongPlacePermissionProfileWithFileSuccessResponse
```typescript
class TongPlacePermissionProfileWithFileSuccessResponse 
  extends BasePermissionProfileResponse {
  // Same base fields as Default + file integration
  fileShareTongPlacePermissionProfileList: 
    FileShareTongPlacePermissionProfileWithPKSuccessResponse[];
}
```

#### TongPlacePermissionProfileWithAttendanceInfo
```typescript
class TongPlacePermissionProfileWithAttendanceInfo {
  tongPlacePermissionProfile: TongPlacePermissionProfileWithFileSuccessResponse;
  tongPlaceAttendanceInfo: TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse;
}
```

**Key Features**:
- **Base Response**: Standard permission profile data
- **File Integration**: File sharing capability
- **Attendance Context**: Links with attendance information
- **Flexible Composition**: Composable response patterns

## Business Logic Patterns

### Response Composition Strategy
1. **Base Extension**: All responses extend `BasePermissionProfileResponse`
2. **Selective Inclusion**: Different responses include different relationship sets
3. **File Integration**: Optional file sharing data inclusion
4. **Administrative Context**: Additional data for admin users

### Data Aggregation
1. **Count Fields**: Consistent counting patterns across responses
2. **Attendance Tracking**: Integration with attendance system
3. **Organization Context**: Dual organization support
4. **Relationship Loading**: Optimized related data inclusion

### API Documentation
1. **Comprehensive Descriptions**: Detailed field descriptions
2. **Type Definitions**: Strong typing for all fields
3. **Nullable Handling**: Clear nullable field documentation
4. **Schema References**: Advanced schema composition with `oneOf`

## Integration Points

### Internal Dependencies
- **Base Response Classes**: Shared response patterns
- **User Responses**: User data integration
- **TongPlace Responses**: Construction site data
- **Team/JobTitle Responses**: Organizational structure
- **File Sharing Responses**: Document management
- **Attendance Responses**: Attendance tracking

### External Systems
- **Swagger/OpenAPI**: API documentation generation
- **Frontend Applications**: Structured data consumption
- **Mobile Applications**: Mobile-optimized response formats
- **Reporting Systems**: Data extraction and reporting

## Technical Specifications

### Response Design Patterns
- **Inheritance**: Extends base response classes for consistency
- **Composition**: Composes related entity responses
- **Polymorphism**: Support for multiple organization types
- **Aggregation**: Includes computed fields like counts

### Swagger Integration
- **Property Documentation**: Comprehensive `@ApiProperty` usage
- **Type References**: Proper type references for complex objects
- **Schema Composition**: Advanced schema patterns with `oneOf`
- **Validation Rules**: Built-in validation through decorators

### Performance Considerations
- **Selective Loading**: Responses match query selection patterns
- **Data Minimization**: Include only necessary data per use case
- **Lazy Loading**: Support for on-demand relationship loading
- **Caching**: Structure supports response caching

## Development Guidelines

### Response Class Design
1. **Inheritance**: Extend appropriate base classes
2. **Documentation**: Comprehensive field descriptions
3. **Nullability**: Clear nullable field handling
4. **Type Safety**: Strong TypeScript typing

### API Documentation
1. **Descriptions**: Business-meaningful field descriptions
2. **Examples**: Provide usage examples where helpful
3. **Type References**: Use proper schema references
4. **Validation**: Include validation rules in documentation

### Naming Conventions
1. **Class Names**: Descriptive, purpose-driven names
2. **Field Names**: Consistent with entity field names
3. **Response Suffixes**: Standard suffixes (`SuccessResponse`)
4. **Relationship Fields**: Match entity relationship names

## Reconstruction Guidelines

### Response Class Structure
```typescript
// 1. Import dependencies
import { ApiProperty } from '@nestjs/swagger';
import { BasePermissionProfileResponse } from '../../../base/responseBaseClass';

// 2. Define response class
export class EntityResponseClass extends BaseResponseClass {
  // 3. Document organizational references
  @ApiProperty({
    description: 'Clear field description',
    required: false,
    nullable: true,
  })
  organizationUUID?: string;
  
  // 4. Define relationships
  @ApiProperty({
    description: 'Related entity description',
    required: true,
    nullable: false,
    type: () => RelatedEntityResponse,
  })
  relatedEntity: RelatedEntityResponse;
}
```

### Best Practices
1. **Consistent Patterns**: Follow established response patterns
2. **Complete Documentation**: Document all fields thoroughly
3. **Type Safety**: Maintain strong typing throughout
4. **Relationship Handling**: Properly handle entity relationships

### Testing Considerations
1. **Response Structure**: Verify response structure matches documentation
2. **Type Checking**: Ensure TypeScript compilation
3. **Swagger Generation**: Verify API documentation generation
4. **Data Integrity**: Validate response data consistency

## Use Case Matrix

| Response Class | Primary Use Case | Includes Files | Includes Attendance | Admin Context |
|----------------|------------------|----------------|-------------------|---------------|
| `Default` | Standard operations | ❌ | ❌ | ❌ |
| `WithFile` | File management | ✅ | ❌ | ❌ |
| `WithTotalCount` | Administrative views | ❌ | ✅ | ✅ |
| `WithAttendanceInfo` | Attendance tracking | ✅ | ✅ | ❌ |
| `Synchronization` | Cross-org sync | ❌ | ❌ | ❌ |

---

*This documentation covers the TongPlace Permission Profiles responses module, which defines structured API response formats for permission profile management operations in the 현장통 (HongTong) construction site management system.*