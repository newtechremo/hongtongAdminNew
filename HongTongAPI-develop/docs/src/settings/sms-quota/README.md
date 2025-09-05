# SMS Quota Settings - Configuration Module

## Overview

The SMS Quota Settings module (`src/settings/sms-quota/`) provides immutable configuration constants defining SMS sending quotas for different subscription plans in the 현장통 (HongTong) construction site management system. This P3 utility module centralizes SMS quota definitions for both national and global SMS services across all entity types.

## Architecture

### Module Structure
```
src/settings/sms-quota/
├── basic-send-sms-quota-constants.ts      # Basic plan SMS quotas
├── free-send-sms-quota-constants.ts       # Free plan SMS quotas  
├── pay-as-you-go-sms-quota-constants.ts   # Pay-as-you-go plan SMS quotas
├── pro-send-sms-quota-constants.ts        # Pro plan SMS quotas
└── promotion-send-sms-quota-constants.ts  # Promotion plan SMS quotas
```

### Type Dependencies
- **TDefaultAtomicQuotaRecord**: Base quota record type from `../../types/quota-type`
- **TDefaultSubscribePlanAtomicQuotaRecord**: Subscription plan quota wrapper type

## Technical Specifications

### Quota Structure

Each quota definition follows this immutable pattern:
```typescript
const QuotaRecord: TDefaultAtomicQuotaRecord = Object.freeze({
  type: 'SendNationalSMSQuota' | 'SendGlobalSMSQuota',
  value: number,
  unitOfValue: 'COUNT'
});
```

### Entity Coverage

Each plan defines quotas for three entity types:
- **TongPlace**: Construction sites (현장)
- **PartnerCompany**: Partner companies (협력사)  
- **Contractor**: Individual contractors (근로자)

### SMS Type Coverage

Each entity receives two SMS quota types:
- **SendNationalSMSQuota**: Domestic SMS within Korea
- **SendGlobalSMSQuota**: International SMS

## Subscription Plan Quotas

### Free Plan (`free-send-sms-quota-constants.ts`)
| Entity Type | National SMS | Global SMS |
|-------------|-------------|------------|
| TongPlace | 500 | 0 |
| PartnerCompany | 500 | 0 |
| Contractor | 500 | 0 |

### Promotion Plan (`promotion-send-sms-quota-constants.ts`)
| Entity Type | National SMS | Global SMS |
|-------------|-------------|------------|
| TongPlace | 1,000 | 50 |
| PartnerCompany | 1,000 | 50 |
| Contractor | 1,000 | 50 |

### Basic Plan (`basic-send-sms-quota-constants.ts`)
| Entity Type | National SMS | Global SMS |
|-------------|-------------|------------|
| TongPlace | 2,000 | 0 |
| PartnerCompany | 2,000 | 0 |
| Contractor | 2,000 | 0 |

### Pro Plan (`pro-send-sms-quota-constants.ts`)
| Entity Type | National SMS | Global SMS |
|-------------|-------------|------------|
| TongPlace | 3,000 | 100 |
| PartnerCompany | 3,000 | 100 |
| Contractor | 3,000 | 100 |

### Pay-as-you-go Plan (`pay-as-you-go-sms-quota-constants.ts`)
| Entity Type | National SMS | Global SMS |
|-------------|-------------|------------|
| TongPlace | 5,000 | 5,000 |
| PartnerCompany | 5,000 | 5,000 |
| Contractor | 5,000 | 5,000 |

## Implementation Details

### Immutability Pattern
All quota objects use `Object.freeze()` for immutability:
```typescript
export const DefaultBasicSendNationalSMSCountToTongPlaceQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'SendNationalSMSQuota',
    value: 2000,
    unitOfValue: 'COUNT',
  });
```

### Quota Wrapping
Each atomic quota is wrapped in a subscription plan structure:
```typescript
export const DefaultBasicSendNationalSMSToTongPlaceQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    CallCountQuota: DefaultBasicSendNationalSMSCountToTongPlaceQuotaRecord,
  });
```

### Export Pattern
Each file exports 12 constants:
- 6 atomic quota records (3 entities × 2 SMS types)
- 6 wrapped subscription plan records (3 entities × 2 SMS types)

## Integration Points

### Quota System Integration
- Integrates with `src/handler/atomic-quota/` for quota enforcement
- Connected to `src/handler/subscribe-plans/` for plan management
- Used by `src/handler/payments/` for billing calculations

### SMS Service Integration
- Consumed by SMS notification services
- Connected to external SMS gateway providers
- Integrated with rate limiting mechanisms

## Business Logic

### Quota Hierarchy
1. **Free Plan**: Basic SMS allowance, no global SMS
2. **Promotion Plan**: Enhanced national SMS, limited global SMS
3. **Basic Plan**: Higher national SMS, no global SMS
4. **Pro Plan**: Premium national SMS, moderate global SMS
5. **Pay-as-you-go Plan**: Highest quotas for both national and global SMS

### Fair Usage Policy
- All entity types receive equal quotas within each plan
- Global SMS restricted or limited in lower-tier plans
- Pay-as-you-go plan provides maximum flexibility

## Usage Guidelines

### Accessing Quotas
```typescript
import { 
  DefaultBasicSendNationalSMSToTongPlaceQuotaRecord,
  DefaultProSendGlobalSMSToContractorQuotaRecord 
} from './settings/sms-quota/basic-send-sms-quota-constants';
```

### Quota Application
- Use atomic records for quota enforcement
- Use wrapped records for subscription plan configuration
- Follow immutable patterns when referencing quotas

## Technical Considerations

### Performance Characteristics
- **Memory Usage**: Minimal - only constant definitions
- **Load Time**: Instant - no runtime computation
- **Scalability**: Excellent - compile-time constants

### Maintenance Requirements
- Update quota values when business requirements change
- Maintain consistency across all entity types
- Ensure type safety with proper TypeScript definitions

## Reconstruction Guidelines

### Adding New Plans
1. Create new file: `{plan-name}-send-sms-quota-constants.ts`
2. Define 6 atomic quota constants
3. Define 6 wrapped subscription plan constants
4. Follow existing naming conventions
5. Export all 12 constants

### Modifying Quotas
1. Update atomic quota `value` field
2. Ensure consistency across related entities
3. Maintain immutability with `Object.freeze()`
4. Update documentation with new quota values

### Type Safety
- Maintain strict typing with `TDefaultAtomicQuotaRecord`
- Use TypeScript const assertions where appropriate
- Validate quota types match expected values

## Dependencies

### Internal Dependencies
- `../../types/quota-type` - Core quota type definitions
- Integration with quota enforcement systems
- Connection to subscription management

### External Dependencies
- TypeScript type system for compile-time safety
- No runtime dependencies
- No external service dependencies

---

*This module provides the foundation for SMS quota management in the 현장통 system, ensuring consistent and fair SMS usage across all subscription plans and entity types.*