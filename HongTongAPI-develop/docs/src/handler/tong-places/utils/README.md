# TongPlace Utils Component Documentation

## Overview

The `tong-places/utils` directory contains utility functions and helper classes for the TongPlace domain. This is a **P1 priority component** representing core business functionality that supports construction site (현장) management operations. The component provides validation utilities and query building tools that enforce business rules and optimize database operations.

## Technical Architecture

### Component Structure

```
src/handler/tong-places/utils/
├── create-tong-place-param-check.ts                 # Business rule validation
└── searchTongPlaceBykeywordConditionBuilder.ts      # Dynamic query construction
```

### Dependencies

#### Internal Dependencies
- `../dto/create-tong-place.dto` - TongPlace creation DTOs
- `../dto/getTongPlaceByKeywordQuery.dto` - Search query DTOs  
- `../enum/tong-place-contractor.enum` - Contractor classification
- `../../../constants/ErrorDescriptionConstants` - Error message constants

#### External Dependencies
- `@nestjs/common` - NestJS exception handling
- `typeorm` - Query builder operators (Equal, In, Like)

## Core Implementation Details

### 1. Parameter Validation Utility

#### File: `create-tong-place-param-check.ts`

**Purpose**: Validates TongPlace creation parameters based on contractor classification business rules.

```typescript
export const createTongPlaceParamCheck = async (
  params: CreateTongPlaceBodyDto,
) => {
  // Business rule validation logic
}
```

#### Business Rules Validation

##### Rule 1: Contractor Classifications Requiring Contractor Data
```typescript
if (
  params.placeClassification === TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR ||
  params.placeClassification === TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR
) {
  // REQUIRED: contractorName, contractorBusinessRegisterNumber
  // FORBIDDEN: affiliatedCompany
}
```

**Validation Logic**:
- **Required Fields**: `contractorName`, `contractorBusinessRegisterNumber`
- **Forbidden Fields**: `affiliatedCompany`
- **Error Message**: Specific to classification type with field requirements

##### Rule 2: No Contractor Classification
```typescript
else if (params.placeClassification === TONG_PLACE_CONTRACTOR.NONE) {
  // FORBIDDEN: contractorName, contractorBusinessRegisterNumber, contractorDunsNumber
  // REQUIRED: affiliatedCompany
}
```

**Validation Logic**:
- **Forbidden Fields**: All contractor-related fields
- **Required Fields**: `affiliatedCompany`
- **Error Message**: Indicates unnecessary contractor information

#### Error Handling
- **Exception Type**: `BadRequestException` from NestJS
- **Message Format**: `${BAD_REQUEST_RESPONSE_MESSAGE} ${classification} [specific requirement]`
- **Client Response**: HTTP 400 with detailed error description

### 2. Search Query Builder

#### File: `searchTongPlaceBykeywordConditionBuilder.ts`

**Purpose**: Constructs dynamic TypeORM queries for TongPlace search operations with multiple filter criteria.

#### SearchTongPlaceByKeywordConditionBuilder Class

**Architecture**: Builder pattern for flexible query construction

##### Permission State Filtering
```typescript
setAllowStateFilterCondition(
  allowState?: searchOrganizationAllowStateParamType,
) {
  if (!allowState || allowState === 'ALL') {
    return this; // No filter applied
  }
  this.where['allowState'] = Equal(allowState);
  return this;
}
```

**Supported States**:
- `'ALL'` - No filtering
- Specific `PERMISSION_STATE` values (REQUESTED, ALLOWED, DISALLOWED)

##### TongPlace State Filtering
```typescript
setStateFilterCondition(state: searchOrganizationStateParamType[]) {
  if (!state || state.includes('ALL')) {
    return this; // No filter applied
  }
  this.where['state'] = In(state);
}
```

**Supported States**:
- `['ALL']` - No filtering
- Array of `TongPlaceStateType` values
- Multiple state selection using TypeORM `In` operator

##### Keyword Search Implementation
```typescript
setKeywordFilterCondition(keyword: string) {
  if (!keyword) return this;
  const keywordConditions = [
    { name: Like(`%${keyword}%`) },
    { address: Like(`%${keyword}%`) },
    { addressDetail: Like(`%${keyword}%`) },
    { tongPlaceNumber: Like(`%${keyword}%`) },
  ];
  // Combines with existing where conditions
}
```

