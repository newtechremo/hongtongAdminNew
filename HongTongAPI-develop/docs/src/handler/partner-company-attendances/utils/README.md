# Partner Company Attendances Utils Documentation

## Overview

The `partner-company-attendances/utils` module provides query building utilities for searching and filtering partner company attendance records. This P1 priority component is part of the core attendance management domain, focusing on the specific needs of **PartnerCompany** (협력업체) attendance tracking within the 현장통 (HongTong) system.

## Component Purpose

This utilities module enables flexible and efficient querying of partner company attendance records by providing a builder pattern for constructing TypeORM WHERE conditions. It supports complex filtering scenarios including user role-based searches, team filtering, keyword searches, and date-specific queries.

## Technical Architecture

### Core Components

#### SearchPartnerCompanyAttendanceByKeywordCondition Class

**Location**: `getPartnerCompanyAttendanceByKeywordCondition.ts`

A query builder class that implements the Builder pattern for constructing TypeORM WHERE conditions for partner company attendance searches.

```typescript
export class SearchPartnerCompanyAttendanceByKeywordCondition {
  private where;
  
  constructor() {
    this.where = {};
  }
  
  // Builder methods for different filter conditions
  setPartnerCompanyCondition(partnerCompanyUUID: string)
  setTargetDayCondition(targetDay: Date)
  setSearchUserTypeCondition(searchUserType: SEARCH_ATTENDANCE_USER_TYPE)
  setTeamFilterCondition(teamUUID: string[])
  setKeywordFilterCondition(keyword: string)
  
  build() // Returns final WHERE condition object
}
```

### Architecture Patterns Applied

1. **Builder Pattern**: Allows flexible construction of complex query conditions
2. **Fluent Interface**: Method chaining for readable query building
3. **TypeORM Integration**: Direct compatibility with TypeORM's query syntax
4. **Separation of Concerns**: Isolated query logic from business logic

## Dependencies

### Internal Dependencies
- `../../attendances/enum/attendance-search-user-type.enum` - User type filtering enums
- `../../users/enum/user-type.enum` - Core user role definitions

### External Dependencies  
- `typeorm` - Query operators (Equal, In, Like)
- `date-fns` - Date formatting utilities (imported but not used in current implementation)

## Core Implementation Details

### Filter Methods

#### 1. Partner Company Filtering
```typescript
setPartnerCompanyCondition(partnerCompanyUUID: string)
```
- **Purpose**: Filter attendance records by specific partner company
- **Implementation**: Uses TypeORM `Equal` operator
- **Database Field**: `partnerCompany` field

#### 2. Date Filtering
```typescript
setTargetDayCondition(targetDay: Date)
```
- **Purpose**: Filter attendance records for specific date
- **Implementation**: Direct date equality match
- **Database Field**: `attendanceDateUTC` field
- **Note**: Uses UTC timezone for consistent date handling

#### 3. User Role Filtering
```typescript
setSearchUserTypeCondition(searchUserType: SEARCH_ATTENDANCE_USER_TYPE)
```
- **Purpose**: Filter by user role categories
- **Implementation**: Maps search types to USER_TYPE enum values
- **Supported Categories**:
  - `ADMINISTRATOR`: OWNER, CO_OWNER, MANAGER roles
  - `COMMON_MEMBER`: COMMON_MEMBER role only
  - `ALL`: All user types (includes VIEWER)

#### 4. Team Filtering
```typescript
setTeamFilterCondition(teamUUID: string[])
```
- **Purpose**: Filter by team membership
- **Implementation**: Uses TypeORM `In` operator with nested object query
- **Database Structure**: Queries `team.uuid` field

#### 5. Keyword Search
```typescript
setKeywordFilterCondition(keyword: string)
```
- **Purpose**: Text search across team names
- **Implementation**: Uses TypeORM `Like` operator with wildcard matching
- **Search Scope**: Currently limited to `team.name` field
- **Pattern**: `%keyword%` (case-sensitive partial matching)

### Query Building Logic

The class uses a sophisticated merging strategy for combining multiple filter conditions:

1. **Base Conditions**: Set via individual filter methods
2. **Keyword Integration**: Merges keyword conditions with existing filters
3. **Array Flattening**: Handles complex nested condition structures
4. **Final Build**: Returns complete WHERE condition object

## Business Logic and Rules

