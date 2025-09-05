# Partner Company Permissions DTOs

## Overview
The `partner-company-permissions/dto` folder contains Data Transfer Objects for managing permissions between users and partner companies within the HongTong construction management system. This P1 core business functionality enables fine-grained access control for partner company operations.

## Component Purpose
This DTO layer handles the API contracts for:
- Finding partner company permissions by UUID
- Managing (creating/updating) partner company permissions with role assignments
- Upserting permissions with phone number and user profile updates

## Files Analysis

### 1. find-partner-company-permission.dto.ts
**Purpose**: Parameter validation for finding partner company permissions

**Structure**:
```typescript
export class FindPartnerCompanyPermissionParamsDto {
  @IsUUID(4)
  partnerCompanyUUID: string;
}
```

**Key Features**:
- Simple UUID validation for partner company lookup
- Uses class-validator decorators for input validation
- Swagger documentation with Korean descriptions
- Follows standard parameter DTO naming convention

### 2. manage-partner-company-permission.dto.ts
**Purpose**: Complex DTO for managing partner company permissions with multiple update options

**Structure**:
```typescript
export class ManagePartnerCompanyPermissionBodyDto {
  @IsUUID(4) userUUID: string;
  @IsUUID(4) tongPlaceUUID: string;
  @IsOptional() @IsUUID(4) teamUUID?: string;
  @IsOptional() @IsUUID(4) jobTitleUUID?: string;
  @IsOptional() @IsString() userName?: string;
  @IsOptional() @IsEnum(USER_TYPE) role?: TRole;
  @IsOptional() @IsBoolean() isIncludeAttendanceAggregation?: boolean;
  @IsOptional() @IsEnum(PERMISSION_STATE) permissionState?: PermissionStateType;
  @IsOptional() @ValidateNested() phone?: CreateAccountDto;
}
```

**Key Features**:
- **User Management**: Target user UUID and optional name updates
- **Workspace Context**: Links permissions to specific TongPlace (현장)
- **Organizational Structure**: Optional team and job title assignments
- **Role-Based Access**: Supports OWNER, CO_OWNER, MANAGER roles from AccessAllowedRoleListForOwner
- **Attendance Integration**: Controls inclusion in attendance statistics via Viewer role management
- **Permission States**: ALLOWED, DISALLOWED, REQUESTED states
- **Profile Updates**: Optional phone number updates via nested CreateAccountDto
- **Rich Documentation**: Uses generateGFMTable for enum documentation in Swagger

**Dependencies**:
- Extends system-wide permission patterns from `settings/QuotaManager`
- Integrates with user management via `users/dto/create-account.dto`
- Uses role definitions from `guard/dto/role-guard.dto`
- Leverages markdown utilities for enhanced API documentation

### 3. upsert-partner-company-permission.dto.ts
**Purpose**: Extends base permission creation with additional update capabilities

**Structure**:
```typescript
export class UpsertPartnerCompanyPermissionDto extends CreatePartnerCompanyPermissionDto {
  @IsOptional() @ValidateNested() phone?: CreateAccountDto;
  @IsOptional() @IsString() userName?: string;
  @IsOptional() @IsBoolean() isIncludeAttendanceAggregation?: boolean;
}
```

**Key Features**:
- **Inheritance Pattern**: Extends CreatePartnerCompanyPermissionDto from permissions module
- **Profile Management**: Phone number updates with validation
- **User Name Updates**: Direct user name modification capability
- **Attendance Control**: Same attendance aggregation control as manage DTO
- **Selective Updates**: All fields optional for partial updates

## Technical Architecture

### Validation Strategy
- **UUID Validation**: All entity references use UUID v4 validation
- **Enum Validation**: Strict validation against system-defined enums
- **Optional Fields**: Extensive use of @IsOptional for partial updates
- **Nested Validation**: @ValidateNested for complex object validation
- **Type Safety**: Strong TypeScript typing with custom types

### Documentation Patterns
- **Korean Descriptions**: All API documentation in Korean for business users
- **GFM Tables**: Enhanced enum documentation using generateGFMTable utility
- **Line Breaks**: Proper markdown formatting with lineBreakFromMD
- **Business Context**: Detailed explanations of business logic implications

### Integration Points
- **Base Permissions**: Extends from permissions module for consistency
- **User Management**: Integrates with user creation and profile management
- **Role System**: Connects to system-wide role-based access control
- **Team Management**: Links to team organizational structure
- **Job Title System**: Integrates with job title management

## Business Logic Implementation

### Permission State Management
The DTOs support the complete permission lifecycle:
1. **REQUESTED**: Initial permission request state
2. **ALLOWED**: Approved and active permissions
3. **DISALLOWED**: Rejected or revoked permissions

### Attendance Integration
- **isIncludeAttendanceAggregation**: Controls whether users appear in attendance statistics
- **Viewer Role Logic**: 
  - `false`: Creates Viewer role (excluded from stats)
  - `true`: Removes Viewer role (included in stats)
  - `undefined`: No change to current state

### Multi-Level Updates
The manage DTO supports atomic updates across multiple entities:
- Partner company permissions
- User profiles
- Team assignments
- Job title assignments
- Role modifications

## Dependencies (Internal)
- `../../users/dto/create-account.dto`: User account creation/updates
- `../../permissions/dto/create-permission.dto`: Base permission creation
- `../../../utils/MarkDownUtils`: Documentation enhancement utilities
- `../../../settings/QuotaManager`: Permission state definitions
- `../../../guard/dto/role-guard.dto`: Role type definitions
- `../../../constants/RoleListForDocsConstants`: Allowed role configurations

## Dependencies (External)
- `@nestjs/swagger`: API documentation generation
- `class-validator`: Runtime validation decorators
- `class-transformer`: Object transformation utilities

## Core Implementation Details

### Permission Scoping
All DTOs operate within the partner company context, ensuring permissions are properly scoped to:
- Specific partner companies (via partnerCompanyUUID)
- Specific workplaces (via tongPlaceUUID)
- Specific users (via userUUID)

### Validation Pipeline
1. **Structure Validation**: Class-validator decorators ensure proper data types
2. **Business Rules**: Enum validation enforces business rule compliance
3. **UUID Integrity**: UUID v4 validation ensures referential integrity
4. **Optional Logic**: Conditional validation based on update scenarios

### Error Handling
The DTOs provide clear validation error messages through:
- Descriptive property names
- Detailed API documentation
- Type-safe enum constraints
- UUID format validation

## Reconstruction Guidelines

### Adding New Permission DTOs
1. Follow the established naming pattern: `{action}-partner-company-permission.dto.ts`
2. Extend base permission DTOs where appropriate
3. Include comprehensive Swagger documentation in Korean
4. Use consistent validation decorators
5. Implement proper optional field handling

### Modifying Existing DTOs
1. Maintain backward compatibility for existing API consumers
2. Add new optional fields rather than modifying required ones
3. Update Swagger documentation with business context
4. Ensure validation decorators match business requirements
5. Test integration with permission management services

### Integration Considerations
1. Coordinate with permissions module for base DTO changes
2. Ensure consistency with other permission domain DTOs (contractor, tong-place)
3. Validate role definitions against guard module requirements
4. Test attendance aggregation logic with attendance services
5. Verify user profile update integration

✅ **Created documentation**: ./docs/src/handler/partner-company-permissions/dto/README.md