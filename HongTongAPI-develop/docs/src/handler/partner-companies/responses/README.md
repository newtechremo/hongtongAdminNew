# Partner Companies Responses Documentation

## Overview
This folder contains response type definitions for the Partner Companies domain, establishing the API contract for all partner company-related endpoints. These response classes define the structure of data returned to clients, ensuring consistent API interfaces and comprehensive Swagger documentation for **협력업체** (partner company) operations.

## Module Context
- **Domain**: Partner Company Management (P1 Priority - Core Business Functionality)
- **Purpose**: API response layer defining client-facing data contracts
- **Role**: Transforms internal entity data into standardized API responses
- **Integration**: Provides type-safe response definitions for REST API endpoints

## Technical Architecture

### Response Structure Pattern
All response classes follow the established NestJS API pattern with:
- **Base Class Extension**: Inherits from common response base classes
- **Swagger Integration**: Complete `@ApiProperty()` documentation
- **Type Safety**: TypeScript interfaces for compile-time validation
- **Business Context**: Korean descriptions for business stakeholders
- **Consistent Structure**: Unified response patterns across all endpoints

### File Organization
```
responses/
├── partner-company.success.response.ts                      # Core partner company responses
├── partner-company-find-permissions.success.response.ts     # Permission-related responses  
├── partner-company-update.success.response.ts               # Update operation responses
├── partner-company-remove.success.response.ts               # Deletion operation responses
└── search-partner-company-tong-place.success.response.ts    # Search and discovery responses
```

## Core Implementation Details

### 1. Core Partner Company Responses (`partner-company.success.response.ts`)

#### PartnerCompanyDefaultSuccessResponse
**Purpose**: Standard partner company data representation for API consumers

```typescript
export class PartnerCompanyDefaultSuccessResponse extends BaseParanoidResponse {
  // Core business data
  name: string;                    // 협력사 이름
  businessRegisterNumber: string; // 협력사 사업자 등록 번호
  timeZoneLocale: TIME_ZONE;      // Timezone with GFM table documentation
  
  // Contact information
  email?: string;                 // 협력사 이메일  
  tel?: string;                   // 협력사 연락처
  phone?: string;                 // 협력사 핸드폰
  locale?: string;                // 협력사 locale
  
  // Location data
  address?: string;               // 협력사 주소
  addressDetail?: string;         // 협력사 주소 상세
  longitude?: number;             // 주소 경도
  latitude?: number;              // 주소 위도
  
  // Digital assets
  logoImg?: string;               // 로고 이미지
  businessRegisterNumberImg?: string; // 사업자 등록증 이미지
  
  // Business identifiers
  dunsNumber?: string;            // D-U-N-S 번호
  
  // System metadata
  version: number;                // 엔티티 버전
  ownerUUID: string;             // ownerUUID
}
```

**Key Features**:
- **Base Class**: Extends `BaseParanoidResponse` (includes UUID, timestamps, soft delete info)
- **Timezone Documentation**: Uses `generateGFMTable()` for rich enum documentation
- **Business Validation**: Exposes all business-critical fields with Korean descriptions
- **File URLs**: Ready-to-use URLs for logo and business registration document downloads
- **Version Control**: Includes entity version for optimistic locking support

### 2. Permission Management Responses (`partner-company-find-permissions.success.response.ts`)

#### PartnerCompanyFindOwnerAndCoOwnerSuccessResponse
**Purpose**: Returns paginated list of partner company permissions for high-privilege users

```typescript
export class PartnerCompanyFindOwnerAndCoOwnerSuccessResponse {
  partnerCompanyPermissions: PartnerCompanyPermissionDefaultSuccessResponse[];
  totalCount?: number;
}
```

**Business Context**:
- **Target Roles**: `OWNER`, `CO_OWNER`, `MANAGER` only
- **Pagination Support**: Includes total count for pagination UI
- **Permission Detail**: Full permission objects with user and role information

#### PartnerCompanySearchOwnerAndCoOwnerSuccessResponse  
**Purpose**: Search-optimized version of permission listing

```typescript
export class PartnerCompanySearchOwnerAndCoOwnerSuccessResponse {
  partnerCompanyPermissions: PartnerCompanySearchPermissionDefaultSuccessResponse[];
  totalCount?: number;
}
```

**Optimization Features**:
- **Reduced Payload**: Uses search-optimized permission response type
- **Performance Focus**: Lighter data structure for search operations
- **Same Business Logic**: Maintains same role restrictions as find operation

#### PartnerCompanyFindOneOwnerAndCoOwnerSuccessResponse
**Purpose**: Single permission record retrieval

