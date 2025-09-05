# Partner Company Teams Entities Documentation

## 📋 Component Overview

**Path**: `./src/handler/partner-company-teams/entities`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Partner Company Management  

## 🎯 Purpose

The Partner Company Teams Entities folder contains TypeORM entity definitions that model the relationship between partner companies and teams in the 현장통 (HongTong) construction site management system. This establishes the core data structure for organizational hierarchy within partner companies.

## 📁 Component Structure

```
entities/
└── partner-company-team.entity.ts    # PartnerCompanyTeam entity definition
```

**File Count**: 1 file  
**Primary Entity**: `PartnerCompanyTeam`  

## 🔧 Technical Architecture

### Core Entity: PartnerCompanyTeam

**File**: `partner-company-team.entity.ts:8-47`

```typescript
@Entity()
export class PartnerCompanyTeam extends RemoBaseParanoidEntity {
  @Column({ type: 'uuid', nullable: true })
  partnerCompanyUUID: string;
  
  @OneToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;
  
  @ManyToOne(() => PartnerCompany, (pc) => pc.partnerCompanyTeamList, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  partnerCompany: Promise<PartnerCompany>;
}
```

## 🏗️ Entity Structure Analysis

### Inheritance Hierarchy
```typescript
PartnerCompanyTeam extends RemoBaseParanoidEntity
```

**Base Entity Features**:
- Paranoid deletion support (soft delete with `deletedAt`)
- Standard timestamp fields (`createdAt`, `updatedAt`)
- UUID-based primary identification
- Versioning support for optimistic locking

### Database Schema

#### Columns
| Column | Type | Nullable | Description |
|--------|------|----------|-------------|
| `partnerCompanyUUID` | uuid | true | Partner company identifier |

**Note**: Primary identification and timestamps inherited from `RemoBaseParanoidEntity`

#### Relationships

1. **Team Relationship (OneToOne)**
   ```typescript
   @OneToOne(() => Team, { onDelete: 'CASCADE' })
   @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
   team: Team;
   ```
   - **Type**: One-to-One relationship
   - **Target**: Team entity
   - **Foreign Key**: `teamUUID` → `Team.uuid`
   - **Delete Behavior**: CASCADE (deleting team removes this association)
   - **Loading**: Eager loading (direct property access)

2. **Partner Company Relationship (ManyToOne)**
   ```typescript
   @ManyToOne(() => PartnerCompany, (pc) => pc.partnerCompanyTeamList, { onDelete: 'CASCADE' })
   @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
   partnerCompany: Promise<PartnerCompany>;
   ```
   - **Type**: Many-to-One relationship
   - **Target**: PartnerCompany entity
   - **Foreign Key**: `partnerCompanyUUID` → `PartnerCompany.uuid`
   - **Inverse**: `partnerCompanyTeamList` property on PartnerCompany
   - **Delete Behavior**: CASCADE (deleting partner company removes teams)
   - **Loading**: Lazy loading (Promise-wrapped for performance)

## 🔗 Dependencies

### Internal Dependencies

1. **Base Entity System**
   ```typescript
   import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
   ```
   - Provides foundational entity structure
   - Implements paranoid deletion pattern
   - Standardizes entity behavior across the system

2. **Related Entities**
   ```typescript
   import { Team } from '../../teams/entities/team.entity';
   import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
   ```
   - Links to Team and PartnerCompany entities
   - Establishes relationship constraints

### External Dependencies

1. **TypeORM Framework**
   ```typescript
   import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
   ```
   - Entity decoration and relationship mapping
   - Database schema definition

2. **API Documentation**
   ```typescript
   import { ApiProperty } from '@nestjs/swagger';
   ```
   - Swagger/OpenAPI documentation decorators

## 💼 Business Logic

### Organizational Structure

The `PartnerCompanyTeam` entity enables:

1. **Hierarchical Organization**: Partner companies can organize multiple teams
2. **Team Ownership**: Each team belongs to exactly one partner company
3. **Team Lifecycle Management**: Teams are tied to partner company lifecycle

