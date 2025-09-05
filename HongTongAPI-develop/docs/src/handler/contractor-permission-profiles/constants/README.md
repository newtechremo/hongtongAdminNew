# Contractor Permission Profiles Constants Documentation

## 📋 Component Overview

**Path**: `./src/handler/contractor-permission-profiles/constants`  
**Type**: Configuration Module  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Permission Management  

The contractor permission profiles constants module provides standardized TypeORM select configurations for querying contractor permission profile data with optimized field selection patterns.

## 🏗️ Technical Architecture

### Module Structure
```
constants/
├── contractor-permission-profile.default-select.ts    # Standard field selection
└── contractor-permission-profile.relation-select.ts   # Relation-based selection
```

### Design Pattern
- **Configuration as Code**: TypeORM select options defined as constants
- **Composition Pattern**: Relation selects compose default selects with related entities
- **Performance Optimization**: Explicit field selection reduces query overhead
- **Type Safety**: Leverages TypeScript generics with FindOptionsSelect<T>

## 📋 Core Implementation

### 1. Default Select Configuration
**File**: `contractor-permission-profile.default-select.ts`

```typescript
export const ContractorPermissionProfileDefaultSelect: FindOptionsSelect<ContractorPermissionProfile> = {
  // Base Entity Fields
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  state: true,
  
  // Personal Information
  name: true,
  phone: true,
  locale: true,
  birthDay: true,
  gender: true,
  nationality: true,
  address: true,
  addressDetail: true,
  
  // Professional Information
  affiliation: true,
  representativeIndustry: true,
  career: true,
  careerDisclosureStatus: true,
  
  // Emergency Contact
  emergencyContactName: true,
  emergencyContactGender: true,
  emergencyContactRelation: true,
  emergencyContactPhone: true,
  emergencyContactLocale: true,
  
  // Health Information
  bloodType: true,
  dailySmoking: true,
  weeklyDrinking: true,
  oneTimeAlcoholDrink: true,
  highestBloodPressure: true,
  lowestBloodPressure: true,
  underlyingDiseases: true,
  
  // Media Files
  profileImg: true,
  profileImg_thumbnail: true,
  signature: true,
  signature_thumbnail: true,
  
  // Foreign Keys
  userUUID: true,
  contractorUUID: true,
};
```

### 2. Emergency Siren Specific Select
**Purpose**: Optimized selection for emergency notification scenarios

```typescript
export const ContractorPermissionProfileSelectForSendEmergencySiren: FindOptionsSelect<ContractorPermissionProfile> = {
  // Minimal fields for emergency communication
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  state: true,
  userUUID: true,
  contractorUUID: true,
  phone: true,  // Critical for emergency contact
};
```

### 3. Relation-Based Select Configuration
**File**: `contractor-permission-profile.relation-select.ts`

```typescript
export const ContractorPermissionProfileWithRelationSelect: FindOptionsSelect<ContractorPermissionProfile> = {
  ...ContractorPermissionProfileDefaultSelect,
  contractor: ContractorDefaultSelect,
  user: UserWithoutPasswordSelect,
  jobTitle: JobTitleDefaultSelect,
  team: TeamDefaultSelect,
};
```

## 🔗 Dependencies

### Internal Dependencies
```typescript
// Entity Imports
import { ContractorPermissionProfile } from '../entities/contractor-permission-profile.entity';

// Related Module Constants
import { ContractorDefaultSelect } from '../../contractors/constants/contractor.default-select';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
```

### External Dependencies
```typescript
// TypeORM Query Options
import { FindOptionsSelect } from 'typeorm';
```

## 💼 Business Logic & Rules

### 1. Data Privacy Compliance
- **Personal Health Information**: Includes detailed health metrics (blood pressure, drinking/smoking habits)
- **Emergency Contact Data**: Comprehensive emergency contact information for safety protocols
- **Professional Data**: Career information with disclosure status controls

