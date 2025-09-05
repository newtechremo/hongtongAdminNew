# Partner Company Teams Module

## Overview

The Partner Company Teams module manages the association between partner companies (협력사) and teams (팀) in the HongTong construction site management system. This module implements a many-to-one relationship where multiple teams can belong to a single partner company, enabling efficient team organization within partner companies.

## Component Purpose

This module serves as a junction/relationship handler that:
- Links teams to specific partner companies
- Provides team counting functionality for partner companies
- Manages team creation within partner company context
- Implements transaction-safe operations for relationship management

## Technical Architecture

### Module Structure
```
partner-company-teams/
├── constants/
│   └── partner-company-team.relation-select.ts  # Query selection constants
├── dto/
│   └── create-partner-company-team.dto.ts        # Data transfer objects
├── entities/
│   └── partner-company-team.entity.ts           # TypeORM entity definition
├── responses/
│   └── partner-company-team.success.response.ts # API response types
├── partner-company-teams.module.ts              # NestJS module definition
├── partner-company-teams.provider.ts            # Repository provider
├── partner-company-teams.service.ts             # Business logic
└── partner-company-teams.service.spec.ts        # Unit tests
```

### Entity Design

#### PartnerCompanyTeam Entity
```typescript
@Entity()
export class PartnerCompanyTeam extends RemoBaseParanoidEntity {
  @Column({ type: 'uuid', nullable: true })
  partnerCompanyUUID: string;

  @OneToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;

  @ManyToOne(() => PartnerCompany, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  partnerCompany: Promise<PartnerCompany>;
}
```

**Key Characteristics:**
- Extends `RemoBaseParanoidEntity` for soft deletion support
- One-to-One relationship with Team (each team belongs to one partner company)
- Many-to-One relationship with PartnerCompany (partner company can have multiple teams)
- Uses UUID-based foreign key relationships
- CASCADE deletion to maintain referential integrity
- Promise-based lazy loading for partnerCompany relationship

## Dependencies

### Internal Dependencies
- `RemoBaseParanoidEntity` - Base entity with soft deletion
- `Team` entity from teams module
- `PartnerCompany` entity from partner-companies module
- `RemoLoggerModule` for logging capabilities
- Provider constants from `ProvideConstants`

### External Dependencies
- `@nestjs/common` - NestJS core decorators and interfaces
- `typeorm` - ORM for database operations
- `@nestjs/swagger` - API documentation support
- `class-validator` - DTO validation

## Core Implementation Details

### Service Methods

#### findRelation()
```typescript
async findRelation(
  teamUUID: string,
  partnerCompanyUUID: string,
  queryRunner?: QueryRunner,
): Promise<{ team: Team; partnerCompany: PartnerCompany }>
```
- Validates existence of both team and partner company
- Supports transaction context via optional QueryRunner
- Throws `NotFoundException` if either entity is not found
- Returns validated entities for further operations

#### createPartnerCompanyTeam()
```typescript
async createPartnerCompanyTeam(
  params: CreatePartnerCompanyTeamDto,
  queryRunner?: QueryRunner,
)
```
- Creates new partner company team relationship
- Validates related entities existence via `findRelation()`
- Supports both transaction and non-transaction contexts
- Uses Promise.resolve() for lazy-loaded partner company relationship

#### getTeamCount()
```typescript
async getTeamCount(partnerCompanyUUID: string, queryRunner?: QueryRunner)
```
- Counts teams associated with a specific partner company
- Supports transaction context
- Uses optimized count query with specific field selection
- Excludes soft-deleted records

### Data Transfer Objects

#### CreatePartnerCompanyTeamDto
```typescript
export class CreatePartnerCompanyTeamDto {
  @IsUUID(4)
  @IsString()
  teamUUID: string;

  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}
```

#### CreatePartnerCompanyTeamBodyDto
```typescript
export class CreatePartnerCompanyTeamBodyDto extends CreateTeamBodyDto {
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}
```
- Extends `CreateTeamBodyDto` for team creation within partner company context
- Includes partner company UUID for association

## Business Logic and Rules

### Relationship Management
1. **One Team per Partner Company**: Each team can only belong to one partner company (OneToOne relationship)
2. **Multiple Teams per Partner Company**: Partner companies can have multiple teams (ManyToOne relationship)
3. **Cascade Deletion**: When a partner company or team is deleted, related associations are automatically removed
4. **Soft Deletion**: Uses paranoid deletion pattern to maintain data integrity

