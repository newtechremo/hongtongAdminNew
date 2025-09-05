# Risk Categories Constants Documentation

## Component Overview
**Path**: `./src/handler/risk-categories/constants`
**Type**: TypeORM Query Selection Constants Collection  
**Priority**: P1 (Core Business Functionality)  
**Component Count**: 6 constant definition files

## Purpose and Business Context
This collection contains TypeORM `FindOptionsSelect` constants that define standardized field selection patterns for risk category queries. These constants ensure consistent database query optimization, data access patterns, and API response structure across the risk management system in construction workplace safety.

## Architecture Overview

### Risk Category Hierarchy
The risk management system follows a 4-level hierarchical structure:

```
1. Major Category (대분류)
   ├── 2. Sub Category (소분류)
       ├── 3. Risk Factor Category (위험 요인)
           └── 4. Counter Measure Category (대책)
```

### Organization-Specific Risk Management
The system supports three distinct risk management contexts:
- **Risk Meta Categories**: System-wide risk templates
- **Contractor Risk Categories**: Contractor-specific risk customizations  
- **TongPlace Risk Categories**: Site-specific risk assessments

## File Structure and Analysis

### 1. Risk Meta Categories (System Templates)

#### File: `risk-meta-categories.default-select.ts`
**Business Purpose**: System-wide risk category templates that serve as baseline risk assessments.

**Defined Constants**:
```typescript
// Primary selection constants
RiskMetaMajorCategoryDefaultSelect
RiskMetaSubCategoryDefaultSelect  
RiskMetaRiskFactorCategoryDefaultSelect
RiskMetaCounterMeasureCategoryDefaultSelect
```

**Selected Fields Pattern**:
- `id`: Primary key for database operations
- `uuid`: Global unique identifier for API operations
- `text`: Risk category description/name
- `default`: Flag indicating system default categories
- `createdAt`, `updatedAt`: Audit trail timestamps
- `deletedAt`: Soft deletion support

#### File: `risk-meta-categories.relation-select.ts`
**Business Purpose**: Hierarchical queries with nested relationship loading.

**Defined Constants**:
```typescript
// Nested relationship selection
RiskMetaRiskFactorCategoryChildRelationSelect    // Includes counterMeasures
RiskMetaSubCategoryChildRelationSelect           // Includes riskFactors + counterMeasures
RiskMetaMajorCategoryChildRelationSelect         // Full hierarchy: subCategories + riskFactors + counterMeasures
```

**Relationship Pattern**:
- Each level includes its children in the selection
- Enables single-query retrieval of complete risk hierarchies
- Optimizes API responses for tree-structured data

### 2. Contractor Risk Categories (Organization-Specific)

#### File: `contractor-risk-categories.default-select.ts`
**Business Purpose**: Contractor-specific risk category customizations and extensions.

**Defined Constants**:
```typescript
// Standard selection constants
ContractorRiskMetaMajorCategoryDefaultSelect
ContractorRiskMetaSubCategoryDefaultSelect
ContractorRiskMetaRiskFactorCategoryDefaultSelect
ContractorRiskMetaCounterMeasureCategoryDefaultSelect

// Deletion-optimized constants
ContractorRiskMetaMajorCategoryForDeleteDefaultSelect
ContractorRiskMetaSubCategoryForDeleteDefaultSelect
ContractorRiskMetaRiskFactorCategoryForDeleteDefaultSelect
ContractorRiskMetaCounterMeasureCategoryForDeleteDefaultSelect
```

**Key Differences from Meta Categories**:
- `contractorUUID`: Links risk categories to specific contractors
- Deletion-optimized selects: Minimal field selection for bulk operations
- Support for contractor-specific risk customizations

#### File: `contractor-risk-categories.relation-select.ts`
**Business Purpose**: Hierarchical deletion and relationship management for contractor-specific risks.

