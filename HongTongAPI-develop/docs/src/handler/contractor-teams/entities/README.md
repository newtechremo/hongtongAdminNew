# Contractor Teams Entities Documentation

## Component Overview

**Path**: `./src/handler/contractor-teams/entities`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Contractor Team Management  

The contractor-teams entities module defines the core data model for contractor team associations within the현장통 (HongTong) system. This module establishes the database schema and object-relational mapping for managing relationships between contractors and teams, supporting the organizational structure of construction projects.

## Purpose and Functionality

This entities module serves as the foundational data layer for contractor team management, providing:

1. **Relationship Modeling**: Defines the many-to-one relationship between contractors and teams
2. **Data Persistence**: Enables storage and retrieval of contractor-team associations
3. **Referential Integrity**: Maintains data consistency through foreign key constraints
4. **Audit Trail**: Supports soft deletion and timestamp tracking for data governance
5. **API Integration**: Provides schema for API response generation and documentation

## Technical Architecture

### Module Structure
```
entities/
└── contractor-team.entity.ts    # ContractorTeam entity definition
```

### Dependencies

#### Internal Dependencies
- `../../teams/entities/team.entity` - Team entity for relationship mapping
- `../../contractors/entities/contractor.entity` - Contractor entity for relationship mapping
- `../../../base/remoBaseEntity` - Base entity class with common functionality

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators (ApiProperty)
- `typeorm` - ORM decorators and types (Entity, Column, ManyToOne, OneToOne, JoinColumn)

## Core Implementation Details

### contractor-team.entity.ts

**Purpose**: Defines the ContractorTeam entity representing the association between contractors and teams.

**Inheritance**: Extends `RemoBaseParanoidEntity`
- Inherits: id, uuid, createdAt, updatedAt, deletedAt fields
- Provides: Soft deletion support and audit trail functionality

#### Entity Structure

**Database Table**: `contractor_teams` (auto-generated from entity name)

**Fields**:
```typescript
contractorUUID: string  // Foreign key to Contractor entity
```

**Relationships**:
```typescript
team: Team              // One-to-One relationship with Team entity
contractor: Promise<Contractor>  // Many-to-One relationship with Contractor entity
```

#### Relationship Definitions

##### Team Relationship (One-to-One)
```typescript
@OneToOne(() => Team, { onDelete: 'CASCADE' })
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'teamUUID',
})
team: Team;
```

**Characteristics**:
- **Type**: One-to-One relationship
- **Cascade**: DELETE CASCADE ensures referential integrity
- **Join Column**: Uses Team's UUID for foreign key relationship
- **Database Column**: `teamUUID` stores the relationship

##### Contractor Relationship (Many-to-One)
```typescript
@ManyToOne(() => Contractor, (contractor) => contractor.contractorTeamList, {
  onDelete: 'CASCADE',
})
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'contractorUUID',
})
contractor: Promise<Contractor>;
```

**Characteristics**:
- **Type**: Many-to-One relationship (multiple teams per contractor)
- **Cascade**: DELETE CASCADE maintains data integrity
- **Lazy Loading**: Promise-based lazy loading for performance optimization
- **Bidirectional**: References `contractor.contractorTeamList` for reverse relationship
- **Join Column**: Uses Contractor's UUID for foreign key relationship

#### API Documentation
- **Swagger Integration**: Complete ApiProperty decorators for all fields
- **Type Information**: Provides type references for API documentation generation
- **Field Descriptions**: Korean language descriptions for business context

## Business Logic and Rules

### Relationship Constraints
1. **Team Association**: Each ContractorTeam must be associated with exactly one Team
2. **Contractor Association**: Multiple teams can be associated with a single contractor
3. **Unique Constraints**: System should prevent duplicate team-contractor associations
4. **Cascade Deletion**: Deleting a contractor or team removes associated ContractorTeam records

### Data Integrity Rules
1. **Referential Integrity**: Foreign key constraints ensure referenced entities exist
2. **Soft Deletion**: Paranoid deletion preserves data for audit purposes
3. **Timestamp Tracking**: Automatic tracking of creation and modification times
4. **UUID Constraints**: UUID fields must reference valid existing entities

### Performance Considerations
1. **Lazy Loading**: Contractor relationship uses Promise-based lazy loading
2. **Index Optimization**: Foreign key fields automatically indexed by database
3. **Query Optimization**: Relationship definitions support efficient JOIN operations

## Integration Points

### With Other Components

#### Teams Domain Integration
- **Entity Relationship**: Direct One-to-One relationship with Team entity
- **Cascade Operations**: Team deletion automatically removes ContractorTeam associations
- **Data Consistency**: Maintains referential integrity with teams table

#### Contractors Domain Integration
- **Entity Relationship**: Many-to-One relationship supporting multiple teams per contractor
- **Bidirectional Mapping**: Contractor entity includes `contractorTeamList` property
- **Performance**: Promise-based lazy loading optimizes contractor data retrieval

