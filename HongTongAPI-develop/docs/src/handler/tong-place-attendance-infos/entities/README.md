# TongPlace Attendance Infos Entities Documentation

## 📋 Component Overview

**Location**: `./src/handler/tong-place-attendance-infos/entities`  
**Type**: Entity Layer - Core Business Data Model  
**Priority**: P1 (Core business functionality)  
**Domain**: TongPlace Attendance Information Management

This folder contains TypeORM entities for managing detailed attendance information at the TongPlace (현장) level, tracking comprehensive attendance data including company affiliations, roles, and user associations.

## 🏗️ Entity Structure

### TongPlaceAttendanceInfo Entity

**File**: `tong-place-attendance-info.entity.ts`

#### Purpose
Manages detailed attendance information for users at specific TongPlaces, including company affiliations, role assignments, and comprehensive attendance metadata. This entity serves as a comprehensive attendance record linking users to specific construction sites with organizational context.

#### Class Hierarchy
```typescript
HongTongAttendanceInfoEntity (Base Class)
    ↓
TongPlaceAttendanceInfo (Derived Entity)
```

#### Core Properties

##### Inherited from HongTongAttendanceInfoEntity
- **Base Attendance Fields**: Core attendance information including timestamps, approval status, and attendance flags
- **Role Management**: Base role field for general role assignment
- **Audit Trail**: Standard timestamp fields for creation, update, and deletion tracking

##### TongPlace-Specific Properties

###### Company Affiliation Management
```typescript
@Column({ nullable: true, default: ATTENDANCE_COMPANY_TYPE.TONG_PLACE })
affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
```

**Supported Company Types** (from `ATTENDANCE_COMPANY_TYPE` enum):
- `TONG_PLACE`: Direct TongPlace employee (default)
- `CONTRACTOR`: Contractor company employee 
- `PARTNER_COMPANY`: Partner/subcontractor company employee

**Business Logic**: Determines the organizational affiliation of the attending user, enabling proper categorization and reporting of attendance across different company types.

###### Reference Keys for Filtering
```typescript
@Column({ nullable: true })
contractorUUID?: string;                    // Contractor company identifier

@Column({ nullable: true })
partnerCompanyUUID?: string;               // Partner company identifier

@Column({ nullable: true })
contractorRole?: string;                   // Role within contractor organization

@Column({ nullable: true })
partnerCompanyRole?: string;              // Role within partner company organization
```

**Purpose**: These fields enable efficient filtering and querying of attendance records based on organizational affiliation and roles, supporting complex reporting requirements.

###### Composite Primary Key
```typescript
@Column({ name: 'userUUID', type: 'uuid', primary: true })
userUUID: string;

@Column({ name: 'tongPlaceUUID', type: 'uuid', primary: true })
tongPlaceUUID: string;
```

**Key Design**: Uses composite primary key ensuring one attendance info record per user per TongPlace, preventing duplicate entries while maintaining referential integrity.

## 🔗 Relationships

### Entity Relationships

#### User Relationship (One-to-One)
```typescript
@OneToOne(() => User, { onDelete: 'CASCADE' })
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
user: User | (User & string) | string;
```

**Characteristics**:
- **Relationship Type**: One-to-One
- **Cascade Behavior**: DELETE CASCADE - attendance info is removed when user is deleted
- **Foreign Key**: `userUUID` references `users.uuid`
- **Type Flexibility**: Supports entity object, intersection type, or string UUID

#### TongPlace Relationship (One-to-One)
```typescript
@OneToOne(() => TongPlace, { onDelete: 'CASCADE' })
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
tongPlace: TongPlace | (TongPlace & string) | string;
```

**Characteristics**:
- **Relationship Type**: One-to-One
- **Cascade Behavior**: DELETE CASCADE - attendance info is removed when TongPlace is deleted
- **Foreign Key**: `tongPlaceUUID` references `tong_places.uuid`
- **Type Flexibility**: Supports multiple representation types

