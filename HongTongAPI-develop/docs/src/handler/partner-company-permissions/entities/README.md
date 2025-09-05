# Partner Company Permissions Entities

## Overview
The `partner-company-permissions/entities` folder contains the TypeORM entity definition for managing permissions between users and partner companies (협력사) in the HongTong construction management system. This P1 core business functionality implements the database model for role-based access control within partner company contexts.

## Component Purpose
This entity layer defines the database structure for:
- User permissions within partner company contexts
- Role-based access control for partner company operations
- Team and job title assignments within partner companies
- Permission states and provider tracking

## Entity Analysis

### partner-company-permission.entity.ts

**Purpose**: Defines the database schema for partner company permissions with composite primary keys

**Architecture**:
```typescript
@Entity()
export class PartnerCompanyPermission extends HongTongPermissionEntity {
  // Primary Keys (Composite)
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  
  @PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
  
  // Optional Team Assignment
  @ManyToOne(() => Team)
  team: Team;
  
  // Permission Provider
  @ManyToOne(() => User)
  provider: User;
}
```

## Technical Architecture

### Inheritance Structure
The entity extends `HongTongPermissionEntity` from the base system, inheriting:

**From HongTongPermissionEntity** (`src/base/hongTongBaseEntity.ts:39-72`):
- `state: PERMISSION_STATE` - Permission approval state (REQUESTED, ALLOWED, DISALLOWED)
- `role: TRole` - User role within the permission context (OWNER, CO_OWNER, MANAGER, etc.)
- `jobTitle: JobTitle` - Job title/position assignment via ManyToOne relationship

**From RemoBaseWIthOutPKParanoidEntity** (inherited through HongTongPermissionEntity):
- Standard audit fields (createdAt, updatedAt, deletedAt)
- UUID identifier
- Soft delete functionality

### Primary Key Strategy
The entity uses a **composite primary key** pattern:
1. `userUUID` - The user receiving permissions
2. `partnerCompanyUUID` - The partner company context
3. `role` - The specific role (inherited from base entity)

This design ensures one permission record per user-partnercompany-role combination, allowing users to have multiple roles within the same partner company.

### Relationship Mappings

#### Core Relationships
1. **User (Permission Target)**
   ```typescript
   @ManyToOne(() => User, (user) => user.userPartnerCompanyPermissionList, {
     onDelete: 'CASCADE',
   })
   @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
   user: User | (User & string) | string;
   ```
   - **Cascade Delete**: Permission is removed when user is deleted
   - **Bidirectional**: Links to `user.userPartnerCompanyPermissionList`
   - **Flexible Typing**: Supports User entity, User with string, or pure string

2. **Partner Company (Permission Context)**
   ```typescript
   @ManyToOne(() => PartnerCompany, (partnerCompany) => partnerCompany.partnerCompanyPermissionList, {
     onDelete: 'CASCADE'
   })
   @PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
   partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
   ```
   - **Cascade Delete**: Permission is removed when partner company is deleted
   - **Bidirectional**: Links to `partnerCompany.partnerCompanyPermissionList`

3. **Team Assignment (Optional)**
   ```typescript
   @ManyToOne(() => Team)
   @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
   team: Team;
   ```
   - **Optional Assignment**: Users can be assigned to specific teams within partner companies
   - **UUID Reference**: Uses team UUID for foreign key relationship

4. **Permission Provider (Auditing)**
   ```typescript
   @ManyToOne(() => User, (user) => user.providerPartnerCompanyPermissionList)
   @JoinColumn({ referencedColumnName: 'uuid', name: 'providerUUID' })
   provider: User;
   ```
   - **Audit Trail**: Tracks who granted the permission
   - **Bidirectional**: Links to `user.providerPartnerCompanyPermissionList`
   - **No Cascade**: Provider deletion doesn't affect permissions

#### Inherited Relationships
From `HongTongPermissionEntity`:
- **JobTitle**: Links to job titles/positions for role definition

### Database Schema Design

#### Table Structure
```sql
CREATE TABLE partner_company_permission (
  -- Composite Primary Key
  userUUID UUID NOT NULL,
  partnerCompanyUUID UUID NOT NULL,
  role VARCHAR NOT NULL,
  
  -- Permission State (from base)
  state ENUM('REQUESTED', 'ALLOWED', 'DISALLOWED') DEFAULT 'REQUESTED',
  
  -- Optional Assignments
  teamUUID UUID NULL,
  jobTitleUUID UUID NULL,
  providerUUID UUID NULL,
  
  -- Audit Fields (from base)
  uuid UUID UNIQUE,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  PRIMARY KEY (userUUID, partnerCompanyUUID, role),
  FOREIGN KEY (userUUID) REFERENCES users(uuid) ON DELETE CASCADE,
  FOREIGN KEY (partnerCompanyUUID) REFERENCES partner_companies(uuid) ON DELETE CASCADE,
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid),
  FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid),
  FOREIGN KEY (providerUUID) REFERENCES users(uuid)
);
```

