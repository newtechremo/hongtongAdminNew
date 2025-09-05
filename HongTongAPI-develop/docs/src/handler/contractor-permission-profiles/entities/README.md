# Contractor Permission Profile Entity Documentation

## 📋 Component Overview

**Path**: `./src/handler/contractor-permission-profiles/entities`  
**Type**: Data Model (TypeORM Entity)  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Permission Management  

The contractor permission profile entity represents the comprehensive profile information and access permissions for individual contractors within the 현장통 system, serving as the bridge between users and contractor organizations.

## 🏗️ Technical Architecture

### Entity Structure
```
entities/
└── contractor-permission-profile.entity.ts    # Main entity definition
```

### Inheritance Hierarchy
```typescript
RemoBaseWIthOutPKParanoidEntity
    ↓
HongTongPermissionProfileEntity  
    ↓
ContractorPermissionProfile
```

### Design Patterns
- **Composite Primary Key**: Uses compound PK (userUUID + contractorUUID)
- **Multiple Inheritance**: Extends base permission profile with contractor-specific features
- **Soft Delete**: Implements paranoid deletion through base entity
- **Lazy Loading**: Uses Promise-based relations for performance optimization

## 📋 Core Implementation

### 1. Entity Definition
**File**: `contractor-permission-profile.entity.ts`

```typescript
@Entity()
export class ContractorPermissionProfile extends HongTongPermissionProfileEntity {
  // Composite Primary Key
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  
  @Column({ name: 'contractorUUID', type: 'uuid', primary: true })
  contractorUUID: string;
  
  // Relations defined below...
}
```

### 2. Primary Key Strategy
**Type**: Composite Primary Key
**Components**:
- `userUUID`: References the user who has the permission profile
- `contractorUUID`: References the contractor organization

**Business Logic**: One user can have multiple contractor profiles (multi-contractor access), but only one profile per contractor per user.

### 3. Relationship Mappings

#### A. Team Relationship (Optional)
```typescript
@ManyToOne(() => Team)
@JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
team: Team;
```
- **Type**: Many-to-One (Optional)
- **Purpose**: Assigns contractor profile to specific work team
- **Business Rule**: Profiles can exist without team assignment

#### B. User Relationship (Required)
```typescript
@ManyToOne(() => User, (user) => user.contractorPermissionProfileList, {
  onDelete: 'CASCADE',
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
user: User | (User & string) | string;
```
- **Type**: Many-to-One (Required)
- **Cascade**: DELETE CASCADE (profile deleted when user deleted)
- **Business Rule**: Each profile must be linked to an active user account

#### C. Contractor Relationship (Required)
```typescript
@ManyToOne(() => Contractor, (contractor) => contractor.contractorPermissionProfileList, {
  onDelete: 'CASCADE'
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
contractor: Contractor | (Contractor & string) | string;
```
- **Type**: Many-to-One (Required)
- **Cascade**: DELETE CASCADE (profile deleted when contractor deleted)
- **Business Rule**: Each profile represents access to a specific contractor organization

#### D. File Share Relationship (Collection)
```typescript
@OneToMany(() => FileShareContractorPermissionProfile, 
  (fileShare) => fileShare.contractorPermissionProfile
)
@JoinColumn({ referencedColumnName: 'uuid', name: 'fileShareContractorPermissionProfileUUID' })
fileShareContractorPermissionProfileList: FileShareContractorPermissionProfile[];
```
- **Type**: One-to-Many
- **Purpose**: Manages file sharing permissions for the contractor profile
- **Business Rule**: Each profile can have multiple file sharing configurations

## 🔗 Dependencies

### Internal Dependencies
```typescript
// Base Entities
import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';

// Related Entities
import { Contractor } from '../../contractors/entities/contractor.entity';
import { User } from '../../users/entities/user.entity';
import { Team } from '../../teams/entities/team.entity';
import { FileShareContractorPermissionProfile } from '../../file-share-contractor-permission-profiles/entities/file-share-contractor-permission-profile.entity';
```

### External Dependencies
```typescript
// TypeORM Decorators
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';

// API Documentation
import { ApiProperty } from '@nestjs/swagger';
```

## 💼 Business Logic & Rules

### 1. Permission Profile Inheritance
Inherits comprehensive profile fields from `HongTongPermissionProfileEntity`:

| Category | Fields | Purpose |
|----------|--------|---------|
| **Personal Info** | name, birthDay, gender, nationality | Individual identification |
| **Contact Info** | phone, locale, address, addressDetail | Communication and location |
| **Professional** | affiliation, representativeIndustry, career | Work qualifications |
| **Emergency** | emergencyContact* fields | Safety contact information |
| **Health** | bloodType, smoking, drinking, bloodPressure | Health monitoring |
| **Documents** | profileImg, signature (with thumbnails) | Identity verification |
| **Authorization** | state, role, jobTitle | Access control |

