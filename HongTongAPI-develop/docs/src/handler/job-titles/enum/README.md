# Job Titles Enum Documentation

## Overview

The job-titles enum folder contains enumeration definitions that classify and categorize job titles within the HongTong construction site management system. These enums provide standardized constants for job title categorization and creation context tracking.

## Component Purpose

The enums in this module serve as:
- **Classification System**: Standardized categories for different types of job titles
- **Type Safety**: Compile-time validation for job title operations
- **Business Logic**: Domain-specific constants for construction industry roles
- **Creator Tracking**: Context awareness of who created specific job titles

## Technical Architecture

### File Structure
```
enum/
└── job-title-category.enum.ts    # Job title classification enums
```

### Enum Definitions
```typescript
enum JOB_TITLE_CATEGORY         # Primary classification system
enum JOB_TITLE_CREATOR         # Creation context tracking
```

## Core Implementation Details

### JOB_TITLE_CATEGORY Enum

Primary classification system for organizing job titles by construction domain.

**Enum Values:**
```typescript
export enum JOB_TITLE_CATEGORY {
  POSITION = 0,            // 직책 (Management positions)
  ARCHITECTURE = 1,        // 직종-건축 (Architecture specialties)
  CIVIL_ENGINEERING = 2,   // 직종-토목 (Civil engineering specialties)
  PLANT = 3,              // 직종-플랜트 (Plant construction specialties)
}
```

**Category Definitions:**

| Value | Code | Korean | Description |
|-------|------|--------|-------------|
| 0 | POSITION | 직책 | Management and administrative roles |
| 1 | ARCHITECTURE | 직종-건축 | Building construction specialties |
| 2 | CIVIL_ENGINEERING | 직종-토목 | Infrastructure and civil works |
| 3 | PLANT | 직종-플랜트 | Industrial plant construction |

### JOB_TITLE_CREATOR Enum

Tracks the organizational context in which job titles are created.

**Enum Values:**
```typescript
export enum JOB_TITLE_CREATOR {
  CONTRACTOR = 'CONTRACTOR',      // Created by individual contractors
  TONG_PLACE = 'TONG_PLACE',     // Created by construction sites
}
```

**Creator Contexts:**

| Value | Description | Use Case |
|-------|-------------|----------|
| CONTRACTOR | Individual contractor-specific job titles | Custom roles for specific contractors |
| TONG_PLACE | Site-specific job titles | Project-specific positions |

## Business Logic and Rules

### Category Usage Patterns

#### POSITION (직책) - Management Roles
- **Examples**: 현장소장 (Site Manager), 팀장 (Team Leader), 안전관리자 (Safety Manager)
- **Characteristics**: Hierarchical, authority-based roles
- **Scope**: Cross-disciplinary management positions
- **Permissions**: Typically granted elevated access rights

#### ARCHITECTURE (직종-건축) - Building Construction
- **Examples**: 철근공 (Rebar Worker), 목수 (Carpenter), 미장공 (Plasterer)
- **Characteristics**: Building-specific technical skills
- **Scope**: Residential, commercial, institutional construction
- **Safety Focus**: Building-specific hazards and protocols

#### CIVIL_ENGINEERING (직종-토목) - Infrastructure
- **Examples**: 토목기사 (Civil Engineer), 중장비 운전원 (Heavy Equipment Operator)
- **Characteristics**: Infrastructure and earthwork specialties
- **Scope**: Roads, bridges, utilities, site preparation
- **Safety Focus**: Heavy machinery and excavation safety

#### PLANT (직종-플랜트) - Industrial Construction
- **Examples**: 배관공 (Plumber), 전기공 (Electrician), 용접공 (Welder)
- **Characteristics**: Industrial facility specialties
- **Scope**: Manufacturing facilities, power plants, refineries
- **Safety Focus**: Industrial hazards and specialized equipment

### Creator Context Rules

#### CONTRACTOR-Created Job Titles
- **Purpose**: Organization-specific roles not covered by defaults
- **Scope**: Limited to the creating contractor's operations
- **Lifecycle**: Managed by contractor administrators
- **Examples**: Custom supervisor roles, specialized technician positions

#### TONG_PLACE-Created Job Titles
- **Purpose**: Project-specific roles for unique construction needs
- **Scope**: Available across all contractors on the site
- **Lifecycle**: Managed by site administrators
- **Examples**: Project-specific coordinator roles, site-specific safety positions

