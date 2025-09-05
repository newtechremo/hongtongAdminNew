# Payments Entities Documentation

## Component Overview

**Path**: `./src/handler/payments/entities`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)

The payments entities folder contains the core data models for the payment system within the HongTong (현장통) construction site management platform. This module represents the foundational data structures for subscription-based payments tied to construction sites (TongPlaces).

## Technical Architecture

### Module Structure
```
src/handler/payments/entities/
└── payment.entity.ts         # Core payment entity definition
```

### Dependencies

#### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity class providing common fields
- `../../subscribe-plans/entities/subscribe-plan.entity` - Subscription plan model
- `../../tong-places/entities/tong-place.entity` - Construction site model
- `../constants/remo-payment-type-constants` - Payment status enums
- `../../../utils/MarkDownUtils` - Documentation utilities
- `../../../utils/EnumUtil` - Enum processing utilities

#### External Dependencies
- `typeorm` - ORM decorators and types
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### Payment Entity (`payment.entity.ts`)

#### Class Definition
```typescript
@Entity()
export class Payment extends RemoBaseWithOutPKAndUUIDParanoidVersioningEntity
```

**Base Class**: `RemoBaseWithOutPKAndUUIDParanoidVersioningEntity`
- Provides: soft delete support, versioning, timestamps
- Inherits: `createdAt`, `updatedAt`, `deletedAt`, `version` fields

#### Primary Key Structure
The Payment entity uses a **composite primary key** approach:
```typescript
@PrimaryGeneratedColumn('uuid', { name: 'uuid' })
uuid: string;

@PrimaryColumn({ name: 'subscriberUUID', type: 'uuid' })
subscriber: TongPlace;

@PrimaryColumn({ name: 'subscribePlanUUID', type: 'uuid' })
subscribePlan: SubscribePlan;
```

This design ensures:
- Each payment is uniquely identified by UUID
- Enforces one active payment per TongPlace-SubscribePlan combination
- Supports payment plan changes through linked payments

#### Core Fields

##### Payment Status Fields
```typescript
// Payment progress tracking
@Column({
  type: 'varchar',
  length: '30',
  nullable: false,
  default: RemoPaymentProgressStatusEnum.READY,
})
remoPaymentProgressStatus: RemoPaymentProgressStatusType;

// Plan change tracking
@Column({
  type: 'varchar',
  length: '30',
  nullable: false,
  default: RemoPaymentPlanChangeStatusEnum.MAINTAIN,
})
remoPaymentPlanChangeStatus: RemoPaymentPlanChangeStatusType;
```

**Status Enum Documentation**:
- Uses `generateGFMTable()` for auto-generated Swagger documentation
- Includes enum key-value mapping in API docs
- Supports Korean descriptions for business users

##### Relationship Fields
```typescript
// Payment subscriber (construction site)
@ManyToOne(() => TongPlace, (tongPlace) => tongPlace.payments, {
  onDelete: 'CASCADE',
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'subscriberUUID' })
subscriber: TongPlace;

// Subscription plan
@ManyToOne(() => SubscribePlan, (subscribePlan) => subscribePlan.payments, {
  onDelete: 'CASCADE',
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'subscribePlanUUID' })
subscribePlan: SubscribePlan;
```

##### Payment Chain Management
```typescript
// Previous payment in upgrade/downgrade chain
@OneToOne(() => Payment, {
  nullable: true,
  createForeignKeyConstraints: false,
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'prevPaymentUUID' })
prevPayment: Payment;

// Next payment in upgrade/downgrade chain
@OneToOne(() => Payment, {
  nullable: true,
  createForeignKeyConstraints: false,
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'nextPaymentUUID' })
nextPayment: Payment;
```

**Chain Design**:
- `createForeignKeyConstraints: false` - Avoids circular reference issues
- Supports payment plan changes with audit trail
- Enables subscription upgrade/downgrade history

## Business Logic and Rules

### Payment Lifecycle
1. **Creation**: Payment created with `READY` status
2. **Processing**: Status changes through payment flow
3. **Completion**: Final status indicates success/failure
4. **Plan Changes**: New payment created, linked via chain

