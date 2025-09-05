# Teams Migrations Documentation

## Overview

The teams migrations module contains database migration scripts that manage the initialization and seeding of template team data within the HongTong construction site management system. This module follows the custom TypeORM migration pattern established in the project.

## Component Analysis

### Priority Level: P2 (Supporting Functionality)
Template data migration supporting the teams entity structure, providing standardized team configurations for construction site management.

## Files Structure

```
migrations/
└── 1709883121904-team.migration.ts    # Initial team template data migration
```

## Technical Architecture

### Migration Pattern
- **Framework**: TypeORM MigrationInterface implementation
- **Execution Model**: Custom migration scripts run per resource
- **Data Management**: Template data initialization for consistent system setup
- **Version Control**: Timestamp-based migration naming (1709883121904 = March 8, 2024, 15:32:01 GMT)

### Migration Lifecycle
- **Up Migration**: Seeds default team templates
- **Down Migration**: Removes template teams for rollback capability

## Core Implementation Details

### Migration Class: `TeamMigration1709883121904`

#### Class Properties
```typescript
private readonly label = TeamMigration1709883121904.name;    // Migration identifier
private readonly teamTableName = 'team';                    // Target table name
```

#### Template Team Data
```typescript
const DEFAULT_TEAM_NAME_LIST = [
  '근로자',        // Workers/Laborers
  '안전팀',        // Safety Team
  '공사팀',        // Construction Team
  '품질팀',        // Quality Team
  '관리∙공무팀',    // Management & Administration Team
  '소장∙부소장',    // Site Manager & Deputy Manager
];
```

### Up Migration Logic

#### Pre-execution Validation
```typescript
const isExistTeamTable = await queryRunner.hasTable(this.teamTableName);
if (!isExistTeamTable) {
  throw new Error('Migration must be after Table init');
}
```

#### Template Team Creation
```typescript
const DefaultTeamEntities = await Promise.all(
  DEFAULT_TEAM_NAME_LIST.map((defaultTeamName) => {
    const teamEntity = queryRunner.manager.create(Team);
    teamEntity.name = defaultTeamName;
    teamEntity.default = false;         // Not default teams
    teamEntity.isTemplate = true;       // Mark as template data
    return teamEntity.save();
  })
);
```

### Down Migration Logic

#### Rollback Implementation
```typescript
const { affected } = await queryRunner.manager.delete(Team, {
  default: Equal(true),  // Note: Inconsistency with up migration logic
});
```

## Business Logic and Rules

### Template Team Structure
The migration establishes a standardized set of teams reflecting typical Korean construction site organizational structure:

1. **근로자 (Workers)**: General laborers and field workers
2. **안전팀 (Safety Team)**: Safety management and inspection personnel
3. **공사팀 (Construction Team)**: Core construction and engineering staff
4. **품질팀 (Quality Team)**: Quality assurance and control personnel
5. **관리∙공무팀 (Management & Administration)**: Administrative and clerical staff
6. **소장∙부소장 (Site Manager & Deputy)**: Senior management positions

### Template Data Strategy
- **Purpose**: Provides consistent team structures across new construction sites
- **Flexibility**: Templates can be customized during site setup
- **Standardization**: Ensures common organizational patterns in Korean construction industry

### Character Encoding
- Uses Unicode normalization (NFC) for Korean text consistency
- Ensures proper handling of Korean characters across different systems
- Prevents encoding-related data corruption

## Integration Points

### Dependencies
- **Team Entity**: References `../entities/team.entity.ts`
- **TypeORM**: Uses QueryRunner for transaction management
- **Class Transformer**: Uses `instanceToPlain` for logging serialization

### Migration System Integration
- **Execution Context**: Part of the custom migration system per resource pattern
- **Database Requirements**: Requires teams table to exist before execution
- **Logging**: Comprehensive console logging for migration tracking

## Technical Specifications

### Migration Metadata
- **Timestamp**: 1709883121904 (March 8, 2024, 15:32:01 GMT)
- **Purpose**: Template data initialization
- **Reversible**: Supports both up and down migrations
- **Transaction Safe**: Uses QueryRunner for transactional operations

### Data Consistency Issues

#### Identified Inconsistency
```typescript
// Up migration sets:
teamEntity.default = false;
teamEntity.isTemplate = true;

// Down migration deletes by:
default: Equal(true)  // This won't match the created records
```

**Impact**: Down migration will not properly clean up the template teams created by the up migration.

**Recommended Fix**:
```typescript
// Down migration should be:
const { affected } = await queryRunner.manager.delete(Team, {
  isTemplate: Equal(true),  // Match the template flag instead
});
```

### Logging Strategy
- **Up Migration**: Logs created entities with full serialization
- **Down Migration**: Logs affected row count
- **Error Handling**: Throws descriptive errors for validation failures

## Database Schema Impact

### Teams Table Requirements
The migration expects the teams table to have these columns:
- `name` (varchar) - Team name
- `default` (boolean) - Default team flag  
- `isTemplate` (boolean) - Template data flag
- Standard base entity columns (id, uuid, timestamps, etc.)

### Post-Migration State
After successful up migration:
- 6 template teams are created
- All marked with `isTemplate = true`
- All marked with `default = false`
- Available for site administrators to customize

## System Domain Placement

According to the system architecture:
- **Module Type**: Supporting functionality for organizational structure
- **Usage Pattern**: Template data for team initialization
- **Integration Level**: Foundation for team-based features across the system

## Reconstruction Guidelines

### Migration Recreation Steps

1. **Class Structure Setup**
   ```typescript
   export class TeamMigration1709883121904 implements MigrationInterface {
     private readonly label = TeamMigration1709883121904.name;
     private readonly teamTableName = 'team';
   }
   ```

2. **Template Data Definition**
   ```typescript
   const DEFAULT_TEAM_NAME_LIST = [
     '근로자'.normalize('NFC'),
     '안전팀'.normalize('NFC'),
     // ... other teams with NFC normalization
   ];
   ```

3. **Up Migration Implementation**
   - Validate table existence
   - Create team entities with template flags
   - Use Promise.all for parallel processing
   - Log created entities

4. **Down Migration Implementation** (Fixed)
   ```typescript
   const { affected } = await queryRunner.manager.delete(Team, {
     isTemplate: Equal(true),  // Correct cleanup condition
   });
   ```

5. **Error Handling**
   - Validate table existence before operations
   - Provide descriptive error messages
   - Use transaction-safe operations

### Migration Best Practices Applied
- **Unicode Normalization**: Ensures text consistency
- **Transaction Safety**: Uses QueryRunner for database operations
- **Comprehensive Logging**: Tracks migration execution
- **Validation**: Checks prerequisites before execution
- **Reversibility**: Implements both up and down migrations

## Related Systems
- **Teams Module**: Provides the foundational team structure
- **Site Setup**: Templates used during new construction site initialization
- **Permission System**: Team-based permission assignments
- **Attendance System**: Team-based attendance tracking
- **Document Management**: Team-based document access control

## Performance Considerations
- **Parallel Creation**: Uses Promise.all for efficient bulk operations
- **Transaction Scope**: Limited scope reduces lock time
- **Memory Usage**: Minimal memory footprint for template data
- **Index Impact**: Minimal impact on existing indexes

## Notes
- **Migration represents typical Korean construction industry team structure**
- **Template approach allows for site-specific customization while maintaining standards**
- **Unicode normalization is critical for Korean text handling**
- **Down migration logic contains a bug that should be fixed**
- **Migration supports the broader team management ecosystem within HongTong**