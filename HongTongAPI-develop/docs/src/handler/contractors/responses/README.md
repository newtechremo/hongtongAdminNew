# Contractors Responses Module

## Overview

This module contains API response DTOs for the Contractors domain, which manages individual contractors (개인 근로자) in the HongTong construction management system. The responses module defines the structure of data returned by contractor-related API endpoints, ensuring consistent and well-documented API contracts.

## Component Purpose

**Domain**: Contractor Management (개인 근로자 관리)  
**Type**: P1 - Major Business Domain  
**Location**: `./src/handler/contractors/responses`  
**Dependencies**: Users responses, Base response classes, Permission modules

The responses module serves as the output contract layer for the Contractors API, defining structured response formats that include contractor information, permissions, search results, and administrative data views.

## Technical Architecture

### Module Structure

```
responses/
├── contractor-find-for-back-office.success.response.ts     # Back office search responses
├── contractor-find-permissions.success.response.ts         # Permission-related responses  
├── contractor-request-img.success.response.ts              # Image request responses
├── contractor.success.response.ts                          # Core contractor responses
├── find-owner-participated-tong-place-permission-list-success.response.ts  # TongPlace permissions
└── search-contractor-tong-place.success.response.ts        # TongPlace search responses
```

### Dependencies

#### Internal Dependencies
- `../../users/responses/user.success.response` - User response DTOs
- `../../contractor-permissions/responses/contractor-manage-permissions.success.response` - Permission responses
- `../../tong-place-permission-profiles/responses/tong-place-permission-profile.success.response` - TongPlace permission profiles
- `../../tong-places/responses/tong-place.success.response` - TongPlace responses
- `../../job-titles/responses/job-title.success.response` - Job title responses
- `../../../base/responseBaseClass` - Base response classes

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `../../../utils/EnumUtil` - Enum utility functions
- `../../../utils/MarkDownUtils` - Markdown table generation
- `../../../settings/QuotaManager` - Permission and initialization states

## Core Implementation Details

### 1. Base Contractor Response (`contractor.success.response.ts`)

**Primary Response Class**: `ContractorDefaultSuccessResponse`

**Key Features**:
- Extends `BaseParanoidResponse` for common entity fields
- Includes business registration validation
- Supports timezone localization
- Provides initialization state tracking
- Features comprehensive address and contact information

**Critical Fields**:
```typescript
name: string                              // Contractor company name
allowState: PERMISSION_STATE             // Permission status with enum table
initializationState: INITIALIZATION_STATE // Setup progress tracking
businessRegisterNumber: string          // Required business registration
timeZoneLocale: TIME_ZONE               // IANA timezone support
ownerUUID: string                       // Owner reference
version: number                         // Entity versioning
```

**Specialized Variants**:
- `ContractorBasicSelectSuccessResponse` - Minimal data for listings
- `GetContractorBasicSelectSuccessResponse` - Paginated basic contractor list
- `ContractorWithOwnerProfileSuccessResponse` - Includes owner profile data

### 2. Administrative Responses (`contractor-find-for-back-office.success.response.ts`)

**Purpose**: Back office administrative interface responses

**Main Classes**:
- `SearchContractorForBackOfficeAdminItemSuccessResponse` - Single contractor with owner
- `SearchContractorForBackOfficeSuccessResponse` - Paginated search results

**Features**:
- Combines contractor data with owner information
- Provides total count for pagination
- Designed for administrative oversight and management

### 3. Permission Management Responses (`contractor-find-permissions.success.response.ts`)

**Purpose**: Contractor permission and role management

**Key Response Classes**:

#### Owner and Co-Owner Management
- `ConTractorFindOwnerAndCoOwnerSuccessResponse` - Owner/co-owner/manager lists
- `ConTractorSearchOwnerAndCoOwnerSuccessResponse` - Search results for permissions
- `ConTractorFindOneOwnerAndCoOwnerSuccessResponse` - Single permission details

#### User Participation Search
- `SearchContractorParticipatedUsersSuccessResponse` - Users who have worked at contractor sites

**User Role Integration**:
- Supports `USER_TYPE.OWNER`, `USER_TYPE.CO_OWNER`, `USER_TYPE.MANAGER`
- Links to TongPlace permission profiles for attendance tracking
- Provides search and pagination capabilities

### 4. TongPlace Participation (`find-owner-participated-tong-place-permission-list-success.response.ts`)

**Purpose**: Track contractor participation in TongPlaces (현장)

**Main Response**: `FindOwnerParticipatedTongPlacePermissionListSuccessResponse`

**Features**:
- `TongPlacePermissionProfileWithRoleSuccessResponse` - Specialized permission profile with roles
- Role-based access control integration
- Links contractors to specific TongPlaces with role definitions
- Supports user participation tracking across multiple construction sites

