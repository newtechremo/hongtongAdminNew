# Safety Education Migrations Module Documentation

## Overview

The `safety-educations/migrations` module handles the automated initialization and management of safety education metadata within the 현장통 (HongTong) platform. This module processes Excel-based template data and migrates it into the MySQL database, providing standardized safety education content for Korean construction industry compliance.

## Technical Architecture

### Module Structure
```
src/handler/safety-educations/migrations/
├── 1714699754678-safety-education-meta-data.migration.ts    # Main migration class
└── utils.ts                                                 # Reusable migration utilities
```

### Dependencies
- **External Libraries**:
  - `typeorm`: Database migration framework
  - `exceljs`: Excel file parsing and processing
  - `path`: File path resolution
- **Internal Dependencies**:
  - `SafetyEducationMetaData` entity from `../entities/`
  - `PREPARE_SAFETY_EDUCATION_SPECIAL_XLSX_V1_FILE_NAME` constant
- **File Dependencies**:
  - Excel template file: `../templates/PREPARE_SAFETY_EDUCATION_SPECIAL_XLSX_V1_FILE_NAME`

## Core Implementation Details

### 1. Migration Class (`1714699754678-safety-education-meta-data.migration.ts`)

#### Class Structure
```typescript
export class SafetyEducationMetaDataMigration1714699754678 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void>
  public async down(queryRunner: QueryRunner): Promise<void>
  private async checkHasTable(queryRunner: QueryRunner)
}
```

#### Migration Up Process
```typescript
public async up(queryRunner: QueryRunner): Promise<void> {
  await migrationSafeEducationMetaDataTemplate(queryRunner);
}
```

**Business Logic**: Executes template data migration during database setup or updates.

#### Migration Down Process
```typescript
public async down(queryRunner: QueryRunner): Promise<void> {
  await this.checkHasTable(queryRunner);
  const result = await queryRunner.manager.softDelete(
    SafetyEducationMetaData,
    { deletedAt: IsNull() }
  );
}
```

**Business Logic**: 
- Validates table existence before rollback
- Performs soft delete of safety education metadata
- Maintains data integrity during rollback operations

#### Table Validation
```typescript
private async checkHasTable(queryRunner: QueryRunner) {
  const isExistSafetyMetaDataTable = await queryRunner.hasTable(SafetyMetaDataTableName);
  if (!isExistSafetyMetaDataTable) {
    throw new Error(`Migration requires ${SafetyMetaDataTableName} table`);
  }
}
```

### 2. Migration Utility Function (`utils.ts`)

#### Core Processing Function
```typescript
export async function migrationSafeEducationMetaDataTemplate(
  queryRunner: QueryRunner
): Promise<SafetyEducationMetaData[]>
```

#### Excel File Processing
```typescript
const workbook: ExcelJS.Workbook = new ExcelJS.Workbook();
const path = Path.resolve(__dirname, '../templates/', PREPARE_SAFETY_EDUCATION_SPECIAL_XLSX_V1_FILE_NAME);
await (workbook.xlsx as ExcelJS.Xlsx).readFile(path);
```

**Key Configuration**:
- **Worksheet Selection**: `workbook.worksheets[2]` (migration) vs `workbook.worksheets[0]` (utils)
- **Template Location**: `../templates/` relative to migration files
- **File Format**: Excel (.xlsx) with structured safety education content

#### Data Extraction Logic

##### Column Mapping
```typescript
const HEADER_ROW_NUMBER = 1;      // Skip header row
const KEY_COLUMN_NUMBER = 1;      // Primary key/index column  
const TITLE_COLUMN_NUMBER = 2;    // Title/description column
const CONTENT_COLUMN_NUMBER = 3;  // Detailed content column
```