### Validation Rules
- Team UUID must be valid v4 UUID format
- Partner Company UUID must be valid v4 UUID format
- Both team and partner company must exist before creating relationship
- Duplicate relationships are prevented by database constraints

### Transaction Support
- All operations support optional QueryRunner for transaction context
- Enables atomic operations across multiple entities
- Maintains data consistency during complex operations

## Integration Points

### With Teams Module
- Imports `Team` entity and related DTOs
- Uses `TeamDefaultSelect` for optimized queries
- Extends `CreateTeamBodyDto` for team creation within partner company context

### With Partner Companies Module
- Imports `PartnerCompany` entity
- References `PartnerCompanyDefaultSuccessResponse` for API responses
- Maintains foreign key relationship via `partnerCompanyUUID`

### With Database Layer
- Uses TypeORM repository pattern
- Implements provider-based dependency injection
- Supports both standalone and transaction-managed operations

## Technical Specifications

### Database Schema
```sql
CREATE TABLE partner_company_team (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  version INT DEFAULT 1,
  partnerCompanyUUID VARCHAR(36),
  teamUUID VARCHAR(36),
  
  FOREIGN KEY (partnerCompanyUUID) REFERENCES partner_companies(uuid) ON DELETE CASCADE,
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid) ON DELETE CASCADE,
  UNIQUE KEY unique_team_partner (teamUUID, partnerCompanyUUID)
);
```

### API Response Structure
```typescript
export class PartnerCompanyTeamDefaultSuccessResponse {
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
  team: BaseTeamResponse;
}
```

### Repository Configuration
- Uses factory pattern for repository injection
- Configured via `partnerCompanyTeamsProvider`
- Integrates with global DataSource

## Performance Considerations

### Query Optimization
- Uses selective field queries to minimize data transfer
- Implements Promise-based lazy loading for related entities
- Optimized count queries for team counting operations

### Transaction Management
- Supports QueryRunner for transaction context
- Enables bulk operations within single transaction
- Maintains consistency across related entity operations

## Error Handling

### Exception Types
- `NotFoundException`: When team or partner company not found
- Standard TypeORM exceptions for database constraint violations
- Validation exceptions from class-validator

### Error Messages
- Uses centralized error constants from `ErrorDescriptionConstants`
- Provides specific error context (team vs partner company not found)

## Reconstruction Guidelines

### To Recreate This Module

1. **Entity Setup**
   ```bash
   # Create entity with proper relationships
   - Extend RemoBaseParanoidEntity
   - Define OneToOne relationship with Team
   - Define ManyToOne relationship with PartnerCompany
   - Use CASCADE deletion
   ```

2. **Service Implementation**
   ```bash
   # Implement core service methods
   - findRelation() for entity validation
   - createPartnerCompanyTeam() for relationship creation
   - getTeamCount() for counting operations
   - Support QueryRunner in all methods
   ```

3. **Module Configuration**
   ```bash
   # Configure NestJS module
   - Register repository provider
   - Import RemoLoggerModule
   - Configure dependency injection
   ```

4. **DTO and Response Design**
   ```bash
   # Create data contracts
   - Define CreatePartnerCompanyTeamDto with UUID validation
   - Extend CreateTeamBodyDto for body DTO
   - Create response types with proper documentation
   ```

### Database Migration
```sql
-- Create table with proper constraints and indexes
-- Ensure UUID columns and foreign key relationships
-- Add unique constraint for team-partner company pairs
```

### Testing Strategy
- Unit tests for service methods
- Integration tests for database operations
- Transaction rollback tests
- Error handling validation

## Security Considerations

- UUID-based entity references prevent enumeration attacks
- Cascade deletion ensures orphaned records cleanup
- Soft deletion maintains audit trail
- Input validation prevents malformed data

## Future Enhancement Opportunities

1. **Bulk Operations**: Add support for creating multiple team associations
2. **Query Optimization**: Implement caching for team count operations
3. **Audit Trail**: Enhance logging for relationship changes
4. **Advanced Validation**: Add business rule validation for team limits per partner company

---

*This documentation represents the current implementation of the Partner Company Teams module as of the analysis date. For the most up-to-date information, refer to the source code and related test files.*