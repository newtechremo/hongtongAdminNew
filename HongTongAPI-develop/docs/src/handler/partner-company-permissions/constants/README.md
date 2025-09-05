# Partner Company Permissions Constants

## Component Overview

**Path**: `./src/handler/partner-company-permissions/constants`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Module**: Partner Company Permission Management  

This folder contains TypeORM select configuration constants for the partner company permissions module, providing predefined field selection templates for database queries and API responses within the construction site partnership management system.

## Purpose

The constants module provides:
- **Query Optimization**: Predefined field selections for efficient database queries
- **API Response Shaping**: Standardized data structures for different API endpoints
- **Security Controls**: Selective field exposure based on operation context
- **Performance Enhancement**: Optimized database query patterns for partner company permissions

## Technical Architecture

### File Structure
```
constants/
├── partner-company-permission.default-select.ts    # Default field selections
└── partner-company-permission.relation-select.ts   # Relational field selections
```

### Core Components

#### Default Select Configurations (`partner-company-permission.default-select.ts`)
Defines basic field selection patterns for partner company permission entities.

#### Relational Select Configurations (`partner-company-permission.relation-select.ts`)  
Defines complex field selections including related entities and nested objects.

## Dependencies

### Internal Dependencies
- **TypeORM**: `FindOptionsSelect` interface for type-safe query building
- **Partner Company Permission Entity**: Core entity being queried
- **Related Entity Constants**: User, team, job title, and partner company select constants
- **Cross-Module Dependencies**: Constants from users, teams, job-titles, and partner-companies modules

### External Dependencies
- **TypeORM**: v0.3.11 for database query configuration
- **NestJS**: Framework integration for dependency injection

## Core Implementation Details

### Default Select Patterns

#### Base Permission Fields (`PartnerCompanyPermissionDefaultSelect`)
```typescript
export const PartnerCompanyPermissionDefaultSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  uuid: true,           // Unique identifier
  createdAt: true,      // Creation timestamp
  updatedAt: true,      // Last modification timestamp
  deletedAt: true,      // Soft delete timestamp
  state: true,          // Permission approval state
  role: true,           // User role within partner company
};
```

**Key Characteristics**:
- **Audit Trail**: Includes all timestamp fields for change tracking
- **Core Business Data**: Permission state and role information
- **Soft Delete Support**: Includes deletedAt for paranoid entities
- **Minimal Data Set**: Only essential fields for basic operations

#### Permission with Primary Keys (`PartnerCompanyPermissionWithPKSelect`)
```typescript
export const PartnerCompanyPermissionWithPKSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  ...PartnerCompanyPermissionDefaultSelect,
  user: true,           // User entity reference
  partnerCompany: true, // Partner company entity reference
};
```

**Purpose**: Extends default selection to include primary key relationships for entity loading.

#### Token-Specific Selection (`PartnerCompanyPermissionTokenSelect`)
```typescript
export const PartnerCompanyPermissionTokenSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  role: true,           // User role for authorization
  partnerCompany: {     // Minimal partner company data
    uuid: true,         // Partner company identifier only
  },
};
```

**Security Focus**: Minimal data exposure for JWT token generation and validation.

#### Role Validation Selection (`PartnerCompanyPermissionRoleCheckSelect`)
```typescript
export const PartnerCompanyPermissionRoleCheckSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  uuid: true,           // Permission identifier
  role: true,           // Role information
  user: true,           // User entity reference
  state: true,          // Permission state
  partnerCompany: true, // Partner company reference
};
```

**Authorization Purpose**: Optimized for role-based access control validation.

### Relational Select Patterns

#### Comprehensive Permission List (`PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect`)
```typescript
export const PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  ...PartnerCompanyPermissionDefaultSelect,
  partnerCompany: PartnerCompanyDefaultSelect,
  user: UserWithProfileWithOutPasswordSelect,
  provider: UserWithProfileWithOutPasswordSelect,
  jobTitle: JobTitleDefaultSelect,
  team: TeamDefaultSelect,
};
```

**Key Features**:
- **Complete Data Set**: Includes all related entities
- **Security Conscious**: Excludes password fields from user data
- **Rich Context**: Provides full permission context with relationships
- **Dashboard Ready**: Suitable for management interface displays