### Database Constraints
- **Composite Primary Key**: `(userUUID, tongPlaceUUID)`
- **Foreign Keys**: 
  - `userUUID` → `users.uuid`
  - `tongPlaceUUID` → `tong_places.uuid`
- **Cascade Deletion**: Both user and TongPlace deletions cascade to attendance info
- **Uniqueness**: One attendance info record per user-TongPlace combination

## 🎯 Business Logic

### Company Type Classification
The `affiliatedCompanyType` field implements a three-tier organizational model:

1. **TONG_PLACE** (Default): Direct site employees
2. **CONTRACTOR**: Main contractor company employees
3. **PARTNER_COMPANY**: Subcontractor/partner company employees

### Role-based Filtering System
The entity provides filtering capabilities through optional role and company UUID fields:

- **Contractor Context**: `contractorUUID` + `contractorRole`
- **Partner Company Context**: `partnerCompanyUUID` + `partnerCompanyRole`
- **Organizational Reporting**: Enables attendance analysis by company affiliation

### Data Consistency Rules
1. **Mutual Exclusivity**: Users typically belong to one company type per TongPlace
2. **Role Alignment**: Role fields should align with the specified company type
3. **Default Behavior**: Users without specific company affiliation default to TONG_PLACE type

## 🔧 Technical Implementation

### TypeORM Configuration
```typescript
@Entity()
export class TongPlaceAttendanceInfo extends HongTongAttendanceInfoEntity
```

### Enhanced API Documentation
The entity utilizes advanced Swagger documentation features:

```typescript
@ApiProperty({
  description: `협력사, 시공사, 현장 구분. ${lineBreakFromMD}
  현장이 협력사나 시공사 소속이 아니라면 TONG_PLACE로 보내면 된다.${generateGFMTable(
    [['키', '값'], ...getKenAndValueArrayFromEnum(ATTENDANCE_COMPANY_TYPE)],
  )}`,
  required: true,
  nullable: false,
})
```

**Advanced Features**:
- **Markdown Integration**: Uses `lineBreakFromMD` for formatted descriptions
- **Dynamic Table Generation**: `generateGFMTable` creates enum documentation
- **Enum Documentation**: `getKenAndValueArrayFromEnum` provides enum value details
- **Bilingual Support**: Korean descriptions with English enum values

### Database Schema
- **Table Name**: `tong_place_attendance_info`
- **Primary Key**: Composite `(userUUID, tongPlaceUUID)`
- **Indexes**: Likely includes indexes on company UUID fields for filtering performance

## 🔄 Integration Points

### Related Systems

#### Attendance Management
- **Attendance Tracking**: Core attendance data for time tracking systems
- **Approval Workflows**: Integration with attendance approval processes
- **Reporting Systems**: Data source for attendance analytics and reports

#### Organizational Management
- **User Management**: Links to user profiles and authentication
- **Company Management**: Connects to contractor and partner company systems
- **Role Management**: Integrates with permission and role assignment systems

#### TongPlace Operations
- **Site Management**: Attendance data for construction site operations
- **Resource Planning**: User presence data for resource allocation
- **Compliance Tracking**: Attendance records for regulatory compliance

### Data Flow Patterns
1. **Attendance Recording**: User check-in/check-out creates or updates attendance info
2. **Company Assignment**: Users are classified by company type during attendance
3. **Role Association**: Roles are assigned based on organizational context
4. **Reporting Aggregation**: Data feeds into attendance count and statistics systems

## 📊 Usage Patterns

### Common Operations

#### Attendance Information Retrieval
```typescript
// Get attendance info for specific user at specific site
const attendanceInfo = await repository.findOne({
  where: { userUUID, tongPlaceUUID },
  relations: ['user', 'tongPlace']
});

// Filter by company type
const contractorAttendance = await repository.find({
  where: { 
    tongPlaceUUID,
    affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR
  }
});
```

