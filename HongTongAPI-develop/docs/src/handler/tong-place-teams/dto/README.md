# Tong Place Teams DTO Module

## Overview
The **tong-place-teams/dto** module provides Data Transfer Objects for managing the association between TongPlaces (construction sites) and Teams within the HongTong API system. This P2 priority supporting module defines the API interfaces for creating and managing team assignments to construction sites.

## Component Information
- **Path**: `./src/handler/tong-place-teams/dto`
- **Priority**: P2 (Supporting functionality)
- **Module Type**: Data Transfer Objects (DTO)
- **Domain**: TongPlace Team Management

## File Structure
```
src/handler/tong-place-teams/dto/
└── create-tong-place-team.dto.ts  # DTO for creating TongPlace-Team associations
```

## Technical Architecture

### Core Components

#### 1. TongPlace Team Creation DTOs (`create-tong-place-team.dto.ts`)

**Purpose**: Defines the data structures for creating associations between TongPlaces and Teams.

**Key Classes**:
- `CreateTongPlaceTeamBodyDto`: Extended team creation with TongPlace association
- `CreateTongPlaceTeamDto`: Simple association between existing Team and TongPlace

### Class Definitions

#### CreateTongPlaceTeamBodyDto
**Purpose**: Extends team creation to include TongPlace association during team creation.

**Inheritance**: Extends `CreateTeamBodyDto` from teams module

**Key Properties**:
- `tongPlaceUUID`: UUID of the associated TongPlace

**Constructor Pattern**:
```typescript
constructor(params?: {
  name: string;
  address?: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  businessRegisterNumber?: string;
  dunsNumber?: string;
  timeZoneLocale?: TIME_ZONE;
  logoImg?: string;
  businessRegisterNumberImg?: string;
  tongPlaceUUID: string;
})
```

**Validation Rules**:
- `tongPlaceUUID`: Required UUID v4 string
- Inherits all validation from `CreateTeamBodyDto`

#### CreateTongPlaceTeamDto
**Purpose**: Simple association between existing Team and TongPlace entities.

**Key Properties**:
- `teamUUID`: UUID of the existing Team
- `tongPlaceUUID`: UUID of the associated TongPlace

**Validation Rules**:
- Both UUIDs are required
- Must be valid UUID v4 format
- Must be string type

## Dependencies

### Internal Dependencies
- `../../teams/dto/create-team.dto` - Base team creation DTO
- `../../tong-places/enum/tong-place-time-zone` - Time zone enum
- `@nestjs/swagger` - API documentation
- `class-validator` - Input validation

### External Dependencies
- `class-validator` - UUID and string validation decorators

## Core Implementation Details

### Validation Strategy
The module implements comprehensive validation using class-validator decorators:

1. **UUID Validation**: All UUID fields use `@IsUUID(4)` for UUID v4 validation
2. **Type Validation**: All fields use `@IsString()` for string type validation
3. **Required Field Validation**: Critical fields are marked as required in API documentation

### API Documentation
All DTOs are fully documented with Swagger/OpenAPI decorators:
```typescript
@ApiProperty({
  description: `tongPlaceUUID`,
  required: true,
  nullable: false,
})
```

### Inheritance Pattern
`CreateTongPlaceTeamBodyDto` extends `CreateTeamBodyDto` to:
- Reuse team creation logic
- Add TongPlace association
- Maintain consistency with team creation patterns
- Support constructor-based initialization

## Business Logic and Rules

### Association Rules
1. **Team-TongPlace Association**: Each TongPlaceTeam represents a team assigned to a construction site
2. **UUID Requirements**: Both entities must exist before association
3. **Unique Associations**: Prevent duplicate team assignments (enforced at service layer)

### Data Integrity Rules
1. **Required Fields**: TongPlace UUID is mandatory for all operations
2. **UUID Format**: Strict UUID v4 format enforcement
3. **Type Safety**: String type validation for all UUID fields

### Constructor Behavior
1. **Optional Parameters**: Constructor accepts optional parameter object
2. **Super Call**: Properly calls parent constructor with inherited fields
3. **Conditional Assignment**: Only assigns tongPlaceUUID if params provided

