# Referral Codes Enum Documentation

## Component Overview

**Path**: `./src/handler/referral-codes/enum`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Domain**: Referral Management  
**Purpose**: Defines enumeration constants for referral code expiration time units

## Technical Architecture

### Files in Component
- `referral-code-expired.ts` - Time offset enum for referral code expiration

### Structure
```
src/handler/referral-codes/enum/
└── referral-code-expired.ts
```

## Core Implementation

### Time Offset Enumeration
**File**: `referral-code-expired.ts`

The component defines time units for referral code expiration periods:

```typescript
export const REFERRAL_CODE_EXPIRED_OFFSET_ENUM = {
  day: 'day',
  week: 'week',
  month: 'month',
  year: 'year',
} as const;
```

**Type Definition**:
```typescript
export type ReferralCodeExpiredOffsetEnumType = keyof typeof REFERRAL_CODE_EXPIRED_OFFSET_ENUM;
```

### Key Features
- **Const Assertion**: Uses `as const` to create immutable enumeration
- **Type Safety**: Provides TypeScript type for valid time units
- **String Literals**: Direct string mapping for time periods
- **Standardized Units**: Supports day, week, month, year intervals

## Dependencies

### Internal Dependencies
- None (standalone enum definition)

### External Dependencies
- None (pure TypeScript constants)

## Business Logic

### Time Unit Management
The enum supports four standard time units for referral code expiration:
- `day` - Daily expiration intervals
- `week` - Weekly expiration intervals  
- `month` - Monthly expiration intervals
- `year` - Annual expiration intervals

### Usage Pattern
This enum is typically used in:
- Referral code creation APIs
- Expiration time calculations
- Validation of time offset parameters
- Database queries for expired codes

## Integration Points

### Related Components
- `referral-codes/dto/` - Used in DTO validation
- `referral-codes/entities/` - Referenced in entity definitions
- `referral-codes/responses/` - Used in API responses
- Date/time utilities - For expiration calculations

### API Integration
The enum values are used in:
- POST `/referral-codes` - Creating codes with expiration
- GET `/referral-codes` - Filtering by expiration periods
- PUT `/referral-codes/{uuid}` - Updating expiration settings

## Technical Specifications

### Data Types
- **Enum Values**: String literals ('day', 'week', 'month', 'year')
- **Type**: `ReferralCodeExpiredOffsetEnumType`
- **Immutability**: Enforced via `as const`

### Performance Characteristics
- **Memory**: Minimal (4 string constants)
- **Lookup**: O(1) constant time access
- **Type Check**: Compile-time validation

### Standards Compliance
- **TypeScript**: Follows enum best practices
- **Naming**: UPPER_SNAKE_CASE convention
- **Immutability**: Const assertion pattern

## Reconstruction Guidelines

### File Recreation
To recreate this component:

1. **Create enum file**:
   ```bash
   mkdir -p src/handler/referral-codes/enum
   touch src/handler/referral-codes/enum/referral-code-expired.ts
   ```

2. **Define constants**:
   ```typescript
   export const REFERRAL_CODE_EXPIRED_OFFSET_ENUM = {
     day: 'day',
     week: 'week', 
     month: 'month',
     year: 'year',
   } as const;
   ```

3. **Add type definition**:
   ```typescript
   export type ReferralCodeExpiredOffsetEnumType = keyof typeof REFERRAL_CODE_EXPIRED_OFFSET_ENUM;
   ```

### Integration Steps
1. Import in DTOs for validation
2. Use in service layer for expiration logic
3. Reference in API documentation
4. Include in date calculation utilities

### Testing Considerations
- Verify enum values are correctly exported
- Test type safety with TypeScript compiler
- Validate usage in dependent components
- Check immutability of constants

## Domain Context

Within the referral management system, this enum provides standardized time units for:
- Setting referral code expiration periods
- Calculating validity windows
- Scheduling cleanup operations
- Reporting on code lifecycle

The enum ensures consistent time unit handling across the entire referral code management workflow.