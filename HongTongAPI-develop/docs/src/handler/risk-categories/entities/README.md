# Risk Categories Entities Documentation

## Component Overview
**Path**: `./src/handler/risk-categories/entities/`  
**Type**: TypeORM Database Entities  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Safety & Risk Management  

## Purpose and Functionality

The Risk Categories Entities module defines the data models for construction safety risk management in the 현장통 (HongTong) system. This module implements a comprehensive hierarchical risk assessment framework supporting both contractor-level and site-level risk categorization.

## Technical Architecture

### File Structure
```
entities/ (12 files)
├── contractor-risk-counter-measure-category.entity.ts
├── contractor-risk-major-category.entity.ts
├── contractor-risk-risk-factor-category.entity.ts
├── contractor-risk-sub-category.entity.ts
├── risk-meta-counter-measure-category.entity.ts
├── risk-meta-major-category.entity.ts
├── risk-meta-risk-factor-category.entity.ts
├── risk-meta-sub-category.entity.ts
├── tong-place-risk-counter-measure-category.entity.ts
├── tong-place-risk-major-category.entity.ts
├── tong-place-risk-risk-factor-category.entity.ts
└── tong-place-risk-sub-category.entity.ts
```

### Entity Hierarchy Architecture

```
Risk Category Hierarchy:
┌─ Meta Categories (Templates)
│  ├─ RiskMetaMajorCategory
│  │  └─ RiskMetaSubCategory
│  │     └─ RiskMetaRiskFactorCategory
│  │        └─ RiskMetaCounterMeasureCategory
│
├─ Contractor Categories (Entity-specific)
│  ├─ ContractorRiskMajorCategory
│  │  └─ ContractorRiskSubCategory
│  │     └─ ContractorRiskRiskFactorCategory
│  │        └─ ContractorRiskCounterMeasureCategory
│
└─ TongPlace Categories (Site-specific)
   ├─ TongPlaceRiskMajorCategory
   │  └─ TongPlaceRiskSubCategory
   │     └─ TongPlaceRiskRiskFactorCategory
   │        └─ TongPlaceRiskCounterMeasureCategory
```

## Core Entity Definitions

### 1. Base Entity System

#### HongTongRiskCategoryBaseEntity
**Base class** for all risk category entities.

```typescript
export abstract class HongTongRiskCategoryBaseEntity
  extends RemoBaseParanoidVersioningEntity
  implements IHongTongRiskMajorCategoryBase
{
  @Column({ nullable: false, default: false })
  default: boolean;
}
```

**Key Features:**
- **Paranoid deletion** - Soft delete support
- **Versioning** - Entity version tracking
- **Default flag** - Template/default category identification
- **UUID primary key** - From base entity
- **Timestamps** - Created/updated tracking

#### Specialized Base Entities
- **HongTongRiskMetaCategoryBaseEntity** - Template categories with Excel version tracking
- **HongTongRiskMajorCategoryBaseEntity** - Major category base
- **HongTongRiskSubCategoryBaseEntity** - Sub-category base  
- **HongTongRiskRiskFactorBaseEntity** - Risk factor base
- **HongTongRiskCounterMeasureBaseEntity** - Counter-measure base

### 2. Meta Category Entities (Templates)

#### RiskMetaMajorCategory
**Template** for major risk categories.

```typescript
@Entity()
export class RiskMetaMajorCategory extends HongTongRiskMetaCategoryBaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
    length: MAJOR_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;

  @OneToMany(() => RiskMetaSubCategory, (subCategory) => subCategory.majorCategory)
  subCategories: RiskMetaSubCategory[];
}
```

**Purpose:**
- **Template storage** - Master risk category definitions
- **Excel import** - Data populated from Excel templates
- **Reference data** - Base for creating entity-specific categories

### 3. Contractor Risk Entities

#### ContractorRiskMajorCategory
**Contractor-specific** major risk categories.

