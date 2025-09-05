# Subscribe Plan Atomic Quota Module

## Overview

The Subscribe Plan Atomic Quota module manages the granular quota definitions for subscription plans in the HongTong system. It provides functionality to create, query, and manage atomic quota configurations that define specific resource limits and constraints for different subscription tiers.

## Technical Architecture

### Module Structure
```
subscribe-plan-atomic-quota/
├── subscribe-plan-atomic-quota.module.ts      # NestJS module definition
├── subscribe-plan-atomic-quota.controller.ts  # REST API endpoints (empty)
├── subscribe-plan-atomic-quota.service.ts     # Business logic layer
├── subscribe-plan-atomic-quota.provider.ts    # Database repository provider
├── entities/
│   └── subscribe-plan-atomic-quota.entity.ts  # TypeORM entity
├── dto/
│   ├── create-subscribe-plan-atomic-quota.dto.ts  # Creation request DTOs
│   ├── find-subscribe-plan.dto.ts             # Query request DTO
│   └── remove-subscribe-plan.dto.ts           # Removal request DTO
└── enums/
    └── atomic-quota-type.enum.ts              # Quota type definitions
```

## Core Implementation

### Entity Definition

**SubscribePlanAtomicQuota** (`src/handler/subscribe-plan-atomic-quota/entities/subscribe-plan-atomic-quota.entity.ts:16`)
- Extends `RemoBaseParanoidVersioningEntity` for soft deletes and versioning
- Key properties:
  - `type: TRemoSubscribePlanType` - Subscription plan type (PROMOTION, FREE, BASIC, PRO, PAY-AS-YOU-GO)
  - `atomicQuota: AtomicQuota[]` - Collection of atomic quota limits
  - `serviceQuota: ServiceQuota` - Associated service quota (optional)

### Service Layer

**SubscribePlanAtomicQuotaService** (`src/handler/subscribe-plan-atomic-quota/subscribe-plan-atomic-quota.service.ts:11`)

Key Methods:
- `createOne(params: CreateSubscribePlanAtomicQuotaDto, queryRunner?)` - Creates new atomic quota configuration
- `findOne(params: FindOneSubscribePlanDto, withDeleted?, queryRunner?)` - Retrieves specific configuration by UUID
- `removeOne(params: RemoveOneSubscribePlanDto, queryRunner?)` - Soft deletes atomic quota configuration

### Controller Layer

**SubscribePlanAtomicQuotaController** (`src/handler/subscribe-plan-atomic-quota/subscribe-plan-atomic-quota.controller.ts:5`)
- Currently empty implementation - no REST endpoints exposed
- Suggests internal service usage only

## Business Logic

### Subscription Plan Types
Referenced from `SubscriptionType` enum:
- `PROMOTION` - Promotional subscription plans
- `FREE` - Free tier subscriptions
- `BASIC` - Basic paid subscriptions
- `PRO` - Professional tier subscriptions
- `PAY-AS-YOU-GO` - Usage-based billing plans

### Atomic Quota Types
Defined in `AtomicQuotaTypeEnum`:
- `LengthQuota` - Text/content length limitations
- `SizeQuota` - File size limitations
- `DownloadQuota` - Download count limitations
- `CallCountQuota` - API call count limitations

### Data Transformation
- Uses `instanceToPlain()` from class-transformer for safe data serialization
- Supports both direct repository operations and transaction-aware operations

## Dependencies

### Internal Dependencies
- `atomic-quota` - Core quota management system
- `service-quota` - Service-level quota definitions
- `subscribe-plans` - Parent subscription plan entities
- `base` - Base entity classes and utilities
- `group-providers` - Repository provider definitions

### External Dependencies
- TypeORM for database operations
- NestJS framework components
- class-transformer for object serialization

## Integration Points

### Database Integration
- **MySQL**: Primary storage for atomic quota configurations
- **Relationships**:
  - One-to-Many with `AtomicQuota` (CASCADE delete)
  - Many-to-One with `ServiceQuota` (CASCADE delete)

### Quota System Integration
- Links atomic quotas to subscription plans
- Enables granular resource control
- Supports hierarchical quota inheritance

### Service Integration
- Used internally by other modules
- No direct REST API exposure
- Transaction-aware operations for consistency

## Technical Specifications

### Entity Relationships
- **AtomicQuota**: One-to-Many relationship with cascade delete
- **ServiceQuota**: Many-to-One relationship with cascade delete
- Uses UUID-based foreign key references

### Data Validation
- Subscription type must be valid enum value
- UUID-based entity identification
- Soft delete support for audit trails

### Transaction Support
- All operations support QueryRunner for transaction context
- Consistent error handling with transaction rollback
- Safe data transformation using class-transformer

## Reconstruction Guidelines

### Database Schema
1. Create `subscribe_plan_atomic_quotas` table with:
   - Standard base entity fields (id, uuid, timestamps)
   - Versioning fields for optimistic locking
   - Soft delete support (deletedAt)
   - Type field for subscription plan type
   - Foreign key to service_quota table

2. Set up relationships:
   - One-to-Many with atomic_quota (CASCADE)
   - Many-to-One with service_quota (CASCADE)

### Service Implementation
1. Implement CRUD operations with transaction support
2. Use class-transformer for safe data handling
3. Support soft deletes for audit requirements
4. Maintain referential integrity with cascading deletes

### Integration Design
1. Design for internal service usage
2. Implement transaction-aware operations
3. Support batch operations for quota management
4. Ensure consistent error handling

### Business Rules
1. Validate subscription plan types
2. Maintain quota limit consistency
3. Support quota inheritance patterns
4. Enable dynamic quota adjustments

## Priority Classification

**P2 - Supporting Functionality**
- Supporting infrastructure for subscription plan management
- Enables granular resource control and billing
- Important for service scalability and monetization
- Follows established patterns from other quota modules

## Notes

- Controller is empty, indicating internal service usage only
- Strong focus on transaction safety and data consistency
- Comprehensive relationship management with cascade deletes
- Uses advanced TypeORM features for entity relationships
- Supports both direct and transaction-aware database operations
- Integration with broader quota management ecosystem