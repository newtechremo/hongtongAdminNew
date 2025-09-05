# Admin Templates Module Documentation

## 📋 Component Overview

**Location**: `./src/handler/admins/templates/`  
**Type**: Template File Storage  
**Priority**: P1 (Core Business Functionality)  
**Purpose**: Excel templates for construction risk category management

## 🏗️ Technical Architecture

### File Structure
```
src/handler/admins/templates/
└── admin-construction-type-test.xlsx    # Construction risk categories template
```

### File Details
- **Filename**: `admin-construction-type-test.xlsx`
- **Type**: Microsoft Excel 2007+ format
- **Size**: ~1.4MB (1,422,465 bytes)
- **Purpose**: Template for bulk importing construction risk categories
- **Usage**: Test and production template for risk category insertion

## 🔗 Dependencies

### Internal Dependencies
- **Parent Module**: `src/handler/admins/` - Admin management module
- **Used by**: `AdminsService.insertConstructionTypesFromExcel()` method
- **Related**: `RiskCategoriesService` for data processing

### External Dependencies
- **ExcelJS**: v4.4.0 - Excel file parsing and manipulation
- **TypeORM**: Transaction-based data insertion
- **AWS S3**: File storage destination after processing

## 🔧 Core Implementation

### Excel Processing Integration
The template is used in the following business flow:

```typescript
// File reference in AdminsService
async insertConstructionTypesFromExcel(
  paramsDto: InsertConstructionTypesFromExcelDto,
  riskCategoriesService: RiskCategoriesService,
  queryRunner: QueryRunner,
)
```

### Template Structure
Based on the parsing logic, the Excel template contains:

1. **Header Row** (Row 1): Column definitions
2. **Data Rows** (Row 2+): Risk category data with columns:
   - Column A: Major Category (주요 위험 카테고리)
   - Column B: Sub Category (세부 위험 카테고리) 
   - Column C: Risk Factor Category (위험 요인 카테고리)
   - Column D: Counter Measure (대응책/대책)

### Data Processing Pattern
```typescript
// Unicode normalization for Korean text
const majorCategoryValue = isString(row.values[1])
  ? row.values[1].normalize('NFC')
  : map(row.values[1], 'text').join('').normalize('NFC');
```

## 📊 Business Logic

### Risk Category Hierarchy
The template defines a 4-level hierarchy:
1. **Major Category** → **Sub Category** → **Risk Factor** → **Counter Measure**
2. Creates nested `RiskMajorCategoryRecordType` object structure
3. Supports both Contractor and TongPlace risk categories

### Import Process
1. **Upload**: Excel file uploaded via multipart/form-data
2. **Validation**: Sheet name validation and file format check
3. **Parsing**: ExcelJS reads and processes data row by row
4. **Transformation**: Unicode normalization for Korean text
5. **Database**: Bulk insert via TypeORM transaction
6. **Storage**: Original file stored to AWS S3

### API Endpoint
```
POST /admins/construction-types/add/:type/not-default/:uuid
```
- **:type**: `contractors` | `tong-places`
- **:uuid**: Target entity UUID
- **Body**: `{ sheetName: string }`
- **File**: Excel template upload

## 🔄 Integration Points

### Controller Integration
```typescript
@Post('construction-types/add/:type/not-default/:uuid')
@UseInterceptors(FileFieldsInterceptor([{ name: 'excelFile', maxCount: 1 }]))
async insertConstructionTypesFromExcel(@UploadedFiles() files)
```

### Service Integration
- **AdminsService**: Template processing and validation
- **RiskCategoriesService**: Database insertion logic
- **AwsModule**: S3 file storage after processing

### Data Flow
```
Excel Template → AdminsService → RiskCategoriesService → MySQL Database
                                                      ↓
                           AWS S3 ← Original File Storage
```

## 🛡️ Technical Specifications

### File Validation
- **Format Check**: Microsoft Excel 2007+ required
- **Sheet Validation**: Named sheet existence validation
- **Size Limits**: Handled by NestJS file upload limits
- **Encoding**: UTF-8 with Unicode NFC normalization

### Error Handling
- Invalid file format: `BadRequestException`
- Missing sheet: `BAD_REQUEST_RESPONSE_MESSAGE`
- Processing errors: Transaction rollback

### Performance Considerations
- **Transaction**: All operations wrapped in TypeORM transaction
- **Memory**: Large Excel files loaded into memory buffer
- **Processing**: Three-pass processing for nested structure creation

## 🧪 Testing

### Test File Usage
The template is used in unit tests:

```typescript
// In admins.service.spec.ts
const testExcelPath = join(__dirname, './templates/admin-construction-type-test.xlsx');
const file = await readFile(testExcelPath);
mockExcelFile = {
  buffer: file,
  destination: 's3://example.com/admin-construction-type-test.xlsx',
  originalname: 'admin-construction-type-test.xlsx',
  // ...
};
```

### Test Coverage
- File reading and buffer processing
- Sheet validation and parsing
- Unicode text normalization
- Risk category hierarchy creation

## 🔧 Reconstruction Guidelines

### Template Recreation
To recreate this template:

1. **Create Excel File**: Use Microsoft Excel 2007+ format
2. **Add Headers**: Row 1 with column headers for risk categories
3. **Data Structure**: 4-column format (Major, Sub, Risk Factor, Counter Measure)
4. **Korean Text**: Ensure proper Unicode encoding
5. **Test Data**: Include comprehensive risk category examples
6. **Validation**: Test with various sheet names and data combinations

### Required Content
- **Construction Types**: Various building/construction categories
- **Risk Hierarchies**: Complete major → sub → factor → measure chains
- **Korean Text**: Proper Unicode normalization support
- **Test Coverage**: Edge cases for parsing logic

### File Specifications
- **Format**: .xlsx (Excel 2007+)
- **Size**: Reasonable size for memory processing
- **Encoding**: UTF-8 with Unicode normalization
- **Structure**: Consistent 4-column data layout

## 📚 Related Documentation

### See Also
- `../admins.service.ts` - Template processing logic
- `../dto/upsert-construction-types.dto.ts` - DTO definitions
- `../../risk-categories/` - Risk category management
- `../../../types/dto/document/construction-type.ts` - Type definitions

### Domain Context
- **TongPlace**: 현장 (Construction Site)
- **Contractor**: 시공사/근로자 (Construction Company/Worker)
- **Risk Categories**: 위험 카테고리 (Risk Classification System)
- **Construction Types**: 건설 유형 (Building/Construction Types)

---

*This template file is essential for bulk importing construction risk categories in the HongTong system. It provides a standardized format for defining safety risk hierarchies that can be applied to both contractors and construction sites.*