# TongPlace Permissions DTO Documentation

## Component Overview
The `tong-place-permissions/dto` module contains Data Transfer Objects for managing workplace permissions in the 현장통 system. This module handles permission management for individual users within specific TongPlaces (workplaces), including role assignment, team membership, and approval workflows.

## Technical Architecture

### Purpose
- **Permission Management**: Define API contracts for TongPlace user permission operations
- **Role-Based Access**: Support hierarchical permission structures (OWNER, CO_OWNER, MANAGER, USER)
- **Attendance Integration**: Control attendance aggregation visibility through viewer permissions
- **User Profile Management**: Handle user profile updates within permission context

### Module Structure
```
dto/
├── find-tong-place-permission.dto.ts     # Query parameters for permission lookup
├── manage-tong-place-permission.dto.ts   # Complex permission management operations
└── upsert-tong-place-permission.dto.ts   # Create/update permission operations
```

## Core Implementation Details

### 1. Permission Query DTO

**File**: `find-tong-place-permission.dto.ts`

```typescript
export class FindTongPlacePermissionParamsDto {
  @IsUUID(4)
  tongPlaceUUID: string;  // Target workplace identifier
}
```

**Technical Specifications**:
- **Validation**: UUID v4 format enforcement
- **Purpose**: Route parameter validation for permission queries
- **Usage**: URL path parameter in GET /tong-places/{tongPlaceUUID}/permissions

### 2. Permission Management DTO

**File**: `manage-tong-place-permission.dto.ts`

```typescript
export class ManageTongPlacePermissionBodyDto {
  @IsUUID(4)
  userUUID: string;                          // Target user for permission management
  
  @IsOptional() @IsUUID(4)
  teamUUID?: string;                         // Optional team assignment
  
  @IsOptional() @IsUUID(4)
  jobTitleUUID?: string;                     // Optional job title assignment
  
  @IsOptional() @IsString()
  userName?: string;                         // Optional user name update
  
  @IsOptional() @IsEnum(USER_TYPE)
  role?: TRole;                             // Permission role (OWNER/CO_OWNER/MANAGER/USER)
  
  @IsOptional() @IsBoolean()
  isIncludeAttendanceAggregation?: boolean; // Attendance visibility control
  
  @IsOptional() @IsEnum(PERMISSION_STATE)
  permissionState?: PermissionStateType;    // Approval state (ALLOWED/DISALLOWED/REQUESTED)
  
  @IsOptional() @ValidateNested()
  phone?: CreateAccountDto;                 // Profile phone number update
}
```

**Business Logic Features**:
- **Selective Updates**: Only specified fields are updated (patch-style operations)
- **Role Management**: Supports hierarchical role assignment with documentation
- **Attendance Control**: Viewer role creation/deletion for attendance aggregation
- **Profile Integration**: Phone number updates affect both Profile and PermissionProfile entities
- **State Management**: Permission approval workflow support

**Documentation Features**:
- **GFM Tables**: Auto-generated role and permission state tables
- **Detailed Descriptions**: Korean language business rule explanations
- **Enum Integration**: Type-safe enum values with runtime validation

### 3. Upsert Permission DTO

**File**: `upsert-tong-place-permission.dto.ts`

```typescript
export class UpsertTongPlacePermissionDto extends CreateTongPlacePermissionDto {
  @IsOptional() @ValidateNested()
  phone?: CreateAccountDto;                 // Profile phone update
  
  @IsOptional() @IsString()
  userName?: string;                        // User name update
  
  @IsOptional() @IsBoolean()
  isIncludeAttendanceAggregation?: boolean; // Attendance aggregation control
  
  @IsOptional() @IsUUID(4)
  contractorUUID?: string;                  // Contractor association
  
  @IsOptional() @IsUUID(4)
  partnerCompanyUUID?: string;              // Partner company association
}
```

**Inheritance Pattern**:
- **Base Class**: Extends `CreateTongPlacePermissionDto` from permissions module
- **Additional Fields**: Adds TongPlace-specific functionality
- **Entity Relationships**: Links to Contractor and PartnerCompany entities

## Dependencies

### Internal Dependencies
- `../../permissions/dto/create-permission.dto` - Base permission creation DTO
- `../../users/dto/create-account.dto` - User account creation DTO
- `../../users/enum/user-type.enum` - User role enumeration
- `../../../guard/dto/role-guard.dto` - Role guard type definitions
- `../../../settings/QuotaManager` - Permission state enumeration
- `../../../constants/RoleListForDocsConstants` - Documentation role lists
- `../../../utils/MarkDownUtils` - GFM table generation utilities
- `../../../utils/EnumUtil` - Enum processing utilities

