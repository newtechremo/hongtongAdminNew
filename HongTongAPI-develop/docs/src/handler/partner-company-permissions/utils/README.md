# Partner Company Permissions Utils

## Component Overview

**Path**: `./src/handler/partner-company-permissions/utils`  
**Type**: Utility Directory  
**Priority**: P1 (Major Business Domain)  
**Domain**: Permission System - Partner Company Authorization

This utility directory contains specialized query builders for partner company permission search operations, implementing the Builder pattern for dynamic TypeORM query construction.

## Architecture & Structure

### Files in Directory
```
utils/
└── searchPartnerCompanyPermissionByKeywordConditionBuilder.ts
```

### Component Dependencies

#### Internal Dependencies
```typescript
// Permission System Dependencies
'../../permissions/enum/search-user-type'          // SEARCH_PERMISSION_USER_TYPE enum
'../../users/enum/user-type.enum'                  // USER_TYPE enum
```

#### External Dependencies
```typescript
// TypeORM Query Operators
import { In, Like, Equal } from 'typeorm'
```

### Integration Points
- **Partner Company Permissions Module**: Primary consumer of search utilities
- **TypeORM Query System**: Builds WHERE conditions for database queries
- **Permission System**: Uses centralized user type and search type enums

## Core Implementation Details

### SearchPartnerCompanyPermissionByKeywordConditionBuilder

**Purpose**: Dynamic query condition builder for searching partner company permissions with keyword filtering

#### Class Structure
```typescript
export class SearchPartnerCompanyPermissionByKeywordConditionBuilder {
  private where: object;           // Accumulates query conditions
  constructor()                    // Initializes empty condition object
  setPartnerCompanyCondition()     // Filters by specific partner company
  setSearchUserTypeCondition()     // Filters by user role type
  setKeywordFilterCondition()      // Adds text-based search across multiple fields
  build()                         // Returns final WHERE condition object
}
```

#### Method Analysis

**1. setPartnerCompanyCondition(partnerCompanyUUID: string)**
```typescript
setPartnerCompanyCondition(partnerCompanyUUID: string) {
  this.where['partnerCompany'] = Equal(partnerCompanyUUID);
}
```
- **Purpose**: Restricts search to specific partner company
- **TypeORM Operator**: `Equal()` for exact UUID matching
- **Usage**: Primary filtering by company context

**2. setSearchUserTypeCondition(searchUserType: SEARCH_PERMISSION_USER_TYPE)**
```typescript
setSearchUserTypeCondition(searchUserType: SEARCH_PERMISSION_USER_TYPE) {
  if (searchUserType === SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR) {
    this.where['role'] = In([
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER, 
      USER_TYPE.MANAGER,
    ]);
  } else if (searchUserType === SEARCH_PERMISSION_USER_TYPE.COMMON_MEMBER) {
    this.where['role'] = USER_TYPE.COMMON_MEMBER;
  }
}
```
- **Purpose**: Filters by administrative vs common user roles
- **Role Hierarchy**: OWNER > CO_OWNER > MANAGER > COMMON_MEMBER
- **TypeORM Operators**: `In()` for multiple values, direct assignment for single value
- **Business Logic**: Administrators include three management roles, common members are separate

**3. setKeywordFilterCondition(keyword: string)**
```typescript
setKeywordFilterCondition(keyword: string) {
  if (!keyword) return this;
  const keywordConditions = [
    { user: { name: Like(`%${keyword}%`) } },
    { team: { name: Like(`%${keyword}%`) } },
    { jobTitle: { position: Like(`%${keyword}%`) } },
    { jobTitle: { occupation: Like(`%${keyword}%`) } },
  ];
  // Complex condition merging logic...
}
```
- **Purpose**: Text search across related entities
- **Search Fields**: User name, team name, job position, job occupation
- **Pattern**: SQL LIKE with wildcard matching (`%keyword%`)
- **Relationship Queries**: Searches across nested entity relationships

#### Query Condition Merging Strategy

The builder implements sophisticated condition merging:

```typescript
if (this.where) {
  const partnerCompanyPermissionWhere = keywordConditions
    .map((condition) => {
      return {
        ...this.where,        // Existing conditions (company, role)
        ...condition,         // Keyword condition variant
      };
    })
    .flat();
  this.where = partnerCompanyPermissionWhere;
} else {
  this.where = keywordConditions;
}
```