```typescript
@Entity()
export class ContractorRiskMajorCategory extends HongTongRiskMajorCategoryBaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
    length: MAJOR_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;

  @Column({ type: 'uuid', nullable: false })
  contractorUUID: string;
  
  @ManyToOne(() => Contractor, (contractor) => contractor.majorCategories, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Contractor;

  @OneToMany(() => ContractorRiskSubCategory, (sub) => sub.majorCategory)
  subCategories: ContractorRiskSubCategory[];
}
```

**Relationships:**
- **Many-to-One** → Contractor (CASCADE delete)
- **One-to-Many** → ContractorRiskSubCategory

#### ContractorRiskSubCategory
**Contractor sub-categories** under major categories.

```typescript
@Entity()
export class ContractorRiskSubCategory extends HongTongRiskSubCategoryBaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
    length: MAJOR_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;

  @Column({ type: 'uuid', nullable: false })
  majorCategoryUUID: string;
  
  @ManyToOne(() => ContractorRiskMajorCategory, (major) => major.subCategories, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'majorCategoryUUID' })
  majorCategory: ContractorRiskMajorCategory;

  @OneToMany(() => ContractorRiskRiskFactorCategory, (factor) => factor.subCategory)
  riskFactors: ContractorRiskRiskFactorCategory[];
}
```

#### ContractorRiskRiskFactorCategory
**Specific risk factors** within sub-categories.

```typescript
@Entity()
export class ContractorRiskRiskFactorCategory extends HongTongRiskRiskFactorBaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
    length: MAJOR_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;

  @Column({ type: 'uuid', nullable: false })
  subCategoryUUID: string;
  
  @ManyToOne(() => ContractorRiskSubCategory, (sub) => sub.riskFactors, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'subCategoryUUID' })
  subCategory: ContractorRiskSubCategory;

  @OneToMany(() => ContractorRiskCounterMeasureCategory, (measure) => measure.riskFactor)
  counterMeasures: ContractorRiskCounterMeasureCategory[];
}
```

#### ContractorRiskCounterMeasureCategory
**Mitigation measures** for specific risk factors.

```typescript
@Entity()
export class ContractorRiskCounterMeasureCategory extends HongTongRiskCounterMeasureBaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
    length: MAJOR_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;

  @Column({ type: 'uuid', nullable: false })
  riskFactorCategoryUUID: string;
  
  @ManyToOne(() => ContractorRiskRiskFactorCategory, (factor) => factor.counterMeasures, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'riskFactorCategoryUUID' })
  riskFactor: ContractorRiskRiskFactorCategory;
}
```

### 4. TongPlace Risk Entities

#### TongPlaceRiskMajorCategory
**Site-specific** major risk categories.

```typescript
@Entity()
export class TongPlaceRiskMajorCategory extends HongTongRiskMajorCategoryBaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
    length: MAJOR_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;

  @Column({ type: 'uuid', nullable: false })
  tongPlaceUUID: string;
  
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.majorCategories, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace;

  @OneToMany(() => TongPlaceRiskSubCategory, (sub) => sub.majorCategory)
  subCategories: TongPlaceRiskSubCategory[];
}
```

**Similar hierarchy** extends for TongPlace entities:
- TongPlaceRiskSubCategory
- TongPlaceRiskRiskFactorCategory  
- TongPlaceRiskCounterMeasureCategory

## Dependencies

### Internal Dependencies
- **Base entities** - `RemoBaseParanoidVersioningEntity`
- **Risk base entities** - `HongTongRisk*BaseEntity` classes
- **Contractor module** - `Contractor` entity
- **TongPlace module** - `TongPlace` entity
- **Constants** - `VarcharConstants` for field lengths

### External Dependencies
- **TypeORM** - ORM decorators (`@Entity`, `@Column`, `@ManyToOne`, etc.)
- **@nestjs/swagger** - API documentation (`@ApiProperty`)

## Database Schema Design

