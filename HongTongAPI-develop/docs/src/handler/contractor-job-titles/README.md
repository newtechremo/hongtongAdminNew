# Contractor Job Titles Module

## Overview
The contractor-job-titles module manages the many-to-many relationship between contractors (개인 근로자) and job titles (직책) in the HongTong construction site management system. This module enables contractors to be assigned multiple job titles and provides search and management functionality for contractor job assignments.

## Technical Architecture

### Module Structure
```
contractor-job-titles/
├── contractor-job-titles.module.ts          # NestJS module definition
├── contractor-job-titles.controller.ts      # REST API endpoints (minimal)
├── contractor-job-titles.service.ts         # Business logic for contractor-job title relationships
├── contractor-job-titles.provider.ts        # Database repository provider
├── contractor-job-titles.controller.spec.ts # Controller tests
├── contractor-job-titles.service.spec.ts    # Service tests
├── constants/
│   ├── contractor-job-title.default-select.ts     # Default query selection
│   └── contractor-job-title.relation-select.ts    # Relation query selection
├── dto/
│   ├── create-contractor-job-title.dto.ts          # Creation DTO
│   ├── find-contractor-job-title.dto.ts            # Find by UUID DTO
│   ├── getContractorJobTitleByKeywordQuery.dto.ts  # Search query DTO
│   └── update-contractor-job-title.dto.ts          # Update DTO
├── entities/
│   └── contractor-job-title.entity.ts              # TypeORM entity definition
└── utils/
    └── searchContractorJobTitleByKeywordConditionBuilder.ts  # Search query builder
```

### Dependencies
**Internal Dependencies:**
- `contractors` module - Contractor entity and repository
- `job-titles` module - JobTitle entity and repository
- `base` module - Base entity classes and pagination
- `logger` module - Logging functionality
- `constants` module - Provider constants and error messages
- `utils` module - Pagination utilities

**External Dependencies:**
- `@nestjs/common` - NestJS core functionality
- `typeorm` - Database ORM
- `class-validator` - DTO validation
- `@nestjs/swagger` - API documentation

## Core Implementation

### Entity Definition (contractor-job-title.entity.ts)
```typescript
@Entity()
export class ContractorJobTitle extends RemoBaseParanoidEntity {
  @ManyToOne(() => JobTitle)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle: Promise<JobTitle>;

  @ManyToOne(() => Contractor, (contractor) => contractor.contractorJobTitleList, {
    onDelete: 'CASCADE'
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Promise<Contractor>;
}
```

**Key Features:**
- Extends `RemoBaseParanoidEntity` (UUID, timestamps, soft delete)
- Many-to-One relationship with JobTitle (multiple contractors can have same job title)
- Many-to-One relationship with Contractor (contractor can have multiple job titles)
- Cascade delete for data integrity
- Promise-based lazy loading for both relationships

### Service Layer (contractor-job-titles.service.ts)
The service provides comprehensive job title assignment management:

#### 1. Entity Validation Methods

**findJobTitle**
```typescript
async findJobTitle(jobTitleUUID: string, queryRunner?: QueryRunner): Promise<JobTitle>
```
- Validates job title existence
- Transaction-aware operation
- Uses predefined selection constants
- Throws `NotFoundException` if not found

**findContractor**
```typescript
async findContractor(contractorUUID: string, queryRunner?: QueryRunner): Promise<Contractor>
```
- Validates contractor existence
- Transaction-aware operation
- Uses predefined selection constants
- Throws `NotFoundException` if not found

#### 2. Assignment Management

**createContractorJobTitle**
```typescript
async createContractorJobTitle(params: CreateContractorJobTitleDto, queryRunner?: QueryRunner)
```
- **Purpose**: Creates contractor-job title assignment
- **Process**:
  1. Validates both entities exist concurrently
  2. Creates ContractorJobTitle entity
  3. Sets up Promise-based relationships
  4. Saves to database
- **Transaction Support**: Full QueryRunner support

**findContractorJobTitle**
```typescript
async findContractorJobTitle(params: FindContractorJobTitleDto, queryRunner?: QueryRunner)
```
- Retrieves specific contractor job title assignment
- Transaction-aware with dual implementation pattern
- Uses default selection constants

#### 3. Advanced Search and Pagination

**getContractorJobTitle**
```typescript
async getContractorJobTitle(query: GetContractorJobTitleQueryDto)
```
- **Purpose**: Advanced search with pagination and keyword filtering
- **Features**:
  - Contractor-scoped search
  - Keyword search across job title position and occupation
  - Pagination support with configurable page size
  - Ordered results by job title category
  - Relation loading for complete data
- **Return Format**: `{ jobTitle: JobTitle[], count: number }`

### Data Transfer Objects

#### CreateContractorJobTitleDto
```typescript
export class CreateContractorJobTitleDto {
  @IsUUID(4) @IsString() jobTitleUUID: string;
  @IsUUID(4) @IsString() contractorUUID: string;
}
```

#### GetContractorJobTitleQueryDto
```typescript
export class GetContractorJobTitleQueryDto extends PageNation {
  @IsUUID(4) @IsString() contractorUUID: string;
  @IsOptional() @Length(0, 1000) keyword?: string;
}
```
- Extends `PageNation` base class
- Supports keyword search with length validation
- Contractor-scoped search functionality

### Advanced Query Building

#### SearchContractorJobTitleByKeywordConditionBuilder
```typescript
export class SearchContractorJobTitleByKeywordConditionBuilder {
  setContractorCondition(contractorUUID: string);
  setKeywordFilterCondition(keyword: string);
  build();
}
```