### 5. TongPlace Search Integration (`search-contractor-tong-place.success.response.ts`)

**Purpose**: Search contractors within TongPlace context

**Key Classes**:
- `OwnerNameAndJobTitle` - Owner identification with job title
- `TongPlaceWithOwnerInfo` - TongPlace data enhanced with owner details
- `SearchContractorTongPlaceSuccessResponse` - Complete search result

**Business Logic**:
- Combines contractor, TongPlace, and owner information
- Enables cross-referencing between contractors and construction sites
- Supports hierarchical permission and role management

### 6. Image Management (`contractor-request-img.success.response.ts`)

**Purpose**: Handle contractor document image requests

**Response**: `ContractorRequestSetBusinessRegisterNumberImgSuccessResponse`

**Features**:
- Extends base contractor response
- Adds business registration document image URL
- Supports document verification workflows

## Business Logic and Rules

### Permission State Management
- **PERMISSION_STATE** enum controls contractor access levels
- Integration with quota management system
- Initialization state tracking for onboarding processes

### Initialization Workflow
- **INITIALIZATION_STATE** tracks setup completion
- `ALL_INITIALIZED` indicates fully configured contractor
- Progressive disclosure of features based on completion status

### Geographic and Timezone Support
- Address with latitude/longitude coordinates
- IANA timezone specification for international operations
- Localization support for multi-region deployments

### Document Management
- Business registration number validation (required)
- Optional D-U-N-S number support for international contractors
- Image document handling for verification processes

## Integration Points

### User Management Integration
- Owner assignment and management
- User profile integration through `UserWithProfileSuccessResponse`
- Role-based access control across user types

### TongPlace System Integration
- Permission profiles link contractors to construction sites
- Role inheritance and management
- Attendance tracking integration

### Permission System Integration
- Hierarchical permission management (Owner → Co-Owner → Manager → User)
- Permission profiles enable fine-grained access control
- Cross-domain permission tracking

### Administrative Interface Integration
- Back office search and management capabilities
- Administrative oversight with owner information
- Bulk operations support through paginated responses

## Technical Specifications

### Response Pattern Compliance
- All responses extend appropriate base classes
- Consistent use of `@ApiProperty` decorators for Swagger documentation
- Nullable field handling with explicit type definitions
- Required/optional field designation

### Documentation Standards
- Comprehensive Korean descriptions for business users
- GFM table generation for enum documentation
- Type safety through TypeScript generics
- Swagger integration for API documentation

### Data Transformation
- `PickType` and `OmitType` utilities for response composition
- Type-safe field selection and exclusion
- Reusable response components

### Pagination Support
- Consistent totalCount fields for pagination
- Array-based response structures
- Search result metadata inclusion

## Reconstruction Guidelines

### Adding New Response Types

1. **Identify Response Scope**
   ```typescript
   // Determine if extending existing responses or creating new ones
   export class NewContractorFeatureResponse extends ContractorDefaultSuccessResponse {
     // Add specific fields
   }
   ```

2. **Follow Naming Conventions**
   - Use descriptive names ending in `SuccessResponse`
   - Include action context (Find, Search, Create, Update)
   - Specify scope (ForBackOffice, WithPermissions, etc.)

3. **Implement Documentation**
   ```typescript
   @ApiProperty({
     description: 'Clear Korean description for business users',
     required: true,
     nullable: false,
     type: () => RelatedType, // For complex types
   })
   ```

4. **Handle Enums and Complex Types**
   ```typescript
   description: `Field description ${generateGFMTable([
     ['키', '설명'],
     ...getKenAndValueArrayFromEnum(ENUM_TYPE),
   ])}`,
   enum: ENUM_TYPE,
   ```

### Extending Permission Integration

1. **New Permission Types**
   - Extend existing permission response patterns
   - Maintain role hierarchy consistency
   - Link to appropriate permission profile types

2. **Cross-Domain Relationships**
   - Use composition over inheritance for complex relationships
   - Maintain type safety through generic types
   - Document relationship semantics clearly

### Performance Considerations

1. **Response Size Optimization**
   - Use `PickType` for minimal data requirements
   - Implement specialized responses for different use cases
   - Consider pagination for large datasets

2. **Database Integration**
   - Align response structures with entity relationships
   - Minimize N+1 query patterns through proper eager loading
   - Support efficient search and filtering operations

## Security Considerations

### Data Exposure Control
- Sensitive business information protection
- Role-based field visibility
- Administrative vs. user response differentiation

### Business Registration Security
- Business registration number handling
- Document image access control
- Verification status tracking

This documentation covers the comprehensive response structure for the Contractors domain, providing the foundation for consistent API contract management and client integration.