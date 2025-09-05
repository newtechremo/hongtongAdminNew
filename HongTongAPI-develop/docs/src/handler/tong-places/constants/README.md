# TongPlaces Constants Documentation

## Component Overview

**Path**: `./src/handler/tong-places/constants`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)  
**Domain**: TongPlace Core - Construction Site Management  

This folder contains TypeORM query selection constants for the TongPlace domain within the HongTong construction site management system. It provides standardized field selection patterns for different query scenarios, optimizing database performance and ensuring consistent data retrieval.

## Technical Architecture

### File Structure
```
constants/
├── tong-place.default-select.ts    # Base field selection for TongPlace entities
└── tong-place.relation-select.ts   # Relational field selections with joins
```

### Dependencies

#### Internal Dependencies
- `../entities/tong-place.entity` - TongPlace entity definition
- `../../users/constants/user.default-select` - User field selections
- `../../users/constants/user.relation-select` - User relational selections
- `../../contractors/constants/contractor.default-select` - Contractor field selections
- `../../contractors/constants/contractor.relation-select` - Contractor relational selections
- `../../payments/constants/payments.relation-select` - Payment field selections

#### External Dependencies
- `typeorm` - FindOptionsSelect type for query building

## Core Implementation Details

### 1. tong-place.default-select.ts

#### Constant: TongPlaceDefaultSelect
**Purpose**: Defines the standard field selection for TongPlace entity queries

**Field Categories**:

**Base Entity Fields**:
- `id: true` - Primary key
- `uuid: true` - Unique identifier for external references
- `createdAt: true` - Record creation timestamp
- `updatedAt: true` - Record modification timestamp
- `deletedAt: true` - Soft deletion timestamp (paranoid entity support)

**Business Information**:
- `industryClassification: true` - Industry classification code
- `name: true` - Construction site name
- `placeClassification: true` - Site classification type
- `contractorName: true` - Primary contractor name
- `affiliatedCompany: true` - Affiliated company information

**Status and State Management**:
- `state: true` - Current operational state
- `allowState: true` - Permission/access state
- `allowStateSorting: true` - State sorting priority
- `initializationState: true` - Setup completion state

**Legal and Registration**:
- `businessRegisterNumber: true` - Business registration number
- `dunsNumber: true` - DUNS (Data Universal Numbering System) number
- `workersCompensationClaimNumber: true` - Workers' compensation claim identifier

**Project Details**:
- `constructionType: true` - Type of construction project
- `constructionAmount: true` - Project value/budget
- `constructionStartDate: true` - Project start date
- `constructionEndDate: true` - Project end date

**Location and Geography**:
- `address: true` - Primary address
- `addressDetail: true` - Detailed address information
- `longitude: true` - GPS longitude coordinate
- `latitude: true` - GPS latitude coordinate
- `locale: true` - Locale/region setting
- `timeZoneLocale: true` - Timezone configuration

**Digital Assets**:
- `placeImg: true` - Site image URL
- `businessRegisterNumberImg: true` - Business registration document image

**System Configuration**:
- `tongPlaceNumber: true` - System-generated place number
- `useSystemLeave: true` - Automatic checkout system setting
- `ownerUUID: true` - Owner user reference
- `version: true` - Entity version for optimistic locking

### 2. tong-place.relation-select.ts

#### Relational Selection Constants

#### 1. TongPlaceWithOwnerSelect
**Purpose**: TongPlace data with owner user information
```typescript
{
  ...TongPlaceDefaultSelect,
  owner: UserWithoutPasswordSelect
}
```
- Includes all default TongPlace fields
- Adds owner user data (excluding password for security)

#### 2. TongPlaceWithPaymentsSelect
**Purpose**: TongPlace data with payment information
```typescript
{
  ...TongPlaceDefaultSelect,
  payments: PaymentsWithALLRelationSelect
}
```
- Includes all default TongPlace fields
- Adds comprehensive payment data with all related information

#### 3. TongPlaceWithContractorSelect
**Purpose**: TongPlace data with contractor information
```typescript
{
  ...TongPlaceDefaultSelect,
  contractor: ContractorDefaultSelect
}
```
- Includes all default TongPlace fields
- Adds contractor basic information

#### 4. TongPlaceWithOwnerAndProfileSelect
**Purpose**: TongPlace data with owner user and profile information
```typescript
{
  ...TongPlaceDefaultSelect,
  owner: UserWithProfileWithOutPasswordSelect
}
```
- Includes all default TongPlace fields
- Adds owner user data with full profile information (excluding password)

