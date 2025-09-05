# User Register Quota Settings - Configuration Module

## Overview

The User Register Quota Settings module (`src/settings/user-register-quota/`) provides immutable configuration constants defining user registration limitations for different subscription plans in the 현장통 (HongTong) construction site management system. This P3 utility module centralizes user registration quota definitions that control the maximum number of users that can be registered across all entity types.

## Architecture

### Module Structure
```
src/settings/user-register-quota/
├── basic-user-register-quota-constants.ts      # Basic plan user registration quotas
├── free-user-register-quota-constants.ts       # Free plan user registration quotas  
├── pay-as-you-go-user-register-quota-constants.ts # Pay-as-you-go plan user registration quotas
├── pro-user-register-quota-constants.ts        # Pro plan user registration quotas
└── promotion-user-register-quota-constants.ts  # Promotion plan user registration quotas
```

### Type Dependencies
- **TDefaultAtomicQuotaRecord**: Base quota record type from `../../types/quota-type`
- **TDefaultSubscribePlanAtomicQuotaRecord**: Subscription plan quota wrapper type

## Technical Specifications

### User Registration Quota Structure

Each quota definition follows this immutable pattern:
```typescript
const UserRegisterQuota: TDefaultAtomicQuotaRecord = Object.freeze({
  type: 'UserRegisterLengthQuota',
  value: number,
  unitOfValue: 'LENGTH'
});
```

### Entity Coverage

Each plan defines quotas for three entity types:
- **TongPlace**: Construction sites (현장) - maximum users per site
- **PartnerCompany**: Partner companies (협력사) - maximum users per company
- **Contractor**: Individual contractors (근로자) - maximum users per contractor profile

### Quota Type

All plans use a single quota type:
- **UserRegisterLengthQuota**: Maximum number of users that can be registered

## Subscription Plan Quotas

### Universal Quota Value
**All subscription plans maintain identical quotas:**

| Plan Type | Entity Type | User Limit | Unit |
|-----------|-------------|------------|------|
| **Free** | TongPlace | 1,000 | LENGTH |
| **Free** | PartnerCompany | 1,000 | LENGTH |
| **Free** | Contractor | 1,000 | LENGTH |
| **Promotion** | TongPlace | 1,000 | LENGTH |
| **Promotion** | PartnerCompany | 1,000 | LENGTH |
| **Promotion** | Contractor | 1,000 | LENGTH |
| **Basic** | TongPlace | 1,000 | LENGTH |
| **Basic** | PartnerCompany | 1,000 | LENGTH |
| **Basic** | Contractor | 1,000 | LENGTH |
| **Pro** | TongPlace | 1,000 | LENGTH |
| **Pro** | PartnerCompany | 1,000 | LENGTH |
| **Pro** | Contractor | 1,000 | LENGTH |
| **Pay-as-you-go** | TongPlace | 1,000 | LENGTH |
| **Pay-as-you-go** | PartnerCompany | 1,000 | LENGTH |
| **Pay-as-you-go** | Contractor | 1,000 | LENGTH |

## Implementation Details

### Immutability Pattern
All quota objects use `Object.freeze()` for immutability:
```typescript
export const DefaultBasicUserRegisterLengthToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'UserRegisterLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
```

### Quota Wrapping
Each atomic quota is wrapped in a subscription plan structure:
```typescript
export const DefaultBasicUserRegisterToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultBasicUserRegisterLengthToTongPlaceQuotaRecord,
  });
```

### Export Pattern
Each file exports 6 constants:
- 3 atomic quota records (TongPlace, PartnerCompany, Contractor)
- 3 wrapped subscription plan records (TongPlace, PartnerCompany, Contractor)

## Integration Points

### User Management Integration
- Integrates with `src/handler/users/` for user registration validation
- Connected to `src/handler/contractors/` for contractor user limits
- Used by `src/handler/partner-companies/` for company user limits

### Authentication System Integration
- Consumed by registration workflows in authentication systems
- Connected to user invitation mechanisms
- Integrated with access control systems

### Subscription Management
- Used by `src/handler/subscribe-plans/` for plan enforcement
- Connected to billing systems for quota tracking
- Integrated with upgrade/downgrade workflows

