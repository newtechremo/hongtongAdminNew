# Job Titles Entities Documentation

## Overview

The job-titles entities folder contains the core data models for managing job titles and occupations in the HongTong construction site management system. This module handles the definition and categorization of various positions and occupations across different construction domains (architecture, civil engineering, and plant).

## Component Purpose

Job titles in the HongTong system serve as standardized classifications for:
- **Positions (직책)**: Management and administrative roles
- **Occupations (직종)**: Specialized technical roles categorized by construction domain

These classifications are essential for:
- Worker role assignment and permissions
- Safety education targeting
- Compliance tracking
- Reporting and analytics

## Technical Architecture

### File Structure
```
entities/
├── job-title.entity.ts        # Main JobTitle entity class
└── job-title.interface.ts     # IJobTitle interface definition
```

### Class Hierarchy
```
JobTitle extends RemoBaseParanoidEntity implements IJobTitle
```

## Core Implementation Details

### JobTitle Entity (`job-title.entity.ts`)

The main database entity representing job titles and occupations.

**Key Properties:**
- `position: string` - Job position name (직책) - nullable
- `occupation: string` - Occupation name (직종) - nullable  
- `category: JOB_TITLE_CATEGORY` - Classification category (required)
- `default: boolean` - Whether it's a system default job title (default: false)
- `version: number` - Excel template version number (nullable)

**Entity Features:**
- Extends `RemoBaseParanoidEntity` for soft delete capability
- Uses Swagger `@ApiProperty` decorators for API documentation
- Implements `IJobTitle` interface for type safety
- Auto-generates GFM table documentation for category enum values

**Database Mapping:**
- Table name: `job_title` (auto-generated from entity name)
- Inherits base fields: `id`, `uuid`, `createdAt`, `updatedAt`, `deletedAt`

### IJobTitle Interface (`job-title.interface.ts`)

Type-safe interface defining the contract for job title objects.

**Interface Properties:**
```typescript
interface IJobTitle {
  position: string;      // 직책 (Position)
  occupation: string;    // 직종 (Occupation)  
  category: JOB_TITLE_CATEGORY;
}
```

**Category Mapping:**
- `0: 직책` (Position)
- `1: 직종-건축` (Architecture)
- `2: 직종-토목` (Civil Engineering)
- `3: 직종-플랜트` (Plant)

## Business Logic and Rules

### Data Validation Rules
1. **Category is Required**: Every job title must have a valid category
2. **Either Position or Occupation**: At least one of position/occupation should be populated
3. **Version Tracking**: Template-imported job titles track their source version
4. **Default Flag**: System-provided job titles are marked as default

### Categorization Logic
- **POSITION (0)**: Management roles like 팀장, 현장소장, 안전관리자
- **ARCHITECTURE (1)**: Building construction specialties
- **CIVIL_ENGINEERING (2)**: Infrastructure and civil works specialties  
- **PLANT (3)**: Industrial plant construction specialties

### Data Population Strategy
- Default job titles are populated via database migrations
- Templates are loaded from Excel files during migration
- Custom job titles can be created by contractors and tong places

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity with common fields
- `../../../utils/MarkDownUtils` - GFM table generation utilities
- `../../../utils/EnumUtil` - Enum processing utilities
- `../enum/job-title-category.enum` - Category enumeration

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `typeorm` - Database ORM annotations

## Integration Points

### Related Modules
1. **contractor-job-titles** - Links contractors to specific job titles
2. **tong-place-job-titles** - Links construction sites to job titles
3. **permissions** - Job title-based access control
4. **safety-educations** - Job title-specific training requirements

### Database Relationships
- Referenced by `ContractorJobTitle` entity
- Referenced by `TongPlaceJobTitle` entity
- Used in permission profile assignments
- Connected to safety education requirements

## Technical Specifications

### Database Schema
```sql
CREATE TABLE job_title (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  position VARCHAR(255) NULL,
  occupation VARCHAR(255) NULL,
  category INT NOT NULL,
  default BOOLEAN NOT NULL DEFAULT false,
  version INT NULL
);
```

### TypeScript Types
```typescript
type JobTitleCategory = 0 | 1 | 2 | 3;

interface JobTitleData {
  position?: string;
  occupation?: string;
  category: JobTitleCategory;
  default?: boolean;
  version?: number;
}
```

### API Documentation Features
- Auto-generated Swagger documentation
- Dynamic enum tables in property descriptions
- Comprehensive field validation rules
- Example values for API consumers

## Reconstruction Guidelines

### Database Setup
1. Run TypeORM migrations to create `job_title` table
2. Execute `1706087001711-job-title.migration.ts` to populate default data
3. Verify template file availability for data population

### Code Dependencies
1. Ensure base entity classes are available
2. Implement required utility functions for enum processing
3. Set up proper import paths for related enums

### Integration Steps
1. Register entity in TypeORM configuration
2. Create repository providers in group-providers
3. Import in related modules (contractors, tong-places)
4. Configure API documentation paths

### Testing Considerations
1. Test soft delete functionality
2. Validate category enum constraints
3. Verify default data population
4. Test API documentation generation

## Performance Considerations

### Query Optimization
- Index on `category` field for efficient filtering
- Index on `default` field for system vs custom job title queries
- UUID index for entity lookups

### Data Volume
- Expect ~100-500 default job titles across all categories
- Additional custom job titles created by organizations
- Soft delete pattern maintains data history

### Caching Strategy
- Consider caching default job titles (rarely change)
- Cache category-specific lists for dropdown population
- Invalidate cache on custom job title creation

---

**Priority Level**: P2 (Supporting functionality)  
**Domain**: Job Title Management  
**Last Updated**: 2025-01-14  
**Related Documentation**: job-titles/enum, job-titles/migrations