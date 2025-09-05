# Attendance Accidents DTO Documentation

## Overview

The attendance-accidents/dto folder contains Data Transfer Objects (DTOs) for managing safety accident records associated with attendance tracking in the 현장통 (HongTong) construction site management system. This module provides comprehensive accident reporting, management, and response functionality with role-based access control.

## Technical Architecture

### Component Structure
```
dto/
├── create-attendance-accident.dto.ts    # Accident creation DTOs
├── find-attendance-accident.dto.ts      # Attendance-based search DTO
├── get-attendance-accident.dto.ts       # Query with pagination and filters
├── modify-attendance-accident.dto.ts    # Accident modification DTO
└── update-attendance-accident.dto.ts    # Accident response and measures DTO
```

### Dependencies

#### Internal Dependencies
- `../../../base/pageNation` - Pagination base class
- `../../../utils/EnumUtil` - Enum utility functions
- `../../../utils/MarkDownUtils` - Markdown table generation
- `../../attendances/enum/attendance-search-user-type.enum` - User type filtering
- `../enum/attendance-accident-responder.enum` - Responder type definitions

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `class-validator` - Input validation decorators

## Core Implementation Details

### 1. CreateAttendanceAccidentDto
**Purpose**: Initial accident registration when an incident occurs during attendance.

**Structure**:
```typescript
class CreateAttendanceAccidentDto {
  tongPlaceAttendanceUUID: string;  // Links to specific attendance record
  accidentOccurTime: Date;          // When accident occurred
  accidentReason: string;           // Initial description/reason
}
```

**Key Features**:
- UUID v4 validation for attendance linking
- ISO date string validation for precise time tracking
- Optional constructor pattern for programmatic creation
- Companion `CreateAttendanceAccidentBodyDto` omits UUID for API body

### 2. FindAttendanceAccidentWithAttendanceUUIDDto
**Purpose**: Locate accident records by attendance UUID for relationship queries.

**Use Cases**:
- Check if attendance has associated accident
- Retrieve accident details from attendance context
- Validate accident-attendance relationships

### 3. GetAttendanceAccidentQueryDto
**Purpose**: Advanced querying with pagination and multi-dimensional filtering.

**Filtering Capabilities**:
- **User Type Filter**: Admin vs worker view permissions
- **Date Filter**: Target day for accident occurrence  
- **Contractor Filter**: Specific contractor accident records
- **Partner Company Filter**: Company-specific accident filtering
- **Team Filter**: Team-level accident analysis

**Technical Features**:
- Extends `PageNation` base class for standardized pagination
- Dynamic Swagger documentation with GFM tables
- Optional filters support partial matching
- UUID validation for all entity references

### 4. ModifyAttendanceAccidentDto
**Purpose**: Update accident details after initial registration.

**Modifiable Fields**:
- `accidentOccurTime`: Correct timing if initially inaccurate
- `accidentMeasureTime`: When response actions were taken
- `accidentReason`: Enhanced description with investigation results
- `accidentMeasure`: Detailed response and remediation actions

**Important Design**:
- Uses accident UUID (not attendance UUID) for direct targeting
- All fields optional to support partial updates
- Separate timing for occurrence vs response

### 5. UpdateAttendanceAccidentDto & UpdateAttendanceAccidentResponderInfoDto
**Purpose**: Complete accident response workflow with responder tracking.

**Response Workflow**:
1. `UpdateAttendanceAccidentDto`: Record response actions
   - `accidentMeasureTime`: Official response timestamp
   - `accidentMeasure`: Formal response description

2. `UpdateAttendanceAccidentResponderInfoDto`: Track who responded
   - `resource`: Type of responder (contractor/partner/site manager)
   - `resourceUUID`: Specific organization UUID

## Business Logic and Rules

### Accident Lifecycle
1. **Initial Report**: `CreateAttendanceAccidentDto` - Worker or manager reports incident
2. **Investigation**: `ModifyAttendanceAccidentDto` - Details refined through investigation
3. **Response**: `UpdateAttendanceAccidentDto` - Official response and measures taken
4. **Tracking**: `UpdateAttendanceAccidentResponderInfoDto` - Responsibility assignment

