# TongPlace Attendance Infos Utils Documentation

## Overview

The `tong-place-attendance-infos/utils` module provides specialized utility functions for building complex TypeORM query conditions when searching TongPlace attendance information. This is a P1 priority module containing core business logic for attendance data filtering and querying.

## Component Structure

### Files in this Module
- `searchTongPlaceAttendanceInfoByKeywordConditionBuilder.ts` - Advanced query condition builder for attendance info searches

## Core Implementation

### SearchTongPlaceAttendanceInfoByKeywordConditionBuilder

**Purpose**: A builder pattern utility class that constructs complex TypeORM WHERE conditions for searching TongPlace attendance information with multiple filtering criteria.

**Key Features**:
- Builder pattern implementation for flexible query construction
- Support for multiple entity relationships (TongPlace, Contractor, PartnerCompany)
- Date range filtering for first and last attendance times
- Keyword search across user profile fields (name, phone)
- TypeORM operator integration (Equal, Like, And, Between, etc.)

#### Class Structure

```typescript
export class SearchTongPlaceAttendanceInfoByKeywordConditionBuilder {
  private where;
  
  constructor() {
    this.where = {};
  }
}
```

#### Core Methods

**Entity Filter Methods**:
- `setTongPlaceCondition(tongPlaceUUID: string)` - Filter by specific TongPlace
- `setContractorCondition(contractorUUID: string)` - Filter by specific Contractor  
- `setPartnerCompanyCondition(partnerCompanyUUID: string)` - Filter by specific PartnerCompany

**Date Range Methods**:
- `setLastAttendanceCondition(startDate: Date, endDate: Date)` - Filter by last attendance time range
- `setFirstAttendanceCondition(firstAttendanceStartDate: Date, firstAttendanceEndDate: Date)` - Filter by first attendance time range

**Keyword Search Method**:
- `setKeywordFilterCondition(keyword: string)` - Search across user profile name and phone fields

**Build Method**:
- `build()` - Returns the constructed WHERE condition object

## Technical Architecture

### Dependencies

**Internal Dependencies**:
- TypeORM operators (`And`, `Between`, `Equal`, `LessThanOrEqual`, `Like`, `MoreThanOrEqual`)

**External Dependencies**:
- None (utility class with no external service dependencies)

### Integration Points

This utility integrates with:
- **TongPlaceAttendanceInfosService** - Primary consumer for building search queries
- **TypeORM Repository Layer** - Provides WHERE conditions for database queries
- **User Profile Search** - Searches across nested user.profile.name and user.profile.phone fields

## Business Logic

### Attendance Information Search Pattern

The builder supports complex attendance search scenarios:

1. **Multi-Entity Filtering**: Search across TongPlace, Contractor, and PartnerCompany entities
2. **Date Range Queries**: Support for both first and last attendance time filtering with `And` operator combining `MoreThanOrEqual` and `LessThanOrEqual`
3. **User Profile Search**: Keyword matching against user name and phone with `Like` operator and wildcard patterns
4. **Conditional Logic**: Smart handling of existing conditions when adding keyword filters

### Query Building Logic

```typescript
// Example usage pattern:
const builder = new SearchTongPlaceAttendanceInfoByKeywordConditionBuilder();
builder
  .setTongPlaceCondition(tongPlaceUUID)
  .setKeywordFilterCondition(searchKeyword)
  .setLastAttendanceCondition(startDate, endDate);

const whereCondition = builder.build();
```

### Keyword Search Implementation

The keyword search creates OR conditions across multiple user profile fields:
- User profile name matching (`user.profile.name LIKE %keyword%`)
- User profile phone matching (`user.profile.phone LIKE %keyword%`)

When existing conditions are present, it combines them with the keyword conditions to create complex nested queries.

## Technical Specifications

### TypeORM Operator Usage

- **Equal**: Exact UUID matching for entity relationships
- **Like**: Pattern matching with wildcards for text search
- **And**: Combining multiple date conditions
- **MoreThanOrEqual/LessThanOrEqual**: Date range boundaries

### Data Types

- **Input Types**: `string` (UUIDs, keywords), `Date` (date ranges)
- **Output Type**: TypeORM WHERE condition object
- **Return Pattern**: Chainable builder methods returning `this`

### Performance Considerations

- Uses efficient TypeORM operators for database query optimization
- Keyword search limited to essential user profile fields
- Date range queries use indexed timestamp fields
- Builder pattern allows conditional query construction without unnecessary conditions

## Reconstruction Guidelines

### Essential Components to Preserve

1. **Builder Pattern Structure**: Maintain chainable method design
2. **TypeORM Operator Integration**: Preserve use of TypeORM query operators
3. **Multi-Entity Support**: Keep support for TongPlace, Contractor, PartnerCompany filtering
4. **Date Range Logic**: Maintain `And` operator combining date boundaries
5. **Keyword Search Logic**: Preserve user profile search across name and phone fields

### Extension Points

1. **Additional Search Fields**: Can extend keyword search to other user profile fields
2. **New Entity Filters**: Can add methods for other entity relationships
3. **Advanced Date Filters**: Can add more complex date filtering options
4. **Sorting Support**: Could extend to include ORDER BY clause construction

### Critical Dependencies

- TypeORM library and operators must be available
- User entity with nested profile relationship must exist
- TongPlace, Contractor, PartnerCompany entities must be available

This utility class represents core attendance search functionality and is essential for the TongPlace attendance information querying system. It demonstrates advanced TypeORM query construction patterns and flexible search capability implementation.