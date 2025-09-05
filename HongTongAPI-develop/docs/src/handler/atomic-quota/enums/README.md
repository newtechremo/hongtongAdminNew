# Atomic Quota Enums Documentation

## Overview

The `/src/handler/atomic-quota/enums/` folder contains TypeScript enum definitions that categorize and define different types of resource quotas in the HongTong system. These enums provide type-safe constants for quota management and resource allocation across the platform.

## Purpose

This module defines enumeration constants for:
- **Resource Quota Types**: Categories of quotas available in the system
- **Storage Units**: Units of measurement for quota values (TB, GB, MB, etc.)
- **Quota Categories**: Organized groupings of related quota types

## Technical Architecture

### File Structure
```
src/handler/atomic-quota/enums/
├── resource-quota.enum.ts          # Main quota type definitions
└── resource-storage-unit-of-value.enum.ts  # Unit measurement definitions
```

### Dependencies
- **Internal**: Part of the atomic-quota module
- **External**: None (pure TypeScript enums)
- **Framework**: Standard TypeScript enum pattern

## Core Implementation

### 1. Resource Quota Categories

#### User Quota Types (`ResourceUserQuotaEnum`)
```typescript
export enum ResourceUserQuotaEnum {
  UserRegisterLengthQuota = 'UserRegisterLengthQuota',
  SendNationalSMSQuota = 'SendNationalSMSQuota',
  SendGlobalSMSQuota = 'SendGlobalSMSQuota',
}
```
**Purpose**: Defines user-related quota limitations
- `UserRegisterLengthQuota`: Limits number of user registrations
- `SendNationalSMSQuota`: Limits domestic SMS sending
- `SendGlobalSMSQuota`: Limits international SMS sending

#### Storage Quota Types (`ResourceStorageQuotaEnum`)
```typescript
export enum ResourceStorageQuotaEnum {
  StorageSizeQuota = 'StorageSizeQuota',
  StorageLengthQuota = 'StorageLengthQuota',
  StorageDownloadQuota = 'StorageDownloadQuota',
}
```
**Purpose**: Defines storage-related quota limitations
- `StorageSizeQuota`: Limits total storage size usage
- `StorageLengthQuota`: Limits number of files stored
- `StorageDownloadQuota`: Limits download operations

#### Excel/PDF Quota Types (`ResourceExcelQuotaEnum`)
```typescript
export enum ResourceExcelQuotaEnum {
  ExcelPdfSizeQuota = 'ExcelPdfSizeQuota',
  ExcelPdfLengthQuota = 'ExcelPdfLengthQuota',
  ExcelPdfDownloadQuota = 'ExcelPdfDownloadQuota',
  ExcelPdfCallCountQuota = 'ExcelPdfCallCountQuota',
}
```
**Purpose**: Defines document processing quota limitations
- `ExcelPdfSizeQuota`: Limits total size of Excel/PDF files
- `ExcelPdfLengthQuota`: Limits number of Excel/PDF files
- `ExcelPdfDownloadQuota`: Limits Excel/PDF download operations
- `ExcelPdfCallCountQuota`: Limits API calls for Excel/PDF processing

### 2. Unified Resource Quota Enum

#### Master Quota Enum (`ResourceQuotaEnum`)
```typescript
export enum ResourceQuotaEnum {
  UserRegisterLengthQuota = 'UserRegisterLengthQuota',
  SendNationalSMSQuota = 'SendNationalSMSQuota',
  SendGlobalSMSQuota = 'SendGlobalSMSQuota',
  StorageSizeQuota = 'StorageSizeQuota',
  StorageLengthQuota = 'StorageLengthQuota',
  StorageDownloadQuota = 'StorageDownloadQuota',
  ExcelPdfSizeQuota = 'ExcelPdfSizeQuota',
  ExcelPdfLengthQuota = 'ExcelPdfLengthQuota',
  ExcelPdfDownloadQuota = 'ExcelPdfDownloadQuota',
  ExcelPdfCallCountQuota = 'ExcelPdfCallCountQuota',
}
```
**Purpose**: Provides a unified enum combining all quota types for comprehensive quota management

