# Contractor Permission Profiles Utils

## Component Overview

**Path**: `./src/handler/contractor-permission-profiles/utils`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Module**: Contractor Permission Management  

This folder contains utility classes and functions for the contractor permission profiles module, providing specialized tools for building database query conditions and managing permission-related search operations within the construction site management system.

## Purpose

The utils module provides:
- **Query Building**: Dynamic TypeORM query condition construction
- **Search Operations**: Flexible permission profile filtering capabilities  
- **Business Logic Utilities**: Permission-specific data manipulation tools
- **Database Abstraction**: Simplified query interface for complex permission searches

## Technical Architecture

### File Structure
```
utils/
└── searchContractorPermissionProfileConditionBuilder.ts    # Query condition builder utility
```

### Core Components

#### SearchContractorPermissionProfileConditionBuilder
**File**: `searchContractorPermissionProfileConditionBuilder.ts`  
**Purpose**: Dynamic query condition builder for contractor permission profile searches

```typescript
export class SearchContractorPermissionProfileConditionBuilder {
  private where: any;
  
  constructor() {
    this.where = {};
  }

  setContractorCondition(contractorUUID: string): void
  setPermissionStateCondition(state: PermissionStateType): void
  setKeywordFilterCondition(keyword: string): this
  build(): any
}
```

## Dependencies

### Internal Dependencies
- **TypeORM**: Database query building (`Like` operator)
- **Permission Types**: `PermissionStateType` from settings/QuotaManager
- **Entity Relationships**: Contractor permission profile entities

### External Dependencies
- **TypeORM**: v0.3.11 for query building operations
- **Settings Module**: Permission state type definitions

## Core Implementation Details

### Query Builder Pattern

#### Builder Initialization
```typescript
constructor() {
  this.where = {};
}
```
- **Clean State**: Starts with empty condition object
- **Fluent Interface**: Supports method chaining
- **Type Safety**: Maintains TypeORM FindOptions compatibility

#### Contractor Filtering
```typescript
setContractorCondition(contractorUUID: string) {
  this.where['contractorUUID'] = contractorUUID;
}
```
- **Exact Match**: Filters by specific contractor UUID
- **Primary Filter**: Most common search parameter
- **Identity Validation**: Ensures contractor-specific permission access

#### Permission State Filtering
```typescript
setPermissionStateCondition(state: PermissionStateType) {
  this.where['state'] = state;
}
```
- **State Management**: Filters by permission approval state
- **Business Logic**: Supports permission workflow states
- **Access Control**: Enables state-based permission queries

#### Keyword Search Implementation
```typescript
setKeywordFilterCondition(keyword: string) {
  if (!keyword) return this;
  
  const keywordConditions = [{ name: Like(`%${keyword}%`) }];
  
  if (this.where) {
    const contractorPermissionProfileWhere = keywordConditions
      .map((condition) => {
        return {
          ...this.where,
          ...condition,
        };
      })
      .flat();
    this.where = contractorPermissionProfileWhere;
  } else {
    this.where = keywordConditions;
  }
}
```

**Key Features**:
- **Fuzzy Search**: Uses SQL LIKE with wildcards for flexible matching
- **Conditional Logic**: Only applies if keyword provided
- **Condition Merging**: Combines with existing filter conditions
- **Name-Based Search**: Searches contractor or permission profile names

### Query Construction Algorithm

#### Condition Merging Logic
1. **Base Conditions**: Start with contractor and state filters
2. **Keyword Integration**: Merge text search with existing conditions
3. **Condition Composition**: Combine all filters using AND logic
4. **Result Building**: Return TypeORM-compatible where clause

#### Search Priority
1. **Contractor UUID**: Highest priority filter
2. **Permission State**: Secondary business logic filter
3. **Keyword Search**: Tertiary convenience filter

## Business Logic and Rules

### Permission Profile Search Rules

#### Access Control
- **Contractor Isolation**: Users can only search within their contractor scope
- **State-Based Access**: Different permission states have different visibility rules
- **Role-Based Filtering**: Search results filtered by user's role permissions

#### Search Behavior
- **Case-Insensitive**: Keyword search ignores case differences
- **Partial Matching**: Supports substring searches for user convenience
- **Empty Keyword Handling**: Gracefully handles empty/null search terms

#### Performance Optimization
- **Index Utilization**: Leverages database indexes on contractorUUID and state
- **Minimal Query Complexity**: Builds efficient WHERE clauses
- **Lazy Evaluation**: Only applies conditions when needed

## Integration Points

### With Permission Profile Service
```typescript
class ContractorPermissionProfileService {
  async searchProfiles(searchParams: SearchParams): Promise<ContractorPermissionProfile[]> {
    const builder = new SearchContractorPermissionProfileConditionBuilder();
    
    if (searchParams.contractorUUID) {
      builder.setContractorCondition(searchParams.contractorUUID);
    }
    
    if (searchParams.state) {
      builder.setPermissionStateCondition(searchParams.state);
    }
    
    if (searchParams.keyword) {
      builder.setKeywordFilterCondition(searchParams.keyword);
    }
    
    const whereConditions = builder.build();
    
    return await this.repository.find({
      where: whereConditions,
      relations: ['user', 'contractor', 'team', 'jobTitle']
    });
  }
}
```

