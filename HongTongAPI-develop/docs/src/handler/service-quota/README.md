# Service Quota Component

## Overview

The Service Quota component manages service-specific quota allocation within the HongTong construction management system. It acts as an intermediary layer between organization-level quotas and atomic quota definitions, providing granular control over specific service limits such as storage, user registration, and SMS sending.

## Business Purpose

This component is a core part of the subscription and billing system that:
- Defines service-specific quota limits (Storage, UserRegister, SendSMS)
- Bridges organization quotas with atomic quota allocations
- Manages subscription plan-specific quota distributions
- Provides structured service limitation enforcement

## Technical Architecture

### Module Structure
```
service-quota/
├── service-quota.module.ts        # NestJS module definition
├── service-quota.controller.ts    # REST API controller (basic setup)
├── service-quota.service.ts       # Business logic service (empty)
├── service-quota.provider.ts      # Database repository provider
├── dto/
│   └── create-service-quota.dto.ts # DTO for creating service quotas
├── entities/
│   └── service-quota.entity.ts    # TypeORM entity definition
└── enums/
    └── service-quota.enum.ts      # Service quota type definitions
```

### Core Entity Structure

**ServiceQuota Entity** (`service-quota.entity.ts`):
- Extends `RemoBaseParanoidVersioningEntity` (soft deletion + versioning)
- Manages service-specific quota allocations
- Links organization quotas to atomic quota definitions

**Key Properties:**
- `type`: Service category type (Storage, UserRegister, SendSMS)
- `atomicQuota`: Array of subscription plan atomic quotas
- `organizationQuota`: Parent organization quota

## Dependencies

### Internal Dependencies
- `RemoBaseParanoidVersioningEntity` - Base entity with soft deletion
- `OrganizationQuota` - Parent organization quota entity
- `SubscribePlanAtomicQuota` - Subscription plan-specific quota definitions
- `RemoLoggerModule` - Logging functionality

### External Dependencies
- `@nestjs/common` - NestJS framework
- `@nestjs/swagger` - API documentation
- `typeorm` - Database ORM

## Core Implementation

### 1. Entity Definition
```typescript
@Entity()
export class ServiceQuota extends RemoBaseParanoidVersioningEntity {
  @Column({ nullable: false })
  type: TServiceCategoryKeyForQuota;

  @OneToMany(() => SubscribePlanAtomicQuota, (subscribePlanAtomicQuota) => subscribePlanAtomicQuota.serviceQuota)
  atomicQuota: SubscribePlanAtomicQuota[];

  @ManyToOne(() => OrganizationQuota, (organizationQuota) => organizationQuota.atomicQuota)
  organizationQuota: OrganizationQuota;
}
```

### 2. Service Types
```typescript
export enum ServiceQuotaEnum {
  Storage = 'Storage',
  UserRegister = 'UserRegister',
  SendSMS = 'SendSMS',
}
```

### 3. DTO Structure
```typescript
export class CreateServiceQuotaDto extends PickType(ServiceQuota, [
  'type',
  'atomicQuota',
]) {}
```

## Business Logic

### Service Quota Hierarchy
```
OrganizationQuota
    ↓ (has many)
ServiceQuota
    ↓ (has many)
SubscribePlanAtomicQuota
    ↓ (has many)
AtomicQuota
```

### Service Categories

#### Storage Service
- File storage quota management
- Document upload limitations
- Media file size restrictions
- Archive storage limits

#### User Registration Service
- New user registration limits
- User account creation quotas
- Registration rate limiting
- User capacity management

#### SMS Service
- SMS sending quotas
- Notification message limits
- Communication service restrictions
- Message delivery quotas

### Quota Allocation Flow
1. **Organization Level**: Defines high-level resource types
2. **Service Level**: Specifies service-specific limits
3. **Subscription Level**: Breaks down by subscription plans
4. **Atomic Level**: Granular resource definitions

## Data Model

### Entity Relationships
```
ServiceQuota (N) ←→ (1) OrganizationQuota
ServiceQuota (1) ←→ (N) SubscribePlanAtomicQuota
```

### Database Schema
- **Table**: `service_quota`
- **Primary Key**: `id` (auto-increment)
- **Unique Key**: `uuid` (generated)
- **Soft Delete**: `deletedAt` timestamp
- **Versioning**: `version` field for optimistic locking

### Foreign Key Relationships
- `organizationQuotaUUID` → `organization_quota.uuid`
- Children: `subscribe_plan_atomic_quota.serviceUUID`

## API Interface

### Current State
- **Controller**: Basic setup with route prefix `service-quota`
- **Service**: Empty (no business logic implemented)
- **Provider**: Repository setup completed

### Planned Endpoints
Based on the module structure, potential endpoints would include:
- `POST /service-quota` - Create service quota
- `GET /service-quota` - List service quotas
- `GET /service-quota/:uuid` - Get specific service quota
- `PUT /service-quota/:uuid` - Update service quota
- `DELETE /service-quota/:uuid` - Delete service quota