### 3. Unit of Measurement Enum

#### Storage Unit Values (`ResourceStorageUnitOfValueEnum`)
```typescript
export enum ResourceStorageUnitOfValueEnum {
  TB = 'TB',
  GB = 'GB',
  MB = 'MB',
  KB = 'KB',
  B = 'B',
  COUNT = 'COUNT',
  LENGTH = 'LENGTH',
}
```
**Purpose**: Defines measurement units for quota values
- **Storage Units**: TB, GB, MB, KB, B for file/storage size quotas
- **Count Units**: COUNT for quantity-based quotas
- **Length Units**: LENGTH for array/list length quotas

## Business Logic

### Quota Management Strategy
1. **Categorized Quotas**: Different resource types have separate quota categories
2. **Unified Access**: `ResourceQuotaEnum` provides single point of access to all quota types
3. **Flexible Units**: Support for various measurement units (size, count, length)
4. **Type Safety**: TypeScript enums ensure compile-time validation

### Resource Classification
- **User Resources**: Registration limits, SMS quotas
- **Storage Resources**: File storage, downloads
- **Document Processing**: Excel/PDF handling limits
- **API Resources**: Call count limitations

## Integration Points

### 1. With Atomic Quota Entity
- Used as property types in quota entity definitions
- Validates quota type consistency across the system

### 2. With Organization Quota
- Provides quota type definitions for organization-level limits
- Ensures consistent quota categorization

### 3. With Service Quota
- Defines service-level quota types
- Enables granular resource management

### 4. With Subscription Plans
- Maps quota types to subscription tier limitations
- Enables tiered service offerings

## Technical Specifications

### Enum Design Pattern
```typescript
// Pattern: String enum with self-referencing values
export enum ResourceQuotaEnum {
  EnumKey = 'EnumKey',  // Value matches key for clarity
}
```

### Benefits
- **Type Safety**: Compile-time checking of quota types
- **Autocomplete**: IDE support for available quota options
- **Refactoring**: Easy to rename across codebase
- **Consistency**: Standardized quota type definitions

### Usage Examples
```typescript
// Type-safe quota type selection
const quotaType: ResourceQuotaEnum = ResourceQuotaEnum.StorageSizeQuota;

// Unit specification
const unit: ResourceStorageUnitOfValueEnum = ResourceStorageUnitOfValueEnum.GB;

// Category-specific operations
const userQuotas = Object.values(ResourceUserQuotaEnum);
const storageQuotas = Object.values(ResourceStorageQuotaEnum);
```

## Reconstruction Guidelines

### Adding New Quota Types
1. **Identify Category**: Determine if it fits existing categories or needs new one
2. **Add to Category Enum**: Include in appropriate category enum
3. **Update Master Enum**: Add to `ResourceQuotaEnum`
4. **Consider Units**: Ensure appropriate unit types exist
5. **Update Documentation**: Document new quota purpose and usage

### Modifying Existing Quotas
1. **Check Dependencies**: Identify all usages before changes
2. **Migration Strategy**: Plan data migration if enum values change
3. **Backward Compatibility**: Consider maintaining old values during transition
4. **Testing**: Verify quota calculations remain accurate

### Best Practices
- Use descriptive, self-documenting enum values
- Maintain consistency in naming patterns
- Group related quotas in category enums
- Keep the master enum synchronized with category enums
- Document business purpose of each quota type

## System Context

### Priority Level: P2 (Supporting Functionality)
- Supports quota management across the platform
- Enables subscription tier differentiation
- Provides foundation for resource limitation enforcement

### Domain Placement
- **Module**: `atomic-quota` (quota management domain)
- **Layer**: Configuration/Constants layer
- **Scope**: System-wide quota type definitions

### Related Components
- `atomic-quota/entities/` - Uses these enums for entity properties
- `organization-quota/` - Inherits quota types for organization limits
- `service-quota/` - Uses quota types for service-level limits
- `subscribe-plans/` - Maps quotas to subscription tiers

---

**Note**: This enum module provides the foundational constants for the entire quota management system in HongTong, ensuring type safety and consistent quota categorization across all quota-related operations.