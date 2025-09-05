# Attendances Enum Documentation

## Component Overview

**Location**: `./src/handler/attendances/enum`  
**Type**: FOLDER  
**Priority**: P1 (Core Business Functionality)

The `attendances/enum` folder contains enumeration definitions that standardize attendance-related business logic and user interface elements. These enums are critical for maintaining data consistency and providing clear business semantics throughout the attendance management system.

## Architecture Overview

### Enum Purpose & Design Pattern
All enums follow a consistent pattern:
- **Business Logic Enums**: Define workflow states and operational categories
- **Display/UI Enums**: Provide human-readable descriptions for frontend display
- **Type Safety**: Ensure compile-time validation of attendance states and operations

### Integration with Business Logic
These enums are deeply integrated into:
- Attendance approval workflows
- Check-out note categorization
- User role-based search filtering
- API documentation and validation

## Core Implementation Details

### 1. Attendance Approval Enum (`attendance-approve.enum.ts`)

```typescript
export enum ATTENDANCE_APPROVE_ENUM {
  FIRST_ATTENDANCE = 'FIRST_ATTENDANCE',
  PERMISSION_EXIST_ATTENDANCE = 'PERMISSION_EXIST_ATTENDANCE',
}
```

#### Business Context
This enum defines the two distinct approval pathways in the attendance system:

**`FIRST_ATTENDANCE`**:
- **Purpose**: First-time attendance approval for new workers
- **Business Rule**: Requires manual approval by site administrators
- **Workflow**: New worker → Check-in → Pending → Manager approval → Approved
- **Security**: Prevents unauthorized access to construction sites
- **Use Case**: New contractors, partner company employees, or site workers on their first day

**`PERMISSION_EXIST_ATTENDANCE`**:
- **Purpose**: Regular attendance for workers with existing permissions
- **Business Rule**: Can be auto-approved based on previous approval status
- **Workflow**: Existing worker → Check-in → Auto-approved (if previously approved)
- **Efficiency**: Reduces administrative overhead for regular workers
- **Use Case**: Daily check-ins for established workers with verified permissions

#### Integration Points
- Used in `UpdateContractorAttendanceApproveParamsDto.purpose`
- Used in `UpdatePartnerCompanyAttendanceApproveParamsDto.purpose`
- Drives approval workflow logic in service layer
- Determines API endpoint behavior for attendance approval

#### Business Impact
This enum enables differentiated treatment of attendance approval:
- **Security**: Ensures proper vetting of new workers
- **Efficiency**: Streamlines daily operations for established workers
- **Compliance**: Maintains audit trail of approval decisions
- **Scalability**: Supports large sites with hundreds of daily check-ins

### 2. Attendance Note Enum (`attendance-note.enum.ts`)

#### Core Enum Definition
```typescript
export enum ATTENDANCE_NOTE {
  USER_OUT = 'USER_OUT',
  ACCIDENT_OUT = 'ACCIDENT_OUT',
  SYSTEM_OUT = 'SYSTEM_OUT',
  ACCIDENT_MEASURE_COMPLETE = 'ACCIDENT_MEASURE_COMPLETE',
}
```

#### Swagger Documentation Enum
```typescript
export enum ATTENDANCE_SWAGGER {
  USER_OUT = '무사고 퇴근',
  ACCIDENT_OUT = '사고 발생 퇴근',
  SYSTEM_OUT = '시스템 퇴근',
  ACCIDENT_MEASURE_COMPLETE = '사고 조치 완료',
}
```

#### Detailed Business Semantics

**`USER_OUT` (무사고 퇴근)**:
- **Meaning**: Normal check-out without any incidents
- **Business Rule**: Default state for successful work completion
- **Safety Context**: Indicates safe work completion
- **Workflow**: Worker completes tasks → Manual check-out → System records USER_OUT
- **Compliance**: Contributes to safety statistics and no-accident records

**`ACCIDENT_OUT` (사고 발생 퇴근)**:
- **Meaning**: Check-out following a workplace accident
- **Business Rule**: Triggers additional reporting and investigation workflows
- **Safety Context**: Critical safety event requiring immediate attention
- **Workflow**: Accident occurs → Worker reports → Safety officer involved → ACCIDENT_OUT recorded
- **Compliance**: Mandatory reporting to safety authorities

