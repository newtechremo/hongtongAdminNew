# Organization Quota Entities Documentation

## Overview

The `/src/handler/organization-quota/entities/` folder contains TypeORM entity definitions for organization-level quota management in the HongTong system. These entities define the database schema and relationships for managing quota allocations at the organization level.

## Purpose

This module provides entity classes for:
- **Organization Quota Management**: Database model for organization-level quota configurations
- **Subscription Integration**: Links quotas to subscription plans
- **Service Quota Relationships**: Manages relationships with atomic quota configurations
- **Resource Type Categorization**: Organizes quotas by organization resource types

## Technical Architecture

### File Structure
```
src/handler/organization-quota/entities/
└── organization-quota.entity.ts    # Main organization quota entity
```

### Dependencies
- **Internal**: 
  - `../../../base/remoBaseEntity` - Base entity with paranoid versioning
  - `../../../types/quota-type` - Type definitions for quota keys
  - `../../../utils/EnumUtil` - Enum utility functions
  - `../../../utils/MarkDownUtils` - Markdown documentation utilities
  - `../enums/organization-quota.enum` - Organization quota type enums
  - `../../service-quota/` - Service quota entity and enums
  - `../../subscribe-plans/` - Subscription plan entity
- **External**: 
  - `typeorm` - ORM decorators and utilities
  - `@nestjs/swagger` - API documentation decorators
- **Framework**: TypeORM entity pattern with NestJS Swagger integration

## Core Implementation

### 1. Organization Quota Entity

#### Entity Declaration
```typescript
@Entity()
export class OrganizationQuota extends RemoBaseParanoidVersioningEntity
```

#### Inheritance Analysis
- **Base Class**: `RemoBaseParanoidVersioningEntity`
- **Features**: 
  - Paranoid deletion (soft delete)
  - Versioning support
  - Standard base fields (id, uuid, timestamps)
- **Benefits**: Audit trail, data recovery, version tracking

### 2. Entity Properties

#### Type Property
```typescript
@ApiProperty({
  description: `Quota 적용받을 조직 리소스 타입.${lineBreakFromMD}
  ${generateGFMTable([['종류'], getKeysFromEnum(ServiceQuotaEnum)])}`,
  required: true,
  nullable: false,
  enum: getKeysFromEnum(OrganizationQuotaEnum),
})
@Column({ nullable: false })
type: TOrganizationResourceKey;
```

**Analysis**:
- **Purpose**: Defines the organization resource type that the quota applies to
- **Type**: `TOrganizationResourceKey` (custom type definition)
- **Constraints**: Non-nullable, required field
- **Documentation**: Includes generated GFM table of available types
- **Validation**: Enum-based validation using `OrganizationQuotaEnum`

#### Atomic Quota Relationship
```typescript
@ApiProperty({
  description: `구독 상품별 Quota 리스트.`,
  required: true,
  nullable: false,
})
@OneToMany(
  () => ServiceQuota,
  (serviceQuota) => serviceQuota.organizationQuota,
  {
    nullable: false,
    onDelete: 'CASCADE',
  },
)
atomicQuota: ServiceQuota[];
```

**Analysis**:
- **Relationship**: One-to-Many with ServiceQuota
- **Purpose**: Links to specific quota configurations per subscription
- **Cascade**: DELETE cascade ensures data consistency
- **Business Logic**: Organization quota can have multiple service quotas
- **Constraint**: Non-nullable relationship

#### Subscribe Plan Relationship
```typescript
@ManyToOne(() => SubscribePlan, (subscribePlan) => subscribePlan.quota, {
  nullable: true,
  onDelete: 'CASCADE',
})
@JoinColumn({ name: 'subscribePlanUUID', referencedColumnName: 'uuid' })
subscribePlan: SubscribePlan;
```

**Analysis**:
- **Relationship**: Many-to-One with SubscribePlan
- **Purpose**: Associates quota with specific subscription plan
- **Foreign Key**: `subscribePlanUUID` references SubscribePlan.uuid
- **Optionality**: Nullable (quota can exist without subscription plan)
- **Cascade**: DELETE cascade maintains referential integrity

## Business Logic

### Quota Management Hierarchy
```
SubscribePlan (1) -> OrganizationQuota (Many) -> ServiceQuota (Many)
```

1. **Subscription Plan**: Defines service tier and features
2. **Organization Quota**: Categorizes quotas by organization resource type
3. **Service Quota**: Specific quota limits and configurations

### Resource Type Management
- **Organization-Level**: Quotas apply to entire organization/company
- **Type-Based Categorization**: Different resource types have separate quotas
- **Subscription Integration**: Quota limits tied to subscription plans
- **Service Granularity**: Detailed quota management through ServiceQuota

### Data Integrity Features
- **Paranoid Deletion**: Soft delete preserves quota history
- **Versioning**: Tracks quota configuration changes
- **Cascade Deletion**: Maintains referential integrity
- **Enum Validation**: Ensures valid resource types

## Integration Points

