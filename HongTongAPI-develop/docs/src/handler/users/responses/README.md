# Users Responses Module

## Overview

The users/responses module contains response DTOs (Data Transfer Objects) for the users domain, defining the structure of API responses returned by user-related endpoints. This module is critical P1 infrastructure that standardizes user data presentation across the entire authentication and user management system.

## Technical Architecture

### Module Location
- **Path**: `src/handler/users/responses/`
- **Priority**: P1 (Core business functionality)
- **Module Type**: Response DTO collection
- **Dependencies**: Base response classes, profiles module, admin-profiles module

### File Structure
```
users/responses/
├── get-all-permissions-and-permission-profiles.success.response.ts  # Permission aggregation
├── get-cognito-token.success.response.ts                           # AWS Cognito integration
├── get-sales-manager-profile.success.response.ts                   # Sales manager details
├── search-users.success.response.ts                                # User search results
├── update-permission-role-state-by-admin.success.response.ts       # Permission updates
├── update-sales-manager-profile.success.response.ts                # Profile updates
├── user-sign-out.success.response.ts                              # Sign-out operations
├── user.conflict.response.ts                                       # Conflict error handling
├── user.success.response.ts                                        # Core user responses
└── users-token.success.response.ts                                 # Token refresh
```

## Core Components Analysis

### 1. Core User Response Types

#### UserDefaultSuccessResponse
- **Purpose**: Base user information structure
- **Key Features**:
  - Extends BaseParanoidResponse (UUID, timestamps, soft delete)
  - Contains locale, phone (ID), state, deviceToken
  - Uses enum-based state validation with GFM table documentation
  - Integrates with USER_STATE enum for status management

#### UserWithProfileSuccessResponse
- **Purpose**: User data with complete profile information
- **Features**: Merges UserDefaultSuccessResponse with ProfileDefaultSuccessResponse

#### UserSignInSuccessResponse
- **Purpose**: Authentication response structure
- **Components**:
  - User data with profile and file list
  - Access token (nullable)
  - Refresh token (nullable)
  - Designed for JWT-based authentication flow

### 2. Permission Management Responses

#### GetAllMergedPermissionsAndPermissionProfilesSuccessResponse
- **Purpose**: Complex permission aggregation across all resource types
- **Structure**:
  - Permission type enumeration (Contractor, PartnerCompany, TongPlace)
  - Role-based access control data
  - Permission state management
  - Resource UUID mapping
  - Profile information merge (name, birthDay, gender, phone, affiliation)

#### PermissionResponse
- **Purpose**: Resource-specific permission mapping
- **Structure**:
  ```typescript
  {
    Contractor: { 'contractorUUID': ['OWNER', 'CO_OWNER', 'MANAGER'] },
    PartnerCompany: { 'partnerCompanyUUID': ['OWNER', 'CO_OWNER', 'MANAGER'] },
    Team: { 'teamUUID': ['OWNER', 'CO_OWNER', 'MANAGER'] },
    TongPlace: { 'tongPlaceUUID': ['OWNER', 'CO_OWNER', 'MANAGER'] }
  }
  ```

### 3. Authentication & Token Management

#### GetCognitoIdentityResponse
- **Purpose**: AWS Cognito integration response
- **Components**:
  - IdentityId: Cognito user identifier
  - Token: Time-limited access token
  - Region: AWS region configuration
  - Bucket: S3 bucket for file operations
  - IdentityPoolId: Cognito pool identifier

#### RefreshAccessTokenSuccessResponse
- **Purpose**: Token refresh operations
- **Implementation**: Uses PickType from UserSignInSuccessResponse for accessToken field

### 4. Search & Management Responses

#### SearchUsersSuccessResponse
- **Purpose**: User search functionality
- **Features**:
  - Profile-based search results (name, phone number)
  - Pagination support with totalCount
  - Integration with ProfileWithOwnerSuccessResponse

#### SearchSalesManagersSuccessResponse  
- **Purpose**: Sales manager specific search
- **Features**: Similar structure but uses AdminProfileWithUserResponse