### Permission Model
- **Hierarchical Access**: Site > Contractor > Partner Company > Team
- **Role-Based Filtering**: Admin vs worker views in `GetAttendanceAccidentQueryDto`
- **Cross-Organizational Visibility**: Controlled by responder permissions

### Data Integrity Rules
- Every accident must link to valid attendance record
- Accident occurrence time cannot exceed attendance period bounds
- Response time must be after occurrence time
- Only authorized responders can update accident measures

## Integration Points

### Database Layer
- **Primary Entity**: `AttendanceAccident` entity via UUID relationships
- **Attendance Integration**: One-to-one relationship with `TongPlaceAttendance`
- **Permission Integration**: Links to contractor/partner/site permission profiles

### Service Layer Integration
- **Attendance Service**: Validates attendance existence and permissions
- **Permission Service**: Verifies responder authorization levels
- **Notification Service**: Triggers alerts for accident escalation
- **Audit Service**: Tracks all accident modifications for compliance

### API Integration Points
- **GET /accidents**: Uses `GetAttendanceAccidentQueryDto` for filtered listing
- **POST /accidents**: Uses `CreateAttendanceAccidentDto` for new incidents
- **PUT /accidents/:uuid**: Uses `ModifyAttendanceAccidentDto` for updates
- **PATCH /accidents/:uuid/response**: Uses both update DTOs for response workflow

## Technical Specifications

### Validation Rules
- **UUID Format**: All UUIDs must be valid v4 format
- **Date Format**: ISO 8601 date strings required for time fields
- **String Validation**: Non-empty strings for descriptive fields
- **Enum Validation**: Responder types must match defined enums

### API Documentation Features
- **Dynamic Tables**: Auto-generated enum tables in Swagger docs
- **Comprehensive Descriptions**: Korean descriptions for business context
- **Required/Optional Marking**: Clear field requirement specifications
- **Null Handling**: Explicit nullable field documentation

### Error Handling Patterns
- **Validation Errors**: class-validator automatic validation
- **Reference Errors**: UUID validation prevents invalid relationships
- **Business Logic Errors**: Service layer handles workflow violations

## Reconstruction Guidelines

### Adding New Accident Fields
1. Add field to relevant DTOs with proper validation decorators
2. Update `IAttendanceAccident` interface
3. Add corresponding entity column
4. Update API documentation with Korean descriptions

### Extending Filtering Capabilities
1. Add new filter fields to `GetAttendanceAccidentQueryDto`
2. Implement corresponding enum if needed
3. Add GFM table generation for complex enums
4. Update service layer query logic

### Permission Model Changes
1. Update `ATTENDANCE_ACCIDENT_RESPONDER` enum
2. Add corresponding Swagger enum for Korean descriptions
3. Update `UpdateAttendanceAccidentResponderInfoDto` validation
4. Modify permission service integration

### Workflow Enhancements
1. Consider adding new DTOs for specific workflow steps
2. Maintain constructor patterns for programmatic usage
3. Preserve separation between creation, modification, and response
4. Ensure backward compatibility with existing integrations

## Key Patterns and Best Practices

### Constructor Pattern
All DTOs implement optional constructor pattern:
```typescript
constructor(params?: { field1: type1; field2: type2 }) {
  if (params) {
    Object.assign(this, params);
  }
}
```

### Swagger Documentation Strategy
- Korean descriptions for business users
- GFM tables for complex enumerations
- Clear requirement and nullability specifications
- Type safety with TypeScript integration

### Validation Strategy
- Combine multiple decorators for comprehensive validation
- UUID v4 specifically required for data integrity
- Optional fields use `@IsOptional()` appropriately
- Date strings use `@IsDateString()` for ISO format enforcement

This module represents P1 priority core business functionality for safety management and compliance tracking in construction site operations.