## Dependencies

### Internal Dependencies
- Used by `job-title.entity.ts` for category field typing
- Referenced in `job-title.interface.ts` for interface contracts
- Utilized in migration files for data population

### External Dependencies
- No external dependencies (pure TypeScript enums)
- Integrated with TypeORM for database mapping
- Used in API documentation generation

## Integration Points

### Entity Integration
- **JobTitle Entity**: Category field uses `JOB_TITLE_CATEGORY`
- **Migration Scripts**: Category values for default data population
- **Validation Logic**: Type checking in DTOs and services

### API Integration
- **Swagger Documentation**: Auto-generated enum documentation
- **Request Validation**: Category validation in create/update operations
- **Response Formatting**: Consistent category representation

### Service Layer Integration
- **JobTitlesService**: Category-based filtering and queries
- **Permission Services**: Role-based access control by category
- **Safety Services**: Category-specific education requirements

## Technical Specifications

### TypeScript Type Definitions
```typescript
type JobTitleCategoryValue = 0 | 1 | 2 | 3;
type JobTitleCreatorValue = 'CONTRACTOR' | 'TONG_PLACE';

// Type guards
function isValidCategory(value: number): value is JobTitleCategoryValue {
  return Object.values(JOB_TITLE_CATEGORY).includes(value);
}

function isValidCreator(value: string): value is JobTitleCreatorValue {
  return Object.values(JOB_TITLE_CREATOR).includes(value as JOB_TITLE_CREATOR);
}
```

### Database Mapping
```sql
-- Category stored as INTEGER in database
ALTER TABLE job_title ADD COLUMN category INT NOT NULL;

-- Creator context stored as VARCHAR
ALTER TABLE contractor_job_title ADD COLUMN creator ENUM('CONTRACTOR', 'TONG_PLACE');
```

### Validation Rules
1. **Category Required**: All job titles must have a valid category
2. **Creator Context**: Job title creation must specify creator type
3. **Enum Bounds**: Values must match defined enum constants
4. **Backward Compatibility**: New enum values should not break existing data

## Reconstruction Guidelines

### Code Setup
1. Import enums in entity definitions
2. Use in TypeORM column decorators for type safety
3. Reference in DTO validation rules
4. Include in API response type definitions

### Database Considerations
1. Map enum values to appropriate database types
2. Consider database constraints for enum validation
3. Plan migration strategy for enum value changes
4. Index on category for query performance

### API Documentation
1. Generate enum value tables in Swagger documentation
2. Provide clear descriptions for each category
3. Include examples of typical job titles per category
4. Document creator context implications

### Testing Strategy
1. Test enum value validation in DTOs
2. Verify database mapping correctness
3. Test API responses include correct enum values
4. Validate migration scripts handle enum data correctly

## Usage Examples

### Entity Definition
```typescript
@Entity()
export class JobTitle {
  @Column({ type: 'int' })
  category: JOB_TITLE_CATEGORY;
  
  @Column({ type: 'varchar', nullable: true })
  creator?: JOB_TITLE_CREATOR;
}
```

### Service Usage
```typescript
async findJobTitlesByCategory(category: JOB_TITLE_CATEGORY): Promise<JobTitle[]> {
  return this.repository.find({ where: { category } });
}

async createContractorJobTitle(data: CreateJobTitleDto): Promise<JobTitle> {
  return this.repository.save({
    ...data,
    creator: JOB_TITLE_CREATOR.CONTRACTOR
  });
}
```

### DTO Validation
```typescript
export class CreateJobTitleDto {
  @IsEnum(JOB_TITLE_CATEGORY)
  category: JOB_TITLE_CATEGORY;
  
  @IsOptional()
  @IsEnum(JOB_TITLE_CREATOR)
  creator?: JOB_TITLE_CREATOR;
}
```

## Performance Considerations

### Query Optimization
- Index on category field for category-based filtering
- Consider composite indexes for category + creator queries
- Cache category-specific job title lists

### Memory Usage
- Enums are compile-time constants with minimal runtime overhead
- Consider enum value caching in frequently used services
- Optimize enum-based validation logic

---

**Priority Level**: P2 (Supporting functionality)  
**Domain**: Job Title Management  
**Last Updated**: 2025-01-14  
**Related Documentation**: job-titles/entities, job-titles/migrations