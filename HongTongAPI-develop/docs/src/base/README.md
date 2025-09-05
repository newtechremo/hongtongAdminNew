# Base Module - Complete Analysis

## Overview

The Base module provides foundational abstract classes, interfaces, and utility types that serve as the architectural backbone for the entire 현장통 (HongTong) application. This is a P0 critical infrastructure component that defines the core data modeling patterns, response structures, and domain-specific base entities used throughout the system.

## Component Purpose

**Primary Functions:**
- **Entity Hierarchy**: Comprehensive TypeORM entity base classes with various feature combinations
- **Domain Interfaces**: Type-safe interfaces for permission, attendance, and file management
- **Response Patterns**: Standardized API response classes for consistent client communication
- **MongoDB Integration**: Base schema classes for Mongoose document modeling
- **Business Logic Foundations**: Domain-specific base entities for HongTong business logic

## Technical Architecture

### Module Structure
```
src/base/
├── remoBaseEntity.ts                          # Core TypeORM entity hierarchy
├── hongTongBaseEntity.ts                      # Domain-specific entity foundations
├── hongTongBaseInterface.ts                   # Business domain interfaces
├── hongTongFileBaseEntity.ts                  # File sharing entity abstraction
├── responseBaseClass.ts                       # API response standardization
├── remoBaseSchema.ts                          # MongoDB schema base class
├── commnAIAPIErrorUtils.ts                    # AI API error handling utilities
├── pageNation.ts                              # Pagination utilities
├── redisKey.ts                                # Redis key management
├── redisKey.spec.ts                           # Redis key testing
├── refresh-token.dto.ts                       # Token refresh DTO
├── riskCategoryBaseEntity.ts                  # Risk management entities
├── typeorm-transformer.ts                     # Database transformers
└── with-token.success.response.ts             # Token response types
```

### Dependencies

**Internal Dependencies:**
- `../constants/VarcharConstants` - String length constants
- `../constants/FileMimeConstants` - File type mappings
- `../settings/QuotaManager` - Permission and enum definitions
- `../handler/*/enum/*` - Domain-specific enumerations
- `../handler/*/entities/*` - Specific entity references
- `../utils/EnumUtil` - Enum processing utilities
- `../utils/MarkDownUtils` - Documentation generation

**External Dependencies:**
- `typeorm` - ORM decorators and functionality
- `@nestjs/swagger` - API documentation decorators
- `mongoose` - MongoDB schema and document types

## Core Implementation Details

### 1. TypeORM Entity Hierarchy (remoBaseEntity.ts)

#### Base Entity Classes

**RemoBaseEntity** (Primary Key + UUID + Timestamps)
```typescript
export abstract class RemoBaseEntity extends BaseEntity {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) @Generated('uuid') uuid: string;
  @CreateDateColumn({ type: 'timestamp' }) createdAt: Date;
  @UpdateDateColumn({ type: 'timestamp' }) updatedAt: Date;
}
```

**RemoBaseParanoidEntity** (+ Soft Delete)
```typescript
export abstract class RemoBaseParanoidEntity extends RemoBaseEntity {
  @DeleteDateColumn({ type: 'timestamp' }) deletedAt: Date;
}
```

**RemoBaseVersioningEntity** (+ Optimistic Locking)
```typescript
export abstract class RemoBaseVersioningEntity extends RemoBaseEntity {
  @VersionColumn() version: number;
}
```

**RemoBaseParanoidVersioningEntity** (Soft Delete + Versioning)
```typescript
export abstract class RemoBaseParanoidVersioningEntity extends RemoBaseParanoidEntity {
  @VersionColumn() version: number;
}
```

#### Alternative Hierarchy (Without Primary Key)

**RemoBaseWithOutPKEntity** (UUID as identifier)
```typescript
export abstract class RemoBaseWithOutPKEntity extends BaseEntity {
  @Column({ unique: true }) @Generated('uuid') uuid: string;
  @CreateDateColumn({ type: 'timestamp' }) createdAt: Date;
  @UpdateDateColumn({ type: 'timestamp' }) updatedAt: Date;
}
```

**Feature Combinations Available:**
- `RemoBaseWIthOutPKParanoidEntity` (UUID + Soft Delete)
- `RemoBaseWithOutPKVersioningEntity` (UUID + Versioning)
- `RemoBaseWIthOutPKParanoidVersioningEntity` (UUID + Soft Delete + Versioning)