**Logic**:
1. If existing conditions exist, merge with each keyword variant
2. Creates multiple OR conditions combining filters
3. Preserves company and role filters while adding text search
4. Results in AND logic for required fields, OR logic for keyword matches

## Business Logic & Rules

### Permission Search Requirements
1. **Company Scoping**: All searches must be scoped to specific partner company
2. **Role-Based Filtering**: Support administrative vs member user filtering
3. **Multi-Field Search**: Keyword search across user, team, and job title information
4. **Relationship Navigation**: Query builder handles TypeORM relationship joins

### User Type Classification
- **Administrators**: OWNER, CO_OWNER, MANAGER (management hierarchy)
- **Common Members**: COMMON_MEMBER (general users)
- **Search Types**: Enum-driven classification from permissions module

### Search Scope
The utility searches across these related entities:
- **User**: Personal information (name)
- **Team**: Organizational unit (name)
- **JobTitle**: Professional information (position, occupation)

## Technical Specifications

### Design Patterns
- **Builder Pattern**: Fluent interface for query construction
- **Method Chaining**: Each setter returns `this` for chaining
- **Condition Accumulation**: Builds complex WHERE clauses incrementally

### TypeORM Integration
```typescript
// Query Operators Used
Equal(value)              // Exact matching for UUIDs
In([values])             // Multiple value matching for roles
Like(`%${keyword}%`)     // Partial string matching for text search
```

### Data Structures
```typescript
// Condition Object Structure
{
  partnerCompany: Equal(uuid),
  role: In([USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER]),
  [
    { user: { name: Like("%keyword%") } },
    { team: { name: Like("%keyword%") } },
    { jobTitle: { position: Like("%keyword%") } },
    { jobTitle: { occupation: Like("%keyword%") } }
  ]
}
```

## Usage Guidelines

### Typical Usage Pattern
```typescript
const builder = new SearchPartnerCompanyPermissionByKeywordConditionBuilder();
const conditions = builder
  .setPartnerCompanyCondition(partnerCompanyUUID)
  .setSearchUserTypeCondition(SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR)
  .setKeywordFilterCondition("engineer")
  .build();

// Use with TypeORM repository
const permissions = await repository.find({ where: conditions });
```

### Method Order
1. **setPartnerCompanyCondition**: Always first (required scoping)
2. **setSearchUserTypeCondition**: Optional role filtering
3. **setKeywordFilterCondition**: Optional text search (should be last)
4. **build()**: Final step to get conditions

### Keyword Search Behavior
- **Empty/null keywords**: Skipped automatically (`if (!keyword) return this`)
- **Partial matching**: Uses SQL LIKE with wildcards
- **Multi-field**: Searches across all searchable fields simultaneously
- **Case sensitivity**: Depends on database collation settings

## Reconstruction Guidelines

### Core Dependencies to Maintain
```typescript
// Essential imports
import { In, Like, Equal } from 'typeorm';
import { SEARCH_PERMISSION_USER_TYPE } from '../../permissions/enum/search-user-type';
import { USER_TYPE } from '../../users/enum/user-type.enum';
```

### Essential Class Structure
```typescript
export class SearchPartnerCompanyPermissionByKeywordConditionBuilder {
  private where: any;                    // Query condition accumulator
  
  // Required methods
  setPartnerCompanyCondition(partnerCompanyUUID: string): this
  setSearchUserTypeCondition(searchUserType: SEARCH_PERMISSION_USER_TYPE): this  
  setKeywordFilterCondition(keyword: string): this
  build(): any
}
```

### Business Rules to Preserve
1. **Company scoping is mandatory**: All queries must filter by partner company
2. **Role hierarchy mapping**: Administrators = [OWNER, CO_OWNER, MANAGER]
3. **Multi-field keyword search**: Must search user.name, team.name, jobTitle.position, jobTitle.occupation
4. **Condition merging logic**: Preserve AND/OR logic for combined filters

### Database Schema Assumptions
```typescript
// Entity relationships expected
PartnerCompanyPermission {
  partnerCompany: PartnerCompany;     // Many-to-one
  user: User;                         // Many-to-one  
  team: Team;                         // Many-to-one
  jobTitle: JobTitle;                 // Many-to-one
  role: USER_TYPE;                    // Enum field
}
```

This utility is essential for the partner company permission system's search functionality, providing flexible query building for administrative interfaces and permission management workflows.

---

**Domain Context**: Part of the Partner Company Management domain within the Permission System, enabling efficient permission search and filtering operations for partner company administrators.