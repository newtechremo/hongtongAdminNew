# Excel PDF Quota Settings

## Component Overview

**Path**: `./src/settings/excel-pdf-quota/`  
**Type**: FOLDER (Configuration Settings)  
**Priority**: P3 (Configuration/Utilities)  
**Files**: 5 files  

This folder contains quota configuration constants for Excel and PDF file processing across different subscription plans in the HongTong construction site management system.

## Technical Architecture

### Structure
```
src/settings/excel-pdf-quota/
├── basic-excel-pdf-quota-constants.ts        # Basic plan quotas
├── free-excel-pdf-quota-constants.ts         # Free plan quotas
├── pay-as-you-go-excel-pdf-quota-constants.ts # Pay-as-you-go plan quotas
├── pro-excel-pdf-quota-constants.ts          # Pro plan quotas
└── promotion-excel-pdf-quota-constants.ts    # Promotional plan quotas
```

### Purpose
- **Subscription Plan Management**: Defines quota limits for different pricing tiers
- **File Processing Limits**: Controls Excel and PDF file generation and download limits
- **Resource Management**: Prevents system overload through quota enforcement
- **Business Model Support**: Enables tiered pricing model with feature limitations

## Core Implementation Details

### Quota Types

#### Length Quota
- **Type**: `ExcelPdfLengthQuota`
- **Unit**: `LENGTH` (number of rows/pages)
- **Purpose**: Limits the size of generated Excel/PDF files

#### Size Quota
- **Type**: `ExcelPdfSizeQuota`
- **Unit**: `MB`, `GB`, `TB`
- **Purpose**: Limits the file size of generated documents

#### Download Quota
- **Type**: `ExcelPdfDownloadQuota`
- **Unit**: `COUNT` (number of downloads)
- **Purpose**: Limits the number of file downloads per period

#### Call Count Quota
- **Type**: `ExcelPdfCallCountQuota`
- **Unit**: `COUNT` (API calls)
- **Purpose**: Limits the number of API calls for file generation

### Subscription Plan Quotas

#### Free Plan
```typescript
LengthQuota: 150 LENGTH
SizeQuota: 150 MB
DownloadQuota: 300 COUNT
CallCountQuota: 300 COUNT
```

#### Promotion Plan
```typescript
LengthQuota: 300 LENGTH
SizeQuota: 300 MB
DownloadQuota: 1000 COUNT
CallCountQuota: 1000 COUNT
```

#### Basic Plan
```typescript
LengthQuota: 500 LENGTH
SizeQuota: 500 MB
DownloadQuota: 1000 COUNT
CallCountQuota: 1000 COUNT
```

#### Pro Plan
```typescript
LengthQuota: 3500 LENGTH
SizeQuota: 3 GB
DownloadQuota: 3500 COUNT
CallCountQuota: 3500 COUNT
```

#### Pay-as-you-go Plan
```typescript
LengthQuota: 35000 LENGTH
SizeQuota: 3 TB
DownloadQuota: 70000 COUNT
CallCountQuota: 70000 COUNT
```

## Business Logic and Rules

### Quota Enforcement
- **Immutable Configuration**: All quota records are frozen using `Object.freeze()`
- **Type Safety**: Strongly typed quota records prevent configuration errors
- **Consistent Structure**: All plans follow the same quota structure pattern

### Plan Hierarchy
1. **Free**: Entry-level with minimal quotas
2. **Promotion**: Limited-time enhanced free tier
3. **Basic**: Standard paid tier with moderate quotas
4. **Pro**: Professional tier with high quotas
5. **Pay-as-you-go**: Enterprise tier with maximum quotas

### Usage Patterns
- **Document Generation**: Attendance reports, safety documents, compliance reports
- **File Export**: Excel spreadsheets for data analysis and reporting
- **PDF Creation**: Formatted reports for printing and sharing
- **Bulk Operations**: Mass export of construction site data

## Dependencies

### Internal Dependencies
- `../../types/quota-type`: TypeScript type definitions for quota structures
- Type definitions: `TDefaultAtomicQuotaRecord`, `TDefaultSubscribePlanAtomicQuotaRecord`

