# Atomic Quota DTO Documentation

## Component Overview

**Path**: `./src/handler/atomic-quota/dto`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Module**: Atomic Quota Management  

### Purpose
This DTO folder defines data transfer objects for atomic quota operations in the HongTong system. It provides type-safe interfaces for creating and deleting atomic quota resources, which are fundamental building blocks for resource usage management and subscription plan allocation.

## Technical Architecture

### Structure
```
dto/
├── create-atomic-quota.dto.ts
└── delete-atomic-quota.dto.ts
```

### Dependencies
- **NestJS Swagger**: `PickType` for DTO composition
- **Parent Entity**: `../entities/atomic-quota.entity.ts`
- **Base Architecture**: Extends from AtomicQuota entity using PickType pattern

## Core Implementation

### CreateAtomicQuotaDto

**File**: `create-atomic-quota.dto.ts`

#### Class Definition
```typescript
export class CreateAtomicQuotaDto extends PickType(AtomicQuota, [
  'quotaType',
  'type',
  'value',
  'unitOfValue',
])
```

#### Purpose
Defines the data structure for creating new atomic quota resources with essential quota configuration properties.

#### Inherited Properties

##### quotaType: TAtomicQuotaType
- **Type**: Enum from AtomicQuotaTypeEnum
- **Purpose**: Specifies the category/type of quota being created
- **Required**: Yes
- **Validation**: Must be valid enum value
- **Business Context**: Determines quota classification for billing and management

##### type: TResourceQuota  
- **Type**: Enum from ResourceQuotaEnum
- **Purpose**: Defines the specific resource being limited
- **Required**: Yes
- **Options Include**:
  - `UserRegisterLengthQuota` - User registration limits
  - `SendNationalSMSQuota` - National SMS sending limits
  - `SendGlobalSMSQuota` - Global SMS sending limits
  - `StorageSizeQuota` - Storage space limits
  - `StorageLengthQuota` - File count limits
  - `StorageDownloadQuota` - Download limits
  - `ExcelPdfSizeQuota` - Excel/PDF size limits
  - `ExcelPdfLengthQuota` - Excel/PDF count limits
  - `ExcelPdfDownloadQuota` - Excel/PDF download limits
  - `ExcelPdfCallCountQuota` - Excel/PDF API call limits

##### value: number
- **Type**: Numeric value
- **Purpose**: Sets the quota limit amount
- **Required**: Yes
- **Default**: 0 (from entity)
- **Business Logic**: Actual limit value interpreted according to unitOfValue

##### unitOfValue: TResourceStorageUnitOfValue
- **Type**: Enum from ResourceStorageUnitOfValueEnum  
- **Purpose**: Defines the unit of measurement for the quota value
- **Required**: Yes
- **Options**:
  - **Storage Units**: `TB`, `GB`, `MB`, `KB`, `B` (bytes)
  - **Count Units**: `COUNT` (API calls, requests)
  - **Length Units**: `LENGTH` (file count, user count)

#### Validation Rules
- All properties inherit validation from the AtomicQuota entity
- Type safety enforced through TypeScript enums
- Required field validation applied automatically

### DeleteAtomicQuotaDto

**File**: `delete-atomic-quota.dto.ts`

#### Class Definition
```typescript
export class DeleteAtomicQuotaDto extends PickType(AtomicQuota, ['uuid'])
```

#### Purpose
Minimal DTO for atomic quota deletion operations requiring only the resource identifier.

#### Properties

##### uuid: string
- **Type**: UUID string
- **Purpose**: Unique identifier for the atomic quota to delete
- **Required**: Yes
- **Validation**: Must be valid UUID format
- **Source**: Inherited from RemoBaseParanoidVersioningEntity via AtomicQuota

#### Usage Context
- RESTful DELETE operations
- Batch deletion operations
- Cleanup processes
- Administrative management tasks

## Business Logic & Rules

### Quota System Architecture
1. **Atomic Units**: Individual quota items that can be combined
2. **Resource Types**: Different system resources that can be limited
3. **Measurement Units**: Flexible unit system for various resource types
4. **Subscription Integration**: Links to subscription plans for billing

### Resource Quota Categories

#### User Management Quotas
- **UserRegisterLengthQuota**: Limits user registration count
- **Usage**: Subscription plan user limits

#### Communication Quotas
- **SendNationalSMSQuota**: National SMS sending limits
- **SendGlobalSMSQuota**: International SMS limits
- **Usage**: Communication service billing