**Defined Constants**:
```typescript
// Hierarchical deletion support
ContractorRiskMetaRiskFactorCategoryForDeleteRelationSelect
ContractorRiskMetaSubCategoryForDeleteRelationSelect
ContractorRiskMetaMajorCategoryForDeleteRelationSelect
```

**Deletion Pattern**:
- Supports cascading operations while maintaining referential integrity
- Optimized field selection for deletion operations
- Preserves relationship structure during bulk deletions

### 3. TongPlace Risk Categories (Site-Specific)

#### File: `tong-place-risk-categories.default-select.ts`
**Business Purpose**: Construction site-specific risk assessments and customizations.

**Defined Constants**:
```typescript
// Standard selection constants
TongPlaceRiskMetaMajorCategoryDefaultSelect
TongPlaceRiskMetaSubCategoryDefaultSelect
TongPlaceRiskMetaRiskFactorCategoryDefaultSelect
TongPlaceRiskMetaCounterMeasureCategoryDefaultSelect

// Deletion-optimized constants
TongPlaceRiskMetaMajorCategoryForDeleteDefaultSelect
TongPlaceRiskMetaSubCategoryForDeleteDefaultSelect
TongPlaceRiskMetaRiskFactorCategoryForDeleteDefaultSelect
TongPlaceRiskMetaCounterMeasureCategoryForDeleteDefaultSelect
```

**Key Features**:
- `tongPlaceUUID`: Links risk categories to specific construction sites
- Site-specific risk assessments and customizations
- Support for location-based risk factors

#### File: `tong-place-risk-categories.relation-select.ts`
**Business Purpose**: Site-specific hierarchical risk management with relationship support.

**Defined Constants**:
```typescript
// Hierarchical relationship selection
TongPlaceRiskMetaRiskFactorCategoryForDeleteRelationSelect
TongPlaceRiskMetaSubCategoryForDeleteRelationSelect
TongPlaceRiskMetaMajorCategoryForDeleteRelationSelect
```

**Notable Implementation Issue**:
- Line 22: Incorrect reference to `ContractorRiskMetaRiskFactorCategoryForDeleteRelationSelect`
- Should reference `TongPlaceRiskMetaRiskFactorCategoryForDeleteRelationSelect`
- This appears to be a copy-paste error requiring correction

## Technical Specifications

### TypeORM Integration
All constants use TypeORM's `FindOptionsSelect<T>` type for type-safe field selection:

```typescript
import { FindOptionsSelect } from 'typeorm';

const ExampleSelect: FindOptionsSelect<EntityType> = {
  fieldName: true,  // Include field in selection
  // Omitted fields are excluded from query results
};
```

### Field Selection Patterns

#### Standard Selection Pattern
```typescript
{
  id: true,           // Database primary key
  uuid: true,         // API identifier
  text: true,         // Category description
  default: true,      // System default flag
  createdAt: true,    // Creation timestamp
  updatedAt: true,    // Modification timestamp
  deletedAt: true,    // Soft deletion timestamp
}
```

#### Organization-Specific Extensions
- **Contractor**: `contractorUUID: true`
- **TongPlace**: `tongPlaceUUID: true`
- **Relationships**: `parentCategoryUUID: true`

#### Deletion-Optimized Pattern
```typescript
{
  id: true,           // Required for operations
  uuid: true,         // API identifier
  organizationUUID: true,  // Ownership context
  default: true,      // System category protection
  deletedAt: true,    // Deletion state
}
```

### Relationship Selection Strategy

#### Hierarchical Loading
```typescript
// Parent includes children recursively
MajorCategory: {
  ...DefaultSelect,
  subCategories: {
    ...SubCategorySelect,
    riskFactors: {
      ...RiskFactorSelect,
      counterMeasures: CounterMeasureSelect
    }
  }
}
```

#### Performance Optimization
- **Selective Loading**: Only required fields are fetched
- **Relationship Pruning**: Child relationships only loaded when needed
- **Deletion Optimization**: Minimal fields for bulk operations

## Business Logic Implementation

