# Documents Utils Module

## Overview

The Documents Utils module (`src/handler/documents/utils/`) provides essential utility functions for document processing within the construction site management system. This P1 priority module contains 6 utility files that support template parsing, query building, data formatting, and file handling operations critical to document workflow functionality.

## Technical Architecture

### Utility Classification

The utils are organized into functional categories:

```
Utils Structure:
├── Template Processing
│   └── work-plan-guide-utils.ts - Excel template parsing engine
├── Query Building  
│   ├── search-contractor-major-risk-builder.ts - Contractor risk queries
│   └── search-contractor-risk-factor-builder.ts - Risk factor queries
├── Data Transformation
│   ├── date-transform.ts - Timezone and date utilities
│   └── generate-job-title-string.ts - Job title formatting
└── File Processing
    └── input-file-prefix-string.ts - File naming and validation
```

**Key Technical Features:**
- **Builder Pattern**: Query builders for complex search operations
- **Template Parsing**: Excel-to-JSON conversion with versioning
- **Timezone Management**: Multi-timezone date transformation
- **File Validation**: Structured file naming with prefix validation
- **Type Safety**: Strong TypeScript typing throughout

## Core Dependencies

**Internal Dependencies:**
- `TypeORM` - Query building with type-safe operators
- `moment-timezone` - Advanced timezone handling  
- `ExcelJS` - Excel file parsing and manipulation
- `class-validator` - Input validation utilities

**External Dependencies:**
- Entity models for type checking and relationships
- Constants for validation limits and error messages
- Base classes for entity inheritance patterns

## Utility Catalog

### 1. Template Processing

#### WorkPlanGuideParser (work-plan-guide-utils.ts)
- **Purpose**: Comprehensive Excel template parsing engine for work plan guides
- **Key Features**:
  - **Version Support**: Handles v1 and v2 template formats
  - **Sheet Naming Convention**: Parses sheets with format `{number}!{property}|{child}`
  - **Data Extraction**: Converts Excel data to structured JSON
  - **File Export**: Automated JSON file generation for runtime use

**Core Functionality:**
```typescript
class WorkPlanGuideParser {
  initWorkBook(workBook: ExcelJS.Workbook): WorkPlanGuideParser
  parse(version = 'v1'): WorkPlanGuideParser  
  toJSON(): Object
  toJSONFile(): Promise<Object>
}
```

**Sheet Naming Protocol:**
- `{number}!{property}` - Basic property mapping
- `{number}!{property}|{child}` - Nested property with child data
- Examples: `1!workplaceSafetyCheckList|list`, `2!preliminaryResearch|text`

**Version Differences:**
- **V1**: Basic parsing with simple data structure
- **V2**: Enhanced with category indexing (`0_1`, `0_2` format) for grouped data

### 2. Query Builders

#### SearchContractorMajorRiskBuilder (search-contractor-major-risk-builder.ts)
- **Purpose**: TypeORM query builder for contractor-specific major risk searches
- **Pattern**: Fluent Builder Pattern for complex query construction

**API Methods:**
```typescript
class SearchContractorMajorRiskBuilder {
  setContractorCondition(contractorUUID: string): this
  setKeywordFilterCondition(keyword: string): this  
  build(): WhereExpression
}
```

**Companion Builders:**
- `SearchTongPlaceMajorRiskBuilder` - Site-specific major risk queries
- Both builders support keyword filtering with `LIKE` operations

#### SearchContractorRiskFactorBuilder (search-contractor-risk-factor-builder.ts)
- **Purpose**: Specialized query builder for risk factor searches
- **Multi-Entity Support**: Covers Contractor, PartnerCompany, and TongPlace contexts

**Builder Variants:**
```typescript
SearchContractorRiskFactorBuilder     // Contractor-specific
SearchPartnerCompanyRiskFactorBuilder // Partner company-specific  
SearchTongPlaceRiskFactorBuilder      // Site-specific
```

**Common Methods:**
- `setContractorCondition()` / `setTongPlaceCondition()` - Entity scoping
- `setSubCategoryCondition()` - Risk subcategory filtering
- `setKeywordFilterCondition()` - Text search with LIKE operations

### 3. Data Transformation

#### Date Transformation (date-transform.ts)
- **Purpose**: Timezone-aware date transformation for international construction sites
- **Core Challenge**: Managing multiple timezones in global construction operations

