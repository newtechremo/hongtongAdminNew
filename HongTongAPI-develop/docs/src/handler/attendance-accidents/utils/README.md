# Attendance Accidents Utils Documentation

## 📋 Overview

The `attendance-accidents/utils` folder contains utility classes for building database query conditions for attendance accident searches. This component is part of the P1 core business functionality, providing sophisticated query building capabilities for the workplace safety management system in 현장통 (HongTong).

## 🏗 Component Architecture

### Directory Structure
```
src/handler/attendance-accidents/utils/
└── getAttendanceAccidentConditionBuilder.ts    # Query condition builder utility
```

### Technical Architecture
- **Layer**: Utility Layer (Query Building)
- **Pattern**: Builder Pattern for complex query construction
- **Framework**: TypeORM query building utilities
- **Purpose**: Dynamic WHERE clause generation for attendance accident queries

## 📄 Core Component

### GetAttendanceAccidentConditionBuilder
**File**: `getAttendanceAccidentConditionBuilder.ts`

#### Purpose
Builder class for constructing complex TypeORM query conditions to search attendance accidents with multiple filter criteria including organizational hierarchy, user roles, and temporal constraints.

#### Class Structure
```typescript
export class GetAttendanceAccidentConditionBuilder {
  private where: any;
  constructor()                                    // Initialize base structure
  setTargetDayCondition(targetDay: Date)          // Date-based filtering
  setTongPlaceCondition(tongPlaceUUID: string)    // Workplace filtering
  setContractorCondition(contractorUUID: string)  // Contractor filtering
  setPartnerCompanyCondition(partnerCompanyUUID: string) // Partner company filtering
  setTeamCondition(teamUUID: string)              // Team-based filtering
  setSearchUserTypeCondition(...)                 // Role-based filtering
  build()                                         // Generate final condition object
}
```

## 🔧 Implementation Details

### Constructor & Base Structure
```typescript
constructor() {
  this.where = {};
  this.where['tongPlaceAttendance'] = {};
}
```
- **Initialization**: Creates nested structure for attendance relationship queries
- **Base Structure**: Establishes `tongPlaceAttendance` relation as query foundation
- **Query Context**: All conditions operate within the context of TongPlace attendance records

### Condition Setting Methods

#### 1. Date-Based Filtering
```typescript
setTargetDayCondition(targetDay: Date) {
  this.where['attendanceDateUTC'] = targetDay;
}
```
- **Purpose**: Filter accidents by specific attendance date
- **Timezone**: Uses UTC date for consistent cross-timezone queries
- **Performance**: Direct date matching for optimal query performance

#### 2. Organizational Filtering
```typescript
setTongPlaceCondition(tongPlaceUUID: string)     // 현장 필터링
setContractorCondition(contractorUUID: string)   // 시공사 필터링  
setPartnerCompanyCondition(partnerCompanyUUID: string) // 협력사 필터링
setTeamCondition(teamUUID: string)               // 팀 필터링
```
- **Hierarchical Filtering**: Supports multi-level organizational filtering
- **UUID-Based**: Uses UUID identifiers for secure, unique resource identification
- **Relationship Queries**: Leverages TypeORM relations for efficient joins

#### 3. Role-Based Filtering
```typescript
setSearchUserTypeCondition(
  searchUserType: SEARCH_ATTENDANCE_USER_TYPE,
  contractorUUID?: string,
  partnerCompanyUUID?: string,
)
```

##### Supported User Types
- **ADMINISTRATOR**: Filters for management roles (OWNER, CO_OWNER, MANAGER)
- **COMMON_MEMBER**: Filters for regular workers
- **ALL**: Includes all user types (OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER)

##### Role Context Mapping
```typescript
// For different organizational contexts:
contractorRole: [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER]    // Contractor roles
partnerCompanyRole: [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER] // Partner company roles
role: [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER]               // General workplace roles
```

## 💼 Business Logic & Rules

### Multi-Organizational Support
1. **Contractor Context**: When `contractorUUID` is provided, filters by contractor-specific roles
2. **Partner Company Context**: When `partnerCompanyUUID` is provided, filters by partner company roles
3. **General Context**: When neither is provided, uses general workplace roles
4. **Team Context**: Cross-cuts organizational boundaries for team-based filtering

### Permission Hierarchy
- **OWNER**: Full administrative access
- **CO_OWNER**: Shared administrative access
- **MANAGER**: Management-level access
- **VIEWER**: Read-only access (included in ALL searches)
- **COMMON_MEMBER**: Standard worker access

### Query Optimization
- **Relation-Based**: Uses TypeORM relationships for efficient database joins
- **Index-Friendly**: UTC date queries optimize database index usage
- **Selective Loading**: Role filtering reduces result set size
- **Nested Conditions**: Properly structured for complex WHERE clauses

## 🔗 Dependencies

### Internal Dependencies
- `../../attendances/enum/attendance-search-user-type.enum` - User search type enums
- `../../users/enum/user-type.enum` - User role type definitions