```typescript
export class PartnerCompanyFindOneOwnerAndCoOwnerSuccessResponse {
  partnerCompanyPermission: PartnerCompanySearchPermissionDefaultSuccessResponse;
}
```

**Use Cases**:
- **Permission Details**: Individual user permission inspection
- **Role Verification**: Confirm specific user's role in partner company
- **Authorization Checks**: Support for role-based access control

#### SearchPartnerCompanyParticipatedUsersSuccessResponse
**Purpose**: Find users who have participated in partner company activities

```typescript
export class SearchPartnerCompanyParticipatedUsersSuccessResponse {
  tongPlacePermissionProfiles: TongPlacePermissionProfileDefaultSuccessResponse[];
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
  totalCount?: number;
}
```

**Complex Business Logic**:
- **Cross-Domain Search**: Searches through TongPlace permission profiles
- **Activity-Based Results**: Only users who have actually participated (attended work)
- **Context Preservation**: Includes partner company details for UI context
- **Performance Optimization**: Pre-filtered results based on attendance history

#### GetPartnerCompanyWithTongPlaceUUIDWithContractorUUIDSuccessResponse
**Purpose**: Enhanced partner company details with team information

```typescript
export class GetPartnerCompanyWithTongPlaceUUIDWithContractorUUIDSuccessResponse 
  extends PartnerCompanyDefaultSuccessResponse {
  partnerCompanyTeamList: PartnerCompanyTeamDefaultSuccessResponse[];
}
```

**Enhanced Features**:
- **Team Integration**: Includes all partner company teams
- **Context-Aware**: Filtered by TongPlace and Contractor context
- **Organizational View**: Provides complete organizational structure

### 3. Update Operation Responses (`partner-company-update.success.response.ts`)

#### PartnerCompanyUpdateSuccessResponse
**Purpose**: Confirms successful partner company modification

```typescript
export class PartnerCompanyUpdateSuccessResponse {
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
}
```

**Update Confirmation**:
- **Complete Data Return**: Returns full updated partner company object
- **Client Synchronization**: Allows client to update local data state
- **Validation Confirmation**: Proves all validations passed successfully
- **Audit Trail**: Provides updated version number for tracking changes

### 4. Deletion Operation Responses (`partner-company-remove.success.response.ts`)

#### PartnerCompanyRemoveSuccessResponse
**Purpose**: Confirms soft deletion of partner company

```typescript
export class PartnerCompanyRemoveSuccessResponse {
  softRemovedPartnerCompany: PartnerCompanyDefaultSuccessResponse;
}
```

**Soft Delete Confirmation**:
- **Data Preservation**: Returns the soft-deleted entity with `deletedAt` timestamp
- **Audit Compliance**: Maintains complete record of deletion operation
- **Rollback Support**: Enables potential restoration if needed
- **Legal Compliance**: Satisfies data retention requirements

### 5. Search and Discovery Responses (`search-partner-company-tong-place.success.response.ts`)

#### SearchPartnerCompanyTongPlaceSuccessResponse
**Purpose**: Search results for partner companies within TongPlace context

```typescript
export class SearchPartnerCompanyTongPlaceSuccessResponse {
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
  tongPlace: TongPlaceWithOwnerInfo;
  count: number;
}
```

**Search Features**:
- **Contextual Results**: Partner company data within specific TongPlace context
- **TongPlace Details**: Includes TongPlace information with owner details
- **Result Metrics**: Provides count information for UI display
- **Cross-Domain Integration**: Seamlessly combines partner company and TongPlace data

## Business Logic Integration

### Permission-Based Data Filtering
Response objects implement business rules through selective data exposure:

```typescript
// Example permission-based filtering
if (userRole === 'OWNER' || userRole === 'CO_OWNER' || userRole === 'MANAGER') {
  // Return full permission details
  return PartnerCompanyFindOwnerAndCoOwnerSuccessResponse;
} else {
  // Return limited data or deny access
  throw new ForbiddenException();
}
```

### Cross-Domain Data Aggregation
Many responses combine data from multiple domains:
- **Partner Company + TongPlace**: Location and project context
- **Partner Company + User**: Ownership and permission information  
- **Partner Company + Team**: Organizational structure
- **Partner Company + Attendance**: Activity-based search results

### Timezone and Localization
Response objects include localization support:
- **Timezone Awareness**: All timestamps include timezone context
- **Korean Descriptions**: Business-focused Korean documentation
- **International Support**: DUNS numbers and locale information
- **Cultural Adaptation**: Address formats appropriate for Korean businesses

## API Documentation Integration

### Swagger Enhancement
All response classes include comprehensive Swagger documentation:

