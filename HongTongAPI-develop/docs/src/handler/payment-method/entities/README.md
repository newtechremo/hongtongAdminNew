# Payment Method Entities Documentation

## Component Overview

**Path**: `./src/handler/payment-method/entities`  
**Type**: FOLDER - Entity Layer  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Payment System  

## Purpose and Role

The payment-method entities folder contains TypeORM entity definitions for payment method management within the 현장통 (HongTong) construction site management system. This component serves as the data model layer for storing and managing payment method information associated with construction sites.

## Technical Architecture

### Entity Structure

The folder contains a single TypeORM entity:

#### PaymentMethod Entity (`payment-method.entity.ts`)

**Location**: `src/handler/payment-method/entities/payment-method.entity.ts:14`

```typescript
@Entity()
export class PaymentMethod extends RemoBaseWIthOutPKParanoidEntity
```

**Inheritance Hierarchy**:
- Extends `RemoBaseWIthOutPKParanoidEntity` (Base entity with soft delete capabilities)
- Implements standard 현장통 entity patterns

## Core Implementation Details

### Entity Definition

The `PaymentMethod` entity represents payment methods registered for construction sites (TongPlaces) with the following schema:

#### Primary Key Structure
```typescript
@PrimaryGeneratedColumn('uuid')
uuid: string;  // PaymentMethod identifier (UUID v4 format)

@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid', nullable: false })
tongPlace: TongPlace | (TongPlace & string) | string;  // Composite primary key component
```

#### Core Fields

1. **UUID Identifier**
   - **Type**: `uuid` (Primary Generated Column)
   - **Purpose**: Unique identifier for each payment method
   - **Format**: UUID v4 standard

2. **TongPlace Association**
   - **Type**: `ManyToOne` relationship with `TongPlace` entity
   - **Constraint**: `CASCADE` delete
   - **Key**: Foreign key to `tongPlaceUUID`
   - **Purpose**: Associates payment method with specific construction site

3. **Payment Method Data**
   - **Type**: `simple-json` column storing `object`
   - **Purpose**: Stores Toss Payment method object data
   - **Content**: Flexible JSON structure for payment provider data

4. **Billing Key**
   - **Type**: `varchar(400)`, nullable
   - **Purpose**: Stores billing key for recurring payment registration
   - **Usage**: Enables subscription-based payment processing

### Database Relationships

#### TongPlace Relationship
```typescript
@ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
```

- **Relationship Type**: Many-to-One
- **Foreign Key**: `tongPlaceUUID` references `TongPlace.uuid`
- **Delete Behavior**: CASCADE (payment methods are deleted when TongPlace is deleted)
- **Business Logic**: Each construction site can have multiple payment methods

### Data Types and Constraints

#### Unique Type Definitions
```typescript
// Complex union types for flexible data handling
tongPlace: TongPlace | (TongPlace & string) | string;
method: object | (object & boolean) | boolean;
```

These union types suggest flexible handling of:
- Entity relationships (can be entity object or UUID string)
- Payment method data (can be object or boolean flag)

## Business Logic and Rules

### Payment Method Registration
1. **Site Association**: Every payment method must be associated with a TongPlace
2. **Toss Integration**: Payment method data follows Toss Payment system structure
3. **Recurring Payments**: Billing keys enable subscription-based payments
4. **Soft Delete**: Inherits paranoid (soft delete) functionality from base entity

### Data Integrity
- **Composite Key**: Uses both `uuid` and `tongPlaceUUID` for unique identification
- **Cascade Deletion**: Payment methods are automatically removed when site is deleted
- **JSON Storage**: Flexible schema for different payment provider formats

## Integration Points

### Internal Dependencies
1. **Base Entity**: `RemoBaseWIthOutPKParanoidEntity`
   - Location: `src/base/remoBaseEntity.ts`
   - Provides: Soft delete, timestamps, common fields