### 1. With Service Quota System
```typescript
// OrganizationQuota -> ServiceQuota (One-to-Many)
OrganizationQuota.atomicQuota -> ServiceQuota[]
```
- Enables granular quota management
- Allows multiple quota configurations per organization type
- Supports subscription-specific quota variations

### 2. With Subscription Plans
```typescript
// SubscribePlan -> OrganizationQuota (One-to-Many)
SubscribePlan.quota -> OrganizationQuota[]
```
- Links quota limits to subscription tiers
- Enables tiered service offerings
- Supports plan-based quota enforcement

### 3. With Quota Type System
```typescript
// Uses OrganizationQuotaEnum for type validation
type: TOrganizationResourceKey
```
- Ensures consistent quota categorization
- Provides type-safe quota operations
- Enables enum-based validation

### 4. With Base Entity Framework
```typescript
// Inherits from RemoBaseParanoidVersioningEntity
- Standard fields (id, uuid, timestamps)
- Paranoid deletion capabilities
- Version tracking features
```

## Technical Specifications

### Database Schema
```sql
-- Generated table structure
CREATE TABLE organization_quota (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  type VARCHAR(255) NOT NULL,
  subscribePlanUUID VARCHAR(36),
  version INT DEFAULT 1,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  FOREIGN KEY (subscribePlanUUID) REFERENCES subscribe_plan(uuid) ON DELETE CASCADE,
  INDEX idx_organization_quota_type (type),
  INDEX idx_organization_quota_plan (subscribePlanUUID)
);
```

### Relationship Constraints
- **ServiceQuota**: CASCADE DELETE ensures cleanup of dependent quotas
- **SubscribePlan**: CASCADE DELETE removes quotas when plan is deleted
- **Paranoid**: Soft delete preserves data for audit purposes

### Performance Considerations
- **Indexed Columns**: type, subscribePlanUUID for fast lookups
- **Lazy Loading**: Relationships loaded on demand
- **Cascade Operations**: Efficient bulk operations on related data

## Usage Examples

### Creating Organization Quota
```typescript
const organizationQuota = new OrganizationQuota();
organizationQuota.type = OrganizationQuotaEnum.USER_MANAGEMENT;
organizationQuota.subscribePlan = subscribePlan;
// atomicQuota will be populated through ServiceQuota creation
```

### Querying with Relations
```typescript
const quota = await organizationQuotaRepository.findOne({
  where: { uuid: quotaUUID },
  relations: ['atomicQuota', 'subscribePlan'],
});
```

### Type-based Filtering
```typescript
const userQuotas = await organizationQuotaRepository.find({
  where: { type: OrganizationQuotaEnum.USER_MANAGEMENT },
  relations: ['atomicQuota'],
});
```

## Reconstruction Guidelines

### Adding New Properties
1. **Column Definition**: Add appropriate TypeORM decorators
2. **API Documentation**: Include Swagger @ApiProperty decorator
3. **Validation**: Add validation decorators if needed
4. **Migration**: Create database migration for schema changes

### Modifying Relationships
1. **Impact Assessment**: Analyze existing relationship dependencies
2. **Migration Strategy**: Plan data migration for relationship changes
3. **Cascade Rules**: Update cascade options as needed
4. **Index Optimization**: Consider index changes for new relationships

### Enum Integration
1. **Type Updates**: Update `TOrganizationResourceKey` type definition
2. **Enum Synchronization**: Ensure enum values match type constraints
3. **Documentation**: Update generated GFM tables
4. **Validation**: Test enum validation across the stack

### Best Practices
- Maintain paranoid deletion for audit trails
- Use UUID-based foreign key relationships
- Include comprehensive API documentation
- Implement proper cascade rules for data integrity
- Use enum-based validation for categorical fields

## System Context

### Priority Level: P2 (Supporting Functionality)
- Supports organization-level quota management
- Enables subscription-based quota allocation
- Provides foundation for resource limitation enforcement

### Domain Placement
- **Module**: `organization-quota` (organization quota management)
- **Layer**: Data/Persistence layer (Entity)
- **Scope**: Organization quota data model

### Related Components
- `organization-quota/dto/` - Uses this entity for DTO property inheritance
- `service-quota/entities/` - Related through atomicQuota relationship
- `subscribe-plans/entities/` - Related through subscribePlan relationship
- `organization-quota/enums/` - Provides type validation

## Future Considerations

### Potential Enhancements
1. **Quota History**: Track quota limit changes over time
2. **Usage Tracking**: Add current usage counters
3. **Alert Thresholds**: Add quota warning levels
4. **Multi-tenancy**: Support organization hierarchy

### Scalability Considerations
- Entity structure supports multiple subscription models
- Relationship design allows for quota complexity growth
- Paranoid deletion preserves historical data
- Index strategy supports efficient quota lookups

---

**Note**: This entity serves as the central data model for organization-level quota management, providing the foundation for subscription-based resource limitation and quota enforcement across the HongTong platform.