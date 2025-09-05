# Job Titles Templates Component

## Overview

The `job-titles/templates` component provides Excel-based job title and occupation data management for the HongTong construction site management platform. This component handles the parsing, validation, and transformation of predefined job title templates that support different construction workplace types.

**Component Type**: Data Template Processing (P2 Priority - Supporting Functionality)  
**Domain**: Job Title Management  
**Location**: `./src/handler/job-titles/templates/`  

## Architecture and Structure

### File Structure
```
templates/
├── job-title-parsing-from-xlsx.spec.ts    # Excel parsing test suite
└── job-title-template-v1.xlsx             # Excel template file
```

### Component Purpose
- Processes Excel templates containing predefined job titles and occupations
- Validates and transforms data for different construction workplace types
- Generates standardized JSON output for system initialization
- Supports multilingual (Korean) construction industry terminology

## Technical Implementation

### Excel Template Structure

#### Workbook Organization
The Excel template (`job-title-template-v1.xlsx`) contains multiple worksheets:

1. **Sheet 0**: Job Positions (직책)
   - Row index 2+: Position data
   - Column 3: Position names
   - Total: 27 predefined positions

2. **Sheet 1**: Job Occupations (직종) 
   - Row index 1+: Occupation data by workplace type
   - Column 3: Architecture occupations (37 items)
   - Column 6: Civil Engineering occupations (36 items) 
   - Column 9: Plant occupations (41 items)

### Data Processing Logic

#### Excel Parsing Test Suite
**Location**: `job-title-parsing-from-xlsx.spec.ts`

**Key Features**:
```typescript
// Workplace type column mapping
const occupationColumnIndex = {
  3: TONG_PLACE_TYPE.ARCHITECTURE,      // 건축
  6: TONG_PLACE_TYPE.CIVIL_ENGINEERING, // 토목
  9: TONG_PLACE_TYPE.PLANT,             // 플랜트
} as const;
```

**Data Structures**:
- `PreparedJobTitlesType`: Array of position strings
- `PreparedOccupationMapType`: Mapped occupations by workplace type
- `PreparedJobTitleAndOccupationMapType`: Combined result structure

### Rich Text Processing

#### Text Normalization
```typescript
const parsingTextFr0kRichTextProperty = (richText: Array<any>) =>
  map(richText, 'text').join('');
  
// Unicode normalization for Korean text
value.normalize('NFC')
```

**Purpose**: 
- Handles Excel rich text formatting
- Ensures consistent Korean character encoding
- Prevents Unicode compatibility issues

## Dependencies

### Internal Dependencies
- `../../tong-places/enum/tong-place-type.enum` - Workplace type definitions
- `../../../constants/PreparedTemplateFileConstants` - File path constants
- `../../../types/prepared-job-title-and-occupation-map-types` - Type definitions

### External Dependencies
- `exceljs`: Excel file reading and manipulation
- `lodash`: Utility functions for data processing
- `class-validator`: Data validation helpers
- `fs/path`: File system operations

## Business Logic and Rules

### Workplace Type Categorization

#### Architecture (건축)
- **Occupations**: 37 specialized roles
- **Focus**: Building construction, structural work
- **Examples**: 건축기능사, 철근공, 형틀목공

#### Civil Engineering (토목) 
- **Occupations**: 36 specialized roles
- **Focus**: Infrastructure, earthwork, utilities
- **Examples**: 토목기능사, 굴착기운전원, 덤프트럭운전원

#### Plant (플랜트)
- **Occupations**: 41 specialized roles  
- **Focus**: Industrial facilities, process equipment
- **Examples**: 배관기능사, 용접기능사, 계기기능사

### Data Validation Rules

#### Position Categories (category = 0)
- Cannot have occupation field
- Only position field is allowed
- Used for management/supervisory roles

#### Occupation Categories (category = 1, 2, 3)
- Cannot have position field
- Only occupation field is allowed
- Corresponds to workplace types

