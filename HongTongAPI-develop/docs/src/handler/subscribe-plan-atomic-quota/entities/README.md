# Subscribe Plan Atomic Quota Entity Documentation

## Component Overview

**Location**: `./src/handler/subscribe-plan-atomic-quota/entities`  
**Type**: Database Entity (P2 Priority)  
**Purpose**: Core entity defining the relationship between subscription plans and atomic quotas  

This entity manages the mapping between subscription plan types and their associated atomic quota configurations, enabling flexible quota management across different subscription tiers.

## Architecture & Structure

### File Organization
```
entities/
└── subscribe-plan-atomic-quota.entity.ts  # Main entity definition
```

### Technical Architecture
- **Pattern**: TypeORM Entity with relationship mappings
- **Inheritance**: Extends RemoBaseParanoidVersioningEntity for audit capabilities
- **Relationships**: One-to-Many with AtomicQuota, Many-to-One with ServiceQuota
- **Documentation**: Swagger-integrated with rich API documentation

## Entity Definition

### Class Structure
```typescript
@Entity()
export class SubscribePlanAtomicQuota extends RemoBaseParanoidVersioningEntity
```

### Inheritance Hierarchy
```
RemoBaseParanoidVersioningEntity
└── SubscribePlanAtomicQuota
    ├── Base audit fields (id, uuid, createdAt, updatedAt, deletedAt, version)
    ├── Custom subscription plan fields
    └── Relationship mappings
```

## Field Specifications

### 1. type (Subscription Plan Type)
**Purpose**: Identifies the specific subscription plan type for quota association

**Database Configuration**:
```typescript
@Column({ nullable: false })
type: TRemoSubscribePlanType;
```

**API Documentation**:
- **Description**: Quota 의 종류를 나타냄 (Represents the type of quota)
- **Required**: true
- **Nullable**: false
- **Enum**: SubscriptionType enumeration values
- **Format**: Includes GFM table showing available subscription types

**Business Rules**:
- Must be a valid subscription plan type from SubscriptionType enum
- Cannot be null or empty
- Identifies the subscription tier (e.g., BASIC, PREMIUM, ENTERPRISE)

### 2. atomicQuota (Atomic Quota Collection)
**Purpose**: Collection of atomic quotas associated with this subscription plan

**Database Configuration**:
```typescript
@OneToMany(
  () => AtomicQuota,
  (atomicQuota) => atomicQuota.subscribePlanAtomicQuota,
  {
    nullable: false,
    onDelete: 'CASCADE',
  },
)
atomicQuota: AtomicQuota[];
```

**Relationship Characteristics**:
- **Type**: One-to-Many (one plan can have multiple atomic quotas)
- **Cascade**: DELETE CASCADE (deleting plan removes associated quotas)
- **Nullable**: false (plan must have at least one quota)
- **Foreign Key**: subscribePlanAtomicQuota reference in AtomicQuota entity

**API Documentation**:
- **Description**: Quota 리스트 (Quota list)
- **Required**: true
- **Nullable**: false

### 3. serviceQuota (Service Quota Reference)
**Purpose**: Optional reference to parent service-level quota configuration

**Database Configuration**:
```typescript
@ManyToOne(() => ServiceQuota, (serviceQuota) => serviceQuota.atomicQuota, {
  nullable: true,
  onDelete: 'CASCADE',
})
@JoinColumn({ name: 'serviceUUID', referencedColumnName: 'uuid' })
serviceQuota: ServiceQuota;
```

**Relationship Characteristics**:
- **Type**: Many-to-One (multiple plan quotas can belong to one service quota)
- **Cascade**: DELETE CASCADE (deleting service quota removes plan quotas)
- **Nullable**: true (plan quotas can exist independently)
- **Join Column**: serviceUUID → ServiceQuota.uuid

## Dependencies

### Internal Dependencies
```typescript
// Base Entity
import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity'

// Related Entities
import { AtomicQuota } from '../../atomic-quota/entities/atomic-quota.entity'
import { ServiceQuota } from '../../service-quota/entities/service-quota.entity'

// Types and Enums
import { TRemoSubscribePlanType } from '../../../types/goods/subscribe-plan-type'
import { SubscriptionType } from '../../subscribe-plans/enums/subscribe-plan.enum'

// Utilities
import { generateGFMTable, lineBreakFromMD } from '../../../utils/MarkDownUtils'
import { getKeysFromEnum } from '../../../utils/EnumUtil'
```

### External Dependencies
```typescript
// TypeORM
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm'

// NestJS Swagger
import { ApiProperty } from '@nestjs/swagger'
import { getEnumValues } from '@nestjs/swagger/dist/utils/enum.utils'
```

## Business Logic & Rules

### Subscription Plan Type Management
- **Plan Hierarchy**: Supports different subscription tiers with varying quota limits
- **Type Validation**: Ensures only valid subscription types are assigned
- **Quota Grouping**: Groups related atomic quotas under specific plan types

### Quota Association Rules
- **Mandatory Quotas**: Each subscription plan must have at least one atomic quota
- **Cascade Deletion**: Removing a plan automatically removes associated atomic quotas
- **Quota Inheritance**: Can optionally inherit quotas from service-level configurations

### Service Integration
- **Optional Service Binding**: Plans can be associated with service-level quotas
- **Hierarchical Structure**: Supports service → plan → atomic quota hierarchy
- **Flexible Architecture**: Allows standalone plan quotas or service-integrated quotas

## Database Schema

