# Partner Company Join to TongPlace Module

## Overview

The Partner Company Join to TongPlace module manages the many-to-many relationship between partner companies (협력사) and construction sites (현장, TongPlace) in the HongTong construction management system. This module serves as a critical junction table that enables partner companies to participate in multiple construction sites and allows construction sites to have multiple partner companies working on projects.

## Component Purpose

This module facilitates:
- **Multi-site Partnership**: Enables partner companies to join multiple construction sites
- **Site Collaboration**: Allows construction sites to engage multiple partner companies
- **Permission Management**: Provides role-based access control for site-specific operations
- **Search and Discovery**: Offers sophisticated querying capabilities for partner company discovery
- **Workflow Integration**: Supports approval processes and business workflows

## Technical Architecture

### Module Structure
```
partner-company-join-to-tong-place/
├── constants/
│   └── partner-company-join-to-tong-place.default-select.ts  # Query selection configurations
├── dto/
│   ├── create-partner-company-join-to-tong-place.dto.ts      # Creation data transfer objects
│   └── find-partner-company-join-to-tong-place.dto.ts       # Query data transfer objects
├── entities/
│   └── partner-company-join-to-tong-place.entity.ts         # TypeORM junction entity
├── partner-company-join-to-tong-place.controller.ts         # REST API endpoints
├── partner-company-join-to-tong-place.module.ts             # NestJS module definition
├── partner-company-join-to-tong-place.provider.ts           # Repository provider
├── partner-company-join-to-tong-place.service.ts            # Business logic implementation
└── partner-company-join-to-tong-place.service.spec.ts       # Unit tests
```

### Entity Design

#### PartnerCompanyJoinToTongPlace Entity
```typescript
@Entity()
export class PartnerCompanyJoinToTongPlace extends RemoBaseWIthOutPKParanoidEntity {
  @ManyToOne(() => PartnerCompany, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  @PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
  partnerCompany: PartnerCompany | string;

  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | string;
}
```

**Key Architectural Features:**
- **Composite Primary Key**: Uses both `partnerCompanyUUID` and `tongPlaceUUID` as primary keys
- **Soft Deletion Support**: Extends `RemoBaseWIthOutPKParanoidEntity` for audit trail maintenance
- **Cascade Deletion**: Maintains referential integrity when parent entities are removed
- **Flexible Type Support**: Supports both entity objects and string UUIDs for relationships
- **Many-to-Many Junction**: Implements the associative entity pattern for complex relationships

## Dependencies

### Internal Dependencies
- `RemoBaseWIthOutPKParanoidEntity` - Base entity without auto-generated primary key
- `PartnerCompany` entity from partner-companies module
- `TongPlace` entity from tong-places module
- `RemoLoggerModule` for comprehensive logging
- Provider constants from `ProvideConstants`
- Utility functions from `PageNationUtils`

### External Dependencies
- `@nestjs/common` - Core NestJS functionality
- `typeorm` - Object-relational mapping framework
- `@nestjs/swagger` - API documentation generation
- `class-validator` - DTO validation framework

## Core Implementation Details

### Service Methods Overview

#### 1. Entity Relationship Management
```typescript
async findPartnerCompanyAndTongPlace(
  params: CreatePartnerCompanyJoinToTongPlaceDto,
  queryRunner?: QueryRunner,
): Promise<{ partnerCompany: PartnerCompany; tongPlace: TongPlace }>
```
- **Purpose**: Validates existence of both partner company and construction site
- **Transaction Support**: Optional QueryRunner for atomic operations
- **Error Handling**: Throws `NotFoundException` for missing entities
- **Performance**: Uses Promise.all() for concurrent entity fetching

#### 2. Join Creation
```typescript
async createPartnerCompanyJoinToTongPlace(
  params: CreatePartnerCompanyJoinToTongPlaceDto,
  queryRunner?: QueryRunner,
): Promise<PartnerCompanyJoinToTongPlace>
```
- **Purpose**: Creates new partnership between company and construction site
- **Validation**: Leverages `findPartnerCompanyAndTongPlace()` for pre-validation
- **Transaction Safety**: Supports both transactional and non-transactional contexts

#### 3. Query Operations

##### Basic Queries
```typescript
async findPartnerCompanyJoinedTongPlace(
  params: FindPartnerCompanyJoinToTongPlaceDto,
  queryRunner?: QueryRunner,
): Promise<PartnerCompany[]>
```
- Returns all partner companies associated with a specific construction site
- Includes full relationship loading with eager fetching

