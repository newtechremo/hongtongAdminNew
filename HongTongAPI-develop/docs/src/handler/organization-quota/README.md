# Organization Quota Component

## Overview

The Organization Quota component manages quota allocation for different organization resource types within the HongTong construction management system. It serves as a bridge between subscription plans and service quotas, defining resource limits for different organizational entities (Contractors, Partner Companies, TongPlaces).

## Business Purpose

This component is part of the subscription and billing system that:
- Defines quota limits for different organizational resource types
- Links subscription plans to their quota allocations
- Manages service quotas for different organizational entities
- Provides structure for billing and usage tracking

## Technical Architecture

### Module Structure
```
organization-quota/
├── organization-quota.module.ts        # NestJS module definition
├── organization-quota.controller.ts    # REST API controller (empty)
├── organization-quota.service.ts       # Business logic service (empty)
├── organization-quota.provider.ts      # Database repository provider
├── dto/
│   └── create-organization-quota.dto.ts # DTO for creating quotas
├── entities/
│   └── organization-quota.entity.ts    # TypeORM entity definition
└── enums/
    └── organization-quota.enum.ts      # Organization resource types
```

### Core Entity Structure

**OrganizationQuota Entity** (`organization-quota.entity.ts`):
- Extends `RemoBaseParanoidVersioningEntity` (soft deletion + versioning)
- Manages quota allocation for organizational resources
- Links subscription plans to service quotas

**Key Properties:**
- `type`: Organization resource type (Contractor, PartnerCompany, TongPlace)
- `atomicQuota`: Array of service quotas
- `subscribePlan`: Associated subscription plan

## Dependencies

### Internal Dependencies
- `RemoBaseParanoidVersioningEntity` - Base entity with soft deletion
- `ServiceQuota` - Service-specific quota definitions
- `SubscribePlan` - Subscription plan entity
- `RemoLoggerModule` - Logging functionality

### External Dependencies
- `@nestjs/common` - NestJS framework
- `@nestjs/swagger` - API documentation
- `typeorm` - Database ORM

## Core Implementation

### 1. Entity Definition
```typescript
@Entity()
export class OrganizationQuota extends RemoBaseParanoidVersioningEntity {
  @Column({ nullable: false })
  type: TOrganizationResourceKey;

  @OneToMany(() => ServiceQuota, (serviceQuota) => serviceQuota.organizationQuota)
  atomicQuota: ServiceQuota[];

  @ManyToOne(() => SubscribePlan, (subscribePlan) => subscribePlan.quota)
  subscribePlan: SubscribePlan;
}
```

### 2. Resource Types
```typescript
export enum OrganizationQuotaEnum {
  Contractor = 'Contractor',
  PartnerCompany = 'PartnerCompany',
  TongPlace = 'TongPlace',
}
```

### 3. DTO Structure
```typescript
export class CreateOrganizationQuotaDto extends PickType(OrganizationQuota, [
  'type',
  'atomicQuota',
]) {}
```

## Business Logic

### Quota Hierarchy
```
SubscribePlan
    ↓ (has many)
OrganizationQuota
    ↓ (has many)
ServiceQuota
    ↓ (has many)
SubscribePlanAtomicQuota
```

### Resource Type Management
- **Contractor**: Quota limits for individual contractors
- **PartnerCompany**: Quota limits for partner companies
- **TongPlace**: Quota limits for construction sites

### Service Integration
- Links to `ServiceQuota` for specific service limits
- Cascades deletion to maintain data integrity
- Supports multiple quota types per organization

## Data Model

### Entity Relationships
```
OrganizationQuota (1) ←→ (N) ServiceQuota
OrganizationQuota (N) ←→ (1) SubscribePlan
```

### Database Schema
- **Table**: `organization_quota`
- **Primary Key**: `id` (auto-increment)
- **Unique Key**: `uuid` (generated)
- **Soft Delete**: `deletedAt` timestamp
- **Versioning**: `version` field for optimistic locking

