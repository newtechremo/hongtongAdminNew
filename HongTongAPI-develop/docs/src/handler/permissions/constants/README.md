# Permissions Constants Documentation

## Component Overview

**Path**: `./src/handler/permissions/constants`  
**Type**: FOLDER - Constants and Type Definitions  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Permission System - Type Definitions  

## Purpose and Role

The permissions constants folder contains TypeScript type definitions and constants for the permission management system in the 현장통 (HongTong) construction site management platform. This component serves as the type definition layer for complex permission aggregation operations that merge user permissions with profile information across different resource types.

## Technical Architecture

### Type Definition Structure

The folder contains a single TypeScript file with critical type definitions:

#### Merged Permissions Type System

**Location**: `src/handler/permissions/constants/get-all-merged-permissions.ts`

The file defines two primary types for handling merged permission and profile data:

1. **GetAllMergedPermissionsWithProfileItemType** - Individual permission item
2. **GetAllMergedPermissionsWithProfiles** - Array of permission items

## Core Implementation Details

### Primary Type Definition

#### GetAllMergedPermissionsWithProfileItemType

**Location**: `src/handler/permissions/constants/get-all-merged-permissions.ts:4`

```typescript
export type GetAllMergedPermissionsWithProfileItemType = {
  // Permission System Fields
  permissionType: 'ContractorPermission' | 'PartnerCompanyPermission' | 'TongPlacePermission';
  permissionUUID: string;
  userUUID: string;
  role: keyof typeof USER_TYPE;
  permissionResourceUUID: string;
  
  // Permission Profile Fields
  permissionProfileType: 'ContractorPermissionProfile' | 'PartnerCompanyPermissionProfile' | 'TongPlacePermissionProfile';
  permissionProfileUUID: string;
  
  // User Profile Information
  name: string;
  birthDay: Date;
  gender: keyof typeof GENDER_ENUM;
  phone: string;
  affiliation: string;
  tongPlaceName?: string | null;
}
```

### Field Categories and Analysis

#### 1. Permission System Fields
These fields define the core permission structure:

- **permissionType**: Union type defining three permission domains
  - `'ContractorPermission'` - Individual contractor permissions
  - `'PartnerCompanyPermission'` - Company-level permissions
  - `'TongPlacePermission'` - Construction site permissions

- **permissionUUID**: Unique identifier for the specific permission record
- **userUUID**: References the user who holds the permission
- **role**: User's role within the permission context (references USER_TYPE enum)
- **permissionResourceUUID**: Identifies the resource being accessed (contractor, company, or site)

#### 2. Permission Profile Fields
These fields link to permission profile definitions:

- **permissionProfileType**: Matching profile types for each permission type
  - `'ContractorPermissionProfile'`
  - `'PartnerCompanyPermissionProfile'`
  - `'TongPlacePermissionProfile'`

- **permissionProfileUUID**: Unique identifier for the permission profile template

#### 3. User Profile Information
Personal information merged with permission data:

- **name**: User's full name
- **birthDay**: Date of birth for identification
- **gender**: Gender information (references GENDER_ENUM)
- **phone**: Contact phone number
- **affiliation**: Organizational affiliation/company
- **tongPlaceName**: Optional construction site name (nullable)

### Aggregate Type Definition

#### GetAllMergedPermissionsWithProfiles

**Location**: `src/handler/permissions/constants/get-all-merged-permissions.ts:25`

```typescript
export type GetAllMergedPermissionsWithProfiles = Array<GetAllMergedPermissionsWithProfileItemType>;
```

This type represents a collection of merged permission-profile items, used for bulk operations and comprehensive permission listings.

## Business Logic and Rules

### Permission System Architecture

The type definitions reflect a sophisticated permission system with three distinct domains:

1. **Contractor-Level Permissions**: Individual worker access rights
2. **Partner Company-Level Permissions**: Company-wide access rights
3. **TongPlace-Level Permissions**: Construction site specific access rights

### Profile Integration

Each permission is associated with a permission profile that defines:
- Specific access rights and capabilities
- Role-based permission templates
- Resource-specific permission sets

### Data Aggregation Pattern

The merged type structure indicates a common operation pattern:
1. Query permissions across multiple domains
2. Join with user profile information
3. Include permission profile details
4. Return unified data structure for UI/reporting

## Integration Points

### Internal Dependencies

1. **USER_TYPE Enum**
   - Location: `src/handler/users/enum/user-type.enum.ts`
   - Purpose: Defines valid user roles (OWNER, CO_OWNER, MANAGER, USER, etc.)
   - Usage: Type-safe role validation

2. **GENDER_ENUM**
   - Location: `src/settings/QuotaManager.ts`
   - Purpose: Gender enumeration for user profiles
   - Usage: Type-safe gender field validation

