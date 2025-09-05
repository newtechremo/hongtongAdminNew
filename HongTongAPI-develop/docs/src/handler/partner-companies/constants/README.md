# Partner Companies Constants

## Component Overview

The `partner-companies/constants` folder contains TypeORM query selection configurations for Partner Company entities. This is part of the **P1 core business functionality** that provides standardized field selection patterns for partner company data retrieval in the construction site management system.

## Files Analysis

### partner-company.default-select.ts

**Purpose**: Defines the default field selection configuration for Partner Company entity queries

**Technical Architecture**:
- **Type**: TypeORM `FindOptionsSelect<PartnerCompany>` configuration
- **Pattern**: Standard field selection template
- **Usage**: Consistent field selection across service methods

### partner-company.relation-select.ts

**Purpose**: Defines specialized field selection configurations for Partner Company queries with related entities

**Technical Architecture**:
- **Type**: Extended `FindOptionsSelect<PartnerCompany>` configurations
- **Pattern**: Composition-based selection with relations
- **Dependencies**: Imports from other modules' default selections

## Technical Specifications

### Default Selection Configuration

#### PartnerCompanyDefaultSelect
```typescript
export const PartnerCompanyDefaultSelect: FindOptionsSelect<PartnerCompany> = {
  // Base Entity Fields
  id: true,                    // Primary key
  uuid: true,                  // Public identifier
  createdAt: true,            // Creation timestamp
  updatedAt: true,            // Last update timestamp
  deletedAt: true,            // Soft delete timestamp
  
  // Company Information
  name: true,                 // Company name
  address: true,              // Main address
  addressDetail: true,        // Detailed address
  
  // Geographic Data
  longitude: true,            // GPS longitude
  latitude: true,             // GPS latitude
  
  // Contact Information
  email: true,                // Company email
  tel: true,                  // Telephone number
  phone: true,                // Mobile phone number
  
  // Localization
  locale: true,               // Language locale
  timeZoneLocale: true,       // Timezone information
  
  // Business Registration
  businessRegisterNumber: true,    // Business registration number
  dunsNumber: true,               // DUNS number (if applicable)
  
  // Media Assets
  logoImg: true,              // Company logo image URL
  businessRegisterNumberImg: true, // Business registration document image
  
  // Ownership & Versioning
  ownerUUID: true,            // Owner user reference
  version: true,              // Entity version for optimistic locking
}
```

### Relational Selection Configurations

#### PartnerCompanyWithContractorSelect
```typescript
export const PartnerCompanyWithContractorSelect: FindOptionsSelect<PartnerCompany> = {
  ...PartnerCompanyDefaultSelect,  // All default fields
  contractor: ContractorDefaultSelect  // Include contractor relation with default fields
}
```

**Purpose**: Selects partner company data along with associated contractor information
**Use Case**: When displaying partner companies with their primary contractor details

#### PartnerCompanyWithTeamListSelect
```typescript
export const PartnerCompanyWithTeamListSelect: FindOptionsSelect<PartnerCompany> = {
  ...PartnerCompanyDefaultSelect,     // All default fields
  partnerCompanyTeamList: true       // Include team list relation
}
```

**Purpose**: Selects partner company data along with their team structures
**Use Case**: When displaying partner company organizational charts or team management interfaces

## Dependencies

### Internal Dependencies
- `../entities/partner-company.entity` - Partner Company entity definition
- `../../contractors/constants/contractor.default-select` - Contractor selection constants
- Inherits from base entity selection patterns

### External Dependencies
- `typeorm` - For `FindOptionsSelect` type definitions

## Business Logic

### Field Selection Strategy

#### Core Business Data
- **Company Identity**: `name`, `businessRegisterNumber`, `dunsNumber`
- **Location Data**: `address`, `addressDetail`, `longitude`, `latitude`
- **Contact Information**: `email`, `tel`, `phone`
- **Regulatory Compliance**: Business registration and documentation

#### Operational Data
- **Localization**: `locale`, `timeZoneLocale` for multi-region support
- **Media Assets**: `logoImg`, `businessRegisterNumberImg` for UI display
- **Audit Trail**: `createdAt`, `updatedAt`, `deletedAt` for tracking

#### Technical Metadata
- **Identifiers**: `id` (internal), `uuid` (public-facing)
- **Ownership**: `ownerUUID` for access control
- **Versioning**: `version` for optimistic locking

### Query Optimization

#### Performance Benefits
1. **Selective Loading**: Only loads required fields, reducing memory usage
2. **Network Efficiency**: Minimizes data transfer between database and application
3. **Consistent Selection**: Standardizes field selection across the application
4. **Relation Control**: Manages when to include expensive relation data

#### Database Impact
- Reduces SELECT statement complexity
- Improves query execution time
- Minimizes bandwidth usage
- Enables better query caching

## Integration Points

