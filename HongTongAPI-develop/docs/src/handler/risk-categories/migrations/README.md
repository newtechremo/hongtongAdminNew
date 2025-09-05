# Risk Categories Migrations Documentation

## Component Overview
**Path**: `./src/handler/risk-categories/migrations/`  
**Type**: Database Migration Scripts  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Safety & Risk Management  

## Purpose and Functionality

The Risk Categories Migrations module handles the initial database seeding and schema management for the construction safety risk management system. This migration is critical for establishing the foundational risk assessment templates that power the entire safety management workflow.

## Technical Architecture

### File Structure
```
migrations/
└── 1711008061021-risk-category.migration.ts (1 file)
```

### Migration Overview
**Migration Name**: `RiskCategoryMigration1711008061021`  
**Date**: March 21, 2024 (timestamp: 1711008061021)  
**Type**: Data seeding migration  
**Purpose**: Populate risk category templates from Excel file  

## Core Implementation

### 1. Migration Class Structure
```typescript
export class RiskCategoryMigration1711008061021 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void>
  public async down(queryRunner: QueryRunner): Promise<void>
  private async checkHasTable(queryRunner: QueryRunner)
}
```

### 2. Excel Data Processing Pipeline

#### Step 1: Excel File Loading
```typescript
const workbook = new ExcelJS.Workbook();
const path = Path.resolve(
  __dirname,
  '../templates/',
  PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME, // 'risk-category-template-v1.xlsx'
);
await workbook.xlsx.readFile(path);
const sheet = workbook.worksheets[0];
```

**Excel Template Structure:**
- **Column 1**: Major Category (대분류)
- **Column 2**: Sub Category (소분류)  
- **Column 3**: Risk Factor (위험요인)
- **Column 4**: Counter Measure (개선대책)
- **Header Row**: Row 1 (skipped in processing)

#### Step 2: Data Normalization
```typescript
const majorCategoryValue = isString(row.values[1])
  ? row.values[1].normalize('NFC')
  : map(row.values[1], 'text').join('').normalize('NFC');
```

**Normalization Features:**
- **Unicode normalization** using `normalize('NFC')`
- **Rich text handling** - Extracts text from Excel rich text objects
- **String type checking** - Handles both string and object values
- **Consistent encoding** - Ensures proper Korean text handling

#### Step 3: Hierarchical Data Structure
```typescript
// 3-pass processing to build category hierarchy
categoryMap[majorCategoryValue] = {};                           // Pass 1: Major categories
categoryMap[majorCategoryValue][subCategoryValue] = {};         // Pass 2: Sub categories  
categoryMap[majorCategoryValue][subCategoryValue][riskFactorCategoryValue] = counterMeasureValue; // Pass 3: Complete hierarchy
```

### 3. Database Population Sequence

#### Step 1: Major Categories
```typescript
const riskMetaMajorCategories = await queryRunner.manager.save(
  RiskMetaMajorCategory,
  Object.keys(categoryMap).map((majorCategoryText: string) =>
    queryRunner.manager.create(RiskMetaMajorCategory, {
      text: majorCategoryText,
      default: true,
    }),
  ),
);
```

#### Step 2: Sub Categories
```typescript
const riskMetaSubCategories = await queryRunner.manager.save(
  RiskMetaSubCategory,
  riskMetaMajorCategories
    .map((riskMetaMajorCategory) => {
      return Object.keys(categoryMap[riskMetaMajorCategory.text]).map(
        (subCategoryText: string) =>
          queryRunner.manager.create(RiskMetaSubCategory, {
            text: subCategoryText,
            default: true,
            majorCategoryUUID: riskMetaMajorCategory.uuid,
          }),
      );
    })
    .flat(),
);
```

#### Step 3: Risk Factor Categories
```typescript
riskMetaSubCategories.forEach((sub) => {
  riskMetaMajorCategories.forEach((major) => {
    if (sub.majorCategoryUUID === major.uuid) {
      Object.keys(categoryMap[major.text][sub.text]).forEach((factorText) => {
        factorCreateList.push(
          queryRunner.manager.create(RiskMetaRiskFactorCategory, {
            text: factorText,
            default: true,
            subCategoryUUID: sub.uuid,
          }),
        );
      });
    }
  });
});
```