### External Dependencies
- `class-validator` - DTO validation decorators
- `@nestjs/swagger` - API documentation decorators

## Integration Points

### 1. Permission System Integration
- **Base Permission DTO**: Inherits from common permission creation patterns
- **Role Guard System**: Integrates with role-based access control
- **Permission States**: Supports approval workflow states

### 2. User Management Integration
- **User Entity**: Links to user accounts via userUUID
- **Profile Updates**: Modifies user profile information
- **Account Management**: Phone number validation and updates

### 3. Workplace Management Integration
- **TongPlace Entity**: Associates permissions with specific workplaces
- **Team Assignment**: Links users to workplace teams
- **Job Title Assignment**: Associates users with workplace job titles

### 4. Entity Relationship Integration
- **Contractor Association**: Links to individual contractor entities
- **Partner Company Association**: Links to partner company entities
- **Multi-Entity Permission**: Supports complex permission hierarchies

## Business Logic and Rules

### 1. Permission State Management
- **REQUESTED**: Initial state when permission is created
- **ALLOWED**: Approved permission with full access
- **DISALLOWED**: Rejected permission with no access

### 2. Role Hierarchy
- **OWNER**: Full administrative access
- **CO_OWNER**: Shared administrative access
- **MANAGER**: Limited administrative access
- **USER**: Basic user access

### 3. Attendance Aggregation Control
- **Include (true)**: User appears in attendance statistics
- **Exclude (false)**: Creates VIEWER role, excludes from statistics
- **Viewer Role Management**: Automatic creation/deletion based on setting

### 4. Profile Update Rules
- **Profile Entity**: Updated for display information
- **Permission Profile**: Updated for permission-specific data
- **Account Entity**: Phone number changes affect account but not login credentials

## API Documentation Features

### 1. Swagger Integration
- **Comprehensive Descriptions**: Korean language business rule documentation
- **GFM Table Generation**: Automatic enum value documentation
- **Type Safety**: Strong typing with runtime validation
- **Required/Optional Fields**: Clear field requirement documentation

### 2. Validation Patterns
- **UUID Validation**: Ensures proper entity relationship integrity
- **Enum Validation**: Type-safe role and state management
- **Nested Validation**: Complex object validation for phone updates
- **Optional Field Handling**: Patch-style update support

## Technical Specifications

### 1. Validation Rules
- **UUID Fields**: Must be valid UUID v4 format
- **Role Fields**: Must match USER_TYPE enum values
- **State Fields**: Must match PERMISSION_STATE enum values
- **Phone Fields**: Must pass CreateAccountDto validation

### 2. Update Patterns
- **Selective Updates**: Only provided fields are modified
- **Null Handling**: Optional fields can be omitted
- **Relationship Updates**: UUID fields update entity relationships
- **Profile Synchronization**: Profile and PermissionProfile updates are synchronized

### 3. Error Handling
- **Validation Errors**: Class-validator provides detailed error messages
- **Type Safety**: TypeScript ensures compile-time type checking
- **Enum Validation**: Runtime validation of enum values
- **UUID Validation**: Ensures valid entity references

## Reconstruction Guidelines

### 1. Creating New Permission DTOs
```typescript
// Follow the established patterns
export class NewPermissionDto {
  @ApiProperty({
    description: 'Detailed Korean description',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  entityUUID: string;
  
  @ApiProperty({
    description: `State description with table
    ${generateGFMTable([['key', 'value'], ...enumEntries])}`,
    enum: ENUM_TYPE,
  })
  @IsEnum(ENUM_TYPE)
  state: ENUM_TYPE;
}
```

### 2. Adding New Fields
- Use appropriate class-validator decorators
- Provide comprehensive ApiProperty descriptions
- Include GFM tables for enum documentation
- Follow optional field patterns for updates

### 3. Inheritance Patterns
- Extend base DTOs for common functionality
- Add domain-specific fields as needed
- Maintain backward compatibility
- Document inheritance relationships

### 4. Documentation Standards
- Use Korean language for business rule descriptions
- Generate GFM tables for enum values
- Provide usage examples in descriptions
- Include field requirement specifications

✅ Created documentation: ./docs/src/handler/tong-place-permissions/dto/README.md