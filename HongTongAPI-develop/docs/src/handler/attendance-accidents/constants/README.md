# Attendance Accidents Constants Documentation

## Component Overview

**Path**: `./src/handler/attendance-accidents/constants`  
**Type**: TypeORM Query Selection Constants  
**Priority**: P1 (Core Business Functionality)  
**Purpose**: Standardized field selection configurations for attendance accident data queries, optimizing database operations and ensuring consistent data retrieval patterns

## Technical Architecture

### File Structure
```
constants/
├── attendance-accident.default-select.ts     # Basic field selection
└── attendance-accident.relation-select.ts    # Extended selection with relations
```

### Selection Pattern Architecture

The constants implement TypeORM's `FindOptionsSelect` pattern to control which fields are retrieved from the database, following the system's performance optimization strategy for large datasets.

## Core Implementation Details

### 1. Default Selection (`attendance-accident.default-select.ts`)

```typescript
export const AttendanceAccidentDefaultSelect: FindOptionsSelect<AttendanceAccident> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  tongPlaceUUID: true,
  attendanceDateLocal: true,
  attendanceDateUTC: true,
  accidentOccurTime: true,
  accidentMeasureTime: true,
  accidentReason: true,
  accidentMeasure: true,
};
```

**Selected Fields Analysis:**
- **Core Identity**: `id`, `uuid` for entity identification
- **Audit Trail**: `createdAt`, `updatedAt`, `deletedAt` for temporal tracking
- **Business Context**: `tongPlaceUUID` for workplace association
- **Temporal Data**: Dual timezone handling (`attendanceDateLocal`, `attendanceDateUTC`)
- **Accident Details**: Occurrence time, measure time, reason, and action taken

### 2. Relation Selection (`attendance-accident.relation-select.ts`)

```typescript
export const AttendanceAccidentWithRelationSelect: FindOptionsSelect<AttendanceAccident> = {
  ...AttendanceAccidentDefaultSelect,
  tongPlaceAttendance: TongPlaceAttendanceAccidentFindSelect,
  responderContractorPermissionProfile: ContractorPermissionProfileWithRelationSelect,
  responderPartnerCompanyPermissionProfile: PartnerCompanyPermissionProfileWithRelationSelect,
  responderTongPlacePermissionProfile: TongPlacePermissionProfileWithOutFileRelationSelect,
};
```

**Extended Relations:**
- **Attendance Context**: `tongPlaceAttendance` - Links to the specific attendance record
- **Responder Profiles**: Three types of permission profiles for accident responders
- **Hierarchical Selection**: Uses imported selection constants from related modules

## Business Logic and Rules

### 1. Attendance Accident Data Model

Based on the entity structure, attendance accidents track:

```typescript
interface AttendanceAccidentData {
  // Core identification
  id: number;
  uuid: string;
  
  // Audit information  
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  
  // Workplace context
  tongPlaceUUID: string;
  
  // Temporal tracking (dual timezone)
  attendanceDateLocal: Date;    // Local timezone
  attendanceDateUTC: Date;      // UTC for consistency
  
  // Accident timeline
  accidentOccurTime: Date;      // When accident occurred
  accidentMeasureTime: Date;    // When measures were taken
  
  // Incident details
  accidentReason: string;       // Why accident happened
  accidentMeasure: string;      // What actions were taken
  
  // Relationships
  tongPlaceAttendance: TongPlaceAttendance;
  responderContractorPermissionProfile: ContractorPermissionProfile;
  responderPartnerCompanyPermissionProfile: PartnerCompanyPermissionProfile;
  responderTongPlacePermissionProfile: TongPlacePermissionProfile;
}
```

### 2. Timezone Handling Strategy
- **Local Time**: `attendanceDateLocal` for user-facing displays
- **UTC Time**: `attendanceDateUTC` for consistent searching and sorting
- **Precision**: Accident times use microsecond precision (6 digits)

### 3. Responder Tracking System
Three types of responders can handle accidents:
1. **Contractor**: Individual worker with contractor permission profile
2. **Partner Company**: Company representative with partner company profile  
3. **TongPlace**: Site manager with workplace permission profile

## Dependencies

### Internal Dependencies
- `../entities/attendance-accident.entity` - Core entity definition
- `../../tong-place-attendances/constants/tong-place-attendance.relation-select` - Attendance selection
- `../../contractor-permission-profiles/constants/contractor-permission-profile.relation-select` - Contractor profile selection
- `../../partner-company-permission-profiles/constants/partner-company-permission-profile.relation-select` - Partner company selection
- `../../tong-place-permission-profiles/constants/tong-place-permission-profile.relation-select` - TongPlace profile selection