##### Pagination Support
```typescript
async findPartnerCompanyJoinedTongPlaceNotRelations(
  params: FindPartnerCompanyJoinToTongPlaceWithPageDto,
  queryRunner?: QueryRunner,
): Promise<PartnerCompanyJoinToTongPlace[]>
```
- Provides paginated results for large datasets
- Optimized for performance by excluding relationship loading

##### Soft Deletion Awareness
```typescript
async findPartnerCompanyJoinedTongPlaceWithDeleted(
  params: FindPartnerCompanyJoinToTongPlaceDto,
  queryRunner?: QueryRunner,
): Promise<PartnerCompany[]>
```
- Includes soft-deleted records for audit and recovery purposes
- Maintains alphabetical ordering by partner company name

#### 4. Permission and Role Integration
```typescript
async findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuard(
  params: findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuardDto,
): Promise<PartnerCompanyJoinToTongPlace[]>
```
- **Security Focus**: Designed for role-based access control validation
- **Bulk Operations**: Supports multiple construction site UUID checks
- **Performance Optimized**: Uses selective field queries for permission checks

#### 5. Search and Discovery
```typescript
async searchPartnerCompaniesForCreateApproveLineDto(
  paramsDto: SearchPartnerCompaniesForCreateApproveLineDto,
  queryRunner?: QueryRunner,
): Promise<{ partnerCompanies: PartnerCompany[]; totalCount: number }>
```
- **Advanced Search**: Supports keyword-based partner company discovery
- **Workflow Integration**: Designed for approval line creation workflows
- **Pagination**: Built-in pagination with configurable page sizes
- **Filtering**: Restricts results to companies associated with specific construction sites

## Business Logic and Rules

### Partnership Management
1. **Unique Partnerships**: Each partner company can join a construction site only once
2. **Bidirectional Relationships**: Both entities maintain references to the junction
3. **Cascade Operations**: Deletion of parent entities automatically removes joins
4. **Audit Trail**: Soft deletion preserves historical partnership data

### Access Control Integration
- Supports role-based permission checking for construction site access
- Validates partner company participation before granting site-specific permissions
- Integrates with the broader permission system for hierarchical access control

### Search and Discovery Rules
- Keyword search supports partial matching on partner company names
- Results are consistently ordered alphabetically for user experience
- Pagination uses consistent page size defaults across the application

## Integration Points

### With Partner Companies Module
- Imports `PartnerCompany` entity and related selection constants
- Maintains referential integrity through foreign key relationships
- Supports bulk operations on partner company datasets

### With TongPlaces Module
- Imports `TongPlace` entity and default selection configurations
- Enables construction site-centric queries and operations
- Maintains site-specific partnership tracking

### With Approval System
- Provides specialized search functionality for approval line creation
- Supports workflow processes requiring partner company selection
- Integrates with role-based approval hierarchies

### With Permission System
- Offers role validation methods for access control
- Supports multi-site permission checking
- Enables secure resource access based on partnership status

## Technical Specifications

### Database Schema Design
```sql
CREATE TABLE partner_company_join_to_tong_place (
  uuid VARCHAR(36) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  version INT DEFAULT 1,
  
  partnerCompanyUUID VARCHAR(36) NOT NULL,
  tongPlaceUUID VARCHAR(36) NOT NULL,
  
  PRIMARY KEY (partnerCompanyUUID, tongPlaceUUID),
  FOREIGN KEY (partnerCompanyUUID) REFERENCES partner_companies(uuid) ON DELETE CASCADE,
  FOREIGN KEY (tongPlaceUUID) REFERENCES tong_places(uuid) ON DELETE CASCADE,
  
  INDEX idx_tong_place_lookup (tongPlaceUUID),
  INDEX idx_partner_company_lookup (partnerCompanyUUID),
  INDEX idx_deleted_at (deleted_at)
);
```

### Query Selection Configurations
```typescript
// Standard operations
export const PartnerCompanyJoinToTongPlaceDefaultSelect = {
  uuid: true,
  tongPlace: true,
  partnerCompany: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
};

// Permission checking (optimized)
export const PartnerCompanyJoinToTongPlaceForCheckPermissionSelect = {
  tongPlace: true,
  partnerCompany: true,
  deletedAt: true,
};
```

### Data Transfer Objects

#### Creation DTO
```typescript
export class CreatePartnerCompanyJoinToTongPlaceDto {
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
```

