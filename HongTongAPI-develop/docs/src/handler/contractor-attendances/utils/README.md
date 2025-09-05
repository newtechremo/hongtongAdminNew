# Contractor Attendances Utils Documentation

## Overview

This component provides utility classes for building complex database query conditions for contractor attendance search operations. It implements a builder pattern to construct TypeORM where clauses with multiple filtering criteria, supporting flexible and dynamic attendance data retrieval.

## Component Information

- **Domain**: Contractor Attendance Management
- **Layer**: Utility/Query Builder Layer
- **Priority**: P1 (Core Business Functionality)
- **Type**: Query Condition Builder

## Technical Architecture

### File Structure
```
src/handler/contractor-attendances/utils/
└── getContractorAttendanceByKeywordCondition.ts
```

### Dependencies

#### Internal Dependencies
- `../../attendances/enum/attendance-search-user-type.enum` - User type enumeration for search filtering
- `../../users/enum/user-type.enum` - Core user role definitions

#### External Dependencies
- `typeorm` - Database ORM for query condition operations (`Equal`, `In`, `Like`)
- `date-fns` - Date formatting utilities (`format`)

## Core Implementation Details

### SearchContractorAttendanceByKeywordCondition Class

#### Purpose
A builder pattern implementation for constructing complex TypeORM where conditions for contractor attendance searches. Provides a fluent interface for combining multiple search criteria.

#### Architecture Pattern
```typescript
Builder Pattern Implementation:
1. Initialize empty where object
2. Apply individual condition setters
3. Build final where clause
```

#### Private State
- `where: object` - Internal where clause object that accumulates all conditions

### Core Methods

#### 1. Constructor
```typescript
constructor()
```
**Purpose**: Initializes an empty where condition object.

**Implementation**:
- Sets `this.where = {}` as the foundation for building conditions

#### 2. setContractorCondition(contractorUUID: string)
**Purpose**: Filters attendance records for a specific contractor.

**Parameters**:
- `contractorUUID: string` - UUID of the target contractor

**Implementation**:
- Uses `Equal(contractorUUID)` for exact contractor matching
- Sets `where['contractor'] = Equal(contractorUUID)`

**Business Logic**: Ensures attendance data is scoped to a specific contractor entity.

#### 3. setTargetDayCondition(targetDay: Date)
**Purpose**: Filters attendance records for a specific date.

**Parameters**:
- `targetDay: Date` - Target date for attendance filtering

**Implementation**:
- Sets `where['attendanceDateUTC'] = targetDay`
- Uses UTC date field for consistent timezone handling

**Business Logic**: Enables date-specific attendance queries using UTC standardization.

#### 4. setSearchUserTypeCondition(searchUserType: SEARCH_ATTENDANCE_USER_TYPE)
**Purpose**: Filters attendance records based on user role categories.

**Parameters**:
- `searchUserType: SEARCH_ATTENDANCE_USER_TYPE` - Enumerated user type filter

**Role Mapping Logic**:

##### ADMINISTRATOR Filter
```typescript
this.where['role'] = In([
  USER_TYPE.OWNER,
  USER_TYPE.CO_OWNER, 
  USER_TYPE.MANAGER,
]);
```
**Business Rule**: Includes all administrative roles in the result set.

##### COMMON_MEMBER Filter
```typescript
this.where['role'] = USER_TYPE.COMMON_MEMBER;
```
**Business Rule**: Includes only regular members without administrative privileges.

##### ALL Filter
```typescript
this.where['role'] = In([
  USER_TYPE.OWNER,
  USER_TYPE.COMMON_MEMBER,
  USER_TYPE.MANAGER,
  USER_TYPE.VIEWER,
  USER_TYPE.COMMON_MEMBER,  // Note: Duplicated in source
]);
```
**Business Rule**: Includes all user types across the system.

**Architecture Note**: The duplication of `USER_TYPE.COMMON_MEMBER` in the ALL filter appears to be a code maintenance issue.

#### 5. setTeamFilterCondition(teamUUID: string[])
**Purpose**: Filters attendance records for specific teams.

**Parameters**:
- `teamUUID: string[]` - Array of team UUIDs to include

**Implementation**:
- Uses nested object condition: `{ team: { uuid: In(teamUUID) } }`
- Supports multiple team selection through `In` operator

**Business Logic**: Enables team-based attendance filtering for organizational hierarchy.

#### 6. setKeywordFilterCondition(keyword: string)
**Purpose**: Implements text-based search across attendance-related entities.

**Parameters**:
- `keyword: string` - Search term for fuzzy matching

**Implementation Logic**:
1. **Early Return**: If no keyword provided, returns unchanged builder
2. **Condition Construction**: Creates `Like` conditions for team name matching
3. **Condition Merging**: Combines keyword conditions with existing where clauses
4. **Multiple Condition Support**: Handles array-based where conditions

**Search Targets**:
- `team.name`: Fuzzy search using `Like('%${keyword}%')`

