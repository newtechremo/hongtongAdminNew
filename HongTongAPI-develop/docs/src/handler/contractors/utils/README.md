# Contractors Utils Module

## Overview

This module contains utility classes and functions for the Contractors domain, providing specialized tools for building database queries, handling search operations, and managing contractor-specific business logic in the HongTong construction management system. The utils module implements the Builder pattern and other utility patterns to support clean, maintainable code for contractor operations.

## Component Purpose

**Domain**: Contractor Management (개인 근로자 관리)  
**Type**: P1 - Major Business Domain  
**Location**: `./src/handler/contractors/utils`  
**Dependencies**: TypeORM, Settings/QuotaManager

The utils module provides domain-specific utility classes that encapsulate complex query building logic, search functionality, and business rule implementations for contractor management operations.

## Technical Architecture

### Module Structure

```
utils/
└── searchContractorByKeywordConditionBuilder.ts    # Query builder for contractor search
```

### Dependencies

#### Internal Dependencies
- `../../../settings/QuotaManager` - Permission state types and enums

#### External Dependencies
- `typeorm` - ORM query operators (Like)

## Core Implementation Details

### SearchContractorByKeywordConditionBuilder Class

**Purpose**: Builder pattern implementation for constructing TypeORM WHERE conditions for contractor search operations

**Pattern**: Builder Pattern  
**Usage**: Dynamic query construction with optional filters

#### Class Structure

```typescript
export class SearchContractorByKeywordConditionBuilder {
  private where: any;                     // Accumulated WHERE conditions
  
  constructor()                           // Initialize empty condition set
  setAllowState(allowState)              // Add permission state filter
  setKeywordFilterCondition(keyword)     // Add keyword search filter
  build()                                // Return final WHERE conditions
}
```

#### Key Features

1. **State-Based Filtering**
   ```typescript
   setAllowState(allowState: PermissionStateType) {
     this.where['allowState'] = allowState;
   }
   ```
   - Filters contractors by permission state
   - Integrates with QuotaManager permission system
   - Enables role-based access control in search

2. **Keyword Search Implementation**
   ```typescript
   setKeywordFilterCondition(keyword: string) {
     if (!keyword) return this;
     const keywordConditions = [{ name: Like(`%${keyword}%`) }];
     // Complex condition merging logic...
   }
   ```
   - Implements fuzzy name matching using TypeORM `Like` operator
   - Null-safe keyword handling (returns early if no keyword)
   - Dynamic condition composition with existing filters

3. **Condition Composition Logic**
   ```typescript
   const contractorWhere = keywordConditions
     .map((condition) => {
       return {
         ...this.where,    // Merge existing conditions
         ...condition,     // Add new condition
       };
     })
     .flat();            // Flatten array structure
   ```

## Business Logic and Rules

### Search Functionality

**Keyword Matching Strategy**:
- Uses SQL `LIKE` operator with wildcard patterns (`%keyword%`)
- Case-insensitive search through database collation settings
- Partial name matching for flexible contractor discovery
- Searches contractor company names (`name` field)

**Permission Integration**:
- Respects contractor permission states from QuotaManager
- Filters search results based on user access levels
- Supports administrative vs. user-level search scoping

### Query Building Pattern

**Builder Pattern Benefits**:
- Fluent interface for readable query construction
- Optional filter application based on search parameters
- Separation of query logic from business logic
- Reusable query components

**Condition Merging Strategy**:
- Combines multiple search criteria using logical AND
- Preserves existing conditions when adding new filters
- Handles empty/null keyword gracefully
- Maintains type safety through TypeScript

## Integration Points

### TypeORM Query Integration

**WHERE Clause Generation**:
- Produces TypeORM-compatible WHERE conditions
- Integrates with Repository pattern for database access
- Supports complex query compositions
- Enables efficient database query execution

**Usage Pattern**:
```typescript
const builder = new SearchContractorByKeywordConditionBuilder();
builder.setAllowState(PERMISSION_STATE.APPROVED);
builder.setKeywordFilterCondition(searchKeyword);
const whereConditions = builder.build();

const contractors = await contractorRepository.find({ where: whereConditions });
```

### Permission System Integration

**QuotaManager Integration**:
- Uses `PermissionStateType` from QuotaManager settings
- Enforces permission-based access control
- Supports dynamic permission filtering
- Maintains consistency with system-wide permission model

### Search Service Integration

**Service Layer Usage**:
- Encapsulates complex query logic from service methods
- Provides consistent search behavior across controllers
- Enables unit testing of query building logic
- Supports pagination and sorting integration

## Technical Specifications

### Query Performance