#### Minimal Entity Hierarchy (No UUID)

**RemoBaseWithOutPKAndUUIDEntity** (Timestamps only)
```typescript
export abstract class RemoBaseWithOutPKAndUUIDEntity extends BaseEntity {
  @CreateDateColumn({ type: 'timestamp' }) createdAt: Date;
  @UpdateDateColumn({ type: 'timestamp' }) updatedAt: Date;
}
```

**All combinations with paranoid and versioning features available**

### 2. Domain-Specific Entities (hongTongBaseEntity.ts)

#### Permission Management Base

**HongTongPermissionEntity**
```typescript
export abstract class HongTongPermissionEntity 
  extends RemoBaseWIthOutPKParanoidEntity implements IPermission {
  
  @Column({ default: PERMISSION_STATE.REQUESTED }) state: PERMISSION_STATE;
  @PrimaryColumn({ default: USER_TYPE.COMMON_MEMBER }) role: TRole;
  @ManyToOne(() => JobTitle) jobTitle: JobTitle;
}
```

**Key Features:**
- **State Management**: Permission approval workflow
- **Role-Based**: Primary key includes user role
- **Job Title Association**: Links to organizational structure

**HongTongPermissionProfileEntity**
```typescript
export abstract class HongTongPermissionProfileEntity 
  extends RemoBaseWIthOutPKParanoidEntity implements IPermissionProfile {
  
  // Core Profile Fields
  state: PERMISSION_STATE;
  affiliation?: string;
  phone: string;
  locale: string;
  name?: string;
  birthDay?: Date;
  gender?: GENDER_ENUM;
  
  // Contact Information
  emergencyContactName?: string;
  emergencyContactGender?: GENDER_ENUM;
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM;
  emergencyContactPhone?: string;
  
  // Health Information
  bloodType?: BLOOD_TYPE_ENUM;
  dailySmoking?: DAILY_SMOKING_ENUM;
  weeklyDrinking?: WEEKLY_DRINKING_ENUM;
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM;
  highestBloodPressure?: number;
  lowestBloodPressure?: number;
  underlyingDiseases?: boolean;
  
  // Media Files
  profileImg?: string;
  signature?: string;
  
  // Relations
  @ManyToOne(() => JobTitle) jobTitle: JobTitle;
}
```

#### Attendance Management Base

**HongTongAttendanceEntity**
```typescript
export abstract class HongTongAttendanceEntity 
  extends RemoBaseWIthOutPKParanoidEntity implements IAttendance {
  
  @PrimaryColumn({ type: 'timestamp' }) attendanceDateLocal: Date;
  @Column({ type: 'timestamp', precision: 6 }) attendanceTime: Date;
  @Column({ type: 'timestamp' }) attendanceDateUTC: Date;
  @Column({ type: 'timestamp', precision: 6, nullable: true }) leaveWorkTime: Date;
  @Column({ type: 'timestamp', nullable: true }) leaveWorkDateUTC: Date;
  
  // Metadata
  @Column({ nullable: true }) affiliatedCompany: string;
  @Column({ nullable: true }) note: ATTENDANCE_NOTE;
  @Column({ nullable: false, default: false }) attendanceApproved: boolean;
  @Column({ nullable: false, default: true }) isFirstAttendance: boolean;
  @Column({ nullable: true }) role: TRole;
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] }) timeZone: TIME_ZONE;
}
```

**Time Management Features:**
- **Dual Time Zones**: Local time for display, UTC for calculation
- **Precision Timing**: Microsecond precision for attendance tracking
- **Approval Workflow**: Manager approval for attendance records
- **First-time Tracking**: Special handling for initial attendance

**HongTongAttendanceInfoEntity** (Summary Information)
```typescript
export abstract class HongTongAttendanceInfoEntity implements IAttendanceInfo {
  firstAttendanceTime: Date;
  lastAttendanceTime: Date;
  attendanceApproved: boolean;
  isFirstAttendance: boolean;
  
  // Relations
  @ManyToOne(() => JobTitle) jobTitle: JobTitle;
  @ManyToOne(() => Team) team: Team;
}
```

