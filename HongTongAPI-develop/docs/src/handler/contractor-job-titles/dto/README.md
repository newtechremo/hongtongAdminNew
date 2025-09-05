# Contractor Job Titles DTO Module

## Overview

The contractor-job-titles DTO module provides Data Transfer Objects for contractor job title operations in the HongTong construction site management system. This P1 priority module defines the API interface contracts for creating, finding, updating, and searching contractor job title assignments.

## Technical Architecture

### Module Structure
```
src/handler/contractor-job-titles/dto/
├── create-contractor-job-title.dto.ts          # Job title assignment creation
├── find-contractor-job-title.dto.ts            # Single job title lookup
├── getContractorJobTitleByKeywordQuery.dto.ts  # Search with pagination
├── update-contractor-job-title.dto.ts          # Job title assignment updates
```

### Dependencies

#### Internal Dependencies
- `../../../base/pageNation` - Pagination base class
- `@nestjs/swagger` - API documentation decorators
- `class-validator` - Input validation decorators

#### External Dependencies
- `@nestjs/swagger` (ApiProperty, PartialType) - OpenAPI documentation
- `class-validator` (IsUUID, IsString, IsOptional, Length) - Validation rules

## Core Implementation

### Create DTO

#### CreateContractorJobTitleDto
```typescript
export class CreateContractorJobTitleDto {
  @ApiProperty({
    description: `jobTitleUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  jobTitleUUID: string;

  @ApiProperty({
    description: `contractorUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}
```

**Purpose**: Creates association between contractor and job title

**Validation Rules**:
- `jobTitleUUID` - Must be valid UUID v4, references master job title
- `contractorUUID` - Must be valid UUID v4, references contractor entity

**Business Logic**: Establishes many-to-many relationship through association entity

### Find DTO

#### FindContractorJobTitleDto
```typescript
export class FindContractorJobTitleDto {
  @ApiProperty({
    description: `contractorJobTitleUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorJobTitleUUID: string;
}
```

**Purpose**: Retrieves specific contractor job title assignment by UUID

**Validation Rules**:
- `contractorJobTitleUUID` - Must be valid UUID v4, references association entity

**Usage**: Direct entity lookup for edit/delete/detail operations

### Search DTO

#### GetContractorJobTitleQueryDto
```typescript
export class GetContractorJobTitleQueryDto extends PageNation {
  @ApiProperty({
    description: 'job title을 검색할 시공사 uuid',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  contractorUUID: string;

  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
}
```

**Purpose**: Searches contractor job titles with optional filtering and pagination

**Validation Rules**:
- `contractorUUID` - Required UUID v4, scopes search to specific contractor
- `keyword` - Optional string up to 1000 characters for job title filtering

**Inheritance**: Extends `PageNation` for standardized pagination support
- `count` - Items per page (default: 20)
- `page` - Page number (default: 1)

### Update DTO

#### UpdateContractorJobTitleDto
```typescript
export class UpdateContractorJobTitleDto extends PartialType(
  CreateContractorJobTitleDto,
) {}
```

**Purpose**: Updates existing contractor job title assignment

**Architecture**: Uses NestJS `PartialType` utility to make all fields optional
- Inherits validation rules from `CreateContractorJobTitleDto`
- All fields become optional for partial updates
- Maintains type safety and documentation

## Business Logic and Rules

### Job Title Assignment Rules
1. **Unique Associations**: Each contractor-job title combination should be unique
2. **Valid References**: Both contractor and job title must exist in the system
3. **Authorization**: Only authorized users can assign job titles to contractors
4. **Audit Trail**: All assignments tracked with creation/update timestamps

### Search Functionality
- **Scoped Search**: Always scoped to a specific contractor
- **Keyword Matching**: Searches against job title fields (position, occupation, category)
- **Pagination**: Supports standard pagination for large result sets
- **Performance**: Uses indexed fields for efficient searching

### Data Validation Strategy
- **UUID Validation**: Strict UUID v4 format enforcement
- **Length Limits**: Keyword search limited to 1000 characters
- **Required Fields**: Essential relationships marked as required
- **Optional Fields**: Search parameters and updates allow null values

## Integration Points

### Entity Relationships
- **ContractorJobTitle Entity**: Association entity storing the relationship
  - Links to `Contractor` entity via `contractorUUID`
  - Links to `JobTitle` entity via `jobTitleUUID`
  - Supports cascade delete for contractor removal

### Pagination Integration
- **PageNation Base Class**: Provides standardized pagination
  - `DEFAULT_PAGE_ITEM_COUNT = 20`
  - `DEFAULT_PAGE_NO = 1`
  - Automatic type conversion for query parameters

### API Documentation
- **Swagger Integration**: Full OpenAPI documentation
- **Korean Descriptions**: Business-oriented field descriptions
- **Type Definitions**: Complete type information for code generation

## Technical Specifications

### DTO Interface Definitions
```typescript
interface CreateContractorJobTitleDTO {
  jobTitleUUID: string;      // UUID v4
  contractorUUID: string;    // UUID v4
}

interface FindContractorJobTitleDTO {
  contractorJobTitleUUID: string; // UUID v4
}

interface SearchContractorJobTitleDTO extends PaginationDTO {
  contractorUUID: string;    // UUID v4, required
  keyword?: string;          // 0-1000 characters, optional
}

interface UpdateContractorJobTitleDTO {
  jobTitleUUID?: string;     // UUID v4, optional
  contractorUUID?: string;   // UUID v4, optional
}
```

### Validation Schema
- **UUID Format**: Strict v4 UUID validation with IsUUID(4)
- **String Requirements**: Non-empty string validation
- **Length Constraints**: Keyword limited to 1000 characters
- **Optional Handling**: Proper null/undefined handling for optional fields

## Domain Context

### Position in System Map
- **Domain**: Individual Contractor Management (개인 근로자 관리)
- **Subdomain**: Contractor Job Titles (개인 직책)
- **Priority**: P1 (Core Business Functionality)

### Related Modules
- `contractor-job-titles/` - Parent module
- `job-titles/` - Master job title definitions
- `contractors/` - Individual contractor management
- `tong-place-job-titles/` - Workplace-specific job titles

### Business Terminology
- **직책 (JobTitle)**: Occupational roles and positions
- **시공사 (Contractor)**: Individual contractors/workers
- **직책 할당**: Job title assignment to contractors
- **검색 키워드**: Search terms for job title filtering

## Reconstruction Guidelines

### File Recreation Steps
1. **Create base DTOs**:
   ```bash
   touch src/handler/contractor-job-titles/dto/create-contractor-job-title.dto.ts
   touch src/handler/contractor-job-titles/dto/find-contractor-job-title.dto.ts
   ```

2. **Implement creation DTO**:
   ```typescript
   import { ApiProperty } from '@nestjs/swagger';
   import { IsUUID, IsString } from 'class-validator';
   
   export class CreateContractorJobTitleDto {
     @ApiProperty({
       description: `jobTitleUUID`,
       required: true,
       nullable: false,
     })
     @IsUUID(4)
     @IsString()
     jobTitleUUID: string;
     
     @ApiProperty({
       description: `contractorUUID`,
       required: true,
       nullable: false,
     })
     @IsUUID(4)
     @IsString()
     contractorUUID: string;
   }
   ```

3. **Create search DTO with pagination**:
   ```bash
   touch src/handler/contractor-job-titles/dto/getContractorJobTitleByKeywordQuery.dto.ts
   ```

4. **Implement search DTO**:
   ```typescript
   import { ApiProperty } from '@nestjs/swagger';
   import { IsOptional, IsString, IsUUID, Length } from 'class-validator';
   import { PageNation } from '../../../base/pageNation';
   
   export class GetContractorJobTitleQueryDto extends PageNation {
     @ApiProperty({
       description: 'job title을 검색할 시공사 uuid',
       required: true,
       nullable: false,
     })
     @IsString()
     @IsUUID(4)
     contractorUUID: string;
     
     @ApiProperty({
       description: '검색에 사용할 키워드',
       required: false,
       nullable: true,
     })
     @IsOptional()
     @IsString()
     @Length(0, 1000)
     keyword?: string;
   }
   ```

5. **Create update DTO**:
   ```typescript
   import { PartialType } from '@nestjs/swagger';
   import { CreateContractorJobTitleDto } from './create-contractor-job-title.dto';
   
   export class UpdateContractorJobTitleDto extends PartialType(
     CreateContractorJobTitleDto,
   ) {}
   ```

### Integration Requirements
- Ensure `PageNation` base class is available and imported correctly
- Verify all validation decorators from class-validator are available
- Maintain consistent UUID v4 validation across all DTOs
- Keep Korean business descriptions for API documentation

### Usage Guidelines
- Use `CreateContractorJobTitleDto` for new job title assignments
- Use `FindContractorJobTitleDto` for single entity retrieval
- Use `GetContractorJobTitleQueryDto` for paginated searches
- Use `UpdateContractorJobTitleDto` for partial updates

## Performance Considerations

### DTO Processing
- **Validation Overhead**: UUID validation has minimal performance impact
- **Memory Usage**: DTOs are lightweight with simple field structures
- **Serialization**: Efficient JSON serialization/deserialization

### Search Optimization
- **Keyword Length**: 1000 character limit prevents excessive search terms
- **Pagination**: Built-in pagination reduces large result set impact
- **Scoped Queries**: Contractor UUID requirement enables indexed lookups

## Security Considerations

### Input Validation
- **UUID Format**: Prevents injection through UUID format validation
- **String Length**: Keyword length limit prevents buffer overflow scenarios
- **Required Fields**: Essential relationships cannot be bypassed

### Data Access Control
- **Contractor Scoping**: Search queries scoped to specific contractors
- **Authorization**: DTOs support controller-level authorization checks
- **Audit Support**: Create/update DTOs support audit trail requirements

## Common Usage Patterns

### Controller Integration
```typescript
// Create job title assignment
@Post()
async create(@Body() createDto: CreateContractorJobTitleDto) {
  return await this.service.create(createDto);
}

// Search with pagination
@Get()
async findAll(@Query() queryDto: GetContractorJobTitleQueryDto) {
  return await this.service.findByContractor(queryDto);
}

// Update existing assignment
@Patch(':uuid')
async update(
  @Param('uuid') uuid: string,
  @Body() updateDto: UpdateContractorJobTitleDto
) {
  return await this.service.update(uuid, updateDto);
}
```

### Service Layer Usage
```typescript
// Service method using DTOs
async createJobTitleAssignment(createDto: CreateContractorJobTitleDto) {
  const entity = this.repository.create(createDto);
  return await this.repository.save(entity);
}

async searchJobTitles(queryDto: GetContractorJobTitleQueryDto) {
  const { contractorUUID, keyword, page, count } = queryDto;
  
  const queryBuilder = this.repository
    .createQueryBuilder('cjt')
    .leftJoinAndSelect('cjt.jobTitle', 'jt')
    .where('cjt.contractorUUID = :contractorUUID', { contractorUUID });
    
  if (keyword) {
    queryBuilder.andWhere('jt.position LIKE :keyword OR jt.occupation LIKE :keyword', 
      { keyword: `%${keyword}%` });
  }
  
  return await queryBuilder
    .skip((page - 1) * count)
    .take(count)
    .getMany();
}
```

---

*This documentation provides comprehensive analysis of the contractor-job-titles DTO module, covering all API interface definitions and their role in the individual contractor management domain.*