**Key Functions:**
```typescript
dateTransformToTongPlaceTimeZoneStartOf(toTongPlace, srcDate, from): Date
dateTransformToTongPlaceTimeZoneEndOf(toTongPlace, srcDate, from): Date
dateTransformToTimeZoneStartOf(to, srcDate, from): Date
getTransformToTimezoneEducationTimeNotKeepLocalTimeCallbackFunction(timeZone)
```

**Timezone Integration:**
- Uses `moment-timezone` for accurate timezone conversion
- Supports `TIME_ZONE` enum from tong-places module
- Handles day boundaries with `startOf()` and `endOf()` operations
- Special handling for safety education time transformation

#### Job Title Generation (generate-job-title-string.ts)
- **Purpose**: Standardized job title string formatting across different entity contexts
- **Pattern**: Function overloading for different entity types

**Function Variants:**
```typescript
generateAffiliatedCompanyWithPermissionProfile(permissionProfile): string
generateJobTitleStringWithPermissionProfile(permissionProfile): string  
generateJobTitleStringWithAttendanceInfo(attendanceInfo): string
generateJobTitleStringWithJobTitle(jobTitleEntity): string
```

**Format Logic:**
- Combines `position` and `occupation` with hyphen separator
- Handles missing data gracefully (returns "없음" for null values)
- Supports multiple entity types: PermissionProfile, AttendanceInfo, JobTitle

### 4. File Processing

#### Input File Prefix String (input-file-prefix-string.ts)
- **Purpose**: Structured file naming and validation for work plan document uploads
- **Business Context**: Manages multi-file uploads with categorization

**File Categories:**
```typescript
type WorkPlanForVehicleOperationDocumentInputFileFormFieldKey =
  | 'operator_certification_images'
  | 'operator_certificate_of_completion_images'  
  | 'flagger_certification_images'
  | 'flagger_certificate_of_completion_images'
  | 'preliminary_research_files'
  | 'machine_equipment_specification_files'
  | 'operating_path_and_method_files'
```

**Prefix Management:**
```typescript
const WorkPlanForVehicleOperationInputFilePrefixKey = {
  flagger: 'flagger',
  flagger_completion: 'flagger_completion',
  operator: 'operator', 
  operator_completion: 'operator_completion',
  // ...additional prefixes
}
```

**File Naming Convention:**
- Format: `{prefix}{index}_{originalFileName}`
- Example: `operator0_certification.pdf`, `flagger1_completion.jpg`
- Validation via RegExp patterns for each file type

**Core Functions:**
```typescript
getWorkPlanFilePrefixRegExp(fieldName): RegExp
getKeyAndReplacedOriginalFileName(file, prefixRegExp): {key, originalFileName, fileIndexInProperty}
checkInputFilePrefixString(files, fieldName): Map<number, string[]>
```

## Business Logic Implementation

### Template Processing Workflow

1. **Excel Loading**: WorkBook initialization with ExcelJS
2. **Sheet Parsing**: Regex-based sheet name parsing for data categorization
3. **Data Extraction**: Row-by-row processing with header mapping
4. **Structure Building**: Map-based data organization by category
5. **JSON Export**: Automated file generation for runtime consumption

### Query Building Patterns

1. **Fluent Interface**: Chainable methods for query construction
2. **Conditional Logic**: Smart handling of optional parameters
3. **Type Safety**: TypeORM integration ensures compile-time query validation
4. **Keyword Filtering**: Flexible text search with LIKE operations

### File Upload Processing

1. **Prefix Validation**: RegExp-based file name validation
2. **Index Extraction**: Numeric index parsing for file grouping
3. **Mapping Generation**: Index-based file organization
4. **Error Handling**: Comprehensive validation with descriptive errors

## Integration Points

### With Templates Module

- **WorkPlanGuideParser**: Core engine for template processing
- **Version Management**: Supports template evolution strategy
- **JSON Generation**: Provides runtime data for document schemas

### With Schemas Module

- **Risk Assessment**: Query builders support risk categorization
- **Work Plans**: File processing enables document attachments
- **Data Validation**: Utils provide validation for schema constraints

### With Entity Modules

- **TongPlace**: Timezone transformation for site-specific operations
- **Contractors/Partners**: Query builders for entity-specific searches
- **Job Titles**: Standardized formatting across entity contexts

## Technical Specifications

### Performance Considerations

**Template Parsing:**
- Stream-based Excel processing for large files
- Map-based data structure for O(1) lookups
- Lazy evaluation for memory efficiency

**Query Building:**
- TypeORM query optimization with proper indexing
- Conditional WHERE clause construction to minimize query complexity
- LIKE operations optimized with proper column indexing

**File Processing:**
- RegExp compilation optimization for repeated validation
- Map-based grouping for efficient file organization
- Memory-conscious processing for large file uploads

