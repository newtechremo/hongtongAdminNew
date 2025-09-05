# Partner Company Join To TongPlace Entity Documentation

## Overview

This module contains the TypeORM entity that represents the many-to-many relationship between partner companies (협력사) and tong places (현장) in the HongTong construction management system. The entity serves as a junction table that enables partner companies to participate in multiple construction sites while allowing each tong place to have multiple participating partner companies.

## Module Purpose

The entity module defines the core data model for managing partner company participation in construction projects. It provides:
1. **Relationship Management**: Many-to-many association between partner companies and tong places
2. **Data Integrity**: Foreign key constraints and referential integrity
3. **Audit Trail**: Soft deletion support with timestamp tracking
4. **API Integration**: Swagger documentation for entity structure

## Files Structure

```
entities/
└── partner-company-join-to-tong-place.entity.ts
```

## Technical Architecture

### Dependencies

#### External Dependencies
- `typeorm`: ORM decorators and types (`@Entity`, `@ManyToOne`, `@JoinColumn`, `@PrimaryColumn`)
- `@nestjs/swagger`: API documentation (`@ApiProperty`)

#### Internal Dependencies
- `../../../base/remoBaseEntity`: Base entity class (`RemoBaseWIthOutPKParanoidEntity`)
- `../../partner-companies/entities/partner-company.entity`: Partner company entity (`PartnerCompany`)
- `../../tong-places/entities/tong-place.entity`: Tong place entity (`TongPlace`)

### Framework Integration
- TypeORM entity with automatic table generation
- NestJS Swagger integration for API documentation
- Soft deletion support through paranoid entity pattern

## Entity Definition

### PartnerCompanyJoinToTongPlace Entity

**Table Name**: `partner_company_join_to_tong_place` (auto-generated from class name)

**Purpose**: Junction table representing the many-to-many relationship between partner companies and tong places

#### Inheritance Hierarchy
```typescript
PartnerCompanyJoinToTongPlace extends RemoBaseWIthOutPKParanoidEntity
```

**Base Class Features**:
- `uuid`: Unique identifier (inherited)
- `createdAt`: Record creation timestamp (inherited)
- `updatedAt`: Record modification timestamp (inherited)
- `deletedAt`: Soft deletion timestamp (inherited)
- No auto-generated primary key (`WithOutPK` pattern)

#### Primary Key Strategy

**Composite Primary Key**: Uses both foreign keys as compound primary key
- `partnerCompanyUUID`: References PartnerCompany.uuid
- `tongPlaceUUID`: References TongPlace.uuid

This design ensures:
- No duplicate relationships between the same partner company and tong place
- Efficient querying on either side of the relationship
- Database-level constraint enforcement

#### Relationship Definitions

##### 1. Partner Company Relationship

```typescript
@ManyToOne(
  () => PartnerCompany,
  (partnerCompany) => partnerCompany.partnerCompanyJoinToTongPlaceList,
  { onDelete: 'CASCADE' }
)
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'partnerCompanyUUID',
})
@PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
```

**Configuration**:
- **Type**: Many-to-One (many joins to one partner company)
- **Cascade**: CASCADE deletion (join removed when partner company deleted)
- **Foreign Key**: `partnerCompanyUUID` references `PartnerCompany.uuid`
- **Primary Key**: Part of composite primary key

**Business Logic**:
- When a partner company is deleted, all its tong place relationships are automatically removed
- Ensures referential integrity at database level
- Supports efficient queries by partner company

##### 2. Tong Place Relationship

```typescript
@ManyToOne(
  () => TongPlace,
  (tongPlace) => tongPlace.partnerCompanyJoinToTongPlaceList,
  { onDelete: 'CASCADE' }
)
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'tongPlaceUUID',
})
@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
tongPlace: TongPlace | (TongPlace & string) | string;
```

**Configuration**:
- **Type**: Many-to-One (many joins to one tong place)
- **Cascade**: CASCADE deletion (join removed when tong place deleted)
- **Foreign Key**: `tongPlaceUUID` references `TongPlace.uuid`
- **Primary Key**: Part of composite primary key

**Business Logic**:
- When a tong place is deleted, all partner company relationships are automatically removed
- Maintains data consistency across the system
- Enables efficient reverse lookups

#### Type Flexibility

Both relationship fields support multiple type patterns:
```typescript
PartnerCompany | (PartnerCompany & string) | string
```

**Type Options**:
1. **PartnerCompany**: Full entity object when loaded with relations
2. **PartnerCompany & string**: Intersection type for TypeORM compatibility
3. **string**: UUID string when only the reference is needed

This pattern provides:
- Flexibility in query optimization
- Support for both lazy and eager loading
- TypeScript type safety across different usage scenarios

## Database Schema

### Table Structure
```sql
CREATE TABLE partner_company_join_to_tong_place (
  partnerCompanyUUID UUID NOT NULL,
  tongPlaceUUID UUID NOT NULL,
  uuid UUID NOT NULL UNIQUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  PRIMARY KEY (partnerCompanyUUID, tongPlaceUUID),
  FOREIGN KEY (partnerCompanyUUID) REFERENCES partner_companies(uuid) ON DELETE CASCADE,
  FOREIGN KEY (tongPlaceUUID) REFERENCES tong_places(uuid) ON DELETE CASCADE
);
```