### Template Processing Workflow

1. **Excel Reading**: Load workbook with ExcelJS
2. **Sheet Iteration**: Process position and occupation sheets separately
3. **Data Extraction**: Parse cells with rich text support
4. **Normalization**: Apply Unicode NFC normalization
5. **Validation**: Verify expected data counts
6. **JSON Generation**: Output to standardized format

## Integration Points

### System Initialization
- Provides seed data for job title system
- Supports database migration scripts
- Enables consistent job title management across environments

### Job Title Creation
- Referenced by job title validation logic
- Supports dropdown/selection interfaces
- Ensures standardized terminology usage

### Workplace Configuration
- Integrates with TongPlace workplace type system
- Supports role-based access control
- Enables workplace-specific job assignments

## Technical Specifications

### Expected Data Volumes
```typescript
expect(occupationMap.ARCHITECTURE.length).toEqual(37);
expect(occupationMap.CIVIL_ENGINEERING.length).toEqual(36);
expect(occupationMap.PLANT.length).toEqual(41);
expect(jobPositions.length).toEqual(27);
```

### File Path Configuration
```typescript
PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_XLSX_FILE_NAME
PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_FILE_NAME
```

### Output Format
```typescript
const result: PreparedJobTitleAndOccupationMapType = {
  jobPositions: string[],
  occupationMap: {
    ARCHITECTURE: string[],
    CIVIL_ENGINEERING: string[],
    PLANT: string[],
    ETC: string[]
  }
};
```

## Data Processing Features

### Rich Text Support
- Handles Excel formatted text cells
- Extracts plain text from rich text objects
- Maintains text formatting integrity

### Error Handling
- Validates cell content types
- Skips invalid or empty cells
- Ensures data consistency

### Unicode Handling
- Proper Korean text normalization
- Prevents encoding-related issues
- Supports multilingual construction terminology

## Reconstruction Guidelines

### Updating Excel Templates
1. Maintain worksheet structure (2 sheets)
2. Keep column mappings consistent
3. Preserve header row positions
4. Update version number in filename

### Modifying Data Volumes
1. Update test expectations for new counts
2. Verify all workplace types are covered
3. Maintain data consistency across sheets
4. Update type definitions if structure changes

### Adding New Workplace Types
1. Add column mapping in `occupationColumnIndex`
2. Update `TONG_PLACE_TYPE` enum
3. Modify test expectations
4. Update output structure types

## Performance Considerations

### Excel Processing
- Asynchronous file reading for large templates
- Memory-efficient row-by-row processing
- Optimized for development-time execution

### Data Generation
- One-time processing during system setup
- JSON output for runtime performance
- Cached results for repeated access

## Security Considerations

### File Access
- Template files stored in version control
- Read-only access during processing
- No user-uploaded template support

### Data Validation
- Type checking for all extracted values
- Unicode normalization for security
- Consistent data structure validation

## Testing Strategy

### Test Coverage
- Excel parsing accuracy
- Data volume validation
- Unicode handling verification
- Output structure consistency

### Test Data
- Fixed template with known data counts
- Controlled test environment
- Predictable output validation

## Best Practices

### Template Management
1. **Version Control**: Track template versions for compatibility
2. **Documentation**: Document column meanings and data formats
3. **Validation**: Verify data integrity after template updates
4. **Backup**: Maintain template file backups

### Data Processing
1. **Normalization**: Apply consistent text normalization
2. **Validation**: Verify expected data volumes
3. **Error Handling**: Graceful handling of malformed data
4. **Output**: Generate machine-readable JSON output

### Integration
1. **Constants**: Use centralized file path constants
2. **Types**: Leverage TypeScript for type safety
3. **Testing**: Comprehensive test coverage for data processing
4. **Documentation**: Clear mapping of business rules to code

---

*This component enables standardized job title and occupation management by processing Excel templates containing construction industry-specific terminology and workplace type categorizations.*