### Related Permission Entities

The type definitions relate to several permission entities:

1. **ContractorPermission Entity** (`src/handler/contractor-permissions/`)
2. **PartnerCompanyPermission Entity** (`src/handler/partner-company-permissions/`)
3. **TongPlacePermission Entity** (`src/handler/tong-place-permissions/`)

### Permission Profile Entities

1. **ContractorPermissionProfile Entity** (`src/handler/contractor-permission-profiles/`)
2. **PartnerCompanyPermissionProfile Entity** (`src/handler/partner-company-permission-profiles/`)
3. **TongPlacePermissionProfile Entity** (`src/handler/tong-place-permission-profiles/`)

## Technical Specifications

### Type Safety Features

- **Union Types**: Strict enumeration of permission and profile types
- **Enum References**: Type-safe integration with system enums
- **Optional Fields**: Nullable tongPlaceName for flexible data handling
- **UUID Fields**: Consistent UUID typing for entity references

### Data Structure Characteristics

| Field Category | Fields | Purpose |
|----------------|--------|---------|
| Permission Core | 5 fields | Core permission identification and context |
| Profile Links | 2 fields | Permission profile template references |
| User Data | 6 fields | Personal and contact information |

### Usage Patterns

This type is designed for:
- **Permission Auditing**: Comprehensive permission reviews
- **User Management**: Bulk user permission operations  
- **Reporting**: Cross-domain permission analytics
- **API Responses**: Structured permission data transfer

## Use Cases and Applications

### 1. Permission Aggregation Service
```typescript
async getAllMergedPermissions(): Promise<GetAllMergedPermissionsWithProfiles> {
  // Complex query joining permissions, profiles, and user data
  // Returns unified permission view across all domains
}
```

### 2. Admin Dashboard Data
The type structure supports admin interfaces that need to display:
- User permissions across all domains
- Associated permission profiles  
- User personal information
- Contact details for permission management

### 3. Permission Audit Reports
Enables comprehensive permission auditing by providing:
- Complete permission context
- User identification information
- Resource access mappings
- Profile template associations

## Reconstruction Guidelines

### Type Definition Recreation

1. **Import Dependencies**
   ```typescript
   import { USER_TYPE } from '../../users/enum/user-type.enum';
   import { GENDER_ENUM } from '../../../settings/QuotaManager';
   ```

2. **Define Core Item Type**
   ```typescript
   export type GetAllMergedPermissionsWithProfileItemType = {
     // Permission fields
     permissionType: 'ContractorPermission' | 'PartnerCompanyPermission' | 'TongPlacePermission';
     permissionUUID: string;
     userUUID: string;
     role: keyof typeof USER_TYPE;
     permissionResourceUUID: string;
     
     // Profile fields  
     permissionProfileType: 'ContractorPermissionProfile' | 'PartnerCompanyPermissionProfile' | 'TongPlacePermissionProfile';
     permissionProfileUUID: string;
     
     // User information
     name: string;
     birthDay: Date;
     gender: keyof typeof GENDER_ENUM;
     phone: string;
     affiliation: string;
     tongPlaceName?: string | null;
   };
   ```

3. **Define Array Type**
   ```typescript
   export type GetAllMergedPermissionsWithProfiles = Array<GetAllMergedPermissionsWithProfileItemType>;
   ```

### Integration Requirements

When implementing services using these types:

1. **Database Queries**: Join across permission, profile, and user tables
2. **Data Transformation**: Map database results to type structure
3. **Validation**: Ensure enum values match imported enums
4. **Error Handling**: Handle nullable fields appropriately

## Domain Context

### System Map Reference
- **Domain**: Permission System (P1 Priority)
- **Module**: `/src/handler/permissions/` (17 files total)
- **Layer**: Constants and Type Definitions
- **Related**: All permission and permission-profile modules

### Terminology Alignment
- **Permission**: 권한 (Access rights in 현장통 domain)
- **Profile**: 프로필 (Permission template/profile)
- **Contractor**: 근로자 (Individual worker)
- **PartnerCompany**: 협력사 (Partner company)
- **TongPlace**: 현장 (Construction site)

### Architecture Compliance
- Follows TypeScript type definition best practices
- Implements type-safe enum integration
- Uses union types for domain-specific constraints
- Provides comprehensive permission data modeling

### Cross-Domain Integration
The type definitions demonstrate the system's sophisticated permission architecture:
- **Multi-Domain**: Supports three distinct permission domains
- **Profile-Based**: Links permissions to reusable profile templates
- **User-Centric**: Integrates personal information with permission data
- **Audit-Ready**: Provides complete context for permission tracking

---

*This documentation reflects the permission constants type definitions as of the current codebase analysis. These types serve as the foundation for complex permission aggregation operations in the 현장통 construction site management system.*