#### Base Entity Integration
- **Inheritance**: Leverages RemoBaseParanoidEntity for common functionality
- **Audit Trail**: Automatic timestamp and soft deletion support
- **UUID Generation**: Inherits UUID generation and management
- **Database Operations**: Inherits save(), delete(), and other common operations

### Database Integration
- **Table Generation**: TypeORM automatically generates database table schema
- **Index Creation**: Foreign key relationships create appropriate database indexes
- **Constraint Management**: Database-level foreign key constraints ensure data integrity
- **Migration Support**: Entity changes can be managed through TypeORM migrations

## Technical Specifications

### Database Schema
```sql
CREATE TABLE contractor_teams (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  contractorUUID VARCHAR(36) NOT NULL,
  teamUUID VARCHAR(36) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  FOREIGN KEY (contractorUUID) REFERENCES contractors(uuid) ON DELETE CASCADE,
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid) ON DELETE CASCADE,
  INDEX idx_contractor_teams_contractor (contractorUUID),
  INDEX idx_contractor_teams_team (teamUUID)
);
```

### TypeORM Configuration
- **Entity Decorator**: `@Entity()` marks class as database entity
- **Column Types**: UUID columns using 'uuid' type with nullable: true
- **Relationship Mapping**: Proper foreign key and join column configuration
- **Cascade Options**: DELETE CASCADE for data consistency
- **Lazy Loading**: Promise-based loading for contractor relationship

### API Response Structure
```typescript
{
  id: number,
  uuid: string,
  contractorUUID: string,
  createdAt: Date,
  updatedAt: Date,
  deletedAt: Date | null,
  team: {
    // Team entity fields
  },
  contractor: {
    // Contractor entity fields (when loaded)
  }
}
```

## Usage Examples

### Entity Creation
```typescript
const contractorTeam = new ContractorTeam();
contractorTeam.team = existingTeam;
contractorTeam.contractor = Promise.resolve(existingContractor);
await contractorTeam.save();
```

### Repository Operations
```typescript
// Find with relationships
const contractorTeam = await contractorTeamRepository.findOne({
  where: { uuid: contractorTeamUUID },
  relations: ['team', 'contractor']
});

// Find by contractor
const teams = await contractorTeamRepository.find({
  where: { contractorUUID },
  relations: ['team']
});
```

### Service Layer Integration
```typescript
// Create association
const contractorTeam = this.contractorTeamsRepository.create();
contractorTeam.team = team;
contractorTeam.contractor = Promise.resolve(contractor);
await contractorTeam.save();
```

## Reconstruction Guidelines

### Entity Modifications
1. **Schema Changes**: Update entity fields and run TypeORM migrations
2. **Relationship Changes**: Modify relationship decorators and update related entities
3. **Validation**: Add field validation using class-validator decorators
4. **Documentation**: Update ApiProperty decorators for API documentation

### Performance Optimization
1. **Index Management**: Add database indexes for frequently queried fields
2. **Lazy Loading**: Use Promise-based relationships for large related entities
3. **Query Optimization**: Implement custom repository methods for complex queries
4. **Caching**: Consider caching strategies for frequently accessed data

### Data Migration
1. **Backward Compatibility**: Ensure entity changes don't break existing data
2. **Migration Scripts**: Create TypeORM migration scripts for schema changes
3. **Data Validation**: Validate existing data compatibility with new constraints
4. **Testing**: Thoroughly test migration scripts in development environments

## Domain Context

Within the contractor team management domain, this entity serves as:

1. **Organizational Structure**: Enables flexible team-contractor organizational patterns
2. **Project Management**: Supports assignment of contractors to specific project teams
3. **Resource Allocation**: Facilitates tracking and management of contractor resources
4. **Reporting Foundation**: Provides data foundation for team composition and contractor assignment reporting

### Business Impact
- **Operational Flexibility**: Supports dynamic team composition changes
- **Resource Tracking**: Enables accurate contractor resource allocation tracking
- **Project Organization**: Supports complex project organizational structures
- **Audit Capability**: Maintains historical record of team-contractor associations

## Dependencies Integration

### TypeORM Integration
- Leverages TypeORM decorators for database mapping
- Supports automatic schema generation and migration
- Provides type-safe database operations
- Integrates with NestJS dependency injection

### Base Entity Framework
- Inherits common entity functionality from base classes
- Maintains consistency with other system entities
- Supports standard audit trail and soft deletion patterns
- Provides UUID-based entity identification

### Swagger Documentation
- Enables automatic API documentation generation
- Provides type information for client code generation
- Supports interactive API testing and exploration
- Maintains API contract consistency

This entity module demonstrates the system's approach to data modeling, emphasizing referential integrity, performance optimization, and comprehensive audit capabilities while supporting flexible contractor team organizational patterns.