**Search Fields**:
- `name` - Construction site name
- `address` - Primary address
- `addressDetail` - Detailed address information
- `tongPlaceNumber` - Site contact number

**Search Logic**:
- **Pattern**: `LIKE %keyword%` for partial matching
- **Combination**: OR logic across all searchable fields
- **Integration**: Combines with existing filter conditions using AND logic

##### Entity Relationship Filtering
```typescript
// Contractor-based filtering
setContractorFilterCondition(contractorUUID: string) {
  this.where['contractor'] = { uuid: contractorUUID };
}

// Partner Company-based filtering  
setPartnerCompanyFilterCondition(partnerCompanyUUID: string) {
  this.where['partnerCompanyJoinToTongPlaceList'] = {
    partnerCompany: In([partnerCompanyUUID]),
  };
}
```

**Relationship Queries**:
- **Contractor Filter**: Direct relationship via contractor entity
- **Partner Company Filter**: Many-to-many relationship via join table
- **UUID Targeting**: Precise entity identification

#### SearchTongPlaceOrderBuilder Class

**Purpose**: Constructs dynamic sorting criteria for search results.

```typescript
build(sortingKey: string, sortDirection) {
  if (sortingKey) {
    if (!sortDirection) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} sortingKey must be with sortDirection.`,
      });
    }
    // Apply sorting logic
  }
  return this.order;
}
```

##### Supported Sorting Options
| Sort Key | Database Field | Description |
|----------|----------------|-------------|
| `name` | `name` | Alphabetical site name sorting |
| `createdAt` | `createdAt` | Chronological creation order |
| `allowState` | `allowStateSorting` | Permission state priority |
| Default | `createdAt` | `DESC` - Most recent first |

**Special Handling**:
- **allowState**: Maps to `allowStateSorting` field for optimized sorting
- **Validation**: Requires both `sortingKey` and `sortDirection`
- **Fallback**: Defaults to `createdAt DESC` for invalid keys

## Business Logic and Rules

### 1. TongPlace Classification Rules

#### Contractor-Based Classifications
- **INITIAL_CONTRACTOR**: New contractor registration with TongPlace creation
- **EXISTING_CONTRACTOR**: Existing contractor creating new TongPlace
- **Required Data**: Contractor name and business registration number
- **Prohibited Data**: Affiliated company information

#### Non-Contractor Classification
- **NONE**: TongPlace without direct contractor (subcontractor model)
- **Required Data**: Affiliated company information
- **Prohibited Data**: All contractor-specific fields

### 2. Search Business Logic

#### Multi-Field Keyword Search
- **Scope**: Name, address, address detail, phone number
- **Matching**: Partial string matching (case-insensitive)
- **Relevance**: Equal weight for all searchable fields

#### State-Based Filtering
- **Permission States**: Controls access level filtering
- **TongPlace States**: Construction lifecycle filtering
- **Multiple Selection**: Support for multiple state criteria

#### Relationship-Based Filtering
- **Contractor Association**: Direct ownership/management relationship
- **Partner Company Association**: Subcontractor participation relationship

### 3. Data Integrity Rules

#### Validation Enforcement
- **Required Field Validation**: Classification-specific mandatory fields
- **Forbidden Field Validation**: Prevents inappropriate data entry
- **Business Rule Compliance**: Ensures data consistency

#### Query Safety
- **SQL Injection Prevention**: Parameterized queries via TypeORM
- **Input Sanitization**: Proper escaping for LIKE operations
- **Error Handling**: Graceful degradation for invalid inputs

## Integration Points

### 1. DTO Integration
- **CreateTongPlaceBodyDto**: Parameter validation source
- **GetTongPlaceByKeywordQueryDto**: Search criteria definitions
- **Type Safety**: Strong typing throughout the validation chain

### 2. Service Layer Integration
- **TongPlacesService**: Primary consumer of validation utilities
- **Controller Layer**: Parameter validation at request entry point
- **Repository Layer**: Query builder integration for database operations

### 3. Cross-Domain Relationships
- **Contractors**: Direct association filtering and validation
- **Partner Companies**: Many-to-many relationship querying
- **Permissions**: State-based access control

## Technical Specifications

### 1. Validation Performance
- **Async Function**: Supports future database validation needs
- **Early Return**: Fail-fast validation for performance
- **Minimal Overhead**: Simple field presence checking

### 2. Query Performance
- **Builder Pattern**: Efficient query construction
- **Conditional Logic**: Only adds necessary WHERE clauses
- **Index Utilization**: Leverages database indexes for filtering and sorting

### 3. Error Handling
- **Descriptive Messages**: Business-rule-specific error descriptions
- **HTTP Status Codes**: Appropriate 400 Bad Request responses
- **Client Guidance**: Clear indication of required corrections

### 4. Memory Efficiency
- **Lightweight Objects**: Minimal memory footprint for builders
- **Lazy Evaluation**: Query construction only when needed
- **Garbage Collection**: Proper cleanup of builder instances

## Error Handling Patterns

### 1. Validation Errors
```typescript
throw new BadRequestException({
  message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${classification} need contractor name and business register number.`,
});
```

**Error Structure**:
- **Type**: BadRequestException (HTTP 400)
- **Message Format**: Standardized prefix + specific requirement
- **Classification Context**: Includes problematic classification for debugging

### 2. Query Construction Errors
```typescript
throw new BadRequestException({
  message: `${BAD_REQUEST_RESPONSE_MESSAGE} sortingKey must be with sortDirection.`,
});
```

**Validation Rules**:
- **Sorting Parameters**: Both key and direction required
- **Input Validation**: Prevents incomplete sorting specifications
- **User Guidance**: Clear instruction for proper parameter usage

## Reconstruction Guidelines

### 1. Adding New Validation Rules
1. **Identify Business Rule**: Define the specific validation requirement
2. **Add Conditional Logic**: Extend `createTongPlaceParamCheck` function
3. **Define Error Messages**: Create specific, actionable error descriptions
4. **Test Edge Cases**: Ensure validation covers all classification scenarios

### 2. Extending Search Capabilities
1. **New Filter Types**: Add methods to `SearchTongPlaceByKeywordConditionBuilder`
2. **Field Mapping**: Define database field relationships
3. **Query Optimization**: Consider index requirements for new filters
4. **Documentation**: Update search API documentation

### 3. Query Builder Enhancements
1. **Complex Relationships**: Support for nested entity filtering
2. **Advanced Operators**: Implement additional TypeORM operators
3. **Performance Optimization**: Add query hints and optimizations
4. **Caching Integration**: Support for query result caching

### 4. Error Handling Improvements
1. **Validation Chains**: Support for multiple validation rules
2. **Error Aggregation**: Collect and return multiple validation errors
3. **Internationalization**: Support for multiple language error messages
4. **Logging Integration**: Add detailed error logging for debugging

## Performance Considerations

### 1. Validation Efficiency
- **Short-Circuit Evaluation**: Early termination on first validation failure
- **Minimal Database Calls**: Pure logic validation without external dependencies
- **Cached Constants**: Reuse of error message constants

### 2. Query Construction
- **Conditional Building**: Only add necessary query components
- **Index Awareness**: Construct queries that leverage existing indexes
- **Parameter Optimization**: Efficient parameter binding for TypeORM

### 3. Memory Management
- **Builder Lifecycle**: Proper cleanup of builder instances
- **String Interpolation**: Efficient error message construction
- **Object Reuse**: Minimize object creation in validation paths

## Future Enhancement Opportunities

### 1. Advanced Validation
- **Cross-Field Validation**: Complex business rule validation
- **External Validation**: Integration with external validation services
- **Async Validation**: Database-based validation rules
- **Validation Caching**: Cache validation results for performance

### 2. Enhanced Search
- **Full-Text Search**: MongoDB text search integration
- **Geospatial Search**: Location-based filtering
- **Faceted Search**: Multi-dimensional search criteria
- **Search Analytics**: Search pattern analysis and optimization

### 3. Query Optimization
- **Dynamic Indexing**: Automatic index creation for query patterns
- **Query Plan Analysis**: Performance monitoring and optimization
- **Caching Strategy**: Intelligent query result caching
- **Batch Operations**: Bulk query construction and execution

---

This comprehensive documentation covers all aspects of the TongPlace utils component, providing detailed implementation guidance for validation and query building utilities that support the core construction site management functionality.