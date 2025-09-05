# Agreements Templates Component

## Component Overview

**Path**: `./src/handler/agreements/templates`  
**Type**: Template Processing Module  
**Priority**: P2 (Supporting functionality)  
**Domain**: Legal/Compliance Management  

This module handles the template processing for legal agreements and consent forms in the HongTong system. It provides functionality to parse Excel-based agreement templates and convert them into structured JSON format for use in the application.

## Purpose

The agreements/templates component serves as a template processing engine that:
- Parses Excel-based agreement templates into structured data
- Generates JSON configuration files for different agreement types
- Supports multi-language agreement templates (currently Korean)
- Validates agreement template structure and content
- Provides type-safe definitions for agreement sheet names and mapping

## Technical Architecture

### File Structure
```
templates/
├── agreement-parsing-from-xlsx.spec.ts  # Excel parsing test and JSON generation
├── agreement-template-v1.xlsx          # Excel template file (binary)
└── sheetName.ts                        # Sheet name constants and mappings
```

### Core Components

#### 1. Excel Template Parser (`agreement-parsing-from-xlsx.spec.ts`)
- **Purpose**: Test-driven Excel parser that converts XLSX templates to JSON
- **Dependencies**: 
  - `exceljs` - Excel file processing
  - `class-validator` - DTO validation
  - Agreement DTOs from parent module
- **Key Features**:
  - Parses 4 main agreement types from Excel sheets
  - Generates structured JSON output
  - Validates parsed data against DTOs
  - Writes output to root-level JSON file

#### 2. Sheet Name Definitions (`sheetName.ts`)
- **Purpose**: Type-safe constants for agreement sheet names
- **Features**:
  - Korean language support (`ko-KR`)
  - Bidirectional mapping (Korean ↔ English constants)
  - TypeScript type definitions
  - Immutable const assertions

#### 3. Excel Template File (`agreement-template-v1.xlsx`)
- **Purpose**: Source template containing agreement forms
- **Content**: 4 worksheets for different agreement types
- **Format**: Structured Excel with predefined columns

## Dependencies

### Internal Dependencies
- `../dto/agreement-template.dto` - Agreement template DTOs
- `../dto/agreement-sector.dto` - Agreement sector DTOs  
- `../agreement-template.provider` - Agreement item creation utilities
- `../../../constants/PreparedTemplateFileConstants` - File name constants

### External Dependencies
- `exceljs` - Excel file manipulation
- `class-validator` - DTO validation
- `fs` (Node.js) - File system operations
- `path` (Node.js) - Path manipulation

## Core Implementation Details

### Agreement Types Supported
1. **개인정보수집이용및제공동의서** (Personal Information Collection Agreement)
2. **교육이수및보호구수령서** (Training Completion and Safety Gear Receipt)
3. **안전관리서약서** (Safety Management Pledge)
4. **건강문진표** (Health Questionnaire)

### Data Processing Flow
```
Excel Template → Sheet Parser → JSON Structure → DTO Validation → File Output
```

### Key Processing Logic
1. **Excel Reading**: Uses ExcelJS to read worksheet data
2. **Data Extraction**: Processes each row excluding headers
3. **Structure Building**: Creates nested JSON with sectors and agreement items
4. **DTO Mapping**: Converts to `AgreementTemplate` and `AgreementSector` objects
5. **Validation**: Validates all created DTOs using class-validator
6. **Output Generation**: Writes JSON to `agreementTemplate-KR.json`

## Business Logic and Rules

### Template Structure Rules
- First row contains column headers
- Columns represent: 섹터, 타이틀, 내용, 동의항목 (1-4)
- Each sheet represents a different agreement type
- White space normalization for consistent parsing

### Validation Rules
- All agreement templates must pass DTO validation
- Each sector must have valid title and content
- Agreement items must conform to predefined structure
- Locale must be specified (currently `ko-KR`)

### Processing Rules
- Sheet processing order is fixed (0-3 indices)
- Column filtering removes null/undefined values
- Dynamic agreement item creation based on content
- Sector-based organization of agreement items

## Integration Points

### With Parent Module
- Uses DTOs defined in `../dto/` folder
- Integrates with agreement template provider
- Shares constants for file naming

### With System Architecture
- Generates JSON consumed by main application
- Supports i18n architecture with locale-specific content
- Provides template data for document generation

### With Testing Infrastructure
- Implements test-driven development approach
- Uses Jest testing framework
- Validates output against expected structure

## Technical Specifications

### File Formats
- **Input**: Excel (.xlsx) format
- **Output**: JSON format
- **Encoding**: UTF-8 with Korean language support

### Performance Considerations
- Synchronous Excel processing (suitable for template generation)
- Memory-efficient row-by-row processing
- Validation occurs after all data processing

### Error Handling
- Validation errors are captured and tested
- File I/O errors handled by Node.js promises
- Excel parsing errors bubble up to test framework

## Reconstruction Guidelines

### Setting Up the Component
1. Ensure Excel template file exists at specified path
2. Install required dependencies (`exceljs`, `class-validator`)
3. Verify parent module DTOs are available
4. Run the test to generate JSON output

### Adding New Agreement Types
1. Add new sheet to Excel template
2. Update sheet name constants in `sheetName.ts`
3. Add processing logic in the parser test
4. Update validation tests for new type

### Modifying Template Structure
1. Update Excel template columns
2. Modify parsing logic to handle new structure
3. Update DTO definitions if necessary
4. Regenerate JSON output

### Localization Support
1. Add new locale to `sheetName` object
2. Create corresponding Excel template
3. Update type definitions
4. Add validation for new locale

## Configuration and Constants

### Sheet Name Mapping
```typescript
const sheetName = {
  'ko-KR': {
    PERSONAL_INFORMATION: '개인정보수집이용및제공동의서',
    TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT: '교육이수및보호구수령서',
    SAFETY_MANAGEMENT_PLEDGE: '안전관리서약서',
    HEALTH_QUESTIONNAIRE: '건강문진표',
  },
}
```

### File Constants
- Template file: `agreement-template-v1.xlsx`
- Output file: `agreementTemplate-KR.json`
- Location: Root level of project

## Testing Strategy

### Test Coverage
- Excel parsing functionality
- JSON structure generation
- DTO validation
- File output creation

### Test Data
- Uses actual Excel template file
- Validates against production DTOs
- Ensures no validation errors

### Test Execution
- Run via Jest framework
- Generates actual output file
- Validates all agreement types

## Future Enhancements

### Potential Improvements
1. **Multi-language Support**: Add support for additional locales
2. **Dynamic Sheet Detection**: Auto-detect sheet names and structure
3. **Template Versioning**: Support multiple template versions
4. **Async Processing**: Convert to async processing for large templates
5. **Error Recovery**: Better error handling and recovery mechanisms

### Technical Debt
1. **Test as Implementation**: Parser logic is in test file
2. **Hard-coded Indices**: Sheet processing uses magic numbers
3. **Mixed Concerns**: Parsing and validation in same function

## Related Components

### Parent Module
- `../agreements.module.ts` - Main agreements module
- `../agreements.service.ts` - Agreement business logic
- `../agreements.controller.ts` - API endpoints

### Associated Types
- `AgreementTemplate` - Main template DTO
- `AgreementSector` - Sector-level DTO
- `CreateAgreementTemplateDto` - Creation DTO

### Generated Assets
- `agreementTemplate-KR.json` - Generated template data
- Used by main application for agreement rendering

---

*This component is essential for maintaining legal compliance templates in the HongTong system. It provides a structured approach to managing agreement templates while ensuring type safety and validation.*