# Partner Companies Entities Documentation

## Overview
This folder contains the core database entities for the Partner Companies domain, defining the data model for **협력업체** (partner companies) in the construction management system. These entities establish the relational structure, constraints, and relationships that govern how partner company data is stored and accessed in the MySQL database.

## Module Context
- **Domain**: Partner Company Management (P1 Priority - Core Business Functionality)  
- **Purpose**: Data persistence layer for partner company domain
- **Database**: MySQL with TypeORM (primary transactional data)
- **Relationship Hub**: Central entity connecting Users, TongPlaces, Contractors, and Permission systems

## Technical Architecture

### Entity Structure Pattern
Follows the established TypeORM entity pattern with:
- **Base Class**: `RemoBaseParanoidVersioningEntity` (UUID, timestamps, soft delete, versioning)
- **Interface Implementation**: Implements domain-specific `IPartnerCompany` interface
- **Relationship Mapping**: Comprehensive relationship definitions using TypeORM decorators
- **API Documentation**: Swagger integration with `@ApiProperty` decorators

### File Organization
```
entities/
├── partner-company.entity.ts       # Main PartnerCompany entity
└── partner-company.interface.ts    # Domain interface definition
```

## Core Implementation Details

### 1. Partner Company Entity (`partner-company.entity.ts`)

#### Class Definition
```typescript
@Entity()
export class PartnerCompany 
  extends RemoBaseParanoidVersioningEntity 
  implements IPartnerCompany
```

**Inheritance Chain**:
- `RemoBaseParanoidVersioningEntity` → Provides UUID, timestamps, soft delete, versioning
- `IPartnerCompany` → Ensures type safety and contract compliance

#### Core Business Fields

##### Identity & Basic Information
```typescript
@Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
name: string;                    // 협력사 이름 (Company name)

@Column({ nullable: false, unique: true })
businessRegisterNumber: string;  // 사업자 등록 번호 (Unique business identifier)

@Column({ nullable: true })
dunsNumber?: string;             // D-U-N-S Number (International business identifier)
```

**Key Constraints**:
- `name`: Required, max length defined by `NAME_LENGTH_CONSTANT`
- `businessRegisterNumber`: Required and unique (prevents duplicate registrations)
- `dunsNumber`: Optional international identifier for global operations

##### Location & Geographic Data
```typescript
@Column({ nullable: true })
address?: string;                // 협력사 주소

@Column({ nullable: true })
addressDetail?: string;          // 협력사 주소 상세

@Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
longitude?: number;              // 주소 경도

@Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
latitude?: number;               // 주소 위도
```

**Geographic Specifications**:
- **Longitude**: Precision 11, Scale 8 (supports global coordinates with high accuracy)
- **Latitude**: Precision 10, Scale 8 (optimized for latitude range ±90°)
- **Integration**: Coordinates sync with MongoDB 2dsphere indexing for geospatial queries

##### Contact Information
```typescript
@Column({ nullable: true })
email?: string;                  // 협력사 이메일

@Column({ nullable: true })
tel?: string;                    // 협력사 연락처

@Column({ nullable: true })
phone?: string;                  // 협력사 핸드폰

@Column({ nullable: true })
locale?: string;                 // 협력사 locale (for phone number formatting)
```

**Contact Features**:
- **Multi-channel Communication**: Email, landline, mobile support
- **Internationalization**: Locale support for proper phone number handling
- **Validation**: Email format validation, phone number locale validation

##### Operational Settings
```typescript
@Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
timeZoneLocale: TIME_ZONE;       // Time zone locale
```

**Timezone Management**:
- **Default**: 'Asia/Seoul' for Korean operations
- **Integration**: Syncs with TongPlace timezone settings
- **IANA Compliance**: Uses standard IANA timezone identifiers

##### Digital Assets
```typescript
@Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
logoImg?: string;                // 로고 이미지

@Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
businessRegisterNumberImg?: string;  // 사업자 등록증 이미지
```

**File Management**:
- **AWS S3 Integration**: URLs point to CloudFront-distributed assets
- **URL Constraints**: Max length defined by `URL_LENGTH_CONSTANT`
- **File Types**: Support for company branding and compliance documents

#### Relationship Mappings

##### Primary Ownership Relationship
```typescript
@Column({ type: 'uuid', nullable: false })
ownerUUID: string;

@ManyToOne(() => User, (owner) => owner.partnerCompanyList)
@JoinColumn({ referencedColumnName: 'uuid', name: 'ownerUUID' })
owner: User;
```

**Ownership Model**:
- **Required Association**: Every partner company must have an owner
- **User Integration**: Owner is a User entity with appropriate permissions
- **Cascade Behavior**: Ownership changes require explicit business logic

