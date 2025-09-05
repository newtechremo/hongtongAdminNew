# Storage Quota Settings - Configuration Module

## Overview

The Storage Quota Settings module (`src/settings/storage-quota/`) provides immutable configuration constants defining storage limitations for different subscription plans in the 현장통 (HongTong) construction site management system. This P3 utility module centralizes storage quota definitions for file count, size, and download limits across all subscription tiers.

## Architecture

### Module Structure
```
src/settings/storage-quota/
├── basic-storage-quota-constants.ts      # Basic plan storage quotas
├── free-storage-quota-constants.ts       # Free plan storage quotas  
├── pay-as-you-go-storage-quota-constants.ts # Pay-as-you-go plan storage quotas
├── pro-storage-quota-constants.ts        # Pro plan storage quotas
└── promotion-storage-quota-constants.ts  # Promotion plan storage quotas
```

### Type Dependencies
- **TDefaultAtomicQuotaRecord**: Base quota record type from `../../types/quota-type`
- **TDefaultSubscribePlanAtomicQuotaRecord**: Subscription plan quota wrapper type

## Technical Specifications

### Storage Quota Types

Each plan defines three storage quota dimensions:

1. **StorageLengthQuota**: Maximum number of files that can be stored
2. **StorageSizeQuota**: Maximum total storage size (MB/GB/TB)
3. **StorageDownloadQuota**: Maximum number of file downloads allowed

### Quota Structure

```typescript
const LengthQuota: TDefaultAtomicQuotaRecord = Object.freeze({
  type: 'StorageLengthQuota',
  value: number,
  unitOfValue: 'LENGTH'
});

const SizeQuota: TDefaultAtomicQuotaRecord = Object.freeze({
  type: 'StorageSizeQuota', 
  value: number,
  unitOfValue: 'MB' | 'GB' | 'TB'
});

const DownloadQuota: TDefaultAtomicQuotaRecord = Object.freeze({
  type: 'StorageDownloadQuota',
  value: number,
  unitOfValue: 'COUNT'
});
```

## Subscription Plan Quotas

### Free Plan (`free-storage-quota-constants.ts`)
| Quota Type | Value | Unit |
|------------|-------|------|
| Storage Length | 500 | LENGTH |
| Storage Size | 500 | MB |
| Storage Download | 1,000 | COUNT |

### Promotion Plan (`promotion-storage-quota-constants.ts`)
| Quota Type | Value | Unit |
|------------|-------|------|
| Storage Length | 1,000 | LENGTH |
| Storage Size | 1 | GB |
| Storage Download | 2,000 | COUNT |

### Basic Plan (`basic-storage-quota-constants.ts`)
| Quota Type | Value | Unit |
|------------|-------|------|
| Storage Length | 1,500 | LENGTH |
| Storage Size | 1.5 | GB |
| Storage Download | 3,000 | COUNT |

### Pro Plan (`pro-storage-quota-constants.ts`)
| Quota Type | Value | Unit |
|------------|-------|------|
| Storage Length | 10,000 | LENGTH |
| Storage Size | 10 | GB |
| Storage Download | 10,000 | COUNT |

### Pay-as-you-go Plan (`pay-as-you-go-storage-quota-constants.ts`)
| Quota Type | Value | Unit |
|------------|-------|------|
| Storage Length | 100,000 | LENGTH |
| Storage Size | 10 | TB |
| Storage Download | 200,000 | COUNT |

## Implementation Details

### Immutability Pattern
All quota objects use `Object.freeze()` for immutability:
```typescript
export const DefaultBasicStorageLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageLengthQuota',
    value: 1500,
    unitOfValue: 'LENGTH',
  });
```

### Consolidated Quota Structure
Each plan provides a consolidated quota record:
```typescript
export const DefaultBasicStorageQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultBasicStorageLengthQuotaRecord,
    SizeQuota: DefaultBasicStorageSizeQuotaRecord,
    DownloadQuota: DefaultBasicStorageDownloadQuotaRecord,
  });
```

### Export Pattern
Each file exports 4 constants:
- 3 atomic quota records (Length, Size, Download)
- 1 consolidated subscription plan record

## Integration Points

### File Management Integration
- Integrates with `src/handler/files/` for file upload validation
- Connected to `src/aws/s3.service.ts` for S3 storage management
- Used by file permission systems for access control

