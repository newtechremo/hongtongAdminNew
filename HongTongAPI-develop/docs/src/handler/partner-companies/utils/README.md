# Partner Companies Utils

## Overview

The Partner Companies Utils module provides specialized utility functions for building complex database queries related to partner company searches and filtering. This module implements the Builder pattern to create dynamic TypeORM query conditions for partner company searches with multiple filtering criteria.

## Component Purpose

This module contains utility classes that construct TypeORM query conditions for partner company searches. The primary focus is on enabling flexible search functionality that can filter partner companies by location (TongPlace), associated contractors, and keyword-based name matching.

## Technical Architecture

### File Structure
```
utils/
└── searchPartnerCompanyByKeywordConditionBuilder.ts    # Query condition builder
```

### Core Utility: SearchPartnerCompanyByKeywordConditionBuilder

**File**: `searchPartnerCompanyByKeywordConditionBuilder.ts`

A builder class that constructs TypeORM `WHERE` conditions for partner company searches using a fluent API pattern.

## Dependencies

### External Dependencies
- `typeorm` - ORM framework for database query construction
  - `Equal` - Exact match operator
  - `Like` - Pattern matching operator with wildcards

### Internal Dependencies
- Relies on TypeORM entity relationships:
  - `partnerCompanyJoinToTongPlaceList` - Relationship to TongPlace entities
  - `contractor` - Relationship to Contractor entities

## Core Implementation Details

### Builder Pattern Implementation

```typescript
class SearchPartnerCompanyByKeywordConditionBuilder {
  private where: any = {};
  
  setTongPlaceCondition(tongPlaceUUID: string) { /* ... */ }
  setContractorCondition(tongPlaceUUID: string) { /* ... */ }
  setKeywordFilterCondition(keyword: string) { /* ... */ }
  build() { return this.where; }
}
```

### Query Condition Methods

#### 1. TongPlace Filtering
```typescript
setTongPlaceCondition(tongPlaceUUID: string)
```
- **Purpose**: Filter partner companies by associated TongPlace (construction site)
- **Implementation**: Uses nested relationship query on `partnerCompanyJoinToTongPlaceList`
- **Query Pattern**: `partnerCompanyJoinToTongPlaceList.tongPlace = tongPlaceUUID`

#### 2. Contractor Filtering
```typescript
setContractorCondition(tongPlaceUUID: string)
```
- **Purpose**: Filter partner companies by associated contractor
- **Implementation**: Direct equality check on contractor relationship
- **Query Pattern**: `contractor = tongPlaceUUID`

#### 3. Keyword Search
```typescript
setKeywordFilterCondition(keyword: string)
```
- **Purpose**: Search partner companies by name using pattern matching
- **Implementation**: Uses `LIKE` operator with wildcards for fuzzy matching
- **Query Pattern**: `name LIKE '%keyword%'`
- **Behavior**: Skips condition if keyword is empty/null

### Condition Combination Logic

The builder implements a complex condition combination strategy:

1. **Base Conditions**: TongPlace and Contractor conditions are applied first
2. **Keyword Integration**: When keyword is provided, it creates multiple condition combinations
3. **Array Flattening**: Multiple conditions are flattened into a single WHERE clause

```typescript
// Example condition combination
const conditions = [
  { 
    partnerCompanyJoinToTongPlaceList: { tongPlace: Equal(tongPlaceUUID) },
    name: Like('%keyword%')
  }
]
```

## Business Logic and Rules

### Search Capabilities

1. **Location-Based Search**: Find partner companies operating at specific construction sites
2. **Contractor Association**: Locate partner companies working with specific contractors
3. **Name-Based Search**: Fuzzy search by company name with partial matching
4. **Combined Filtering**: Apply multiple filters simultaneously for refined results

### Query Optimization

- **Selective Filtering**: Only applies conditions when parameters are provided
- **Relationship Navigation**: Efficiently queries through entity relationships
- **Pattern Matching**: Uses SQL LIKE operator for flexible name searching

## Integration Points

### With Partner Companies Service
```typescript
// Usage example in service layer
const conditionBuilder = new SearchPartnerCompanyByKeywordConditionBuilder();
conditionBuilder
  .setTongPlaceCondition(tongPlaceUUID)
  .setKeywordFilterCondition(searchKeyword);

const whereCondition = conditionBuilder.build();
const results = await partnerCompanyRepository.find({ where: whereCondition });
```

