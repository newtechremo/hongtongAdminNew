# TongPlace Responses Component Documentation

## Overview

The `tong-places/responses` directory contains API response type definitions for the TongPlace core domain. This is a **P1 priority component** representing core business functionality for construction site (현장) management. The component provides comprehensive response schemas for all TongPlace-related API endpoints, implementing a standardized response structure across the entire domain.

## Technical Architecture

### Component Structure

```
src/handler/tong-places/responses/
├── create-tong-places-transaction.success.response.ts  # Transaction creation responses
├── initiate-initialization.success.response.ts         # Initialization workflow responses
├── tong-place-accessible-with-info.success.response.ts # Access control & info responses
├── tong-place-add-payment-method.success.response.ts   # Payment method integration
├── tong-place-contractor-change-allow-state.success.response.ts # State management
├── tong-place-find-for-back-office.success.response.ts # Admin interface responses
├── tong-place-find-permissions.success.response.ts     # Permission management
├── tong-place-with-owner.success.response.ts           # Owner relationship
├── tong-place-with-payment-method.success.response.ts  # Payment integration
└── tong-place.success.response.ts                      # Core entity responses
```

### Dependencies

#### Internal Dependencies
- `../../../base/responseBaseClass` - Base response inheritance
- `../../contractors/responses/` - Contractor response types
- `../../users/responses/` - User response types  
- `../../payments/responses/` - Payment response types
- `../../payment-method/responses/` - Payment method types
- `../../tong-place-*` modules - Related domain responses
- `../enum/` - TongPlace enumerations
- `../../../utils/` - Utility functions
- `../../../settings/QuotaManager` - Permission states

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- TypeScript type definitions

## Core Implementation Details

### 1. Base Response Patterns

#### Standard Response Structure
All TongPlace responses inherit from `BaseParanoidResponse` providing:
```typescript
export class TongPlaceDefaultSuccessResponse extends BaseParanoidResponse {
  // Standard fields: uuid, createdAt, updatedAt, deletedAt
  // TongPlace-specific fields
}
```

#### Comprehensive Field Set
- **Identification**: `uuid`, `name`, `ownerUUID`
- **Classification**: `industryClassification`, `placeClassification`, `constructionType`
- **Location**: `address`, `addressDetail`, `longitude`, `latitude`, `tongPlaceCoordinated`
- **Business**: `businessRegisterNumber`, `dunsNumber`, `contractorName`, `affiliatedCompany`
- **Construction**: `constructionStartDate`, `constructionEndDate`, `constructionAmount`
- **Status**: `state`, `allowState`, `allowStateSorting`, `initializationState`
- **Configuration**: `timeZoneLocale`, `locale`, `tongPlaceNumber`
- **Images**: `placeImg`, `businessRegisterNumberImg`
- **Compliance**: `workersCompensationClaimNumber`

### 2. State Management Responses

#### TongPlace State Enum Integration
```typescript
// Documents all possible construction site states
state: TongPlaceStateType; // NOT_STARTED, IN_OPERATION, COMPLETED, STOPPED

// Permission state with sorting support
allowState: PERMISSION_STATE; // REQUESTED, ALLOWED, DISALLOWED
allowStateSorting: number; // 0, 1, 2 for sorting optimization
```

#### Initialization State Tracking
```typescript
initializationState: INITIALIZATION_STATE; // Tracks setup completion
```

### 3. Complex Response Compositions

#### Transaction Creation Response
```typescript
export class CreateTongPlaceTransactionsInTongPlaceControllerSuccessResponse {
  existOrCreatedContractor: ContractorDefaultSuccessResponse;
  createTongPlacesTransaction: CreateTongPlacesTransactionDefaultSuccessResponse;
}
```

#### Access Control with Information
```typescript
export class TongPlaceAccessibleWithInfoSuccessResponse {
  tongPlace: TongPlaceDefaultSuccessResponse;
  contractor: ContractorDefaultSuccessResponse;
  attendanceInfo: TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse;
  latestAttendance: TongPlaceAttendanceWithRelations;
}
```

#### Comprehensive Access Response
```typescript
export class TongPlaceAccessibleAndNotAccessibleWithInfoSuccessResponse {
  accessibleWithInfos: TongPlaceAccessibleWithInfoSuccessResponse[];
  tongPlacePermissions: TongPlacePermissionDefaultSuccessResponse[];
}
```

### 4. Initialization Workflow Responses

#### Base Initialization Response
```typescript
export class InitiateInitializationSuccessBaseResponse {
  jobId: string | null; // BullMQ job identifier or null if not needed
  isActive: boolean; // Execution status tracking
}
```

#### Entity-Specific Initialization
- `InitiateInitializationTongPlaceSuccessBaseResponse` - For TongPlace initialization
- `InitiateInitializationContractorSuccessBaseResponse` - For Contractor initialization

### 5. Search and Admin Responses