## Integration Points

### With Teams Module
- Extends `CreateTeamBodyDto` for consistency
- Leverages team creation validation patterns
- Maintains team entity relationship integrity

### With TongPlaces Module
- References TongPlace entities through UUID
- Uses TongPlace time zone enum for temporal data
- Supports TongPlace-specific team configurations

### With API Controllers
- Provides request body validation for POST endpoints
- Supports create operations with association
- Enables bulk team-site assignments

## Technical Specifications

### DTO Validation Patterns
```typescript
// UUID validation pattern
@IsUUID(4)
@IsString()
tongPlaceUUID: string;

// API documentation pattern
@ApiProperty({
  description: `tongPlaceUUID`,
  required: true,
  nullable: false,
})
```

### Type Safety
- All UUID fields are strongly typed as strings
- Constructor parameters are type-safe
- Validation ensures runtime type compliance

### Memory Efficiency
- Minimal object overhead with essential fields only
- Constructor-based initialization for performance
- Extends base DTO to avoid duplication

## Reconstruction Guidelines

### Adding New Association Fields
1. Add property to class with appropriate validation decorators
2. Update constructor parameter type
3. Add conditional assignment in constructor
4. Update API documentation

### Modifying Validation Rules
1. Update class-validator decorators
2. Test validation behavior
3. Update API documentation if required
4. Ensure consistency with related modules

### Creating Additional DTOs
1. Follow naming pattern: `{Action}TongPlaceTeam{Purpose}Dto`
2. Include UUID validation for entity references
3. Add comprehensive API documentation
4. Consider inheritance from base DTOs

## Performance Considerations

### Validation Performance
- Lightweight validation with minimal overhead
- UUID validation is fast and efficient
- String type validation has minimal cost

### Memory Usage
- Small object footprint with essential fields
- Constructor initialization minimizes memory allocation
- No unnecessary field storage

### Network Efficiency
- Compact payload with only required fields
- UUID references minimize data transfer
- Efficient serialization/deserialization

## Usage Patterns

### Controller Integration
```typescript
// Example usage in controller methods
@Post()
async createTongPlaceTeam(
  @Body() createTongPlaceTeamDto: CreateTongPlaceTeamDto
) {
  return await this.service.createTongPlaceTeam(createTongPlaceTeamDto);
}
```

### Service Layer Benefits
- Type-safe data transfer between layers
- Automated validation before service processing
- Consistent data structure across operations

## Domain Context

### Construction Site Management
The DTOs support construction site management by enabling flexible team assignment to different sites, supporting the dynamic nature of construction project staffing.

### Team Organization
Facilitates hierarchical team organization within construction sites, allowing teams to be assigned to specific sites while maintaining their organizational structure.

### Project Flexibility
Supports project management flexibility by allowing teams to be reassigned between different construction sites as project needs change.

## Security Considerations

### Input Validation
- UUID validation prevents invalid entity references
- String type validation prevents type confusion attacks
- Required field validation ensures data completeness

### Data Integrity
- UUID format enforcement prevents malformed references
- Constructor validation ensures proper object initialization
- Type safety prevents runtime errors

## Future Extensibility

### Additional Association Types
The module can be extended to support:
- Temporary team assignments with date ranges
- Team role assignments within sites
- Permission-based team access control

### Enhanced Validation
Future enhancements could include:
- Cross-entity validation (team and site existence)
- Business rule validation (team capacity, site requirements)
- Permission-based assignment validation

### Bulk Operations
Extension possibilities include:
- Bulk team assignment DTOs
- Team reassignment DTOs
- Team removal DTOs

## Error Handling

### Validation Errors
- UUID format errors provide clear feedback
- Required field errors specify missing data
- Type validation errors prevent runtime issues

### Business Logic Errors
- Entity existence validation at service layer
- Duplicate association prevention
- Permission-based access control

## API Documentation

### Swagger Integration
All DTOs are fully documented with:
- Property descriptions
- Required/optional field indicators
- Type information
- Validation rules

### Request/Response Patterns
- Consistent UUID-based entity references
- Clear success/error response patterns
- Comprehensive validation feedback