##### Row Processing Algorithm
```typescript
sheet.eachRow(function (row: ExcelJS.Row, rowNumber) {
  if (HEADER_ROW_NUMBER >= rowNumber) return;  // Skip header
  
  const key = row.getCell(KEY_COLUMN_NUMBER).value;
  if (key) {
    // Process numbered items (e.g., "1.", "2.", etc.)
    const matchArray = key.toString().match(/^\d+\./);
    if (matchArray) {
      previousNumberIndex = parseInt(extractedNumber);
    } else {
      previousNumberIndex = 'special' as unknown as number;  // Special education marker
    }
    
    previousKey = key.toString().replace(/^\d+\./, '');  // Remove numbering
    dataObject[previousNumberIndex] = { key: previousKey, rowData: '' };
  }
  
  // Accumulate cell content
  row.eachCell((cell: ExcelJS.Cell, colNumber) => {
    if (colNumber === CONTENT_COLUMN_NUMBER) {
      dataObject[previousNumberIndex].rowData += cellValue + '\n';
    } else if (colNumber !== KEY_COLUMN_NUMBER) {
      dataObject[previousNumberIndex].rowData += cellValue + '\n';
    }
  });
});
```

**Business Logic**:
- **Numbered Items**: Regular safety education content with sorting order
- **Special Items**: Special education content without sorting index
- **Content Aggregation**: Combines multiple cells into cohesive content blocks
- **Line Break Preservation**: Maintains formatting for readability

#### Entity Creation and Persistence
```typescript
const result = await queryRunner.manager.save(
  SafetyEducationMetaData,
  Object.entries(dataObject).map(([key, value]: any) => {
    const safetyMetaDataEntity = new SafetyEducationMetaData();
    safetyMetaDataEntity.isSpecial = key === 'special';
    safetyMetaDataEntity.title = value.key;
    safetyMetaDataEntity.content = value.rowData;
    if (key !== 'special') {
      safetyMetaDataEntity.sortingIndex = parseInt(key);
    }
    return safetyMetaDataEntity;
  })
);
```

**Database Mapping**:
- **isSpecial**: Boolean flag for special vs. regular education content
- **title**: Extracted from Excel key column (without numbering)
- **content**: Aggregated cell content with line breaks
- **sortingIndex**: Numeric ordering for regular education items

## Business Logic and Rules

### Template Data Structure
1. **Excel Layout Requirements**:
   - Header row at position 1 (skipped during processing)
   - Key/index column at position 1
   - Title/description column at position 2  
   - Content/details column at position 3
   - Additional content columns processed sequentially

2. **Content Categorization**:
   - **Regular Education**: Numbered items (1., 2., 3., etc.) with sorting index
   - **Special Education**: Non-numbered items marked as special content
   - **Content Aggregation**: Multi-cell content combined with line breaks

3. **Data Validation**:
   - Key column presence determines row processing
   - Numeric prefixes determine sorting order
   - Empty cells handled gracefully with line breaks

### Migration Safety
1. **Rollback Protection**: Table existence validation before down migration
2. **Soft Delete Strategy**: Preserves data integrity during rollback
3. **Transaction Safety**: Uses QueryRunner for atomic operations
4. **Error Handling**: Descriptive error messages for debugging

### Template File Management
1. **Version Control**: File name includes version identifier
2. **Path Resolution**: Relative path from migration directory
3. **Format Consistency**: Excel format with predictable structure
4. **Worksheet Selection**: Specific worksheet targeting for data extraction

## Integration Points

### 1. Entity Integration
- **Target Entity**: `SafetyEducationMetaData` from `../entities/`
- **Field Mapping**: Direct mapping to entity properties
- **Relationship**: Foundation data for safety education system

### 2. Constants Integration
- **File Reference**: `PREPARE_SAFETY_EDUCATION_SPECIAL_XLSX_V1_FILE_NAME`
- **Location**: `src/constants/PreparedTemplateFileConstants`
- **Purpose**: Centralized template file name management

### 3. Template File Integration
- **Location**: `../templates/` directory
- **Format**: Excel (.xlsx) with structured content
- **Maintenance**: Updated through template file replacement