#### Step 4: Counter Measure Categories
```typescript
riskMetaRiskFactorCategories.forEach((factor) => {
  riskMetaSubCategories.forEach((sub) => {
    riskMetaMajorCategories.forEach((major) => {
      if (
        sub.majorCategoryUUID === major.uuid &&
        factor.subCategoryUUID === sub.uuid
      ) {
        counterMeasureCreateList.push(
          queryRunner.manager.create(RiskMetaCounterMeasureCategory, {
            text: categoryMap[major.text][sub.text][factor.text],
            default: true,
            riskFactorCategoryUUID: factor.uuid,
          }),
        );
      }
    });
  });
});
```

## Dependencies

### Internal Dependencies
- **Entity Classes**:
  - `RiskMetaMajorCategory` 
  - `RiskMetaSubCategory`
  - `RiskMetaRiskFactorCategory`
  - `RiskMetaCounterMeasureCategory`
- **Constants**: `PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME`
- **Base Entities**: Risk category base entity hierarchy

### External Dependencies
- **TypeORM**: `MigrationInterface`, `QueryRunner`, `IsNull`, `Not`
- **ExcelJS**: Excel file reading and parsing (`ExcelJS.Workbook`)
- **Path**: File path resolution (`Path.resolve`)
- **Lodash**: Utility functions (`isString`, `map`)

## Business Logic and Rules

### 1. Template Data Management
- **Default flag**: All migrated categories marked as `default: true`
- **Template source**: Excel files serve as authoritative source
- **Version tracking**: File versioning through `xlsxVersion` field
- **Immutable templates**: Meta categories should not be modified post-migration

### 2. Data Integrity Rules
```typescript
// Hierarchical relationship enforcement
Major Category (1) → (M) Sub Category
Sub Category (1) → (M) Risk Factor Category  
Risk Factor Category (1) → (M) Counter Measure Category
```

### 3. Korean Text Handling
- **Unicode normalization**: NFC (Canonical Decomposition + Canonical Composition)
- **Rich text support**: Excel formatted text extraction
- **Encoding consistency**: Proper Korean character handling

### 4. Error Recovery
```typescript
// Down migration with soft delete
await queryRunner.manager.softDelete(RiskMetaMajorCategory, { 
  uuid: Not(IsNull()), 
  default: true 
});
```

## Technical Specifications

### Table Population Order
1. **risk_meta_major_category** (대분류)
2. **risk_meta_sub_category** (소분류)  
3. **risk_meta_risk_factor_category** (위험요인)
4. **risk_meta_counter_measure_category** (개선대책)

### Migration Constraints
- **Table existence check**: Validates all target tables exist before rollback
- **Foreign key integrity**: Maintains referential integrity during population
- **Soft delete strategy**: Uses TypeORM paranoid deletion for rollback

### Performance Characteristics
- **Batch operations**: Uses `save()` with arrays for bulk insertion
- **Memory efficiency**: Processes Excel data in streaming fashion
- **Transaction safety**: All operations within migration transaction

## Excel Template Integration

### Template File Location
```
src/handler/risk-categories/templates/
├── risk-category-template-v1.xlsx              # Production template
└── risk-category-template-v1-for-test.xlsx     # Test template
```

### Template Format Requirements
| Column | Type | Description | Example |
|--------|------|-------------|---------|
| A | String | Major Category | "안전관리" |
| B | String | Sub Category | "개인보호구" |
| C | String | Risk Factor | "미착용" |
| D | String | Counter Measure | "착용 확인" |

### Data Processing Rules
- **Header skip**: Row 1 is header and skipped
- **Empty cell handling**: Nullable text fields allow empty cells
- **Rich text parsing**: Extracts plain text from formatted cells
- **Unicode normalization**: Consistent Korean text encoding

## Migration Management

### 1. Up Migration Process
```typescript
// 1. Load Excel template
// 2. Parse and normalize data
// 3. Build hierarchical structure
// 4. Populate database in dependency order
// 5. Maintain foreign key relationships
```

### 2. Down Migration Process  
```typescript
// 1. Validate table existence
// 2. Soft delete in reverse dependency order
// 3. Log affected record counts
// 4. Preserve data history
```

### 3. Error Handling
```typescript
private async checkHasTable(queryRunner: QueryRunner) {
  // Validates all required tables exist before rollback
  if (!isExistRiskMetaMajorCategoryTable)
    throw new Error(`Migration requires ${RiskMetaCounterMeasureCategoryTableName}`);
}
```