#### Query DTOs
```typescript
export class FindPartnerCompanyJoinToTongPlaceDto {
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class FindPartnerCompanyJoinToTongPlaceWithPageDto extends PageNation {
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
```

## Performance Considerations

### Query Optimization Strategies
- **Selective Field Loading**: Uses specific selection constants to minimize data transfer
- **Index Utilization**: Database indexes on UUID columns for fast lookups
- **Lazy Loading**: Optional relationship loading based on operation requirements
- **Pagination**: Built-in pagination prevents large dataset performance issues

### Transaction Management
- **Optional Transactions**: All operations support both transactional and standalone execution
- **Concurrent Operations**: Uses Promise.all() for parallel entity fetching
- **Connection Pooling**: Leverages TypeORM's connection management for scalability

### Caching Considerations
- Entity-level caching opportunities for frequently accessed partnerships
- Query result caching for common search patterns
- Permission check result caching for performance-critical operations

## Error Handling Strategy

### Exception Types and Handling
```typescript
// Entity not found scenarios
throw new NotFoundException({
  message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
});

throw new NotFoundException({
  message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
});
```

### Validation Framework
- UUID format validation for all entity identifiers
- Required field validation using class-validator decorators
- Custom business rule validation in service methods

### Transaction Error Handling
- Automatic rollback on transaction failures
- Consistent error propagation across transaction boundaries
- Detailed error logging for debugging and monitoring

## Reconstruction Guidelines

### To Recreate This Module

#### 1. Entity Development
```bash
# Create junction entity with composite primary key
- Extend RemoBaseWIthOutPKParanoidEntity
- Define composite primary key (partnerCompanyUUID, tongPlaceUUID)
- Establish ManyToOne relationships with cascade deletion
- Support flexible typing (entity | string)
```

#### 2. Service Implementation
```bash
# Core service methods
- findPartnerCompanyAndTongPlace() for validation
- createPartnerCompanyJoinToTongPlace() for join creation
- Multiple query methods for different use cases
- Pagination and search functionality
- Role-based permission checking
```

#### 3. Controller Design
```bash
# REST API endpoints
- POST /partner-company-join-to-tong-place (creation)
- GET /partner-company-join-to-tong-place (queries)
- Support for query parameters and pagination
- Proper HTTP status codes and error responses
```

#### 4. Module Configuration
```bash
# NestJS module setup
- Register repository providers
- Import logging module
- Configure dependency injection
- Set up testing infrastructure
```

### Database Migration
```sql
-- Create table with composite primary key
-- Add foreign key constraints with cascade deletion
-- Create performance indexes
-- Consider soft deletion columns
```

### Performance Optimization
```bash
# Query optimization
- Implement selective field loading
- Add database indexes for common queries
- Consider caching strategies for frequent operations
- Optimize pagination queries
```

## Security Considerations

### Access Control
- UUID-based references prevent enumeration attacks
- Role-based permission integration for secure access
- Soft deletion maintains audit trail without exposing deleted data
- Transaction-safe operations prevent data consistency issues

### Input Validation
- Comprehensive UUID format validation
- Required field enforcement
- Business rule validation in service layer
- Protection against SQL injection through ORM

### Data Integrity
- Foreign key constraints ensure referential integrity
- Cascade deletion prevents orphaned records
- Soft deletion preserves audit history
- Transaction support for atomic operations

## Future Enhancement Opportunities

### Functional Enhancements
1. **Bulk Operations**: Add support for bulk partner company join operations
2. **Advanced Search**: Implement full-text search on partner company attributes
3. **Relationship Metadata**: Add additional fields like join date, status, or roles
4. **Notification System**: Integrate with notification system for partnership events

### Performance Improvements
1. **Query Caching**: Implement Redis-based caching for frequent queries
2. **Materialized Views**: Consider database views for complex aggregations
3. **Connection Optimization**: Optimize database connection pooling
4. **Async Processing**: Move heavy operations to background queues

### Integration Enhancements
1. **Event System**: Emit events for partnership creation/deletion
2. **Webhook Support**: Add webhook notifications for partnership changes
3. **External API**: Expose partnership data through external APIs
4. **Reporting Integration**: Connect with business intelligence systems

---

*This documentation represents the comprehensive analysis of the Partner Company Join to TongPlace module as implemented in the HongTong construction management system. The module serves as a critical foundation for multi-party collaboration in construction projects.*