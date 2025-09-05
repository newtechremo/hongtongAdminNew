# Contractor Job Titles Utils

## Component Overview

The `contractor-job-titles/utils` folder contains utility classes for building complex database queries related to contractor job title management. This is part of the **P1 core business functionality** that provides search and filtering capabilities for contractor job titles in the construction site management system.

## Files Analysis

### searchContractorJobTitleByKeywordConditionBuilder.ts

**Purpose**: Builder pattern utility for constructing TypeORM query conditions to search contractor job titles by keywords

**Technical Architecture**:
- **Pattern**: Builder Pattern for flexible query construction
- **Database**: MySQL with TypeORM
- **Functionality**: Dynamic WHERE clause generation for contractor job title searches

## Technical Specifications

### Class Structure

```typescript
export class SearchContractorJobTitleByKeywordConditionBuilder {
  private where: any;  // TypeORM WHERE condition object
  
  // Methods:
  // - constructor(): Initializes empty where condition
  // - setContractorCondition(contractorUUID: string): Sets contractor filter
  // - setKeywordFilterCondition(keyword: string): Adds keyword search conditions
  // - build(): Returns final WHERE clause object
}
```

### Query Building Logic

#### 1. Contractor Filtering
```typescript
setContractorCondition(contractorUUID: string)
```
- **Purpose**: Filters job titles by specific contractor
- **Implementation**: Sets `contractor.uuid` condition
- **Result**: `{ contractor: { uuid: contractorUUID } }`

#### 2. Keyword Search
```typescript
setKeywordFilterCondition(keyword: string)
```
- **Purpose**: Searches job titles by keyword across multiple fields
- **Search Fields**:
  - `jobTitle.position` - Job position name
  - `jobTitle.occupation` - Job occupation type
- **SQL Pattern**: Uses `LIKE %keyword%` for partial matching
- **Behavior**: Creates OR conditions for multiple field search

### Generated Query Conditions

#### Simple Contractor Search
```typescript
const builder = new SearchContractorJobTitleByKeywordConditionBuilder();
builder.setContractorCondition('contractor-uuid-123');
const where = builder.build();
// Result: { contractor: { uuid: 'contractor-uuid-123' } }
```

#### Keyword Search Only
```typescript
const builder = new SearchContractorJobTitleByKeywordConditionBuilder();
builder.setKeywordFilterCondition('engineer');
const where = builder.build();
// Result: [
//   { jobTitle: { position: Like('%engineer%') } },
//   { jobTitle: { occupation: Like('%engineer%') } }
// ]
```

#### Combined Search
```typescript
const builder = new SearchContractorJobTitleByKeywordConditionBuilder();
builder.setContractorCondition('contractor-uuid-123');
builder.setKeywordFilterCondition('engineer');
const where = builder.build();
// Result: [
//   { contractor: { uuid: 'contractor-uuid-123' }, jobTitle: { position: Like('%engineer%') } },
//   { contractor: { uuid: 'contractor-uuid-123' }, jobTitle: { occupation: Like('%engineer%') } }
// ]
```

## Dependencies

### External Dependencies
- `typeorm` - For `Like` operator and query building

### Internal Dependencies
- Used by contractor job titles service for search operations
- Integrates with TypeORM repository queries

## Business Logic

### Core Functionality
1. **Flexible Search**: Supports both contractor-specific and keyword-based searches
2. **Multiple Field Search**: Searches across position and occupation fields
3. **Partial Matching**: Uses LIKE operator for fuzzy matching
4. **Combinable Conditions**: Allows combining contractor and keyword filters

### Use Cases
- Search contractor job titles by position name (e.g., "engineer", "supervisor")
- Search contractor job titles by occupation type (e.g., "construction", "safety")
- Filter job titles for specific contractors
- Combined search: Find all engineering positions for a specific contractor

### Query Performance
- **Indexing**: Requires indexes on `position` and `occupation` fields for optimal performance
- **LIKE Queries**: May be slow on large datasets without proper indexing
- **OR Conditions**: Multiple OR conditions may impact query performance

## Integration Points

