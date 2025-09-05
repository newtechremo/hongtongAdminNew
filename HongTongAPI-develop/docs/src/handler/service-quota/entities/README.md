# Service Quota Entities Documentation

## Component Overview

The **Service Quota Entities** component defines the database model for service quotas in the 현장통 system. This is a supporting P2 component that manages service-level quota configurations and their relationships with organization quotas and subscription plans.

**Location**: `./src/handler/service-quota/entities/`  
**Type**: FOLDER (P2 - Supporting functionality)  
**Files**: 1 entity file  

## Technical Architecture

### File Structure
```
src/handler/service-quota/entities/
└── service-quota.entity.ts     # ServiceQuota entity definition
```

### Dependencies

#### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity classes
- `../../../types/quota-type` - Quota type definitions
- `../../../utils/EnumUtil` - Enum utility functions
- `../../../utils/MarkDownUtils` - Documentation utilities
- `../enums/service-quota.enum` - Service quota enums
- `../../subscribe-plan-atomic-quota/entities/subscribe-plan-atomic-quota.entity` - Atomic quota entity
- `../../organization-quota/entities/organization-quota.entity` - Organization quota entity

#### External Dependencies
- `typeorm` - ORM decorators and functionality
- `@nestjs/swagger` - API documentation decorators

## Core Implementation

### ServiceQuota Entity

**File**: `service-quota.entity.ts:14`

```typescript
@Entity()
export class ServiceQuota extends RemoBaseParanoidVersioningEntity {
  @Column({ nullable: false })
  type: TServiceCategoryKeyForQuota;
  
  @OneToMany(
    () => SubscribePlanAtomicQuota,
    (subscribePlanAtomicQuota) => subscribePlanAtomicQuota.serviceQuota,
    { nullable: false, onDelete: 'CASCADE' }
  )
  atomicQuota: SubscribePlanAtomicQuota[];
  
  @ManyToOne(
    () => OrganizationQuota,
    (organizationQuota) => organizationQuota.atomicQuota,
    { nullable: true, onDelete: 'CASCADE' }
  )
  @JoinColumn({ name: 'organizationQuotaUUID', referencedColumnName: 'uuid' })
  organizationQuota: OrganizationQuota;
}
```

**Purpose**: Defines service-level quota configurations that can be applied to different subscription plans and organization types.

## Business Logic and Rules

### Entity Structure

#### Core Properties

1. **type** - Service category identifier
   - Type: `TServiceCategoryKeyForQuota` (enum-based)
   - Values: Storage, UserRegister, SendSMS
   - Required: Yes (nullable: false)
   - Purpose: Identifies which service this quota applies to

2. **atomicQuota** - Atomic quota configurations
   - Type: `SubscribePlanAtomicQuota[]` (One-to-Many relationship)
   - Required: Yes (nullable: false)
   - Cascade: DELETE (removes atomic quotas when service quota is deleted)
   - Purpose: Defines actual quota limits for different subscription plans

3. **organizationQuota** - Parent organization quota
   - Type: `OrganizationQuota` (Many-to-One relationship)
   - Required: No (nullable: true)
   - Cascade: DELETE (removes service quota when organization quota is deleted)
   - Purpose: Links service quota to organization-level quota configuration

### Inheritance Hierarchy

```typescript
ServiceQuota extends RemoBaseParanoidVersioningEntity
  ↓
RemoBaseParanoidVersioningEntity extends RemoBaseParanoidEntity
  ↓
RemoBaseParanoidEntity extends RemoBaseEntity
  ↓
BaseEntity (TypeORM)
```

**Inherited Properties**:
- `id` - Primary key
- `uuid` - Unique identifier
- `createdAt` - Creation timestamp
- `updatedAt` - Modification timestamp
- `deletedAt` - Soft deletion timestamp
- `version` - Version for optimistic locking

### Service Types

The entity supports three service categories:

1. **Storage** - 파일 저장소 할당량
   - File upload quotas
   - Storage space limits
   - Document storage quotas

2. **UserRegister** - 사용자 등록 할당량
   - User registration limits
   - Account creation quotas
   - User capacity limits

3. **SendSMS** - SMS 발송 할당량
   - SMS sending limits
   - Message quotas
   - Communication quotas

## Integration Points

### Database Integration
- **MySQL Table**: `service_quotas`
- **Soft Deletion**: Supports paranoid deletion with `deletedAt`
- **Versioning**: Optimistic locking with version column
- **Cascading**: Automatic cleanup of related records

### Relationship Management

#### One-to-Many with SubscribePlanAtomicQuota
```typescript
@OneToMany(
  () => SubscribePlanAtomicQuota,
  (subscribePlanAtomicQuota) => subscribePlanAtomicQuota.serviceQuota,
  { nullable: false, onDelete: 'CASCADE' }
)
```
- Each ServiceQuota can have multiple atomic quotas
- Atomic quotas are automatically deleted when service quota is removed

