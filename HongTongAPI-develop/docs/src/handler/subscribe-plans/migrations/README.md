# Subscribe Plans Migrations Documentation

## 📋 Overview

**Component Type**: FOLDER (P2 - Supporting Functionality)  
**Path**: `./src/handler/subscribe-plans/migrations`  
**Purpose**: Database migration scripts for subscription plan and quota system initialization  
**Domain**: Subscription and Quota Management  
**Migration File**: `1706001833511-subscribe-plan.migration.ts`

This folder contains TypeORM migration scripts responsible for setting up the complete subscription plan ecosystem, including quotas, service limits, and organizational resources in the HongTong construction site management platform.

## 🏗️ Technical Architecture

### File Structure
```
migrations/
└── 1706001833511-subscribe-plan.migration.ts     # Complete subscription system setup
```

### Component Composition
- **Total Files**: 1
- **Migration Class**: `SubscribePlanMigration1706001833511`
- **Timestamp**: January 23, 2024 (1706001833511)
- **Purpose**: Initial data seeding for subscription ecosystem

## 📊 Core Implementation

### Migration Overview
This migration implements a comprehensive subscription system initialization that creates:

1. **Organization Quotas**: Resource limits by organization type
2. **Service Quotas**: Feature limits per service
3. **Atomic Quotas**: Granular usage limits
4. **Subscribe Plan Atomic Quotas**: Plan-specific quota assignments
5. **Subscribe Plans**: Predefined subscription tiers

### Class Definition
```typescript
export class SubscribePlanMigration1706001833511 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void>
  public async down(queryRunner: QueryRunner): Promise<void>
}
```

## 🔗 Dependencies

### Internal Dependencies
- `../entities/subscribe-plan.entity.ts`: SubscribePlan entity
- `../enums/subscribe-plan.enum.ts`: SubscriptionType, SubscriptionDuration
- `../utils/quota-dto-factory.ts`: createAtomicQuotaDTO utility
- `../dto/create-subscribe-plan.dto.ts`: DTO for plan creation
- `../../atomic-quota/entities/atomic-quota.entity.ts`: AtomicQuota entity
- `../../subscribe-plan-atomic-quota/entities/`: SubscribePlanAtomicQuota entity
- `../../organization-quota/entities/`: OrganizationQuota entity
- `../../service-quota/entities/`: ServiceQuota entity

### External Dependencies
- `typeorm`: MigrationInterface, QueryRunner, database operations
- `class-transformer`: instanceToPlain for DTO conversion
- `../../../utils/EnumUtil`: getKeysFromEnum utility
- `../../../settings/quota-constants`: DefaultQuotaRecord configuration

## 🎯 Migration Logic Flow

### 1. Prerequisites Check
```typescript
const [
  isSubscribePlanTableExist,
  isAtomicQuotaTableExist,
  isSubscribePlanAtomicQuotaTableExist,
  isOrganizationQuotaTableExist,
] = await Promise.all([
  queryRunner.hasTable(SubscribePlanEntityTableName),
  queryRunner.hasTable(AtomicQuotaEntityTableName),
  queryRunner.hasTable(SubscribePlanAtomicQuotaEntityTableName),
  queryRunner.hasTable(OrganizationQuotaEntityTableName),
]);
```

**Safety Features**:
- Validates all required tables exist before execution
- Prevents duplicate executions
- Provides informative console messages for missing tables

### 2. Nested Quota Creation Loop
```typescript
for (const organizationKey of getKeysFromEnum(OrganizationQuotaEnum)) {
  for (const serviceKey of getKeysFromEnum(ServiceQuotaEnum)) {
    for (const planKey of getKeysFromEnum(SubscriptionType)) {
      // Create atomic quotas for each combination
    }
  }
}
```

**Architecture**:
- Organization → Service → Plan hierarchy
- Creates comprehensive quota matrix
- Links all quota types through relationships

### 3. Predefined Subscription Plans

#### Promotion Plan
```typescript
createSubscribePlanPromotionDto.name = '2023 연간 구독 PROMOTION 상품.';
createSubscribePlanPromotionDto.price = 0;
createSubscribePlanPromotionDto.duration = SubscriptionDuration.Annual;
```

#### Standard Plan
```typescript
createSubscribePlanStandardDto.name = '2023 연간 구독 Standard 상품.';
createSubscribePlanStandardDto.price = 77000;
createSubscribePlanStandardDto.duration = SubscriptionDuration.Annual;
```

#### Pro Plan
```typescript
createSubscribePlanProDto.name = '2023 연간 구독 PRO 상품.';
createSubscribePlanProDto.price = 143000;
createSubscribePlanProDto.duration = SubscriptionDuration.Annual;
```

