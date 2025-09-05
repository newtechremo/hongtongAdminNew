# Atomic Quota Entities Documentation

## Component Overview

**Path**: `./src/handler/atomic-quota/entities`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Module**: Atomic Quota Management  

### Purpose
This entities folder contains the core data model for atomic quota management in the HongTong system. It defines the database schema and business logic for individual quota units that can be combined to create comprehensive resource limitation systems for subscription plans and organizational resource management.

## Technical Architecture

### Structure
```
entities/
└── atomic-quota.entity.ts
```

### Dependencies
- **TypeORM**: Core ORM functionality (`Column`, `Entity`, `JoinColumn`, `ManyToOne`)
- **NestJS Swagger**: API documentation (`ApiProperty`)
- **Base Entity**: `RemoBaseParanoidVersioningEntity` from system base
- **Type Definitions**: Quota-related types from `../../../types/quota-type`
- **Utility Functions**: Markdown and enum utilities
- **Related Entities**: `SubscribePlanAtomicQuota` entity

## Core Implementation

### AtomicQuota Entity

**File**: `atomic-quota.entity.ts`

#### Class Definition
```typescript
@Entity()
export class AtomicQuota extends RemoBaseParanoidVersioningEntity
```

#### Inheritance Hierarchy
- **Base**: `RemoBaseParanoidVersioningEntity`
- **Features Inherited**:
  - Primary key (`id`)
  - UUID (`uuid`)
  - Timestamps (`createdAt`, `updatedAt`)
  - Soft delete (`deletedAt`)
  - Version control (`version`)
  - Paranoid deletion support

#### Entity Properties

##### quotaType: TAtomicQuotaType
```typescript
@Column({ nullable: false })
quotaType: TAtomicQuotaType;
```
- **Type**: Enum from `AtomicQuotaTypeEnum`
- **Database**: Non-nullable column
- **Purpose**: Categorizes the type/nature of the quota
- **API Documentation**: Auto-generated table showing all available quota types
- **Business Logic**: Determines quota classification for management and billing

##### type: TResourceQuota
```typescript
@Column({ nullable: false })
type: TResourceQuota;
```
- **Type**: Enum from `ResourceQuotaEnum`
- **Database**: Non-nullable column
- **Purpose**: Specifies the exact resource being limited
- **Available Types**:
  - **User Management**: `UserRegisterLengthQuota`
  - **SMS Services**: `SendNationalSMSQuota`, `SendGlobalSMSQuota`
  - **Storage**: `StorageSizeQuota`, `StorageLengthQuota`, `StorageDownloadQuota`
  - **Document Processing**: `ExcelPdfSizeQuota`, `ExcelPdfLengthQuota`, `ExcelPdfDownloadQuota`, `ExcelPdfCallCountQuota`

##### value: number
```typescript
@Column({ nullable: false, default: 0 })
value: number;
```
- **Type**: Numeric value
- **Database**: Non-nullable with default 0
- **Purpose**: The actual quota limit amount
- **Business Logic**: Interpreted based on `unitOfValue` setting
- **Examples**:
  - Storage: `100` (when unit is GB = 100 GB)
  - API Calls: `1000` (when unit is COUNT = 1000 calls)
  - Files: `500` (when unit is LENGTH = 500 files)

##### unitOfValue: TResourceStorageUnitOfValue
```typescript
@Column({ nullable: false })
unitOfValue: TResourceStorageUnitOfValue;
```
- **Type**: Enum from `ResourceStorageUnitOfValueEnum`
- **Database**: Non-nullable column
- **Purpose**: Defines measurement unit for the value
- **Storage Units**: `TB`, `GB`, `MB`, `KB`, `B` (bytes hierarchy)
- **Count Units**: `COUNT` (API calls, operations)
- **Length Units**: `LENGTH` (items, files, users)

