# Teams Utils Module Documentation

## Overview
The `teams/utils` module provides utility functions for Team entity query operations within the 현장통 (HongTong) construction site management system. This module implements the Builder pattern for constructing complex TypeORM query conditions for team searches.

## Component Purpose
This utility module serves as a specialized query builder for Team entities, enabling flexible and dynamic search functionality across multiple entity relationships (Contractor, PartnerCompany, TongPlace) with keyword filtering capabilities.

## Technical Architecture

### File Structure
```
src/handler/teams/utils/
└── searchTeamByKeywordCondition.ts    # Team search query builder
```

### Dependencies
- **TypeORM**: Uses `Like` operator for pattern matching queries
- **Team Domain**: Integrated with teams module for query construction

## Core Implementation

### SearchTeamByKeywordConditionBuilder Class

#### Purpose
A builder class that constructs TypeORM `where` conditions for team search queries, supporting:
- Entity relationship filtering (Contractor, PartnerCompany, TongPlace)
- Keyword-based text search on team names
- Flexible query composition

#### Key Methods

##### setContractorCondition(contractorUUID: string)
```typescript
setContractorCondition(contractorUUID: string) {
  this.where['contractor'] = { uuid: contractorUUID };
}
```
- **Purpose**: Filter teams by contractor ownership
- **Parameter**: UUID of the contractor entity
- **Effect**: Adds contractor UUID filter to query conditions

##### setPartnerCompanyCondition(partnerCompanyUUID: string)
```typescript
setPartnerCompanyCondition(partnerCompanyUUID: string) {
  this.where['partnerCompany'] = { uuid: partnerCompanyUUID };
}
```
- **Purpose**: Filter teams by partner company ownership
- **Parameter**: UUID of the partner company entity
- **Effect**: Adds partner company UUID filter to query conditions

##### setTongPlaceCondition(tongPlaceUUID: string)
```typescript
setTongPlaceCondition(tongPlaceUUID: string) {
  this.where['tongPlace'] = { uuid: tongPlaceUUID };
}
```
- **Purpose**: Filter teams by construction site (TongPlace)
- **Parameter**: UUID of the TongPlace entity
- **Effect**: Adds TongPlace UUID filter to query conditions

##### setKeywordFilterCondition(keyword: string)
```typescript
setKeywordFilterCondition(keyword: string) {
  if (!keyword) return this;
  const keywordConditions = [
    {
      team: {
        name: Like(`%${keyword}%`),
      },
    },
  ];
  // Complex logic for merging with existing conditions
}
```
- **Purpose**: Add text search capability for team names
- **Parameter**: Search keyword string
- **Effect**: Creates `LIKE` query for team name matching
- **Behavior**: Returns early if keyword is empty/null

##### build()
```typescript
build() {
  return this.where;
}
```
- **Purpose**: Finalize and return the constructed query conditions
- **Returns**: Complete `where` object for TypeORM queries

## Business Logic

### Query Construction Pattern
The builder follows a fluent interface pattern:
1. **Initialize**: Empty where conditions object
2. **Set Entity Filters**: Apply UUID-based entity relationship filters
3. **Apply Keyword Filter**: Add text search conditions with complex merging logic
4. **Build**: Return finalized query conditions

### Keyword Filter Logic
The keyword filtering implementation includes complex condition merging:
- Creates keyword conditions array with `Like` operator
- Merges with existing where conditions using spread operator
- Flattens arrays to ensure proper query structure
- Supports multiple condition combinations

## Integration Points

### With Teams Module
- Used by Teams service for implementing search functionality
- Integrates with Team entity queries through TypeORM
- Supports team management operations across different contexts

### With Related Entities
- **Contractor Teams**: Filter teams owned by specific contractors
- **Partner Company Teams**: Filter teams owned by partner companies  
- **TongPlace Teams**: Filter teams within specific construction sites

## Technical Specifications

### TypeORM Integration
- Uses `Like` operator for pattern matching: `Like(\`%${keyword}%\`)`
- Constructs nested object conditions for entity relationships
- Supports UUID-based foreign key filtering

### Query Structure
```typescript
// Example output structure
{
  contractor: { uuid: 'contractor-uuid' },
  partnerCompany: { uuid: 'partner-company-uuid' },
  tongPlace: { uuid: 'tongplace-uuid' },
  team: { name: Like('%keyword%') }
}
```

### Performance Considerations
- Uses efficient UUID-based lookups for entity relationships
- LIKE queries may require proper indexing on team name fields
- Builder pattern allows for lazy evaluation and optimization

## Usage Patterns

### Basic Entity Filtering
```typescript
const builder = new SearchTeamByKeywordConditionBuilder();
builder.setContractorCondition(contractorUUID);
builder.setTongPlaceCondition(tongPlaceUUID);
const conditions = builder.build();
```

### Keyword Search
```typescript
const builder = new SearchTeamByKeywordConditionBuilder();
builder.setKeywordFilterCondition('construction');
const conditions = builder.build();
```

### Combined Filtering
```typescript
const builder = new SearchTeamByKeywordConditionBuilder();
builder.setPartnerCompanyCondition(partnerCompanyUUID);
builder.setKeywordFilterCondition('safety');
const conditions = builder.build();
```

## Error Handling
- **Null/Empty Keywords**: Gracefully handled with early return
- **Missing UUIDs**: No explicit validation, relies on upstream validation
- **Invalid Conditions**: TypeORM handles malformed query conditions

## Reconstruction Guidelines

### File Dependencies
1. **TypeORM**: Install `typeorm` package
2. **Team Entity**: Ensure Team entity exists with proper relationships
3. **UUID Structure**: Verify UUID format consistency across entities

### Implementation Requirements
1. **Builder Pattern**: Maintain fluent interface design
2. **Immutable State**: Avoid modifying external state
3. **TypeORM Compatibility**: Ensure query structure matches TypeORM expectations
4. **Relationship Mapping**: Verify entity relationship names match database schema

### Testing Considerations
1. **Unit Tests**: Test each condition builder method independently
2. **Integration Tests**: Verify TypeORM query execution with real database
3. **Edge Cases**: Test empty keywords, invalid UUIDs, complex combinations
4. **Performance Tests**: Validate query performance with large datasets

## Domain Context
Based on the 현장통 system architecture:
- **Priority Level**: P2 (Supporting functionality)
- **Domain**: Team management utilities
- **Integration**: Part of broader team management system
- **Users**: Teams service, team controllers, team-related operations

This utility supports the team management functionality within construction sites, enabling efficient team discovery and filtering across different organizational contexts (contractors, partner companies, construction sites).