##### Permission System Integration
```typescript
@OneToMany(() => PartnerCompanyPermission, (permission) => permission.partnerCompany)
partnerCompanyPermissionList: Promise<PartnerCompanyPermission[]>;

@OneToMany(() => PartnerCompanyPermissionProfile, (profile) => profile.partnerCompany)
partnerCompanyPermissionProfileList: Promise<PartnerCompanyPermissionProfile[]>;
```

**Permission Architecture**:
- **Role-Based Access**: Supports OWNER, CO_OWNER, MANAGER, USER roles
- **Permission Profiles**: Predefined permission sets for different user types
- **Lazy Loading**: Promise-based relationship loading for performance

##### Attendance & Workforce Management
```typescript
@OneToMany(() => PartnerCompanyAttendance, (attendance) => attendance.partnerCompany)
partnerCompanyAttendanceList: Promise<PartnerCompanyAttendance[]>;

@OneToMany(() => PartnerCompanyAttendanceCount, (count) => count.partnerCompany)
partnerCompanyAttendanceCountList: Promise<PartnerCompanyAttendanceCount[]>;
```

**Attendance Features**:
- **Individual Tracking**: Each partner company maintains separate attendance records
- **Statistical Analysis**: Attendance counts for reporting and analytics
- **Performance Monitoring**: Integration with overall project attendance systems

##### Contractor Association (Optional)
```typescript
@ManyToOne(() => Contractor, (contractor) => contractor.partnerCompanyList)
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
contractor: Promise<Contractor>;
```

**Contractor Relationship**:
- **Optional Association**: Partner companies can work independently or under contractors
- **Hierarchical Structure**: Supports main contractor → subcontractor relationships
- **Business Flexibility**: Allows for various partnership models

##### TongPlace Participation
```typescript
@OneToMany(() => PartnerCompanyJoinToTongPlace, (join) => join.partnerCompany)
partnerCompanyJoinToTongPlaceList: Promise<PartnerCompanyJoinToTongPlace>[];
```

**TongPlace Integration**:
- **Multi-Project Support**: Partner companies can participate in multiple TongPlaces
- **Join Records**: Explicit join table for participation tracking
- **Project Timeline**: Supports project-specific participation periods

##### Team Organization
```typescript
@OneToMany(() => PartnerCompanyTeam, (team) => team.partnerCompany)
partnerCompanyTeamList: Promise<PartnerCompanyTeam[]>;
```

**Team Management**:
- **Internal Organization**: Partner companies can have multiple teams
- **Project Assignment**: Teams can be assigned to specific projects or tasks
- **Workforce Coordination**: Facilitates resource allocation and management

### 2. Partner Company Interface (`partner-company.interface.ts`)

#### Interface Definition
```typescript
export interface IPartnerCompany {
  name: string;
  address?: string;
  addressDetail?: string;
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

**Interface Purpose**:
- **Type Safety**: Ensures entity implements all required business properties
- **Contract Definition**: Defines the core partner company data contract
- **Validation Foundation**: Used by DTOs and services for type checking
- **Documentation**: Serves as business logic documentation

## Business Logic Implementation

### Data Integrity Rules

#### Unique Constraints
- **Business Registration Number**: Prevents duplicate company registrations
- **UUID Primary Key**: Ensures global uniqueness across system

#### Required Fields Validation
- **Name**: Company identification (cannot be null/empty)
- **Business Registration Number**: Legal requirement for business operations
- **Owner Assignment**: Ensures accountability and access control
- **Timezone**: Required for proper scheduling and time-based operations

#### Soft Delete Pattern
Inherits from `RemoBaseParanoidVersioningEntity`:
- **Logical Deletion**: Sets `deletedAt` instead of physical removal
- **Data Preservation**: Maintains historical records for auditing
- **Relationship Integrity**: Preserves related data while marking as deleted

### Versioning Strategy
- **Optimistic Locking**: Prevents concurrent modification conflicts
- **Change Tracking**: Maintains version numbers for update detection
- **Audit Trail**: Enables tracking of entity modifications over time

## Database Design Considerations

### Performance Optimizations

#### Indexing Strategy
```sql
-- Primary indexes (automatic)
PRIMARY KEY (id)
UNIQUE KEY (uuid)
UNIQUE KEY (businessRegisterNumber)

-- Relationship indexes (recommended)
INDEX (ownerUUID)
INDEX (contractorUUID)
INDEX (deletedAt)  -- For soft delete queries

