# Contractor Job Titles Entities

## Component Overview

The `contractor-job-titles/entities` folder contains the database entity definitions for managing job title assignments for individual contractors (근로자) in the construction site management system. This is a **P1 core business functionality** that handles the relationship between contractors and their assigned job titles within construction sites.

## Files Analysis

### contractor-job-title.entity.ts

**Purpose**: TypeORM entity defining the many-to-many relationship between contractors and job titles

**Technical Architecture**:
- **Base Class**: Extends `RemoBaseParanoidEntity` (provides UUID, timestamps, soft delete)
- **Entity Type**: Join/Bridge table for contractor-job title relationships
- **Database**: MySQL (primary relational database)
- **ORM**: TypeORM with decorators

## Technical Specifications

### Entity Structure

```typescript
@Entity()
export class ContractorJobTitle extends RemoBaseParanoidEntity {
  // Inherited from RemoBaseParanoidEntity:
  // - id: number (primary key)
  // - uuid: string (unique identifier)
  // - createdAt: Date
  // - updatedAt: Date
  // - deletedAt: Date (soft delete)

  // Relations
  jobTitle: Promise<JobTitle>      // ManyToOne to JobTitle
  contractor: Promise<Contractor>  // ManyToOne to Contractor (CASCADE delete)
}
```

### Database Schema

**Table**: `contractor_job_titles`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | Primary key |
| uuid | VARCHAR(36) | UNIQUE, NOT NULL | Unique identifier |
| jobTitleUUID | VARCHAR(36) | FOREIGN KEY | Reference to job_titles.uuid |
| contractorUUID | VARCHAR(36) | FOREIGN KEY | Reference to contractors.uuid |
| createdAt | TIMESTAMP | NOT NULL | Creation timestamp |
| updatedAt | TIMESTAMP | NOT NULL | Update timestamp |
| deletedAt | TIMESTAMP | NULL | Soft delete timestamp |

### Relationship Mappings

#### JobTitle Relationship
- **Type**: ManyToOne
- **Target**: `JobTitle` entity
- **Join Column**: `jobTitleUUID` → `job_titles.uuid`
- **Lazy Loading**: Returns `Promise<JobTitle>`
- **Description**: References the job title assigned to the contractor

#### Contractor Relationship
- **Type**: ManyToOne
- **Target**: `Contractor` entity
- **Join Column**: `contractorUUID` → `contractors.uuid`
- **Cascade**: `onDelete: 'CASCADE'` - deletes job title assignments when contractor is deleted
- **Lazy Loading**: Returns `Promise<Contractor>`
- **Inverse Side**: `contractor.contractorJobTitleList`

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity with UUID and paranoid delete
- `../../job-titles/entities/job-title.entity` - Job title entity
- `../../contractors/entities/contractor.entity` - Contractor entity

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `typeorm` - ORM decorators and functionality

## Business Logic

### Core Functionality
1. **Job Title Assignment**: Links contractors to specific job titles
2. **Multiple Assignments**: A contractor can have multiple job titles (many-to-many via join table)
3. **Cascade Deletion**: When a contractor is deleted, all job title assignments are removed
4. **Soft Delete**: Supports data recovery through paranoid delete pattern

### Use Cases
- Assign job titles to contractors when they join a construction site
- Track contractor role changes over time
- Manage contractor permissions based on job titles
- Generate reports on contractor roles and responsibilities

## Integration Points

### With Other Components
- **Contractors Module**: Primary entity for contractor management
- **Job Titles Module**: Defines available job titles and their properties
- **Permissions System**: Job titles may influence access permissions
- **Attendance System**: Job titles may affect attendance tracking rules

### API Integration
- Used in contractor job title assignment endpoints
- Supports CRUD operations through related controllers
- Provides data for contractor profile displays

## Technical Implementation Details

### Entity Features
- **UUID Strategy**: Uses UUID for public-facing identifiers
- **Lazy Loading**: Relations are loaded on-demand for performance
- **Swagger Documentation**: Full API documentation with descriptions
- **TypeScript Support**: Strongly typed with Promise-based relations

### Performance Considerations
- Relations use lazy loading to avoid N+1 query problems
- Indexes should be created on UUID foreign key columns
- Soft delete allows data recovery but requires cleanup strategies

### Security Aspects
- Cascade delete prevents orphaned records
- Soft delete maintains audit trail
- UUID usage prevents enumeration attacks

## Reconstruction Guidelines

### Database Migration
```sql
CREATE TABLE contractor_job_titles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  jobTitleUUID VARCHAR(36) NOT NULL,
  contractorUUID VARCHAR(36) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid),
  FOREIGN KEY (contractorUUID) REFERENCES contractors(uuid) ON DELETE CASCADE,
  
  INDEX idx_job_title (jobTitleUUID),
  INDEX idx_contractor (contractorUUID),
  INDEX idx_deleted_at (deletedAt)
);
```

### Entity Dependencies Setup
1. Ensure `RemoBaseParanoidEntity` is properly configured
2. Verify `JobTitle` and `Contractor` entities exist
3. Configure TypeORM with proper entity scanning
4. Set up foreign key constraints and indexes

### Best Practices
- Always use lazy loading for relations in this context
- Implement proper error handling for cascade operations
- Monitor soft delete performance and implement cleanup procedures
- Use UUID-based queries for better security

## Architecture Compliance

This entity follows the established patterns:
- ✅ **Layered Architecture**: Proper entity layer separation
- ✅ **Domain Modeling**: Accurately represents business relationships
- ✅ **TypeORM Patterns**: Standard decorators and relationship mappings
- ✅ **Security Patterns**: UUID usage and cascade controls
- ✅ **Performance Patterns**: Lazy loading and proper indexing strategy

## Notes

- The entity uses Korean comments (`시공사`) alongside English, following the project's bilingual documentation pattern
- The cascade delete is crucial for data integrity when contractors are removed
- The Promise-based relations are consistent with TypeORM's lazy loading pattern used throughout the project
- This is part of the larger contractor management domain which is classified as P1 (core business functionality)