### Table Structure
```sql
CREATE TABLE subscribe_plan_atomic_quota (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  version INT DEFAULT 1,
  type VARCHAR(50) NOT NULL,
  serviceUUID VARCHAR(36) NULL,
  
  FOREIGN KEY (serviceUUID) REFERENCES service_quota(uuid) ON DELETE CASCADE
);
```

### Indexes
- Primary Index: `id`
- Unique Index: `uuid`
- Foreign Key Index: `serviceUUID`
- Type Index: `type` (for plan type filtering)

### Relationship Tables
```sql
-- AtomicQuota references this entity
-- AtomicQuota.subscribePlanAtomicQuotaUUID → SubscribePlanAtomicQuota.uuid
```

## Integration Points

### With Atomic Quota System
- **Primary Integration**: Manages atomic quota collections for subscription plans
- **Cascade Management**: Ensures atomic quota lifecycle follows plan lifecycle
- **Quota Configuration**: Provides structure for plan-specific quota limits

### With Service Quota System  
- **Optional Integration**: Can be part of larger service quota hierarchies
- **Inheritance Patterns**: Supports quota inheritance from service-level configurations
- **Flexible Architecture**: Accommodates both standalone and service-integrated scenarios

### With Subscription Plans Module
- **Type Coordination**: Ensures consistency with subscription plan type definitions
- **Plan Configuration**: Provides quota foundation for subscription plan setup
- **Business Logic Integration**: Supports subscription management workflows

## Usage Examples

### 1. Basic Plan Quota Configuration
```typescript
const planQuota = new SubscribePlanAtomicQuota();
planQuota.type = "PREMIUM";
planQuota.atomicQuota = [
  // Collection of AtomicQuota entities
];
```

### 2. Service-Integrated Plan Quota
```typescript
const planQuota = new SubscribePlanAtomicQuota();
planQuota.type = "ENTERPRISE";
planQuota.serviceQuota = serviceQuotaEntity;
planQuota.atomicQuota = [
  // Inherits or extends service-level quotas
];
```

### 3. Query with Relationships
```typescript
const planWithQuotas = await repository.findOne({
  where: { uuid: planUuid },
  relations: ['atomicQuota', 'serviceQuota']
});
```

## Validation Rules

### Type Validation
- Must be valid SubscriptionType enum value
- Cannot be null or empty
- Must correspond to actual subscription plan configuration

### Atomic Quota Validation
- Must have at least one associated atomic quota
- All associated quotas must be valid AtomicQuota entities
- Cascade deletion ensures referential integrity

### Service Quota Validation
- If specified, must reference valid ServiceQuota entity
- Optional field allows for flexible architecture
- Foreign key constraint ensures referential integrity

## Technical Specifications

### Performance Characteristics
- **Query Performance**: Indexed by type and UUID for efficient lookups
- **Relationship Loading**: Supports eager/lazy loading of atomic quotas
- **Memory Usage**: Efficient relationship mapping with TypeORM

### Database Constraints
```sql
-- Type constraint
CHECK (type IN ('BASIC', 'PREMIUM', 'ENTERPRISE', ...))

-- UUID format constraint  
CHECK (uuid REGEXP '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')

-- Version constraint
CHECK (version >= 1)
```

### API Integration
- **Swagger Documentation**: Automatically generated with rich enum descriptions
- **GFM Table Support**: Displays subscription types in formatted table
- **Type Safety**: Full TypeScript integration for compile-time checking

## Reconstruction Guidelines

### 1. Entity Class Setup
```typescript
@Entity()
export class SubscribePlanAtomicQuota extends RemoBaseParanoidVersioningEntity {
  // Entity implementation
}
```

### 2. Type Field Configuration
```typescript
@ApiProperty({
  description: `Quota 의 종류를 나타냄. 다음과 같은 것이 있음.${lineBreakFromMD}
  ${generateGFMTable([['종류'], getKeysFromEnum(SubscriptionType)])}`,
  required: true,
  nullable: false,
  enum: getEnumValues(SubscriptionType),
})
@Column({ nullable: false })
type: TRemoSubscribePlanType;
```

### 3. Atomic Quota Relationship
```typescript
@ApiProperty({
  description: `Quota 리스트.`,
  required: true,
  nullable: false,
})
@OneToMany(
  () => AtomicQuota,
  (atomicQuota) => atomicQuota.subscribePlanAtomicQuota,
  {
    nullable: false,
    onDelete: 'CASCADE',
  },
)
atomicQuota: AtomicQuota[];
```

### 4. Service Quota Relationship
```typescript
@ManyToOne(() => ServiceQuota, (serviceQuota) => serviceQuota.atomicQuota, {
  nullable: true,
  onDelete: 'CASCADE',
})
@JoinColumn({ name: 'serviceUUID', referencedColumnName: 'uuid' })
serviceQuota: ServiceQuota;
```

### Key Implementation Considerations
- **Relationship Integrity**: Ensure proper cascade configurations for data consistency
- **Type Safety**: Maintain strong typing for subscription plan types
- **Documentation**: Include comprehensive API documentation with examples
- **Performance**: Consider indexing strategies for common query patterns
- **Validation**: Implement proper validation rules for all fields and relationships

## Domain Context

Within the HongTong subscription management ecosystem, this entity serves as:

- **Quota Foundation**: Provides the structural foundation for subscription plan quota management
- **Business Logic Enabler**: Enables flexible subscription tier configurations with varying limits
- **Integration Hub**: Connects subscription plans with granular atomic quota definitions
- **Audit Support**: Maintains comprehensive audit trail through versioning and soft deletion
- **API Consistency**: Ensures consistent quota representation across all API endpoints

The entity follows established patterns from the system architecture and provides a robust foundation for the subscription and quota management subsystem.