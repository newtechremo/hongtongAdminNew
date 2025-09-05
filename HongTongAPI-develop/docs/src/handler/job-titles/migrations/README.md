# Job Titles Migrations Documentation

## Overview

The job-titles migrations folder contains database migration scripts responsible for initializing and managing the job titles data in the HongTong construction site management system. These migrations handle the creation and population of default job titles and occupations across different construction domains.

## Component Purpose

The migrations in this module serve to:
- **Initialize Default Data**: Populate the system with standard job titles and occupations
- **Template Data Management**: Load job title data from external template files
- **Data Consistency**: Ensure consistent job title data across all system instances
- **Version Control**: Track template versions for data updates and rollbacks

## Technical Architecture

### File Structure
```
migrations/
└── 1706087001711-job-title.migration.ts    # Job title data population migration
```

### Migration Details
- **Migration ID**: `1706087001711` (timestamp: January 24, 2024, 13:23:21 GMT)
- **Purpose**: Initial population of default job titles and occupations
- **Class**: `JobTitleMigration1706087001711`
- **Interface**: Implements TypeORM `MigrationInterface`

## Core Implementation Details

### Migration Class Structure

The migration follows TypeORM's standard migration pattern with `up()` and `down()` methods.

**Key Components:**
```typescript
export class JobTitleMigration1706087001711 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void>    // Data population
  public async down(queryRunner: QueryRunner): Promise<void>  // Data cleanup
}
```

### Template Data Loading

**Template File Resolution:**
- **Constant**: `PREPARE_JOB_POSITION_AND_OCCUPATION_TEMPLATE_FILE_NAME`
- **Expected File**: `jobPositionAndOccupationTemplate.json`
- **Location**: Resolved relative to migration file directory (`../../../../`)
- **Format**: JSON file containing structured job title and occupation data

**Data Structure:**
```typescript
interface PreparedJobTitleAndOccupationMapType {
  jobPositions: string[];                    // Array of position names
  occupationMap: {                          // Occupation grouped by category
    ARCHITECTURE: string[];                 // Building construction occupations
    CIVIL_ENGINEERING: string[];           // Civil engineering occupations  
    PLANT: string[];                       // Plant construction occupations
  };
}
```

### Data Population Logic

#### Up Migration Process

1. **Pre-check Validation**
   ```typescript
   const isExistJobTitleTable = await queryRunner.hasTable(JobTitleTableName);
   if (!isExistJobTitleTable) {
     throw new Error('Table must exist before migration');
   }
   ```

2. **Template Data Loading**
   - Read JSON template file from filesystem
   - Parse JSON into structured data format
   - Extract positions and occupation maps by category

3. **Entity Creation by Category**

   **Job Positions (직책):**
   ```typescript
   const jobTitleEntities = preparedJobPositions.map((jobTitle) =>
     queryRunner.manager.create(JobTitle, {
       position: jobTitle,
       category: JOB_TITLE_CATEGORY.POSITION,
       default: true,
     })
   );
   ```

   **Architecture Occupations (건축 직종):**
   ```typescript
   const architectureOccupationEntities = preparedArchitectureOccupation.map(
     (occupation) => queryRunner.manager.create(JobTitle, {
       occupation,
       category: JOB_TITLE_CATEGORY.ARCHITECTURE,
       default: true,
     })
   );
   ```

   **Civil Engineering Occupations (토목 직종):**
   ```typescript
   const civilEngineeringOccupationEntities = preparedCivilEngineeringOccupation.map(
     (occupation) => queryRunner.manager.create(JobTitle, {
       occupation,
       category: JOB_TITLE_CATEGORY.CIVIL_ENGINEERING,
       default: true,
     })
   );
   ```

   **Plant Occupations (플랜트 직종):**
   ```typescript
   const plantOccupationEntities = preparedPlantOccupation.map(
     (occupation) => queryRunner.manager.create(JobTitle, {
       occupation,
       category: JOB_TITLE_CATEGORY.PLANT,
       default: true,
     })
   );
   ```

4. **Batch Insert Operations**
   - Save all entities in category-specific batches
   - Return Promise.resolve() on successful completion

### Data Cleanup Logic

#### Down Migration Process

1. **Table Existence Check**
   ```typescript
   const isExistJobTitleTable = await queryRunner.hasTable(JobTitleTableName);
   if (!isExistJobTitleTable) {
     throw new Error('Table must exist for rollback');
   }
   ```

2. **Default Data Removal**
   ```typescript
   await queryRunner.manager.delete(JobTitle, {
     default: true,
   });
   ```
   - Removes only system-default job titles (`default: true`)
   - Preserves custom job titles created by users
   - Ensures clean rollback without data loss

## Business Logic and Rules

### Data Population Strategy

#### Category-Specific Population
- **POSITION (0)**: Management and supervisory roles
- **ARCHITECTURE (1)**: Building construction specialties
- **CIVIL_ENGINEERING (2)**: Infrastructure and civil works
- **PLANT (3)**: Industrial plant construction

#### Default Flag Management
- All migrated job titles marked with `default: true`
- Distinguishes system defaults from user-created job titles
- Enables selective rollback without affecting custom data