### Error Handling Strategy

**Template Parsing:**
```typescript
// Initialization guards
if (!this.checkIsInit()) throw new Error('Not initialized')
if (this._isInitMap) throw new Error('Already parsed')

// Sheet name validation  
if (!match) throw new Error(`Invalid Sheet Name ${sheet.name}`)
```

**File Processing:**
```typescript
// Prefix validation
if (!matchArray) throw new BadRequestException({
  message: `invalid file ${originalFileNameWithPrefix} originalName prefix`
})

// Index validation
if (!fileIndexInPropertyMatchArray) throw new BadRequestException({
  message: `invalid file fileIndexInPropertyMatchArray prefix`  
})
```

### Memory Management

**Excel Processing:**
- Proper WorkBook disposal after parsing
- Stream-based reading for large templates
- Incremental data processing to avoid memory spikes

**Query Building:**
- Reusable builder instances with reset capability
- Efficient WHERE clause composition
- TypeORM connection pooling integration

## Development Guidelines

### Adding New Query Builders

1. **Follow Builder Pattern**:
   ```typescript
   export class NewSearchBuilder {
     private where = {};
     
     setCondition(param: string): this {
       this.where['field'] = Equal(param);
       return this;
     }
     
     build() { return this.where; }
   }
   ```

2. **Include Keyword Filtering**: Standard LIKE operation implementation
3. **Type Safety**: Use TypeORM operators for compile-time validation
4. **Error Handling**: Validate input parameters appropriately

### Extending Template Parsing

1. **Version Support**: Add new version handling in `parse()` method
2. **Sheet Conventions**: Follow existing naming patterns
3. **Data Validation**: Include proper validation for new data types
4. **Backward Compatibility**: Maintain support for existing versions

### File Processing Extensions

1. **New File Types**: Add to form field key type union
2. **Prefix Management**: Define new prefixes in constant object
3. **RegExp Patterns**: Create validation patterns for new file types
4. **Index Handling**: Ensure proper numeric index extraction

## Monitoring and Maintenance

### Performance Metrics

**Template Parsing:**
- Parsing time for different template sizes
- Memory usage during Excel processing
- JSON export file size optimization

**Query Performance:**
- Query execution time monitoring
- Database query plan analysis
- Index usage optimization

### Error Tracking

**Common Issues:**
- Template format changes breaking parsing
- File upload validation failures
- Timezone conversion edge cases
- Query builder misuse patterns

### Update Procedures

**Template Changes:**
1. **Version Bump**: Create new version in parser
2. **Backward Testing**: Validate existing template compatibility
3. **Migration Path**: Provide upgrade instructions

**Query Optimization:**
1. **Index Analysis**: Monitor query performance
2. **Builder Enhancement**: Add new filtering capabilities
3. **Type Safety**: Maintain TypeORM integration

## Reconstruction Guidelines

### Setting Up Development Environment

1. **Dependencies**: Ensure ExcelJS, moment-timezone, TypeORM versions
2. **Constants**: Verify all referenced constants are available
3. **Entity Models**: Ensure proper entity imports and relationships
4. **Test Data**: Prepare sample Excel templates for testing

### Common Implementation Patterns

**Builder Pattern Usage:**
```typescript
const query = new SearchContractorMajorRiskBuilder()
  .setContractorCondition(contractorUUID)
  .setKeywordFilterCondition(keyword)
  .build();
```

**Template Processing:**
```typescript
const parser = new WorkPlanGuideParser();
const data = parser
  .initWorkBook(workBook)
  .parse('v2')
  .toJSON();
```

**File Validation:**
```typescript
const indexMap = checkInputFilePrefixString(
  files, 
  'operator_certification_images'
);
```

---

*This utils module provides the foundational utilities for document processing, enabling template-based document generation, efficient data querying, and structured file management across the construction site management system.*

## File Summary

| File | Lines | Purpose | Complexity |
|------|-------|---------|------------|
| work-plan-guide-utils.ts | 312 | Excel template parsing engine | High |
| search-contractor-major-risk-builder.ts | 72 | Major risk query builders | Medium |
| search-contractor-risk-factor-builder.ts | 122 | Risk factor query builders | Medium |
| input-file-prefix-string.ts | 155 | File naming and validation | Medium |
| generate-job-title-string.ts | 105 | Job title string formatting | Low |
| date-transform.ts | 50 | Timezone date transformation | Medium |

**Total**: 6 utility files providing comprehensive document processing support including template parsing, query building, data transformation, and file handling capabilities.