### With API Layer
- **Search Endpoints**: Used in partner company search API endpoints
- **Filter Parameters**: Processes query parameters from HTTP requests
- **Response Building**: Constructs queries for paginated search results

### With Database Layer
- **TypeORM Integration**: Generates native TypeORM query conditions
- **Relationship Queries**: Utilizes entity relationship definitions
- **Performance Optimization**: Leverages database indexes on relationships

## Technical Specifications

### Query Performance
- **Index Dependencies**: Requires indexes on:
  - `partnerCompanyJoinToTongPlaceList.tongPlace`
  - `contractor` field
  - `name` field for LIKE operations
- **Join Optimization**: Uses relationship-based queries instead of manual JOINs

### Parameter Validation
- **UUID Format**: Expects valid UUID strings for entity references
- **Keyword Sanitization**: Should validate keyword input to prevent injection
- **Null Handling**: Gracefully handles empty/null parameters

### Supported Query Patterns
```sql
-- TongPlace filtering
SELECT * FROM partner_companies pc 
JOIN partner_company_join_to_tong_place_list pcjttp ON pc.id = pcjttp.partner_company_id
WHERE pcjttp.tong_place_uuid = ?

-- Contractor filtering
SELECT * FROM partner_companies 
WHERE contractor_uuid = ?

-- Keyword search
SELECT * FROM partner_companies 
WHERE name LIKE '%keyword%'

-- Combined conditions
SELECT * FROM partner_companies pc 
JOIN partner_company_join_to_tong_place_list pcjttp ON pc.id = pcjttp.partner_company_id
WHERE pcjttp.tong_place_uuid = ? AND pc.name LIKE '%keyword%'
```

## Reconstruction Guidelines

### Extending Search Capabilities

1. **Additional Fields**: Add methods for new searchable fields
```typescript
setBusinessNumberCondition(businessNumber: string) {
  this.where['businessRegisterNumber'] = Equal(businessNumber);
  return this;
}
```

2. **Date Range Filtering**: Add temporal search capabilities
```typescript
setDateRangeCondition(startDate: Date, endDate: Date) {
  this.where['createdAt'] = Between(startDate, endDate);
  return this;
}
```

3. **Geospatial Search**: Add location-based proximity search
```typescript
setProximityCondition(longitude: number, latitude: number, radius: number) {
  // Implement geospatial query logic
}
```

### Performance Optimizations

1. **Query Result Caching**: Implement Redis caching for frequent searches
2. **Index Strategy**: Optimize database indexes for search patterns
3. **Pagination Support**: Add limit/offset capabilities to builder

### Error Handling Improvements

1. **Input Validation**: Add parameter validation methods
2. **SQL Injection Prevention**: Implement input sanitization
3. **Error Recovery**: Add fallback query strategies

## Common Usage Patterns

### Simple Keyword Search
```typescript
const builder = new SearchPartnerCompanyByKeywordConditionBuilder();
const conditions = builder
  .setKeywordFilterCondition('ABC Company')
  .build();
```

### Location-Specific Search
```typescript
const conditions = builder
  .setTongPlaceCondition('tong-place-uuid-here')
  .setKeywordFilterCondition('construction')
  .build();
```

### Contractor-Associated Search
```typescript
const conditions = builder
  .setContractorCondition('contractor-uuid-here')
  .build();
```

## Security Considerations

### Input Sanitization
- **SQL Injection**: TypeORM parameterized queries provide protection
- **Keyword Validation**: Should validate search keywords for malicious content
- **UUID Validation**: Ensure UUID parameters are properly formatted

### Access Control
- **Permission-Based Filtering**: Consider adding user permission checks
- **Data Isolation**: Ensure users only see authorized partner companies
- **Audit Logging**: Log search queries for compliance

## Error Handling

### Common Issues
- **Invalid UUIDs**: Handle malformed UUID parameters
- **Empty Results**: Provide meaningful responses for no-match scenarios
- **Complex Queries**: Monitor performance of combined condition queries

### Debugging Support
- **Query Logging**: Enable TypeORM query logging for debugging
- **Condition Inspection**: Add methods to inspect built conditions
- **Performance Monitoring**: Track query execution times

---

**Component Classification**: P1 (Core Business Functionality)
**Domain**: Partner Company Management
**Pattern**: Builder Pattern
**Integration Level**: High (Service Layer Integration)

✅ Created documentation: ./docs/src/handler/partner-companies/utils/README.md