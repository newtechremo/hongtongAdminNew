# Contractors Entities Module Documentation

## Overview
The contractors entities module defines the core data model for individual construction workers/contractors in the 현장통 (HongTong) system. This module implements the foundational entity structure that represents individual workers as business entities, complete with business registration, geolocation capabilities, and comprehensive relationship management with other domain entities.

## Module Purpose
- Defines the Contractor entity as a core business model
- Implements individual worker management as business entities
- Provides comprehensive relationship mapping to all contractor-related domains
- Supports geospatial operations for contractor locations
- Integrates with permission system for access control
- Manages business registration and compliance data

## Technical Architecture

### Entity Design Pattern
- **Base Entity**: Extends `RemoBaseParanoidVersioningEntity`
- **Interface Implementation**: Implements `IContractor` for type safety
- **Swagger Integration**: Complete API documentation with generated enum tables
- **Relationship Management**: 14 different entity relationships
- **State Management**: Permission and initialization state tracking

### Files Structure
```
entities/
├── contractor.entity.ts    # Main TypeORM entity definition
└── contractor.interface.ts # Type interface for entity contract
```

## File Analysis

### contractor.entity.ts
**Purpose**: Main TypeORM entity defining the Contractor database model and all relationships

#### Entity Inheritance
```typescript
export class Contractor extends RemoBaseParanoidVersioningEntity implements IContractor
```

**Base Features Inherited**:
- `id`: Primary key (number)
- `uuid`: Unique identifier (string, generated)
- `createdAt`: Creation timestamp
- `updatedAt`: Last modification timestamp
- `deletedAt`: Soft deletion timestamp (paranoid pattern)
- `version`: Optimistic locking version number

#### Core Entity Fields

##### Business Identity
```typescript
name: string                        // 시공사 이름 (required, NAME_LENGTH_CONSTANT)
businessRegisterNumber: string     // 사업자등록번호 (required, unique)
dunsNumber?: string                // D-U-N-S 번호 (optional)
```

##### State Management
```typescript
allowState: PERMISSION_STATE        // 허용 상태 (default: REQUESTED)
initializationState: number        // 초기화 상태 (default: CREATED)
```

**State Enums Integration**:
- **PERMISSION_STATE**: Controls contractor access permissions
- **INITIALIZATION_STATE**: Tracks template data initialization progress
- **Auto-generated Documentation**: Uses `generateGFMTable()` for enum descriptions

##### Contact Information
```typescript
email?: string        // 이메일 (optional)
tel?: string         // 연락처 (optional, no hyphens)
phone?: string       // 핸드폰 (optional, no hyphens)
locale?: string      // 핸드폰 지역코드 (optional)
```

##### Geographic Data
```typescript
address?: string           // 주소 (optional)
addressDetail?: string     // 상세주소 (optional)
longitude?: number         // 경도 (decimal 11,8 precision)
latitude?: number          // 위도 (decimal 10,8 precision)
```

**Geographic Precision**:
- **Longitude**: 11 digits total, 8 decimal places (±180.00000000)
- **Latitude**: 10 digits total, 8 decimal places (±90.00000000)
- **Use Cases**: Location-based queries, distance calculations, mapping

##### Media Assets
```typescript
logoImg?: string                              // 로고 이미지 URL
businessRegisterNumberImg?: string            // 승인된 사업자등록증
requestBusinessRegisterNumberImg?: string     // 요청 중인 사업자등록증
```

**Media Workflow**:
1. **Logo Management**: Standard image upload/update/removal
2. **Business Registration**: Two-stage approval process
   - `requestBusinessRegisterNumberImg`: Pending approval document
   - `businessRegisterNumberImg`: Approved document
   - Approval process: Request → Review → Approve (move to permanent) → Clear request

##### Configuration
```typescript
timeZoneLocale: TIME_ZONE     // IANA 타임존 (default: 'Asia/Seoul')
ownerUUID: string            // 소유자 User UUID (required)
```

#### Relationship Architecture
The Contractor entity serves as a central hub with 14 different relationship types:

