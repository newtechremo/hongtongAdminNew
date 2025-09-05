# TongPlace Job Titles Utils Documentation

## Component Overview

**Path**: `./src/handler/tong-place-job-titles/utils`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Module**: TongPlace Job Titles Management  

### Purpose
This utility folder contains helper classes for building dynamic query conditions for TongPlace job title searches. It provides a builder pattern implementation for constructing complex TypeORM WHERE clauses with keyword-based filtering across multiple job title fields.

## Technical Architecture

### Structure
```
utils/
└── searchTongPlaceJobTitleByKeywordConditionBuilder.ts
```

### Dependencies
- **TypeORM**: `Like` operator for SQL LIKE queries
- **Parent Module**: tong-place-job-titles handler
- **Related Entities**: JobTitle entity (position, occupation fields)

## Core Implementation

### SearchTongPlaceJobTitleByKeywordConditionBuilder

**File**: `searchTongPlaceJobTitleByKeywordConditionBuilder.ts`

#### Class Purpose
Implements the Builder pattern to construct TypeORM WHERE conditions for searching TongPlace job titles by keyword with proper TongPlace scope filtering.

#### Key Features
1. **Fluent Interface**: Method chaining for condition building
2. **Keyword Search**: Multi-field search across job title properties
3. **Scope Filtering**: TongPlace-specific filtering
4. **Type Safety**: TypeScript-based condition building

#### Public Methods

##### Constructor
```typescript
constructor()
```
- Initializes empty where condition object

##### setTongPlaceCondition(tongPlaceUUID: string)
```typescript
setTongPlaceCondition(tongPlaceUUID: string): void
```
- **Purpose**: Sets TongPlace scope filter
- **Parameter**: `tongPlaceUUID` - UUID of the target TongPlace
- **Effect**: Adds `tongPlace: { uuid: tongPlaceUUID }` to where conditions

##### setKeywordFilterCondition(keyword: string)
```typescript
setKeywordFilterCondition(keyword: string): this
```
- **Purpose**: Adds keyword-based search conditions
- **Parameter**: `keyword` - Search term for job title matching
- **Search Fields**:
  - `jobTitle.position` - Job position field
  - `jobTitle.occupation` - Job occupation field
- **Behavior**:
  - Returns early if keyword is empty/null
  - Uses TypeORM `Like` operator with `%keyword%` pattern
  - Combines with existing conditions using spread operator
  - Creates OR conditions between position and occupation fields

##### build()
```typescript
build(): any
```
- **Purpose**: Returns the constructed where condition object
- **Returns**: TypeORM-compatible WHERE clause object

## Business Logic

### Query Construction Strategy
1. **Base Scope**: Always filter by specific TongPlace UUID
2. **Keyword Expansion**: Search across multiple job title fields simultaneously
3. **Condition Merging**: Combine TongPlace filter with keyword conditions
4. **OR Logic**: Keywords match either position OR occupation fields

### Search Pattern
- **SQL Pattern**: `WHERE tongPlace.uuid = ? AND (jobTitle.position LIKE '%keyword%' OR jobTitle.occupation LIKE '%keyword%')`
- **Case Sensitivity**: Dependent on database collation settings
- **Partial Matching**: Supports substring matching with wildcard patterns

## Integration Points

### Parent Module Integration
- **Used By**: TongPlace job titles service/controller
- **Context**: Employee search and filtering functionality
- **Scope**: Limited to specific TongPlace contexts

### Database Integration
- **Entity Relations**: 
  - TongPlace → TongPlaceJobTitle relationship
  - TongPlaceJobTitle → JobTitle relationship
- **Query Optimization**: Leverages existing database indexes on UUID and text fields

## Technical Specifications

### Input Validation
- **tongPlaceUUID**: Must be valid UUID string
- **keyword**: Optional string parameter, handles null/empty gracefully

### Performance Considerations
- **LIKE Queries**: May be slow on large datasets without proper indexing
- **Memory Usage**: Minimal - builds simple object structures
- **Scalability**: Suitable for moderate result sets

### Error Handling
- **Graceful Degradation**: Empty keyword returns TongPlace-only filter
- **Type Safety**: TypeScript compilation catches type mismatches

## Reconstruction Guidelines

### To Recreate This Component

1. **Core Builder Class**:
   ```typescript
   export class SearchTongPlaceJobTitleByKeywordConditionBuilder {
     private where: any = {};
   }
   ```

2. **Essential Methods**:
   - Scope setting: `setTongPlaceCondition()`
   - Keyword filtering: `setKeywordFilterCondition()`
   - Result building: `build()`

3. **TypeORM Integration**:
   - Import `Like` operator from typeorm
   - Use proper entity relationship syntax
   - Handle nested object conditions

4. **Search Logic**:
   - Multi-field OR conditions for keywords
   - Proper condition merging with existing filters
   - Graceful handling of empty inputs

### Dependencies to Install
```json
{
  "typeorm": "^0.3.11"
}
```

### Usage Pattern
```typescript
const builder = new SearchTongPlaceJobTitleByKeywordConditionBuilder();
builder.setTongPlaceCondition(tongPlaceUUID);
builder.setKeywordFilterCondition(searchKeyword);
const conditions = builder.build();

// Use in TypeORM query
await repository.find({ where: conditions });
```

## Domain Context

### TongPlace Job Titles
- **TongPlace**: Construction site/workplace in HongTong system
- **JobTitle**: Standardized job positions and occupations
- **Association**: Many-to-many relationship between TongPlaces and JobTitles
- **Use Case**: Enable site managers to search for specific job roles available at their construction sites

### Business Value
- **Search Efficiency**: Quick job title lookup within site context
- **User Experience**: Intuitive keyword-based search
- **Data Integrity**: Maintains proper TongPlace scope boundaries
- **Scalability**: Builder pattern allows for easy extension of search criteria

---

**Note**: This utility follows the established patterns in the HongTong system for query building and provides type-safe, efficient job title search functionality within TongPlace contexts.