### Relationship Patterns

```
PartnerCompany (1) ←→ (N) PartnerCompanyTeam (1) ←→ (1) Team
```

**Key Characteristics**:
- One partner company can have multiple teams
- Each team association is unique (one-to-one with Team)
- Cascading deletion maintains referential integrity

### Data Access Patterns

1. **Team Access**: Direct synchronous access via `team` property
2. **Partner Company Access**: Lazy loading via `partnerCompany: Promise<PartnerCompany>`
3. **Soft Deletion**: Paranoid entity pattern preserves relationship history

## 📊 Technical Specifications

### API Documentation Support

Each relationship includes comprehensive Swagger documentation:

```typescript
@ApiProperty({
  description: `협력사`,
  required: true,
  nullable: false,
  type: () => PartnerCompany,
})
```

**Features**:
- Korean descriptions for business domain clarity
- Type inference for OpenAPI generation
- Required/nullable specifications

### Database Constraints

1. **Foreign Key Constraints**
   - `teamUUID` → `teams.uuid`
   - `partnerCompanyUUID` → `partner_companies.uuid`

2. **Cascade Behaviors**
   - DELETE CASCADE on both relationships
   - Ensures data consistency during entity removal

3. **Nullable Handling**
   - `partnerCompanyUUID` allows temporary null values
   - Supports gradual data migration scenarios

### Performance Considerations

1. **Lazy Loading Strategy**
   ```typescript
   partnerCompany: Promise<PartnerCompany>;
   ```
   - Prevents N+1 query problems
   - Allows selective loading based on use case

2. **Join Column Optimization**
   ```typescript
   @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
   ```
   - Explicit column naming for database clarity
   - UUID-based relationships for distributed system support

## 🔄 Reconstruction Guidelines

### Creating Similar Entities

1. **Follow Base Entity Pattern**
   ```typescript
   @Entity()
   export class NewAssociationEntity extends RemoBaseParanoidEntity {
     // Entity implementation
   }
   ```

2. **Implement Relationship Patterns**
   ```typescript
   // One-to-One with immediate loading
   @OneToOne(() => TargetEntity, { onDelete: 'CASCADE' })
   @JoinColumn({ referencedColumnName: 'uuid', name: 'targetUUID' })
   target: TargetEntity;
   
   // Many-to-One with lazy loading
   @ManyToOne(() => ParentEntity, (parent) => parent.childList)
   @JoinColumn({ referencedColumnName: 'uuid', name: 'parentUUID' })
   parent: Promise<ParentEntity>;
   ```

3. **Include API Documentation**
   ```typescript
   @ApiProperty({
     description: '명확한 한글 설명',
     required: true,
     nullable: false,
     type: () => RelatedEntity,
   })
   ```

### Database Migration Considerations

When modifying this entity:

1. **Add Migration Scripts**: Use TypeORM migration system
2. **Handle Existing Data**: Consider data transformation needs
3. **Test Cascade Behavior**: Verify deletion patterns work correctly
4. **Index Strategy**: Consider adding indexes for performance

### Relationship Maintenance

1. **Inverse Relationships**: Ensure partner company has corresponding `partnerCompanyTeamList`
2. **Constraint Validation**: Verify referential integrity at application level
3. **Lifecycle Events**: Consider entity lifecycle hooks if needed

## 📈 Business Impact

### Organizational Management
- Enables flexible team organization within partner companies
- Supports complex organizational structures
- Facilitates team-based access control and permissions

### Data Integrity
- Maintains consistent relationships through cascade operations
- Prevents orphaned team records
- Preserves audit trail through paranoid deletion

### System Scalability
- UUID-based relationships support distributed system growth
- Lazy loading patterns optimize query performance
- Standardized base entity provides consistent behavior

### API Integration
- Comprehensive documentation supports frontend development
- Type-safe relationships ensure API contract reliability
- Swagger generation provides automated API documentation

---

**Note**: This entity represents core business relationships (P1 priority) and should be modified with careful consideration of data migration and business continuity requirements.