##### 1. Owner Relationship (OneToOne)
```typescript
@OneToOne(() => User, (owner) => owner.contractor)
@JoinColumn({ referencedColumnName: 'uuid', name: 'ownerUUID' })
owner: User;
```
- **Purpose**: Links contractor to responsible user
- **Cardinality**: Each contractor has exactly one owner
- **Business Rule**: Owner manages contractor operations and permissions

##### 2. Permission System (OneToMany)
```typescript
contractorPermissionList: Promise<ContractorPermission[]>
contractorPermissionProfileList: Promise<ContractorPermissionProfile[]>
```
- **Purpose**: Access control and role management
- **Lazy Loading**: Promise-based to prevent N+1 queries
- **Use Cases**: User role assignments, resource access control

##### 3. Attendance Management (OneToMany)
```typescript
contractorAttendanceList: Promise<ContractorAttendance[]>
contractorAttendanceCountList: Promise<ContractorAttendanceCount[]>
```
- **Purpose**: Work time tracking and analytics
- **Separation**: Raw attendance vs. aggregated counts
- **Performance**: Count entities for dashboard/reporting queries

##### 4. Workplace Relationships (OneToMany)
```typescript
tongPlaceList: Promise<TongPlace[]>                    // 관리하는 현장들
partnerCompanyList: Promise<PartnerCompany[]>          // 협력사들
```
- **Purpose**: Multi-site and multi-company management
- **Business Model**: Contractors can manage multiple sites and companies
- **Hierarchy**: Contractor → TongPlace → Teams → Individual Workers

##### 5. Team Management (OneToMany)
```typescript
contractorTeamList: Promise<ContractorTeam[]>
contractorJobTitleList: Promise<ContractorJobTitle[]>
```
- **Purpose**: Organizational structure within contractor operations
- **Flexibility**: Custom team structures and job hierarchies
- **Use Cases**: Work assignment, responsibility tracking

##### 6. Consortium Operations (OneToMany - Bidirectional)
```typescript
requestConsortiumList: Promise<Contractor[]>    // 요청한 컨소시움
acceptConsortiumList: Promise<Contractor[]>     // 수락한 컨소시움
```
- **Purpose**: Joint venture and partnership management
- **Business Logic**: Contractors can request or accept consortium partnerships
- **Use Cases**: Large project collaboration, resource sharing

##### 7. Risk Management (OneToMany)
```typescript
majorCategories: ContractorRiskMajorCategory[]
```
- **Purpose**: Safety and risk assessment data
- **Eager Loading**: Direct array (not Promise) for critical safety data
- **Integration**: Links to comprehensive risk assessment system

##### 8. Transaction History (OneToMany)
```typescript
requestCreateTongPlaceTransactions: CreateTongPlacesTransactionEntity[]
```
- **Purpose**: Audit trail for site creation requests
- **Business Process**: Tracks contractor-initiated site establishment
- **Compliance**: Regulatory and business process documentation

#### Database Constraints

##### Unique Constraints
- `businessRegisterNumber`: Unique across all contractors
- `uuid`: Inherited unique identifier

##### Nullable Patterns
- **Required Fields**: `name`, `businessRegisterNumber`, `ownerUUID`, `timeZoneLocale`
- **Optional Fields**: All contact, location, and media fields
- **State Fields**: Have sensible defaults

##### String Length Constraints
- `name`: `NAME_LENGTH_CONSTANT` characters
- `logoImg`, `businessRegisterNumberImg`, `requestBusinessRegisterNumberImg`: `URL_LENGTH_CONSTANT`

### contractor.interface.ts
**Purpose**: TypeScript interface defining the structural contract for contractor data

#### Interface Definition
```typescript
export interface IContractor {
  name: string;
  address?: string;
  addressDetail?: string;
  initializationState: number;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  locale?: string;
  businessRegisterNumber: string;
  dunsNumber?: string;
  timeZoneLocale: TIME_ZONE;
  logoImg?: string;
  businessRegisterNumberImg?: string;
}
```

#### Interface Characteristics
- **Minimal Contract**: Focuses on core data fields
- **No Relationships**: Excludes entity relationships for simplicity
- **Type Safety**: Enforces consistent field types
- **Required Fields**: `name`, `businessRegisterNumber`, `initializationState`, `timeZoneLocale`