```typescript
@ApiProperty({
  description: `Intl, IANA 에서 지원하는 time zone. ${generateGFMTable([
    ['키', '값'],
    ...getKenAndValueArrayFromEnum(TIME_ZONE),
  ])}`,
  required: true,
  nullable: false,
})
timeZoneLocale: TIME_ZONE;
```

**Documentation Features**:
- **Rich Descriptions**: Korean business context with technical details
- **Enum Tables**: Generated markdown tables for complex enums
- **Requirement Clarity**: Explicit required/optional field marking
- **Type Information**: Complete TypeScript type definitions

### Client Code Generation
Response types support automatic client code generation:
- **OpenAPI Compliance**: Full OpenAPI 3.0 specification support
- **TypeScript Clients**: Generate type-safe client libraries
- **SDK Support**: Enable automatic SDK generation for multiple languages
- **Contract Testing**: Support contract-based testing approaches

## Performance Considerations

### Data Transfer Optimization
Response objects are optimized for efficient data transfer:

```typescript
// Lightweight search responses
PartnerCompanySearchPermissionDefaultSuccessResponse  // Reduced fields
vs
PartnerCompanyPermissionDefaultSuccessResponse        // Complete data
```

### Lazy Loading Integration
Response objects respect entity lazy loading patterns:
- **Promise Resolution**: Work with TypeORM Promise-based relationships
- **Selective Loading**: Include only requested relationship data
- **Performance Monitoring**: Support query performance tracking

### Caching Support
Response objects are designed for effective caching:
- **Immutable Structure**: Stable data structure for caching keys
- **Version-Aware**: Support for cache invalidation based on entity versions
- **Relationship Caching**: Efficient caching of related entity data

## Integration Points

### 1. Controller Integration
```typescript
@ApiOkResponse({
  description: '조회 성공. 조회된 협력사 정보.',
  type: PartnerCompanyDefaultSuccessResponse,
})
async findPartnerCompany(): Promise<PartnerCompanyDefaultSuccessResponse> {
  // Controller implementation
}
```

### 2. Service Layer Integration
```typescript
// Service method returns response-ready objects
async findPartnerCompany(dto: FindPartnerCompanyDto): Promise<PartnerCompanyDefaultSuccessResponse> {
  const entity = await this.repository.findOne(/*...*/);
  return this.transformToResponse(entity);
}
```

### 3. Exception Handling Integration
```typescript
// Consistent error responses alongside success responses
@ApiBadRequestResponse({
  description: BAD_REQUEST_RESPONSE_MESSAGE,
  type: BadRequestResponse,
})
```

## Error Response Patterns

### Standard Error Integration
While this folder focuses on success responses, it integrates with standard error responses:
- **BadRequestResponse**: Validation errors
- **UnauthorizedResponse**: Authentication failures  
- **ForbiddenResponse**: Authorization failures
- **NotFoundResponse**: Resource not found errors

### Business Logic Error Responses
Custom error responses for business rule violations:
- **Duplicate Business Registration**: Unique constraint violations
- **Invalid Owner Assignment**: Ownership validation failures
- **TongPlace Association Required**: Business rule enforcement

## Reconstruction Guidelines

### Adding New Response Types
1. **Follow Naming Convention**: `{operation}-{domain}.success.response.ts`
2. **Extend Base Classes**: Use appropriate base response classes
3. **Complete Documentation**: Include comprehensive `@ApiProperty` definitions
4. **Business Context**: Provide Korean descriptions for business fields
5. **Type Safety**: Ensure compile-time type checking

### Modifying Existing Responses
1. **Backward Compatibility**: Avoid breaking changes to public APIs
2. **Version Management**: Consider API versioning for significant changes
3. **Documentation Updates**: Keep Swagger documentation current
4. **Client Impact Assessment**: Evaluate impact on existing API consumers

### Performance Optimization
1. **Field Selection**: Only include necessary fields in response objects
2. **Pagination Support**: Add pagination for list responses
3. **Caching Headers**: Include appropriate caching metadata
4. **Compression**: Design for effective response compression

### Testing Strategy
1. **Response Validation**: Test all response fields against actual entity data
2. **Documentation Testing**: Verify Swagger documentation accuracy
3. **Type Safety Testing**: Compile-time type checking for all responses
4. **Integration Testing**: End-to-end API response validation

### Best Practices
1. **Consistent Structure**: Maintain uniform response patterns
2. **Error Handling**: Include comprehensive error response coverage
3. **Performance Focus**: Optimize for client consumption patterns
4. **Documentation Quality**: Provide clear, actionable API documentation
5. **Business Alignment**: Ensure responses serve actual business needs

---

**Last Updated**: Based on codebase analysis as of current review
**Priority**: P1 (Core Business Functionality)
**Domain**: Partner Company Management  
**Dependencies**: Partner Company Permissions, TongPlaces, Users, Teams