**Optimization Considerations**:
- `LIKE` operations may require database indexing on `name` column
- Wildcard patterns at beginning of search term prevent index usage
- Consider full-text search for large contractor datasets
- Monitor query execution plans for performance optimization

**Index Recommendations**:
```sql
-- Recommended database indexes
CREATE INDEX idx_contractor_name ON contractors(name);
CREATE INDEX idx_contractor_allowState ON contractors(allowState);
CREATE COMPOSITE INDEX idx_contractor_search ON contractors(allowState, name);
```

### Type Safety

**TypeScript Integration**:
- Uses proper typing for permission states
- Maintains type safety through builder pattern
- Provides compile-time validation of query structure
- Integrates with TypeORM type system

### Error Handling

**Null Safety**:
- Handles null/undefined keyword values gracefully
- Prevents empty query conditions from causing errors
- Maintains builder state consistency
- Provides fallback behavior for edge cases

## Reconstruction Guidelines

### Extending Search Functionality

1. **Adding New Search Fields**
   ```typescript
   setBusinessRegisterNumberFilter(businessRegisterNumber: string) {
     if (!businessRegisterNumber) return this;
     this.where['businessRegisterNumber'] = Like(`%${businessRegisterNumber}%`);
     return this;
   }
   ```

2. **Adding Date Range Filters**
   ```typescript
   setCreatedDateRange(startDate: Date, endDate: Date) {
     if (startDate && endDate) {
       this.where['createdAt'] = Between(startDate, endDate);
     }
     return this;
   }
   ```

3. **Geographic Search Integration**
   ```typescript
   setLocationRadius(longitude: number, latitude: number, radius: number) {
     // Implement geographic search conditions
     // Integrate with MongoDB spatial queries if needed
     return this;
   }
   ```

### Performance Optimization

1. **Full-Text Search Implementation**
   ```typescript
   setFullTextSearch(searchTerm: string) {
     // Replace LIKE with full-text search for large datasets
     this.where = [
       { name: Raw(alias => `MATCH(${alias}.name) AGAINST(:searchTerm IN BOOLEAN MODE)`, 
         { searchTerm: `*${searchTerm}*` }) }
     ];
     return this;
   }
   ```

2. **Index-Optimized Queries**
   ```typescript
   // Design queries to leverage database indexes
   setNamePrefix(prefix: string) {
     // Use prefix matching for index optimization
     this.where['name'] = Like(`${prefix}%`);  // Index-friendly pattern
     return this;
   }
   ```

### Advanced Query Features

1. **Complex Condition Logic**
   ```typescript
   setComplexConditions(conditions: ComplexSearchConditions) {
     // Implement OR/AND logic combinations
     this.where = [
       { name: Like(`%${conditions.keyword}%`) },
       { businessRegisterNumber: Like(`%${conditions.keyword}%`) }
     ];
     return this;
   }
   ```

2. **Dynamic Field Selection**
   ```typescript
   setSearchFields(fields: string[], keyword: string) {
     const conditions = fields.map(field => ({ [field]: Like(`%${keyword}%`) }));
     this.where = conditions;
     return this;
   }
   ```

### Testing Strategies

1. **Unit Testing**
   ```typescript
   describe('SearchContractorByKeywordConditionBuilder', () => {
     it('should build keyword search conditions', () => {
       const builder = new SearchContractorByKeywordConditionBuilder();
       builder.setKeywordFilterCondition('test');
       const conditions = builder.build();
       
       expect(conditions).toEqual([{ name: Like('%test%') }]);
     });
   });
   ```

2. **Integration Testing**
   ```typescript
   it('should filter contractors by permission and keyword', async () => {
     const builder = new SearchContractorByKeywordConditionBuilder();
     builder.setAllowState(PERMISSION_STATE.APPROVED);
     builder.setKeywordFilterCondition('contractor');
     
     const results = await contractorRepository.find({ where: builder.build() });
     // Assert results match expected criteria
   });
   ```

## Security Considerations

### SQL Injection Prevention
- Uses TypeORM parameterized queries to prevent SQL injection
- `Like` operator provides safe parameter binding
- Input validation should be performed at DTO level
- Avoid raw SQL construction in builder methods

### Access Control Integration
- Permission state filtering enforces access control
- Builder pattern enables consistent security rule application
- Integration with authentication guards for user-specific filtering

### Data Privacy
- Keyword search respects user access permissions
- No exposure of sensitive contractor information in search results
- Audit trail support for search operations if required

This documentation provides comprehensive guidance for understanding and extending the utility classes in the Contractors domain, focusing on query building patterns and search functionality optimization.