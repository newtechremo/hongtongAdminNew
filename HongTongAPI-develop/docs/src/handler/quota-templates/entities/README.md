# Quota Templates Entities Documentation

## Component Overview
**Path**: `./src/handler/quota-templates/entities`  
**Type**: FOLDER (P2 - Supporting Functionality)  
**Module**: Quota Templates Management  

The quota-templates entities folder contains the data model definition for quota templates, which serve as blueprints for configuring resource quotas across different service categories, subscription plans, and organization types.

## Technical Architecture

### File Structure
```
src/handler/quota-templates/entities/
└── quota-template.entity.ts       # Quota template class definition
```

### Core Implementation

#### QuotaTemplate (quota-template.entity.ts)
```typescript
export class QuotaTemplate {
  type: TResourceQuota;
  organization: TOrganizationResourceKey;
  serviceCategory: TServiceCategoryKeyForQuota;
  subscribePlan: TRemoSubscribePlanType;
  atomicQuotaType: TAtomicQuotaType;
}
```

**Current State**: Plain TypeScript class (not TypeORM entity)
**Purpose**: Template structure for quota configuration
**Status**: Basic structure defined, needs database integration

## Dependencies

### Internal Dependencies
- `../../../types/quota-type` - Comprehensive quota type definitions
- `../../../types/goods/subscribe-plan-type` - Subscription plan types

### Type Dependencies
```typescript
// From quota-type.ts
TResourceQuota              // Resource quota type
TOrganizationResourceKey    // Organization resource key
TServiceCategoryKeyForQuota // Service category key
TAtomicQuotaType           // Atomic quota type

// From subscribe-plan-type.ts
TRemoSubscribePlanType     // Subscription plan type
```

### External Dependencies
- TypeScript for type safety
- Future: TypeORM for database persistence

## Business Logic and Rules

### Template Structure Components

#### 1. Resource Quota Type (`type: TResourceQuota`)
Defines the specific resource being quota-managed:
- **User Quotas**:
  - `UserRegisterLengthQuota` - User registration limits
  - `SendNationalSMSQuota` - National SMS sending limits
  - `SendGlobalSMSQuota` - Global SMS sending limits

- **Storage Quotas**:
  - `StorageSizeQuota` - Storage capacity limits
  - `StorageLengthQuota` - File count limits
  - `StorageDownloadQuota` - Download count limits

- **Excel/PDF Quotas**:
  - `ExcelPdfSizeQuota` - File size limits
  - `ExcelPdfLengthQuota` - Document count limits
  - `ExcelPdfDownloadQuota` - Download limits
  - `ExcelPdfCallCountQuota` - API call limits

#### 2. Organization Resource (`organization: TOrganizationResourceKey`)
Specifies the organization type for quota application:
- `Contractor` - Individual contractor quotas
- `PartnerCompany` - Partner company quotas
- `TongPlace` - Workplace/construction site quotas

#### 3. Service Category (`serviceCategory: TServiceCategoryKeyForQuota`)
Defines the service category for quota enforcement:
- `Storage` - File storage services
- `UserRegister` - User registration services
- `SendSMS` - SMS sending services

#### 4. Subscription Plan (`subscribePlan: TRemoSubscribePlanType`)
Links quotas to subscription tiers:
- `PROMOTION` - Promotional plans
- `FREE` - Free tier plans
- `BASIC` - Basic subscription plans
- `PRO` - Professional subscription plans
- `PAY-AS-YOU-GO` - Usage-based plans

#### 5. Atomic Quota Type (`atomicQuotaType: TAtomicQuotaType`)
Granular quota type specification for detailed quota management.

## Integration Points

### With Type System
The entity leverages a comprehensive type system defined in `quota-type.ts`:
```typescript
// Type definitions create a hierarchical quota structure
export type TOrganizationQuotaRecord = Record<
  TOrganizationResourceKey,
  TServiceQuotaRecord
>;

export type TServiceQuotaRecord = Record<
  TServiceCategoryKeyForQuota,
  TBySubscribePlanQuotaRecord
>;

export type TBySubscribePlanQuotaRecord = Record<
  TRemoSubscribePlanType,
  TDefaultSubscribePlanAtomicQuotaRecord
>;
```

### With Service Layer
```typescript
@Injectable()
export class QuotaTemplatesService {
  create(createQuotaTemplateDto: CreateQuotaTemplateDto) {
    // Uses QuotaTemplate structure for template creation
  }
  
  findAll() {
    // Returns QuotaTemplate[] for template listing
  }
}
```

### With Related Entities
- **ServiceQuota**: Service-level quota definitions
- **OrganizationQuota**: Organization-level quota management
- **AtomicQuota**: Atomic quota implementations
- **SubscribePlan**: Subscription plan definitions

## Technical Specifications

### Current Implementation Status
- **Structure**: Basic class definition complete
- **Database**: Not yet integrated with TypeORM
- **Validation**: No validation decorators
- **Documentation**: No API documentation

### Expected Database Schema (Future)
```typescript
@Entity()
export class QuotaTemplate extends RemoBaseEntity {
  @Column({ type: 'enum', enum: ResourceQuotaEnum })
  type: TResourceQuota;

  @Column({ type: 'enum', enum: OrganizationQuotaEnum })
  organization: TOrganizationResourceKey;

  @Column({ type: 'enum', enum: ServiceQuotaEnum })
  serviceCategory: TServiceCategoryKeyForQuota;

  @Column({ type: 'enum', enum: SubscriptionType })
  subscribePlan: TRemoSubscribePlanType;

  @Column({ type: 'varchar' })
  atomicQuotaType: TAtomicQuotaType;
}
```