##### subscribePlanAtomicQuota: SubscribePlanAtomicQuota
```typescript
@ManyToOne(
  () => SubscribePlanAtomicQuota,
  (subscribePlanAtomicQuota) => subscribePlanAtomicQuota.atomicQuota,
  { nullable: true }
)
@JoinColumn({ name: 'subscribePlanQuotaUUID', referencedColumnName: 'uuid' })
subscribePlanAtomicQuota: SubscribePlanAtomicQuota;
```
- **Relationship**: Many-to-One (optional)
- **Purpose**: Links quota to subscription plan allocation
- **Foreign Key**: `subscribePlanQuotaUUID` → `SubscribePlanAtomicQuota.uuid`
- **Business Logic**: Enables quota to be part of subscription plan offerings

#### API Documentation Features

##### Auto-Generated Documentation
The entity uses sophisticated Swagger documentation with:

1. **Enum Tables**: Automatically generated GFM (GitHub Flavored Markdown) tables
2. **Type Safety**: Enum validation with proper type checking
3. **Business Context**: Detailed descriptions explaining usage and purpose
4. **Multi-line Descriptions**: Rich documentation with line breaks and formatting

##### Documentation Utilities Used
- `generateGFMTable()`: Creates formatted tables for enum values
- `lineBreakFromMD`: Handles markdown line breaks in API docs
- `getKeysFromEnum()`: Extracts enum keys for documentation
- `getEnumValues()`: Gets enum values for Swagger

## Business Logic & Rules

### Quota Composition System
1. **Atomic Nature**: Individual quota units that can be combined
2. **Resource Specificity**: Each quota targets a specific system resource
3. **Unit Flexibility**: Support for various measurement units
4. **Subscription Integration**: Direct linkage to subscription plan management

### Resource Quota Categories

#### User Management Quotas
- **UserRegisterLengthQuota**: 
  - Controls maximum user registrations
  - Unit: `LENGTH` (count of users)
  - Use Case: Multi-tenant user limits

#### Communication Quotas
- **SendNationalSMSQuota**: 
  - National SMS sending limits
  - Unit: `COUNT` (number of SMS)
  - Use Case: Communication service billing
- **SendGlobalSMSQuota**: 
  - International SMS limits
  - Unit: `COUNT`
  - Use Case: Premium communication features

#### Storage Quotas
- **StorageSizeQuota**: 
  - Total storage space allocation
  - Units: `TB`, `GB`, `MB`, `KB`, `B`
  - Use Case: File storage limitations
- **StorageLengthQuota**: 
  - Maximum file count
  - Unit: `LENGTH`
  - Use Case: File quantity limits
- **StorageDownloadQuota**: 
  - Download bandwidth/count limits
  - Units: `COUNT` or size units
  - Use Case: Bandwidth management

#### Document Processing Quotas
- **ExcelPdfSizeQuota**: 
  - Document size limitations
  - Units: Storage units
  - Use Case: Document processing resource limits
- **ExcelPdfLengthQuota**: 
  - Document count limits
  - Unit: `LENGTH`
  - Use Case: Processing volume control
- **ExcelPdfDownloadQuota**: 
  - Document download limits
  - Units: `COUNT` or size
  - Use Case: Download bandwidth control
- **ExcelPdfCallCountQuota**: 
  - API call limitations for document operations
  - Unit: `COUNT`
  - Use Case: API usage billing

### Unit Conversion & Validation
- **Storage Hierarchy**: TB > GB > MB > KB > B (1024x conversion)
- **Count Units**: Direct numeric values
- **Length Units**: Direct item counts
- **Business Rules**: Unit must be appropriate for resource type

## Integration Points

### Subscription Management
- **SubscribePlanAtomicQuota**: Links quotas to subscription plans
- **Business Flow**: Plans → Plan Quotas → Atomic Quotas → Resource Limits
- **Billing Integration**: Quota usage drives billing calculations

### Resource Monitoring
- **Usage Tracking**: System monitors actual usage against quota limits
- **Enforcement**: Services check quotas before allowing operations
- **Alerts**: Warning systems for quota approaching limits