### Subscription Management
- Each TongPlace can have multiple payments (historical)
- Only one active payment per plan at a time
- Plan changes create new Payment records
- Chain links maintain change history

### Data Integrity Rules
- Cascade delete when TongPlace is deleted
- Cascade delete when SubscribePlan is deleted
- Composite primary key prevents duplicate active payments
- Soft delete support via base entity

## Integration Points

### With TongPlace Entity
- **Relationship**: Many-to-One (TongPlace → Payments)
- **Business Context**: Construction sites subscribe to paid plans
- **Usage**: Revenue tracking per site, subscription management

### With SubscribePlan Entity
- **Relationship**: Many-to-One (SubscribePlan → Payments)
- **Business Context**: Plans define features and pricing
- **Usage**: Plan analytics, revenue per plan type

### With Payment Chain
- **Relationship**: Self-referencing One-to-One
- **Business Context**: Plan upgrade/downgrade history
- **Usage**: Audit trail, billing reconciliation

## Technical Specifications

### Database Schema
```sql
CREATE TABLE payments (
  uuid VARCHAR(36) PRIMARY KEY,
  subscriberUUID VARCHAR(36) NOT NULL,
  subscribePlanUUID VARCHAR(36) NOT NULL,
  remoPaymentProgressStatus VARCHAR(30) NOT NULL DEFAULT 'READY',
  remoPaymentPlanChangeStatus VARCHAR(30) NOT NULL DEFAULT 'MAINTAIN',
  prevPaymentUUID VARCHAR(36) NULL,
  nextPaymentUUID VARCHAR(36) NULL,
  -- Base entity fields
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  version INT DEFAULT 1,
  
  PRIMARY KEY (subscriberUUID, subscribePlanUUID),
  FOREIGN KEY (subscriberUUID) REFERENCES tong_places(uuid) ON DELETE CASCADE,
  FOREIGN KEY (subscribePlanUUID) REFERENCES subscribe_plans(uuid) ON DELETE CASCADE
);
```

### API Documentation Features
- Auto-generated enum tables in Swagger
- Korean descriptions for business stakeholders
- Type safety with TypeScript enums
- Comprehensive field documentation

### Performance Considerations
- Composite primary key optimizes subscriber-plan queries
- CASCADE deletes maintain referential integrity
- Versioning supports optimistic locking
- Soft deletes preserve audit trail

## Reconstruction Guidelines

### Entity Recreation Steps
1. **Install Dependencies**:
   ```bash
   npm install typeorm @nestjs/swagger
   ```

2. **Create Base Entity** (if not exists):
   ```typescript
   // Implement RemoBaseWithOutPKAndUUIDParanoidVersioningEntity
   // With: uuid, createdAt, updatedAt, deletedAt, version fields
   ```

3. **Define Status Enums**:
   ```typescript
   // Create payment status constants
   // Include progress and plan change status types
   ```

4. **Implement Entity**:
   ```typescript
   // Follow composite primary key pattern
   // Include relationship mappings
   // Add Swagger documentation
   ```

5. **Database Migration**:
   ```bash
   # Generate TypeORM migration
   npm run typeorm:migration:generate
   ```

### Testing Considerations
- Test composite primary key constraints
- Verify cascade delete behavior
- Test payment chain linking
- Validate enum value constraints

### Integration Requirements
- Must integrate with TongPlace entity
- Must integrate with SubscribePlan entity
- Requires payment status constants
- Needs documentation utilities

---

## Summary

The payments entities folder implements the core Payment entity that serves as the backbone of the subscription billing system. Key features include:

- **Composite Primary Key**: Prevents duplicate subscriptions
- **Status Tracking**: Progress and plan change status management
- **Payment Chains**: Historical tracking of plan changes
- **Relationship Management**: Tight integration with TongPlace and SubscribePlan
- **Documentation**: Auto-generated API docs with enum tables
- **Data Integrity**: Cascade deletes and soft delete support

This implementation supports complex subscription scenarios including plan upgrades, downgrades, and comprehensive audit trails while maintaining data consistency and business rule enforcement.