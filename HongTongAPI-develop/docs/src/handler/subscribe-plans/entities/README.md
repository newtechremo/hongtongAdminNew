# Subscribe Plans Entities Documentation

## Overview

The `subscribe-plans/entities` folder contains TypeORM entity definitions for the subscription plan management system. This module defines the database schema and relationships for subscription plans within the payment domain.

## Component Analysis

### Priority Level: P2 (Supporting Module)
This is a supporting module within the payment system domain, providing the core data model for subscription plan management.

## Technical Architecture

### File Structure
```
entities/
└── subscribe-plan.entity.ts             # Main SubscribePlan entity definition
```

### Core Implementation

#### SubscribePlan Entity
**File**: `subscribe-plan.entity.ts`

```typescript
@Entity()
export class SubscribePlan extends RemoBaseParanoidVersioningEntity {
  @Column({ type: 'varchar', length: '500' })
  name: string;
  
  @Column({ type: 'varchar', length: 2000 })
  description: string;
  
  @Column({ nullable: false, default: 0 })
  price: number;
  
  @Column({ type: 'varchar' })
  duration: TSubscriptionDuration;
  
  @OneToMany(() => OrganizationQuota, (organizationQuota) => organizationQuota.subscribePlan)
  quota: OrganizationQuota[];
  
  @OneToMany(() => Payment, (payment) => payment.subscribePlan)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'paymentUUID' })
  payments: Payment[];
}
```

## Database Schema

### Table Structure
- **Table Name**: `subscribe_plan` (auto-generated from entity name)
- **Primary Key**: Inherited from `RemoBaseParanoidVersioningEntity`
- **Inheritance**: Extends base entity with UUID, timestamps, soft delete, and versioning

### Field Definitions

#### Business Fields
| Field | Type | Length | Constraints | Description |
|-------|------|--------|-------------|-------------|
| `name` | varchar | 500 | NOT NULL | 구독 상품 이름 |
| `description` | varchar | 2000 | NOT NULL | 구독 상품 설명 |
| `price` | number | - | NOT NULL, DEFAULT 0 | 구독 가격 |
| `duration` | varchar | - | NOT NULL | 구독 기간 (TSubscriptionDuration) |

#### Inherited Fields (from RemoBaseParanoidVersioningEntity)
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | varchar | Primary business identifier |
| `createdAt` | timestamp | Creation time |
| `updatedAt` | timestamp | Last modification time |
| `deletedAt` | timestamp | Soft deletion time (nullable) |
| `version` | number | Optimistic locking version |

### Relationships

#### One-to-Many Relationships

1. **OrganizationQuota Relationship**
   ```typescript
   @OneToMany(() => OrganizationQuota, (organizationQuota) => organizationQuota.subscribePlan)
   quota: OrganizationQuota[];
   ```
   - **Purpose**: Links subscription plans to organization quota configurations
   - **Business Logic**: Each subscription plan can have multiple quota allocations
   - **Foreign Key**: Located in OrganizationQuota table

2. **Payment Relationship**
   ```typescript
   @OneToMany(() => Payment, (payment) => payment.subscribePlan)
   @JoinColumn({ referencedColumnName: 'uuid', name: 'paymentUUID' })
   payments: Payment[];
   ```
   - **Purpose**: Tracks all payments associated with this subscription plan
   - **Business Logic**: Each plan can have multiple payment records
   - **Join Configuration**: Uses UUID reference with custom column name
   - **Note**: JoinColumn configuration may be incorrect for OneToMany relationship

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity with paranoid and versioning features
- `../../payments/entities/payment.entity` - Payment entity for relationship
- `../../organization-quota/entities/organization-quota.entity` - Quota entity
- `../../../types/goods/subscribe-plan-type` - Type definitions

### External Dependencies
- **TypeORM**: ^0.3.11 - ORM decorators and functionality
- **@nestjs/swagger**: API documentation decorators

## Business Logic

### Subscription Plan Model
- **Core Purpose**: Represents purchasable subscription offerings
- **Pricing Model**: Simple numeric price field (currency not specified)
- **Duration Model**: String-based duration using custom type `TSubscriptionDuration`
- **Quota Integration**: Links to organization quota management system

### Data Validation
- **Name**: Limited to 500 characters, required field
- **Description**: Extended description up to 2000 characters, required
- **Price**: Numeric field with default value of 0, cannot be null
- **Duration**: Required field using custom type definition

### Soft Delete Support
- Inherits paranoid behavior from base entity
- Deleted plans remain in database with `deletedAt` timestamp
- Supports plan restoration and audit trails

