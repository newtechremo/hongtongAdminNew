# TongPlace Attendance Infos Constants Documentation

## 📋 Component Overview

**Location**: `./src/handler/tong-place-attendance-infos/constants`  
**Type**: Constants Layer - Query Selection Definitions  
**Priority**: P1 (Core business functionality)  
**Domain**: TongPlace Attendance Information Management

This folder contains TypeORM query selection constants that define which fields to include when fetching TongPlace attendance information records, optimizing database queries and ensuring consistent data retrieval patterns.

## 📁 File Structure

### 1. Default Selection (`tong-place-attendance-info.default-select.ts`)

#### Purpose
Defines the standard set of fields to select when querying TongPlaceAttendanceInfo entities, ensuring consistent baseline data retrieval across the application.

#### Implementation
```typescript
export const TongPlaceAttendanceInfoDefaultSelect: FindOptionsSelect<TongPlaceAttendanceInfo>
```

#### Selected Fields
```typescript
{
  // Base Entity Fields
  uuid: true,                    // Unique identifier
  createdAt: true,              // Creation timestamp
  updatedAt: true,              // Last update timestamp
  deletedAt: true,              // Soft deletion timestamp

  // Attendance Core Data
  firstAttendanceTime: true,    // First attendance time
  lastAttendanceTime: true,     // Last attendance time
  attendanceApproved: true,     // Approval status
  isFirstAttendance: true,      // First-time attendance flag

  // Company Affiliation
  affiliatedCompany: true,      // Affiliated company name
  affiliatedCompanyType: true,  // Company type classification

  // Role Information
  role: true,                   // User role
  contractorRole: true,         // Contractor-specific role
  partnerCompanyRole: true,     // Partner company role

  // Reference Keys
  contractorUUID: true,         // Contractor identifier
  partnerCompanyUUID: true,     // Partner company identifier
  userUUID: true,               // User identifier
  tongPlaceUUID: true,          // TongPlace identifier
}
```

### 2. Relational Selection (`tong-place-attendance-info.relation-select.ts`)

#### Purpose
Extends the default selection with related entity fields, providing comprehensive data sets for complex queries requiring joined information.

#### Available Selections

##### TongPlaceAttendanceInfoWithTeamAndJobTitleSelect
```typescript
export const TongPlaceAttendanceInfoWithTeamAndJobTitleSelect: FindOptionsSelect<TongPlaceAttendanceInfo>
```

**Included Relations**:
- **Base Fields**: All fields from `TongPlaceAttendanceInfoDefaultSelect`
- **Team Information**: `TeamDefaultSelect` - Complete team details
- **Job Title Information**: `JobTitleDefaultSelect` - Job title and role details

**Use Cases**:
- Team-based attendance reporting
- Role-specific attendance analysis
- Organizational structure queries

##### TongPlaceAttendanceInfoWithUserProfileRelationSelect
```typescript
export const TongPlaceAttendanceInfoWithUserProfileRelationSelect: FindOptionsSelect<TongPlaceAttendanceInfo>
```

**Included Relations**:
- **Base Fields**: All fields from `TongPlaceAttendanceInfoDefaultSelect`
- **User Profile**: `UserWithProfileWithOutPasswordSelect` - Complete user information excluding passwords
- **Team Information**: `TeamDefaultSelect` - Team details
- **Job Title Information**: `JobTitleDefaultSelect` - Job title details

**Use Cases**:
- User profile integration with attendance data
- Personal attendance history with user details
- Identity verification for attendance records
- Comprehensive attendance reporting with personal information

## 🔗 Dependencies

### Internal Dependencies
```typescript
// Entity reference
import { TongPlaceAttendanceInfo } from '../entities/tong-place-attendance-info.entity';

// Related module constants
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
```

### External Dependencies
```typescript
// TypeORM selection typing
import { FindOptionsSelect } from 'typeorm';
```

## 🎯 Business Logic

### Query Optimization Strategy
1. **Selective Field Loading**: Only loads necessary fields to reduce database load
2. **Consistent Data Shape**: Ensures uniform data structure across different query contexts
3. **Relationship Management**: Provides pre-configured joins for common use cases
4. **Performance Optimization**: Avoids N+1 query problems through strategic field selection

### Data Privacy Considerations
- **Password Exclusion**: Uses `UserWithProfileWithOutPasswordSelect` to ensure password fields are never included
- **Selective Exposure**: Only includes necessary fields for specific use cases
- **Audit Trail**: Includes timestamps for tracking data changes and access patterns

## 🔧 Technical Implementation