**`SYSTEM_OUT` (시스템 퇴근)**:
- **Meaning**: Automatic check-out by system (e.g., end of shift, no manual check-out)
- **Business Rule**: Prevents workers from appearing as still on-site after hours
- **Operational Context**: Automated workforce management
- **Workflow**: End of shift time reached → No manual check-out → System automatically checks out → SYSTEM_OUT
- **Compliance**: Ensures accurate work hour tracking

**`ACCIDENT_MEASURE_COMPLETE` (사고 조치 완료)**:
- **Meaning**: Check-out after completing accident response measures
- **Business Rule**: Indicates proper accident response protocol completion
- **Safety Context**: Resolution of previously reported accident
- **Workflow**: Accident reported → Response measures taken → Safety clearance → ACCIDENT_MEASURE_COMPLETE
- **Compliance**: Documentation of proper accident response

#### Dual Enum Pattern
The dual enum pattern (`ATTENDANCE_NOTE` + `ATTENDANCE_SWAGGER`) provides:
- **Backend Logic**: English constants for internal processing
- **Frontend Display**: Korean descriptions for user interfaces
- **API Documentation**: Clear explanations in Swagger documentation
- **Internationalization**: Supports multiple language display while maintaining consistent internal logic

### 3. Search User Type Enum (`attendance-search-user-type.enum.ts`)

```typescript
export enum SEARCH_ATTENDANCE_USER_TYPE {
  ADMINISTRATOR = 'ADMINISTRATOR',
  COMMON_MEMBER = 'COMMON_MEMBER',
  ALL = 'ALL',
}

export type searchAttendanceUserType = keyof typeof SEARCH_ATTENDANCE_USER_TYPE;
```

#### Search Filter Categories

**`ADMINISTRATOR`**:
- **Purpose**: Filter attendance records for administrative users
- **Access Level**: Site managers, supervisors, safety officers
- **Use Case**: Management dashboard showing supervisor attendance
- **Business Rule**: Higher privilege users requiring different visibility
- **Permissions**: Can approve attendance, manage site access, view all records

**`COMMON_MEMBER`**:
- **Purpose**: Filter attendance records for regular workers
- **Access Level**: Construction workers, technicians, general staff
- **Use Case**: Daily worker attendance tracking
- **Business Rule**: Standard workforce with limited administrative access
- **Permissions**: Can check in/out, view own attendance history

**`ALL`**:
- **Purpose**: Show all attendance records regardless of user type
- **Access Level**: System administrators, site owners
- **Use Case**: Comprehensive site attendance overview
- **Business Rule**: Complete visibility for high-level management
- **Permissions**: Full system access for reporting and analytics

#### Type Safety Implementation
The companion type `searchAttendanceUserType` provides:
- **Compile-time validation**: Ensures only valid enum keys are used
- **IDE support**: Autocomplete and type checking
- **Runtime safety**: Prevents invalid filter values
- **API consistency**: Maintains consistent search parameter types

## Business Logic & Rules

### 1. Approval Workflow Integration
```typescript
// Example business logic
if (purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE) {
  // Require manual approval process
  await initiateFirstTimeApprovalWorkflow(attendance);
} else if (purpose === ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE) {
  // Check existing permissions
  if (hasValidPermissions(user, site)) {
    await autoApproveAttendance(attendance);
  }
}
```

### 2. Safety Event Processing
```typescript
// Accident handling workflow
switch (attendanceNote) {
  case ATTENDANCE_NOTE.ACCIDENT_OUT:
    await triggerAccidentResponse(attendance);
    await notifySafetyOfficer(attendance);
    break;
  case ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE:
    await closeAccidentCase(attendance);
    await updateSafetyStatistics(attendance);
    break;
}
```

### 3. Search Optimization
```typescript
// User type filtering
const query = buildAttendanceQuery({
  userType: SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR,
  site: siteUUID,
  dateRange: { start, end }
});
```

## Technical Specifications

### Validation Integration
- Enums are used with `@IsEnum()` decorators in DTOs
- Compile-time type checking prevents invalid values
- Runtime validation ensures data integrity
- API documentation generation includes enum values