### User Role Hierarchy
- **OWNER**: Highest privilege level
- **CO_OWNER**: Shared ownership privileges  
- **MANAGER**: Administrative privileges
- **COMMON_MEMBER**: Standard user access
- **VIEWER**: Read-only access

### Search Logic
- **Empty Keyword Handling**: Gracefully handles null/empty keyword inputs
- **UTC Date Handling**: Ensures consistent timezone handling for attendance dates
- **Flexible Role Grouping**: Supports both granular and grouped role filtering

### Data Integrity Considerations
- **UUID Validation**: Expects valid UUID strings for entity references
- **Date Consistency**: Uses UTC dates to avoid timezone conflicts
- **Team Relationship**: Assumes team is a related entity with UUID field

## Integration Points

### Database Integration
- **Target Entity**: PartnerCompanyAttendance entity
- **Related Entities**: 
  - PartnerCompany (via partnerCompany field)
  - Team (via team relationship)
  - User roles (via role field)

### Service Layer Integration
This utility is typically used within:
- `PartnerCompanyAttendancesService` for search operations
- Controller layer for handling search API requests
- Reporting services for attendance analytics

### API Integration
Supports common API patterns:
- GET `/api/v1/partner-company-attendances?keyword=...`
- Date range queries
- Role-based filtering
- Team-based access control

## Technical Specifications

### Performance Characteristics
- **Query Optimization**: Builds efficient WHERE conditions for database queries
- **Memory Usage**: Lightweight builder with minimal state
- **Index Dependencies**: Requires database indexes on:
  - `partnerCompany` field
  - `attendanceDateUTC` field  
  - `role` field
  - `team.uuid` field (if team relationship exists)

### Type Safety
- **TypeScript**: Fully typed with proper enum integration
- **TypeORM Compatibility**: Uses official TypeORM query operators
- **Input Validation**: Relies on TypeScript types for compile-time validation

### Error Handling
- **Graceful Degradation**: Empty keyword handling
- **Type Safety**: TypeScript prevents type mismatches
- **Database Errors**: Errors bubble up to calling services

## Security Considerations

### Access Control
- **Role-Based Filtering**: Enforces user role restrictions
- **Partner Company Isolation**: Filters by specific partner company UUID
- **Team-Based Access**: Supports team-level access control

### Data Protection
- **SQL Injection Prevention**: Uses TypeORM parameterized queries
- **Input Sanitization**: TypeORM handles SQL escaping
- **UUID Validation**: Relies on proper UUID format validation

## Reconstruction Guidelines

### Adding New Filter Conditions
1. **Create New Method**: Follow naming pattern `set[Condition]Condition`
2. **Update Where Object**: Add appropriate TypeORM operator
3. **Handle Merging**: Ensure compatibility with keyword filtering logic
4. **Add Type Safety**: Use appropriate enums/types

### Example Extension
```typescript
setStatusFilterCondition(status: ATTENDANCE_STATUS) {
  this.where['status'] = Equal(status);
}
```

### Database Schema Dependencies
Ensure these fields exist in PartnerCompanyAttendance entity:
- `partnerCompany` (UUID reference)
- `attendanceDateUTC` (Date field)
- `role` (USER_TYPE enum)
- `team` (Related entity with UUID)

### Testing Considerations
- **Unit Tests**: Test each filter method independently
- **Integration Tests**: Test combined filter scenarios
- **Database Tests**: Verify actual query performance
- **Edge Cases**: Test empty inputs, invalid UUIDs, date boundaries

## Known Limitations

1. **Keyword Search Scope**: Limited to team names only
2. **Case Sensitivity**: LIKE queries are case-sensitive
3. **Date Precision**: Day-level precision only
4. **Team Relationship**: Assumes team entity structure
5. **Role Duplication**: USER_TYPE.COMMON_MEMBER appears twice in ALL category

## Future Enhancement Opportunities

1. **Extended Keyword Search**: Include user names, partner company names
2. **Case-Insensitive Search**: Use ILIKE or database-specific functions
3. **Date Range Support**: Add date range filtering capabilities
4. **Pagination Support**: Add LIMIT/OFFSET handling
5. **Sorting Options**: Add ORDER BY support
6. **Full-Text Search**: Implement proper full-text search capabilities

---

**Component Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Partner Company Attendance Management  
**Dependencies**: TypeORM, Attendance Enums, User Enums  
**Last Updated**: Based on current codebase analysis