#### Index Strategy
- **Primary Index**: Composite key (userUUID, partnerCompanyUUID, role)
- **Foreign Key Indexes**: Automatic indexes on all foreign key columns
- **Soft Delete Index**: Index on deletedAt for soft delete queries

## Business Logic Implementation

### Permission States
The entity supports the complete permission lifecycle through inherited PERMISSION_STATE:

1. **REQUESTED**: Initial state when permission is requested
2. **ALLOWED**: Approved and active permission
3. **DISALLOWED**: Rejected or revoked permission

### Role-Based Access Control
Supports hierarchical role system:
- **OWNER**: Highest level access within partner company
- **CO_OWNER**: Shared ownership responsibilities
- **MANAGER**: Management level access
- **COMMON_MEMBER**: Basic user access

### Team Organization
- Users can be assigned to specific teams within partner companies
- Team assignment is optional (nullable)
- Supports organizational hierarchy within partner companies

### Permission Provenance
- Tracks who granted each permission via `provider` relationship
- Enables audit trails and accountability
- Supports permission management workflows

## Integration Points

### User Management
- **Bidirectional Relationship**: Users maintain lists of their partner company permissions
- **Cascade Deletion**: User deletion removes all their partner company permissions
- **Permission Tracking**: Users can track both received and granted permissions

### Partner Company Management
- **Permission Lists**: Partner companies maintain lists of all user permissions
- **Cascade Deletion**: Partner company deletion removes all associated permissions
- **Access Control**: Permissions control access to partner company resources

### Team Management
- **Optional Assignment**: Users can be assigned to teams within partner companies
- **Organizational Structure**: Supports complex organizational hierarchies
- **Team-Based Access**: Enables team-specific permission management

### Job Title System
- **Role Definition**: Job titles provide specific role definitions within permissions
- **Hierarchy Support**: Supports job title hierarchies for access control
- **Professional Classification**: Links to standard job title classifications

## Data Consistency and Integrity

### Referential Integrity
- **Foreign Key Constraints**: All relationships enforced at database level
- **Cascade Policies**: Appropriate cascade behaviors for data cleanup
- **UUID References**: Consistent UUID-based referencing across relationships

### Soft Delete Support
- **Paranoid Entity**: Inherits soft delete functionality from base entity
- **Historical Preservation**: Deleted permissions preserved for audit purposes
- **Restoration Capability**: Soft-deleted permissions can be restored

### Composite Key Constraints
- **Unique Combinations**: Ensures one permission per user-partnercompany-role combination
- **Role Multiplicity**: Allows users to have multiple roles within same partner company
- **Data Deduplication**: Prevents duplicate permission records

## Performance Considerations

### Query Optimization
- **Composite Primary Key**: Optimized for user-partnercompany-role lookups
- **Foreign Key Indexes**: Fast joins with related entities
- **Soft Delete Queries**: Efficient handling of active/deleted permission filtering

### Relationship Loading
- **Lazy Loading**: Related entities loaded on demand
- **Join Strategies**: Optimized join patterns for complex queries
- **Batch Loading**: Support for batch loading of related permissions

## Dependencies (Internal)
- `../../../base/hongTongBaseEntity`: Base permission entity inheritance
- `../../users/entities/user.entity`: User entity for relationships
- `../../partner-companies/entities/partner-company.entity`: Partner company entity
- `../../teams/entities/team.entity`: Team assignment support
- `../../job-titles/entities/job-title.entity`: Job title relationships (inherited)

## Dependencies (External)
- `typeorm`: Database ORM functionality
- `@nestjs/swagger`: API documentation decorators

## Reconstruction Guidelines

### Entity Modifications
1. **Field Additions**: Add new fields as nullable columns initially
2. **Relationship Changes**: Use database migrations for relationship modifications
3. **Index Optimization**: Add indexes for new query patterns
4. **Backward Compatibility**: Maintain compatibility with existing data

### Permission Model Extensions
1. **New Permission Types**: Extend role enum for new permission types
2. **Additional Metadata**: Add fields for permission-specific metadata
3. **Temporal Permissions**: Consider time-based permission validity
4. **Resource-Specific Permissions**: Add resource-level permission granularity

### Performance Optimization
1. **Query Analysis**: Monitor query performance and add indexes as needed
2. **Relationship Optimization**: Optimize join strategies for common queries
3. **Caching Strategy**: Implement permission caching for frequently accessed permissions
4. **Batch Operations**: Optimize bulk permission operations

### Data Migration Strategies
1. **Schema Evolution**: Plan migration scripts for schema changes
2. **Data Transformation**: Handle data format changes during migrations
3. **Permission Inheritance**: Implement permission inheritance patterns
4. **Legacy Support**: Maintain support for legacy permission formats

✅ **Created documentation**: ./docs/src/handler/partner-company-permissions/entities/README.md