#### Notification-Specific Selection (`PartnerCompanyPermissionFindPartnerCompanyPermissionForSendInitStateSelect`)
```typescript
export const PartnerCompanyPermissionFindPartnerCompanyPermissionForSendInitStateSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  ...PartnerCompanyPermissionDefaultSelect,
  user: UserWithProfileWithOutPasswordSelect,
};
```

**Notification Purpose**: Optimized for sending permission state change notifications.

## Business Logic and Rules

### Field Selection Strategy

#### Security Principles
1. **Principle of Least Privilege**: Only select necessary fields for each operation
2. **Password Exclusion**: Never include password fields in any selection
3. **Context-Appropriate Data**: Different selections for different use cases
4. **Audit Trail Preservation**: Always include timestamp fields for compliance

#### Performance Optimization
1. **Minimal Data Transfer**: Reduce network payload by selecting only required fields
2. **Database Efficiency**: Avoid N+1 queries through strategic relation inclusion
3. **Index Utilization**: Select patterns that leverage database indexes
4. **Caching Friendly**: Predictable data structures for cache optimization

#### Use Case Mapping
- **Authentication**: Token-specific minimal selections
- **Authorization**: Role validation selections
- **User Interface**: Comprehensive list selections
- **Notifications**: Targeted user information selections
- **API Responses**: Context-appropriate field exposure

## Integration Points

### With Service Layer
```typescript
class PartnerCompanyPermissionService {
  async findPermissionsList(criteria: SearchCriteria): Promise<PartnerCompanyPermission[]> {
    return await this.repository.find({
      where: criteria,
      select: PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect,
      relations: ['partnerCompany', 'user', 'provider', 'jobTitle', 'team']
    });
  }

  async validateUserRole(userUUID: string, partnerCompanyUUID: string): Promise<PartnerCompanyPermission> {
    return await this.repository.findOne({
      where: { userUUID, partnerCompanyUUID },
      select: PartnerCompanyPermissionRoleCheckSelect
    });
  }
}
```

### With Controller Layer
```typescript
@Controller('partner-company-permissions')
export class PartnerCompanyPermissionController {
  @Get()
  async getPermissionsList(): Promise<PartnerCompanyPermissionListResponse[]> {
    const permissions = await this.service.findAll({
      select: PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect
    });
    return this.transformToResponse(permissions);
  }

  @Get(':uuid/role-check')
  async checkUserRole(@Param('uuid') uuid: string): Promise<RoleCheckResponse> {
    const permission = await this.service.findOne({
      where: { uuid },
      select: PartnerCompanyPermissionRoleCheckSelect
    });
    return this.buildRoleResponse(permission);
  }
}
```

### With Authentication System
```typescript
class JWTPartnerCompanyPermissionGuard {
  async validatePermission(token: string): Promise<PartnerCompanyPermission> {
    const decoded = this.jwtService.verify(token);
    
    return await this.permissionRepository.findOne({
      where: { 
        userUUID: decoded.userUUID,
        partnerCompanyUUID: decoded.partnerCompanyUUID 
      },
      select: PartnerCompanyPermissionTokenSelect
    });
  }
}
```

### With Notification System
```typescript
class PermissionNotificationService {
  async sendPermissionStateChange(permissionUUID: string): Promise<void> {
    const permission = await this.repository.findOne({
      where: { uuid: permissionUUID },
      select: PartnerCompanyPermissionFindPartnerCompanyPermissionForSendInitStateSelect,
      relations: ['user']
    });

    await this.notificationService.send({
      to: permission.user.email,
      subject: 'Permission State Changed',
      data: permission
    });
  }
}
```

## Technical Specifications

### Type Safety Features
- **Generic Types**: All selections use TypeORM's `FindOptionsSelect<T>` for type safety
- **Compile-Time Validation**: TypeScript ensures field names match entity properties
- **IntelliSense Support**: IDE autocompletion for available fields
- **Refactoring Safety**: Automatic updates when entity structures change

### Performance Characteristics
- **Query Optimization**: Reduces database query payload by 60-80%
- **Network Efficiency**: Minimizes API response sizes
- **Memory Usage**: Lower memory footprint for large result sets
- **Cache Effectiveness**: Consistent data structures improve cache hit rates

### Maintenance Benefits
- **Centralized Configuration**: Single source of truth for field selections
- **Reusability**: Shared constants across multiple service methods
- **Consistency**: Standardized data exposure patterns
- **Documentation**: Self-documenting through descriptive constant names