#### 5. TongPlaceForAttendanceCalibrationDefaultSelect
**Purpose**: Optimized selection for attendance calibration operations
- **Selective Fields**: Only includes fields necessary for attendance processing
- **Performance Optimized**: Reduces data transfer for bulk operations
- **Key Fields**:
  - Basic identity fields (id, uuid, deletedAt)
  - Business context (industryClassification, name, state)
  - Location context (locale, timeZoneLocale)
  - Contractor relationship (contractor: ContractorDefaultSelect)

#### 6. TongPlaceWithContractorAndOwnersSelect
**Purpose**: Comprehensive TongPlace data with both contractor and owner information
```typescript
{
  ...TongPlaceDefaultSelect,
  contractor: ContractorWithOwnerWithProfileSelect,
  owner: UserWithoutPasswordSelect
}
```
- Includes all default TongPlace fields
- Adds detailed contractor information with owner and profile
- Adds owner user information

## Business Logic and Rules

### Field Selection Strategy
1. **Performance Optimization**: Only select necessary fields to minimize data transfer
2. **Security Compliance**: Exclude sensitive fields (passwords) from selections
3. **Consistency**: Standardized selections across the application
4. **Relationship Management**: Proper handling of entity relationships

### Use Case Specialization
- **Default Selection**: For basic TongPlace operations
- **Owner Queries**: When user information is needed
- **Payment Queries**: For financial operations and reporting
- **Contractor Queries**: For workforce management
- **Attendance Operations**: Optimized for time-tracking systems

### Data Privacy and Security
- Password fields explicitly excluded from all selections
- Sensitive business information included only when necessary
- GPS coordinates included for location-based features

## Integration Points

### With Other Components

#### Users Module
- Integrates user selection constants for owner relationships
- Maintains consistent field selection patterns across domains

#### Contractors Module
- Uses contractor selection constants for workforce relationships
- Ensures consistent contractor data retrieval

#### Payments Module
- Integrates payment selection constants for financial queries
- Supports comprehensive financial reporting

#### Attendance Systems
- Provides optimized selections for attendance processing
- Supports bulk operations with minimal data overhead

## Technical Specifications

### TypeORM Integration
- Uses `FindOptionsSelect<TongPlace>` type for type safety
- Compatible with TypeORM query builder
- Supports relationship eager loading

### Query Optimization
- Selective field loading reduces memory usage
- Optimized for specific use cases
- Supports database query optimization

### Maintenance Considerations
- Centralized field selection management
- Easy to update across application
- Version control for selection changes

## Reconstruction Guidelines

### Adding New Selections
1. Create new constant with descriptive name
2. Follow existing naming convention (entity + purpose + Select)
3. Use spread operator to extend base selections
4. Include only necessary fields for specific use case
5. Update documentation with purpose and usage

### Modifying Existing Selections
1. Consider impact on existing queries
2. Ensure backward compatibility where possible
3. Update related constants if field dependencies change
4. Test with existing applications

### Performance Optimization
1. Profile query performance with new selections
2. Consider database indexing for frequently selected fields
3. Monitor memory usage with large datasets
4. Optimize for specific query patterns

### Best Practices
1. Use descriptive constant names
2. Group related fields logically
3. Document purpose and use cases
4. Maintain consistency with other domain constants
5. Regular review and cleanup of unused selections

## System Context

### Domain Placement
- Located in `src/handler/tong-places/constants/` following domain-driven design
- Part of TongPlace Core domain within the HongTong system
- Central to construction site management operations

### Priority Classification
- P1 priority as core business functionality
- Essential for all TongPlace-related database operations
- Critical for performance optimization

### Technology Alignment
- Follows TypeORM best practices for query optimization
- Aligns with NestJS dependency injection patterns
- Supports enterprise-level database performance requirements

### Construction Industry Context
- **TongPlace**: Core concept representing construction sites
- **Business Registration**: Legal compliance requirements
- **GPS Coordinates**: Site location tracking for safety and logistics
- **Construction Timeline**: Project management and scheduling
- **Workers' Compensation**: Safety and insurance compliance

## Performance Implications

### Database Query Optimization
- Reduces SELECT field count in database queries
- Minimizes data transfer between database and application
- Supports efficient JOIN operations with related entities

### Memory Management
- Smaller object footprint in application memory
- Reduced serialization overhead for API responses
- Efficient caching strategies

### Network Efficiency
- Smaller payload sizes for API responses
- Reduced bandwidth usage for mobile applications
- Faster response times for client applications

---

**Created**: Analysis of TongPlace field selection constants including default selections and specialized relational queries

**Key Insights**: This component implements a sophisticated query optimization strategy that balances performance, security, and functionality by providing specialized field selections for different business scenarios while maintaining type safety and consistency across the TongPlace domain.