### TypeORM Integration
```typescript
// Usage in repository/service queries
const attendanceInfos = await this.repository.find({
  select: TongPlaceAttendanceInfoDefaultSelect,
  where: { tongPlaceUUID },
});

// With relations
const attendanceInfosWithUser = await this.repository.find({
  select: TongPlaceAttendanceInfoWithUserProfileRelationSelect,
  relations: ['user', 'user.profile', 'team', 'jobTitle'],
  where: { tongPlaceUUID },
});
```

### Performance Benefits
- **Reduced Data Transfer**: Only selected fields are transferred from database
- **Memory Efficiency**: Smaller object footprint in application memory
- **Network Optimization**: Less data transmitted over network connections
- **Query Optimization**: Database can optimize query execution plans

## 🔄 Integration Points

### Service Layer Integration
- **Repository Queries**: Used in service methods for consistent data retrieval
- **Controller Responses**: Ensures API responses have consistent field structure
- **Data Transfer**: Optimizes data flow between layers

### Related Components
- **TongPlaceAttendanceInfo Entity**: Primary entity these selections apply to
- **Team Constants**: Provides team-related field selections
- **JobTitle Constants**: Supplies job title field selections
- **User Constants**: Offers user profile field selections with security considerations

## 📊 Usage Patterns

### Common Use Cases
1. **Basic Attendance Queries**: Use `TongPlaceAttendanceInfoDefaultSelect` for simple attendance data
2. **Team-based Reports**: Use `TongPlaceAttendanceInfoWithTeamAndJobTitleSelect` for organizational reporting
3. **User-centric Views**: Use `TongPlaceAttendanceInfoWithUserProfileRelationSelect` for personal attendance management
4. **API Responses**: Consistent field selection ensures uniform API response structures

### Selection Strategy
```typescript
// Basic attendance info
const basicInfo = { select: TongPlaceAttendanceInfoDefaultSelect };

// With organizational context
const withOrgContext = { 
  select: TongPlaceAttendanceInfoWithTeamAndJobTitleSelect,
  relations: ['team', 'jobTitle']
};

// Full user context
const withUserContext = { 
  select: TongPlaceAttendanceInfoWithUserProfileRelationSelect,
  relations: ['user', 'user.profile', 'team', 'jobTitle']
};
```

## 🛡️ Security & Data Protection

### Privacy Safeguards
- **Password Exclusion**: Explicit use of password-free user selections
- **Field-level Control**: Granular control over which data fields are exposed
- **Audit-safe**: Includes necessary tracking fields for compliance

### Access Control Considerations
- **Role-based Fields**: Includes role information for authorization decisions
- **Company Affiliation**: Provides organizational context for access control
- **User Identification**: Maintains user linkage for permission verification

## 🔧 Reconstruction Guidelines

### Implementation Checklist
1. ✅ Define base selection with all essential fields
2. ✅ Create relational selections for common join patterns
3. ✅ Import required dependency constants from related modules
4. ✅ Ensure TypeORM typing with `FindOptionsSelect<Entity>`
5. ✅ Exclude sensitive fields (passwords, tokens, etc.)
6. ✅ Include audit fields (createdAt, updatedAt, deletedAt)
7. ✅ Document selection purpose and use cases

### Extension Patterns
```typescript
// Pattern for creating new selections
export const TongPlaceAttendanceInfoWith[Context]Select: FindOptionsSelect<TongPlaceAttendanceInfo> = {
  ...TongPlaceAttendanceInfoDefaultSelect,
  // Add specific related entity selections
  relatedEntity: RelatedEntityDefaultSelect,
};
```

### Best Practices
1. **Composition over Duplication**: Extend base selections rather than redefining fields
2. **Naming Conventions**: Use descriptive names indicating included relations
3. **Documentation**: Comment complex selections explaining their purpose
4. **Performance Testing**: Verify selection efficiency with large datasets

## 📈 Business Value

### Performance Benefits
1. **Query Efficiency**: Reduces database load through selective field loading
2. **Network Optimization**: Minimizes data transfer overhead
3. **Memory Usage**: Optimizes application memory consumption
4. **Response Times**: Faster query execution and response generation

### Development Benefits
1. **Consistency**: Standardized data shapes across application layers
2. **Maintainability**: Centralized field selection management
3. **Reusability**: Common selections can be reused across multiple contexts
4. **Type Safety**: TypeScript ensures compile-time validation of field selections

### Operational Benefits
1. **Monitoring**: Consistent data structure aids in monitoring and analytics
2. **Debugging**: Standardized selections simplify troubleshooting
3. **API Stability**: Consistent response formats improve API reliability
4. **Integration**: Predictable data shapes facilitate third-party integrations

---

**Last Updated**: 2024-07-14  
**File Count**: 2  
**Selection Constants**: 3  
**Related Modules**: teams, job-titles, users