#### Storage Quotas
- **StorageSizeQuota**: Total storage space limits
- **StorageLengthQuota**: File count limits  
- **StorageDownloadQuota**: Download bandwidth/count limits
- **Usage**: File storage and bandwidth management

#### Document Processing Quotas
- **ExcelPdfSizeQuota**: Document size limits
- **ExcelPdfLengthQuota**: Document count limits
- **ExcelPdfDownloadQuota**: Document download limits
- **ExcelPdfCallCountQuota**: API call limits for document operations
- **Usage**: Document processing service limits

### Unit Conversion Logic
- **Storage Units**: Standard binary/decimal conversion (TB → GB → MB → KB → B)
- **Count Units**: Direct numeric values (COUNT, LENGTH)
- **Business Rules**: Units must match resource type context

## Integration Points

### Subscription Plan Integration
- **Related Entity**: SubscribePlanAtomicQuota
- **Relationship**: Many-to-One (AtomicQuota belongs to SubscribePlan)
- **Business Flow**: Quotas are allocated through subscription plans

### API Endpoints
- **POST /atomic-quota**: Uses CreateAtomicQuotaDto
- **DELETE /atomic-quota/:uuid**: Uses DeleteAtomicQuotaDto
- **Context**: Administrative and subscription management operations

### Service Layer Integration
- **AtomicQuotaService**: Processes these DTOs
- **Validation**: Class-validator decorators from entity
- **Transformation**: Class-transformer for proper type conversion

## Technical Specifications

### DTO Composition Pattern
- **PickType Strategy**: Selects specific properties from entity
- **Benefits**: 
  - Type safety maintained
  - Single source of truth (entity)
  - Automatic validation inheritance
  - API documentation generation

### Swagger Documentation
- **Auto-generated**: Properties inherit API documentation from entity
- **Enum Support**: Automatic enum value documentation
- **Validation Rules**: Automatically documented constraints

### Type Safety
- **Compile-time Checking**: TypeScript enum validation
- **Runtime Validation**: Class-validator decorators
- **API Contract**: OpenAPI schema generation

## Reconstruction Guidelines

### To Recreate This Component

1. **Entity First Approach**:
   ```typescript
   // Ensure AtomicQuota entity exists with proper decorators
   import { AtomicQuota } from '../entities/atomic-quota.entity';
   ```

2. **Create DTOs using PickType**:
   ```typescript
   export class CreateAtomicQuotaDto extends PickType(AtomicQuota, [
     'quotaType', 'type', 'value', 'unitOfValue'
   ]) {}
   ```

3. **Minimal Delete DTO**:
   ```typescript
   export class DeleteAtomicQuotaDto extends PickType(AtomicQuota, ['uuid']) {}
   ```

### Dependencies to Install
```json
{
  "@nestjs/swagger": "^6.1.4",
  "class-validator": "^0.14.0",
  "class-transformer": "^0.5.1"
}
```

### Required Enums
- AtomicQuotaTypeEnum (from subscribe-plan-atomic-quota module)
- ResourceQuotaEnum (from atomic-quota enums)
- ResourceStorageUnitOfValueEnum (from atomic-quota enums)

### Usage Examples

#### Creating Quota
```typescript
const createDto: CreateAtomicQuotaDto = {
  quotaType: AtomicQuotaTypeEnum.STORAGE,
  type: ResourceQuotaEnum.StorageSizeQuota,
  value: 100,
  unitOfValue: ResourceStorageUnitOfValueEnum.GB
};
```

#### Deleting Quota
```typescript
const deleteDto: DeleteAtomicQuotaDto = {
  uuid: '123e4567-e89b-12d3-a456-426614174000'
};
```

## Domain Context

### Quota Management System
- **Purpose**: Resource usage limitation and billing management
- **Scope**: System-wide resource allocation control
- **Users**: System administrators, subscription managers
- **Integration**: Billing systems, usage monitoring, subscription management

### HongTong System Context
- **Construction Management**: Resource limits for construction site management features
- **Multi-tenant**: Different quotas for different organizations
- **Scalability**: Flexible quota system supporting various resource types
- **Billing Integration**: Direct connection to subscription and payment systems

---

**Note**: These DTOs follow the established HongTong patterns for entity-driven DTO composition and provide type-safe interfaces for atomic quota resource management operations.