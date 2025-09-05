# TongPlace Teams Entities Documentation

## Overview
The `src/handler/tong-place-teams/entities` folder contains the TypeORM entity definitions for managing team assignments within TongPlace (현장) contexts. This P2 supporting functionality module provides the data model for associating teams with specific work sites in the 현장통 (HongTong) construction management system.

## Component Purpose
This entity folder serves as the data persistence layer for TongPlace-Team relationships, enabling:
- **Team Assignment**: Linking teams to specific work sites (TongPlace)
- **Hierarchical Management**: Supporting organizational structure within work sites
- **Cascade Operations**: Automatic cleanup when parent entities are deleted
- **Relational Integrity**: Maintaining consistent relationships between teams and work sites

## Technical Architecture

### Entity Structure
```typescript
@Entity()
export class TongPlaceTeam extends RemoBaseParanoidEntity
```

### Database Schema
- **Table**: `tong_place_teams` (auto-generated from entity name)
- **Primary Key**: Inherited from `RemoBaseParanoidEntity` (id, uuid)
- **Soft Delete**: Supported via paranoid entity pattern
- **Timestamps**: Automatic createdAt/updatedAt tracking

### Core Fields
| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| tongPlaceUUID | string (uuid) | Reference to TongPlace | nullable: true |
| team | Team | One-to-one relationship | CASCADE delete |
| tongPlace | TongPlace | Many-to-one relationship | CASCADE delete |

## Dependencies

### Internal Dependencies
- `RemoBaseParanoidEntity` - Base entity with soft delete functionality
- `Team` entity from `../../teams/entities/team.entity`
- `TongPlace` entity from `../../tong-places/entities/tong-place.entity`

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `typeorm` - ORM entity decorators and relationships

## Entity Implementation Analysis

### File: tong-place-team.entity.ts

#### Entity Definition
```typescript
@Entity()
export class TongPlaceTeam extends RemoBaseParanoidEntity {
  @Column({ type: 'uuid', nullable: true })
  tongPlaceUUID: string;
  
  @OneToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;
  
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceTeamList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: Promise<TongPlace>;
}
```

#### Relationship Patterns
1. **One-to-One with Team**: Each TongPlaceTeam record links to exactly one Team
2. **Many-to-One with TongPlace**: Multiple teams can be assigned to one TongPlace
3. **Cascade Deletes**: Both relationships use CASCADE for data integrity
4. **Promise-based Loading**: TongPlace relationship uses Promise for lazy loading

#### API Documentation
All fields are properly documented with `@ApiProperty` decorators:
- Korean descriptions for business context
- Required/nullable specifications
- Type information for Swagger generation

## Business Logic and Rules

### Team Assignment Rules
1. **One Team Per Assignment**: Each TongPlaceTeam record represents a single team assignment
2. **Cascade Management**: When a TongPlace or Team is deleted, assignments are automatically removed
3. **UUID References**: Uses UUID-based foreign key relationships for scalability
4. **Soft Delete Support**: Inherits paranoid pattern for data recovery capabilities

### Data Integrity Constraints
- **Foreign Key Constraints**: Enforced via TypeORM relationships
- **Cascade Operations**: Automatic cleanup on parent entity deletion
- **Nullable UUID**: tongPlaceUUID can be null during entity creation
- **Unique Constraints**: Likely enforced at service layer for team-tongPlace combinations

## Integration Points

### Controller Layer
- Used in TongPlace team management endpoints
- Supports team assignment/unassignment operations
- Provides team listing within TongPlace contexts

### Service Layer
- Integrated with TeamsService for team operations
- Used in TongPlace creation workflows
- Supports team search and filtering within work sites

### Related Entities
- **Team**: Core team entity with business details
- **TongPlace**: Work site entity with team collections
- **ContractorTeam**: Similar pattern for contractor-specific teams
- **PartnerCompanyTeam**: Similar pattern for partner company teams

## Database Migration Considerations

### Migration Strategy
- Entity will generate `tong_place_teams` table
- Foreign key constraints to `teams` and `tong_places` tables
- Indexes on UUID columns for performance
- Cascade delete constraints at database level

### Performance Optimization
- Index on `tongPlaceUUID` for efficient team lookups
- Index on `teamUUID` for reverse lookups
- Composite index on (tongPlaceUUID, teamUUID) for uniqueness

## Testing Requirements

### Unit Tests
- Entity creation and validation
- Relationship loading and lazy evaluation
- Cascade delete behavior
- Soft delete functionality

### Integration Tests
- Team assignment workflows
- TongPlace team listing operations
- Cross-entity cascade operations
- Database constraint validation

## Security Considerations

### Data Protection
- UUID-based references prevent enumeration attacks
- Soft delete preserves audit trail
- Cascade operations maintain referential integrity
- No sensitive data stored in entity

### Access Control
- Entity accessed through authenticated endpoints
- Role-based access via guards in controller layer
- Team assignments require appropriate permissions

## Technical Specifications

### Entity Inheritance
- Extends `RemoBaseParanoidEntity`
- Inherits: id, uuid, createdAt, updatedAt, deletedAt
- Provides: soft delete, versioning, audit trail

### TypeORM Configuration
- Automatic table generation
- Relationship eager/lazy loading
- Transaction support
- Connection pooling compatibility

### API Integration
- Swagger documentation generation
- DTO validation support
- Response type definitions
- Error handling integration

## Reconstruction Guidelines

### Entity Recreation Steps
1. **Base Setup**: Extend RemoBaseParanoidEntity
2. **Core Fields**: Add tongPlaceUUID column
3. **Relationships**: Define OneToOne with Team, ManyToOne with TongPlace
4. **Join Columns**: Configure proper foreign key references
5. **Cascade Operations**: Set CASCADE delete on both relationships
6. **Documentation**: Add ApiProperty decorators with Korean descriptions

### Database Schema
```sql
CREATE TABLE tong_place_teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) NOT NULL UNIQUE,
  tongPlaceUUID VARCHAR(36),
  teamUUID VARCHAR(36),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  FOREIGN KEY (tongPlaceUUID) REFERENCES tong_places(uuid) ON DELETE CASCADE,
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid) ON DELETE CASCADE,
  INDEX idx_tongplace_uuid (tongPlaceUUID),
  INDEX idx_team_uuid (teamUUID)
);
```

### Required Imports
```typescript
import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { Team } from '../../teams/entities/team.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
```

This entity follows established patterns in the codebase and provides essential functionality for managing team assignments within TongPlace contexts, supporting the broader organizational structure of the 현장통 construction management system.