## Integration Points

### 1. Risk Category Creation Workflow
```
Excel Template → Migration → Meta Categories → Entity-Specific Categories
```

### 2. Default Category Generation
- **Contractor risk categories** - Generated from meta templates
- **TongPlace risk categories** - Generated from meta templates  
- **Custom categories** - User-created additions to templates

### 3. Version Management
- **Template versioning** - Excel file version tracking
- **Migration versioning** - Timestamp-based migration naming
- **Data versioning** - Entity versioning through base classes

## Security Considerations

### 1. File Access Security
- **Template location** - Secure file system access to templates
- **File validation** - Excel file integrity verification
- **Path traversal** - Safe path resolution using `Path.resolve`

### 2. Data Integrity
- **Input validation** - Excel content validation before processing
- **Unicode security** - Safe Unicode normalization
- **SQL injection** - TypeORM parameterized queries

### 3. Migration Safety
- **Transaction isolation** - All operations in single transaction
- **Rollback capability** - Safe down migration implementation
- **Table existence** - Validates schema before operations

## Performance Optimization

### 1. Bulk Operations
```typescript
// Efficient batch insertion
await queryRunner.manager.save(EntityClass, entityArray);
```

### 2. Memory Management
- **Streaming processing** - Excel data processed row by row
- **Object cleanup** - Temporary data structures cleared
- **Connection pooling** - QueryRunner reuse

### 3. Query Optimization
- **Relationship pre-loading** - Efficient entity creation
- **Index utilization** - UUID-based relationships indexed
- **Batch size** - Optimal batch sizes for bulk operations

## Troubleshooting Guide

### 1. Common Issues
```typescript
// Excel file not found
Error: ENOENT: no such file or directory, open 'risk-category-template-v1.xlsx'
// Solution: Verify template file exists in templates/ directory

// Unicode encoding issues  
Error: Invalid character encoding in Excel cell
// Solution: Ensure Excel file saved with UTF-8 encoding

// Foreign key violations
Error: Cannot add or update a child row: a foreign key constraint fails
// Solution: Check entity relationship integrity
```

### 2. Migration Rollback
```bash
# Manual rollback if needed
yarn typeorm:migration:revert -d risk-categories
```

### 3. Data Verification
```sql
-- Verify migration success
SELECT COUNT(*) FROM risk_meta_major_category WHERE default = true;
SELECT COUNT(*) FROM risk_meta_sub_category WHERE default = true;
SELECT COUNT(*) FROM risk_meta_risk_factor_category WHERE default = true;
SELECT COUNT(*) FROM risk_meta_counter_measure_category WHERE default = true;
```

## Reconstruction Guidelines

### 1. File Setup
```bash
# Create migration directory
mkdir -p src/handler/risk-categories/migrations

# Create template directory
mkdir -p src/handler/risk-categories/templates

# Place Excel template
cp risk-category-template-v1.xlsx src/handler/risk-categories/templates/
```

### 2. Migration Creation
```bash
# Generate new migration
typeorm migration:create src/handler/risk-categories/migrations/RiskCategoryMigration

# Implement migration logic
# - Excel parsing
# - Data normalization  
# - Hierarchical population
# - Rollback safety
```

### 3. Template Maintenance
```typescript
// Update template file constant
export const PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_FILE_NAME = 'risk-category-template-v2.xlsx';

// Version migration for template updates
// Create new migration for template changes
```

### 4. Testing Strategy
```typescript
// Test migration up/down cycle
describe('RiskCategoryMigration', () => {
  test('should populate risk categories from Excel', async () => {
    await migration.up(queryRunner);
    const categories = await findMajorCategories();
    expect(categories.length).toBeGreaterThan(0);
  });

  test('should rollback cleanly', async () => {
    await migration.down(queryRunner);
    const categories = await findMajorCategories();
    expect(categories.length).toBe(0);
  });
});
```

## Related Documentation
- **Risk Categories Entities** - `./entities/README.md`
- **Risk Categories DTO** - `./dto/README.md`
- **Excel Template Format** - Template file documentation
- **TypeORM Migrations** - General migration patterns
- **Safety Education Integration** - Risk category usage

---

**Generated**: 2025-07-14  
**Version**: 1.0  
**Status**: ✅ P1 Core Business Functionality Documentation Complete