### Validation Requirements (Future)
```typescript
@IsEnum(ResourceQuotaEnum)
@IsNotEmpty()
type: TResourceQuota;

@IsEnum(OrganizationQuotaEnum)
@IsNotEmpty()
organization: TOrganizationResourceKey;

@IsEnum(ServiceQuotaEnum)
@IsNotEmpty()
serviceCategory: TServiceCategoryKeyForQuota;

@IsEnum(SubscriptionType)
@IsNotEmpty()
subscribePlan: TRemoSubscribePlanType;
```

## Reconstruction Guidelines

### Converting to TypeORM Entity
1. **Add Entity Decorators**: Include `@Entity()` and extend base entity
2. **Column Definitions**: Add appropriate column decorators
3. **Relationships**: Define relationships with related entities
4. **Indexes**: Add database indexes for performance

### Implementation Steps
```typescript
import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { RemoBaseEntity } from '../../../base/remoBaseEntity';

@Entity()
export class QuotaTemplate extends RemoBaseEntity {
  @Column({ type: 'enum', enum: ResourceQuotaEnum })
  type: TResourceQuota;

  @Column({ type: 'enum', enum: OrganizationQuotaEnum })
  organization: TOrganizationResourceKey;

  @Column({ type: 'enum', enum: ServiceQuotaEnum })
  serviceCategory: TServiceCategoryKeyForQuota;

  @Column({ type: 'enum', enum: SubscriptionType })
  subscribePlan: TRemoSubscribePlanType;

  @Column({ type: 'varchar', length: 255 })
  atomicQuotaType: TAtomicQuotaType;

  // Relationships
  @ManyToOne(() => ServiceQuota)
  @JoinColumn({ name: 'serviceQuotaUUID', referencedColumnName: 'uuid' })
  serviceQuota: ServiceQuota;
}
```

### Database Migration
```typescript
// Migration example
await queryRunner.createTable(
  new Table({
    name: 'quota_templates',
    columns: [
      { name: 'id', type: 'int', isPrimary: true, isGenerated: true },
      { name: 'uuid', type: 'varchar', isUnique: true },
      { name: 'type', type: 'enum', enum: Object.values(ResourceQuotaEnum) },
      { name: 'organization', type: 'enum', enum: Object.values(OrganizationQuotaEnum) },
      { name: 'serviceCategory', type: 'enum', enum: Object.values(ServiceQuotaEnum) },
      { name: 'subscribePlan', type: 'enum', enum: Object.values(SubscriptionType) },
      { name: 'atomicQuotaType', type: 'varchar', length: '255' },
      { name: 'createdAt', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
      { name: 'updatedAt', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
    ],
    indices: [
      { name: 'idx_quota_template_type', columnNames: ['type'] },
      { name: 'idx_quota_template_organization', columnNames: ['organization'] },
      { name: 'idx_quota_template_service', columnNames: ['serviceCategory'] },
      { name: 'idx_quota_template_plan', columnNames: ['subscribePlan'] },
    ],
  })
);
```

## Related Components

### Parent Module
- `QuotaTemplatesModule` - Main module container
- `QuotaTemplatesController` - API endpoints
- `QuotaTemplatesService` - Business logic layer

### Related Modules
- `service-quota` - Service-level quota management
- `organization-quota` - Organization-level quota management
- `atomic-quota` - Atomic quota definitions
- `subscribe-plans` - Subscription plan management

### Type Definitions
- `quota-type.ts` - Comprehensive quota type system
- `subscribe-plan-type.ts` - Subscription plan types
- Various enum files for quota categories

## Domain Context

### Business Domain
Quota templates are part of the **Resource Management and Subscription** domain, providing template-based configuration for resource usage limits across different organizational contexts and service tiers.

### Usage Scenarios
1. **Template Creation**: Define quota templates for different resource/service combinations
2. **Subscription Integration**: Associate quotas with subscription plan tiers
3. **Organization Configuration**: Set up organization-specific quota templates
4. **Service Management**: Configure service-category-specific quotas

### Business Rules
- Templates serve as blueprints for actual quota instances
- Each template defines a specific resource/organization/service/plan combination
- Templates must be unique per combination to avoid conflicts
- Atomic quota types provide granular control over resource allocation

## Future Considerations

### Implementation Priorities
1. **Database Integration**: Convert to TypeORM entity
2. **Validation Layer**: Add comprehensive validation
3. **Relationships**: Define entity relationships
4. **Migration Scripts**: Create database migration

### Scalability Considerations
- Design for efficient template lookup by key combinations
- Consider caching frequently accessed templates
- Plan for template versioning and updates
- Optimize database queries with proper indexing

### Performance Optimization
- Add database indexes for common query patterns
- Implement template caching strategies
- Consider read replicas for template lookups
- Optimize relationship loading patterns

## Current Limitations

### Implementation Gaps
1. **No Database Integration**: Plain class without TypeORM decorators
2. **Missing Validation**: No input validation or constraints
3. **No Relationships**: No entity relationships defined
4. **No Documentation**: Missing API documentation
5. **No Migration**: No database schema definition

### Technical Debt
- Needs conversion to proper TypeORM entity
- Requires database migration implementation
- Service layer methods need full implementation
- Testing coverage is missing

---

**Note**: This entity is currently a plain TypeScript class and requires conversion to a proper TypeORM entity for database persistence. The comprehensive type system provides excellent foundation for the implementation, but database integration and validation layers need to be added for production use.