**HongTongAttendanceCountEntity** (Statistical Aggregation)
```typescript
export abstract class HongTongAttendanceCountEntity implements IAttendanceCount {
  @PrimaryColumn({ type: 'timestamp' }) targetDay: Date;
  @Column({ type: 'timestamp' }) targetDayUTC: Date;
  
  // Basic Counts
  @Column({ default: 0 }) counting: number;
  @Column({ default: 0 }) administratorCounting: number;
  @Column({ default: 0 }) commonMemberCounting: number;
  
  // First Attendance Counts
  @Column({ default: 0 }) firstAttendanceAdministratorCounting: number;
  @Column({ default: 0 }) firstAttendanceCommonMemberCounting: number;
  
  // Elderly Worker Counts
  @Column({ default: 0 }) elderlyAdministratorCounting: number;
  @Column({ default: 0 }) elderlyCommonMemberCounting: number;
  
  // Leave Work Counts
  @Column({ default: 0 }) leaveWorkCounting: number;
  @Column({ default: 0 }) leaveWorkAdministratorCounting: number;
  @Column({ default: 0 }) leaveWorkCommonMemberCounting: number;
  
  // Accident-related Leave Counts
  @Column({ default: 0 }) leaveWorkAdministratorAccidentCounting: number;
  @Column({ default: 0 }) leaveWorkCommonMemberAccidentCounting: number;
}
```

### 3. File Management Base (hongTongFileBaseEntity.ts)

**HongTongFileShareEntity**
```typescript
export abstract class HongTongFileShareEntity 
  extends RemoBaseWIthOutPKParanoidEntity implements IFileShare {
  
  @Column({ nullable: false }) userUUID: string;
  @Column({ type: 'varchar', length: NAME_LENGTH_CONSTANT }) name: string;
  @Column({ nullable: true }) type: FileEnumType;
  @Column({ type: 'varchar', length: URL_LENGTH_CONSTANT }) url: string;
  @Column({ type: 'varchar', length: URL_LENGTH_CONSTANT }) thumbnail_url?: string;
}
```

**Features:**
- **User Association**: Links files to specific users
- **Type Safety**: Enum-based file type classification
- **Thumbnail Support**: Optimized file delivery
- **URL Management**: Full path storage with length constraints

### 4. Interface Definitions (hongTongBaseInterface.ts)

#### Core Business Interfaces

**IPermission** (Minimal permission structure)
```typescript
export interface IPermission {
  state: PERMISSION_STATE;
  role: TRole;
}
```

**IPermissionProfile** (Complete user profile)
```typescript
export interface IPermissionProfile {
  state: PERMISSION_STATE;
  affiliation?: string;
  phone: string;
  locale: string;
  name?: string;
  // ... all profile fields
}
```

**IAttendance** (Core attendance tracking)
```typescript
export interface IAttendance {
  attendanceDateLocal: Date;
  attendanceTime: Date;
  attendanceDateUTC: Date;
  leaveWorkTime: Date;
  leaveWorkDateUTC: Date;
  affiliatedCompany: string;
  note: ATTENDANCE_NOTE;
  attendanceApproved: boolean;
  isFirstAttendance: boolean;
  role: TRole;
}
```

### 5. Response Classes (responseBaseClass.ts)

#### Standard Response Hierarchy