### 2. Performance Optimization Strategy
- **Field-Level Selection**: Explicit field selection prevents unnecessary data transfer
- **Context-Specific Queries**: Emergency siren query optimized for minimal data
- **Relation Composition**: Builds complex queries through constant composition

### 3. Data Security Patterns
- **Password Exclusion**: Uses `UserWithoutPasswordSelect` to prevent password exposure
- **Soft Delete Support**: Includes `deletedAt` field for soft delete queries
- **State Management**: Includes permission state for access control

## 🔧 Integration Points

### 1. Service Layer Integration
```typescript
// Example usage in service methods
const profiles = await this.repository.find({
  select: ContractorPermissionProfileDefaultSelect,
  where: { contractorUUID }
});
```

### 2. Controller Layer Integration
```typescript
// Response optimization in controllers
const profileWithRelations = await this.service.findOne({
  select: ContractorPermissionProfileWithRelationSelect,
  where: { uuid: profileUUID }
});
```

### 3. Emergency System Integration
```typescript
// Emergency notification system
const emergencyContacts = await this.repository.find({
  select: ContractorPermissionProfileSelectForSendEmergencySiren,
  where: { state: PERMISSION_STATE.APPROVED }
});
```

## 📊 Technical Specifications

### Field Categories

| Category | Fields | Purpose |
|----------|--------|---------|
| **Base Entity** | uuid, createdAt, updatedAt, deletedAt, state | Standard entity management |
| **Personal Info** | name, phone, locale, birthDay, gender, nationality | Individual identification |
| **Address** | address, addressDetail | Location information |
| **Professional** | affiliation, representativeIndustry, career | Work-related data |
| **Emergency** | emergencyContact* fields | Safety contact information |
| **Health** | bloodType, smoking, drinking, bloodPressure | Health monitoring |
| **Media** | profileImg, signature (with thumbnails) | Visual identification |
| **References** | userUUID, contractorUUID | Relational keys |

### Query Performance Characteristics
- **Default Select**: ~35 fields for comprehensive profile view
- **Emergency Select**: ~7 fields for high-performance emergency queries
- **Relation Select**: Joins 4 related entities with optimized field selection

## 🔄 Reconstruction Guidelines

### 1. Adding New Select Configurations
```typescript
// Pattern for new specialized selects
export const ContractorPermissionProfileSelectFor[UseCase]: FindOptionsSelect<ContractorPermissionProfile> = {
  // Essential base fields
  uuid: true,
  state: true,
  
  // Use-case specific fields
  [specificField]: true,
  
  // Include related keys if needed
  userUUID: true,
  contractorUUID: true,
};
```

### 2. Maintaining Relation Compositions
```typescript
// Always extend default select for relation configurations
export const ContractorPermissionProfileWith[Entity]Select = {
  ...ContractorPermissionProfileDefaultSelect,
  [relatedEntity]: [RelatedEntitySelect],
};
```

### 3. Performance Optimization Guidelines
- **Use Specific Selects**: Create specialized selects for high-frequency operations
- **Minimize Field Count**: Include only necessary fields for the use case
- **Optimize Relations**: Use selective relation loading to reduce join overhead

## 📈 Usage Patterns

### 1. Standard Profile Queries
```typescript
// Full profile information
select: ContractorPermissionProfileDefaultSelect

// Profile with all relations
select: ContractorPermissionProfileWithRelationSelect
```

### 2. Performance-Critical Operations
```typescript
// Emergency notifications
select: ContractorPermissionProfileSelectForSendEmergencySiren

// Custom minimal selects for specific operations
select: { uuid: true, state: true, phone: true }
```

### 3. API Response Optimization
- Use default select for general API responses
- Use relation select for detailed views requiring related entity data
- Use emergency select for system notifications and alerts

---

*This constants module ensures consistent, optimized, and secure data selection patterns across all contractor permission profile operations in the 현장통 system.*