## 💼 Business Rules

### Quota Hierarchy Structure
1. **OrganizationQuota**: Top-level resource containers
2. **ServiceQuota**: Service-specific limitations  
3. **SubscribePlanAtomicQuota**: Plan-specific allocations
4. **AtomicQuota**: Granular usage units

### Pricing Strategy (2023)
- **Promotion**: ₩0 (Free promotional tier)
- **Standard**: ₩77,000 annually
- **Pro**: ₩143,000 annually

### Default Configuration
- All plans use **Annual** billing duration
- Quotas linked to all subscription plans
- Based on `DefaultQuotaRecord` settings

## 🔧 Technical Specifications

### Table Names
```typescript
const SubscribePlanEntityTableName = 'subscribe_plan';
const AtomicQuotaEntityTableName = 'atomic_quota';
const SubscribePlanAtomicQuotaEntityTableName = 'subscribe_plan_atomic_quota';
const OrganizationQuotaEntityTableName = 'organization_quota';
```

### Data Flow
1. **Organization Quotas** created first
2. **Service Quotas** created and linked to organization quotas  
3. **Atomic Quotas** created using factory pattern
4. **Subscribe Plan Atomic Quotas** created and linked
5. **Subscribe Plans** created with quota associations

### Factory Pattern Usage
```typescript
const createResult = createAtomicQuotaDTO(
  DefaultQuotaRecord,
  organizationKey as TOrganizationResourceKey,
  serviceKey,
  planKey as TRemoSubscribePlanType,
);
```

## 🚀 Reconstruction Guidelines

### Migration Execution
1. **Prerequisites**: Ensure all entity tables exist via DB sync
2. **Execution**: Run once after initial table creation
3. **Idempotency**: Built-in table existence checks prevent duplicate runs
4. **Rollback**: Complete down() method for reverting changes

### Adding New Plans
1. Create additional `CreateSubscribePlanDto` instances
2. Set appropriate pricing and duration
3. Link to existing organization quotas
4. Save using queryRunner.manager

### Modifying Quotas
1. Update `DefaultQuotaRecord` in settings
2. Modify `createAtomicQuotaDTO` factory function
3. Test quota calculations thoroughly
4. Consider migration for existing data

## 📈 Performance Considerations

### Optimization Strategies
- **Batch Operations**: Uses `Promise.all()` for parallel table checks
- **Entity Relationships**: Properly links related entities
- **Memory Management**: Processes quotas in structured loops
- **Transaction Safety**: All operations within migration transaction

### Execution Time
- **Expected Duration**: 30-60 seconds (depends on quota complexity)
- **Database Impact**: Creates hundreds of quota records
- **Resource Usage**: Memory-intensive due to nested entity creation

## 🔍 Code Quality

### Strengths
- Comprehensive safety checks
- Clear business logic separation
- Proper TypeORM migration patterns
- Detailed Korean documentation strings
- Complete rollback implementation

### Areas for Enhancement
- Could use more granular error handling
- Consider breaking into smaller migrations
- Add progress logging for long operations
- Implement quota validation logic

## 🏷️ Domain Terminology

Based on the project's domain dictionary:
- **구독 (Subscribe)**: Service subscription plans
- **할당량 (Quota)**: Resource usage limitations
- **조직 (Organization)**: Organizational resource boundaries
- **서비스 (Service)**: Individual feature limitations

## 📊 Related Components

### Upstream Dependencies
- Entity definitions across multiple quota modules
- Enum definitions for subscription types
- Default quota configuration settings
- DTO factory utilities

### Downstream Usage
- Subscription plan selection in UI
- Quota enforcement in business logic
- Billing calculations in payment system
- Resource limitation checks

## ⚠️ Important Notes

### Migration Safety
```korean
해당 마이그레이션 코드는 SubscribePlan Entity 의 초기 데이터 세팅을 위한 스크립트입니다.
DB Sync 가 이뤄진 상태에서만 실행 되어야하며 단 한번 실행 이후(Revert 한 경우 제외)에는 실행이 안되야 합니다.
```

### Rollback Strategy
The down() method systematically removes all created entities in reverse dependency order:
1. AtomicQuota entities
2. SubscribePlanAtomicQuota entities  
3. ServiceQuota entities
4. OrganizationQuota entities
5. SubscribePlan entities

---

**Status**: ✅ Critical data initialization migration  
**Priority**: P2 (Supporting functionality with high business impact)  
**Last Updated**: Current analysis  
**Integration**: Foundation for entire subscription system