### 5. Specialized Operations

#### UserSignOutSuccessResponse
- **Purpose**: Sign-out operation status
- **Components**:
  - isDeviceTokenRemoveSuccess: FCM token cleanup
  - isConnectionRemoveSuccess: WebSocket connection cleanup

#### ConflictCreateShortLinkResponse
- **Purpose**: Error handling for user conflicts
- **Features**:
  - CreateShortLinkUserErrorStateEnum integration
  - GFM table documentation for error states
  - ConflictException handling

## Integration Points

### External Dependencies
- **BaseParanoidResponse**: Core response structure with UUID, timestamps
- **ProfileDefaultSuccessResponse**: User profile data structure
- **AdminProfileWithUserResponse**: Admin-specific profile structure
- **CreateTongPlaceAttendanceBodyDto**: Attendance parameter integration

### Internal Dependencies
- **USER_TYPE enum**: Role-based access control
- **USER_STATE enum**: User status management
- **GENDER_ENUM**: Profile gender field
- **CreateShortLinkUserErrorStateEnum**: Error state management

### Cross-Module Integration
- **Profiles Module**: User profile data integration
- **Admin-Profiles Module**: Sales manager functionality
- **Attendances Module**: Attendance parameter passing
- **Referral-Codes Module**: Sales manager referral tracking

## Business Logic & Rules

### 1. Permission Hierarchy
- **OWNER**: Full administrative access
- **CO_OWNER**: Shared administrative privileges
- **MANAGER**: Limited management access
- **USER**: Basic user permissions

### 2. Authentication Flow
1. User sign-in returns user data + JWT tokens
2. Token refresh provides new access tokens
3. Sign-out cleans up device tokens and connections
4. Cognito integration for AWS resource access

### 3. User State Management
- Uses USER_STATE enum for status tracking
- Integrates with soft delete through BaseParanoidResponse
- State transitions managed through admin endpoints

### 4. Multi-Resource Permission Model
- Single user can have permissions across multiple resource types
- Permission profiles provide additional metadata per resource
- State-based approval workflow for permission requests

## Technical Specifications

### Response Structure Patterns
1. **Success Responses**: Structured data with ApiProperty documentation
2. **Error Responses**: Enum-based error states with descriptive messaging
3. **Pagination**: totalCount field for search operations
4. **Nullable Fields**: Explicit nullable handling in response types

### Documentation Standards
- **ApiProperty**: Complete Swagger documentation for all fields
- **GFM Tables**: Markdown tables for enum documentation
- **Type Safety**: Strong typing with enum constraints
- **Description Quality**: Business-oriented field descriptions

### Performance Considerations
- **Lazy Loading**: Promise-based relationships in entities
- **Data Aggregation**: Complex permission merging in single response
- **Token Management**: Separate endpoints for refresh operations

## Reconstruction Guidelines

### 1. Adding New Response Types
```typescript
export class NewUserResponseType extends BaseParanoidResponse {
  @ApiProperty({
    description: 'Clear business description',
    required: true,
    nullable: false,
  })
  fieldName: DataType;
}
```

### 2. Permission Response Extension
- Follow existing permission type patterns
- Include resource UUID mapping
- Maintain role hierarchy consistency
- Document permission states clearly

### 3. Error Response Patterns
- Use enum-based error states
- Include GFM table documentation
- Provide clear business context
- Handle nullable fields appropriately

### 4. Integration Requirements
- Import from base response classes
- Reference related module responses
- Maintain enum consistency
- Document cross-module dependencies

## Security Considerations

### 1. Data Exposure Control
- Sensitive fields marked as nullable
- Permission-based data filtering
- User state validation before data exposure

### 2. Token Security
- JWT tokens properly typed as nullable
- Refresh token separation from access token
- Cognito integration for secure AWS access

### 3. Permission Validation
- Role-based access control enforcement
- State-based permission approval
- Resource-specific permission scoping

This module serves as the critical interface layer between the user domain business logic and API consumers, ensuring consistent data presentation and proper security boundaries across all user-related operations in the HongTong construction management system.