**Search Capabilities:**
- Contractor filtering by UUID
- Keyword search across:
  - `jobTitle.position` field
  - `jobTitle.occupation` field
- Uses TypeORM `Like` operator with wildcard matching
- Builder pattern for flexible query construction

## Business Logic and Rules

### Assignment Model
1. **Many-to-Many Relationship**: Contractors can have multiple job titles, job titles can be assigned to multiple contractors
2. **Assignment Tracking**: Each assignment is tracked with creation/update timestamps
3. **Cascade Deletion**: When contractor is deleted, all job title assignments are automatically removed

### Search and Discovery
1. **Contractor-Scoped Search**: All searches are limited to a specific contractor's job titles
2. **Keyword Matching**: Searches across position and occupation fields with partial matching
3. **Ordered Results**: Results ordered by job title category for consistency

### Validation Rules
- Both contractor and job title must exist before creating assignment
- UUID validation ensures proper entity references
- Keyword search limited to 1000 characters

## Integration Points

### With Contractors Module
- References `Contractor` entity via `contractorJobTitleList` relationship
- Uses `CONTRACTORS_REPOSITORY` for validation
- Participates in contractor deletion workflows

### With Job Titles Module
- References `JobTitle` entity for job title information
- Uses `JOB_TITLES_REPOSITORY` for validation
- Leverages job title categories and positions

### With Permission System
- Job title assignments determine role-based permissions
- Used in authorization workflows for resource access
- Supports hierarchical permission models

### With Attendance System
- Job titles linked to attendance tracking
- Position-based attendance validation
- Work role verification

## Technical Specifications

### Database Schema
```sql
CREATE TABLE contractor_job_title (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid CHAR(36) UNIQUE NOT NULL,
  jobTitleUUID CHAR(36),
  contractorUUID CHAR(36),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid),
  FOREIGN KEY (contractorUUID) REFERENCES contractors(uuid) ON DELETE CASCADE,
  
  UNIQUE KEY unique_contractor_job_title (contractorUUID, jobTitleUUID, deletedAt)
);
```

### Query Optimization
- **Selection Constants**: Predefined field selections for consistent performance
- **Relation Loading**: Explicit relation loading with select optimization
- **Indexed Searches**: Foreign key indexes for fast lookups
- **Pagination**: Configurable page sizes with skip/take optimization

### Search Performance
- **Like Operator**: Wildcard search on position and occupation fields
- **Compound Queries**: Multiple search conditions combined efficiently
- **Ordered Results**: Database-level sorting by category

## Error Handling

### Exception Types
- `NotFoundException`: When contractor, job title, or assignment doesn't exist
- Standard TypeORM exceptions for database errors
- Validation errors from class-validator for invalid UUIDs

### Error Messages
- Standardized error messages using constants
- Entity-specific error context ("contractor job title", "job title", "contractor")

## API Endpoints

### Controller Structure
```typescript
@ApiTags('/v1', '/contractor-job-titles')
@Controller({ version: '1', path: '/contractor-job-titles' })
export class ContractorJobTitlesController
```

**Note**: The controller is currently minimal with only service injection. API endpoints are likely implemented in related modules or pending implementation.

## Testing Strategy

### Test Coverage
- **Service Tests**: contractor-job-titles.service.spec.ts
- **Controller Tests**: contractor-job-titles.controller.spec.ts
- Mock repository pattern for isolation
- Transaction testing with QueryRunner
- Search functionality validation

### Test Scenarios
- Entity validation (contractor and job title existence)
- Assignment creation and retrieval
- Search with various keyword combinations
- Pagination behavior verification
- Error handling for missing entities

## Performance Considerations

### Query Optimization
- Uses Promise.all for concurrent entity validation
- Predefined select constants to minimize data transfer
- Explicit relation loading to avoid N+1 problems
- Indexed foreign keys for fast lookups

### Memory Management
- Promise-based lazy loading for relationships
- Paginated search results to limit memory usage
- Efficient query building with builder pattern

## Reconstruction Guidelines

### Setting Up the Module
1. **Dependencies**: Ensure contractors and job-titles modules are available
2. **Database**: Run migrations for contractor_job_title table
3. **Providers**: Register repository providers in group-providers
4. **Module Registration**: Import in main app.module.ts

### Key Implementation Points
1. **Relationship Mapping**: Configure Many-to-One relationships with proper cascade options
2. **Transaction Support**: Always support QueryRunner for complex operations
3. **Search Implementation**: Use builder pattern for flexible search conditions
4. **Performance**: Implement proper selection constants and relation loading

### Extension Points
- Add role hierarchy within job title assignments
- Implement job title change history tracking
- Add job title competency requirements
- Support temporary job title assignments
- Add approval workflows for job title changes

## Common Use Cases

1. **Job Title Assignment**: Assign multiple job titles to a contractor
2. **Search Job Titles**: Find contractor's job titles by keyword
3. **Role Verification**: Validate contractor's job title for permission checks
4. **Audit Trail**: Track job title assignment history
5. **Bulk Operations**: Assign job titles to multiple contractors

## Monitoring and Maintenance

### Key Metrics
- Job title assignment frequency
- Search query performance
- Popular job title combinations
- Assignment deletion patterns

### Maintenance Tasks
- Regular cleanup of orphaned assignments
- Monitor search keyword patterns
- Validate job title assignment integrity
- Optimize popular search queries

---

**Module Type**: P1 - Core Business Functionality  
**Last Updated**: 2024-07-14  
**Dependencies**: contractors, job-titles, base, logger, utils modules  
**Database Tables**: contractor_job_title  
**API Endpoints**: /v1/contractor-job-titles (minimal implementation)