2. **TongPlace Entity**: `TongPlace`
   - Location: `src/handler/tong-places/entities/tong-place.entity.ts`
   - Relationship: Foreign key reference

### External Dependencies
1. **TypeORM Framework**
   - Decorators: `@Entity`, `@Column`, `@ManyToOne`, `@JoinColumn`, `@PrimaryColumn`, `@PrimaryGeneratedColumn`
   - Purpose: ORM mapping and database operations

2. **NestJS Swagger**
   - Decorator: `@ApiProperty`
   - Purpose: API documentation generation

### Toss Payment Integration
- **Method Field**: Stores Toss Payment method object structure
- **Billing Key**: Enables Toss Payment recurring billing functionality
- **JSON Format**: Flexible storage for varying payment method schemas

## Technical Specifications

### Entity Metadata
- **Table Name**: `payment_method` (auto-generated from class name)
- **Primary Key Strategy**: UUID generation
- **Soft Delete**: Enabled via base entity
- **Audit Fields**: Inherited from base entity (createdAt, updatedAt, deletedAt)

### Column Specifications
| Column | Type | Length | Nullable | Default | Purpose |
|--------|------|--------|----------|---------|---------|
| uuid | uuid | - | NO | Generated | Primary identifier |
| tongPlaceUUID | uuid | - | NO | - | Foreign key to TongPlace |
| method | simple-json | - | NO | - | Payment method data |
| billingKey | varchar | 400 | YES | NULL | Recurring payment key |

### API Documentation
All fields are documented with Swagger `@ApiProperty` decorators including:
- Field descriptions in Korean
- Required/optional flags
- Nullability specifications
- Business context explanations

## Reconstruction Guidelines

### Entity Recreation Steps
1. **Base Setup**
   ```typescript
   import { RemoBaseWIthOutPKParanoidEntity } from '../../../base/remoBaseEntity';
   import { Entity, Column, ManyToOne, JoinColumn, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';
   ```

2. **Entity Declaration**
   ```typescript
   @Entity()
   export class PaymentMethod extends RemoBaseWIthOutPKParanoidEntity
   ```

3. **Primary Key Configuration**
   ```typescript
   @PrimaryGeneratedColumn('uuid')
   uuid: string;
   ```

4. **Relationship Setup**
   ```typescript
   @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
   @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
   @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid', nullable: false })
   tongPlace: TongPlace | (TongPlace & string) | string;
   ```

5. **Data Fields**
   ```typescript
   @Column({ type: 'simple-json' })
   method: object | (object & boolean) | boolean;
   
   @Column({ type: 'varchar', length: 400, nullable: true })
   billingKey: string;
   ```

6. **API Documentation**
   - Add `@ApiProperty` decorators with Korean descriptions
   - Specify required/nullable properties
   - Include business context in descriptions

### Database Migration
When recreating this entity, ensure:
1. Foreign key constraints to `tong_places` table
2. JSON column support for `method` field
3. VARCHAR length constraint for `billingKey`
4. Cascade delete behavior configuration

### Integration Requirements
- Import and register in `PaymentMethodModule`
- Configure TypeORM repository provider
- Ensure Toss Payment service integration
- Set up appropriate API endpoints and DTOs

## Domain Context

### System Map Reference
- **Domain**: Payment System (P1 Priority)
- **Location**: `/src/handler/payment-method/` (11 files total)
- **Related Modules**: `payments/` (57 files, largest payment module)

### Terminology Alignment
- **PaymentMethod**: 결제수단 (Payment method in 현장통 domain)
- **TongPlace**: 현장 (Construction site)
- **BillingKey**: 정기결제키 (Recurring payment key)

### Architecture Compliance
- Follows established 현장통 entity patterns
- Implements standard TypeORM decorators
- Uses paranoid deletion strategy
- Integrates with external payment provider (Toss)

---

*This documentation reflects the payment method entity structure as of the current codebase analysis. The entity serves as a foundational component for payment processing within construction site management workflows.*