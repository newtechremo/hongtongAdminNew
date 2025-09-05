# Documents Templates Module

## Overview

The Documents Templates module (`src/handler/documents/templates/`) manages Excel-based template files and their parsing logic for work plan documents. This P1 priority module is essential for standardizing construction work plan documentation and ensuring compliance with safety regulations.

## Technical Architecture

### Template Management Strategy

The module follows a versioned template approach with automated parsing and validation:

```
Templates Structure:
├── work-plan-guide-2025-01-14.xlsx (Version 1)
├── work-plan-guide-2025-02-11.xlsx (Version 2) 
├── work-plan-guide-2025-01-14-parse.spec.ts (V1 Parser Tests)
└── work-plan-guide-2025-02-11-parse.spec.ts (V2 Parser Tests)
```

**Key Technical Features:**
- **Version Control**: Date-based template versioning (YYYY-MM-DD format)
- **Excel Integration**: ExcelJS-based parsing for .xlsx files
- **Automated Testing**: Jest test suites for template validation
- **JSON Export**: Parsed templates exported to JSON for runtime use
- **Parser Evolution**: Versioned parsing logic supporting template changes

## File Catalog

### 1. Template Files

#### work-plan-guide-2025-01-14.xlsx (Version 1)
- **Purpose**: First generation work plan template
- **File Type**: Excel Workbook (.xlsx)
- **Usage**: Referenced by `WORK_PLAN_GUIDE_TEMPLATE_XLSX_V1_FILE_NAME` constant
- **Status**: Legacy version for backward compatibility

#### work-plan-guide-2025-02-11.xlsx (Version 2)
- **Purpose**: Updated work plan template with enhanced safety checks
- **File Type**: Excel Workbook (.xlsx)  
- **Usage**: Referenced by `WORK_PLAN_GUIDE_TEMPLATE_XLSX_V2_FILE_NAME` constant
- **Status**: Current active template version

### 2. Parser Test Files

#### work-plan-guide-2025-01-14-parse.spec.ts
- **Purpose**: Version 1 template parsing validation
- **Testing Framework**: Jest with ExcelJS integration
- **Test Coverage**:
  - Template parsing validation
  - JSON data structure verification
  - Work category enum mapping validation
  - Workplace safety checklist structure validation

#### work-plan-guide-2025-02-11-parse.spec.ts  
- **Purpose**: Version 2 template parsing validation
- **Enhanced Features**:
  - Version-specific parsing with `parse('v2')` parameter
  - Backward compatibility testing
  - Updated safety checklist validation

## Business Logic Implementation

### Template Parsing Workflow

1. **Template Loading**:
   ```typescript
   const workBook = new ExcelJS.Workbook();
   const path = Path.resolve(__dirname, TEMPLATE_FILE_NAME);
   await workBook.xlsx.readFile(path);
   ```

2. **Parser Initialization**:
   ```typescript
   const parser = new WorkPlanGuideParser();
   parser.initWorkBook(workBook).parse('v2'); // Version-specific parsing
   ```

3. **Data Validation**:
   ```typescript
   getEnumValues(WORK_PLAN_WORKING_CATEGORY_ENUM).forEach((value) => {
     const parsingData = data[WORK_PLAN_WORKING_CATEGORY_ENUM_DEFAULT_SWAGGER[value]];
     expect(parsingData.workplaceSafetyCheckList).toBeInstanceOf(Array);
   });
   ```

4. **JSON Export**:
   ```typescript
   const data = await parser.toJSONFile(); // Exports parsed data to JSON
   ```

### Work Plan Categories Integration

The templates are structured around the `WORK_PLAN_WORKING_CATEGORY_ENUM`:

| Category | Purpose | Template Section |
|----------|---------|------------------|
| GENERAL | Standard construction work | Default safety checklists |
| VEHICLE_OPERATION | Vehicle/equipment operation | Enhanced vehicle safety checks |
| SPECIALIZED | Specialized construction tasks | Category-specific requirements |

### Template Data Structure

**Parsed Output Format:**
```typescript
{
  [WORK_PLAN_WORKING_CATEGORY]: {
    workplaceSafetyCheckList: Array<SafetyCheckItem>,
    // Additional category-specific data
  }
}
```

## Dependencies

### Internal Dependencies

- **Constants**: `PreparedTemplateFileConstants` for file name management
- **Enums**: `WORK_PLAN_WORKING_CATEGORY_ENUM` for category mapping  
- **Utils**: `WorkPlanGuideParser` from `../utils/work-plan-guide-utils`
- **Document Types**: Integration with document type enums

### External Dependencies

- **ExcelJS**: v4.4.0 for Excel file parsing
- **Jest**: v29.3.1 for testing framework
- **@nestjs/swagger**: For enum utilities
- **Path**: Node.js path utilities for file resolution

## Template Evolution Strategy

### Version Management

1. **Naming Convention**: `work-plan-guide-YYYY-MM-DD.xlsx`
2. **Constant References**: Update file name constants for each version
3. **Parser Versioning**: Support multiple parsing strategies via version parameter
4. **Test Isolation**: Separate test files for each template version

### Migration Process

**Adding New Template Version:**

1. **Create New Template File**:
   ```
   work-plan-guide-[DATE].xlsx
   ```