**Complex Condition Handling**:
```typescript
const contractorAttendanceWhere = keywordConditions
  .map((condition) => {
    return {
      ...this.where,
      ...condition,
    };
  })
  .flat();
```

**Business Logic**: Enables flexible text search across team names while preserving other filter conditions.

#### 7. build()
**Purpose**: Returns the constructed where clause for TypeORM query execution.

**Returns**: Complete where condition object ready for TypeORM integration.

**Usage Pattern**: Final method in the builder chain to extract the query condition.

## Business Logic and Rules

### Search Hierarchy
1. **Contractor Scoping**: All searches scoped to specific contractor
2. **Date Filtering**: UTC-based date filtering for consistent timezone handling
3. **Role-Based Access**: Hierarchical role filtering (Administrator > Member > All)
4. **Team Organization**: Multi-team selection support
5. **Text Search**: Fuzzy search capabilities across organizational entities

### Query Optimization
- **Index Utilization**: Uses UUID and date fields optimized for database indexing
- **Condition Layering**: Builds complex conditions incrementally for query performance
- **Type Safety**: TypeORM operators ensure proper SQL generation

## Integration Points

### With Other Components
1. **Attendance Search Services**: Primary consumer of query conditions
2. **User Role System**: Integrates with user type enumerations
3. **Team Management**: Connects with team entity structure
4. **Database Layer**: Generates TypeORM-compatible where clauses

### Usage Patterns
```typescript
// Typical Usage Example
const condition = new SearchContractorAttendanceByKeywordCondition()
  .setContractorCondition(contractorUUID)
  .setTargetDayCondition(targetDate)
  .setSearchUserTypeCondition(SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR)
  .setTeamFilterCondition([team1UUID, team2UUID])
  .setKeywordFilterCondition('search term')
  .build();
```

## Technical Specifications

### Query Condition Types
- **Exact Matching**: `Equal()` for UUID-based lookups
- **Set Membership**: `In()` for multiple value matching
- **Fuzzy Search**: `Like()` for text-based search
- **Nested Conditions**: Object-based conditions for related entity filtering

### TypeORM Integration
- **Where Clause Generation**: Produces valid TypeORM where conditions
- **Type Safety**: Ensures proper operator usage for different field types
- **Relationship Traversal**: Supports nested entity condition building

### Performance Characteristics
- **Incremental Building**: Conditions added progressively without rebuilding
- **Memory Efficiency**: Single object accumulates all conditions
- **Query Optimization**: Structured for efficient database execution

## Reconstruction Guidelines

### Adding New Filter Conditions
1. **Method Pattern**: Follow `setXXXCondition()` naming convention
2. **Type Safety**: Use appropriate TypeORM operators for field types
3. **Builder Chain**: Return `this` for method chaining (unless documented otherwise)
4. **Business Logic**: Document the business rules for each filter type

### Extending Search Capabilities
1. **Additional Search Fields**: Add new fuzzy search targets to `setKeywordFilterCondition`
2. **Complex Conditions**: Implement additional condition combination logic
3. **Performance Testing**: Verify query performance with new conditions

### Maintenance Considerations
1. **Enum Synchronization**: Keep user type filters aligned with enum definitions
2. **Duplicate Detection**: Review and resolve duplicate values in condition arrays
3. **Index Optimization**: Ensure database indexes support new filter conditions

## Error Handling

### Input Validation
- **Null Safety**: Methods handle null/undefined inputs appropriately
- **Type Checking**: TypeScript provides compile-time type validation
- **Empty Array Handling**: `In()` operator handles empty arrays gracefully

### Query Execution
- **TypeORM Validation**: Invalid conditions caught during query execution
- **SQL Generation**: TypeORM ensures proper SQL syntax generation
- **Database Constraints**: Database-level validation enforces data integrity

## Performance Considerations

### Query Optimization
- **Index Usage**: UUID and date fields optimized for database indexing
- **Condition Ordering**: Build conditions from most to least selective
- **Join Minimization**: Nested conditions minimize unnecessary table joins

### Memory Management
- **Object Reuse**: Single where object accumulates all conditions
- **No Deep Copying**: Efficient condition merging without object duplication
- **Garbage Collection**: Builder instances can be garbage collected after use

## Development Guidelines

### Code Quality
- **Method Chaining**: Consistent builder pattern implementation
- **Type Annotations**: Explicit typing for all method parameters
- **Documentation**: Clear method documentation for business logic

### Testing Considerations
- **Unit Testing**: Test individual condition methods
- **Integration Testing**: Verify complete query generation
- **Performance Testing**: Measure query execution time with various condition combinations

### Debugging Support
- **Condition Inspection**: `build()` method allows condition examination
- **TypeORM Logging**: Enable query logging for debugging
- **Incremental Testing**: Test conditions individually before combining

---

This documentation provides comprehensive coverage of the contractor attendances utilities component, enabling developers to understand, maintain, and extend the query building functionality effectively.