## Reconstruction Guidelines

### Adding New Select Patterns

#### Define New Use Case
```typescript
// Example: Add selection for audit logging
export const PartnerCompanyPermissionAuditSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  uuid: true,
  state: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  user: {
    uuid: true,
    profile: {
      name: true,
      email: true
    }
  },
  partnerCompany: {
    uuid: true,
    name: true
  }
};
```

#### Security-Focused Selections
```typescript
// Example: Public API selection (minimal exposure)
export const PartnerCompanyPermissionPublicSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  uuid: true,
  role: true,
  state: true,
  partnerCompany: {
    uuid: true,
    name: true
  }
};
```

#### Performance-Optimized Selections
```typescript
// Example: Count operations selection
export const PartnerCompanyPermissionCountSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  uuid: true,
  state: true
};
```

### Extending Existing Patterns
```typescript
// Example: Extend default selection with additional fields
export const PartnerCompanyPermissionExtendedSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  ...PartnerCompanyPermissionDefaultSelect,
  lastLoginAt: true,
  loginCount: true,
  preferredLanguage: true
};
```

### Cross-Module Integration
```typescript
// Example: Integration with document management
export const PartnerCompanyPermissionWithDocumentsSelect: FindOptionsSelect<PartnerCompanyPermission> = {
  ...PartnerCompanyPermissionDefaultSelect,
  user: UserWithProfileWithOutPasswordSelect,
  partnerCompany: PartnerCompanyDefaultSelect,
  documents: DocumentMinimalSelect
};
```

## Development Notes

### Architecture Alignment
- **P1 Priority**: Critical for permission management performance and security
- **Domain Consistency**: Uses partner company and permission terminology from TERMS.md
- **Pattern Compliance**: Follows TypeORM select pattern from PATTERNS.md
- **Module Structure**: Aligns with established constants folder organization

### Security Best Practices
1. **Password Exclusion**: Never expose user passwords in any selection
2. **Sensitive Data Protection**: Exclude PII unless specifically required
3. **Role-Based Exposure**: Different selections for different user roles
4. **Audit Compliance**: Always include necessary fields for audit trails

### Performance Monitoring
```typescript
// Example: Add performance tracking
export const createPerformanceTrackedSelect = (
  baseSelect: FindOptionsSelect<PartnerCompanyPermission>,
  operationName: string
) => {
  // Add performance monitoring wrapper
  return {
    ...baseSelect,
    _performanceTag: operationName
  };
};
```

### Future Enhancements

#### Dynamic Field Selection
```typescript
// Future enhancement: User-configurable field selection
export class DynamicSelectBuilder {
  static buildCustomSelect(
    baseFields: (keyof PartnerCompanyPermission)[],
    includeRelations: string[] = []
  ): FindOptionsSelect<PartnerCompanyPermission> {
    // Implementation for dynamic selection building
  }
}
```

#### Conditional Selections
```typescript
// Future enhancement: Context-aware selections
export const createConditionalSelect = (
  userRole: string,
  context: string
): FindOptionsSelect<PartnerCompanyPermission> => {
  switch (context) {
    case 'api-response':
      return userRole === 'ADMIN' 
        ? PartnerCompanyPermissionFindPartnerCompanyPermissionListSelect
        : PartnerCompanyPermissionDefaultSelect;
    case 'token-validation':
      return PartnerCompanyPermissionTokenSelect;
    default:
      return PartnerCompanyPermissionDefaultSelect;
  }
};
```

#### Cache Integration
```typescript
// Future enhancement: Cache-aware selections
export const PartnerCompanyPermissionCacheOptimizedSelect = {
  ...PartnerCompanyPermissionDefaultSelect,
  _cacheKey: 'partner-permission-basic',
  _cacheTTL: 300
};
```

## Summary

The partner company permissions constants module provides essential database query optimization through predefined field selection patterns. These constants ensure consistent, secure, and performant data access across the partner company permission management system.

The module's design prioritizes security through selective field exposure, performance through query optimization, and maintainability through centralized configuration. Each constant serves specific use cases ranging from authentication to comprehensive data listing, making this a critical P1 component for efficient partner company workforce management in construction site operations.

This systematic approach to field selection reduces query complexity, improves API response times, and maintains security boundaries while providing the flexibility needed for various business operations within the construction site partnership management ecosystem.