2. **Add File Constant**:
   ```typescript
   export const WORK_PLAN_GUIDE_TEMPLATE_XLSX_V3_FILE_NAME = 'work-plan-guide-2025-XX-XX.xlsx';
   ```

3. **Create Parser Test**:
   ```typescript
   describe('작업계획서 가이드 데이터 [DATE] 버전3 파싱 spec', () => {
     // Test implementation
   });
   ```

4. **Update Parser Logic**: Enhance `WorkPlanGuideParser` to support new version

### Backward Compatibility

- **Legacy Support**: Maintain parsers for older template versions
- **Graceful Degradation**: Handle missing fields in older templates
- **Test Coverage**: Ensure all versions pass validation tests

## Integration Points

### With Utils Module

The templates integrate closely with the `../utils/work-plan-guide-utils` module:

- **WorkPlanGuideParser**: Core parsing logic for Excel templates
- **JSON Export**: Automated conversion to runtime-usable JSON format
- **Validation Logic**: Ensures template data integrity

### With Document Schemas

Template data populates the document schemas:

- **WorkPlanForVehicleOperationsDocumentSchema**: Primary consumer of template data
- **WorkSafetyCheckListSchema**: Populated from template safety checklists
- **Work Category Integration**: Template categories map to document types

### With Constants Module

- **File Name Management**: Centralized constant definitions
- **Version Control**: Constants enable easy version switching
- **Environment Configuration**: Different environments can use different template versions

## Technical Specifications

### File Format Requirements

**Excel Template Structure:**
- **Format**: .xlsx (Excel 2007+ format)
- **Encoding**: UTF-8 for Korean text support
- **Sheet Organization**: Category-based worksheet structure
- **Data Validation**: Built-in Excel validation for data integrity

### Parsing Performance

**Optimization Strategies:**
- **Lazy Loading**: Templates loaded only when needed
- **Caching**: Parsed JSON cached for runtime performance
- **Memory Management**: ExcelJS workbooks properly disposed after parsing

### Test Coverage Requirements

**Comprehensive Testing:**
- **Structure Validation**: Verify all expected data fields present
- **Type Safety**: Ensure correct data types for all parsed fields
- **Enum Mapping**: Validate category enum mappings
- **JSON Export**: Test successful file export functionality

## Development Guidelines

### Adding New Template Versions

1. **Template Design**:
   - Follow existing worksheet structure
   - Maintain category-based organization
   - Include validation rules in Excel

2. **Parser Implementation**:
   - Extend `WorkPlanGuideParser` for new fields
   - Add version parameter support
   - Implement backward compatibility

3. **Test Implementation**:
   - Create comprehensive test suite
   - Test all work categories
   - Validate JSON export functionality

### Template Modification Best Practices

1. **Incremental Changes**: Avoid breaking changes to existing structure
2. **Documentation**: Document all template field changes
3. **Version Bumping**: Always create new version for structural changes
4. **Testing**: Validate all existing functionality before deployment

## Monitoring and Maintenance

### Template Validation

**Regular Checks:**
- **Parsing Success**: Monitor template parsing in production
- **Data Integrity**: Validate exported JSON structure
- **Performance**: Track parsing time for large templates

### Error Handling

**Common Issues:**
- **File Corruption**: Excel file validation before parsing
- **Structure Changes**: Graceful handling of missing fields
- **Encoding Issues**: Proper UTF-8 handling for Korean text

### Update Procedures

**Template Update Process:**
1. **Backup Current**: Preserve working template versions
2. **Validate New**: Comprehensive testing of new templates
3. **Gradual Rollout**: Phase deployment across environments
4. **Monitor**: Track parsing success rates post-deployment

## Reconstruction Guidelines

### Setting Up New Environment

1. **File Placement**: Ensure template files in correct directory
2. **Constant Configuration**: Update template file name constants
3. **Parser Testing**: Run all template parsing tests
4. **JSON Generation**: Execute parser to generate runtime JSON

### Troubleshooting

**Common Issues:**
- **File Path Resolution**: Verify `Path.resolve(__dirname, filename)` correctness
- **ExcelJS Version**: Ensure compatible ExcelJS version for .xlsx format
- **Test Isolation**: Use `describe.skip()` for non-active template versions

### Performance Optimization

1. **Template Size**: Keep templates focused on essential data
2. **Parsing Efficiency**: Optimize Excel reading for large worksheets
3. **Memory Usage**: Proper cleanup of ExcelJS resources
4. **Caching Strategy**: Cache parsed JSON for repeated access

---

*This templates module provides the foundation for standardized work plan documentation, ensuring consistent safety checklist generation and regulatory compliance across all construction site operations.*

## File Summary

| File | Type | Purpose | Status |
|------|------|---------|--------|
| work-plan-guide-2025-01-14.xlsx | Excel Template | V1 work plan template | Legacy |
| work-plan-guide-2025-02-11.xlsx | Excel Template | V2 work plan template | Active |
| work-plan-guide-2025-01-14-parse.spec.ts | Test Suite | V1 parser validation | Maintained |
| work-plan-guide-2025-02-11-parse.spec.ts | Test Suite | V2 parser validation | Active |

**Total**: 4 files providing versioned template management for construction work plan standardization.