### External Dependencies
- None (pure configuration constants)

## Integration Points

### System Integration
- **Quota Management System**: Integrated with subscription and billing modules
- **File Processing Services**: Used by Excel and PDF generation services
- **API Rate Limiting**: Enforced at controller and service levels
- **Subscription Validation**: Checked during file operation requests

### Usage Flow
1. **Plan Selection**: User selects subscription plan
2. **Quota Assignment**: System assigns appropriate quota constants
3. **Operation Request**: User requests file generation/download
4. **Quota Check**: System validates against current usage and limits
5. **Operation Processing**: Approved operations proceed with quota tracking

## Technical Specifications

### Data Structure
```typescript
interface TDefaultAtomicQuotaRecord {
  type: string;
  value: number;
  unitOfValue: string;
}

interface TDefaultSubscribePlanAtomicQuotaRecord {
  LengthQuota: TDefaultAtomicQuotaRecord;
  SizeQuota: TDefaultAtomicQuotaRecord;
  DownloadQuota: TDefaultAtomicQuotaRecord;
  CallCountQuota: TDefaultAtomicQuotaRecord;
}
```

### Supported Operations
- Quota constant retrieval
- Plan-based quota assignment
- Limit validation
- Usage tracking support

## Usage Examples

### Quota Configuration
```typescript
// Basic plan Excel/PDF quotas
export const DefaultBasicExcelPdfQuotaRecord = Object.freeze({
  LengthQuota: { type: 'ExcelPdfLengthQuota', value: 500, unitOfValue: 'LENGTH' },
  SizeQuota: { type: 'ExcelPdfSizeQuota', value: 500, unitOfValue: 'MB' },
  DownloadQuota: { type: 'ExcelPdfDownloadQuota', value: 1000, unitOfValue: 'COUNT' },
  CallCountQuota: { type: 'ExcelPdfCallCountQuota', value: 1000, unitOfValue: 'COUNT' }
});
```

### Plan-Based Quota Selection
```typescript
// Service layer usage
const getPlanQuota = (planType: string) => {
  switch (planType) {
    case 'FREE': return DefaultFreeExcelPdfQuotaRecord;
    case 'BASIC': return DefaultBasicExcelPdfQuotaRecord;
    case 'PRO': return DefaultProExcelPdfQuotaRecord;
    case 'PAY_AS_YOU_GO': return DefaultPayAsYouGoExcelPdfQuotaRecord;
    case 'PROMOTION': return DefaultPromotionExcelPdfQuotaRecord;
    default: return DefaultFreeExcelPdfQuotaRecord;
  }
};
```

## Reconstruction Guidelines

### Setup Requirements
1. **Type Definitions**: Ensure `../../types/quota-type` contains proper type definitions
2. **Consistent Structure**: All quota files must follow the same pattern
3. **Immutable Configuration**: Use `Object.freeze()` for all quota records

### Adding New Plans
1. **File Creation**: Create new `{plan}-excel-pdf-quota-constants.ts` file
2. **Quota Definition**: Define all four quota types with appropriate limits
3. **Export Pattern**: Follow the established naming convention
4. **Integration**: Update quota selection logic to include new plan

### Modifying Quotas
1. **Value Updates**: Modify quota values based on business requirements
2. **Unit Changes**: Update units if needed (MB → GB, etc.)
3. **New Quota Types**: Add new quota types following established patterns
4. **Validation**: Ensure all plans maintain consistent quota structure

### Best Practices
- **Business Alignment**: Ensure quotas align with subscription pricing
- **Resource Planning**: Consider system resource implications of quota limits
- **User Experience**: Balance feature access with system performance
- **Monitoring**: Implement usage tracking to validate quota effectiveness

### Common File Processing Scenarios
1. **Attendance Reports**: Monthly Excel exports for payroll processing
2. **Safety Documents**: PDF generation for compliance reporting
3. **Site Analytics**: Data export for construction progress analysis
4. **Bulk Operations**: Mass export of worker and site information

---

**Note**: This quota configuration system is part of the P3 priority level components, providing essential business logic for subscription plan management. The tiered quota system enables the HongTong platform to offer flexible pricing options while maintaining system performance and resource control.