#### Template Data Sources
- **Excel Templates**: Primary source for template data
- **JSON Processing**: Runtime processing of template data
- **Version Tracking**: Template version numbers for updates

### Migration Dependencies

#### Prerequisites
1. **Database Table**: `job_title` table must exist before migration
2. **Template File**: JSON template file must be accessible
3. **Enum Definitions**: `JOB_TITLE_CATEGORY` enum must be available
4. **Entity Definition**: `JobTitle` entity must be properly configured

#### Post-Migration State
- System populated with industry-standard job titles
- Categories properly assigned and indexed
- Default flags set for system-provided data
- Ready for user customization and extension

## Dependencies

### Internal Dependencies
- `../../../constants/PreparedTemplateFileConstants` - Template file name constants
- `../../../types/prepared-job-title-and-occupation-map-types` - Type definitions
- `../enum/job-title-category.enum` - Category enumeration
- `../entities/job-title.entity` - Entity class for database operations

### External Dependencies
- `typeorm` - Migration interface and query runner
- `fs` - File system operations for template loading
- `util` - Promisified file operations
- `path` - File path resolution

### Template Dependencies
- **Template File**: `jobPositionAndOccupationTemplate.json` (or Excel equivalent)
- **File Location**: Relative to migration directory
- **Data Format**: Structured JSON with positions and occupation mappings

## Integration Points

### Database Integration
- **Table**: `job_title` (must exist before migration)
- **Constraints**: Validates table existence before operations
- **Transaction**: Operates within migration transaction context

### Service Integration
- **JobTitlesService**: Consumes migrated default data
- **Template Processing**: Integration with Excel template parsing
- **Version Management**: Template version tracking for updates

### System Integration
- **Startup Process**: Executed during database initialization
- **Deployment**: Part of application deployment pipeline
- **Rollback**: Supports clean rollback for deployment issues

## Technical Specifications

### Migration Metadata
```sql
-- Migration tracking in TypeORM migrations table
INSERT INTO migrations VALUES (
  1706087001711,
  'JobTitleMigration1706087001711',
  'job-title.migration.ts',
  timestamp
);
```

### Performance Characteristics
- **Batch Operations**: Uses bulk insert for efficiency
- **Transaction Support**: Atomic operations within migration transaction
- **Memory Usage**: Loads entire template into memory (acceptable for job title data)
- **Execution Time**: Typically < 5 seconds for standard job title dataset

### Error Handling
```typescript
// Table existence validation
if (!isExistJobTitleTable) {
  throw new Error('Migration requires existing job_title table');
}

// File loading error handling
try {
  const templateData = await readFile(templatePath, 'utf8');
  const parsedData = JSON.parse(templateData);
} catch (error) {
  throw new Error('Failed to load or parse template file');
}
```

## Reconstruction Guidelines

### Migration Setup
1. **Prerequisites Check**
   - Ensure `job_title` table exists in target database
   - Verify template file availability and format
   - Confirm enum definitions are in place

2. **Template File Preparation**
   - Place `jobPositionAndOccupationTemplate.json` in correct location
   - Validate JSON structure matches expected format
   - Ensure template data quality and completeness

3. **Migration Execution**
   ```bash
   # Run specific migration
   yarn migration:up:job-title
   
   # Verify migration status
   yarn migration:status
   ```

### Rollback Procedures
1. **Safe Rollback**
   ```bash
   # Rollback specific migration
   yarn migration:down:job-title
   ```

2. **Data Verification**
   - Verify only default job titles are removed
   - Confirm custom job titles remain intact
   - Check referential integrity with related tables

### Template Updates
1. **Version Management**
   - Update template file with new job titles
   - Increment version numbers appropriately
   - Document changes in migration history

2. **New Migration Creation**
   - Create new migration for template updates
   - Implement differential updates for existing data
   - Maintain backward compatibility

### Testing Strategy
1. **Unit Testing**
   - Mock template file loading
   - Test entity creation logic
   - Validate error handling scenarios

2. **Integration Testing**
   - Test against real database instance
   - Verify complete migration cycle (up/down)
   - Validate data integrity and constraints

3. **Performance Testing**
   - Measure migration execution time
   - Test with large template datasets
   - Verify memory usage patterns

## Template Data Management

### Template File Format
```json
{
  "jobPositions": [
    "현장소장",
    "팀장", 
    "안전관리자",
    "품질관리자"
  ],
  "occupationMap": {
    "ARCHITECTURE": [
      "철근공",
      "목수",
      "미장공",
      "타일공"
    ],
    "CIVIL_ENGINEERING": [
      "토목기사",
      "중장비 운전원",
      "측량기사"
    ],
    "PLANT": [
      "배관공",
      "전기공",
      "용접공",
      "계측기사"
    ]
  }
}
```

### Template Maintenance
1. **Content Updates**
   - Industry standard job title updates
   - New occupation specialties
   - Regulatory compliance requirements

2. **Quality Assurance**
   - Korean language accuracy
   - Industry terminology consistency
   - Completeness validation

3. **Version Control**
   - Template versioning strategy
   - Change documentation
   - Rollback support

---

**Priority Level**: P2 (Supporting functionality)  
**Domain**: Job Title Management  
**Last Updated**: 2025-01-14  
**Related Documentation**: job-titles/entities, job-titles/enum