### Table Relationships
```sql
-- Meta tables (templates)
risk_meta_major_category (1) → (M) risk_meta_sub_category
risk_meta_sub_category (1) → (M) risk_meta_risk_factor_category  
risk_meta_risk_factor_category (1) → (M) risk_meta_counter_measure_category

-- Contractor tables
contractors (1) → (M) contractor_risk_major_category
contractor_risk_major_category (1) → (M) contractor_risk_sub_category
contractor_risk_sub_category (1) → (M) contractor_risk_risk_factor_category
contractor_risk_risk_factor_category (1) → (M) contractor_risk_counter_measure_category

-- TongPlace tables  
tong_places (1) → (M) tong_place_risk_major_category
tong_place_risk_major_category (1) → (M) tong_place_risk_sub_category
tong_place_risk_sub_category (1) → (M) tong_place_risk_risk_factor_category
tong_place_risk_risk_factor_category (1) → (M) tong_place_risk_counter_measure_category
```

### Field Specifications
| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| uuid | uuid | PRIMARY KEY, UNIQUE | Entity identifier |
| text | varchar | NULLABLE, length varies by type | Category text content |
| default | boolean | NOT NULL, DEFAULT false | Template category flag |
| xlsxVersion | number | NULLABLE | Excel template version (meta only) |
| *ParentUUID | uuid | NOT NULL, FOREIGN KEY | Parent relationship |
| createdAt | timestamp | NOT NULL | Creation time |
| updatedAt | timestamp | NOT NULL | Last update time |
| deletedAt | timestamp | NULLABLE | Soft delete time |

### Length Constants
```typescript
MAJOR_CATEGORY_LENGTH_CONSTANT: 255     // Major categories
SUB_CATEGORY_LENGTH_CONSTANT: 255       // Sub categories  
RISK_FACTOR_LENGTH_CONSTANT: 255        // Risk factors
COUNTER_MEASURE_LENGTH_CONSTANT: 255    // Counter measures
```

## Business Logic and Rules

### 1. Hierarchical Structure
- **4-level hierarchy**: Major → Sub → Risk Factor → Counter Measure
- **Cascading deletes**: Parent deletion removes all children
- **Foreign key constraints**: Referential integrity enforced

### 2. Template System
- **Meta entities** serve as templates for creating entity-specific categories
- **Default flag** identifies system-provided vs user-created categories
- **Excel versioning** tracks template file versions

### 3. Entity Segregation
- **Contractor categories** - Organization-specific risk assessments
- **TongPlace categories** - Site-specific risk assessments  
- **No cross-references** - Entities maintain separate risk hierarchies

### 4. Data Integrity
- **UUID relationships** - All foreign keys use UUID format
- **Nullable text** - Allows flexible content management
- **Paranoid deletion** - Maintains data history

## Integration Points

### 1. Safety Education System
```typescript
// Risk categories feed into safety training modules
SafetyEducation → RiskCategory (assessment requirements)
```

### 2. Document Management
```typescript
// Risk assessments reference risk categories
DocumentEntity → RiskCategory (risk evaluation forms)
```

### 3. Attendance System
```typescript
// Daily safety checks may reference risk categories
AttendanceEntity → RiskCategory (safety compliance)
```

### 4. TBM (Tool Box Meeting) Integration
```typescript
// Pre-work safety meetings reference risk categories
TBMDocument → RiskCategory (safety discussion topics)
```

## Technical Specifications

### Entity Decorators
- **@Entity()** - TypeORM entity marker
- **@Column()** - Database column definition
- **@ManyToOne()** - Parent relationship
- **@OneToMany()** - Child relationship collection
- **@JoinColumn()** - Foreign key specification
- **@ApiProperty()** - Swagger documentation

### Relationship Configuration
```typescript
// Standard relationship pattern
{
  onDelete: 'CASCADE',              // Delete children when parent deleted
  createForeignKeyConstraints: true // Enforce referential integrity
}
```

### Performance Considerations
- **Eager vs Lazy loading** - Relationships use lazy loading by default
- **Index optimization** - UUID foreign keys automatically indexed
- **Query efficiency** - Hierarchical queries may require optimization