-- Geographic indexes (if used for spatial queries)
SPATIAL INDEX (longitude, latitude)
```

#### Query Patterns
- **UUID Lookups**: Primary access pattern for REST APIs
- **Business Registration Searches**: Secondary lookup for business verification
- **Owner-based Queries**: Common for user dashboard displays
- **Geographic Queries**: Location-based partner company discovery

### Connection Pool Considerations
- **Read-Heavy Workload**: Partner company data is frequently accessed
- **Moderate Write Volume**: Updates less frequent than reads
- **Relationship Queries**: Multiple JOIN operations require connection optimization

## Integration Points

### 1. User Management Integration
```typescript
// Ownership relationship
owner: User;  // Required - every partner company has an owner
```
- **Authentication**: Owner credentials required for modifications
- **Authorization**: Role-based access through User permissions
- **User Dashboard**: Partner companies appear in owner's dashboard

### 2. TongPlace Integration
```typescript
// Multi-project participation
partnerCompanyJoinToTongPlaceList: Promise<PartnerCompanyJoinToTongPlace>[];
```
- **Project Assignment**: Partner companies join specific construction projects
- **Geographic Coordination**: Location data syncs with TongPlace locations
- **Resource Allocation**: Teams assigned to TongPlace-specific tasks

### 3. Permission System Integration
```typescript
// Comprehensive permission management
partnerCompanyPermissionList: Promise<PartnerCompanyPermission[]>;
partnerCompanyPermissionProfileList: Promise<PartnerCompanyPermissionProfile[]>;
```
- **Role Hierarchy**: OWNER → CO_OWNER → MANAGER → USER
- **Resource Access**: Controls access to partner company data and operations
- **Feature Permissions**: Granular control over system capabilities

### 4. Attendance System Integration
```typescript
// Workforce tracking
partnerCompanyAttendanceList: Promise<PartnerCompanyAttendance[]>;
partnerCompanyAttendanceCountList: Promise<PartnerCompanyAttendanceCount[]>;
```
- **Individual Tracking**: Per-person attendance within partner company
- **Analytics**: Attendance statistics for performance monitoring
- **Payroll Integration**: Attendance data feeds into compensation systems

### 5. Contractor Hierarchy Integration
```typescript
// Optional contractor association
contractor: Promise<Contractor>;
```
- **Subcontractor Model**: Partner companies can work under main contractors
- **Resource Sharing**: Access to contractor resources and permissions
- **Billing Hierarchy**: Financial relationships through contractor association

## Migration and Deployment

### Database Migration Considerations
```typescript
// Example migration pattern
export class CreatePartnerCompany1234567890 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'partner_company',
      columns: [
        // ... column definitions
      ],
      indices: [
        // ... index definitions
      ],
      foreignKeys: [
        // ... foreign key definitions
      ]
    }));
  }
}
```

### Data Seeding Strategy
- **Default Partner Companies**: Seed common partner company types
- **Test Data**: Comprehensive test partner companies for development
- **Permission Templates**: Default permission profiles for new partner companies

## Monitoring and Observability

### Key Metrics
- **Entity Creation Rate**: Track new partner company registrations
- **Update Frequency**: Monitor data modification patterns
- **Query Performance**: Database query execution times
- **Relationship Load Times**: Promise resolution performance

### Logging Strategy
- **Entity Lifecycle**: Log creation, updates, deletion events
- **Permission Changes**: Track permission modifications
- **Data Access Patterns**: Monitor frequently accessed relationships

## Reconstruction Guidelines

### Adding New Fields
1. **Database Migration**: Create migration for schema changes
2. **Interface Update**: Add field to `IPartnerCompany` interface
3. **Entity Annotation**: Add appropriate TypeORM decorators
4. **API Documentation**: Update `@ApiProperty` descriptions
5. **DTO Integration**: Update relevant DTOs for API exposure

### Adding New Relationships
1. **Relationship Design**: Choose appropriate TypeORM relationship type
2. **Foreign Key Strategy**: Implement proper join column configuration
3. **Lazy Loading**: Use Promise-based loading for performance
4. **Cascade Configuration**: Define cascade behavior carefully
5. **Index Optimization**: Add appropriate database indexes

### Performance Optimization
1. **Query Analysis**: Monitor slow query logs
2. **Index Tuning**: Add indexes for frequent query patterns  
3. **Relationship Loading**: Optimize Promise-based relationship loading
4. **Connection Pooling**: Tune database connection pool settings
5. **Caching Strategy**: Implement entity-level caching where appropriate

### Best Practices
1. **Data Integrity**: Always validate business rules at entity level
2. **Soft Delete**: Use inherited soft delete for data preservation
3. **Versioning**: Leverage optimistic locking for concurrent updates
4. **Documentation**: Maintain comprehensive `@ApiProperty` documentation
5. **Testing**: Implement thorough unit tests for entity operations

---

**Last Updated**: Based on codebase analysis as of current review
**Priority**: P1 (Core Business Functionality)
**Database**: MySQL with TypeORM
**Dependencies**: Users, TongPlaces, Contractors, Permission System