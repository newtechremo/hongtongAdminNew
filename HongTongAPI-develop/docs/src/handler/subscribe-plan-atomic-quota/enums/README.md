# Subscribe Plan Atomic Quota Enums

## Overview

The `subscribe-plan-atomic-quota/enums` folder contains enumeration definitions for the atomic quota type system in the HongTong subscription management domain. This is a **P2 supporting module** that provides type definitions for resource quota management in subscription plans.

## Technical Architecture

### File Structure
```
src/handler/subscribe-plan-atomic-quota/enums/
└── atomic-quota-type.enum.ts    # Atomic quota type definitions
```

### Domain Placement
- **Parent Module**: Subscribe Plan Atomic Quota Management
- **Domain**: Payment & Subscription System
- **Priority**: P2 (Supporting functionality)
- **Type**: Configuration/Enumeration

## Core Implementation

### AtomicQuotaTypeEnum

**File**: `atomic-quota-type.enum.ts`

```typescript
export enum AtomicQuotaTypeEnum {
  LengthQuota = 'LengthQuota',
  SizeQuota = 'SizeQuota', 
  DownloadQuota = 'DownloadQuota',
  CallCountQuota = 'CallCountQuota',
}
```

**Purpose**: Defines the fundamental types of atomic quotas that can be applied to subscription plans.

**Enum Values**:
- `LengthQuota`: Limits based on content length/character count
- `SizeQuota`: Limits based on file or data size
- `DownloadQuota`: Limits based on download counts
- `CallCountQuota`: Limits based on API call frequencies

## Business Logic

### Quota System Integration
This enum integrates with the broader quota management system:

1. **Subscription Plans**: Each plan can have multiple atomic quotas
2. **Resource Management**: Different quota types control different resource usage
3. **Usage Monitoring**: System tracks consumption against these quota types
4. **Enforcement**: Prevents resource overuse based on quota type limits

### Usage Context
- **Length Quotas**: Applied to text content, document titles, descriptions
- **Size Quotas**: Applied to file uploads, document storage
- **Download Quotas**: Applied to file downloads, report generations  
- **Call Count Quotas**: Applied to API endpoint usage, third-party integrations

## Dependencies

### Internal Dependencies
- Referenced by `AtomicQuota` entity
- Used in `SubscribePlanAtomicQuota` associations
- Integrated with quota template systems

### External Dependencies
- None (standalone enum definition)

## Integration Points

### Database Integration
- Used as enum column type in `atomic_quota` table
- Referenced in subscription plan quota mappings
- Stored as string values in MySQL

### API Integration
- Used in quota creation/update DTOs
- Returned in quota status responses
- Validated in subscription plan management

### Service Integration
- **Quota Service**: Uses for quota type validation
- **Subscription Service**: References for plan creation
- **Usage Monitoring**: Tracks consumption by quota type

## Technical Specifications

### Enum Characteristics
- **Type**: String-based enum
- **Values**: Self-referential (key = value)
- **Immutable**: Static definitions
- **Validation**: Used with `@IsIn()` decorators

### Naming Convention
- **Pattern**: `{Resource}Quota` format
- **Case**: PascalCase for enum values
- **Descriptive**: Clear resource type indication

## Reconstruction Guidelines

### Adding New Quota Types
1. **Analysis**: Identify new resource types requiring quotas
2. **Naming**: Follow `{Resource}Quota` pattern
3. **Integration**: Update related DTOs and entities
4. **Migration**: Add database migrations if needed
5. **Documentation**: Update this file and related docs

### Modification Considerations
- **Breaking Changes**: Enum value changes affect database
- **Backward Compatibility**: Consider existing subscription plans
- **Migration Path**: Plan data migration for value changes
- **API Impact**: Update OpenAPI specifications

### Dependencies Management
When modifying:
1. Update `AtomicQuota` entity references
2. Modify related DTO validation rules
3. Update database constraints
4. Review quota calculation logic
5. Test subscription plan functionality

## Development Notes

### Design Patterns
- **Enum Pattern**: Simple string enumeration
- **Self-Documenting**: Values are descriptive
- **Type Safety**: Provides compile-time checking

### Best Practices
- Keep enum values descriptive and unambiguous
- Maintain consistency with related quota enums
- Consider internationalization needs
- Document business meaning of each quota type

### Performance Considerations
- **Memory**: Minimal impact (static enum)
- **Database**: Indexed string values
- **Validation**: Fast string comparison

## Related Components

### Sibling Modules
- `atomic-quota/` - Core quota entity definitions
- `organization-quota/` - Organization-level quotas
- `service-quota/` - Service-specific quotas
- `subscribe-plans/` - Subscription plan management

### Integration Modules
- `payments/` - Payment processing integration
- `users/` - User quota management
- `tong-places/` - Workspace quota allocation

## Usage Examples

### DTO Validation
```typescript
@IsIn(Object.values(AtomicQuotaTypeEnum))
quotaType: AtomicQuotaTypeEnum;
```

### Service Implementation
```typescript
switch (quotaType) {
  case AtomicQuotaTypeEnum.LengthQuota:
    return validateTextLength(content, limit);
  case AtomicQuotaTypeEnum.SizeQuota:
    return validateFileSize(file, limit);
  // ...
}
```

### Database Query
```typescript
const quotas = await repository.find({
  where: { type: AtomicQuotaTypeEnum.CallCountQuota }
});
```

---

*This component provides essential type definitions for the subscription quota system, enabling precise resource management and billing control in the HongTong platform.*