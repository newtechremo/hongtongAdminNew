# Contractor Permissions DTO Module

## Overview

The contractor-permissions DTO module provides data transfer objects for managing individual contractor permissions within TongPlace (현장) environments. This module is part of the contractor permission management system that handles access control, role assignments, and team management for individual contractors.

## Component Purpose

This DTO module defines the API interface contracts for contractor permission operations, including:
- Finding contractor permissions by contractor UUID
- Managing comprehensive contractor permission updates 
- Upserting (create/update) contractor permissions with extended functionality

## Technical Architecture

### Module Location
```
src/handler/contractor-permissions/dto/
├── find-contractor-permission.dto.ts      # Query parameter DTO for finding permissions
├── manage-contractor-permission.dto.ts    # Comprehensive permission management DTO  
└── upsert-contractor-permission.dto.ts    # Extended permission creation/update DTO
```

### Dependencies

#### Internal Dependencies
- `../../users/dto/create-account.dto` - Account creation validation
- `../../permissions/dto/create-permission.dto` - Base permission creation structure
- `../../../utils/MarkDownUtils` - Documentation utilities
- `../../../settings/QuotaManager` - Permission state management
- `../../../utils/EnumUtil` - Enum utility functions
- `../../../guard/dto/role-guard.dto` - Role type definitions
- `../../users/enum/user-type.enum` - User type enumeration
- `../../../constants/RoleListForDocsConstants` - Role documentation constants

#### External Dependencies
- `class-validator` - Input validation decorators
- `@nestjs/swagger` - API documentation decorators

### Core Implementation Details

#### 1. FindContractorPermissionParamsDto
**Purpose**: Simple path parameter DTO for contractor permission queries
**File**: `find-contractor-permission.dto.ts`

```typescript
export class FindContractorPermissionParamsDto {
  @ApiProperty({
    description: 'Permission 찾을 Contractor UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}
```

**Validation Rules**:
- `contractorUUID`: Must be valid UUID v4 format
- Required field with no optional parameters

#### 2. ManageContractorPermissionBodyDto  
**Purpose**: Comprehensive DTO for managing all aspects of contractor permissions
**File**: `manage-contractor-permission.dto.ts`

**Key Features**:
- **User Management**: User UUID, name, and role updates
- **Team Assignment**: Optional team UUID assignment
- **Job Title Assignment**: Optional job title UUID assignment  
- **Permission State Control**: ALLOWED/DISALLOWED/REQUESTED states
- **Attendance Aggregation**: Viewer role management for statistics inclusion
- **Phone Number Updates**: Profile phone number modification

**Complex Validation Logic**:
```typescript
// Role validation with enum constraints
@IsEnum(USER_TYPE)
role?: TRole;

// Permission state with comprehensive documentation
@ApiProperty({
  description: `수정 될 Permission 상태.
- ALLOWED = 승인완료.
- DISALLOWED = 승인거부.  
- REQUESTED = 승인 대기중.`,
  enum: PERMISSION_STATE,
})
@IsEnum(PERMISSION_STATE)
permissionState?: PermissionStateType;
```

**Business Logic Considerations**:
- Attendance aggregation controls whether users appear in statistics (Viewer role management)
- Phone number updates affect both Profile and PermissionProfile entities
- All fields are optional to support partial updates
- Extensive API documentation with GFM table generation

#### 3. UpsertContractorPermissionDto
**Purpose**: Extended permission creation/update with inheritance-based design
**File**: `upsert-contractor-permission.dto.ts`

**Architecture Pattern**:
```typescript
export class UpsertContractorPermissionDto extends CreateContractorPermissionDto {
  // Additional fields for upsert operations
  phone?: CreateAccountDto;
  userName?: string;
  isIncludeAttendanceAggregation?: boolean;
}
```

**Extended Functionality**:
- **Inheritance**: Extends base `CreateContractorPermissionDto` from permissions module
- **Phone Management**: Profile phone number updates
- **User Name Updates**: Dedicated username modification
- **Attendance Control**: Statistics inclusion/exclusion management

## Business Logic and Rules

### Permission State Management
The system uses a three-state permission model:
- **REQUESTED**: Initial state when permission is requested
- **ALLOWED**: Approved and active permissions  
- **DISALLOWED**: Rejected or revoked permissions

### Attendance Aggregation Logic
The `isIncludeAttendanceAggregation` boolean controls statistical visibility:
- `false`: Creates Viewer permissions (excludes from statistics)
- `true`: Removes Viewer permissions if they exist (includes in statistics)

### Role Hierarchy
Follows the standard HongTong role hierarchy:
- **OWNER**: Maximum privileges
- **CO_OWNER**: Co-management privileges
- **MANAGER**: Administrative privileges  
- **USER**: Standard user privileges

### Update Strategy
All DTOs support partial updates:
- Only provided fields are updated
- Missing fields retain existing values
- Explicit null handling for optional relationships

## Integration Points

### With Permission System
- Inherits from base permission DTOs
- Integrates with role-based access control
- Connects to permission state management

### With User Management
- References user entities via UUID
- Manages user profile updates
- Handles account information changes

### With Team/Job Title Systems
- Optional team assignment via UUID
- Optional job title assignment via UUID
- Supports organizational hierarchy

### With Attendance System
- Controls statistical inclusion via Viewer roles
- Manages attendance aggregation visibility
- Integrates with attendance counting logic

## Technical Specifications

### Validation Framework
- **class-validator**: Comprehensive input validation
- **UUID v4**: All entity references use standard UUID format
- **Enum Validation**: Strict enumeration checking for states and roles
- **Nested Validation**: Recursive validation for complex objects

### API Documentation
- **Swagger Integration**: Full OpenAPI specification generation
- **GFM Tables**: Markdown table generation for enum documentation
- **Multilingual Support**: Korean descriptions with English field names
- **Complex Description Formatting**: Line breaks and structured documentation

### Error Handling
- Validation errors automatically generated by class-validator
- UUID format validation prevents invalid references
- Enum validation ensures data integrity
- Nested object validation for complex structures

## Reconstruction Guidelines

### Adding New Fields
1. Add field to appropriate DTO class
2. Include @ApiProperty decorator with Korean description
3. Add appropriate class-validator decorators
4. Update any inheritance relationships
5. Consider impact on dependent DTOs

### Modifying Validation Rules
1. Update class-validator decorators
2. Test validation behavior thoroughly  
3. Update API documentation descriptions
4. Consider backward compatibility

### Extending Functionality
1. Consider inheritance vs composition patterns
2. Maintain consistency with existing DTOs
3. Update integration points as needed
4. Ensure proper error handling

### Best Practices
- Use consistent naming conventions (camelCase for fields)
- Provide comprehensive Korean descriptions for API documentation
- Maintain validation rule consistency across related DTOs
- Support partial updates for management operations
- Include business logic documentation in API descriptions

## Domain Integration

### Within Contractor Management Domain
This DTO module is central to the contractor permission management workflow, working closely with:
- Contractor entities and services
- Permission profile management
- Team and job title assignments

### Cross-Domain Interactions
- **Users Domain**: User entity references and profile management
- **Teams Domain**: Team assignment and organizational structure
- **Permissions Domain**: Base permission functionality and role management
- **Attendances Domain**: Statistical inclusion and viewer role management

### System-Wide Impact
Changes to these DTOs affect:
- API contract definitions
- Frontend integration requirements
- Permission workflow logic
- Attendance statistical calculations
- Role-based access control behavior

This DTO module represents a critical component in the HongTong system's contractor permission management, providing robust, well-validated interfaces for complex permission operations while maintaining flexibility for future enhancements.