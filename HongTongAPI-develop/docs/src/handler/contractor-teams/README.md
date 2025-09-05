# Contractor Teams Module

## Overview
The contractor-teams module manages the many-to-many relationship between contractors (개인 근로자) and teams (팀) in the HongTong construction site management system. This module enables contractors to be associated with teams for organizational and workflow purposes.

## Technical Architecture

### Module Structure
```
contractor-teams/
├── contractor-teams.module.ts          # NestJS module definition
├── contractor-teams.service.ts         # Business logic for contractor-team relationships
├── contractor-teams.provider.ts        # Database repository provider
├── contractor-teams.service.spec.ts    # Unit tests
├── constants/
│   └── contractor-team.relation-select.ts  # Query selection constants
├── dto/
│   └── create-contractor-team.dto.ts    # Data transfer objects
├── entities/
│   └── contractor-team.entity.ts       # TypeORM entity definition
└── responses/
    └── contractor-team.success.response.ts  # API response types
```

### Dependencies
**Internal Dependencies:**
- `contractors` module - Contractor entity and repository
- `teams` module - Team entity and repository
- `base` module - Base entity classes
- `logger` module - Logging functionality
- `constants` module - Provider constants and error messages

**External Dependencies:**
- `@nestjs/common` - NestJS core functionality
- `typeorm` - Database ORM
- `class-validator` - DTO validation

## Core Implementation

### Entity Definition (contractor-team.entity.ts)
```typescript
@Entity()
export class ContractorTeam extends RemoBaseParanoidEntity {
  @Column({ type: 'uuid', nullable: true })
  contractorUUID: string;

  @OneToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;

  @ManyToOne(() => Contractor, (contractor) => contractor.contractorTeamList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Promise<Contractor>;
}
```

**Key Features:**
- Extends `RemoBaseParanoidEntity` (UUID, timestamps, soft delete)
- One-to-One relationship with Team (each team can have one contractor owner)
- Many-to-One relationship with Contractor (contractor can have multiple teams)
- Cascade delete for data integrity
- Promise-based lazy loading for contractor relationship

### Service Layer (contractor-teams.service.ts)
The service provides three main operations:

#### 1. Relation Finding (`findRelation`)
```typescript
async findRelation(teamUUID: string, contractorUUID: string, queryRunner?: QueryRunner): Promise<{
  team: Team;
  contractor: Contractor;
}>
```
- **Purpose**: Validates and retrieves both team and contractor entities
- **Features**: Transaction-aware (supports QueryRunner)
- **Error Handling**: Throws `NotFoundException` if either entity is not found
- **Performance**: Uses `Promise.all` for concurrent database queries

#### 2. Contractor Team Creation (`createContractorTeam`)
```typescript
async createContractorTeam(params: CreateContractorTeamDto, queryRunner?: QueryRunner)
```
- **Purpose**: Creates new contractor-team association
- **Process**:
  1. Validates entities exist via `findRelation`
  2. Creates ContractorTeam entity
  3. Sets up relationships
  4. Saves to database
- **Transaction Support**: Full QueryRunner support for transactional operations

#### 3. Team Count (`getTeamCount`)
```typescript
async getTeamCount(contractorUUID: string, queryRunner?: QueryRunner)
```
- **Purpose**: Counts teams associated with a contractor
- **Features**: Soft delete aware, transaction compatible
- **Use Case**: Business logic for team ownership limits

### Data Transfer Objects

#### CreateContractorTeamDto
```typescript
export class CreateContractorTeamDto {
  @IsUUID(4) @IsString() teamUUID: string;
  @IsUUID(4) @IsString() contractorUUID: string;
}
```

#### CreateContractorTeamBodyDto
Extends `CreateTeamBodyDto` with contractor association:
- Inherits team creation fields (name, address, contact info)
- Adds `contractorUUID` for association
- Supports full team creation with contractor assignment

## Business Logic and Rules

### Relationship Model
1. **Team Ownership**: Each team can have one primary contractor owner
2. **Contractor Teams**: A contractor can own multiple teams
3. **Cascade Deletion**: When contractor/team is deleted, relationships are automatically cleaned up

### Validation Rules
- Both team and contractor must exist before creating association
- UUID validation ensures proper entity references
- Relationship constraints prevent orphaned records

### Transaction Management
- All operations support transaction context via QueryRunner
- Ensures data consistency in multi-step operations
- Prevents partial state changes during complex workflows

## Integration Points

### With Contractors Module
- References `Contractor` entity
- Uses `CONTRACTORS_REPOSITORY` for data access
- Participates in contractor deletion workflows

### With Teams Module
- References `Team` entity
- Uses `TEAMS_REPOSITORY` for data access
- Supports team creation and management workflows

### With Permission System
- Contractor-team relationships determine access rights
- Teams inherit permissions from contractor owners
- Used in authorization workflows

## Technical Specifications

### Database Schema
```sql
CREATE TABLE contractor_team (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid CHAR(36) UNIQUE NOT NULL,
  contractorUUID CHAR(36),
  teamUUID CHAR(36),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  FOREIGN KEY (contractorUUID) REFERENCES contractors(uuid) ON DELETE CASCADE,
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid) ON DELETE CASCADE
);
```

### Query Patterns
- **Selection Constants**: Predefined select options for consistent queries
- **Lazy Loading**: Contractor relationship loaded on demand
- **Soft Delete**: Uses `withDeleted: false` for active record queries

### Performance Considerations
- Indexed foreign keys for fast lookups
- Promise-based relationships reduce memory usage
- Concurrent queries using `Promise.all`

## Error Handling

### Exception Types
- `NotFoundException`: When team or contractor doesn't exist
- Standard TypeORM exceptions for database errors
- Validation errors from class-validator

### Error Messages
- Standardized error messages using constants
- Descriptive error context for debugging

## Testing Strategy

### Test Coverage (contractor-teams.service.spec.ts)
- Unit tests for all service methods
- Mock repository pattern for isolation
- Transaction testing with QueryRunner
- Error scenario validation

### Test Patterns
```typescript
beforeEach(async () => {
  // Setup test module with mocked dependencies
});

afterEach(async () => {
  // Cleanup and reset mocks
});
```

## Reconstruction Guidelines

### Setting Up the Module
1. **Dependencies**: Ensure contractors and teams modules are available
2. **Database**: Run migrations for contractor_team table
3. **Providers**: Register repository providers in group-providers
4. **Module Registration**: Import in main app.module.ts

### Key Implementation Points
1. **Relationship Mapping**: Careful setup of OneToOne and ManyToOne relationships
2. **Transaction Support**: Always support QueryRunner for complex operations
3. **Validation**: Use relation finding pattern before creating associations
4. **Error Handling**: Implement consistent error responses

### Extension Points
- Add team role/permission assignments
- Implement team membership hierarchies
- Add team activity tracking
- Support team transfer operations

## Common Use Cases

1. **Team Creation**: Create team and assign to contractor owner
2. **Team Transfer**: Change team ownership between contractors
3. **Team Counting**: Validate contractor team limits
4. **Permission Checks**: Verify contractor's team access rights

## Monitoring and Maintenance

### Key Metrics
- Team creation rate
- Contractor team count distribution
- Relationship deletion patterns

### Maintenance Tasks
- Regular cleanup of orphaned relationships
- Monitor team ownership patterns
- Validate referential integrity

---

**Module Type**: P1 - Core Business Functionality  
**Last Updated**: 2024-07-14  
**Dependencies**: contractors, teams, base, logger modules  
**Database Tables**: contractor_team  
**API Endpoints**: None (service-only module)