### Document System Integration
- Consumed by `src/handler/documents/` for document storage limits
- Connected to document template systems
- Integrated with file sharing mechanisms

### AWS S3 Integration
- Used for S3 bucket quota enforcement
- Connected to CloudFront CDN limits
- Integrated with AWS billing systems

## Business Logic

### Quota Progression
1. **Free Plan**: Basic storage for trial users (500 files, 500MB)
2. **Promotion Plan**: Enhanced storage for promotional offers (1K files, 1GB)
3. **Basic Plan**: Standard storage for regular users (1.5K files, 1.5GB)
4. **Pro Plan**: Premium storage for power users (10K files, 10GB)
5. **Pay-as-you-go Plan**: Enterprise storage for high-volume users (100K files, 10TB)

### Storage Efficiency
- File count limits prevent storage abuse
- Size limits control bandwidth costs
- Download limits manage CDN expenses
- Balanced quotas across all dimensions

## Usage Guidelines

### Accessing Quotas
```typescript
import { 
  DefaultBasicStorageQuotaRecord,
  DefaultProStorageSizeQuotaRecord 
} from './settings/storage-quota/basic-storage-quota-constants';

// Use consolidated record for complete quota set
const basicStorageQuotas = DefaultBasicStorageQuotaRecord;

// Use individual records for specific quota types
const proSizeLimit = DefaultProStorageSizeQuotaRecord.value; // 10
const proSizeUnit = DefaultProStorageSizeQuotaRecord.unitOfValue; // 'GB'
```

### Quota Validation
```typescript
// File count validation
if (fileCount > quotaRecord.LengthQuota.value) {
  throw new Error('File count limit exceeded');
}

// Size validation
if (totalSize > convertToBytes(quotaRecord.SizeQuota.value, quotaRecord.SizeQuota.unitOfValue)) {
  throw new Error('Storage size limit exceeded');
}

// Download validation
if (downloadCount > quotaRecord.DownloadQuota.value) {
  throw new Error('Download limit exceeded');
}
```

## Technical Considerations

### Performance Characteristics
- **Memory Usage**: Minimal - only constant definitions
- **Load Time**: Instant - no runtime computation
- **Scalability**: Excellent - compile-time constants

### Unit Conversion Requirements
Storage size quotas use different units across plans:
- **MB**: Free plan (500 MB)
- **GB**: Promotion (1 GB), Basic (1.5 GB), Pro (10 GB)
- **TB**: Pay-as-you-go (10 TB)

### Quota Enforcement Points
1. **File Upload**: Check length and size quotas before upload
2. **Storage Growth**: Monitor cumulative storage usage
3. **Download Requests**: Track and limit download counts
4. **Billing Cycles**: Reset quotas per billing period

## Reconstruction Guidelines

### Adding New Plans
1. Create new file: `{plan-name}-storage-quota-constants.ts`
2. Define 3 atomic quota constants (Length, Size, Download)
3. Define 1 consolidated subscription plan constant
4. Follow existing naming conventions
5. Export all 4 constants

### Modifying Quotas
1. Update atomic quota `value` field
2. Consider appropriate `unitOfValue` for size quotas
3. Maintain logical progression across plans
4. Ensure consistency with billing systems

### Unit Standardization
- Use appropriate units for each plan tier
- Consider conversion complexity in consuming systems
- Maintain backward compatibility with existing quotas

## Dependencies

### Internal Dependencies
- `../../types/quota-type` - Core quota type definitions
- Integration with file management systems
- Connection to AWS S3 service layer

### External Dependencies
- TypeScript type system for compile-time safety
- AWS S3 for actual storage provisioning
- CloudFront CDN for file delivery

### Storage Services
- **AWS S3**: Primary file storage backend
- **CloudFront**: CDN for file delivery
- **Elastic Beanstalk**: Application hosting with file access

## Security Considerations

### Quota Enforcement
- Server-side validation prevents quota bypass
- Client-side validation provides user feedback
- Audit trails track quota usage patterns

### Resource Protection
- Prevents storage abuse through file count limits
- Controls bandwidth costs through download limits
- Manages storage costs through size limits

---

*This module provides the foundation for storage quota management in the 현장통 system, ensuring efficient resource utilization and fair usage across all subscription plans.*