## Business Logic

### Unified Quota Philosophy
The uniform 1,000 user limit across all plans suggests:

1. **Simplicity**: Single quota value eliminates complexity
2. **Scalability**: 1,000 users per entity supports large organizations
3. **Consistency**: Equal treatment across all subscription tiers
4. **Future-proofing**: Easily adjustable if differentiation becomes needed

### Entity-Specific Implications
- **TongPlace**: Each construction site can have up to 1,000 registered users
- **PartnerCompany**: Each partner company can register up to 1,000 users
- **Contractor**: Each contractor profile can be associated with up to 1,000 users

## Usage Guidelines

### Accessing Quotas
```typescript
import { 
  DefaultBasicUserRegisterToTongPlaceQuotaRecord,
  DefaultProUserRegisterLengthToContractorQuotaRecord 
} from './settings/user-register-quota/basic-user-register-quota-constants';

// Use wrapped record for complete quota set
const basicTongPlaceQuota = DefaultBasicUserRegisterToTongPlaceQuotaRecord;

// Use atomic record for specific quota value
const proContractorLimit = DefaultProUserRegisterLengthToContractorQuotaRecord.value; // 1000
```

### Quota Validation
```typescript
// User registration validation
if (currentUserCount >= quotaRecord.LengthQuota.value) {
  throw new Error('User registration limit exceeded');
}

// Pre-registration check
const remainingSlots = quotaRecord.LengthQuota.value - currentUserCount;
if (remainingSlots <= 0) {
  throw new Error('No remaining user slots available');
}
```

## Technical Considerations

### Performance Characteristics
- **Memory Usage**: Minimal - only constant definitions
- **Load Time**: Instant - no runtime computation
- **Scalability**: Excellent - compile-time constants

### Quota Enforcement Points
1. **User Registration**: Check quota before allowing new user registration
2. **User Invitation**: Validate quota before sending invitations
3. **Bulk Import**: Enforce quota during bulk user import operations
4. **API Endpoints**: Validate quota at user creation endpoints

### Data Consistency
- All plans maintain identical quota values
- Consistent structure across all entity types
- Uniform enforcement patterns

## Reconstruction Guidelines

### Adding New Plans
1. Create new file: `{plan-name}-user-register-quota-constants.ts`
2. Define 3 atomic quota constants (TongPlace, PartnerCompany, Contractor)
3. Define 3 wrapped subscription plan constants
4. Follow existing naming conventions
5. Export all 6 constants

### Modifying Quotas
1. Update atomic quota `value` field
2. Consider impact on existing users
3. Maintain consistency across entity types
4. Update related validation logic

### Differentiation Strategy
If future requirements demand different quotas per plan:
1. Update individual plan files with different values
2. Maintain backward compatibility
3. Update consuming systems to handle variations
4. Document rationale for differentiation

## Dependencies

### Internal Dependencies
- `../../types/quota-type` - Core quota type definitions
- Integration with user management systems
- Connection to authentication workflows

### External Dependencies
- TypeScript type system for compile-time safety
- No runtime dependencies
- No external service dependencies

### Business System Dependencies
- **User Management**: Core user registration system
- **Authentication**: Login and access control
- **Subscription Management**: Plan enforcement
- **Billing**: Usage tracking and enforcement

## Security Considerations

### Registration Abuse Prevention
- Quota enforcement prevents mass user registration attacks
- Limits resource consumption per entity
- Protects system resources from abuse

### Fair Usage Policy
- Uniform limits ensure equal treatment
- Prevents single entity from monopolizing resources
- Maintains system performance across all users

## Future Considerations

### Potential Enhancements
1. **Tiered Quotas**: Different limits per subscription plan
2. **Dynamic Quotas**: Runtime configurable limits
3. **Burst Allowances**: Temporary quota increases
4. **Quota Monitoring**: Real-time usage tracking

### Scalability Planning
- Current 1,000 user limit supports most use cases
- Easy to adjust if larger organizations require higher limits
- Modular structure supports complex quota strategies

---

*This module provides the foundation for user registration quota management in the 현장통 system, ensuring consistent and fair user registration limits across all subscription plans and entity types.*