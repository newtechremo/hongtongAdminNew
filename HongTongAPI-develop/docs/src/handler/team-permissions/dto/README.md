# Team Permissions DTO Module

## Component Overview

This module defines Data Transfer Objects (DTOs) for team permission operations. As a P1 priority component, it handles core business functionality for team permission management, providing API interface definitions for creating and updating team permissions with enhanced user profile management capabilities.

## Technical Architecture

### Module Structure
```
dto/
└── upsert-team-permission.dto.ts    # Team permission upsert DTO
```

### Dependencies

#### Internal Dependencies
- `../../permissions/dto/create-permission.dto` - Base permission creation DTO
- `../../users/dto/create-account.dto` - Account creation DTO for phone updates
- `../../../utils/MarkDownUtils` - Markdown formatting utilities

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `class-validator` - DTO validation decorators

## Core Implementation Details

### UpsertTeamPermissionDto Class

**Purpose**: Extends base permission creation functionality with additional update capabilities for team permission management.

**Inheritance Hierarchy**:
```typescript
UpsertTeamPermissionDto extends CreateTeamPermissionDto
  ↓ (inherits from)
CreateTeamPermissionDto extends CreatePermissionDto
```

#### Extended Properties

##### 1. Phone Number Update
```typescript
@ApiProperty({
  description: `수정 될 프로필 전화번호.(수정할 경우만 세팅해서 보내도록 한다.)
    Profile 과 permission Profile 의 전화번호가 수정되고 계정 전화번호 수정은 안된다.`,
  required: false,
  nullable: false,
  type: () => CreateAccountDto,
})
@IsOptional()
@ValidateNested()
phone?: CreateAccountDto;
```

**Business Rules**:
- Updates profile and permission profile phone numbers only
- Account phone number remains unchanged
- Optional field - only set when modification is needed
- Uses nested validation for account DTO structure

##### 2. User Name Update
```typescript
@ApiProperty({
  description: '유저 권한 프로필에 있는 유저이름 수정 파라미터.',
  required: false,
  nullable: false,
})
@IsOptional()
@IsString()
userName?: string;
```

**Functionality**:
- Modifies display name in user permission profile
- Independent of account username
- String validation ensures proper data type

##### 3. Attendance Aggregation Control
```typescript
@ApiProperty({
  description: '출근 통계에 포함, 미포함 여부(Viewer Role 세팅) 세팅 파라미터 false 이면 미포함(Viewer 권한 생성), true 이면 포함(Viewer 권한 있으면 삭제. 없으면 그냥 없음).',
  required: false,
  nullable: false,
})
@IsOptional()
@IsBoolean()
isIncludeAttendanceAggregation?: boolean;
```

**Business Logic**:
- `false`: Excludes user from attendance statistics (creates Viewer role)
- `true`: Includes user in attendance statistics (removes Viewer role if exists)
- Controls statistical reporting and analytics inclusion
- Affects role-based permissions for attendance data access

## Business Logic and Rules

### Permission Management Strategy
1. **Inheritance-based Design**: Leverages base permission creation functionality
2. **Selective Updates**: Only specified fields are modified during upsert operations
3. **Profile Separation**: Distinguishes between account data and profile data
4. **Role-based Statistics**: Uses viewer role mechanism for attendance inclusion control

### Attendance Aggregation Rules
- **Statistical Control**: Determines user inclusion in attendance reports and analytics
- **Viewer Role Management**: Automatically manages viewer permissions based on aggregation setting
- **Business Intelligence**: Supports flexible reporting requirements by allowing user exclusion

### Phone Number Update Policy
- **Scope Limitation**: Updates profile phone numbers only, preserving account integrity
- **Conditional Updates**: Only processes phone changes when explicitly provided
- **Data Consistency**: Maintains synchronization between profile and permission profile

## Integration Points

### API Layer Integration
- **REST Endpoint Support**: Used in team permission upsert API endpoints
- **Swagger Documentation**: Comprehensive API documentation with Korean descriptions
- **Validation Pipeline**: Integrates with NestJS validation pipe for request processing

### Service Layer Integration
- **TeamPermissionsService**: Primary consumer for permission management operations
- **UsersService**: Indirect integration for profile updates
- **PermissionsService**: Base functionality inheritance and extension

### Database Layer Integration
- **Transaction Support**: Upsert operations typically require transactional consistency
- **Multi-table Updates**: Affects user profiles, permission profiles, and role assignments
- **Referential Integrity**: Maintains relationships between users, teams, and permissions

## Technical Specifications

### Validation Strategy
- **Optional Fields**: All extended fields are optional with `@IsOptional()` decorator
- **Type Safety**: Strong typing with appropriate class-validator decorators
- **Nested Validation**: Complex objects validated with `@ValidateNested()`

### API Documentation Features
- **Multilingual Support**: Korean descriptions for business stakeholders
- **Markdown Integration**: Line breaks formatted using utility functions
- **Type Specification**: Explicit type declarations for complex objects

### Error Handling Considerations
- **Validation Errors**: Class-validator provides detailed validation error messages
- **Optional Field Processing**: Graceful handling of undefined optional properties
- **Type Coercion**: Automatic type conversion where appropriate

## Reconstruction Guidelines

### Adding New Fields
1. **Follow Inheritance Pattern**: Extend existing base functionality rather than duplicating
2. **Maintain Optional Nature**: Use `@IsOptional()` for non-required fields
3. **Provide Clear Documentation**: Include business context in API property descriptions
4. **Consider Business Logic**: Document complex field interactions and side effects

### Extending Validation Rules
1. **Custom Validators**: Implement business-specific validation decorators
2. **Cross-field Validation**: Add validation that considers multiple field relationships
3. **Async Validation**: Support database-dependent validation where necessary

### Internationalization Support
1. **Localization Keys**: Consider extracting Korean text to localization files
2. **Multi-language API Docs**: Support multiple language documentation
3. **Cultural Context**: Ensure business rules align with local practices

## Domain Context

Within the team permission management system, this DTO module serves as:
- **API Contract Definition**: Establishes clear interface for team permission operations
- **Business Rule Enforcement**: Encodes complex permission and profile update logic
- **Data Validation Gateway**: Ensures data integrity before service layer processing
- **Documentation Source**: Provides comprehensive API documentation for consumers

The module follows established patterns from PATTERNS.md for DTO design and uses terminology consistent with TERMS.md, particularly around team permissions, user profiles, and attendance management. It exemplifies the NestJS pattern of separation between API contracts and business logic implementation.

## Usage Examples

### Basic Team Permission Update
```typescript
const updateDto: UpsertTeamPermissionDto = {
  // Inherited from CreateTeamPermissionDto
  teamUUID: 'team-uuid',
  userUUID: 'user-uuid',
  role: 'MANAGER',
  
  // Extended properties
  userName: 'Updated Display Name',
  isIncludeAttendanceAggregation: true
};
```

### Phone Number Profile Update
```typescript
const updateWithPhone: UpsertTeamPermissionDto = {
  teamUUID: 'team-uuid',
  userUUID: 'user-uuid',
  phone: {
    phoneNumber: '+82-10-1234-5678',
    // Other CreateAccountDto properties
  }
};
```

### Attendance Exclusion Setup
```typescript
const excludeFromStats: UpsertTeamPermissionDto = {
  teamUUID: 'team-uuid',
  userUUID: 'user-uuid',
  isIncludeAttendanceAggregation: false // Creates viewer role
};
```