### Versioning Support
- Optimistic locking through version field
- Prevents concurrent modification conflicts
- Essential for pricing and plan configuration changes

## Integration Points

### With Payment System
```typescript
// Payment entity relationship
class Payment {
  @ManyToOne(() => SubscribePlan)
  subscribePlan: SubscribePlan;
}
```

### With Quota Management
```typescript
// OrganizationQuota entity relationship
class OrganizationQuota {
  @ManyToOne(() => SubscribePlan)
  subscribePlan: SubscribePlan;
}
```

### API Integration
- Used directly as DTO base class through inheritance
- Swagger documentation through `@ApiProperty` decorators
- Validation rules applied at entity level

## Technical Specifications

### Database Constraints
- **Foreign Key Constraints**: Automatic through TypeORM relationships
- **Not Null Constraints**: Applied to business-critical fields
- **Length Constraints**: Applied to text fields for performance
- **Default Values**: Price defaults to 0 for new plans

### Performance Considerations
- **Indexing**: Primary key and foreign key indexes automatically created
- **Query Optimization**: Relationships defined for efficient joins
- **Soft Delete**: Includes deleted records in storage but excludes from default queries

### Type Safety
- Custom duration type for subscription periods
- TypeORM type checking for field definitions
- Swagger type generation for API documentation

## Potential Issues and Improvements

### Current Issues
1. **Incorrect JoinColumn Usage**: 
   ```typescript
   // Current (may be incorrect)
   @OneToMany(() => Payment, (payment) => payment.subscribePlan)
   @JoinColumn({ referencedColumnName: 'uuid', name: 'paymentUUID' })
   ```
   - JoinColumn is typically not used with OneToMany relationships
   - The foreign key should be defined on the Payment entity side

2. **Duplicate API Documentation**:
   ```typescript
   // Both name and description have identical ApiProperty text
   @ApiProperty({ description: `구독 상품 이름.` })
   ```

### Recommended Improvements
1. **Fix Payment Relationship**:
   ```typescript
   @OneToMany(() => Payment, (payment) => payment.subscribePlan)
   payments: Payment[];
   ```

2. **Correct API Documentation**:
   ```typescript
   @ApiProperty({ description: `구독 상품 설명` })
   @Column({ type: 'varchar', length: 2000 })
   description: string;
   ```

3. **Add Validation Decorators**:
   ```typescript
   @IsString()
   @Length(1, 500)
   name: string;
   
   @IsNumber()
   @Min(0)
   price: number;
   ```

## Reconstruction Guidelines

### If This Component Needs to be Rebuilt

1. **Create Entity File**
   ```typescript
   // subscribe-plan.entity.ts
   import { Column, Entity, OneToMany } from 'typeorm';
   import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
   import { ApiProperty } from '@nestjs/swagger';
   import { IsString, IsNumber, Min, Length } from 'class-validator';
   
   @Entity()
   export class SubscribePlan extends RemoBaseParanoidVersioningEntity {
     @ApiProperty({ description: '구독 상품 이름' })
     @IsString()
     @Length(1, 500)
     @Column({ type: 'varchar', length: 500 })
     name: string;
   
     @ApiProperty({ description: '구독 상품 설명' })
     @IsString()
     @Length(0, 2000)
     @Column({ type: 'varchar', length: 2000 })
     description: string;
   
     @ApiProperty({ description: '구독 가격' })
     @IsNumber()
     @Min(0)
     @Column({ nullable: false, default: 0 })
     price: number;
   
     @ApiProperty({ description: '구독 기간' })
     @Column({ type: 'varchar' })
     duration: TSubscriptionDuration;
   
     @OneToMany(() => OrganizationQuota, (quota) => quota.subscribePlan)
     quota: OrganizationQuota[];
   
     @OneToMany(() => Payment, (payment) => payment.subscribePlan)
     payments: Payment[];
   }
   ```

2. **Update Related Entities**
   - Ensure Payment entity has correct ManyToOne relationship
   - Verify OrganizationQuota entity relationship configuration

3. **Database Migration**
   - Create migration for table structure
   - Add appropriate indexes for performance
   - Consider data migration for existing records

## Domain Context

Within the **Payment System** domain hierarchy:
- **Parent Domain**: Payment Management
- **Related Entities**: Payment, OrganizationQuota, SubscribePlanAtomicQuota
- **Business Purpose**: Core entity representing purchasable subscription offerings with quota allocations

This entity serves as the central model for subscription-based revenue in the system, linking pricing, duration, and resource allocation through its relationship network.