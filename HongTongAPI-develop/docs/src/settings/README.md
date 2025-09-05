# Settings Module Documentation

## Overview
The settings module contains configuration constants and quota management for the HongTong API system. It provides structured definitions for subscription plans, resource quotas, and system-wide configuration values.

## Module Structure

### Core Files
- **QuotaManager.ts**: Main resource enumeration and common type definitions
- **quota-constants.ts**: Centralized quota records combining all quota types
- **subscribe-plan-constants.ts**: [Empty file] - Placeholder for subscription plan constants

### Quota Categories
The module organizes quota configurations into four main categories:

1. **excel-pdf-quota/**: Excel and PDF generation/download limits
2. **sms-quota/**: SMS sending quotas for national and global messages  
3. **storage-quota/**: File storage size, count, and download limits
4. **user-register-quota/**: User registration limits per organization

## Technical Architecture

### Type System
```typescript
// Core quota types from ../types/quota-type
type TDefaultAtomicQuotaRecord = {
  type: string;
  value: number;
  unitOfValue: string;
};

type TDefaultSubscribePlanAtomicQuotaRecord = {
  [key: string]: TDefaultAtomicQuotaRecord;
};

type TBySubscribePlanQuotaRecord = {
  PROMOTION: TDefaultSubscribePlanAtomicQuotaRecord;
  BASIC: TDefaultSubscribePlanAtomicQuotaRecord;
  FREE: TDefaultSubscribePlanAtomicQuotaRecord;
  PRO: TDefaultSubscribePlanAtomicQuotaRecord;
  'PAY-AS-YOU-GO': TDefaultSubscribePlanAtomicQuotaRecord;
};
```

### Resource Enumeration
The `RESOURCE_ENUM` defines API endpoint paths for all system resources:
- `/v1/contractors`, `/v1/partner-companies`, `/v1/tong-places`
- Attendance endpoints: `/contractor-attendances`, `/team-attendances`
- Permission endpoints: `/contractor-permissions`, `/team-permissions`
- Document endpoints: `/documents`, `/documents/contractors`
- Administrative endpoints: `/admins`, `/status`

### Subscription Plans
The system supports five subscription tiers:
1. **FREE**: Basic free tier with limited quotas
2. **BASIC**: Entry-level paid plan
3. **PRO**: Professional plan with enhanced limits
4. **PROMOTION**: Special promotional tier
5. **PAY-AS-YOU-GO**: Usage-based pricing model

## Implementation Details

### Quota Structure Pattern
Each quota type follows a consistent pattern:
```typescript
// Atomic quota record
export const DefaultBasicStorageLengthQuotaRecord: TDefaultAtomicQuotaRecord = {
  type: 'StorageLengthQuota',
  value: 1500,
  unitOfValue: 'LENGTH'
};

// Subscription plan quota record
export const DefaultBasicStorageQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord = {
  LengthQuota: DefaultBasicStorageLengthQuotaRecord,
  SizeQuota: DefaultBasicStorageSizeQuotaRecord,
  DownloadQuota: DefaultBasicStorageDownloadQuotaRecord
};
```

### Excel/PDF Quota Examples
- **Promotion Plan**: 300MB size limit, 1000 downloads, 1000 API calls
- **Basic Plan**: Similar structure with different limits
- **Free Plan**: Reduced quotas for cost control

### SMS Quota Examples  
- **National SMS**: 500 messages for free tier
- **Global SMS**: 0 messages for free tier (premium feature)
- Separate quotas for TongPlace, PartnerCompany, and Contractor contexts

### Storage Quota Examples
- **Basic Plan**: 1.5GB storage, 1500 files, 3000 downloads
- **Pro Plan**: Enhanced limits for professional use
- **Free Plan**: Minimal storage for evaluation

### User Registration Quota Examples
- **Pro Plan**: 1000 user registrations across all entity types
- Separate tracking for TongPlace, PartnerCompany, and Contractor registrations

## Business Logic and Rules

### Quota Hierarchy
1. **Organization Level**: TongPlace, PartnerCompany, Contractor
2. **Service Level**: Storage, UserRegister, SendSms, ExcelPdf  
3. **Resource Level**: Length, Size, Count, Download quotas
4. **Subscription Level**: FREE, BASIC, PRO, PROMOTION, PAY-AS-YOU-GO

### Quota Enforcement
- All quota records are `Object.freeze()` for immutability
- Quotas are enforced at service layer through dependency injection
- Different units supported: LENGTH, GB, MB, COUNT

### Common Enums
- **PERMISSION_STATE**: REQUESTED, ALLOWED, DISALLOWED
- **INITIALIZATION_STATE**: 5-stage initialization process (0-5)
- **HIDDEN_STATE**: ALL, HIDDEN, VISIBLE
- **GENDER_ENUM**: MAN, WOMAN
- **SIGNUP_METHOD**: remo, kakao, google, facebook, apple

## Integration Points

### Dependencies
- `../handler/users/enum/user-type.enum`: User type definitions
- `../types/quota-type`: Quota type definitions
- Individual quota files from subdirectories

### Usage Context
- Referenced by subscription plan management
- Used in API rate limiting and resource allocation
- Integrated with payment processing for plan upgrades
- Connected to user registration and organization management

## Technical Specifications

### File Organization
```
settings/
├── QuotaManager.ts              # Core enums and types
├── quota-constants.ts           # Centralized quota definitions
├── subscribe-plan-constants.ts  # [Empty] Plan constants
├── excel-pdf-quota/             # 5 plan files
├── sms-quota/                   # 5 plan files  
├── storage-quota/               # 5 plan files
└── user-register-quota/         # 5 plan files
```

### Configuration Pattern
Each quota category contains 5 files for each subscription plan:
- `basic-{category}-constants.ts`
- `free-{category}-constants.ts` 
- `pro-{category}-constants.ts`
- `promotion-{category}-constants.ts`
- `pay-as-you-go-{category}-constants.ts`

### Data Immutability
All quota records use `Object.freeze()` to ensure configuration immutability at runtime, preventing accidental modification of quota limits.

## Reconstruction Guidelines

### Adding New Quota Types
1. Create new quota category directory
2. Define atomic quota records with type/value/unit pattern
3. Create subscription plan atomic quota records
4. Add to centralized quota-constants.ts
5. Update type definitions in ../types/quota-type

### Modifying Quota Values
1. Locate appropriate plan file in quota category
2. Update numeric values while preserving structure
3. Ensure Object.freeze() is maintained
4. Test quota enforcement in dependent services

### Adding New Subscription Plans
1. Add plan to TBySubscribePlanQuotaRecord type
2. Create plan-specific constants in all quota categories
3. Update centralized quota records
4. Implement plan in payment processing system

### Resource Endpoint Updates
1. Add new endpoint to RESOURCE_ENUM
2. Ensure consistent kebab-case naming
3. Update API versioning if needed
4. Coordinate with controller implementations

This settings module provides the foundation for quota management and system configuration, supporting the multi-tier subscription model and resource allocation strategies of the HongTong platform.