### External Dependencies
- `date-fns` - Date formatting utilities
- `typeorm` - Query condition operators (In, etc.)

### Database Relations
- **tongPlaceAttendance**: Core relation to attendance records
- **tongPlace**: Workplace entity relation
- **team**: Team entity relation via UUID
- **contractor/partnerCompany**: Organizational entity relations

## 🔧 Integration Points

### Service Layer Integration
```typescript
// Example usage in service
const conditionBuilder = new GetAttendanceAccidentConditionBuilder();
conditionBuilder.setTargetDayCondition(new Date('2024-01-15'));
conditionBuilder.setTongPlaceCondition(tongPlaceUUID);
conditionBuilder.setSearchUserTypeCondition(SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR);
const whereConditions = conditionBuilder.build();

// Use with TypeORM repository
const accidents = await this.attendanceAccidentRepository.find({
  where: whereConditions,
  relations: ['tongPlaceAttendance', 'tongPlaceAttendance.tongPlace']
});
```

### Controller Integration
- **Query Parameter Mapping**: Maps API query parameters to builder methods
- **Permission Context**: Uses user's organizational context for appropriate filtering
- **Pagination Support**: Generated conditions work with TypeORM pagination

### Database Query Patterns
```sql
-- Generated query example
SELECT * FROM attendance_accidents aa
JOIN tong_place_attendances tpa ON aa.tongPlaceAttendanceId = tpa.id
JOIN tong_places tp ON tpa.tongPlaceId = tp.id
WHERE aa.attendanceDateUTC = '2024-01-15'
  AND tp.uuid = 'tongPlace-uuid'
  AND tpa.role IN ('OWNER', 'CO_OWNER', 'MANAGER');
```

## 📋 Technical Specifications

### Builder Pattern Implementation
- **Fluent Interface**: Chainable method calls for readable query building
- **State Management**: Internal state maintains all conditions until build()
- **Immutable Output**: build() method returns snapshot of current conditions
- **Reusable**: Single builder instance can be reused for multiple queries

### Query Condition Structure
```typescript
// Final condition structure
{
  attendanceDateUTC: Date,
  tongPlaceAttendance: {
    tongPlace: string,           // UUID
    contractorUUID?: string,
    partnerCompanyUUID?: string,
    team?: { uuid: string },
    role: In([...roles]),        // or contractorRole/partnerCompanyRole
  }
}
```

### Performance Characteristics
- **Index Usage**: UTC date fields utilize database indexes
- **Join Optimization**: Relation-based queries minimize unnecessary joins
- **Role Filtering**: IN clauses efficiently filter by multiple roles
- **Memory Efficient**: Minimal object creation and reuse

## 🚀 Reconstruction Guidelines

### Adding New Filter Conditions
1. **Add Builder Method**: Create new `set{FilterType}Condition` method
2. **Maintain Pattern**: Follow existing pattern of Object.assign for nested properties
3. **Update Build Logic**: Ensure new conditions are included in build() output
4. **Test Integration**: Verify with actual database queries

### Extending User Type Support
1. **Update Enum Handling**: Modify `setSearchUserTypeCondition` for new user types
2. **Role Mapping**: Add appropriate role mappings for new organizational contexts
3. **Test Coverage**: Ensure all combinations work correctly
4. **Documentation**: Update inline comments and external documentation

### Performance Optimization
1. **Index Strategy**: Ensure database indexes support new filter conditions
2. **Query Analysis**: Use EXPLAIN to verify optimal query plans
3. **Caching Strategy**: Consider caching frequently used condition patterns
4. **Lazy Loading**: Implement lazy loading for complex nested relations

### Error Handling Enhancement
1. **Validation**: Add input validation for UUID formats and date ranges
2. **Type Safety**: Strengthen TypeScript types for condition building
3. **Error Messages**: Provide clear error messages for invalid combinations
4. **Fallback Logic**: Implement graceful degradation for missing context

## 🔍 Domain Context

### Safety Management System
This utility supports the broader safety management system by enabling:
- **Incident Reporting**: Quick retrieval of accidents by date, location, and responsible parties
- **Compliance Auditing**: Role-based filtering for regulatory compliance checks
- **Performance Analytics**: Multi-dimensional analysis of safety metrics
- **Emergency Response**: Fast identification of relevant personnel and incidents

### Organizational Model
- **Hierarchical Queries**: Supports complex organizational structures in construction
- **Multi-Tenant**: Different filtering contexts for contractors vs. partner companies
- **Role-Based Security**: Ensures users only see accidents they're authorized to view
- **Team Coordination**: Cross-organizational team filtering for collaborative safety management

### Query Patterns
The builder supports common safety management query patterns:
- "Show me all accidents on site X from management personnel"
- "Find accidents involving team Y in the last week"  
- "List all incidents where contractor Z was involved"
- "Get accidents that require partner company response"

This utility is essential for the effective operation of the attendance accident tracking system, providing the flexible query capabilities needed for workplace safety management in construction environments.