### With Other Components
- **Contractor Job Titles Service**: Primary consumer for search functionality
- **Contractor Job Titles Controller**: Provides search API endpoints
- **Job Titles Module**: Searches within job title properties
- **Database Layer**: Generates TypeORM-compatible WHERE clauses

### API Usage Pattern
```typescript
// In service layer
async searchContractorJobTitles(contractorUUID: string, keyword: string) {
  const builder = new SearchContractorJobTitleByKeywordConditionBuilder();
  
  if (contractorUUID) {
    builder.setContractorCondition(contractorUUID);
  }
  
  if (keyword) {
    builder.setKeywordFilterCondition(keyword);
  }
  
  const whereConditions = builder.build();
  
  return await this.contractorJobTitleRepository.find({
    where: whereConditions,
    relations: ['contractor', 'jobTitle']
  });
}
```

## Technical Implementation Details

### Builder Pattern Benefits
- **Flexibility**: Allows conditional query building
- **Reusability**: Can be used across different search scenarios
- **Maintainability**: Centralizes query logic construction
- **Testability**: Each method can be tested independently

### Query Structure Analysis
- **OR Logic**: Keyword search creates OR conditions between fields
- **AND Logic**: Contractor condition is ANDed with keyword conditions
- **Array Format**: Multiple conditions are returned as array for TypeORM `findOne`/`find` methods

### Potential Issues
1. **Type Safety**: `where` property lacks proper TypeScript typing
2. **Query Complexity**: Nested conditions may become complex
3. **Performance**: Multiple LIKE operations without indexes

## Reconstruction Guidelines

### Implementation Setup
```typescript
// Usage in service
import { SearchContractorJobTitleByKeywordConditionBuilder } from './utils/searchContractorJobTitleByKeywordConditionBuilder';

// In method
const conditionBuilder = new SearchContractorJobTitleByKeywordConditionBuilder();
```

### Database Optimization
```sql
-- Recommended indexes for performance
CREATE INDEX idx_job_titles_position ON job_titles(position);
CREATE INDEX idx_job_titles_occupation ON job_titles(occupation);
CREATE INDEX idx_contractor_job_titles_contractor ON contractor_job_titles(contractorUUID);
```

### Best Practices
1. **Input Validation**: Sanitize keyword input to prevent SQL injection
2. **Pagination**: Implement pagination for large result sets
3. **Caching**: Consider caching frequently searched terms
4. **Monitoring**: Monitor query performance for optimization opportunities

### Enhancement Suggestions
1. **Type Safety**: Add proper TypeScript interfaces
2. **Validation**: Add input validation for UUIDs and keywords
3. **Escaping**: Ensure proper escaping of special characters in keywords
4. **Fuzzy Search**: Consider implementing full-text search for better performance

## Architecture Compliance

This utility follows established patterns:
- ✅ **Builder Pattern**: Proper implementation of builder design pattern
- ✅ **Query Abstraction**: Separates query logic from business logic
- ✅ **TypeORM Integration**: Compatible with TypeORM query patterns
- ✅ **Modularity**: Focused single responsibility for search conditions

## Security Considerations

### SQL Injection Prevention
- **TypeORM Protection**: Uses TypeORM's `Like` operator which provides parameterized queries
- **Input Sanitization**: Should validate keyword input for malicious patterns
- **Length Limits**: Should implement keyword length limitations

### Performance Security
- **Query Limits**: Implement pagination to prevent large result sets
- **Rate Limiting**: Should be combined with API rate limiting
- **Index Strategy**: Requires proper database indexing for DoS prevention

## Notes

- The utility supports Korean and English job title searches
- Builder pattern allows for easy extension with additional search criteria
- Current implementation is focused on simple text-based searching
- Could be enhanced with more sophisticated search algorithms
- Part of the contractor management domain (P1 core business functionality)

## Future Enhancement Opportunities

1. **Full-Text Search**: Implement MySQL full-text search capabilities
2. **Search Analytics**: Track popular search terms for optimization
3. **Autocomplete**: Add support for search suggestions
4. **Advanced Filters**: Add date ranges, status filters, etc.
5. **Search History**: Implement user search history functionality