### Indexes
- **Primary Index**: Composite key (partnerCompanyUUID, tongPlaceUUID)
- **Unique Index**: uuid field
- **Foreign Key Indexes**: Automatic indexes on foreign key columns

### Constraints
- **Primary Key**: Ensures unique relationships
- **Foreign Keys**: Maintains referential integrity
- **Cascade Delete**: Automatic cleanup when parent entities deleted

## Business Logic Integration

### Many-to-Many Relationship Model

**Partner Company Perspective**:
- One partner company can participate in multiple tong places
- Enables contractors to work on multiple construction sites
- Supports business growth and resource allocation

**Tong Place Perspective**:
- One tong place can have multiple partner companies
- Allows multiple contractors on a single construction project
- Facilitates complex project management structures

### Soft Deletion Support

**Paranoid Entity Pattern**:
- Records are marked as deleted rather than physically removed
- `deletedAt` timestamp indicates when relationship was ended
- Enables audit trails and data recovery
- Supports business requirements for historical data

**Query Implications**:
- Default queries exclude soft-deleted records
- `withDeleted: true` option includes soft-deleted records
- Supports compliance and auditing requirements

### Access Control Integration

**Permission Context**:
- Join relationships determine access permissions
- Partner companies only access tong places they're joined to
- Supports multi-tenant security model
- Enables role-based access control

## API Documentation Integration

### Swagger Annotations

Both relationship fields include comprehensive API documentation:
```typescript
@ApiProperty({
  description: `협력사`,
  required: true,
  nullable: false,
  type: () => PartnerCompany,
})
```

**Documentation Features**:
- Korean business descriptions for domain context
- Required/nullable status for API consumers
- Type references for nested object structure
- Automatic schema generation for OpenAPI

## Technical Specifications

### Performance Considerations

**Query Optimization**:
- Composite primary key enables efficient lookups
- Foreign key indexes support fast joins
- Minimal data structure reduces storage overhead

**Relationship Loading**:
- Supports both lazy and eager loading strategies
- Type flexibility enables query optimization
- Relation configuration allows selective loading

### Data Integrity

**Constraint Enforcement**:
- Database-level foreign key constraints
- Cascade deletion prevents orphaned records
- Composite primary key prevents duplicates

**Audit Trail**:
- Timestamp tracking for all changes
- Soft deletion preserves historical data
- UUID-based entity identification

## Reconstruction Guidelines

### Entity Modifications

**Adding Fields**:
1. **Database Migration**: Create migration for new columns
2. **Entity Update**: Add field with appropriate TypeORM decorators
3. **API Documentation**: Include Swagger annotations
4. **Service Updates**: Modify service layer to handle new fields

**Relationship Changes**:
1. **Impact Analysis**: Assess effect on existing relationships
2. **Migration Strategy**: Plan database schema changes
3. **Code Updates**: Modify related entities and services
4. **Testing**: Validate relationship integrity

### Performance Tuning

**Index Optimization**:
- Analyze query patterns to identify needed indexes
- Consider composite indexes for common query combinations
- Monitor query performance and adjust as needed

**Relationship Loading**:
- Evaluate lazy vs eager loading based on usage patterns
- Implement selective relation loading for large datasets
- Consider caching strategies for frequently accessed relationships

### Best Practices

**Entity Design**:
- Maintain minimal entity structure for performance
- Use appropriate cascade options for data integrity
- Implement soft deletion for audit requirements
- Follow consistent naming conventions

**Type Safety**:
- Utilize TypeScript's strict type checking
- Implement proper type guards for entity access
- Use discriminated unions for different loading scenarios

## Domain Terminology

- **TongPlace**: Construction site or workplace (현장)
- **PartnerCompany**: Third-party contractor organization (협력사)
- **Join**: Many-to-many relationship representing participation
- **Junction Table**: Database table representing many-to-many relationships
- **Cascade Delete**: Automatic deletion of related records
- **Soft Delete**: Marking records as deleted without physical removal
- **Composite Primary Key**: Primary key composed of multiple fields

## Related Components

### Direct Dependencies
- **PartnerCompany Entity**: `../../partner-companies/entities/partner-company.entity.ts`
- **TongPlace Entity**: `../../tong-places/entities/tong-place.entity.ts`
- **Base Entity**: `../../../base/remoBaseEntity.ts`

### Integration Points
- **Service Layer**: `../partner-company-join-to-tong-place.service.ts`
- **DTOs**: `../dto/` for API contracts
- **Constants**: `../constants/` for query optimization
- **Controllers**: `../partner-company-join-to-tong-place.controller.ts`

### Database Relationships
- **Partner Companies**: One-to-many inverse relationship
- **Tong Places**: One-to-many inverse relationship
- **Permission Systems**: Referenced by access control logic
- **Audit Systems**: Used for compliance and tracking

This entity is fundamental to the HongTong system's multi-tenant architecture and enables the complex business relationships required for construction project management.