### External Dependencies
- `typeorm` - `FindOptionsSelect` type from TypeORM ORM
- TypeScript type system for compile-time validation

## Integration Points

### 1. Entity Relationship Model
```
AttendanceAccident
├── OneToOne → TongPlaceAttendance (CASCADE delete)
├── ManyToOne → ContractorPermissionProfile (nullable)
├── ManyToOne → PartnerCompanyPermissionProfile (nullable)  
└── ManyToOne → TongPlacePermissionProfile (nullable)
```

### 2. Query Usage Patterns
```typescript
// Basic queries (no relations loaded)
const basicData = await repository.find({
  select: AttendanceAccidentDefaultSelect,
  where: { tongPlaceUUID: workplaceId }
});

// Full data with relations
const fullData = await repository.find({
  select: AttendanceAccidentWithRelationSelect,
  relations: ['tongPlaceAttendance', 'responderContractorPermissionProfile']
});
```

### 3. Module Interconnections
- **Cross-module selections**: Uses selection constants from 4 different modules
- **Dependency chain**: Creates transitive dependencies on related module constants
- **Consistency**: Ensures uniform field selection across the application

## Technical Specifications

### Performance Optimization Strategy
1. **Selective Loading**: Only load necessary fields to reduce memory usage
2. **Relation Control**: Separate selections for with/without relations
3. **Cascading Selections**: Import optimized selections from related modules
4. **Database Efficiency**: Reduce network transfer and query processing time

### TypeORM Integration
```typescript
// Type safety with FindOptionsSelect
const selection: FindOptionsSelect<AttendanceAccident> = {
  uuid: true,           // Explicitly include
  sensitiveData: false, // Explicitly exclude
  // Missing fields automatically excluded
};
```

### Selection Pattern Hierarchy
```
Default Selection (Core Fields Only)
├── Basic entity fields
├── Audit timestamps  
├── Business identifiers
└── Core accident data

With Relations Selection (Extended)
├── All default fields
├── TongPlace attendance details
├── Contractor responder profile
├── Partner company responder profile
└── TongPlace responder profile
```

## Reconstruction Guidelines

### 1. Selection Constant Creation Pattern
```typescript
// Step 1: Define base selection
export const EntityDefaultSelect: FindOptionsSelect<Entity> = {
  id: true,
  uuid: true,
  // ... essential fields
};

// Step 2: Extend with relations
export const EntityWithRelationSelect: FindOptionsSelect<Entity> = {
  ...EntityDefaultSelect,
  relationField: RelatedEntitySelection,
  // ... other relations
};
```

### 2. Import and Dependency Management
```typescript
// Import related selections
import { RelatedEntitySelect } from '../related-module/constants/selection';

// Use in composition
export const CompositeSelect = {
  ...BaseSelect,
  relation: RelatedEntitySelect,
};
```

### 3. Usage in Services
```typescript
// Service method implementation
async findWithDetails(criteria: FindCriteria) {
  return this.repository.find({
    select: AttendanceAccidentWithRelationSelect,
    where: criteria,
    relations: ['tongPlaceAttendance', 'responderProfiles']
  });
}
```

### 4. Performance Considerations
- **Field Selection**: Only include fields that will be used
- **Relation Loading**: Use separate selections for different use cases
- **Memory Management**: Avoid loading large text fields unnecessarily
- **Network Optimization**: Reduce data transfer for list queries

### 5. Consistency Requirements
- Follow naming convention: `{Entity}DefaultSelect`, `{Entity}WithRelationSelect`
- Include all audit fields (createdAt, updatedAt, deletedAt)
- Include primary identifier fields (id, uuid)
- Document any business-specific field selections

## Accident Management Context

### Safety Management System Integration
The attendance accidents system serves as a critical component of workplace safety:

1. **Incident Tracking**: Links accidents to specific attendance records
2. **Response Management**: Tracks who responded and when
3. **Timeline Documentation**: Precise timing of occurrence and response
4. **Multi-level Response**: Supports response from contractors, companies, or site management
5. **Audit Trail**: Complete audit trail for regulatory compliance

### Regulatory Compliance Support
- **Timestamp Precision**: Microsecond precision for legal documentation
- **Dual Timezone**: Local and UTC times for international compliance
- **Responder Tracking**: Clear accountability chain for responses
- **Data Integrity**: Paranoid deletion for audit preservation

This constants system provides the foundation for efficient and consistent querying of attendance accident data, supporting both performance optimization and comprehensive safety management in construction environments.