### Database Integration
- Enum values stored as string constants in database
- Indexed for efficient filtering and searching
- Consistent with existing permission and role systems
- Support for enum-based database queries

### API Documentation
- Automatic Swagger documentation generation
- Korean descriptions from `ATTENDANCE_SWAGGER` enum
- GFM table generation for comprehensive API docs
- Clear business context for frontend developers

## Integration Points

### Internal System Dependencies
- **User Permission System**: Validates approval authority
- **Safety Management System**: Processes accident-related notes
- **Workforce Management**: Handles system check-outs
- **Reporting System**: Uses search filters for analytics

### External System Integration
- **Safety Compliance Systems**: Reports accident events
- **HR Systems**: Tracks work hours and attendance patterns
- **Mobile Applications**: Displays localized note descriptions
- **Dashboard Systems**: Filters data by user types

### Cross-Module Usage
- **Documents Module**: Links accident notes to incident reports
- **Teams Module**: Filters attendance by team member types
- **Permissions Module**: Validates approval authorities
- **Notifications Module**: Sends alerts based on attendance notes

## Reconstruction Guidelines

### 1. Adding New Approval Types
When extending approval workflow:
```typescript
export enum ATTENDANCE_APPROVE_ENUM {
  FIRST_ATTENDANCE = 'FIRST_ATTENDANCE',
  PERMISSION_EXIST_ATTENDANCE = 'PERMISSION_EXIST_ATTENDANCE',
  EMERGENCY_APPROVAL = 'EMERGENCY_APPROVAL', // New approval type
  VISITOR_APPROVAL = 'VISITOR_APPROVAL',     // New approval type
}
```
- Update approval workflow logic in service layer
- Add corresponding validation rules
- Update API documentation and tests

### 2. Extending Note Categories
For new attendance note types:
```typescript
export enum ATTENDANCE_NOTE {
  // Existing notes...
  EMERGENCY_OUT = 'EMERGENCY_OUT',
  MAINTENANCE_OUT = 'MAINTENANCE_OUT',
  TRAINING_COMPLETE = 'TRAINING_COMPLETE',
}

export enum ATTENDANCE_SWAGGER {
  // Existing descriptions...
  EMERGENCY_OUT = '비상사태 퇴근',
  MAINTENANCE_OUT = '정비 작업 완료',
  TRAINING_COMPLETE = '교육 이수 완료',
}
```
- Maintain dual enum pattern for consistency
- Add workflow handling for new note types
- Update safety reporting systems if needed

### 3. Search Filter Enhancement
To add new user type categories:
```typescript
export enum SEARCH_ATTENDANCE_USER_TYPE {
  ADMINISTRATOR = 'ADMINISTRATOR',
  COMMON_MEMBER = 'COMMON_MEMBER',
  VISITOR = 'VISITOR',
  CONTRACTOR = 'CONTRACTOR',
  INSPECTOR = 'INSPECTOR',
  ALL = 'ALL',
}
```
- Update search logic to handle new categories
- Ensure permission system recognizes new types
- Add appropriate filtering in database queries

### 4. Internationalization Considerations
When adding multi-language support:
- Maintain English enum constants for internal logic
- Create language-specific description enums
- Use translation keys for dynamic language switching
- Preserve existing Korean descriptions for compatibility

### 5. Migration Strategy
For enum changes requiring database migration:
1. Add new enum values without removing old ones
2. Update application logic to handle both old and new values
3. Migrate existing data to new enum values
4. Remove old enum values after successful migration
5. Update validation rules and API documentation

## Performance Considerations

### Database Optimization
- Enum values are indexed for fast filtering
- Search queries optimized for user type filtering
- Avoid complex enum transformations in queries
- Cache frequently accessed enum-based data

### Memory Usage
- Enums are compile-time constants with minimal memory overhead
- String-based enum values for database compatibility
- Efficient enum-to-description mappings

### API Performance
- Enum validation is fast and occurs at request time
- Pre-computed enum documentation for Swagger
- Minimal serialization overhead for enum values

This enum system provides a robust foundation for attendance business logic while maintaining flexibility for future enhancements and clear separation between internal logic and user-facing descriptions.