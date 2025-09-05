# Attendance Accidents Enum Documentation

## Overview

The attendance-accidents/enum folder contains enumeration definitions for managing responder types and organizational classifications in the 현장통 (HongTong) construction site accident response system. This module provides type-safe definitions for identifying who responds to accidents and supports multi-language documentation for API consumers.

## Technical Architecture

### Component Structure
```
enum/
└── attendance-accident-responder.enum.ts  # Responder type definitions and mappings
```

### Dependencies
This module has no external dependencies and serves as a foundational type definition module for other components in the attendance-accidents domain.

## Core Implementation Details

### 1. ATTENDANCE_ACCIDENT_RESPONDER Enum
**Purpose**: Define the three primary organizational types that can respond to safety accidents.

```typescript
enum ATTENDANCE_ACCIDENT_RESPONDER {
  CONTRACTOR = 'CONTRACTOR',           // Individual workers or contracting companies
  PARTNER_COMPANY = 'PARTNER_COMPANY', // Subcontractor/partner organizations  
  TONG_PLACE = 'TONG_PLACE',          // Site management/facility operators
}
```

**Organizational Hierarchy**:
1. **CONTRACTOR**: First-level responders (workers, foremen, contractor managers)
2. **PARTNER_COMPANY**: Mid-level responders (subcontractor management, specialized teams)
3. **TONG_PLACE**: Top-level responders (site managers, facility owners, safety officers)

### 2. ATTENDANCE_ACCIDENT_SWAGGER Enum
**Purpose**: Provide Korean language mappings for API documentation and user interfaces.

```typescript
enum ATTENDANCE_ACCIDENT_SWAGGER {
  CONTRACTOR = '시공사',      // Construction company/contractor
  PARTNER_COMPANY = '협력사',  // Partner/subcontractor company
  TONG_PLACE = '현장',        // Construction site/facility
}
```

**Localization Strategy**:
- **Korean Descriptions**: Business-friendly terms for Korean construction industry
- **API Documentation**: Used in Swagger/OpenAPI documentation generation
- **User Interface**: Provides display labels for frontend applications

### 3. AttendanceAccidentResponder Type
**Purpose**: TypeScript type union derived from enum keys for type safety.

```typescript
type AttendanceAccidentResponder = keyof typeof ATTENDANCE_ACCIDENT_RESPONDER;
```

**Type Safety Benefits**:
- **Compile-time Validation**: Prevents invalid responder type assignments
- **IDE Support**: Autocomplete and refactoring support
- **Runtime Safety**: Ensures only valid responder types in system

## Business Logic and Rules

### Responder Authority Hierarchy
The enum defines a clear escalation hierarchy for accident response:

1. **CONTRACTOR Level**:
   - Initial accident reporting
   - Immediate on-site response
   - Basic safety measures
   - Worker-level incident management

2. **PARTNER_COMPANY Level**:
   - Specialized equipment/expertise response
   - Cross-team coordination
   - Resource allocation decisions
   - Subcontractor management oversight

3. **TONG_PLACE Level**:
   - Site-wide safety decisions
   - Emergency protocol activation
   - External authority notification
   - Facility shutdown decisions

### Permission Model Integration
- **Database Relationships**: Each enum value corresponds to a specific permission profile entity
- **Access Control**: Higher hierarchy levels can override lower-level responses
- **Audit Trail**: All responder assignments tracked with organizational context

### Workflow Implications
- **Escalation Path**: Accidents can be escalated up the hierarchy
- **Responsibility Assignment**: Clear organizational accountability
- **Resource Authorization**: Different levels have different response capabilities

## Integration Points

### Entity Integration
Used in `AttendanceAccident` entity for responder tracking:
```typescript
// References corresponding permission profile based on responder type
responderContractorPermissionProfile?: ContractorPermissionProfile;
responderPartnerCompanyPermissionProfile?: PartnerCompanyPermissionProfile;
responderTongPlacePermissionProfile?: TongPlacePermissionProfile;
```

### DTO Integration
Used in `UpdateAttendanceAccidentResponderInfoDto`:
```typescript
@IsEnum(ATTENDANCE_ACCIDENT_RESPONDER)
resource: AttendanceAccidentResponder;
```

### Service Layer Integration
- **Permission Validation**: Services verify responder authority against enum hierarchy
- **Notification Routing**: Different responder types trigger different notification flows
- **Audit Logging**: Responder type included in all accident response logs

### API Documentation Integration
- **Swagger Generation**: `ATTENDANCE_ACCIDENT_SWAGGER` provides Korean descriptions
- **GFM Table Generation**: Used with utility functions to create documentation tables
- **Type Safety**: Ensures API consumers use valid responder types

## Technical Specifications

### Enum Design Patterns
- **String Enums**: Values match keys for JSON serialization clarity
- **Uppercase Convention**: Follows TypeScript enum naming standards
- **Descriptive Names**: Clear semantic meaning for organizational types

### Type System Integration
- **Union Types**: Exported type alias for flexible usage
- **Validation Support**: Compatible with class-validator decorators
- **JSON Serialization**: String values ensure proper API serialization

### Localization Architecture
- **Parallel Enums**: Separate enum for display values maintains type safety
- **Key Matching**: Swagger enum keys match main enum for consistency
- **Extension Ready**: Pattern supports adding more languages

## Reconstruction Guidelines

### Adding New Responder Types
1. Add new value to `ATTENDANCE_ACCIDENT_RESPONDER` enum
2. Add corresponding Korean translation to `ATTENDANCE_ACCIDENT_SWAGGER`
3. Create corresponding permission profile entity if needed
4. Update `AttendanceAccident` entity with new optional relationship
5. Update service layer permission validation logic

### Extending Localization
1. Create new enum for additional language (e.g., `ATTENDANCE_ACCIDENT_ENGLISH`)
2. Maintain key consistency across all language enums
3. Update documentation generation utilities to support new language
4. Consider runtime language selection in API responses

### Hierarchy Modifications
1. Consider impact on existing permission model
2. Update service layer escalation logic
3. Review database relationships and constraints
4. Update API documentation examples

### Integration Enhancements
1. **Validation Rules**: Add business logic validation for responder type combinations
2. **Workflow Engine**: Integrate with workflow systems for automatic escalation
3. **Notification System**: Enhanced notification routing based on responder hierarchy
4. **Reporting**: Aggregate reporting by responder type for safety analytics

## Key Patterns and Best Practices

### Enum Design Principles
- **Self-Documenting**: Enum values clearly indicate their purpose
- **Consistency**: Naming follows established patterns throughout system
- **Extensibility**: Structure supports adding new responder types
- **Type Safety**: Strong typing prevents runtime errors

### Localization Strategy
- **Separation of Concerns**: Display logic separate from business logic
- **Maintainability**: Changes to business logic don't affect translations
- **Consistency**: All enums follow same localization pattern
- **API-Friendly**: Structured for automatic documentation generation

### Integration Patterns
- **Type Union Export**: Enables flexible usage in DTOs and services
- **Validation Ready**: Compatible with class-validator decorators
- **Documentation Integration**: Seamless Swagger documentation generation
- **Database Mapping**: Direct mapping to permission profile relationships

### Performance Considerations
- **Compile-time Resolution**: Enums resolved at compile time for zero runtime overhead
- **Memory Efficient**: String enums minimize memory footprint
- **Index-Friendly**: Enum values suitable for database indexing
- **Cache-Friendly**: Static values support aggressive caching strategies

This module represents P1 priority core business functionality that enables proper organizational hierarchy and responsibility tracking in construction site safety management systems.