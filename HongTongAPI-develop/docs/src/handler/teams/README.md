# Teams Module Documentation

## Overview
The `src/handler/teams` folder contains the comprehensive team management module for the 현장통 (HongTong) construction management system. This P2 supporting functionality module provides the core team management capabilities that serve as the foundation for organizational structure across contractors, partner companies, and work sites (TongPlace).

## Component Purpose
This module serves as the central team management system, providing:
- **Team Creation**: Creating and managing team entities
- **Team Assignment**: Associating teams with contractors, partner companies, and work sites
- **Team Templates**: Managing default team structures
- **Team Search**: Keyword-based team discovery
- **Team Updates**: Modifying team information and assignments

## Technical Architecture

### Module Structure
```
teams/
├── constants/                  # Configuration constants
├── dto/                       # Data Transfer Objects
├── entities/                  # TypeORM entity definitions
├── migrations/                # Database migrations
├── responses/                 # API response types
├── utils/                     # Utility functions
├── teams.controller.ts        # REST API endpoints
├── teams.service.ts           # Business logic
├── teams.module.ts            # NestJS module definition
├── teams.provider.ts          # Dependency injection providers
├── teams.controller.spec.ts   # Controller tests
├── teams.service.spec.ts      # Service tests
└── team-default-templates.provider.ts # Template provider
```

### Core Components

#### NestJS Module Configuration
- **Module**: TeamsModule
- **Controller**: TeamsController
- **Providers**: teamsProviders (from group-providers)
- **Imports**: RemoLoggerModule for structured logging

#### Service Dependencies
- **Teams Repository**: Primary team data access
- **Users Repository**: Owner validation and management
- **Contractor Teams Repository**: Contractor-team associations
- **Partner Company Teams Repository**: Partner company-team associations
- **TongPlace Teams Repository**: Work site-team associations
- **Default Team Templates**: Pre-configured team structures

## Dependencies

### Internal Dependencies
- `RemoLoggerModule` - Structured logging system
- `teamsProviders` - Dependency injection providers
- Base entities and response classes
- Related entity repositories (User, Contractor, PartnerCompany, TongPlace)

### External Dependencies
- `@nestjs/common` - Core NestJS functionality
- `typeorm` - Database ORM
- `@nestjs/swagger` - API documentation

## Entity Implementation Analysis

### File: entities/team.entity.ts

#### Entity Structure
```typescript
@Entity()
export class Team extends RemoBaseParanoidVersioningEntity implements ITeam {
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;
  
  @Column({ nullable: false, default: false })
  default: boolean;
  
  @Column({ nullable: false, default: false })
  isTemplate: boolean;
  
  // Location and contact information
  address?: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  
  // Business information
  businessRegisterNumber?: string;
  dunsNumber?: string;
  timeZoneLocale: TIME_ZONE;
  
  // Media
  logoImg?: string;
  businessRegisterNumberImg?: string;
  
  // Relationships
  @ManyToOne(() => User, (owner) => owner.teamList)
  owner: User;
}
```

#### Entity Features
1. **Inheritance**: Extends RemoBaseParanoidVersioningEntity
2. **Soft Delete**: Supports paranoid deletion pattern
3. **Versioning**: Tracks entity version changes
4. **Template Support**: Distinguishes between regular teams and templates
5. **Geolocation**: Supports coordinate-based location data
6. **Business Data**: Includes business registration information
7. **Media Support**: Logo and document image storage

## Service Implementation Analysis

### File: teams.service.ts

#### Core Service Methods

##### Team Management
- `createTeam()`: Creates new team entities with owner validation
- `findTeam()`: Retrieves team by various criteria
- `updateTeamInfo()`: Updates team information for different resource types

##### Template Management
- `createContractorDefaultTeam()`: Creates default teams for contractors
- `createPartnerCompanyDefaultTeam()`: Creates default teams for partner companies
- `createTongPlaceDefaultTeam()`: Creates default teams for work sites

##### Search and Retrieval
- `getContractorTeam()`: Retrieves teams associated with contractors
- `getPartnerCompanyTeam()`: Retrieves teams associated with partner companies
- `getTongPlaceTeam()`: Retrieves teams associated with work sites

#### Business Logic Patterns

##### Transaction Support
```typescript
async createTeam(params: CreateTeamDto, queryRunner?: QueryRunner): Promise<Team> {
  const owner = await this.findOwner(params.ownerUUID, queryRunner);
  if (queryRunner) {
    // Use transaction manager
    const team = queryRunner.manager.create(Team);
    // ... transaction logic
  } else {
    // Use repository
    const team = this.teamsRepository.create();
    // ... repository logic
  }
}
```

##### Default Team Creation
```typescript
async createContractorDefaultTeam(contractor: Contractor, userUUID: string, queryRunner?: QueryRunner) {
  const defaultTeamEntities = this.defaultTeamTemplates
    .map((defaultTeam) => ({ /* team creation logic */ }))
    .filter((team) => team.name === '근로자' || team.name === '안전팀');
  // Create teams and associations
}
```