## Configuration

### Provider Setup
```typescript
export const serviceQuotaProvider = {
  provide: SERVICE_QUOTA_REPOSITORY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(ServiceQuota),
  inject: [DATA_SOURCE],
};
```

### Module Configuration
```typescript
@Module({
  controllers: [ServiceQuotaController],
  providers: serviceQuotaProviders,
  imports: [RemoLoggerModule.register(new Logger(ServiceQuotaModule.name))],
})
```

## Integration Points

### With Organization Quota System
- Child of `OrganizationQuota` entities
- Inherits organizational resource constraints
- Provides service-specific breakdowns

### With Subscription Plans
- Links to `SubscribePlanAtomicQuota` entities
- Manages plan-specific service limits
- Supports tiered service offerings

### With Atomic Quota System
- Parent to subscription plan atomic quotas
- Provides foundation for granular limits
- Supports complex quota hierarchies

## Technical Specifications

### Database Constraints
- `type` field is required and not nullable
- Foreign key constraints with cascade delete
- Soft deletion for audit trails
- Versioning for concurrent access control

### Type Safety
- Strongly typed service categories
- Type definitions in `quota-type.ts`
- Generic type support for extensibility

### Service Category Mapping
```typescript
export type TServiceCategoryKeyForQuota = 
  | keyof typeof ServiceQuotaEnum 
  | string;
```

## Development Status

**Current Implementation**: Basic structure with partial setup
- Entity and relationships defined
- Module structure in place
- Controller route configured
- No business logic implemented
- Repository provider configured

**Next Development Steps**:
1. Implement service layer business logic
2. Add CRUD API endpoints
3. Implement quota validation and enforcement
4. Add service-specific quota calculations
5. Implement usage tracking integration
6. Add quota overflow handling

## Testing

### Test Files
- `service-quota.controller.spec.ts` - Controller tests
- `service-quota.service.spec.ts` - Service tests

### Test Coverage Areas
- Service quota creation and validation
- Relationship integrity testing
- Service-specific quota calculations
- Integration with parent/child entities
- Quota enforcement scenarios

## Security Considerations

- Service quota modifications require admin permissions
- Usage tracking must be tamper-resistant
- Audit trails for quota changes
- Rate limiting on quota-related operations
- Validation of service quota integrity

## Performance Considerations

- Efficient querying of quota hierarchies
- Caching of frequently accessed service quotas
- Batch operations for quota updates
- Database indexing on service types
- Optimized relationship loading

## Error Handling

### Validation Scenarios
- Invalid service types
- Quota limit violations
- Relationship constraint violations
- Concurrent modification conflicts

### Business Logic Errors
- Quota overflow conditions
- Service unavailability
- Subscription plan mismatches
- Resource allocation failures

## Reconstruction Guidelines

### Required Components
1. **Database Schema**: Create `service_quota` table with relationships
2. **Entity Definition**: Import `ServiceQuota` entity with all relationships
3. **Service Layer**: Implement business logic for service quota management
4. **API Layer**: Add REST endpoints for quota operations
5. **Validation**: Implement service quota validation and enforcement

### Dependencies Setup
```typescript
// Required imports
import { ServiceQuota } from './entities/service-quota.entity';
import { OrganizationQuota } from '../organization-quota/entities/organization-quota.entity';
import { SubscribePlanAtomicQuota } from '../subscribe-plan-atomic-quota/entities/subscribe-plan-atomic-quota.entity';

// Required providers
providers: [
  ServiceQuotaService,
  serviceQuotaProvider,
]
```

### Configuration Steps
1. Register module in `app.module.ts`
2. Set up database relationships
3. Configure logging
4. Implement authentication guards
5. Add API documentation
6. Configure quota validation rules

## Usage Examples

### Service Quota Creation
```typescript
const serviceQuota = new ServiceQuota();
serviceQuota.type = ServiceQuotaEnum.Storage;
serviceQuota.organizationQuota = organizationQuota;
// Add atomic quota allocations
```

### Quota Validation
```typescript
// Validate service quota against limits
const isValid = await serviceQuotaService.validateQuota(
  serviceQuota.type,
  requestedAmount
);
```

## Related Components

- `organization-quota/` - Parent organization quota management
- `subscribe-plan-atomic-quota/` - Subscription plan-specific quotas
- `atomic-quota/` - Granular quota definitions
- `quota-templates/` - Quota template definitions
- `subscribe-plans/` - Subscription plan management

## Monitoring and Metrics

### Key Metrics
- Service quota utilization rates
- Quota violation incidents
- Service availability metrics
- Usage trend analysis

### Logging Requirements
- Quota creation and modification events
- Usage tracking and violations
- Performance metrics
- Error and exception tracking

This component serves as a critical middle layer in the quota management system, providing service-specific control and flexibility while maintaining integration with the broader subscription and billing architecture within the HongTong construction management platform.