### 2. Access Control Rules
- **State Management**: Uses `PERMISSION_STATE` enum for approval workflow
- **Role-Based Access**: Integrates with `USER_TYPE` and role hierarchy
- **Job Title Mapping**: Links to specific job titles within contractor organization

### 3. Data Privacy & Security
- **Cascade Deletion**: Ensures data consistency when parent entities are removed
- **Soft Delete**: Maintains audit trail through paranoid deletion
- **Comprehensive Health Data**: Includes sensitive medical information requiring protection

## 🔧 Integration Points

### 1. Authentication System Integration
```typescript
// Permission validation in guards
const profile = await contractorPermissionProfileRepository.findOne({
  where: { userUUID, contractorUUID, state: PERMISSION_STATE.APPROVED }
});
```

### 2. Team Management Integration
```typescript
// Team assignment for work organization
profile.team = await teamRepository.findOne({ where: { teamUUID } });
```

### 3. File Sharing System Integration
```typescript
// File access control through permission profiles
const fileAccess = await fileShareRepository.find({
  where: { contractorPermissionProfileUUID: profile.uuid }
});
```

### 4. Attendance System Integration
```typescript
// Attendance tracking linked to contractor profiles
const attendanceRecords = await attendanceRepository.find({
  where: { contractorPermissionProfileUUID: profile.uuid }
});
```

## 📊 Technical Specifications

### Database Schema Characteristics
- **Table Name**: `contractor_permission_profiles` (auto-generated from entity name)
- **Primary Key**: Composite (userUUID, contractorUUID)
- **Indexes**: Automatically created on foreign key columns
- **Constraints**: CASCADE DELETE on user and contractor relationships

### Performance Considerations
- **Composite Key Queries**: Optimized for user-contractor pair lookups
- **Lazy Loading**: Relations not loaded by default to improve query performance
- **Selective Loading**: Use constants module for optimized field selection

### Data Volume Expectations
- **High Volume Entity**: One record per user-contractor relationship
- **Growth Pattern**: Linear growth with user and contractor expansion
- **Query Patterns**: Frequent lookups by userUUID and contractorUUID pairs

## 🔄 Reconstruction Guidelines

### 1. Entity Extension Pattern
```typescript
// If extending with new contractor-specific fields
@Column({ 
  type: 'varchar', 
  length: NAME_LENGTH_CONSTANT,
  nullable: true 
})
newContractorSpecificField: string;
```

### 2. Relationship Addition Pattern
```typescript
// Adding new Many-to-One relationship
@ManyToOne(() => NewEntity)
@JoinColumn({ referencedColumnName: 'uuid', name: 'newEntityUUID' })
newEntity: NewEntity;
```

### 3. Migration Considerations
- **Composite Key Handling**: Ensure migrations properly handle compound primary keys
- **Cascade Rules**: Test cascade deletion behavior thoroughly
- **Index Creation**: Add indexes for frequently queried foreign keys

## 📈 Usage Patterns

### 1. Profile Creation Flow
```typescript
// Create new contractor permission profile
const profile = new ContractorPermissionProfile();
profile.userUUID = user.uuid;
profile.contractorUUID = contractor.uuid;
profile.state = PERMISSION_STATE.REQUESTED;
// ... set other fields from inherited base class
```

### 2. Permission Validation
```typescript
// Check if user has approved access to contractor
const hasAccess = await repository.exists({
  userUUID,
  contractorUUID,
  state: PERMISSION_STATE.APPROVED
});
```

### 3. Team Assignment
```typescript
// Assign profile to team within contractor organization
await repository.update(
  { userUUID, contractorUUID },
  { teamUUID: team.uuid }
);
```

## 🔒 Security & Compliance

### 1. Data Protection
- **Sensitive Health Data**: Includes blood type, medical conditions, lifestyle factors
- **Emergency Contact PII**: Stores personal information of emergency contacts
- **Access Control**: State-based approval workflow for profile activation

### 2. Audit Trail
- **Soft Delete Support**: Maintains history of deleted profiles
- **Timestamp Tracking**: Automatic createdAt/updatedAt through base entity
- **Change History**: Can be extended with audit logging

### 3. Business Compliance
- **Health Information**: Supports workplace safety monitoring requirements
- **Emergency Procedures**: Enables rapid emergency contact during incidents
- **Professional Verification**: Links to career and industry information for compliance

---

*This entity serves as the central data model for contractor permission management in the 현장통 system, bridging user accounts with contractor organizations while maintaining comprehensive profile information for safety, compliance, and operational purposes.*