### With Other Components
- **Partner Companies Service**: Primary consumer for database queries
- **Partner Companies Controller**: Uses selections for API responses
- **Related Modules**: Contractor and Team modules for relational queries
- **Authentication System**: Uses `ownerUUID` for access control

### Usage Patterns
```typescript
// In service methods
async findPartnerCompany(uuid: string) {
  return await this.repository.findOne({
    where: { uuid },
    select: PartnerCompanyDefaultSelect
  });
}

async findPartnerCompanyWithContractor(uuid: string) {
  return await this.repository.findOne({
    where: { uuid },
    select: PartnerCompanyWithContractorSelect,
    relations: ['contractor']
  });
}

async findPartnerCompanyWithTeams(uuid: string) {
  return await this.repository.findOne({
    where: { uuid },
    select: PartnerCompanyWithTeamListSelect,
    relations: ['partnerCompanyTeamList']
  });
}
```

## Technical Implementation Details

### TypeScript Type Safety
- Uses `FindOptionsSelect<PartnerCompany>` for compile-time validation
- Ensures only valid entity fields can be selected
- Provides IntelliSense support for developers

### Composition Pattern
- Base selection (`PartnerCompanyDefaultSelect`) is reused across variants
- Spread operator (`...`) enables easy extension
- Modular approach allows for flexible combinations

### Relation Management
- Explicit relation selection prevents accidental eager loading
- Allows for granular control over what data is fetched
- Supports nested entity selections through imported constants

## Reconstruction Guidelines

### Adding New Selection Patterns
```typescript
// Example: Partner Company with Permissions
export const PartnerCompanyWithPermissionsSelect: FindOptionsSelect<PartnerCompany> = {
  ...PartnerCompanyDefaultSelect,
  partnerCompanyPermissionList: {
    // Define specific permission fields if needed
    id: true,
    state: true,
    role: true
  }
};
```

### Best Practices
1. **Consistent Naming**: Follow `EntityNameWith[Relation]Select` pattern
2. **Base Extension**: Always extend from the default selection
3. **Performance Consideration**: Only include relations when necessary
4. **Type Safety**: Use proper TypeScript typing
5. **Documentation**: Document the purpose and use case

### Database Schema Requirements
```sql
-- Ensure partner_companies table has all referenced fields
CREATE TABLE partner_companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  addressDetail TEXT,
  longitude DECIMAL(10, 8),
  latitude DECIMAL(11, 8),
  email VARCHAR(255),
  tel VARCHAR(20),
  phone VARCHAR(20),
  locale VARCHAR(10),
  timeZoneLocale VARCHAR(50),
  businessRegisterNumber VARCHAR(50),
  dunsNumber VARCHAR(20),
  logoImg TEXT,
  businessRegisterNumberImg TEXT,
  ownerUUID VARCHAR(36),
  version INT DEFAULT 1,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  INDEX idx_uuid (uuid),
  INDEX idx_owner (ownerUUID),
  INDEX idx_business_reg (businessRegisterNumber)
);
```

## Architecture Compliance

This constant configuration follows established patterns:
- ✅ **Separation of Concerns**: Query configuration separated from business logic
- ✅ **DRY Principle**: Reusable selection templates
- ✅ **Type Safety**: Full TypeScript type checking
- ✅ **Performance Optimization**: Selective field loading
- ✅ **Consistency**: Standardized selection patterns across modules

## Security Considerations

### Data Exposure Control
- All sensitive fields are explicitly listed
- No wildcard selections that might expose unintended data
- Granular control over what data is returned in API responses

### Access Control Integration
- `ownerUUID` field is always selected for permission checks
- Supports role-based access control at the query level
- Enables audit trail tracking through timestamp fields

## Performance Optimization

### Query Performance
- **Reduced Payload**: Only essential fields are selected
- **Index Utilization**: Common query fields are included in default selection
- **Memory Efficiency**: Smaller result sets reduce memory consumption
- **Caching Friendly**: Consistent selections improve query cache hit rates

### Monitoring Considerations
- Monitor query execution times for selection patterns
- Track memory usage with different selection configurations
- Analyze network payload sizes for API responses
- Evaluate cache effectiveness for frequently used selections

## Notes

- The configuration supports both Korean and international business registration systems
- Geographic coordinates support precise location tracking for construction sites
- Versioning field enables optimistic locking for concurrent updates
- Timezone support is crucial for multi-region construction operations
- Part of the partner company management domain (P1 core business functionality)

## Future Enhancement Opportunities

1. **Dynamic Selection**: Implement runtime field selection based on user permissions
2. **Caching Strategy**: Add selection-specific caching configurations
3. **API Optimization**: Create selection variants optimized for different API endpoints
4. **Audit Enhancement**: Add selection patterns for detailed audit trail queries
5. **Performance Monitoring**: Implement selection pattern performance tracking