#### Back Office Admin Search
```typescript
export class SearchTongPlaceForBackOfficeAdminItemSuccessResponse extends TongPlaceDefaultSuccessResponse {
  owner: UserDefaultSuccessResponse;
  tongPlaceSignState: TongPlaceApproveSuccessBaseResponse; // Approval workflow state
}

export class SearchTongPlaceForBackOfficeAdminSuccessResponse {
  tongPlaceList: SearchTongPlaceForBackOfficeAdminItemSuccessResponse[];
  totalCount: number; // Pagination support
}
```

#### Permission Management Responses
```typescript
// Owner/Co-Owner/Manager permission listings
export class TongPlaceFindOwnerAndCoOwnerSuccessResponse {
  tongPlacePermissions: TongPlacePermissionDefaultSuccessResponse[];
  totalCount?: number;
}

// User search with permission profiles
export class SearchTongPlaceParticipatedUsersSuccessResponse {
  tongPlacePermissionProfiles: TongPlacePermissionProfileDefaultSuccessResponse[];
  tongPlace: TongPlaceDefaultSuccessResponse;
  totalCount?: number;
}
```

### 6. Payment Integration Responses

#### Payment Method Addition
```typescript
export class TongPlaceAddPaymentMethodSuccessResponse extends PaymentMethodBaseResponse {
  // Inherits: uuid, method, createdAt, updatedAt, deletedAt
}
```

#### Payment Method with TongPlace
```typescript
export class TongPlaceWithPaymentMethodSuccessResponse {
  tongPlace: TongPlaceWithPaymentsSuccessResponse;
  paymentMethod: FindOnePaymentMethodDefaultSuccessResponse;
}
```

## Business Logic and Rules

### 1. Permission State Management
- **REQUESTED**: Initial permission request state (sorting: 0)
- **ALLOWED**: Approved access (sorting: 1)  
- **DISALLOWED**: Denied access (sorting: 2)
- Sorting optimization for UI display using `allowStateSorting` field

### 2. Construction State Lifecycle
- **NOT_STARTED**: Before construction start date
- **IN_OPERATION**: Between start and end dates
- **COMPLETED**: After construction end date
- **STOPPED**: Manually suspended construction

### 3. Initialization Workflow
- Tracks completion of setup tasks through `initializationState`
- `ALL_INITIALIZED` indicates complete setup
- Job-based processing for long-running initialization tasks

### 4. Geographic Data Support
- Coordinates stored as `[longitude, latitude]` pairs
- MongoDB 2dsphere indexing for geospatial queries
- Address normalization and detail fields

## Integration Points

### 1. Cross-Domain Dependencies
- **Contractors**: Contractor information and relationships
- **Users**: Owner and permission management
- **Payments**: Payment method and transaction data
- **Attendances**: Attendance information and statistics
- **Permissions**: Role-based access control

### 2. External Service Integration
- **Payment Processing**: Toss Payments integration
- **Geolocation**: Coordinate validation and mapping
- **File Storage**: AWS S3 for images (place images, business registration)

### 3. Queue System Integration
- **BullMQ**: Initialization job processing
- **Background Tasks**: Long-running setup operations
- **Job Status Tracking**: Active/inactive state management

## Technical Specifications

### 1. API Documentation Standards
- Comprehensive `@ApiProperty` decorators
- Detailed field descriptions in Korean and English
- Enum documentation with GFM tables
- Nullable/required field specifications

### 2. Type Safety
- Strong TypeScript typing throughout
- Enum-based state management
- Proper inheritance hierarchies
- Generic type usage for collections

### 3. Swagger Integration
- Complete OpenAPI documentation
- Response type specifications
- Example data generation
- Error response documentation

### 4. Validation Patterns
- Input validation through DTOs
- Business rule enforcement
- State transition validation
- Permission checking

## Error Handling

### 1. State Validation
- Construction date consistency checks
- Permission state transitions
- Business registration number uniqueness

### 2. Integration Failures
- Payment method validation
- Contractor relationship verification
- User permission validation

## Performance Considerations

### 1. Response Optimization
- Selective field inclusion based on use case
- Pagination support for large datasets
- Sorting optimization fields

### 2. Caching Strategy
- State-based cache invalidation
- Permission-aware caching
- Geographic query optimization

## Reconstruction Guidelines

### 1. Adding New Response Types
1. Inherit from appropriate base response class
2. Add comprehensive `@ApiProperty` decorators
3. Include business validation rules
4. Document enum values with GFM tables
5. Add integration points documentation

### 2. State Management Extensions
1. Define new states in appropriate enums
2. Add sorting optimization fields if needed
3. Update state transition logic
4. Document business rules

### 3. Integration Expansions
1. Import required cross-domain response types
2. Maintain type safety
3. Add comprehensive documentation
4. Update related components

### 4. Performance Optimization
1. Add pagination to large response sets
2. Include total count fields
3. Consider caching implications
4. Optimize geographic queries

## Future Enhancement Opportunities

### 1. Enhanced Geolocation
- Area-based searches
- Distance calculations
- Map integration responses

### 2. Advanced State Management
- State history tracking
- Automated state transitions
- Workflow automation

### 3. Improved Integration
- Real-time status updates
- Enhanced payment workflows
- Advanced permission models

---

This comprehensive documentation covers all aspects of the TongPlace responses component, providing detailed implementation guidance, business rules, and integration patterns for the core construction site management functionality.