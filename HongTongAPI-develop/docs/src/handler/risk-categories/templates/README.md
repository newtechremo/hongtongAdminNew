# Risk Categories Templates Documentation

## Component Overview

**Path**: `./src/handler/risk-categories/templates`  
**Type**: Excel Template Processing & Testing  
**Priority**: P1 (Core Business Functionality)  
**Purpose**: Excel template processing system for importing risk assessment hierarchies into the system

## Technical Architecture

### File Structure
```
templates/
├── risk-category-parsing-from-xlsx.spec.ts       # Excel parsing test suite
├── risk-category-template-v1.xlsx                # Production template (850KB)
└── risk-category-template-v1-for-test.xlsx       # Test template (62KB)
```

### Template System Overview

The templates folder contains the Excel-based import system for risk assessment categories, enabling bulk import of standardized safety risk hierarchies into the MongoDB schema system.

## Core Implementation Details

### 1. Excel Parsing Logic (`risk-category-parsing-from-xlsx.spec.ts`)

```typescript
describe('위험성 평가 대분류,소분류,위험요인,개선대책 template excel parsing spec', () => {
  it('should success parsing', async () => {
    // Excel structure parsing and validation
  });
});
```

**Key Features:**
- **ExcelJS Integration**: Uses `ExcelJS` library for robust Excel file processing
- **Template Validation**: Ensures data consistency across all hierarchy levels
- **Multi-Column Processing**: Handles 4-tier risk category structure
- **Rich Text Support**: Processes Excel rich text formatting

### 2. Excel Template Structure

The system expects a specific Excel format:

| Column | Header | Purpose | Example |
|--------|--------|---------|---------|
| 1 | 대분류 (Major Category) | Main risk category | 화재·폭발 |
| 2 | 소분류 (Sub Category) | Risk subcategory | 가연성가스 취급 |
| 3 | 위험요인 (Risk Factor) | Specific risk factors | 가스누출 |
| 4 | 개선대책 (Counter Measure) | Improvement measures | 누출감지기 설치 |

### 3. Parsing Implementation Details

#### File Resolution and Loading
```typescript
const workbook = new ExcelJS.Workbook();
const path = Path.resolve(
  __dirname,
  PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME,
);
await workbook.xlsx.readFile(path);
```

#### Header Processing
```typescript
const HEADER_ROW_NUMBER = 1;
const sheet = workbook.worksheets[0];
const row = sheet.getRow(HEADER_ROW_NUMBER);
const majorCategoryKey = row.values[1];      // 대분류
const subCategoryKey = row.values[2];        // 소분류  
const riskFactorCategoryKey = row.values[3]; // 위험요인
const counterMeasureKey = row.values[4];     // 개선대책
```

#### Data Extraction and Mapping
```typescript
const categoryMap = {
  [majorCategoryKey]: [],
  [subCategoryKey]: [],
  [riskFactorCategoryKey]: [],
  [counterMeasureKey]: []
};

sheet.eachRow(function (row, rowNumber) {
  if (HEADER_ROW_NUMBER > rowNumber) return;
  
  categoryMap[majorCategoryKey].push(row.values[1]);
  categoryMap[subCategoryKey].push(row.values[2]);
  categoryMap[riskFactorCategoryKey].push(row.values[3]);
  categoryMap[counterMeasureKey].push(row.values[4]);
});
```

#### Data Validation
```typescript
// Ensures all columns have matching row counts
expect(categoryMap[majorCategoryKey].length).toEqual(
  categoryMap[subCategoryKey].length,
);
expect(categoryMap[subCategoryKey].length).toEqual(
  categoryMap[riskFactorCategoryKey].length,
);
expect(categoryMap[riskFactorCategoryKey].length).toEqual(
  categoryMap[counterMeasureKey].length,
);
```

## Business Logic and Rules

### 1. Template Processing Workflow
1. **File Loading**: Load Excel template using ExcelJS
2. **Header Extraction**: Read column headers from row 1
3. **Data Mapping**: Create category maps for each hierarchy level
4. **Row Processing**: Iterate through all data rows
5. **Validation**: Ensure data consistency across columns
6. **Integration**: Convert to MongoDB schema format

### 2. Data Integrity Rules
- **Column Alignment**: All hierarchy levels must have matching row counts
- **Header Validation**: Column headers must match expected Korean terms
- **Rich Text Processing**: Handle Excel formatting in cell content
- **Empty Cell Handling**: Skip header row, process data rows only