**BaseResponse** (Standard entity response)
```typescript
export class BaseResponse {
  id: number;
  uuid: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**BaseParanoidResponse** (With soft delete info)
```typescript
export class BaseParanoidResponse extends BaseResponse {
  deletedAt: Date;
}
```

**BaseResponseVersioning** (With version tracking)
```typescript
export class BaseResponseVersioning {
  id: number;
  uuid: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
```

#### Specialized Response Classes

**BasePermissionProfileResponse** (User profile API response)
```typescript
export class BasePermissionProfileResponse extends BaseResponseWithOutPKParanoid {
  state: PERMISSION_STATE;
  phone: string;
  locale: string;
  name?: string;
  // ... all profile fields with @ApiProperty decorators
}
```

**BaseTeamResponse** (Team information response)
```typescript
export class BaseTeamResponse extends BaseVersioningParanoidResponse {
  name: string;
  default: boolean;
  isTemplate: boolean;
  address?: string;
  longitude?: number;
  latitude?: number;
  timeZoneLocale: TIME_ZONE;
  logoImg?: string;
  businessRegisterNumberImg?: string;
}
```

**MongoDBModelBaseResponse** (MongoDB document response)
```typescript
export class MongoDBModelBaseResponse {
  _id: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### 6. MongoDB Base (remoBaseSchema.ts)

```typescript
export abstract class RemoBaseSchema {}
export type ModifyRiskAssessmentModelType = HydratedDocument<RemoBaseSchema>;
```

**Purpose:**
- Foundation for Mongoose schema classes
- Type safety for MongoDB operations
- Consistent document modeling patterns

## Business Logic and Rules

### 1. Entity Design Patterns

**Composition Strategy:**
- **Base Features**: ID, UUID, timestamps as building blocks
- **Optional Features**: Soft delete, versioning as additive layers
- **Domain Features**: Permission, attendance, file management as specialized extensions

**UUID Strategy:**
- **Primary Entities**: Use auto-increment ID + UUID for external references
- **Join Entities**: Use UUID as primary key for simpler relationships
- **Minimal Entities**: Timestamps only for pure junction tables

### 2. Permission System Architecture

**State Management:**
```typescript
enum PERMISSION_STATE {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED', 
  REJECTED = 'REJECTED'
}
```

**Role Hierarchy:**
- **OWNER**: Full system access
- **CO_OWNER**: Shared administrative access
- **MANAGER**: Operational management
- **COMMON_MEMBER**: Standard user access

### 3. Attendance Business Rules

**Time Zone Handling:**
- **Local Time**: User-facing display and input
- **UTC Time**: Database storage and calculations
- **Time Zone Awareness**: Asia/Seoul default with configurable support

**Approval Workflow:**
- **First Attendance**: Requires manager approval
- **Subsequent Attendance**: Automatic or configured approval
- **Accident Reporting**: Special handling for safety incidents

### 4. File Management Rules

**Access Control:**
- **User Association**: Files linked to specific user UUIDs
- **Type Classification**: Enum-based categorization
- **Thumbnail Generation**: Automatic for supported file types

## Integration Points

### 1. With TypeORM Entities

**Entity Inheritance Pattern:**
```typescript
// Standard entity
export class User extends RemoBaseParanoidEntity {
  // User-specific fields
}

// Permission entity  
export class ContractorPermission extends HongTongPermissionEntity {
  // Contractor-specific permission fields
}

// Attendance entity
export class ContractorAttendance extends HongTongAttendanceEntity {
  // Contractor-specific attendance fields
}
```

### 2. With API Controllers

**Response Pattern:**
```typescript
@ApiOkResponse({
  type: UserProfileResponse, // extends BasePermissionProfileResponse
})
async getUserProfile(): Promise<UserProfileResponse> {
  // Implementation
}
```

### 3. With MongoDB Schemas

**Schema Extension:**
```typescript
export class DocumentSchema extends RemoBaseSchema {
  // Document-specific fields
  static getSchema = () => {
    // Schema definition
  };
}
```

## Technical Specifications

### 1. Database Design Patterns

**Index Strategy:**
```typescript
@Index({ unique: false }) // Applied to timestamps and common query fields
@Column({ unique: true }) // Applied to UUID fields
```

**Column Configuration:**
- **Timestamps**: `type: 'timestamp'` with automatic updates
- **UUIDs**: `@Generated('uuid')` with unique constraint
- **Soft Delete**: `@DeleteDateColumn` for paranoid entities
- **Versioning**: `@VersionColumn` for optimistic locking

### 2. API Documentation Integration

**Swagger Documentation:**
```typescript
@ApiProperty({
  description: 'Field description with enum tables',
  required: true/false,
  nullable: true/false,
  enum: ENUM_TYPE, // When applicable
})
```

**GFM Table Generation:**
```typescript
// Automatic enum documentation
${generateGFMTable([
  ['키', '설명 '],
  ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
])}
```

### 3. Type Safety Enforcement

**Interface Implementation:**
```typescript
export abstract class EntityClass implements IInterface {
  // Compiler ensures all interface properties are implemented
}
```

**Generic Type Definitions:**
```typescript
export type HongTongAttendanceType = 
  | ContractorAttendance 
  | PartnerCompanyAttendance 
  | TongPlaceAttendance;
```

## Reconstruction Guidelines

### 1. Entity Creation Strategy

**Choose Appropriate Base Class:**
```typescript
// For entities needing soft delete
class MyEntity extends RemoBaseParanoidEntity {
  // Implementation
}

// For high-concurrency entities needing versioning
class MyEntity extends RemoBaseParanoidVersioningEntity {
  // Implementation
}

// For join tables without primary keys
class MyJoinEntity extends RemoBaseWIthOutPKParanoidEntity {
  @PrimaryColumn() firstEntityId: string;
  @PrimaryColumn() secondEntityId: string;
}
```

### 2. Response Class Implementation

**Standard Response:**
```typescript
export class MyEntityResponse extends BaseParanoidResponse {
  @ApiProperty({ description: 'Entity-specific field' })
  customField: string;
}
```

**Permission Profile Response:**
```typescript
export class MyProfileResponse extends BasePermissionProfileResponse {
  // Inherits all standard profile fields
  @ApiProperty({ description: 'Domain-specific field' })
  domainField: string;
}
```

### 3. Interface Implementation

**Define Business Interface:**
```typescript
export interface IMyBusinessLogic {
  businessField: string;
  businessMethod(): void;
}
```

**Implement in Entity:**
```typescript
export abstract class MyBaseEntity 
  extends RemoBaseParanoidEntity 
  implements IMyBusinessLogic {
  
  @Column() businessField: string;
  businessMethod(): void {
    // Implementation
  }
}
```

### 4. MongoDB Schema Extension

**Create Domain Schema:**
```typescript
export class MyDocumentSchema extends RemoBaseSchema {
  field1: string;
  field2: number;
  
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const schema = new Schema({
      field1: { type: String, required: true },
      field2: { type: Number, default: 0 },
    }, { timestamps: true });
    
    return { schema, options };
  };
}
```

## Critical Implementation Notes

### 1. Entity Design Decisions

**Primary Key Strategy:**
- **Auto-increment ID**: Database performance and joins
- **UUID**: External API references and security
- **Composite Keys**: For many-to-many relationships

**Timestamp Precision:**
- **Standard**: Second precision for most entities
- **High Precision**: Microsecond precision for attendance tracking
- **Time Zone**: Always store in UTC, display in local time

### 2. Performance Considerations

**Indexing Strategy:**
```typescript
// High-query fields should be indexed
@Index({ unique: false })
@CreateDateColumn({ type: 'timestamp' })
createdAt: Date;
```

**Versioning Usage:**
- Use versioning for entities with concurrent updates
- Consider performance impact of version checking
- Implement optimistic locking error handling

### 3. Migration Strategy

**Entity Evolution:**
```typescript
// Version 1: Basic entity
class EntityV1 extends RemoBaseEntity { }

// Version 2: Add soft delete
class EntityV2 extends RemoBaseParanoidEntity { }

// Version 3: Add versioning
class EntityV3 extends RemoBaseParanoidVersioningEntity { }
```

### 4. Testing Patterns

**Base Class Testing:**
```typescript
describe('Entity Inheritance', () => {
  it('should have base fields', () => {
    const entity = new MyEntity();
    expect(entity).toHaveProperty('uuid');
    expect(entity).toHaveProperty('createdAt');
    expect(entity).toHaveProperty('updatedAt');
  });
});
```

## Integration with System Architecture

### Alignment with Patterns (2. PATTERNS.md)
- ✅ **Entity Hierarchy**: Provides foundation for all TypeORM entities
- ✅ **Response Standardization**: Consistent API response patterns
- ✅ **Interface Contracts**: Type-safe business logic interfaces
- ✅ **MongoDB Integration**: Base classes for document modeling

### Domain Placement (1. SYSTEM_MAP.md)
- **Category**: Core Infrastructure
- **Layer**: Data Model Foundation
- **Dependencies**: Constants, utilities, external libraries
- **Dependents**: All entity classes, API responses, business logic

### Technology Stack Integration (3. TECH_STACK.md)
- ✅ **TypeORM Integration**: Full ORM decorator utilization
- ✅ **Mongoose Support**: MongoDB schema foundations
- ✅ **Swagger Documentation**: Automatic API documentation
- ✅ **Type Safety**: Comprehensive TypeScript interface definitions

### Business Domain Support
- **User Management**: Permission and profile base classes
- **Attendance System**: Time tracking and statistical foundations
- **File Management**: Shared file entity patterns
- **Response Consistency**: Uniform API communication patterns

---

**Analysis Status**: ✅ Complete P0 Analysis  
**Component Priority**: P0 - Critical Infrastructure  
**Last Updated**: 2025-07-14  
**Reconstruction Complexity**: Low (foundational patterns, well-documented structure)