## Business Logic Implementation

### State Management System

#### Permission States
The contractor uses `PERMISSION_STATE` enum to control access:
- **REQUESTED**: Initial state when contractor is created
- **ALLOWED**: Approved and active contractor
- **DENIED**: Rejected contractor application
- **SUSPENDED**: Temporarily disabled contractor

#### Initialization States
The `INITIALIZATION_STATE` tracks template data setup:
- **CREATED**: Basic entity created
- **INITIALIZING**: Template data being loaded
- **COMPLETED**: Fully initialized with template data
- **FAILED**: Initialization process failed

### Business Registration Workflow

#### Two-Stage Approval Process
1. **Document Upload**: 
   ```
   File Upload → requestBusinessRegisterNumberImg
   ```

2. **Review Process**:
   ```
   Admin Review → Approve/Reject Decision
   ```

3. **Approval Action**:
   ```
   Approved: requestBusinessRegisterNumberImg → businessRegisterNumberImg
             requestBusinessRegisterNumberImg → null
   Rejected: requestBusinessRegisterNumberImg → null
   ```

### Geographic Capabilities

#### Precision Requirements
- **Longitude Range**: -180.00000000 to +180.00000000
- **Latitude Range**: -90.00000000 to +90.00000000
- **Precision**: 8 decimal places (≈1.1 meter accuracy)

#### Use Cases
- **Site Location**: Contractor office/base location
- **Proximity Queries**: Find contractors near specific sites
- **Route Optimization**: Calculate distances for work assignments
- **Compliance**: Geographic restrictions and service areas

## Integration Points

### With Permission System
- **ContractorPermission**: Individual user permissions within contractor
- **ContractorPermissionProfile**: Template-based permission sets
- **Role Hierarchy**: Owner → Manager → User permission levels

### With Attendance System
- **ContractorAttendance**: Individual work session records
- **ContractorAttendanceCount**: Aggregated statistics for performance
- **Cross-Reference**: Links to team and site attendance data

### With Site Management
- **TongPlace**: Construction sites managed by contractor
- **Multi-Site Operations**: Contractors can manage multiple active sites
- **Hierarchy Control**: Site-level permissions and team assignments

### With Partner Network
- **PartnerCompany**: Subcontractor and vendor relationships
- **Consortium**: Joint venture partnerships
- **Business Network**: Complex multi-party project structures

### With Risk Management
- **Risk Categories**: Safety assessment integration
- **Compliance Tracking**: Regulatory requirement management
- **Safety Protocols**: Site-specific safety measures

## API Documentation Features

### Swagger Integration
- **Auto-Generated Enums**: GFM tables for state values
- **Rich Descriptions**: Korean business context descriptions
- **Relationship Documentation**: Complete entity relationship mapping
- **Field Constraints**: Detailed validation and format requirements

### Generated Documentation Examples
```markdown
| 키 | 설명 |
|----|------|
| REQUESTED | 요청됨 |
| ALLOWED | 허용됨 |
| DENIED | 거부됨 |
| SUSPENDED | 일시정지됨 |
```

## Performance Considerations

### Lazy Loading Strategy
- **Promise-based Relations**: Prevents automatic loading of large datasets
- **On-Demand Loading**: Relations loaded only when accessed
- **Query Optimization**: Selective loading based on use case requirements

### Indexing Strategy
- **Primary Index**: `id` (clustered)
- **Unique Indexes**: `uuid`, `businessRegisterNumber`
- **Foreign Key Indexes**: `ownerUUID`
- **Geographic Indexes**: Composite index on `longitude, latitude` for spatial queries

### Query Patterns
```sql
-- Basic contractor lookup
SELECT * FROM contractors WHERE uuid = ?

-- Business verification
SELECT * FROM contractors WHERE businessRegisterNumber = ?

-- Geographic proximity
SELECT * FROM contractors 
WHERE longitude BETWEEN ? AND ? 
AND latitude BETWEEN ? AND ?

-- Owner-based queries
SELECT * FROM contractors WHERE ownerUUID = ?
```