### 3. Template Versioning
- **Production Template**: `risk-category-template-v1.xlsx` (850KB) - Complete industry standard categories
- **Test Template**: `risk-category-template-v1-for-test.xlsx` (62KB) - Subset for testing
- **Version Control**: Templates versioned with v1, v2, etc. naming convention

## Dependencies

### Internal Dependencies
- `../../../constants/PreparedTemplateFileConstants` - Template file name constants
- `lodash` - Utility functions for data manipulation
- Path resolution for template file location

### External Dependencies
- `exceljs` v4.4.0 - Excel file processing library
- `jest` - Testing framework for validation tests
- `lodash` v4.17.21 - Data manipulation utilities

## Integration Points

### 1. Schema System Integration
- Templates feed data into the MongoDB schema hierarchy
- Parsed data maps to `MajorRiskCategoryItemSchema` → `SubRiskCategoryItemSchema` → `RiskFactorCategoryItemSchema` → `RiskCounterMeasureCategoryItemSchema`
- Template structure matches the 4-tier hierarchy defined in schemas

### 2. Migration System
- Templates likely used in migration scripts for initial data seeding
- Provides standardized risk categories from industry standards
- Enables bulk import of government/industry standard risk assessment frameworks

### 3. Constants Integration
```typescript
// Template file names defined in constants
export const PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME = 'risk-category-template-v1.xlsx';
export const PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME = 'risk-category-template-v1-for-test.xlsx';
```

## Technical Specifications

### Excel File Processing
- **Library**: ExcelJS v4.4.0 for robust Excel file handling
- **Format Support**: .xlsx format (Office Open XML)
- **Rich Text**: Supports Excel rich text formatting
- **Memory Handling**: Efficient processing for large template files

### Data Structure Mapping
```typescript
interface TemplateData {
  majorCategory: string[];      // 대분류 데이터
  subCategory: string[];        // 소분류 데이터
  riskFactorCategory: string[]; // 위험요인 데이터
  counterMeasure: string[];     // 개선대책 데이터
}
```

### File Size Analysis
- **Production Template**: 850KB indicates comprehensive industry data
- **Test Template**: 62KB provides subset for development/testing
- **Size Ratio**: ~14:1 ratio suggests production template has extensive coverage

### Testing Strategy
- **Skipped Tests**: `describe.skip` indicates template parsing tests are conditionally run
- **Validation Focus**: Tests ensure data structure integrity
- **Row Count Validation**: Verifies all columns have consistent data

## Reconstruction Guidelines

### 1. Template Creation Process
```typescript
// Standard template processing pattern
const processRiskCategoryTemplate = async (templatePath: string) => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(templatePath);
  
  const sheet = workbook.worksheets[0];
  const headerRow = sheet.getRow(1);
  
  // Extract headers and validate structure
  // Process data rows and create category mappings
  // Validate data consistency
  // Return structured data for schema integration
};
```

### 2. Template Validation Requirements
- All columns must have matching row counts
- Headers must be in Korean and match expected terms
- Data rows must not have empty cells in critical columns
- Rich text content must be properly extracted

### 3. Integration with Schema System
```typescript
// Convert template data to schema format
const convertToSchemaFormat = (templateData: TemplateData) => {
  return templateData.majorCategory.map((major, index) => ({
    text: major,
    subRiskCategories: [{
      text: templateData.subCategory[index],
      riskFactorCategories: [{
        text: templateData.riskFactorCategory[index],
        counterMeasureCategory: {
          text: templateData.counterMeasure[index]
        }
      }]
    }]
  }));
};
```

### 4. File Management Best Practices
- Template files stored in module directory for direct access
- Version control through file naming (v1, v2, etc.)
- Separate test and production templates
- File size optimization for different use cases

### 5. Error Handling Considerations
- Excel file format validation
- Missing or corrupted template file handling
- Data consistency validation failures
- Rich text parsing errors
- File size and memory limitations

## Usage in Construction Safety

### Industry Context
The templates contain standardized risk assessment categories used in Korean construction industry:

1. **대분류 (Major Categories)**: Main risk types (Fire/Explosion, Falls, Electrical, etc.)
2. **소분류 (Sub Categories)**: Specific risk scenarios within major types
3. **위험요인 (Risk Factors)**: Detailed risk factors for each scenario
4. **개선대책 (Counter Measures)**: Standard improvement/mitigation measures

### Compliance and Standards
- Templates likely based on Korean construction safety regulations
- Provide standardized risk assessment framework
- Enable consistent safety documentation across projects
- Support regulatory compliance requirements

This template system provides a robust foundation for importing industry-standard risk assessment data into the HongTong construction safety management platform.