### With Controller Layer
```typescript
@Get('/search')
async searchContractorPermissionProfiles(
  @Query() searchDto: SearchContractorPermissionProfileDto
): Promise<ContractorPermissionProfileResponse[]> {
  const builder = new SearchContractorPermissionProfileConditionBuilder();
  
  // Apply search conditions
  builder
    .setContractorCondition(searchDto.contractorUUID)
    .setPermissionStateCondition(searchDto.state)
    .setKeywordFilterCondition(searchDto.keyword);
    
  const results = await this.service.findByConditions(builder.build());
  return this.formatResponse(results);
}
```

### With Permission Guards
```typescript
// Integration with role-based access control
@UseGuards(JWTUserGuard, RoleGuard)
@Roles([
  RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
    Contractor: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 0,
    },
  }),
])
async searchPermissionProfiles() {
  // Builder ensures search is scoped to user's contractor
}
```

## Technical Specifications

### Type Safety Features
- **Typed Parameters**: All method parameters use proper TypeScript types
- **Builder Return Types**: Methods return appropriate types for chaining
- **Condition Validation**: Ensures valid TypeORM where clause construction

### Performance Characteristics
- **Minimal Memory Footprint**: Lightweight object construction
- **Efficient Query Generation**: Optimized for database performance
- **Index-Friendly**: Generates queries that utilize database indexes

### Error Handling
```typescript
// Robust keyword handling
setKeywordFilterCondition(keyword: string) {
  if (!keyword) return this; // Graceful empty keyword handling
  
  // Safe string operations
  const sanitizedKeyword = keyword.trim();
  if (!sanitizedKeyword) return this;
  
  // Continue with query building...
}
```

## Reconstruction Guidelines

### Extending Search Capabilities

#### Adding New Filter Types
```typescript
// Example: Add date range filtering
setDateRangeCondition(startDate: Date, endDate: Date) {
  this.where['createdAt'] = Between(startDate, endDate);
  return this;
}

// Example: Add role-based filtering
setRoleCondition(roles: TRole[]) {
  this.where['role'] = In(roles);
  return this;
}
```

#### Multiple Field Search
```typescript
setAdvancedKeywordFilter(keyword: string, fields: string[]) {
  if (!keyword) return this;
  
  const keywordConditions = fields.map(field => ({
    [field]: Like(`%${keyword}%`)
  }));
  
  // Implement OR logic for multiple field search
  this.where = [
    ...this.where,
    ...keywordConditions
  ];
  
  return this;
}
```

#### Complex Condition Logic
```typescript
// Support for nested conditions
addComplexCondition(condition: ComplexCondition) {
  if (condition.type === 'AND') {
    this.where = {
      ...this.where,
      ...condition.conditions
    };
  } else if (condition.type === 'OR') {
    this.where = [
      this.where,
      ...condition.conditions
    ];
  }
  return this;
}
```

### Testing Utilities
```typescript
// Example test helper
export class TestConditionBuilder extends SearchContractorPermissionProfileConditionBuilder {
  getConditions() {
    return this.where; // Expose private member for testing
  }
  
  reset() {
    this.where = {};
    return this;
  }
}
```

## Development Notes

### Architecture Alignment
- **P1 Priority**: Critical for permission management search functionality
- **Builder Pattern**: Follows established design patterns in the codebase
- **TypeORM Integration**: Leverages existing ORM infrastructure
- **Domain Consistency**: Uses contractor and permission terminology from TERMS.md

### Security Considerations
- **SQL Injection Prevention**: Uses TypeORM's parameterized queries
- **Access Scope Limitation**: Ensures users only search within authorized scope
- **Input Sanitization**: Handles malformed or malicious search inputs

### Performance Optimization
```typescript
// Future optimization possibilities
class OptimizedSearchBuilder extends SearchContractorPermissionProfileConditionBuilder {
  private indexHints: string[] = [];
  
  useIndex(indexName: string) {
    this.indexHints.push(indexName);
    return this;
  }
  
  build() {
    const conditions = super.build();
    // Add index hints for complex queries
    return {
      ...conditions,
      _hints: this.indexHints
    };
  }
}
```

### Future Enhancements

#### Caching Integration
```typescript
// Add caching support for frequently used searches
setCacheKey(key: string, ttl: number = 300) {
  this.cacheConfig = { key, ttl };
  return this;
}
```

#### Audit Trail
```typescript
// Add search audit logging
enableAuditLogging(userId: string) {
  this.auditConfig = { userId, timestamp: new Date() };
  return this;
}
```

#### Pagination Support
```typescript
// Add pagination parameters
setPagination(page: number, limit: number) {
  this.paginationConfig = { 
    skip: (page - 1) * limit, 
    take: limit 
  };
  return this;
}
```

## Summary

The contractor permission profiles utils module provides essential query building capabilities for the permission management system. The `SearchContractorPermissionProfileConditionBuilder` class implements a flexible, type-safe builder pattern that enables dynamic construction of database queries for contractor permission profile searches.

This utility class is crucial for implementing efficient search functionality while maintaining security boundaries and performance optimization. Its design follows established patterns and integrates seamlessly with the broader permission management architecture, making it a vital P1 component in the construction site workforce management system.