### 4. Database Integration
- **Transaction Management**: Uses TypeORM QueryRunner
- **Soft Delete Support**: Compatible with paranoid entity pattern
- **Index Management**: Supports sorting index for ordered content

## Technical Specifications

### Excel Processing Configuration
```typescript
// Constants defining Excel structure
const HEADER_ROW_NUMBER = 1;      // Row to skip
const KEY_COLUMN_NUMBER = 1;      // Primary identifier column
const TITLE_COLUMN_NUMBER = 2;    // Title extraction column  
const CONTENT_COLUMN_NUMBER = 3;  // Content extraction column
```

### Regular Expression Pattern
```typescript
const regexp = /^\d+\./;  // Matches numbered items like "1.", "2.", etc.
```

### Data Object Structure
```typescript
interface DataObject {
  [key: string]: {
    key: string;      // Processed title without numbering
    rowData: string;  // Aggregated content with line breaks
  }
}
```

### Error Handling Strategy
```typescript
// Migration validation
if (!isExistSafetyMetaDataTable) {
  throw new Error(`${MigrationClassName} requires ${TableName} table`);
}

// File processing errors handled by ExcelJS
// TypeORM transaction errors handled by QueryRunner
```

## Reconstruction Guidelines

### Updating Template Data
1. **Modify Excel Template**: Update content in template file
2. **Version Template**: Consider new version identifier if structure changes
3. **Test Migration**: Verify migration processes new content correctly
4. **Update Constants**: Modify file name constant if template file changes
5. **Database Refresh**: Run migration to update existing installations

### Adding New Migration
1. **Generate Migration**: Use TypeORM CLI to create new migration
2. **Implement Processing**: Follow existing pattern for Excel processing
3. **Update Utilities**: Extend utils.ts if new processing logic needed
4. **Test Rollback**: Ensure down migration works correctly
5. **Document Changes**: Update this documentation

### Modifying Excel Structure
1. **Update Column Constants**: Modify column number constants
2. **Adjust Processing Logic**: Update row/cell processing algorithm
3. **Maintain Compatibility**: Consider backward compatibility needs
4. **Update Documentation**: Reflect structural changes in docs
5. **Version Control**: Increment template version identifier

### Performance Optimization
```typescript
// Batch processing for large templates
const batchSize = 100;
const entities = [];
for (const [key, value] of Object.entries(dataObject)) {
  entities.push(createEntity(key, value));
  if (entities.length >= batchSize) {
    await queryRunner.manager.save(SafetyEducationMetaData, entities);
    entities.length = 0;
  }
}
```

### Error Recovery Strategy
1. **Transaction Rollback**: Use QueryRunner transaction capabilities
2. **Validation Checkpoints**: Validate data at key processing stages  
3. **Logging Integration**: Add logging for migration progress tracking
4. **Retry Logic**: Implement retry mechanism for transient failures
5. **Data Integrity**: Verify final data consistency after migration

## Security Considerations

### File Access Security
- Template files stored within application directory structure
- Path resolution prevents directory traversal attacks
- File access limited to designated template directory

### Data Validation
- Excel content should be validated before database insertion
- Entity validation ensures data integrity constraints
- Transaction boundaries prevent partial data corruption

### Migration Security
- Migration restricted to authorized database users
- Query execution through controlled QueryRunner interface
- Soft delete prevents accidental data loss

## Performance Considerations

### Memory Management
- Large Excel files may require streaming processing
- Entity creation batching for memory efficiency
- QueryRunner manages database connection pooling

### Processing Optimization
- Single-pass Excel file processing
- Efficient regular expression matching
- Bulk entity save operations for database efficiency

### Monitoring Points
- Migration execution time tracking
- Memory usage during Excel processing
- Database transaction duration monitoring

---

**File Location**: `./src/handler/safety-educations/migrations/`  
**Module Type**: Data Migration (P1 Priority)  
**Dependencies**: TypeORM, ExcelJS, SafetyEducationMetaData Entity  
**Integration**: Template Files, Database Schema, Constants  
**Maintenance**: Critical for safety education content management