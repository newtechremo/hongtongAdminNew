# Organization Quota Enums Documentation

## Component Overview

The **Organization Quota Enums** component defines the organizational resource types that can have service quotas applied to them. This is a supporting P2 component that provides type definitions for the quota management system.

**Location**: `./src/handler/organization-quota/enums/`  
**Type**: FOLDER (P2 - Supporting functionality)  
**Files**: 1 enum file  

## Technical Architecture

### File Structure
```
src/handler/organization-quota/enums/
└── organization-quota.enum.ts     # Organization resource type definitions
```

### Dependencies

#### Internal Dependencies
- None (standalone enum definitions)

#### External Dependencies
- No external dependencies

## Core Implementation

### OrganizationQuotaEnum

**File**: `organization-quota.enum.ts:1`

```typescript
export enum OrganizationQuotaEnum {
  Contractor = 'Contractor',
  PartnerCompany = 'PartnerCompany',
  TongPlace = 'TongPlace',
}
```

**Purpose**: Defines the three organizational resource types that can have service quotas applied to them in the 현장통 system.

## Business Logic and Rules

### Organization Resource Types

1. **Contractor** - 근로자 (Individual Workers)
   - Applied to individual contractor quota limits
   - Referenced in contractor-related service quotas

2. **PartnerCompany** - 협력사 (Partner Companies)
   - Applied to partner company quota limits
   - Referenced in partner-company-related service quotas

3. **TongPlace** - 현장 (Construction Sites)
   - Applied to construction site quota limits
   - Referenced in tong-place-related service quotas

### Domain Context

This enum is used throughout the quota management system to:
- Type organizational resources in `OrganizationQuota` entity
- Validate quota assignment targets
- Support service quota configuration per organization type

## Integration Points

### Database Integration
- Used as column type in `OrganizationQuota` entity
- Provides type safety for quota resource assignments

### Service Integration
- Referenced in `ServiceQuota` entities for quota targeting
- Used in quota validation and enforcement logic

### API Integration
- Exposed in Swagger documentation with GFM table formatting
- Used in quota creation and update DTOs

## Technical Specifications

### Enum Values
- **String-based enum**: Each value maps to its string representation
- **Consistent naming**: Follows PascalCase convention
- **Domain alignment**: Matches core business entities (Contractor, PartnerCompany, TongPlace)

### Type Safety
- Provides compile-time type checking for quota assignments
- Prevents invalid organization types in quota configuration

## Usage Examples

### In Entity Definition
```typescript
@Column({ nullable: false })
type: TOrganizationResourceKey; // Uses OrganizationQuotaEnum values
```

### In API Documentation
```typescript
@ApiProperty({
  description: `조직 리소스 타입.${lineBreakFromMD}
  ${generateGFMTable([['종류'], getKeysFromEnum(OrganizationQuotaEnum)])}`,
  enum: getKeysFromEnum(OrganizationQuotaEnum),
})
```

### In Type Definitions
```typescript
// Refers to quota-type.ts for TOrganizationResourceKey
export type TOrganizationResourceKey = keyof typeof OrganizationQuotaEnum;
```

## Reconstruction Guidelines

### Adding New Organization Types
1. Add new enum value with descriptive name
2. Update related type definitions in `quota-type.ts`
3. Consider impact on existing quota configurations
4. Update API documentation and validation

### Maintenance Considerations
- Keep enum values aligned with business domain entities
- Ensure consistency with database schema
- Maintain backward compatibility when modifying values
- Update related documentation when changing enum

### Testing Requirements
- Verify enum values are correctly exported
- Test integration with quota entity validation
- Ensure API documentation generates correctly
- Validate type safety in consuming components

## Performance Considerations

- **Lightweight**: Simple enum with minimal runtime overhead
- **Compile-time optimization**: TypeScript compiles to efficient JavaScript
- **Memory efficient**: String-based enum values are interned

## Security Considerations

- **Input validation**: Enum provides type safety for API inputs
- **Access control**: No direct security implications as this is a type definition
- **Data integrity**: Prevents invalid organization types in quota system

---

**Documentation Status**: ✅ Complete  
**Last Updated**: 2024-07-14  
**Component Priority**: P2 (Supporting functionality)  
**Analysis Level**: Standard analysis focusing on main interfaces and key logic