## API Interface

### Current State
- **Controller**: Empty (no endpoints implemented)
- **Service**: Empty (no business logic implemented)
- **Provider**: Basic repository setup only

### Planned Endpoints
Based on the module structure, potential endpoints would include:
- `POST /organization-quota` - Create quota allocation
- `GET /organization-quota` - List quota allocations
- `GET /organization-quota/:uuid` - Get specific quota
- `PUT /organization-quota/:uuid` - Update quota allocation
- `DELETE /organization-quota/:uuid` - Delete quota allocation

## Configuration

### Provider Setup
```typescript
export const organizationQuotaProvider = {
  provide: ORGANIZATION_QUOTA_REPOSITORY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(OrganizationQuota),
  inject: [DATA_SOURCE],
};
```

### Module Configuration
```typescript
@Module({
  controllers: [OrganizationQuotaController],
  providers: organizationQuotasProviders,
  imports: [RemoLoggerModule.register(new Logger(OrganizationQuotaModule.name))],
})
```

## Integration Points

### With Subscription System
- Links to `SubscribePlan` entities
- Manages quota allocations per subscription tier
- Supports billing and usage tracking

### With Service Quotas
- Parent to `ServiceQuota` entities
- Defines service-specific limits
- Cascades operations to service level

### With Billing System
- Provides structure for usage-based billing
- Tracks resource consumption limits
- Supports quota enforcement

## Technical Specifications

### Database Constraints
- `type` field is required and not nullable
- Foreign key relationships with cascade delete
- Soft deletion support for audit trails
- Versioning for concurrent access control

### Type Safety
- TypeScript enums for resource types
- Strongly typed relationships
- Type definitions in `quota-type.ts`

## Development Status

**Current Implementation**: Basic structure only
- Entity and relationships defined
- Module structure in place
- No business logic implemented
- No API endpoints active

**Next Development Steps**:
1. Implement service layer business logic
2. Add API endpoints for CRUD operations
3. Implement quota validation and enforcement
4. Add integration with billing system
5. Implement usage tracking and reporting

## Testing

### Test Files
- `organization-quota.controller.spec.ts` - Controller tests
- `organization-quota.service.spec.ts` - Service tests

### Test Coverage Areas
- Entity relationship validation
- Quota type validation
- Service integration testing
- Data consistency verification

## Security Considerations

- Quota modifications should be admin-only
- Usage tracking must be tamper-proof
- Audit trails for quota changes
- Rate limiting on quota-related operations

## Performance Considerations

- Efficient querying of quota hierarchies
- Caching of frequently accessed quotas
- Batch operations for quota updates
- Indexing on frequently queried fields

## Reconstruction Guidelines

### Required Components
1. **Database Schema**: Create `organization_quota` table with proper relationships
2. **Entity Definition**: Import `OrganizationQuota` entity with all relationships
3. **Service Layer**: Implement business logic for quota management
4. **API Layer**: Add REST endpoints for quota operations
5. **Validation**: Implement quota validation and enforcement

### Dependencies Setup
```typescript
// Required imports
import { OrganizationQuota } from './entities/organization-quota.entity';
import { ServiceQuota } from '../service-quota/entities/service-quota.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';

// Required providers
providers: [
  OrganizationQuotaService,
  organizationQuotaProvider,
]
```

### Configuration Steps
1. Register module in `app.module.ts`
2. Set up database relationships
3. Configure logging
4. Implement authentication guards
5. Add API documentation

## Related Components

- `service-quota/` - Service-specific quota management
- `subscribe-plans/` - Subscription plan management
- `quota-templates/` - Quota template definitions
- `atomic-quota/` - Atomic quota definitions
- `payments/` - Payment and billing system

This component serves as a foundational piece of the subscription and billing system, providing the structure for managing organizational resource quotas within the HongTong construction management platform.