## Reconstruction Guidelines

### 1. Base Entity Setup
```bash
# Create base entity file
touch src/base/riskCategoryBaseEntity.ts

# Define hierarchy of base classes
# - HongTongRiskCategoryBaseEntity (root)
# - HongTongRiskMetaCategoryBaseEntity (templates)
# - Specialized base entities for each level
```

### 2. Meta Entity Creation
```bash
# Create meta template entities
touch src/handler/risk-categories/entities/risk-meta-major-category.entity.ts
touch src/handler/risk-categories/entities/risk-meta-sub-category.entity.ts
touch src/handler/risk-categories/entities/risk-meta-risk-factor-category.entity.ts
touch src/handler/risk-categories/entities/risk-meta-counter-measure-category.entity.ts
```

### 3. Entity-Specific Categories
```bash
# Create contractor-specific entities
touch src/handler/risk-categories/entities/contractor-risk-major-category.entity.ts
touch src/handler/risk-categories/entities/contractor-risk-sub-category.entity.ts
touch src/handler/risk-categories/entities/contractor-risk-risk-factor-category.entity.ts
touch src/handler/risk-categories/entities/contractor-risk-counter-measure-category.entity.ts

# Create TongPlace-specific entities (similar structure)
```

### 4. Migration Integration
```typescript
// Entities must be included in migration files
// Migration populates meta entities from Excel templates
```

## Security Considerations

### 1. Data Access Control
- **Entity-level security** - Contractors can only access their categories
- **Site-level security** - TongPlace categories restricted by site permissions
- **Template protection** - Meta categories are read-only for most users

### 2. Input Validation
- **Length constraints** - Text fields have maximum length limits
- **UUID validation** - All relationships use validated UUID format
- **Type safety** - TypeScript ensures compile-time type checking

### 3. Data Integrity
- **Foreign key constraints** - Database-level referential integrity
- **Cascade rules** - Controlled deletion behavior
- **Soft deletion** - Paranoid deletion preserves data history

## Performance Optimization

### 1. Query Patterns
```typescript
// Efficient hierarchy loading
const majorWithSubs = await majorCategoryRepo.find({
  relations: ['subCategories', 'subCategories.riskFactors']
});

// Paginated category listing  
const categories = await categoryRepo.find({
  skip: offset,
  take: limit,
  order: { createdAt: 'DESC' }
});
```

### 2. Indexing Strategy
- **Primary UUID indexes** - Automatic indexing on UUID fields
- **Foreign key indexes** - Relationship fields indexed
- **Text search indexes** - Consider full-text search for category text

### 3. Caching Opportunities
- **Template caching** - Meta categories rarely change
- **Entity categories** - Cache frequently accessed hierarchies
- **Query result caching** - Redis caching for common queries

## Error Handling

### 1. Constraint Violations
```typescript
// Foreign key violations
if (error.code === 'ER_NO_REFERENCED_ROW_2') {
  throw new BadRequestException('Invalid parent category reference');
}

// Duplicate entries
if (error.code === 'ER_DUP_ENTRY') {
  throw new ConflictException('Category already exists');
}
```

### 2. Hierarchy Validation
- **Parent existence** - Verify parent categories exist before creating children
- **Circular references** - Prevent invalid hierarchy structures
- **Depth limits** - Enforce maximum hierarchy depth

## Related Documentation
- **Risk Categories DTO** - `./dto/README.md`
- **Risk Categories Migrations** - `./migrations/README.md`
- **Base Entities** - `../../../base/riskCategoryBaseEntity.ts`
- **Contractor Module** - `../contractors/README.md`
- **TongPlace Module** - `../tong-places/README.md`
- **Safety Education Integration** - `../safety-educations/README.md`

---

**Generated**: 2025-07-14  
**Version**: 1.0  
**Status**: ✅ P1 Core Business Functionality Documentation Complete