### Administrative Management
- **Quota Creation**: Administrative interfaces for quota definition
- **Plan Assignment**: Assignment of quotas to subscription plans
- **Monitoring**: Usage analytics and quota effectiveness tracking

## Technical Specifications

### Database Schema
```sql
CREATE TABLE atomic_quota (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  quotaType VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  value INT NOT NULL DEFAULT 0,
  unitOfValue VARCHAR(10) NOT NULL,
  subscribePlanQuotaUUID VARCHAR(36),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  version INT DEFAULT 1,
  
  FOREIGN KEY (subscribePlanQuotaUUID) REFERENCES subscribe_plan_atomic_quota(uuid)
);
```

### Indexes Recommended
- Primary: `id`
- Unique: `uuid`
- Foreign Key: `subscribePlanQuotaUUID`
- Business: `(quotaType, type)` for quota lookup
- Soft Delete: `deletedAt` for paranoid queries

### Performance Considerations
- **Soft Delete Queries**: Always include `deletedAt IS NULL` condition
- **Enum Validation**: Database-level constraints recommended for enum fields
- **Relationship Loading**: Consider lazy loading for subscription plan relationships

## Reconstruction Guidelines

### To Recreate This Component

1. **Base Entity Setup**:
   ```typescript
   import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
   
   @Entity()
   export class AtomicQuota extends RemoBaseParanoidVersioningEntity
   ```

2. **Core Properties**:
   ```typescript
   @Column({ nullable: false })
   quotaType: TAtomicQuotaType;
   
   @Column({ nullable: false })
   type: TResourceQuota;
   
   @Column({ nullable: false, default: 0 })
   value: number;
   
   @Column({ nullable: false })
   unitOfValue: TResourceStorageUnitOfValue;
   ```

3. **Relationship Setup**:
   ```typescript
   @ManyToOne(() => SubscribePlanAtomicQuota, plan => plan.atomicQuota, { nullable: true })
   @JoinColumn({ name: 'subscribePlanQuotaUUID', referencedColumnName: 'uuid' })
   subscribePlanAtomicQuota: SubscribePlanAtomicQuota;
   ```

4. **API Documentation**:
   ```typescript
   @ApiProperty({
     description: `Detailed description with enum table`,
     enum: getEnumValues(EnumType),
     required: true,
     nullable: false,
   })
   ```

### Required Dependencies
```json
{
  "typeorm": "^0.3.11",
  "@nestjs/swagger": "^6.1.4",
  "class-validator": "^0.14.0"
}
```

### Required Type Definitions
- `TAtomicQuotaType` from quota-type definitions
- `TResourceQuota` from quota-type definitions  
- `TResourceStorageUnitOfValue` from quota-type definitions
- Corresponding enum definitions

### Migration Script Template
```typescript
// Migration for AtomicQuota table
export class CreateAtomicQuotaTable implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'atomic_quota',
      columns: [
        // Base entity columns
        // Quota-specific columns
        // Relationship columns
      ],
      foreignKeys: [
        // SubscribePlanAtomicQuota relationship
      ]
    }));
  }
}
```

## Domain Context

### Quota Management Philosophy
- **Atomic Design**: Small, composable units that build complex systems
- **Resource Agnostic**: Flexible system supporting various resource types
- **Business Scalability**: Easy addition of new quota types and resources
- **Multi-tenant Support**: Different quota allocations per organization

### HongTong System Integration
- **Construction Management**: Resource limits for construction site features
- **Document Processing**: Limits on document generation and processing
- **Communication**: SMS and notification quotas
- **Storage**: File and data storage limitations
- **User Management**: User registration and access limits

### Business Value
- **Cost Control**: Prevents resource overuse and unexpected costs
- **Service Tiering**: Enables different service levels through quotas
- **Performance Management**: Prevents system overload through usage limits
- **Revenue Management**: Direct connection to subscription billing systems

---

**Note**: This entity serves as the foundational building block for the HongTong quota management system, providing flexible, composable resource limitation capabilities that integrate seamlessly with subscription management and billing systems.