### Risk Category Inheritance
1. **System Templates** (Meta): Base risk categories for all organizations
2. **Contractor Customization**: Organization-specific risk extensions
3. **Site Adaptation**: Location-specific risk assessments

### Data Access Patterns
- **Browse Operations**: Use default selects for list views
- **Detail Operations**: Use relation selects for comprehensive data
- **Bulk Operations**: Use deletion-optimized selects
- **API Responses**: Consistent field selection across endpoints

### Soft Deletion Support
All selection constants include `deletedAt` field to support:
- Audit trail maintenance
- Data recovery capabilities
- Regulatory compliance requirements
- Historical risk assessment tracking

## Integration Points

### Internal Dependencies
- **Entity Classes**: References to risk category entity definitions
- **TypeORM**: Core dependency for query selection types
- **Service Layer**: Used by repository and service classes
- **API Layer**: Ensures consistent response structure

### Cross-Module Integration
- **Documents Module**: Risk assessments linked to document workflows
- **Safety Education**: Risk categories inform safety training content
- **Contractors Module**: Organization-specific risk customizations
- **TongPlaces Module**: Site-specific risk assessments

## Performance Considerations

### Query Optimization
- **Field Limitation**: Reduces network and memory overhead
- **Index Alignment**: Selected fields align with database indexes
- **Relationship Loading**: Prevents N+1 query problems
- **Pagination Support**: Compatible with offset/limit queries

### Memory Management
- **Selective Loading**: Only required data in memory
- **Relationship Control**: Prevents excessive object graphs
- **Deletion Efficiency**: Minimal data for bulk operations

## Security and Access Control

### Data Exposure Control
- **Field Filtering**: Sensitive fields excluded from selection
- **Organization Isolation**: UUID-based data segregation
- **Audit Trail**: Comprehensive tracking of data access
- **Soft Deletion**: Secure data retention

### Access Patterns
- **Role-Based**: Selection constants support permission-based filtering
- **Organization-Scoped**: Automatic isolation by contractor/tongPlace
- **Hierarchical**: Parent-child relationships maintain data integrity

## Reconstruction Guidelines

### Constant Definition Standards
1. **Naming Convention**: `{Entity}{Purpose}Select` pattern
2. **Type Safety**: Always use `FindOptionsSelect<EntityType>`
3. **Field Consistency**: Include standard audit fields (id, uuid, timestamps)
4. **Organization Fields**: Include relevant UUID fields for data isolation

### Relationship Management
1. **Hierarchical Structure**: Maintain parent-child relationships in selects
2. **Circular References**: Avoid infinite recursion in nested selections
3. **Performance Balance**: Include necessary relationships without over-fetching
4. **Deletion Safety**: Ensure parent-child integrity in deletion selects

### Error Correction Requirements
1. **TongPlace Relations**: Fix incorrect contractor reference in line 22 of `tong-place-risk-categories.relation-select.ts`
2. **Type Validation**: Ensure all entity references are correct
3. **Import Verification**: Validate all entity imports are accurate

### Testing Strategy
1. **Selection Validation**: Verify all fields exist on target entities
2. **Relationship Testing**: Confirm nested relationships load correctly
3. **Performance Testing**: Measure query execution times with different selects
4. **Integration Testing**: Validate API responses use correct field selections

## Domain-Specific Notes

### Construction Safety Compliance
- **Risk Hierarchy**: Supports OSHA and local safety requirement categorization
- **Site-Specific Risks**: Enables location-based risk assessment customization
- **Contractor Specialization**: Allows organization-specific risk expertise
- **Audit Requirements**: Complete tracking for safety compliance reporting

### Risk Management Best Practices
- **Standardization**: System-wide risk templates ensure consistency
- **Customization**: Organization and site-specific adaptations
- **Traceability**: Complete audit trail for regulatory compliance
- **Performance**: Optimized queries for real-time risk assessment workflows

This constants collection provides the foundation for efficient, consistent, and secure risk category data access across the construction site safety management platform.