#### Many-to-One with OrganizationQuota
```typescript
@ManyToOne(
  () => OrganizationQuota,
  (organizationQuota) => organizationQuota.atomicQuota,
  { nullable: true, onDelete: 'CASCADE' }
)
```
- Multiple service quotas can belong to one organization quota
- Service quota is deleted when parent organization quota is removed

### API Integration
- Swagger documentation with GFM table formatting
- Enum validation for service types
- Relationship metadata for API clients

## Technical Specifications

### Database Schema
```sql
CREATE TABLE service_quotas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  type VARCHAR(50) NOT NULL,
  organizationQuotaUUID VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  version INT DEFAULT 1,
  FOREIGN KEY (organizationQuotaUUID) REFERENCES organization_quotas(uuid) ON DELETE CASCADE
);
```

### Validation Rules
- **Type validation**: Must be one of ServiceQuotaEnum values
- **Relationship validation**: OrganizationQuota must exist if specified
- **Atomic quota validation**: At least one atomic quota must be associated

### API Documentation
```typescript
@ApiProperty({
  description: `Quota 지정될 서비스 종류.${lineBreakFromMD}
  ${generateGFMTable([['종류'], getKeysFromEnum(ServiceQuotaEnum)])}`,
  required: true,
  nullable: false,
  enum: getKeysFromEnum(ServiceQuotaEnum),
})
```

## Usage Examples

### Entity Creation
```typescript
const serviceQuota = new ServiceQuota();
serviceQuota.type = 'Storage';
serviceQuota.atomicQuota = []; // Will be populated via relationship
serviceQuota.organizationQuota = organizationQuotaInstance;
```

### Repository Operations
```typescript
// Find with relationships
const serviceQuota = await serviceQuotaRepository.findOne({
  where: { uuid: quotaUUID },
  relations: ['atomicQuota', 'organizationQuota']
});

// Find by service type
const storageQuotas = await serviceQuotaRepository.find({
  where: { type: 'Storage' }
});
```

### Query Builder Usage
```typescript
const quotas = await serviceQuotaRepository
  .createQueryBuilder('sq')
  .leftJoinAndSelect('sq.atomicQuota', 'aq')
  .leftJoinAndSelect('sq.organizationQuota', 'oq')
  .where('sq.type = :type', { type: 'Storage' })
  .getMany();
```

## Reconstruction Guidelines

### Adding New Service Types
1. Update `ServiceQuotaEnum` with new service type
2. Update `TServiceCategoryKeyForQuota` type definition
3. Consider impact on existing quota configurations
4. Update API documentation and validation

### Extending Entity Properties
1. **New columns**: Add with appropriate TypeORM decorators
2. **Relationships**: Follow existing cascade patterns
3. **Validation**: Add ApiProperty decorators for documentation
4. **Migration**: Create database migration for schema changes

### Modifying Relationships
1. **New relationships**: Consider cascade implications
2. **Existing relationships**: Ensure backward compatibility
3. **Join columns**: Use consistent naming conventions
4. **Indexes**: Add for performance optimization

## Performance Considerations

### Database Optimization
- **Indexes**: Add indexes on frequently queried columns (type, organizationQuotaUUID)
- **Relationships**: Use lazy loading for large datasets
- **Soft deletion**: Consider impact on query performance

### Query Optimization
- **Eager loading**: Load relationships when needed
- **Pagination**: Implement for large result sets
- **Caching**: Consider Redis caching for frequently accessed quotas

## Security Considerations

### Access Control
- **UUID-based access**: Prevents sequential ID enumeration
- **Soft deletion**: Maintains audit trail
- **Versioning**: Prevents concurrent modification issues

### Data Integrity
- **Cascade deletion**: Ensures related data consistency
- **Foreign key constraints**: Maintains referential integrity
- **Validation**: Prevents invalid service type assignments

## Error Handling

### Common Issues
- **Invalid service type**: Enum validation failure
- **Missing relationships**: Atomic quota requirements
- **Cascade deletion**: Unintended data loss

### Validation Errors
- **Type mismatch**: Invalid ServiceQuotaEnum values
- **Relationship errors**: Invalid organization quota references
- **Constraint violations**: Database integrity issues

## Testing Requirements

### Unit Tests
- Entity creation with valid data
- Relationship loading and persistence
- Validation rule enforcement

### Integration Tests
- Database schema migration
- Cascade deletion behavior
- Query performance testing

### Relationship Tests
- One-to-many atomic quota relationships
- Many-to-one organization quota relationships
- Cascade deletion scenarios

---

**Documentation Status**: ✅ Complete  
**Last Updated**: 2024-07-14  
**Component Priority**: P2 (Supporting functionality)  
**Analysis Level**: Standard analysis focusing on main interfaces and key logic