##### Search Implementation
```typescript
async getContractorTeam(query: GetContractorTeamQueryDto) {
  const whereBuilder = new SearchTeamByKeywordConditionBuilder();
  whereBuilder.setContractorCondition(query.contractorUUID);
  if (query.keyword) {
    whereBuilder.setKeywordFilterCondition(query.keyword);
  }
  // Execute search with pagination
}
```

## Business Logic and Rules

### Team Creation Rules
1. **Owner Validation**: Every team must have a valid owner
2. **Template Filtering**: Default teams filtered by entity type
3. **Duplicate Prevention**: Handles duplicate entry conflicts
4. **Transaction Safety**: Supports database transactions

### Default Team Templates
- **Contractor Teams**: "근로자" (Workers), "안전팀" (Safety Team)
- **Partner Company Teams**: Company name, "무소속" (Unaffiliated)
- **TongPlace Teams**: Work site name, "무소속" (Unaffiliated)

### Search and Filtering
- **Keyword Search**: Full-text search across team names
- **Pagination**: Configurable page size with default limits
- **Ordering**: Default teams first, then alphabetical by name
- **Relationship Loading**: Eager loading of associated entities

## Integration Points

### Controller Layer
- REST API endpoints for team management
- Authentication and authorization guards
- Request validation and response formatting
- Error handling and logging

### Service Layer Integration
- **Contractors Service**: Team creation during contractor setup
- **Partner Companies Service**: Team creation during company setup
- **TongPlace Service**: Team creation during work site setup
- **Users Service**: Owner validation and management

### Database Layer
- **Teams Repository**: Primary team data access
- **Association Repositories**: Team-resource relationship management
- **Template Provider**: Pre-configured team structures
- **Migration Support**: Database schema evolution

## DTO and Response Structures

### Data Transfer Objects
- `CreateTeamDto`: Team creation parameters
- `FindTeamDto`: Team search criteria
- `UpdateTeamDto`: Team modification parameters
- `GetTeamByKeywordQueryDto`: Search query parameters

### Response Types
- `TeamSuccessResponse`: Standard team response
- `SearchTeamSuccessResponse`: Search results with pagination
- `UpdateTeamInfoSuccessResponse`: Update operation results

## Database Migration

### File: migrations/1709883121904-team.migration.ts
- Database schema evolution
- Index creation for performance
- Constraint management
- Data migration support

## Testing Strategy

### Unit Tests
- **Service Tests**: Business logic validation
- **Controller Tests**: API endpoint testing
- **Repository Tests**: Data access verification
- **Integration Tests**: End-to-end workflow testing

### Test Coverage Areas
- Team creation and validation
- Template management
- Search functionality
- Update operations
- Error handling
- Transaction management

## Security Considerations

### Data Protection
- UUID-based entity references
- Soft delete for data recovery
- Owner-based access control
- Input validation and sanitization

### Access Control
- Authentication required for all operations
- Role-based authorization
- Resource-specific permissions
- Audit trail through entity versioning

## Performance Optimization

### Query Optimization
- Selective field loading
- Relationship eager/lazy loading
- Pagination support
- Index utilization

### Caching Strategy
- Template data caching
- Search result caching
- Repository query caching
- Session-based caching

## Technical Specifications

### Entity Inheritance
- `RemoBaseParanoidVersioningEntity`
- Soft delete support
- Version tracking
- Audit timestamps

### Database Schema
- PostgreSQL/MySQL compatibility
- UUID primary keys
- Foreign key constraints
- Proper indexing strategy

### API Documentation
- Swagger/OpenAPI integration
- Type-safe responses
- Error documentation
- Request/response examples

## Reconstruction Guidelines

### Module Setup
1. **NestJS Module**: Configure TeamsModule with providers
2. **Entity Definition**: Create Team entity with proper relationships
3. **Service Implementation**: Implement core business logic
4. **Controller Setup**: Define REST API endpoints
5. **DTO Creation**: Create request/response objects
6. **Testing**: Implement comprehensive test suite

### Required Providers
```typescript
@Module({
  controllers: [TeamsController],
  providers: teamsProviders,
  imports: [RemoLoggerModule.register(new Logger(TeamsModule.name))],
})
export class TeamsModule {}
```

### Database Migration
```sql
CREATE TABLE teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  default BOOLEAN DEFAULT FALSE,
  isTemplate BOOLEAN DEFAULT FALSE,
  address TEXT,
  addressDetail TEXT,
  longitude DECIMAL(11,8),
  latitude DECIMAL(10,8),
  email VARCHAR(255),
  tel VARCHAR(50),
  phone VARCHAR(50),
  businessRegisterNumber VARCHAR(50),
  dunsNumber VARCHAR(50),
  timeZoneLocale VARCHAR(50) DEFAULT 'Asia/Seoul',
  logoImg VARCHAR(2048),
  businessRegisterNumberImg VARCHAR(2048),
  ownerUUID VARCHAR(36),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  version INT DEFAULT 1,
  FOREIGN KEY (ownerUUID) REFERENCES users(uuid),
  INDEX idx_owner_uuid (ownerUUID),
  INDEX idx_name (name),
  INDEX idx_default (default)
);
```

This comprehensive teams module provides the foundational team management capabilities for the 현장통 construction management system, supporting organizational structure across all entity types and enabling flexible team assignment and management workflows.