## Security Considerations

### Data Protection
- **Business Sensitive**: Business registration numbers are unique identifiers
- **Location Privacy**: Geographic data requires appropriate access controls
- **File Security**: Image URLs should use secure storage with appropriate permissions
- **Owner Isolation**: Each contractor isolated to specific owner

### Access Control
- **Owner-based Access**: Primary security boundary through `ownerUUID`
- **Permission System**: Fine-grained access control through permission entities
- **State-based Access**: Permission states control operational access
- **Soft Deletion**: Paranoid deletion for audit compliance

## Business Context

### Domain Role
- **Primary Entity**: Individual construction worker as business entity
- **Business Model**: Contractors operate as independent business units
- **Regulatory Compliance**: Business registration and licensing requirements
- **Multi-Site Operations**: Single contractor managing multiple construction sites

### Operational Workflow
1. **Registration**: Owner creates contractor with business registration
2. **Verification**: Admin reviews and approves business documentation
3. **Initialization**: Template data and default settings applied
4. **Operations**: Site management, team building, attendance tracking
5. **Expansion**: Add partner companies, consortium partnerships
6. **Compliance**: Ongoing risk assessment and regulatory compliance

### Relationship Hierarchy
```
Contractor (Business Entity)
├── Owner (User) - 1:1
├── TongPlaces (Sites) - 1:N
│   ├── Teams - 1:N
│   └── Workers - 1:N
├── PartnerCompanies - 1:N
├── Permissions - 1:N
├── Attendances - 1:N
└── Risk Assessments - 1:N
```

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity.ts` - Base entity with paranoid deletion and versioning
- `./contractor.interface.ts` - Type interface contract
- `../../users/entities/user.entity.ts` - Owner relationship
- Multiple contractor-related entities for relationships
- `../../tong-places/enum/tong-place-time-zone.ts` - Timezone enums
- `../../../constants/VarcharConstants.ts` - Length constraints
- `../../../settings/QuotaManager.ts` - State management enums

### External Dependencies
- `typeorm` - ORM framework for entity definition
- `@nestjs/swagger` - API documentation generation
- `class-validator` - Validation decorators (implicit through DTOs)

### Utility Dependencies
- `../../../utils/MarkDownUtils.ts` - Documentation generation
- `../../../utils/EnumUtil.ts` - Enum processing utilities

## Reconstruction Guidelines

### Entity Modifications
1. **Field Additions**: New fields should be nullable for backward compatibility
2. **Relationship Changes**: Careful consideration of lazy loading impact
3. **State Enums**: Additions only, never remove existing states
4. **Constraints**: Database constraint changes require migration planning
5. **Documentation**: Update Swagger descriptions for any field changes

### Performance Optimization
1. **Index Strategy**: Monitor query patterns and add indexes as needed
2. **Lazy Loading**: Review relationship access patterns
3. **Field Selection**: Use selective loading for large contractor lists
4. **Geographic Queries**: Consider specialized spatial indexes

### Security Enhancement
1. **Field Validation**: Add validation decorators to entity fields
2. **Access Control**: Implement field-level access restrictions
3. **Audit Logging**: Track changes to sensitive fields
4. **Data Encryption**: Consider encryption for sensitive business data

### Business Logic Extension
1. **State Transitions**: Document valid state change workflows
2. **Business Rules**: Implement entity-level business rule validation
3. **Integration Points**: Plan for new domain relationships
4. **Workflow Support**: Add fields to support business process requirements

## Migration Considerations

### Database Schema Evolution
- **Nullable Fields**: New fields should default to nullable
- **Default Values**: Provide sensible defaults for required fields
- **Index Management**: Plan index creation for large existing datasets
- **Data Migration**: Scripts for transforming existing contractor data

### API Compatibility
- **Response Structure**: Maintain backward compatibility in API responses
- **Validation Rules**: Additive validation changes only
- **Documentation**: Update API documentation for any schema changes
- **Client Impact**: Consider impact on existing API consumers

✅ **Created documentation**: ./docs/src/handler/contractors/entities/README.md