#### Organizational Reporting
```typescript
// Get all contractor employees at site
const contractorEmployees = await repository.find({
  where: { tongPlaceUUID, contractorUUID: contractorId }
});

// Role-based filtering
const managers = await repository.find({
  where: { tongPlaceUUID, contractorRole: 'MANAGER' }
});
```

### Performance Considerations
- **Composite Key Efficiency**: Primary key enables fast user-site lookups
- **Filtering Optimization**: Company UUID fields support efficient organizational queries
- **Cascade Management**: Automatic cleanup reduces maintenance overhead

## 🛡️ Security & Access Control

### Data Protection
- **Cascade Deletion**: Ensures no orphaned attendance records
- **UUID-based Keys**: Non-sequential identifiers prevent enumeration attacks
- **Type Safety**: Union types provide compile-time validation

### Access Patterns
- **User-specific Access**: Users can access their own attendance information
- **Organizational Access**: Company managers can view their organization's attendance
- **Site Access**: TongPlace administrators can view all site attendance
- **Role-based Filtering**: Access control based on organizational roles

### Privacy Considerations
- **Selective Exposure**: Role and company fields enable fine-grained access control
- **Audit Trail**: Comprehensive tracking for compliance and security auditing
- **Data Retention**: Soft deletion preserves records for historical analysis

## 🔧 Reconstruction Guidelines

### Dependencies Required
```typescript
// Core TypeORM imports
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';

// Swagger documentation
import { ApiProperty } from '@nestjs/swagger';

// Related entities
import { User } from '../../users/entities/user.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

// Base entity
import { HongTongAttendanceInfoEntity } from '../../../base/hongTongBaseEntity';

// Enums
import { ATTENDANCE_COMPANY_TYPE } from '../enum/affiliated-company-type';

// Utility functions
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
```

### Entity Setup Checklist
1. ✅ Extend `HongTongAttendanceInfoEntity` base class
2. ✅ Apply `@Entity()` decorator for TypeORM registration
3. ✅ Configure composite primary key with `userUUID` and `tongPlaceUUID`
4. ✅ Set up One-to-One relationships with User and TongPlace
5. ✅ Configure CASCADE DELETE for data consistency
6. ✅ Add company affiliation and role filtering fields
7. ✅ Implement enhanced API documentation with enum tables
8. ✅ Set appropriate nullable and default values

### Integration Requirements
- **Enum Definition**: Ensure `ATTENDANCE_COMPANY_TYPE` enum is properly defined
- **Base Entity**: Verify `HongTongAttendanceInfoEntity` provides required base functionality
- **Utility Functions**: Confirm markdown and enum utility functions are available
- **Database Migration**: Create migration for composite primary key and foreign key constraints
- **Repository Configuration**: Set up repository with proper type definitions

## 📈 Business Value

### Key Benefits
1. **Comprehensive Tracking**: Complete attendance information with organizational context
2. **Flexible Organization**: Supports multiple company types and role structures
3. **Efficient Filtering**: Optimized queries for organizational and role-based reporting
4. **Data Integrity**: Composite key prevents duplicate entries and ensures consistency
5. **Audit Capability**: Complete audit trail for compliance and analysis

### Operational Impact
- **Resource Management**: Accurate tracking of personnel presence at construction sites
- **Compliance Reporting**: Detailed attendance records for regulatory requirements
- **Organizational Analysis**: Company-specific attendance patterns and performance metrics
- **Role-based Insights**: Understanding attendance patterns by organizational roles

### Strategic Value
- **Scalability**: Design supports multiple organizational structures and growth
- **Integration Ready**: Comprehensive data model supports various business intelligence needs
- **Compliance Foundation**: Robust audit trail supports regulatory and contractual requirements
- **Operational Excellence**: Detailed tracking enables process optimization and efficiency improvements

---

**Last Updated**: 2024-07-14  
**Entity Count**: 1  
**Relationships**: 2 (One-to-One with User and TongPlace)  
**Primary Key**: Composite (userUUID, tongPlaceUUID)  
**Company Types**: 3 (TONG_PLACE, CONTRACTOR, PARTNER_COMPANY)